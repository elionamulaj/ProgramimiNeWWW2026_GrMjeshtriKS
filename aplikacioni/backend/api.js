import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { parse } from 'cookie'
import { randomUUID } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { one, query, transaction, secret, demo } from './db.js'

const id = z.coerce.number().int().positive()
const text = (max = 1200, min = 1) => z.string().trim().min(min).max(max)
const price = z.coerce.number().min(1).max(99999)
const profile = z.object({ name: text(80, 2), city_id: id })
const auth = z.object({
  email: z.string().email().max(190).toLowerCase(),
  password: z.string().min(8).max(70),
})
const signup = auth
  .merge(profile)
  .extend({ role: z.enum(['client', 'pro']), category_id: id.optional() })
const service = z.object({ name: text(120, 2), price })
const valid = (test, msg = 'Kërkesa nuk është e vlefshme.', status = 400) => {
  if (!test) throw Object.assign(new Error(msg), { status })
}
const role =
  (...allowed) =>
  (req, res, next) => {
    valid(req.user, 'Kyçu për të vazhduar.', 401)
    valid(!allowed.length || allowed.includes(req.user.role), 'Nuk ke qasje këtu.', 403)
    next()
  }
const logged = role(),
  client = role('client'),
  pro = role('pro'),
  admin = role('admin')
const session = 'mjeshtriks'
const fields = 'id,name,email,city_id,role,avatar'
async function getUser(headers) {
  const token = parse(headers.cookie || '')[session]
  if (!token) return null
  let data
  try {
    data = jwt.verify(token, secret)
  } catch {
    return null
  }
  return (await one('SELECT ' + fields + ' FROM users WHERE id=? AND active=1', [data.id])) || null
}
function login(res, id) {
  res.cookie(session, jwt.sign({ id }, secret, { expiresIn: '7d' }), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.SECURE_COOKIE === 'true',
    maxAge: 604800000,
  })
  res.json({ ok: true })
}
const directory = `SELECT u.id,u.name,u.city_id,u.avatar,p.category_id,p.bio,p.verified,p.availability,
 (SELECT JSON_ARRAYAGG(city_id) FROM service_areas WHERE pro_id=u.id) areas,
 (SELECT JSON_ARRAYAGG(JSON_OBJECT('id',id,'name',name,'price',price)) FROM services WHERE pro_id=u.id AND active=1) services,
 (SELECT JSON_ARRAYAGG(JSON_OBJECT('id',id,'url',url)) FROM portfolio_images WHERE pro_id=u.id) photos,
 COALESCE(r.rating,0) rating, COALESCE(r.jobs,0) jobs, COALESCE(r.reviews,0) reviews
 FROM users u JOIN professionals p ON p.user_id=u.id JOIN categories c ON c.id=p.category_id
 LEFT JOIN (SELECT b.pro_id,ROUND(AVG(r.stars),1) rating,COUNT(*) jobs,COUNT(r.id) reviews FROM bookings b LEFT JOIN reviews r ON r.booking_id=b.id WHERE b.status='done' GROUP BY b.pro_id) r ON r.pro_id=u.id
 WHERE u.active=1 AND c.active=1 AND p.verified=1 AND p.availability!='off'
 ORDER BY rating DESC,reviews DESC,u.id`
const reviewSql = `SELECT r.id,r.stars,r.comment,r.created_at,u.name,b.pro_id,b.service,b.city_id
  FROM reviews r JOIN bookings b ON r.booking_id=b.id JOIN users u ON b.client_id=u.id`
