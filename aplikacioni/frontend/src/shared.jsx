import { createContext, useContext, useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ChevronDown,
  Search,
  MapPin,
  Star,
  X,
  Heart,
  BadgeCheck,
  UserRound,
} from 'lucide-react'
import catalog from './catalog.json'

export const Context = createContext(null)
export const useApp = () => useContext(Context)
export const img = (name) =>
  name?.startsWith('/')
    ? name
    : '/images/' +
      name +
      ('bed ceiling clean computer door electrical finish floor garage garden glass mirror moving office outlet packing painting pipes stone tools vacuum'
        .split(' ')
        .includes(name)
        ? '.jpg'
        : '.webp')
export const dateString = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
export const dateLabel = (s) => s.slice(0, 10).split('-').reverse().join('.') + ' · ' + s.slice(11, 16)
export const currency = (n) => Number(n).toLocaleString('de-DE', { maximumFractionDigits: 2 }) + ' €'
export const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
export const services = (c) => catalog[c.id - 1]?.slice(2) || [[c.name, c.image]]
export const minPrice = (p, q = '') =>
  p.services?.find((s) => normalize(s.name) === normalize(q))?.price ??
  Math.min(...(p.services || []).map((s) => s.price))
export const avatar = (p, size = 52) =>
  p?.avatar ? (
    <img className="avatar" width={size} height={size} src={img(p.avatar)} alt="" />
  ) : (
    <span className="avatar" style={{ width: size, height: size }}>
      {p?.name?.charAt(0) || <UserRound />}
    </span>
  )
