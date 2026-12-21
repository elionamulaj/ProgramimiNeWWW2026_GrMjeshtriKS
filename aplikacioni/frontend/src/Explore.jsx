import { useState, useEffect, lazy, Suspense } from 'react'
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  BadgeCheck,
  Flag,
  Map,
  MapPin,
  MessageCircle,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Siren,
} from 'lucide-react'
import {
  useApp,
  api,
  Modal,
  City,
  SearchBar,
  ProCard,
  Rating,
  Empty,
  avatar,
  matchPros,
  minPrice,
  currency,
  dateString,
  img,
  useFormAction,
  Submit,
  normalize,
} from './shared'
const AreaMap = lazy(() => import('./AreaMap'))
export function Results() {
  const { pros, categories, city, setCity, cityName, search } = useApp()
  const [params] = useSearchParams()
  const q = params.get('q') || '',
    area = Number(params.get('qyteti') ?? city)
  const [filters, set] = useState({ price: '', rating: 0, free: false, category: 0, sort: 'rating' })
  const [map, setMap] = useState(false),
    [limit, expand] = useState(12)
  const change = (patch) => {
    set({ ...filters, ...patch })
    expand(12)
  }
  useEffect(() => {
    setCity(area)
    change({ category: 0 })
    setMap(false)
  }, [q, area])
  const list = matchPros(pros, q, area, categories)
    .filter(
      (p) =>
        (!filters.category || p.category_id === filters.category) &&
        (!filters.price || minPrice(p, q) <= Number(filters.price)) &&
        p.rating >= filters.rating &&
        (!filters.free || p.availability === 'free'),
    )
    .sort((a, b) =>
      filters.sort === 'price'
        ? minPrice(a, q) - minPrice(b, q)
        : filters.sort === 'jobs'
          ? b.jobs - a.jobs
          : b.rating - a.rating,
    )
  return (
    <main className="container page">
      <Link className="back-link" to="/">
        <ArrowLeft size={18} /> Ballina
      </Link>
      <SearchBar short initial={q} onSearch={(value) => search(value, city)} />
      <div className="row between wrap">
        <h1>
          {q || 'Të gjithë mjeshtrit'} <span className="accent">në {cityName(area)}</span>
        </h1>
        <button className="secondary" onClick={() => setMap(!map)}>
          <Map size={18} />
          {map ? 'Mbyll hartën' : 'Harta'}
        </button>
      </div>
      {map && (
        <Suspense fallback={<div className="empty">Duke hapur hartën…</div>}>
          <AreaMap city={area} pros={list} />
        </Suspense>
      )}
      <div className="filters row wrap">
        <SlidersHorizontal size={19} />
        <select
          aria-label="Kategoria"
          value={filters.category}
          onChange={(e) => change({ category: +e.target.value })}
        >
          <option value={0}>Çdo kategori</option>
          {categories.map((c) => (
            <option value={c.id} key={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Vlerësimi"
          value={filters.rating}
          onChange={(e) => change({ rating: +e.target.value })}
        >
          <option value="0">Vlerësimi</option>
          <option value="4">4+ yje</option>
          <option value="4.8">4.8+ yje</option>
          <option value="5">5 yje</option>
        </select>
        <input
          aria-label="Çmimi maksimal"
          type="number"
          min="1"
          placeholder="Deri në (€)"
          value={filters.price}
          onChange={(e) => change({ price: e.target.value })}
        />
        <label className="row">
          <input
            type="checkbox"
            checked={filters.free}
            onChange={(e) => change({ free: e.target.checked })}
          />{' '}
          Vetëm të lirë
        </label>
        <select
          aria-label="Rendit"
          value={filters.sort}
          onChange={(e) => change({ sort: e.target.value })}
        >
          <option value="rating">Më të vlerësuarit</option>
          <option value="price">Çmimi më i ulët</option>
          <option value="jobs">Më shumë punë</option>
        </select>
      </div>
      <p>
        {list.length} {list.length === 1 ? 'rezultat' : 'rezultate'}
      </p>
      <div className="grid three">
        {list.slice(0, limit).map((p) => (
          <ProCard key={p.id} p={p} q={q} area={area} />
        ))}
      </div>
      {!list.length && (
        <Empty>
          <h3>Nuk gjetëm mjeshtër për këtë kërkim.</h3>
          <p>Provo një shërbim tjetër ose ndrysho filtrat.</p>
          <button
            className="primary more"
            onClick={() => {
              change({ price: '', rating: 0, free: false, category: 0 })
              search('', area)
            }}
          >
            Pastro kërkimin
          </button>
        </Empty>
      )}
      {list.length > limit && (
        <button className="secondary more" onClick={() => expand(limit + 12)}>
          Shfaq më shumë <ArrowRight size={18} />
        </button>
      )}
    </main>
  )
}
export function Emergency() {
  const { city, show, categories, toast } = useApp()
  const [area, setArea] = useState(city || 1)
  const { busy, error, run } = useFormAction()
  const nav = useNavigate()
  function submit(e) {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.currentTarget))
    run(async () => {
      const r = await api('/emergencies', { ...body, city_id: area })
      toast('U njoftuan ' + r.total + ' mjeshtër.')
      show('')
      nav('/panel/rezervimet')
    })
  }
  return (
    <Modal title="Kërkesë urgjente" close={() => show('')}>
      <form className="stack" onSubmit={submit}>
        <p>
          Kërkesa u dërgohet mjeshtërve të lirë në zonë. Çmimin e caktoni me mjeshtrin që pranon punën.
        </p>
        <label>
          Shërbimi
          <select name="category_id" defaultValue={3}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Qyteti
          <City value={area} onChange={setArea} />
        </label>
        <label>
          Çfarë ka ndodhur?
          <textarea
            required
            name="details"
            maxLength={1200}
            placeholder="P.sh. Më është çarë një tub në banjë."
          />
        </label>
        {error}
        <Submit busy={busy}>
          <Siren size={17} /> Njofto mjeshtrit
        </Submit>
      </form>
    </Modal>
  )
}
function Booking({ p, taken, close, area, selected }) {
  const { toast } = useApp()
  const { busy, error, run } = useFormAction()
  const [date, setDate] = useState(dateString(new Date(Date.now() + 86400000)))
  const [time, setTime] = useState('')
  const [service, select] = useState(selected || p.services[0])
  const [city, choose] = useState(area)
  const { cities } = useApp()
  const nav = useNavigate()
  function submit(e) {
    e.preventDefault()
    const details = e.target.details.value
    run(async () => {
      if (!time) throw Error('Zgjidh një orë të lirë.')
      await api('/bookings', {
        pro_id: p.id,
        service_id: service.id,
        city_id: city,
        details,
        scheduled: date + ' ' + time,
      })
      toast('Kërkesa iu dërgua mjeshtrit.')
      close()
      nav('/panel/rezervimet')
    })
  }
  return (
    <Modal title="Rezervo një termin" close={close}>
      <form className="stack" onSubmit={submit}>
        <div className="row">
          {avatar(p, 40)}
          <b>{p.name}</b>
        </div>
        <label>
          Shërbimi
          <select
            value={service.id}
            onChange={(e) => select(p.services.find((s) => s.id === +e.target.value))}
          >
            {p.services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {currency(s.price)}
              </option>
            ))}
          </select>
        </label>
        <div className="grid two">
          <label>
            Qyteti
            <select value={city} onChange={(e) => choose(+e.target.value)}>
              {cities
                .filter((c) => p.areas.includes(c.id))
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Data
            <input
              type="date"
              value={date}
              min={dateString(new Date())}
              required
              onChange={(e) => {
                setDate(e.target.value)
                setTime('')
              }}
            />
          </label>
        </div>
        <label>Ora</label>
        <div className="times">
          {Array.from({ length: 11 }, (_, i) => String(i + 8).padStart(2, '0') + ':00').map((t) => (
            <button
              className={time === t ? 'chosen' : ''}
              key={t}
              type="button"
              disabled={
                !date || taken.includes(date + ' ' + t) || new Date(date + 'T' + t) <= new Date()
              }
              onClick={() => setTime(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <label>
          Detaje shtesë
          <textarea name="details" maxLength={1200} placeholder="Përshkruaj punën që të duhet…" />
        </label>
        {error}
        <Submit busy={busy}>Dërgo kërkesën · {currency(service.price)}</Submit>
      </form>
    </Modal>
  )
}
export function Professional() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { pros, city, categoryName, cityName, favorites, toggleFavorite, user, needClient, toast } =
    useApp()
  const [modal, show] = useState(''),
    [extra, setExtra] = useState({ reviews: [], taken: [] }),
    [limit, expand] = useState(4),
    [photo, setPhoto] = useState(0)
  const { busy, error, run } = useFormAction()
  const p = pros.find((p) => p.id === Number(id))
  const nav = useNavigate()
  useEffect(() => {
    api('/pros/' + id)
      .then(setExtra)
      .catch((e) => toast(e.message))
  }, [id])
  if (!p)
    return (
      <main className="page container">
        <Empty>
          Ky profil nuk është i disponueshëm.
          <Link className="text-button more" to="/kerko">
            Kërko mjeshtër
          </Link>
        </Empty>
      </main>
    )
  const requested = Number(params.get('qyteti')) || city
  const area = p.areas.includes(requested) ? requested : p.city_id
  const selected = p.services.find((s) => normalize(s.name) === normalize(params.get('q') || ''))
  const close = () => show('')
  const book = () => needClient(() => show('book'))
  const chat = () => needClient(() => nav('/panel/mesazhet?me=' + id))
  return (
    <main className="page container">
      <button
        className="back-link"
        onClick={() => (window.history.state?.idx ? nav(-1) : nav('/kerko'))}
      >
        <ArrowLeft size={18} /> Kthehu
      </button>
      <div className="profile-layout">
        <div className="bio">
          <div className="row identity">
            {avatar(p, 94)}
            <div>
              <h1>
                {p.name} <BadgeCheck className="accent" size={24} />
              </h1>
              <p>
                {categoryName(p.category_id)} · {cityName(p.city_id)}
              </p>
              <div className="row">
                <Rating rating={p.rating} count={p.reviews} />
                <small>· {p.jobs} punë të kryera</small>
              </div>
            </div>
          </div>
          <h3>Rreth meje</h3>
          <p>{p.bio || 'Më kontakto për detajet e projektit.'}</p>
          {!!p.photos?.length && (
            <>
              <h3>Fotografitë e punëve</h3>
              <div className="gallery">
                {p.photos.map(({ url, id }, i) => (
                  <button
                    key={id}
                    onClick={() => {
                      setPhoto(i)
                      show('photo')
                    }}
                  >
                    <img src={img(url)} alt={'Puna ' + (i + 1)} />
                  </button>
                ))}
              </div>
            </>
          )}
          <h3>Shërbimet dhe çmimet</h3>
          {p.services.map((s) => (
            <div key={s.id} className="row between line">
              <span>{s.name}</span>
              <b>{currency(s.price)}</b>
            </div>
          ))}
          <h3>Vlerësimet ({p.reviews})</h3>
          {extra.reviews.slice(0, limit).map((r) => (
            <article className="line" key={r.id}>
              <div className="row between">
                <b>{r.name}</b>
                <Rating rating={r.stars} />
              </div>
              <p>{r.comment}</p>
              <small>
                {r.service} · {r.created_at.slice(0, 10)}
              </small>
            </article>
          ))}
          {limit < extra.reviews.length && (
            <button className="text-button more" onClick={() => expand(limit + 8)}>
              Shfaq më shumë
            </button>
          )}
        </div>
        <aside className="card stack">
          <div className="row between">
            <span className={'status ' + p.availability}>
              {p.availability === 'free' ? 'I disponueshëm' : 'I zënë'}
            </span>
            <button className="icon" aria-label="Të preferuarit" onClick={() => toggleFavorite(p.id)}>
              <Heart fill={favorites.includes(p.id) ? '#ef5555' : 'none'} size={21} />
            </button>
          </div>
          <h3>{selected ? currency(selected.price) : 'Nga ' + currency(minPrice(p))}</h3>
          {selected && <p>{selected.name}</p>}
          <span className="row">
            <MapPin size={18} /> {cityName(area)}
          </span>
          <button className="primary" onClick={book}>
            <CalendarDays size={18} /> Rezervo termin
          </button>
          <button className="secondary" onClick={chat}>
            <MessageCircle size={18} /> Dërgo mesazh
          </button>
          <button className="muted-btn" onClick={() => needClient(() => show('report'))}>
            <Flag size={15} /> Raporto profilin
          </button>
        </aside>
      </div>
      {modal === 'book' && (
        <Booking p={p} selected={selected} taken={extra.taken} close={close} area={area} />
      )}
      {modal === 'report' && (
        <Modal title="Raporto profilin" close={close}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              const reason = e.target.reason.value
              run(async () => {
                await api('/reports', { pro_id: p.id, reason })
                toast('Raportimi iu dërgua administratorit.')
                close()
              })
            }}
          >
            <textarea required name="reason" placeholder="Arsyeja e raportimit" maxLength={800} />
            {error}
            <Submit busy={busy}>Raporto</Submit>
          </form>
        </Modal>
      )}
      {modal === 'photo' && (
        <Modal title="Punët e realizuara" wide close={close}>
          <img className="full-img" src={img(p.photos[photo].url)} alt={'Puna ' + (photo + 1)} />
          <div className="row between">
            <button
              aria-label="Mbrapa"
              className="icon"
              onClick={() => setPhoto((photo + p.photos.length - 1) % p.photos.length)}
            >
              <ChevronLeft />
            </button>
            {photo + 1} / {p.photos.length}
            <button
              aria-label="Përpara"
              className="icon"
              onClick={() => setPhoto((photo + 1) % p.photos.length)}
            >
              <ChevronRight />
            </button>
          </div>
        </Modal>
      )}
    </main>
  )
}
