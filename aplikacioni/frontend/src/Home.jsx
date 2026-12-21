import { useEffect, useState, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import {
  SprayCan,
  Wrench,
  Droplets,
  Plug,
  PaintRoller,
  Trees,
  Truck,
  Snowflake,
  Hammer,
  BrickWall,
  KeyRound,
  Monitor,
  Car,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  ArrowRight,
  Star,
  LockKeyhole,
  Siren,
  Search,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  Wifi,
  BatteryFull,
  Signal,
} from 'lucide-react'
import { useApp, SearchBar, City, Rating, ProCard, services, img, avatar } from './shared'
const icons = [
  SprayCan,
  Wrench,
  Droplets,
  Plug,
  PaintRoller,
  Trees,
  Truck,
  Snowflake,
  Hammer,
  BrickWall,
  KeyRound,
  Monitor,
  Car,
]
const slides = [
  ['living', 'Renovim i sallonit', 'Renovim banese'],
  ['kitchen', 'Kuzhinë me porosi', 'Kuzhina me porosi'],
  ['terrace', 'Rregullim i tarracës', 'Rregullim kopshti'],
  ['room', 'Ngjyrosje e brendshme', 'Ngjyrosje e brendshme'],
]
const projects = [
  [
    'Mirëmbajtje',
    'clean',
    'Mbaje shtëpinë të pastër dhe në rregull.',
    1,
    [
      [1, 0],
      [5, 0],
      [2, 0],
    ],
  ],
  [
    'Renovime',
    'renovation',
    'Jepi hapësirës tënde pamjen që ke ëndërruar.',
    10,
    [
      [10, 1],
      [9, 2],
      [9, 0],
    ],
  ],
  [
    'Oborri',
    'terrace',
    'Shijo çdo cep të oborrit tënd.',
    6,
    [
      [6, 0],
      [6, 1],
      [6, 2],
    ],
  ],
  [
    'Instalime',
    'electrical',
    'Pajisje dhe instalime që funksionojnë si duhet.',
    4,
    [
      [3, 1],
      [4, 2],
      [8, 0],
    ],
  ],
]
function Hero() {
  const [index, setIndex] = useState(0),
    [paused, pause] = useState(false),
    [sticky, setSticky] = useState(false)
  const { stats, pros, search } = useApp()
  const ref = useRef()
  useEffect(() => {
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), 9500)
    return () => clearTimeout(timer)
  }, [index, paused])
  useEffect(() => {
    const check = () => {
      const hero = ref.current
      if (!hero) return
      setSticky(hero.getBoundingClientRect().bottom < 0)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [])
  const fmt = (n) => Number(n).toLocaleString('en-US')
  return (
    <>
      <section className="hero" ref={ref} onFocus={() => pause(true)} onBlur={() => pause(false)}>
        <div className="scenes">
          {slides.map(([file, label], i) => (
            <img
              key={file}
              className={'scene ' + (index === i ? 'visible' : '')}
              src={img(file)}
              alt={label}
              aria-hidden={i !== index}
              fetchPriority={i === 0 ? 'high' : 'low'}
            />
          ))}
        </div>
        <div className="container hero-inner">
          <h1>
            Problemi yt.
            <br />
            Mjeshtri yt.
          </h1>
          <p>Gjej mjeshtër të besuar për riparime, renovime dhe çdo punë tjetër në shtëpinë tënde.</p>
          <SearchBar />
          <div className="privacy row">
            <LockKeyhole size={15} /> Të dhënat e tua të kontaktit mbeten private.
          </div>
          <div className="stats row">
            <div>
              <b>
                {Number(stats.rating).toFixed(1)} <Star fill="#ffc331" stroke="#ffc331" size={21} />
              </b>
              <span>nga {fmt(stats.reviews)} vlerësime</span>
            </div>
            <div>
              <b>{fmt(pros.length)}</b>
              <span>mjeshtër lokalë</span>
            </div>
            <div>
              <b>{fmt(stats.jobs)}</b>
              <span>punë të kryera</span>
            </div>
          </div>
        </div>
        <div
          className="slide-controls row"
          onMouseEnter={() => pause(true)}
          onMouseLeave={() => pause(false)}
        >
          <button className="slide-title" onClick={() => search(slides[index][2])}>
            {slides[index][1]}
            <ArrowUpRight size={16} />
          </button>
          <button
            className="round"
            aria-label="Fotoja e mëparshme"
            onClick={() => setIndex((index + slides.length - 1) % slides.length)}
          >
            <ChevronLeft />
          </button>
          <button
            className="round"
            aria-label="Fotoja tjetër"
            onClick={() => setIndex((index + 1) % slides.length)}
          >
            <ChevronRight />
          </button>
        </div>
        <a href="#sherbimet" className="down" aria-label="Shiko shërbimet">
          <ChevronDown size={30} />
        </a>
      </section>
      {sticky && (
        <div className="float-search">
          <div className="container">
            <SearchBar short />
          </div>
        </div>
      )}
    </>
  )
}
function Tile({ entry: [title, photo] }) {
  const { search } = useApp()
  return (
    <button className="tile" onClick={() => search(title)}>
      <img src={img(photo)} alt="" />
      <span>{title}</span>
      <ArrowUpRight size={21} />
    </button>
  )
}
function Categories() {
  const { categories, city, setCity, cityName, search } = useApp()
  const [index, setIndex] = useState(0),
    [left, setLeft] = useState(false),
    [right, setRight] = useState(true)
  const tabs = useRef()
  const c = categories[index] || categories[0]
  function scroll(dir) {
    tabs.current.scrollBy({ left: dir * tabs.current.clientWidth * 0.72, behavior: 'smooth' })
  }
  function check() {
    const el = tabs.current
    setLeft(el.scrollLeft > 2)
    setRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2)
  }
  useEffect(() => {
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [categories])
  return (
    <section className="container categories" id="sherbimet">
      <h2>
        Mjeshtër për çdo projekt në{' '}
        <span className="city-heading">
          {cityName(city)}
          <ChevronDown />
          <City value={city} onChange={setCity} all />
        </span>
      </h2>
      <div className="tabs-wrap">
        {left && (
          <button className="round back" onClick={() => scroll(-1)} aria-label="Kategoritë e mëparshme">
            <ChevronLeft />
          </button>
        )}
        <div className="tabs" ref={tabs} onScroll={check}>
          {categories.map((item, i) => {
            const Icon = icons[item.id - 1] || Wrench
            return (
              <button
                key={item.id}
                className={c?.id === item.id ? 'active' : ''}
                onClick={(e) => {
                  setIndex(i)
                  e.currentTarget.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                    inline: 'nearest',
                  })
                }}
              >
                <Icon size={29} strokeWidth={1.7} />
                {item.name}
              </button>
            )
          })}
        </div>
        {right && (
          <button className="round forward" onClick={() => scroll(1)} aria-label="Kategori të tjera">
            <ChevronRight />
          </button>
        )}
      </div>
      {c && (
        <div key={c.id} className="grid four tiles">
          {services(c).map((s) => (
            <Tile key={s[0]} entry={s} />
          ))}
        </div>
      )}
      <button className="text-button more" onClick={() => search('')}>
        Shiko të gjitha shërbimet <ArrowRight size={17} />
      </button>
    </section>
  )
}
function Projects() {
  const [i, select] = useState(1)
  const { categories, search } = useApp()
  const [label, photo, caption, cat, items] = projects[i]
  return (
    <section className="projects block">
      <div className="container">
        <h2>Eksploro më shumë projekte</h2>
        <div className="project-tabs">
          {projects.map(([name], n) => (
            <button key={name} onClick={() => select(n)} className={i === n ? 'active' : ''}>
              {name}
            </button>
          ))}
        </div>
        <div key={label} className="tiles">
          <button className="banner" onClick={() => search(categories.find((c) => c.id === cat)?.name)}>
            <img src={img(photo)} alt="" />
            <strong>{caption}</strong>
            <span>
              Shiko shërbimet <ArrowRight size={17} />
            </span>
          </button>
          <div className="grid three">
            {items.map(([id, j]) => {
              const c = categories.find((c) => c.id === id)
              return c && <Tile key={id + '-' + j} entry={services(c)[j]} />
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
const steps = [
  ['Përshkruaj problemin', 'Shkruaj çfarë të duhet dhe zgjidh qytetin ku do të kryhet puna.'],
  ['Krahaso mjeshtrit', 'Lexo vlerësimet, shiko punët e realizuara dhe krahaso çmimet.'],
  ['Rezervo një termin', 'Zgjidh ditën dhe orën. Pas përfundimit të punës, ndaj përvojën tënde.'],
]
function Guide() {
  const [step, setStep] = useState(0)
  const { pros, search } = useApp()
  const list = pros.filter((p) => p.category_id === 3).slice(0, 3)
  return (
    <section className="guide block" id="si-funksionon">
      <div className="container">
        <h2>Si funksionon MjeshtriKS?</h2>
        <div className="grid two">
          <div className="steps">
            {steps.map(([title, body], i) => (
              <button className={i === step ? 'active' : ''} key={title} onClick={() => setStep(i)}>
                <h3>{title}</h3>
                <p>{body}</p>
              </button>
            ))}
          </div>
          <div className="phone" aria-hidden="true">
            <div className="row">
              9:41
              <span />
              <Signal size={13} />
              <Wifi size={14} />
              <BatteryFull size={15} />
            </div>
            <div className="tiles stack" key={step}>
              <h3>{['Gjej mjeshtër', 'Hidraulikë', 'Rezervimi yt'][step]}</h3>
              {step === 0 ? (
                <>
                  <div className="row pill">
                    <Search size={17} />
                    Më rrjedh rubineti
                  </div>
                  <p>Shërbimet e sugjeruara</p>
                  {[
                    'Riparim tubacionesh',
                    'Ndërrim rubineti',
                    'Instalim sanitar',
                    'Montim lavamani',
                  ].map((n) => (
                    <div key={n} className="row">
                      <Droplets size={16} />
                      {n}
                    </div>
                  ))}
                </>
              ) : step === 1 ? (
                list.map((p) => (
                  <div key={p.id} className="row">
                    {avatar(p, 42)}
                    <div>
                      {p.name}
                      <Rating rating={p.rating} count={p.reviews} />
                    </div>
                    <BadgeCheck size={17} />
                  </div>
                ))
              ) : (
                <>
                  <CalendarCheck size={50} />
                  <b>Ndërrim rubineti</b>
                  <p>E premte, ora 10:00</p>
                  <div className="row">
                    <CheckCircle2 /> Termini u konfirmua
                  </div>
                </>
              )}
            </div>
            <span className="primary">{['Kërko', 'Shiko profilin', 'Rezervuar'][step]}</span>
          </div>
        </div>
        <button className="primary more" onClick={() => search('')}>
          Gjej mjeshtër <ArrowRight size={18} />
        </button>
      </div>
    </section>
  )
}
export function Home() {
  const { pros, city, search, show, needClient, reviews, cityName } = useApp()
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])
  const local = pros.filter((p) => !city || p.areas.includes(city)).slice(0, 3)
  return (
    <main>
      <Hero />
      <Categories />
      <div className="container urgent row">
        <div className="urgent-icon">
          <Siren size={30} />
        </div>
        <div>
          <h3>Të duhet mjeshtër urgjent?</h3>
          <p>Njofto menjëherë mjeshtrit e lirë në qytetin tënd.</p>
        </div>
        <button className="primary" onClick={() => needClient(() => show('urgent'))}>
          Kërko ndihmë <ArrowRight size={18} />
        </button>
      </div>
      <Guide />
      <Projects />
      {!!local.length && (
        <section className="container block">
          <h2>Mjeshtrit më të vlerësuar</h2>
          <div className="grid three">
            {local.map((p) => (
              <ProCard key={p.id} p={p} area={city} />
            ))}
          </div>
          <button className="text-button more" onClick={() => search('')}>
            Shiko të gjithë mjeshtrit <ArrowRight size={17} />
          </button>
        </section>
      )}
      {!!reviews.length && (
        <section className="quotes block">
          <div className="container">
            <h2>Çfarë thonë klientët tanë</h2>
            <div className="grid three">
              {reviews
                .filter((r, i, a) => a.findIndex((x) => x.comment === r.comment) === i)
                .slice(0, 3)
                .map((r) => (
                  <article key={r.id}>
                    <div>
                      {Array.from({ length: r.stars }, (_, i) => (
                        <Star size={18} key={i} stroke="#faba25" fill="#faba25" />
                      ))}
                    </div>
                    <p>“{r.comment}”</p>
                    <b>{r.name}</b>
                    <small>{cityName(r.city_id)}</small>
                  </article>
                ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