export const categoryMatches = (c, q) => {
  const term = normalize(q)
  if (!term) return true
  const words = normalize([c.name, c.keywords, ...services(c).map(([name]) => name)].join(' ')).split(
    /\s+/,
  )
  return words.some((w) => w.startsWith(term)) || services(c).some(([n]) => normalize(n).includes(term))
}
export function matchPros(pros, q, city, categories) {
  const term = normalize(q)
  let matching = categories.filter((c) => categoryMatches(c, q))
  if (!matching.length) {
    const parts = term
      .split(/[^a-z0-9]+/)
      .filter(
        (w) =>
          w.length > 2 &&
          !['nje', 'kam', 'per', 'dhe', 'dua', 'kerkoj', 'tek', 'eshte', 'duhet'].includes(w),
      )
    matching = categories.filter((c) =>
      parts.some(
        (w) =>
          categoryMatches(c, w) ||
          normalize(c.keywords)
            .split(' ')
            .some((k) => k.length > 3 && w.startsWith(k)),
      ),
    )
  }
  return pros.filter(
    (p) =>
      (!city || p.areas.includes(city)) &&
      (matching.some((c) => c.id === p.category_id) ||
        normalize(p.name).includes(term) ||
        p.services.some((s) => normalize(s.name).includes(term))),
  )
}
export async function api(path, data, method = data ? 'POST' : 'GET') {
  const res = await fetch('/api' + path, {
    method,
    headers: data ? { 'Content-Type': 'application/json' } : {},
    body: data ? JSON.stringify(data) : undefined,
  })
  if (!res.headers.get('content-type')?.includes('json'))
    throw Error('Lidhja me serverin nuk u realizua.')
  const result = await res.json()
  if (!res.ok) throw Error(result.error || 'Ndodhi një gabim.')
  return result
}
export function Logo() {
  return (
    <Link to="/" className="logo">
      <img src="/mark.svg" alt="" width="36" height="36" />
      Mjeshtri<span>KS</span>
    </Link>
  )
}
export function Modal({ title, close, children, wide = false }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    el.showModal()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
      el.close()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      className={wide ? 'wide' : ''}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-body">
        <div className="row between">
          <h2>{title}</h2>
          <button className="icon" onClick={close} aria-label="Mbyll">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Rating({ rating, count }) {
  return (
    <span className="row rating">
      <Star size={16} fill="#ffbd20" stroke="#ffbd20" />
      {Number(rating).toFixed(1)} {count != null && <small>({count})</small>}
    </span>
  )
}
export function City({ value, onChange, all = false, compact = false, className = '' }) {
  const { cities } = useApp()
  return (
    <div className={'city row ' + className}>
      {!compact && <MapPin size={19} />}
      <select aria-label="Qyteti" value={value} onChange={(e) => onChange(+e.target.value)}>
        {all && <option value={0}>Gjithë Kosova</option>}
        {cities.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </div>
  )
}
export function SearchBar({ short = false, initial = '', onSearch }) {
  const { city, setCity, categories, search } = useApp()
  const [narrow, setNarrow] = useState(window.innerWidth < 680)
  useEffect(() => {
    const resize = () => setNarrow(window.innerWidth < 680)
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  const [open, setOpen] = useState(false),
    [q, setQ] = useState(initial),
    [active, setActive] = useState(-1)
  const input = useRef()
  useEffect(() => setQ(initial), [initial])
  const choices = categories.filter((c) => categoryMatches(c, q)).slice(0, 6)
  function submit(e) {
    e.preventDefault()
    const value = choices[active]?.name || q.trim()
    input.current.blur()
    ;(onSearch || search)(value)
  }
  return (
    <form className={'search-box' + (short ? ' short' : '')} onSubmit={submit}>
      <div className="search-field row">
        <Search size={25} strokeWidth={2.1} />
        <input
          ref={input}
          aria-label="Kërko shërbim"
          placeholder={
            short || narrow
              ? 'Çfarë shërbimi të duhet?'
              : 'Përshkruaj problemin ose shërbimin që të duhet'
          }
          value={q}
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onChange={(e) => {
            setQ(e.target.value)
            setActive(-1)
            setOpen(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false)
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              setOpen(true)
              setActive((a) =>
                Math.max(-1, Math.min(choices.length - 1, a + (e.key === 'ArrowDown' ? 1 : -1))),
              )
            }
          }}
        />
        {q && (
          <button
            className="icon"
            aria-label="Pastro"
            type="button"
            onClick={() => {
              setQ('')
              setActive(-1)
              input.current.focus()
            }}
          >
            <X size={18} />
          </button>
        )}
      </div>
      <div className="row search-action">
        <City value={city} onChange={setCity} all />
        <button className="primary" type="submit">
          Gjej mjeshtër <ArrowRight size={19} />
        </button>
      </div>
      {open && choices.length > 0 && (
        <div className="suggestions">
          <small>{q ? 'Shërbime të ngjashme' : 'Shërbimet më të kërkuara'}</small>
          {choices.map((c, i) => (
            <button
              key={c.id}
              type="button"
              className={i === active ? 'chosen' : ''}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setQ(c.name)
                setActive(-1)
                setOpen(false)
                input.current.blur()
                ;(onSearch || search)(c.name)
              }}
            >
              <Search size={16} />
              {c.name}
              <ArrowRight size={16} />
            </button>
          ))}
        </div>
      )}
    </form>
  )
}
export function ProCard({ p, q = '', area = 0 }) {
  const { categoryName, cityName, favorites, toggleFavorite, user } = useApp()
  const nav = useNavigate()
  const path = '/mjeshter/' + p.id + '?' + new URLSearchParams({ q, qyteti: area })
  const service = p.services.find((s) => normalize(s.name) === normalize(q))
  return (
    <article className="pro-card" onClick={() => nav(path)}>
      <div className="row between">
        {avatar(p, 62)}
        {(!user || user.role === 'client') && (
          <button
            aria-label={favorites.includes(p.id) ? 'Hiq nga të preferuarit' : 'Shto te të preferuarit'}
            className="icon"
            onClick={(e) => {
              e.stopPropagation()
              toggleFavorite(p.id)
            }}
          >
            <Heart
              size={21}
              fill={favorites.includes(p.id) ? '#ed5252' : 'none'}
              stroke={favorites.includes(p.id) ? '#ed5252' : 'currentColor'}
            />
          </button>
        )}
      </div>
      <h3 className="row">
        {p.name} <BadgeCheck className="accent" size={19} />
      </h3>
      <p>
        {service?.name || categoryName(p.category_id)} · {cityName(area || p.city_id)}
      </p>
      <div className="row between">
        <Rating rating={p.rating} count={p.reviews} />
        <span className={'status ' + p.availability}>
          {p.availability === 'free' ? 'I lirë' : 'I zënë'}
        </span>
      </div>
      <div className="row between price">
        {service ? currency(service.price) : 'Nga ' + currency(minPrice(p))}
        <Link to={path} onClick={(e) => e.stopPropagation()}>
          Shiko profilin <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  )
}
export function Submit({ busy, children }) {
  return (
    <button className="primary" disabled={busy} type="submit">
      {busy ? 'Duke ruajtur…' : children} {!busy && <ArrowRight size={17} />}
    </button>
  )
}
export function Empty({ children }) {
  return <div className="empty">{children}</div>
}
export function useFormAction() {
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  const run = async (fn) => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return {
    run,
    busy,
    error: error && (
      <p className="error" role="alert">
        {error}
      </p>
    ),
  }
}
