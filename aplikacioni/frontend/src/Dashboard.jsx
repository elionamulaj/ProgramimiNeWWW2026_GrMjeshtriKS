import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarDays,
  CalendarCheck,
  Star,
  Users,
  BriefcaseBusiness,
  UserRound,
  Heart,
  MessageCircle,
  LogOut,
  Bell,
  Flag,
  Tags,
  Settings2,
  Send,
  Trash2,
  Check,
  Plus,
  Pencil,
  ShieldCheck,
  ChevronRight,
  Search,
  Siren,
  Camera,
} from 'lucide-react'
import {
  useApp,
  api,
  avatar,
  City,
  Modal,
  Submit,
  Empty,
  ProCard,
  Rating,
  img,
  dateLabel,
  dateString,
  currency,
  normalize,
  useFormAction,
} from './shared'
import './dashboard.css'
const Chart = lazy(() => import('./Chart'))
const tabs = {
  ballina: ['Përmbledhja', LayoutDashboard],
  rezervimet: ['Rezervimet', CalendarDays],
  kalendar: ['Kalendari', CalendarCheck],
  sherbimet: ['Shërbimet e mia', BriefcaseBusiness],
  mesazhet: ['Mesazhet', MessageCircle],
  preferuar: ['Të preferuarit', Heart],
  vleresimet: ['Vlerësimet', Star],
  njoftimet: ['Njoftimet', Bell],
  profili: ['Profili im', UserRound],
  perdoruesit: ['Përdoruesit', Users],
  verifikimi: ['Verifikimi', ShieldCheck],
  kategorite: ['Kategoritë', Tags],
  raportimet: ['Raportimet', Flag],
}
const roles = { client: 'Klient', pro: 'Mjeshtër', admin: 'Administrator' }
const navigation = {
  client: ['ballina', 'rezervimet', 'mesazhet', 'preferuar', 'vleresimet', 'njoftimet', 'profili'],
  pro: [
    'ballina',
    'rezervimet',
    'kalendar',
    'sherbimet',
    'mesazhet',
    'vleresimet',
    'njoftimet',
    'profili',
  ],
  admin: [
    'ballina',
    'perdoruesit',
    'verifikimi',
    'kategorite',
    'rezervimet',
    'vleresimet',
    'raportimet',
    'profili',
  ],
}
const statuses = {
  pending: 'Në pritje',
  accepted: 'Pranuar',
  done: 'Përfunduar',
  declined: 'Refuzuar',
  cancelled: 'Anuluar',
}
const panel = (t) => (t === 'ballina' ? '/panel' : '/panel/' + t)
function Profile({ data, save }) {
  const { user, cities, categoryName } = useApp()
  const [area, setArea] = useState(user.city_id)
  const p = data.profile
  return (
    <form
      className="card stack"
      onSubmit={(e) => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        save(
          '/profile',
          { ...Object.fromEntries(form), city_id: area, areas: form.getAll('areas') },
          'PUT',
          'Profili u ruajt.',
        )
      }}
    >
      <div className="row">
        {avatar(user, 58)}
        <div>
          <b>{user.name}</b>
          <p>
            {user.email} · {roles[user.role]}
          </p>
        </div>
      </div>
      <label>
        Emri dhe mbiemri
        <input name="name" required minLength={2} maxLength={80} defaultValue={user.name} />
      </label>
      <label>
        Qyteti
        <City value={area} onChange={setArea} />
      </label>
      {p && (
        <>
          <p>
            {categoryName(p.category_id)} ·{' '}
            {p.verified ? 'Profil i verifikuar' : 'Në pritje të verifikimit'}
          </p>
          <label>
            Disponueshmëria
            <select name="availability" defaultValue={p.availability}>
              <option value="free">I disponueshëm</option>
              <option value="busy">I zënë</option>
              <option value="off">Joaktiv</option>
            </select>
          </label>
          <label>
            Rreth meje
            <textarea name="bio" maxLength={1200} defaultValue={p.bio} />
          </label>
          <b>Qytetet ku ofroj shërbime</b>
          <div className="areas">
            {cities.map((c) => (
              <label className="row" key={c.id}>
                <input
                  type="checkbox"
                  value={c.id}
                  name="areas"
                  defaultChecked={data.areas.includes(c.id)}
                />
                {c.name}
              </label>
            ))}
          </div>
        </>
      )}
      <button className="primary">
        Ruaj ndryshimet <Check size={18} />
      </button>
    </form>
  )
}
function Services({ data, save }) {
  const [edit, setEdit] = useState(null)
  const { toast } = useApp()
  function upload(e) {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast('Fotoja duhet të jetë më e vogël se 2 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => save('/photos', { photo: reader.result }, 'POST', 'Fotoja u shtua.')
    reader.readAsDataURL(file)
    e.target.value = ''
  }
  return (
    <div className="stack">
      <div className="card stack">
        <h3>Shërbimet dhe çmimet</h3>
        {data.services.map((s) => (
          <div className="row between line" key={s.id}>
            <span>{s.name}</span>
            <b>{currency(s.price)}</b>
            <div className="row">
              <button className="icon" onClick={() => setEdit(s)} aria-label="Ndrysho">
                <Pencil size={16} />
              </button>
              <button
                className="icon"
                aria-label="Hiq shërbimin"
                onClick={() => save('/services/' + s.id, {}, 'DELETE', 'Shërbimi u hoq.')}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        <button className="secondary" onClick={() => setEdit({})}>
          <Plus size={17} /> Shto shërbim
        </button>
      </div>
      <div className="card stack">
        <h3>Fotografitë e punëve</h3>
        <div className="gallery">
          {data.photos.map((f) => (
            <div key={f.id}>
              <img src={img(f.url)} alt="Punë e realizuar" />
              <button
                className="muted-btn"
                onClick={() => save('/photos/' + f.id, {}, 'DELETE', 'Fotoja u hoq.')}
              >
                <Trash2 size={14} /> Hiq
              </button>
            </div>
          ))}
        </div>
        <label className="secondary upload">
          <Camera size={18} /> Shto fotografi
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} />
        </label>
      </div>
      {edit && (
        <Modal title={edit.id ? 'Ndrysho shërbimin' : 'Shto shërbim'} close={() => setEdit(null)}>
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault()
              const ok = await save(
                edit.id ? '/services/' + edit.id : '/services',
                Object.fromEntries(new FormData(e.currentTarget)),
                edit.id ? 'PUT' : 'POST',
                'Shërbimi u ruajt.',
              )
              if (ok) setEdit(null)
            }}
          >
            <label>
              Emri
              <input name="name" minLength={2} maxLength={120} defaultValue={edit.name} required />
            </label>
            <label>
              Çmimi (€)
              <input
                type="number"
                step="0.01"
                min="1"
                max="99999"
                name="price"
                defaultValue={edit.price}
                required
              />
            </label>
            <Submit>Ruaj</Submit>
          </form>
        </Modal>
      )}
    </div>
  )
}
function Messages({ data, save }) {
  const { user, pros } = useApp()
  const [params, set] = useSearchParams(),
    [value, type] = useState('')
  const end = useRef(),
    contacts = new Map()
  for (const m of [...data.messages].reverse()) {
    const uid = m.sender === user.id ? m.recipient : m.sender
    if (!contacts.has(uid)) contacts.set(uid, { id: uid, name: m.name, avatar: m.avatar })
  }
  const current = Number(params.get('me')) || contacts.keys().next().value
  if (current && !contacts.has(current)) {
    const b = data.bookings.find((b) => [b.pro_id, b.client_id].includes(current))
    const p = pros.find((p) => p.id === current)
    if (p || b) contacts.set(current, p || { id: current, name: user.role === 'pro' ? b.client : b.pro })
  }
  const other = contacts.get(current)
  useEffect(() => {
    if (end.current) end.current.scrollTop = end.current.scrollHeight
  }, [current, data.messages.length])
  if (!other)
    return (
      <Empty>
        Nuk ke ende biseda.
        {user.role === 'client' && (
          <Link className="text-button more" to="/kerko">
            Gjej mjeshtër
          </Link>
        )}
      </Empty>
    )
  const thread = data.messages.filter((m) => m.sender === current || m.recipient === current)
  return (
    <div className="chat card">
      <div className="contacts">
        {[...contacts.values()].map((p) => (
          <button
            key={p.id}
            className={p.id === current ? 'chosen' : ''}
            onClick={() => {
              set({ me: p.id })
              type('')
            }}
          >
            {avatar(p, 34)}
            {p.name}
          </button>
        ))}
      </div>
      <div className="thread">
        <div className="row">
          {avatar(other, 38)}
          <b>{other.name}</b>
        </div>
        <div ref={end}>
          {thread.length === 0 && <p>Shkruaj mesazhin e parë për {other.name}.</p>}
          {thread.map((m) => (
            <div key={m.id} className={'bubble ' + (user.id === m.sender ? 'mine' : '')}>
              {m.body}
              <small>{dateLabel(m.created_at)}</small>
            </div>
          ))}
        </div>
        <form
          className="row"
          onSubmit={async (e) => {
            e.preventDefault()
            if (
              value.trim() &&
              (await save('/messages', { recipient: current, body: value }, 'POST', ''))
            )
              type('')
          }}
        >
          <input
            value={value}
            onChange={(e) => type(e.target.value)}
            required
            maxLength={1600}
            aria-label="Mesazhi"
            placeholder="Shkruaj mesazh…"
          />
          <button aria-label="Dërgo" className="primary">
            <Send size={17} />
          </button>
        </form>
      </div>
    </div>
  )
}
function Review({ job, close, refresh }) {
  const [stars, rate] = useState(5)
  const { run, busy, error } = useFormAction()
  return (
    <Modal title="Vlerëso punën" close={close}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          const comment = e.target.comment.value
          run(async () => {
            await api('/reviews', { booking_id: job.id, stars, comment })
            await refresh()
            close()
          })
        }}
      >
        <p>
          {job.pro} · {job.service}
        </p>
        <div className="row">
          {[1, 2, 3, 4, 5].map((n) => (
            <button aria-label={n + ' yje'} key={n} type="button" onClick={() => rate(n)}>
              <Star size={30} color="#f3ae16" fill={n <= stars ? '#f3ae16' : 'none'} />
            </button>
          ))}
        </div>
        <textarea name="comment" required maxLength={800} placeholder="Si shkoi puna?" />
        {error}
        <Submit busy={busy}>Publiko vlerësimin</Submit>
      </form>
    </Modal>
  )
}
function Jobs({ tab, data, save, refresh, loadAll }) {
  const { cityName, categoryName, user } = useApp()
  const [status, filter] = useState(''),
    [job, review] = useState(),
    [date, choose] = useState(dateString(new Date())),
    [limit, more] = useState(10)
  const pro = user.role === 'pro',
    client = user.role === 'client',
    home = tab === 'ballina',
    calendar = tab === 'kalendar'
  const visible = data.bookings.filter(
    (b) => (!status || b.status === status) && (!calendar || b.scheduled.startsWith(date)),
  )
  if (calendar) visible.sort((a, b) => a.scheduled.localeCompare(b.scheduled))
  const rows = visible.slice(0, home ? 3 : limit)
  const hasMore =
    data.counts && data.counts.reduce((sum, row) => sum + row.total, 0) > data.bookings.length
  return (
    <div className="stack">
      {home ? (
        <div className="row between">
          <h3>Rezervimet e fundit</h3>
          <Link className="text-button" to="/panel/rezervimet">
            Të gjitha <ChevronRight size={17} />
          </Link>
        </div>
      ) : (
        <>
          {calendar && (
            <div className="card stack">
              <label>
                Data e punës
                <input type="date" value={date} onChange={(e) => choose(e.target.value)} />
              </label>
              <div className="row wrap">
                {[
                  ...new Set(
                    data.bookings
                      .filter((b) => ['pending', 'accepted'].includes(b.status))
                      .map((b) => b.scheduled.slice(0, 10)),
                  ),
                ]
                  .sort()
                  .map((d) => (
                    <button className="mini" key={d} onClick={() => choose(d)}>
                      {d.split('-').reverse().join('.')}
                    </button>
                  ))}
              </div>
            </div>
          )}
          <div className="row wrap job-filter">
            {Object.entries({ '': 'Të gjitha', ...statuses }).map(([key, label]) => (
              <button
                key={key}
                className={status === key ? 'chosen' : ''}
                onClick={() => {
                  filter(key)
                  more(10)
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
      {!calendar &&
        !status &&
        data.requests.map((e) => (
          <article className="card stack" key={e.id}>
            <b className="row error">
              <Siren size={20} /> Kërkesë urgjente · {categoryName(e.category_id)}
            </b>
            <p>{e.details}</p>
            <small>
              {e.client} · {cityName(e.city_id)}
            </small>
            <button
              className="secondary"
              onClick={() =>
                save(
                  '/emergencies/' + e.id,
                  {},
                  'PUT',
                  pro ? 'E pranove punën urgjente.' : 'Kërkesa u anulua.',
                )
              }
            >
              {pro ? 'Prano urgjencën' : 'Anulo kërkesën'}
            </button>
          </article>
        ))}
      {!rows.length && (calendar || status || !data.requests.length) && (
        <Empty>Nuk ka rezervime për t’u shfaqur.</Empty>
      )}
      {rows.map((b) => {
        const change = (status) =>
          save('/bookings/' + b.id, { status }, 'PUT', 'Statusi i rezervimit u ndryshua.')
        return (
          <article className="card booking" key={b.id}>
            <div className="row between wrap">
              <h3>
                {!!b.urgent && <Siren size={19} className="error" />} {b.service}
              </h3>
              <span className={'status ' + b.status}>{statuses[b.status]}</span>
            </div>
            <p>
              {client ? b.pro : pro ? b.client : b.client + ' · ' + b.pro} · {cityName(b.city_id)}
            </p>
            <div className="row between wrap">
              <small>{dateLabel(b.scheduled)}</small>
              <b>{b.urgent ? 'Me marrëveshje' : currency(b.price)}</b>
            </div>
            {b.details && <p>{b.details}</p>}
            <div className="row wrap">
              {pro && b.status === 'pending' && (
                <>
                  <button className="primary" onClick={() => change('accepted')}>
                    Prano
                  </button>
                  <button className="secondary" onClick={() => change('declined')}>
                    Refuzo
                  </button>
                </>
              )}
              {pro && b.status === 'accepted' && (
                <button className="primary" onClick={() => change('done')}>
                  Përfundo punën
                </button>
              )}
              {!pro && ['pending', 'accepted'].includes(b.status) && (
                <button className="secondary" onClick={() => change('cancelled')}>
                  Anulo rezervimin
                </button>
              )}
              {client && b.status === 'done' && !b.review_id && (
                <button className="primary" onClick={() => review(b)}>
                  Vlerëso
                </button>
              )}
              {(client || pro) && (
                <Link
                  className="text-button"
                  to={'/panel/mesazhet?me=' + (pro ? b.client_id : b.pro_id)}
                >
                  <MessageCircle size={16} /> Mesazh
                </Link>
              )}
              {b.stars && <Rating rating={b.stars} />}
            </div>
          </article>
        )
      })}
      {!home && hasMore && visible.length <= limit && (
        <button className="secondary" onClick={loadAll}>
          Ngarko rezervimet e mëparshme
        </button>
      )}
      {!home && visible.length > limit && (
        <button className="secondary" onClick={() => more(limit + 15)}>
          Shfaq më shumë
        </button>
      )}
      {job && <Review job={job} close={() => review(null)} refresh={refresh} />}
    </div>
  )
}
function Manage({ tab, data, save }) {
  const { categoryName } = useApp()
  const [term, setTerm] = useState(''),
    [limit, more] = useState(20),
    [filter, setFilter] = useState('')
  const type = {
    perdoruesit: 'users',
    verifikimi: 'users',
    vleresimet: 'reviews',
    kategorite: 'categories',
    raportimet: 'reports',
  }[tab]
  const all = data[type].filter(
    (r) =>
      (!filter || r.role === filter) &&
      (tab !== 'verifikimi' || r.role === 'pro') &&
      normalize([r.name, r.email, r.reason, r.pro, r.comment].join(' ')).includes(normalize(term)),
  )
  if (tab === 'verifikimi') all.sort((a, b) => a.verified - b.verified)
  function toggle(action, id, value) {
    return save('/admin/' + action + '/' + id, { state: !value }, 'PUT', 'Ndryshimi u ruajt.')
  }
  return (
    <div className="card stack">
      {type === 'categories' && (
        <form
          className="row"
          onSubmit={async (e) => {
            e.preventDefault()
            const form = e.currentTarget
            if (
              await save(
                '/admin/categories',
                { name: form.elements.name.value },
                'POST',
                'Kategoria u shtua.',
              )
            )
              form.reset()
          }}
        >
          <input name="name" required minLength={2} maxLength={80} placeholder="Kategori e re" />
          <button className="primary">Shto</button>
        </form>
      )}
      <div className="row">
        <input
          placeholder="Kërko…"
          aria-label="Kërko"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        {tab === 'perdoruesit' && (
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Roli">
            <option value="">Të gjithë</option>
            <option value="client">Klientë</option>
            <option value="pro">Mjeshtër</option>
          </select>
        )}
      </div>
      <small>{all.length} rezultate</small>
      {all.slice(0, limit).map((r) => (
        <div className="line row between wrap" key={r.id}>
          <div>
            <b>
              {r.name || r.author} {r.pro && ' → ' + r.pro}
            </b>
            {r.email && (
              <p>
                {r.email} · {r.category_id ? categoryName(r.category_id) : roles[r.role]}
              </p>
            )}
            {r.comment && (
              <>
                <Rating rating={r.stars} />
                <p>{r.comment}</p>
              </>
            )}
            {r.reason && <p>{r.reason}</p>}
          </div>
          {tab === 'verifikimi' ? (
            <button className="mini" onClick={() => toggle('verified', r.id, r.verified)}>
              {r.verified ? 'Hiq verifikimin' : 'Verifiko'}
            </button>
          ) : ['categories', 'users'].includes(type) && r.role !== 'admin' ? (
            <button className="mini" onClick={() => toggle(type, r.id, r.active)}>
              {r.active ? 'Çaktivizo' : 'Aktivizo'}
            </button>
          ) : type === 'reports' ? (
            <button className="mini" onClick={() => toggle(type, r.id, r.resolved)}>
              {r.resolved ? 'Rihap' : 'Shëno si të zgjidhur'}
            </button>
          ) : type === 'reviews' ? (
            <button className="mini" onClick={() => toggle(type, r.id, true)}>
              Hiq vlerësimin
            </button>
          ) : null}
        </div>
      ))}
      {limit < all.length && (
        <button className="secondary" onClick={() => more(limit + 20)}>
          Shfaq më shumë
        </button>
      )}
    </div>
  )
}
function Overview({ data }) {
  const { user, favorites, search, show } = useApp()
  const admin = user.role === 'admin',
    pro = user.role === 'pro'
  const done = data.bookings.filter((b) => b.status === 'done')
  const counts = Object.keys(statuses).map((status) => ({
    name: statuses[status],
    total: admin
      ? data.counts.find((c) => c.status === status)?.total || 0
      : data.bookings.filter((b) => b.status === status).length,
  }))
  const stats = admin
    ? [
        ['Përdorues', data.users.length],
        ['Për verifikim', data.users.filter((u) => u.verified === 0).length],
        ['Punë të kryera', counts[2].total],
        ['Raportime', data.reports.filter((r) => !r.resolved).length],
      ]
    : [
        ['Në pritje', counts[0].total],
        ['Punë aktive', counts[1].total],
        ['Të kryera', done.length],
        pro
          ? ['Të ardhura', currency(done.reduce((sum, b) => sum + b.price, 0))]
          : ['Të preferuar', favorites.length],
      ]
  return (
    <>
      <div className="grid four summaries">
        {stats.map(([key, value]) => (
          <div key={key}>
            <small>{key}</small>
            <h3>{value}</h3>
          </div>
        ))}
      </div>
      {user.role === 'client' ? (
        <div className="row wrap">
          <button className="primary" onClick={() => search('')}>
            <Search size={18} /> Gjej mjeshtër
          </button>
          <button className="secondary error" onClick={() => show('urgent')}>
            <Siren size={18} /> Kërkesë urgjente
          </button>
        </div>
      ) : (
        <>
          {pro && (
            <Link className="row between card" to="/panel/profili">
              {!data.profile.verified
                ? 'Profili është në pritje të verifikimit.'
                : 'Statusi yt · ' +
                  { free: 'I disponueshëm', busy: 'I zënë', off: 'Joaktiv' }[data.profile.availability]}
              <Settings2 size={20} />
            </Link>
          )}
          <Suspense fallback={<div className="spinner" />}>
            <Chart counts={counts} />
          </Suspense>
        </>
      )}
    </>
  )
}
export default function Dashboard() {
  const { user, version, reload, toast, logout, pros, favorites, unread } = useApp()
  const { tab = 'ballina' } = useParams()
  const [data, set] = useState(null),
    [failed, setFailed] = useState('')
  const pageLimit = useRef(300)
  const load = useCallback(
    () =>
      api('/dashboard?limit=' + pageLimit.current).then((d) => {
        set(d)
        setFailed('')
      }),
    [],
  )
  useEffect(() => {
    load().catch((e) => setFailed(e.message))
  }, [load, version, tab])
  useEffect(() => {
    if (tab === 'njoftimet' && unread)
      api('/seen', {}, 'PUT')
        .then(reload)
        .catch((e) => toast(e.message))
  }, [tab, unread])
  const refresh = () => Promise.all([load(), reload()])
  async function save(path, body, method, msg) {
    try {
      await api(path, body, method)
      await refresh()
      if (msg) toast(msg)
      return true
    } catch (e) {
      toast(e.message)
      return false
    }
  }
  const links = navigation[user.role],
    props = {
      data,
      save,
      tab,
      refresh,
      loadAll: () => {
        pageLimit.current = Math.min(100000, pageLimit.current + 5000)
        load().catch((e) => toast(e.message))
      },
    }
  return (
    <main className="panel-bg">
      <div className="container panel">
        <aside>
          <div className="row">
            {avatar(user, 46)}
            <div>
              <b>{user.name}</b>
              <p>{roles[user.role]}</p>
            </div>
          </div>
          <div className="panel-links">
            {links.map((t) => {
              const [name, Icon] = tabs[t]
              return (
                <Link key={t} className={t === tab ? 'chosen' : ''} to={panel(t)}>
                  <Icon size={18} />
                  {name}
                  {t === 'njoftimet' && !!unread && ' (' + unread + ')'}
                </Link>
              )
            })}
            <button onClick={logout}>
              <LogOut size={18} /> Çkyçu
            </button>
          </div>
        </aside>
        <section className="stack">
          <h1>
            {tab === 'ballina' ? 'Përshëndetje, ' + user.name.split(' ')[0] + '!' : tabs[tab]?.[0]}
          </h1>
          {failed ? (
            <Empty>{failed}</Empty>
          ) : !data ? (
            <div className="spinner" />
          ) : !links.includes(tab) ? (
            <Link to="/panel">Kthehu te paneli</Link>
          ) : (
            <>
              {tab === 'ballina' && <Overview data={data} />}
              {['ballina', 'rezervimet', 'kalendar'].includes(tab) && <Jobs key={tab} {...props} />}
              {tab === 'profili' && <Profile {...props} />}
              {tab === 'sherbimet' && <Services {...props} />}
              {tab === 'mesazhet' && <Messages {...props} />}
              {tab === 'preferuar' && (
                <div className="grid two">
                  {!favorites.length && <Empty>Ende nuk ke të preferuar.</Empty>}
                  {pros
                    .filter((p) => favorites.includes(p.id))
                    .map((p) => (
                      <ProCard key={p.id} p={p} />
                    ))}
                </div>
              )}
              {tab === 'njoftimet' &&
                (data.notifications.length ? (
                  data.notifications.map((n) => (
                    <Link
                      key={n.id}
                      to={n.description.includes('mesazh') ? '/panel/mesazhet' : '/panel/rezervimet'}
                      className="card row"
                    >
                      <Bell size={20} />
                      <div>
                        {n.description}
                        <br />
                        <small>{dateLabel(n.created_at)}</small>
                      </div>
                    </Link>
                  ))
                ) : (
                  <Empty>Nuk ke njoftime.</Empty>
                ))}
              {tab === 'vleresimet' &&
                user.role !== 'admin' &&
                (data.bookings.some((b) => b.stars) ? (
                  data.bookings
                    .filter((b) => b.stars)
                    .map((b) => (
                      <article className="card stack" key={b.id}>
                        <Rating rating={b.stars} />
                        <p>{b.comment}</p>
                        <b>
                          {user.role === 'client' ? b.pro : b.client} · {b.service}
                        </b>
                      </article>
                    ))
                ) : (
                  <Empty>Ende nuk ka vlerësime.</Empty>
                ))}
              {user.role === 'admin' &&
                ['perdoruesit', 'verifikimi', 'kategorite', 'raportimet', 'vleresimet'].includes(
                  tab,
                ) && <Manage key={tab} {...props} />}
            </>
          )}
        </section>
      </div>
    </main>
  )
}