const openJobs = `SELECT e.*,u.name client FROM emergency_requests e JOIN users u ON e.client_id=u.id WHERE e.status='open'`
const limits = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 55,
  message: { error: 'Shumë përpjekje. Provo pak më vonë.' },
})
export function createAPI(io) {
  const api = Router()
  const refresh = (uid) => io.to('user' + uid).emit('refresh')
  const notify = async (uid, description) => {
    await query('INSERT INTO notifications(user_id,description) VALUES (?,?)', [uid, description])
    refresh(uid)
  }
  io.use(async (socket, next) => {
    try {
      const user = await getUser(socket.handshake.headers)
      if (!user) return next(Error('Kyçu përsëri'))
      socket.join('user' + user.id)
      next()
    } catch (err) {
      next(err)
    }
  })
  api.use(async (req, res, next) => {
    valid(
      !req.headers.origin || new URL(req.headers.origin).host === req.headers.host,
      'Origjinë e palejuar.',
      403,
    )
    req.user = await getUser(req.headers)
    res.set('Cache-Control', 'no-store')
    next()
  })
  api.get('/init', async ({ user }, res) => {
    const [cities, categories, pros, reviews, stats, favorites, unread] = await Promise.all([
      query('SELECT * FROM cities ORDER BY id'),
      query('SELECT * FROM categories WHERE active=1 ORDER BY id'),
      query(directory),
      query(
        reviewSql +
          ' JOIN professionals p ON p.user_id=b.pro_id JOIN users pro ON pro.id=p.user_id WHERE p.verified=1 AND pro.active=1 AND r.stars=5 ORDER BY r.id DESC LIMIT 12',
      ),
      one(
        `SELECT (SELECT COUNT(*) FROM bookings WHERE status='done') jobs,ROUND(AVG(stars),1) rating,COUNT(*) reviews FROM reviews`,
      ),
      user ? query('SELECT pro_id FROM favorites WHERE client_id=?', [user.id]) : [],
      user
        ? one('SELECT COUNT(*) total FROM notifications WHERE user_id=? AND seen=0', [user.id])
        : null,
    ])
    res.json({
      cities,
      categories,
      user,
      pros,
      reviews,
      stats,
      favorites: favorites.map((r) => r.pro_id),
      unread: unread?.total || 0,
      demo,
    })
  })
  api.get('/pros/:id', async (req, res) => {
    const uid = id.parse(req.params.id)
    const reviews = await query(reviewSql + ' WHERE b.pro_id=? ORDER BY r.created_at DESC', [uid])
    const taken = await query(
      "SELECT scheduled FROM bookings WHERE pro_id=? AND status IN ('pending','accepted') AND scheduled>=NOW()",
      [uid],
    )
    res.json({ reviews, taken: taken.map((t) => t.scheduled.slice(0, 16)) })
  })
  api.post('/login', limits, async (req, res) => {
    const { email, password } = auth.parse(req.body)
    const user = await one('SELECT id,password_hash FROM users WHERE email=? AND active=1', [email])
    valid(
      user && (await bcrypt.compare(password, user.password_hash)),
      'Emaili ose fjalëkalimi nuk është i saktë.',
      401,
    )
    login(res, user.id)
  })
  api.post('/logout', (req, res) => {
    res.clearCookie(session)
    res.json({ ok: true })
  })
  api.post('/register', limits, async (req, res) => {
    const data = signup.parse(req.body)
    const hash = await bcrypt.hash(data.password, 11)
    const uid = await transaction(async (con) => {
      const { insertId } = await query(
        'INSERT INTO users(name,email,password_hash,city_id,role) VALUES (?,?,?,?,?)',
        [data.name, data.email, hash, data.city_id, data.role],
        con,
      )
      if (data.role === 'pro') {
        const category = await one(
          'SELECT * FROM categories WHERE id=? AND active=1',
          [id.parse(data.category_id)],
          con,
        )
        valid(category)
        await query(
          'INSERT INTO professionals(user_id,category_id) VALUES (?,?)',
          [insertId, category.id],
          con,
        )
        await query('INSERT INTO service_areas VALUES (?,?)', [insertId, data.city_id], con)
        await query(
          'INSERT INTO services (pro_id,name,price) VALUES (?,?,?)',
          [insertId, category.name, price.parse(req.body.price)],
          con,
        )
      }
      return insertId
    })
    login(res, uid)
  })
  api.put('/profile', logged, async ({ body, user }, res) => {
    const data = profile.parse(body)
    await transaction(async (con) => {
      await query(
        'UPDATE users SET name=?,city_id=? WHERE id=?',
        [data.name, data.city_id, user.id],
        con,
      )
      if (user.role === 'pro') {
        const { availability, bio, areas } = z
          .object({
            availability: z.enum(['free', 'busy', 'off']),
            bio: text(1200, 0),
            areas: z.array(id),
          })
          .parse(body)
        await query(
          'UPDATE professionals SET availability=?,bio=? WHERE user_id=?',
          [availability, bio, user.id],
          con,
        )
        await query('DELETE FROM service_areas WHERE pro_id=?', [user.id], con)
        await query(
          'INSERT INTO service_areas VALUES ?',
          [[...new Set(areas.concat(data.city_id))].map((city) => [user.id, city])],
          con,
        )
      }
    })
    res.json({ ok: true })
  })
  api.post('/favorites/:id', client, async ({ params, user }, res) => {
    const pair = [user.id, id.parse(params.id)]
    const r = await query('DELETE FROM favorites WHERE client_id=? AND pro_id=?', pair)
    if (!r.affectedRows) await query('INSERT INTO favorites VALUES (?,?)', pair)
    res.json({ ok: true })
  })
  api.post('/services', pro, async ({ user, body }, res) => {
    const data = service.parse(body)
    await query('INSERT INTO services(pro_id,name,price) VALUES(?,?,?)', [
      user.id,
      data.name,
      data.price,
    ])
    res.json({ ok: true })
  })
  api.put('/services/:id', pro, async ({ user, body, params }, res) => {
    const data = service.parse(body)
    await query('UPDATE services SET name=?,price=? WHERE pro_id=? AND id=?', [
      data.name,
      data.price,
      user.id,
      id.parse(params.id),
    ])
    res.json({ ok: true })
  })
  api.delete('/services/:id', pro, async ({ user, params }, res) => {
    await transaction(async (con) => {
      const rows = await query(
        'SELECT id FROM services WHERE pro_id=? AND active=1 FOR UPDATE',
        [user.id],
        con,
      )
      valid(rows.length > 1, 'Duhet të kesh të paktën një shërbim aktiv.')
      await query(
        'UPDATE services SET active=0 WHERE pro_id=? AND id=?',
        [user.id, id.parse(params.id)],
        con,
      )
    })
    res.json({ ok: true })
  })
  api.post('/photos', pro, async ({ user, body }, res) => {
    const photo = z
      .string()
      .max(2800000)
      .regex(/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/)
      .parse(body.photo)
    const row = await one('SELECT COUNT(*) total FROM portfolio_images WHERE pro_id=?', [user.id])
    valid(row.total < 12, 'Lejohen deri në 12 fotografi.')
    const name = randomUUID() + '.' + photo.split(/[;\/]/)[1]
    await writeFile('.local/uploads/' + name, Buffer.from(photo.split(',')[1], 'base64'))
    await query('INSERT INTO portfolio_images(pro_id,url) VALUES(?,?)', [user.id, '/uploads/' + name])
    res.json({ ok: true })
  })
  api.delete('/photos/:id', pro, async ({ user, params }, res) => {
    await query('DELETE FROM portfolio_images WHERE id=? AND pro_id=?', [id.parse(params.id), user.id])
    res.json({ ok: true })
  })
  api.post('/bookings', client, async ({ user, body }, res) => {
    const data = z
      .object({
        pro_id: id,
        city_id: id,
        service_id: id,
        details: text(1200, 0),
        scheduled: z.string().regex(/^\d{4}-\d{2}-\d{2} (0[8-9]|1[0-8]):00$/),
      })
      .parse(body)
    const booking = await transaction(async (con) => {
      const p = await one(
        `SELECT p.user_id,s.price,s.name FROM professionals p JOIN users u ON u.id=p.user_id JOIN categories c ON p.category_id=c.id
       JOIN services s ON s.pro_id=u.id JOIN service_areas a ON a.pro_id=u.id
       WHERE p.user_id=? AND p.verified=1 AND u.active=1 AND c.active=1 AND p.availability!='off' AND s.id=? AND s.active=1 AND a.city_id=? FOR UPDATE`,
        [data.pro_id, data.service_id, data.city_id],
        con,
      )
      valid(p, 'Mjeshtri nuk e ofron këtë shërbim në qytetin e zgjedhur.')
      valid(
        new Date(data.scheduled.replace(' ', 'T')).getTime() > Date.now(),
        'Zgjidh një termin në të ardhmen.',
      )
      const conflict = await one(
        "SELECT id FROM bookings WHERE pro_id=? AND scheduled=? AND status IN ('pending','accepted') FOR UPDATE",
        [data.pro_id, data.scheduled],
        con,
      )
      valid(!conflict, 'Ky termin sapo u rezervua. Zgjidh një orar tjetër.', 409)
      return query(
        'INSERT INTO bookings(client_id,pro_id,city_id,service,price,details,scheduled) VALUES (?,?,?,?,?,?,?)',
        [user.id, p.user_id, data.city_id, p.name, p.price, data.details, data.scheduled],
        con,
      )
    })
    await notify(data.pro_id, user.name + ' kërkoi një rezervim të ri.')
    res.json({ id: booking.insertId })
  })
  api.put('/bookings/:id', logged, async ({ user, params, body }, res) => {
    const b = await one('SELECT * FROM bookings WHERE id=?', [id.parse(params.id)])
    valid(b, 'Rezervimi nuk u gjet.', 404)
    const next = body.status
    const canCancel =
      (user.role === 'admin' || user.id === b.client_id) &&
      next === 'cancelled' &&
      ['pending', 'accepted'].includes(b.status)
    const canManage =
      user.id === b.pro_id &&
      ((b.status === 'pending' && ['accepted', 'declined'].includes(next)) ||
        (b.status === 'accepted' && next === 'done'))
    valid(canCancel || canManage, 'Ky ndryshim nuk lejohet.', 403)
    const r = await query('UPDATE bookings SET status=? WHERE id=? AND status=?', [next, b.id, b.status])
    valid(r.affectedRows, 'Statusi është ndryshuar tashmë.', 409)
    const labels = {
      accepted: 'u pranua',
      declined: 'u refuzua',
      done: 'u përfundua',
      cancelled: 'u anulua',
    }
    for (const uid of [b.client_id, b.pro_id])
      if (uid !== user.id) await notify(uid, 'Rezervimi për “' + b.service + '” ' + labels[next] + '.')
    res.json({ ok: true })
  })
  api.post('/reviews', client, async ({ body, user }, res) => {
    const data = z.object({ booking_id: id, stars: id.max(5), comment: text(800) }).parse(body)
    const b = await one("SELECT pro_id FROM bookings WHERE id=? AND client_id=? AND status='done'", [
      data.booking_id,
      user.id,
    ])
    valid(b, 'Mund të vlerësosh vetëm një punë të përfunduar.')
    await query('INSERT INTO reviews(booking_id,stars,comment) VALUES (?,?,?)', [
      data.booking_id,
      data.stars,
      data.comment,
    ])
    await notify(b.pro_id, user.name + ' la një vlerësim të ri.')
    res.json({ ok: true })
  })
  api.post('/emergencies', client, async ({ user, body }, res) => {
    const { category_id, city_id, details } = z
      .object({ category_id: id, city_id: id, details: text() })
      .parse(body)
    const matches = await query(
      `SELECT p.user_id FROM professionals p JOIN users u ON u.id=p.user_id
     JOIN service_areas a ON a.pro_id=p.user_id JOIN categories c ON c.id=p.category_id
     WHERE a.city_id=? AND p.category_id=? AND p.verified=1 AND p.availability='free' AND u.active=1 AND c.active=1`,
      [city_id, category_id],
    )
    valid(matches.length, 'Nuk ka mjeshtër të lirë për këtë kërkesë tani.')
    const r = await query(
      'INSERT INTO emergency_requests(client_id,city_id,category_id,details) VALUES(?,?,?,?)',
      [user.id, city_id, category_id, details],
    )
    await Promise.all(
      matches.map((p) => notify(p.user_id, 'Ka një kërkesë të re urgjente në zonën tënde.')),
    )
    res.json({ id: r.insertId, total: matches.length })
  })
  api.put('/emergencies/:id', logged, async ({ user, params }, res) => {
    const uid = id.parse(params.id)
    const job = await transaction(async (con) => {
      const e = await one(
        "SELECT * FROM emergency_requests WHERE id=? AND status='open' FOR UPDATE",
        [uid],
        con,
      )
      valid(e, 'Kërkesa nuk është më aktive.', 409)
      if (user.id === e.client_id || user.role === 'admin') {
        await query("UPDATE emergency_requests SET status='cancelled' WHERE id=?", [uid], con)
        return
      }
      const p = await one(
        `SELECT c.name FROM professionals p JOIN service_areas a ON p.user_id=a.pro_id JOIN categories c ON p.category_id=c.id
       WHERE p.user_id=? AND p.verified=1 AND p.availability='free' AND c.id=? AND c.active=1 AND a.city_id=? FOR UPDATE`,
        [user.id, e.category_id, e.city_id],
        con,
      )
      valid(p, 'Nuk mund ta pranosh këtë kërkesë.', 403)
      const b = await query(
        "INSERT INTO bookings(client_id,pro_id,city_id,service,price,details,scheduled,urgent,status) VALUES (?,?,?,?,0,?,NOW(),1,'accepted')",
        [e.client_id, user.id, e.city_id, p.name, e.details],
        con,
      )
      await query(
        "UPDATE emergency_requests SET status='claimed',booking_id=? WHERE id=?",
        [b.insertId, uid],
        con,
      )
      return e
    })
    if (job) await notify(job.client_id, user.name + ' e pranoi kërkesën urgjente.')
    io.emit('jobsChanged')
    res.json({ ok: true })
  })
  api.post('/messages', role('client', 'pro'), async ({ user, body }, res) => {
    const { recipient, body: message } = z.object({ recipient: id, body: text(1600) }).parse(body)
    const other = await one('SELECT role FROM users WHERE id=? AND active=1', [recipient])
    valid(other && other.role === (user.role === 'pro' ? 'client' : 'pro'))
    if (user.role === 'pro')
      valid(
        await one(
          'SELECT id FROM messages WHERE sender=? AND recipient=? UNION SELECT id FROM bookings WHERE client_id=? AND pro_id=?',
          [recipient, user.id, recipient, user.id],
        ),
        'Nuk ka bisedë ose rezervim me këtë klient.',
        403,
      )
    await query('INSERT INTO messages(sender,recipient,body) VALUES (?,?,?)', [
      user.id,
      recipient,
      message,
    ])
    await notify(recipient, 'Ke një mesazh nga ' + user.name + '.')
    res.json({ ok: true })
  })
  api.post('/reports', client, async ({ user, body }, res) => {
    await query('INSERT INTO reports(author_id,pro_id,reason) VALUES(?,?,?)', [
      user.id,
      id.parse(body.pro_id),
      text(800).parse(body.reason),
    ])
    res.json({ ok: true })
  })
  api.put('/seen', logged, async ({ user }, res) => {
    await query('UPDATE notifications SET seen=1 WHERE user_id=?', [user.id])
    res.json({ ok: true })
  })
  api.get('/dashboard', logged, async ({ user, query: params }, res) => {
    const limit = z.coerce
      .number()
      .int()
      .min(50)
      .max(100000)
      .parse(params.limit || 300)
    const isAdmin = user.role === 'admin',
      isPro = user.role === 'pro'
    const uid = user.id,
      values = isAdmin ? [] : [uid]
    const bookings = await query(
      `SELECT b.*,u.name client,p.name pro,r.id review_id,r.comment,r.stars FROM bookings b
    JOIN users u ON u.id=b.client_id JOIN users p ON p.id=b.pro_id LEFT JOIN reviews r ON r.booking_id=b.id
    ${isAdmin ? '' : 'WHERE b.' + (isPro ? 'pro_id' : 'client_id') + '=?'} ORDER BY b.id DESC ${isAdmin ? 'LIMIT ' + limit : ''}`,
      values,
    )
    const notifications = await query(
      'SELECT * FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 100',
      [uid],
    )
    const messages = await query(
      `SELECT m.*,u.name, u.avatar FROM messages m JOIN users u ON u.id=IF(m.sender=?,m.recipient,m.sender)
    WHERE m.sender=? OR m.recipient=? ORDER BY m.id`,
      [uid, uid, uid],
    )
    const data = { bookings, notifications, messages }
    if (isPro) {
      data.profile = await one('SELECT * FROM professionals WHERE user_id=?', [uid])
      data.areas = (await query('SELECT city_id FROM service_areas WHERE pro_id=?', [uid])).map(
        (a) => a.city_id,
      )
      data.services = await query('SELECT * FROM services WHERE pro_id=? AND active=1', [uid])
      data.photos = await query('SELECT * FROM portfolio_images WHERE pro_id=?', [uid])
      data.requests =
        data.profile.verified && data.profile.availability === 'free'
          ? await query(openJobs + ' AND e.category_id=? AND e.city_id IN (?)', [
              data.profile.category_id,
              data.areas,
            ])
          : []
    } else data.requests = await query(openJobs + (isAdmin ? '' : ' AND e.client_id=?'), values)
    if (isAdmin) {
      data.users = await query(
        `SELECT u.id,u.role,u.name,u.email,u.active,u.city_id,p.category_id,p.verified FROM users u LEFT JOIN professionals p ON u.id=p.user_id ORDER BY u.id DESC`,
      )
      data.categories = await query('SELECT * FROM categories ORDER BY id')
      data.reports = await query(
        'SELECT r.*,u.name author,p.name pro FROM reports r JOIN users u ON r.author_id=u.id JOIN users p ON r.pro_id=p.id ORDER BY r.id DESC',
      )
      data.reviews = await query(reviewSql + ' ORDER BY r.id DESC')
      data.counts = await query('SELECT status,COUNT(*) total FROM bookings GROUP BY status')
    }
    res.json(data)
  })
  api.put('/admin/:action/:id', admin, async ({ params, user, body }, res) => {
    const uid = id.parse(params.id),
      state = z.boolean().parse(body.state)
    switch (params.action) {
      case 'verified':
        await query('UPDATE professionals SET verified=? WHERE user_id=?', [state, uid])
        await notify(uid, state ? 'Profili yt u verifikua.' : 'Verifikimi i profilit u hoq.')
        break
      case 'users':
        valid(uid !== user.id)
        await query("UPDATE users SET active=? WHERE id=? AND role!='admin'", [state, uid])
        break
      case 'categories':
        await query('UPDATE categories SET active=? WHERE id=?', [state, uid])
        break
      case 'reports':
        await query('UPDATE reports SET resolved=? WHERE id=?', [state, uid])
        break
      case 'reviews':
        await query('DELETE FROM reviews WHERE id=?', [uid])
        break
      default:
        valid(false)
    }
    res.json({ ok: true })
  })
  api.post('/admin/categories', admin, async ({ body }, res) => {
    const name = text(80, 2).parse(body.name)
    await query('INSERT INTO categories(name,keywords) VALUES(?,?)', [name, name])
    res.json({ ok: true })
  })
  api.use((req, res) => res.status(404).json({ error: 'Nuk u gjet.' }))
  api.use((err, req, res, next) => {
    if (err instanceof z.ZodError)
      return res.status(400).json({ error: 'Kontrollo të dhënat e formularit.' })
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ error: 'Këto të dhëna janë regjistruar më parë.' })
    if (err.status && err.status < 500) return res.status(err.status).json({ error: err.message })
    console.error(err)
    res.status(500).json({ error: 'Ndodhi një gabim. Provo përsëri.' })
  })
  return api
}
