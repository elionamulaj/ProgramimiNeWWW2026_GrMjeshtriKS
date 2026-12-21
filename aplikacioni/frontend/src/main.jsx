import React, { useEffect, useState, useCallback, useRef, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate, Navigate } from 'react-router-dom'
import { io } from 'socket.io-client'
import {
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  UserRound,
  MessageCircle,
  CalendarDays,
  Bell,
  CheckCircle2,
} from 'lucide-react'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/inter'
import {
  Context,
  useApp,
  api,
  Logo,
  services,
  avatar,
  City,
  Modal,
  Submit,
  useFormAction,
} from './shared'
import { Home } from './Home'
import { Results, Professional, Emergency } from './Explore'
import './styles.css'
const Dashboard = lazy(() => import('./Dashboard'))
const groups = [
  [
    'Brenda shtëpisë',
    [
      ['Riparime dhe mirëmbajtje', [2, 3, 4, 8, 11]],
      ['Pastrim dhe organizim', [1]],
      ['Renovime dhe përmirësime', [5, 9, 10]],
    ],
  ],
  [
    'Jashtë shtëpisë',
    [
      ['Mirëmbajtje e oborrit', [6]],
      ['Ndërtim dhe fasada', [10, 5]],
    ],
  ],
  [
    'Shërbime të tjera',
    [
      ['Transport dhe bartje', [7]],
      ['Instalim dhe montim', [2, 4, 8, 9]],
      ['IT dhe kompjuterë', [12]],
      ['Servis i veturave', [13]],
    ],
  ],
]
function Header() {
  const { user, unread, show, logout, search, categories } = useApp()
  const [open, setOpen] = useState(''),
    [group, setGroup] = useState(groups[0][1][0])
  const { pathname } = useLocation()
  const toggle = (v) => setOpen((s) => (s === v ? '' : v))
  const run = (fn) => {
    setOpen('')
    fn()
  }
  useEffect(() => setOpen(''), [pathname])
  useEffect(() => {
    const close = (e) => {
      if (e.key === 'Escape') setOpen('')
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  const choices = group[1].map((id) => categories.find((c) => c.id === id)).filter(Boolean)
  return (
    <>
      {open && <div className="scrim" onClick={() => setOpen('')} />}
      <header>
        <div className="nav-wrap row between">
          <div onClick={() => setOpen('')}>
            <Logo />
          </div>
          <nav className="row">
            <button
              onClick={() => toggle('explore')}
              aria-expanded={open === 'explore'}
              className={'nav-explore ' + (open === 'explore' ? 'selected' : '')}
            >
              Eksploro <ChevronDown size={17} />
            </button>
            {!user ? (
              <>
                <button className="join" onClick={() => run(() => show('pro'))}>
                  Bëhu mjeshtër
                </button>
                <button className="login" onClick={() => run(() => show('login'))}>
                  Kyçu
                </button>
                <button className="signup" onClick={() => run(() => show('register'))}>
                  Regjistrohu
                </button>
              </>
            ) : (
              <>
                <Link className="icon notif" aria-label="Njoftimet" to="/panel/njoftimet">
                  <Bell size={21} />
                  {unread > 0 && <b>{unread}</b>}
                </Link>
                <button className="account" onClick={() => toggle('account')}>
                  {avatar(user, 34)}
                  <span>{user.name.split(' ')[0]}</span>
                  <ChevronDown size={16} />
                </button>
              </>
            )}
            <button className="mobile-menu icon" aria-label="Menuja" onClick={() => toggle('menu')}>
              {open ? <X /> : <Menu />}
            </button>
          </nav>
          {open === 'explore' && (
            <div className="mega">
              <div className="mega-left">
                {groups.map(([label, rows]) => (
                  <div key={label}>
                    <b>{label}</b>
                    {rows.map((r) => (
                      <button
                        key={r[0]}
                        onMouseEnter={() => setGroup(r)}
                        onClick={() => setGroup(r)}
                        onFocus={() => setGroup(r)}
                        className={group === r ? 'current' : ''}
                      >
                        {r[0]}
                        <ChevronRight size={18} />
                      </button>
                    ))}
                  </div>
                ))}
                <button className="accent" onClick={() => run(() => search(''))}>
                  Të gjitha shërbimet <ChevronRight size={18} />
                </button>
              </div>
              <div className="mega-right">
                {choices.map((c) => (
                  <React.Fragment key={c.id}>
                    <button onClick={() => run(() => search(c.name))}>{c.name}</button>
                    {services(c)
                      .slice(0, choices.length > 2 ? 1 : 4)
                      .map(([s]) => (
                        <button key={s} onClick={() => run(() => search(s))}>
                          {s}
                        </button>
                      ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
          {(open === 'menu' || open === 'account') && (
            <div className="dropdown">
              {open === 'menu' && (
                <>
                  <button onClick={() => setOpen('explore')}>
                    Eksploro shërbimet <ChevronRight size={18} />
                  </button>
                  <button onClick={() => run(() => search(''))}>Gjej mjeshtër</button>
                </>
              )}
              {user ? (
                <>
                  <Link onClick={() => setOpen('')} to="/panel">
                    <UserRound /> Paneli im
                  </Link>
                  <Link onClick={() => setOpen('')} to="/panel/rezervimet">
                    <CalendarDays /> Rezervimet
                  </Link>
                  {user.role !== 'admin' && (
                    <Link onClick={() => setOpen('')} to="/panel/mesazhet">
                      <MessageCircle /> Mesazhet
                    </Link>
                  )}
                  <button onClick={() => run(logout)}>
                    <LogOut /> Çkyçu
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => run(() => show('pro'))}>Bëhu mjeshtër</button>
                  <button onClick={() => run(() => show('login'))}>Kyçu</button>
                  <button onClick={() => run(() => show('register'))}>Regjistrohu</button>
                </>
              )}
            </div>
          )}
        </div>
      </header>
    </>
  )
}
function Auth({ type }) {
  const { show, categories, city, setCity, reload, toast, demo, afterLogin } = useApp()
  const [area, setArea] = useState(city || 1)
  const { busy, error, run } = useFormAction()
  const login = type === 'login',
    pro = type === 'pro'
  const nav = useNavigate()
  function submit(data) {
    run(async () => {
      await api(
        login ? '/login' : '/register',
        login ? data : { ...data, city_id: area, role: pro ? 'pro' : 'client' },
      )
      const { user } = await reload()
      const resume = afterLogin.current
      show('')
      toast('Mirë se erdhe, ' + user.name.split(' ')[0] + '!')
      if (resume && user.role === 'client') resume()
      else {
        setCity(user.city_id)
        nav('/panel')
      }
      afterLogin.current = null
    })
  }
  return (
    <Modal
      title={login ? 'Kyçu në llogari' : pro ? 'Bëhu mjeshtër' : 'Krijo llogari'}
      close={() => show('')}
    >
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          submit(Object.fromEntries(new FormData(e.currentTarget)))
        }}
      >
        {!login && (
          <>
            <label>
              Emri dhe mbiemri
              <input name="name" required minLength={2} maxLength={80} autoComplete="name" />
            </label>
            <label>
              Qyteti
              <City value={area} onChange={setArea} />
            </label>
            {pro && (
              <>
                <label>
                  Profesioni
                  <select name="category_id">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Çmimi fillestar (€)
                  <input type="number" name="price" min="1" max="99999" required />
                </label>
                <small>Profili publikohet pas verifikimit nga administratori.</small>
              </>
            )}
          </>
        )}
        <label>
          Emaili
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="emri@shembull.com"
          />
        </label>
        <label>
          Fjalëkalimi
          <input
            type="password"
            name="password"
            autoComplete={login ? 'current-password' : 'new-password'}
            minLength={8}
            maxLength={70}
            required
            placeholder="Të paktën 8 karaktere"
          />
        </label>
        {error}
        <Submit busy={busy}>{login ? 'Kyçu' : 'Regjistrohu'}</Submit>
        <button type="button" className="text-button" onClick={() => show(login ? 'register' : 'login')}>
          {login ? 'Nuk ke llogari? Regjistrohu' : 'Ke llogari? Kyçu'}
        </button>
        {!login && (
          <button type="button" className="text-button" onClick={() => show(pro ? 'register' : 'pro')}>
            {pro ? 'Regjistrohu si klient' : 'Bëhu mjeshtër'}
          </button>
        )}
        {demo && login && (
          <div className="demo">
            <small>Provoje me një llogari demo</small>
            <div className="row">
              {[
                ['klient', 'Klient'],
                ['mjeshter', 'Mjeshtër'],
                ['admin', 'Admin'],
              ].map(([id, n]) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => submit({ email: id + '@demo.ks', password: 'Mjeshtri123!' })}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}
      </form>
    </Modal>
  )
}
function App() {
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [city, setCity] = useState(1),
    [modal, show] = useState(''),
    [msg, setMsg] = useState('')
  const [dark, setDark] = useState(localStorage.theme === 'dark'),
    [version, update] = useState(0)
  const nav = useNavigate(),
    location = useLocation(),
    afterLogin = useRef(null),
    timer = useRef()
  const reload = useCallback(async () => {
    const d = await api('/init')
    setData(d)
    return d
  }, [])
  const toast = useCallback((text) => {
    setMsg(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMsg(''), 3800)
  }, [])
  useEffect(() => {
    reload()
      .then((d) => setCity(d.user?.city_id || 1))
      .catch((e) => setError(e.message))
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname, location.search])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.theme = dark ? 'dark' : 'light'
  }, [dark])
  useEffect(() => {
    if (!data?.user) return
    const socket = io()
    socket.on('refresh', () => {
      reload().catch(() => {})
      update((i) => i + 1)
    })
    socket.on('jobsChanged', () => update((i) => i + 1))
    return () => socket.disconnect()
  }, [data?.user?.id])
  if (error)
    return (
      <div className="loader">
        {error}
        <button className="primary" onClick={() => window.location.reload()}>
          Riprovo
        </button>
      </div>
    )
  if (!data)
    return (
      <div className="loader">
        <Logo />
        <div className="spinner" />
      </div>
    )
  const search = (q = '', c = city) => {
    setCity(c)
    nav('/kerko?' + new URLSearchParams({ q, qyteti: c }))
  }
  const logout = async () => {
    await api('/logout', {})
    await reload()
    nav('/')
  }
  const needClient = (fn) => {
    if (!data.user) {
      afterLogin.current = fn
      show('login')
    } else if (data.user.role !== 'client') toast('Për këtë veprim kyçu si klient.')
    else fn()
  }
  const toggleFavorite = (id) =>
    needClient(async () => {
      try {
        await api('/favorites/' + id, {})
        const d = await reload()
        toast(d.favorites.includes(id) ? 'U shtua te të preferuarit.' : 'U hoq nga të preferuarit.')
      } catch (e) {
        toast(e.message)
      }
    })
  const categoryName = (id) => data.categories.find((c) => c.id === id)?.name || 'Shërbim'
  const cityName = (id) => data.cities.find((c) => c.id === id)?.name || 'Kosovë'
  const open = (v) => {
    if (!v) afterLogin.current = null
    show(v)
  }
  return (
    <Context.Provider
      value={{
        ...data,
        toast,
        reload,
        version,
        search,
        show: open,
        city,
        setCity,
        logout,
        needClient,
        toggleFavorite,
        categoryName,
        cityName,
        afterLogin,
      }}
    >
      <Header />
      <Suspense
        fallback={
          <div className="loader">
            <div className="spinner" />
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/kerko" element={<Results />} />
          <Route path="/mjeshter/:id" element={<Professional />} />
          <Route path="/panel/:tab?" element={data.user ? <Dashboard /> : <Navigate to="/" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Suspense>
      <footer>
        <div className="container">
          <div className="row between wrap">
            <Logo />
            <div className="row wrap">
              <button onClick={() => search('')}>Shërbimet</button>
              <Link to="/#si-funksionon">Si funksionon</Link>
              {!data.user && <button onClick={() => open('pro')}>Bëhu mjeshtër</button>}
              <button
                className="icon"
                onClick={() => setDark(!dark)}
                aria-label={dark ? 'Tema e çelët' : 'Tema e errët'}
              >
                {dark ? <Sun /> : <Moon />}
              </button>
            </div>
          </div>
          <div className="row between wrap">
            <small>© {new Date().getFullYear()} MjeshtriKS</small>
            {data.demo && <small>Projekt demonstrues · Të dhënat dhe profilet janë ilustruese.</small>}
          </div>
        </div>
      </footer>
      {modal && (modal === 'urgent' ? <Emergency /> : <Auth key={modal} type={modal} />)}
      {msg && (
        <div className="toast row" role="status">
          <CheckCircle2 size={18} />
          {msg}
        </div>
      )}
    </Context.Provider>
  )
}
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
