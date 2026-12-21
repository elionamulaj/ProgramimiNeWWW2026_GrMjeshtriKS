import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import express from 'express'
import { Server } from 'socket.io'
import { chromium } from 'playwright-core'

const name = 'mks_test_' + randomBytes(8).toString('hex')
Object.assign(process.env, {
  DB_NAME: name,
  DB_HOST: '',
  DEMO: 'true',
  SECURE_COOKIE: 'false',
  TZ: 'Europe/Belgrade',
})
const db = await import('../backend/db.js')
const { createAPI } = await import('../backend/api.js')
const { seed } = await import('../database/seed.js')
const app = express()
const server = createServer(app)
const io = new Server(server)
let base
before(async () => {
  await db.connect()
  await seed()
  app.use('/api', express.json(), createAPI(io))
  app.use(express.static('frontend/dist'))
  app.get('/{*path}', (_, res) => res.sendFile('frontend/dist/index.html', { root: process.cwd() }))
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  base = 'http://127.0.0.1:' + server.address().port
})
after(async () => {
  await new Promise((resolve) => io.close(resolve))
  try {
    if ((await db.one('SELECT DATABASE() AS name')).name === name)
      await db.query('DROP DATABASE ??', [name])
  } finally {
    await db.closeDB()
  }
})

function session() {
  let cookie = ''
  return async (path, body, method = body ? 'POST' : 'GET', expected = 200) => {
    const r = await fetch(base + '/api' + path, {
      method,
      body: JSON.stringify(body),
      headers: { cookie, 'Content-Type': 'application/json' },
    })
    const json = await r.json()
    assert.equal(r.status, expected, path + ' ' + JSON.stringify(json).slice(0, 150))
    if (r.headers.get('set-cookie')) cookie = r.headers.get('set-cookie').split(';')[0]
    return json
  }
}
const login = (fn, who) => fn('/login', { email: who + '@demo.ks', password: 'Mjeshtri123!' })
test('Rolet, regjistrimi, verifikimi, shërbimet, rezervimi dhe urgjenca', async () => {
  const c = session(),
    m = session(),
    a = session(),
    other = session()
  await c('/dashboard', undefined, 'GET', 401)
  await c('/register', {
    email: 'ana@example.org',
    name: 'Ana Test',
    city_id: 1,
    role: 'client',
    password: 'test-1234',
  })
  await c('/admin/categories', { name: 'Jo' }, 'POST', 403)
  await m('/register', {
    email: 'pro@example.org',
    name: 'Test Pro',
    city_id: 1,
    role: 'pro',
    category_id: 1,
    price: 15,
    password: 'test-1234',
  })
  const uid = (await m('/init')).user.id
  assert.ok(!(await c('/init')).pros.some((p) => p.id === uid))
  await login(a, 'admin')
  await a('/admin/verified/' + uid, { state: true }, 'PUT')
  const verified = (await c('/init')).pros.find((p) => p.id === uid)
  assert.equal(verified.verified, 1)
  await m('/services', { name: 'Testim', price: 20 })
  const data = await m('/dashboard')
  assert.equal(data.services.length, 2)
  await m('/services/' + data.services[1].id, { name: 'Testim', price: 30 }, 'PUT')
  await c('/favorites/' + uid, {})
  assert.ok((await c('/init')).favorites.includes(uid))
  const body = {
    pro_id: uid,
    service_id: verified.services[0].id,
    details: 'Test',
    scheduled: '2037-04-12 12:00',
    city_id: 1,
  }
  const { id } = await c('/bookings', body)
  await c('/bookings', body, 'POST', 409)
  await c('/bookings/' + id, { status: 'accepted' }, 'PUT', 403)
  await c('/reviews', { booking_id: id, comment: 'Test', stars: 5 }, 'POST', 400)
  await m('/bookings/' + id, { status: 'accepted' }, 'PUT')
  await m('/bookings/' + id, { status: 'done' }, 'PUT')
  await c('/reviews', { booking_id: id, comment: 'Test', stars: 5 })
  await c('/reviews', { booking_id: id, comment: 'Test', stars: 5 }, 'POST', 409)
  await c('/reports', { pro_id: uid, reason: 'Provë' })
  const admin = await a('/dashboard')
  assert.equal(admin.reports[0].pro_id, uid)
  await a('/admin/reports/' + admin.reports[0].id, { state: true }, 'PUT')
  await login(other, 'mjeshter')
  const urgent = await c('/emergencies', { city_id: 1, category_id: 1, details: 'Pastrim urgjent' })
  assert.ok(urgent.total >= 2)
  const results = await Promise.allSettled(
    [m, other].map((f) => f('/emergencies/' + urgent.id, {}, 'PUT')),
  )
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1)
  assert.equal((await c('/dashboard')).bookings.filter((b) => b.urgent).length, 1)
  await c('/logout', {})
  await c('/dashboard', undefined, 'GET', 401)
})
test(
  'Chrome · kalimi nga kartela e ballinës te rezultatet pas lëvizjes poshtë',
  { skip: !process.env.BROWSER_TEST },
  async () => {
    const browser = await chromium.launch({ channel: 'chrome' })
    try {
      const page = await browser.newPage({ viewport: { width: 1000, height: 900 } })
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto(base)
      await page.locator('.categories .tile').first().click()
      await page.locator('.pro-card').first().click()
      await page.locator('.bio').waitFor()
      assert.deepEqual(errors, [])
    } finally {
      await browser.close()
    }
  },
)
test(
  'Chrome · kërkimi, llogaritë demo, rezervimi, biseda live dhe vlerësimi',
  { skip: !process.env.BROWSER_TEST },
  async () => {
    const browser = await chromium.launch({ channel: 'chrome' })
    const errors = []
    async function tab(width = 1280) {
      const page = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce' })
      page.setDefaultTimeout(5500)
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
      })
      await page.goto(base)
      await page.locator('.hero').waitFor()
      return page
    }
    const btn = (p, name) => p.getByRole('button', { name, exact: true }).first().click()
    const snap = async (p, k) => {
      await p.waitForTimeout(350)
      await p.screenshot({ path: '/tmp/mks-' + k + '.jpg' })
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        k + ' overflow',
      )
    }
    let c, m, a
    try {
      c = await tab()
      await btn(c, 'Eksploro')
      await snap(c, 'explore')
      await btn(c, 'Pastrim dhe organizim')
      await c.locator('.mega-right').getByText('Pastrim dritaresh', { exact: true }).click()
      await c.locator('.pro-card').first().waitFor()
      await snap(c, 'results')
      await c.getByText('Arben Krasniqi', { exact: true }).first().click()
      await snap(c, 'pro')
      await btn(c, 'Rezervo termin')
      await btn(c, 'Klient')
      await btn(c, '11:00')
      assert.match(
        await c.locator('dialog select').first().locator('option:checked').textContent(),
        /Pastrim dritaresh/,
      )
      await c.locator('dialog .primary').click()
      await c.getByText('Në pritje', { exact: true }).last().waitFor()
      await snap(c, 'client')
      m = await tab()
      await btn(m, 'Kyçu')
      await btn(m, 'Mjeshtër')
      await m.locator('.summaries').waitFor()
      await snap(m, 'dashboard')
      await btn(m, 'Prano')
      await btn(m, 'Përfundo punën')
      await btn(c, 'Vlerëso')
      await c.locator('dialog textarea').fill('Puna u krye në kohë.')
      await btn(c, 'Publiko vlerësimin')
      await c.locator('.booking .rating').first().waitFor()
      await c.getByText('Mesazh', { exact: true }).first().click()
      await c.getByPlaceholder('Shkruaj mesazh…').fill('Përshëndetje!')
      await btn(c, 'Dërgo')
      await m.getByText('Mesazhet', { exact: true }).first().click()
      await m.getByText('Përshëndetje!').first().waitFor()
      await m.getByPlaceholder('Shkruaj mesazh…').fill('Mirë se erdhët!')
      await btn(m, 'Dërgo')
      await c.getByText('Mirë se erdhët!').waitFor()
      await snap(c, 'chat')
      a = await tab(390)
      await btn(a, 'Menuja')
      await btn(a, 'Kyçu')
      await btn(a, 'Admin')
      await a.locator('.summaries').waitFor()
      await snap(a, 'admin-mobile')
      await a.locator('a[href="/panel/verifikimi"]').click()
      await a.locator('.mini').first().waitFor()
      await snap(a, 'verify')
      await c.goto(base)
      await btn(c, 'Kërko ndihmë')
      await c.locator('dialog select').first().selectOption('1')
      await c.locator('dialog textarea').fill('Kërkesë nga klienti demo')
      await c.locator('dialog .primary').click()
      await m.goto(base + '/panel/rezervimet')
      await m.getByText('Kërkesë nga klienti demo').first().waitFor()
      await m.getByText('Kërkesë nga klienti demo').locator('..').locator('button').click()
      await c.locator('.booking').getByText('Kërkesë nga klienti demo').waitFor()
      const registrant = await tab(390)
      await btn(registrant, 'Menuja')
      await registrant.locator('.dropdown').getByText('Bëhu mjeshtër').click()
      const form = registrant.locator('dialog form')
      await form.locator('[name=name]').fill('Dardan Testi')
      await form.locator('[name=price]').fill('25')
      await form.locator('[name=email]').fill('regjistrim@example.org')
      await form.locator('[name=password]').fill('Testi12345!')
      await form.locator('button.primary').click()
      await registrant.getByText('Profili është në pritje të verifikimit.').waitFor()
      await a.reload()
      await a.getByText('Dardan Testi').locator('../..').getByText('Verifiko').click()
      await registrant.getByText('Statusi yt', { exact: false }).waitFor()
      await btn(registrant, 'Tema e errët')
      await registrant.goto(base)
      await registrant.locator('.hero').waitFor()
      await snap(registrant, 'dark')
      assert.equal(await registrant.locator('html').getAttribute('data-theme'), 'dark')
      for (const w of [320, 390, 768, 1440]) {
        await c.setViewportSize({ width: w, height: 820 })
        await c.goto(base)
        await c.locator('.hero').waitFor()
        await c.locator('.projects').scrollIntoViewIfNeeded()
        await snap(c, 'projects-' + w)
        await c.locator('.project-tabs button').last().click()
        await c.locator('.project-tabs button').first().click()
        await c.locator('.tabs button').nth(2).click()
        await c.locator('.categories .tile').first().click()
        await c.locator('.pro-card').first().waitFor()
        await snap(c, 'results-' + w)
        await c.locator('.pro-card').first().click()
        await c.locator('.bio').waitFor()
        await snap(c, 'pro-' + w)
      }
      assert.deepEqual(errors, [])
    } catch (e) {
      for (const [i, p] of [c, m, a].entries())
        if (p) {
          console.log(i, p.url(), (await p.locator('body').innerText()).slice(0, 650))
          await p.screenshot({ path: '/tmp/mks-fail' + i + '.jpg' })
        }
      console.log(errors)
      throw e
    } finally {
      await browser.close()
    }
  },
)
