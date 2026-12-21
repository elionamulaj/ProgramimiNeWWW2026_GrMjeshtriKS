'use strict'

const parametrat = new URLSearchParams(window.location.search)

// Ballina, fotografitë dhe lidhjet për qytetin e zgjedhur.
function nisBallinen() {
  const fotot = document.querySelectorAll('.skenat img')
  const titulli = document.querySelector('#titulli-fotos')
  const qyteti = document.querySelector('#qyteti')
  let indeksi = 0

  function ndryshoQytetin() {
    document.querySelector('#qyteti-titull').textContent = qyteti.value
    const lidhjet = document.querySelectorAll('main a[href^="katalogu.html"]')
    for (const lidhja of lidhjet) {
      const url = new URL(lidhja.href)
      url.searchParams.set('qyteti', qyteti.value)
      lidhja.href = 'katalogu.html' + url.search
    }
  }

  function shfaqFoto(hapi) {
    fotot[indeksi].hidden = true
    indeksi = (indeksi + hapi + fotot.length) % fotot.length
    const foto = fotot[indeksi]
    foto.hidden = false
    titulli.textContent = foto.dataset.titulli
    titulli.href = 'katalogu.html?kategoria=' + foto.dataset.kategoria
    ndryshoQytetin()
  }

  document.querySelector('#para').addEventListener('click', () => shfaqFoto(-1))
  document.querySelector('#pas').addEventListener('click', () => shfaqFoto(1))
  qyteti.addEventListener('change', ndryshoQytetin)
  window.addEventListener('pageshow', ndryshoQytetin)
}

// Lejon edhe kërkime si "shtepi" dhe "celes".
function thjeshto(teksti) {
  return teksti
    .toLowerCase()
    .replaceAll('ë', 'e')
    .replaceAll('ç', 'c')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function fjaletEKerkimit(teksti) {
  const fjalet = thjeshto(teksti).split(' ')
  if (fjalet.length === 1) return fjalet

  // Te "Më rrjedh rubineti" kërkojmë vetëm "rrjedh" dhe "rubineti".
  const teZakonshme = [
    'me', 'ma', 'te', 'ne', 'nga', 'per', 'nje', 'dhe', 'i', 'e', 'u', 'po', 'nuk',
    'ka', 'kam', 'eshte', 'duhet', 'dua', 'kerkoj', 'nevoje', 'problem', 'punon', 'prishur'
  ]
  return fjalet.filter(fjala => !teZakonshme.includes(fjala))
}

function nisKatalogun() {
  const lista = document.querySelector('#kartelat')
  const kerkimi = document.querySelector('#kerko')
  const kategoria = document.querySelector('#kategoria')
  const renditja = document.querySelector('#renditja')
  const rezultatet = document.querySelector('#rezultatet')
  const butoniPreferuara = document.querySelector('#te-ruajturat')
  const numeruesi = document.querySelector('#numeruesi')
  const njoftimi = document.querySelector('#njoftim-ruajtje')
  const celesi = 'mjeshtriks.preferuarat'
  let vetemPreferuarat = false

  // Lexojmë kartelat një herë, sipas radhës fillestare në HTML.
  const kartelat = Array.from(lista.querySelectorAll('article'), kartela => {
    const kodi = kartela.dataset.kategoria
    const titulli = kartela.querySelector('h2').textContent
    const pershkrimi = kartela.querySelector('.detaje p').textContent
    const lloji = kartela.querySelector('.lloji').textContent
    const fjalet = thjeshto(kartela.dataset.fjalet)
    return {
      kartela,
      kodi,
      titulli,
      zemra: kartela.querySelector('.zemer'),
      cmimi: parseFloat(kartela.querySelector('.cmimi strong').textContent),
      teksti: thjeshto([titulli, kodi, lloji, pershkrimi, fjalet].join(' ')),
      rrenjet: fjalet.split(' ').filter(fjala => fjala.length >= 4)
    }
  })

  kerkimi.value = parametrat.get('q') || ''
  kategoria.value = parametrat.get('kategoria') || ''
  if (kategoria.selectedIndex < 0) kategoria.value = ''

  const qyteti = parametrat.get('qyteti')
  if (qyteti) {
    document.querySelector('#zona').textContent = 'në ' + qyteti
    for (const lidhja of document.querySelectorAll('.cmimi a')) {
      const url = new URL(lidhja.href)
      url.searchParams.set('qyteti', qyteti)
      lidhja.href = 'kontakti.html' + url.search
    }
  }

  function rendit() {
    const radha = [...kartelat]
    if (renditja.value === 'rritje') radha.sort((a, b) => a.cmimi - b.cmimi)
    if (renditja.value === 'zbritje') radha.sort((a, b) => b.cmimi - a.cmimi)
    // Edhe Tab ndjek rendin e ri të kartelave.
    lista.append(...radha.map(sherbimi => sherbimi.kartela))
  }

  // A. Çdo kartelë duhet t'i plotësojë të gjithë filtrat aktivë.
  function filtro() {
    const fjalet = fjaletEKerkimit(kerkimi.value)
    let numri = 0
    for (const { kartela, kodi, teksti, rrenjet } of kartelat) {
      // Fjalët mund të jenë në çfarëdo rendi. "rubinet" përfshin edhe "rubineti".
      const perputhet = fjalet.every(fjala =>
        teksti.includes(fjala) || rrenjet.some(rrenja => fjala.startsWith(rrenja))
      )
      const kategoriaSakte = !kategoria.value || kodi === kategoria.value
      const eRuajtur = !vetemPreferuarat || preferuarat.has(kodi)
      kartela.hidden = !(perputhet && kategoriaSakte && eRuajtur)
      if (!kartela.hidden) numri++
    }

    if (vetemPreferuarat && preferuarat.size === 0) {
      rezultatet.textContent =
        'Ende nuk ke shërbime të preferuara. Shtyp zemrën në një kartelë për ta ruajtur.'
    } else if (!numri) {
      rezultatet.textContent = 'Nuk u gjet asnjë shërbim. Provo një fjalë tjetër ose shfaq të gjitha.'
    } else {
      rezultatet.textContent = numri === 1 ? '1 shërbim' : numri + ' shërbime'
    }
  }

  kerkimi.addEventListener('input', filtro)
  kategoria.addEventListener('change', filtro)
  renditja.addEventListener('change', rendit)
  document.querySelector('#pastro').addEventListener('click', () => {
    kerkimi.value = ''
    kategoria.value = ''
    renditja.value = ''
    vetemPreferuarat = false
    butoniPreferuara.setAttribute('aria-pressed', 'false')
    rendit()
    filtro()
  })

  // C. Ruajmë vetëm kodet e shërbimeve, pa dublime ose kode të vjetruara.
  function lexoPreferuarat() {
    try {
      const kodet = JSON.parse(localStorage.getItem(celesi) || '[]')
      if (Array.isArray(kodet)) {
        return new Set(kodet.filter(kod => kartelat.some(sherbimi => sherbimi.kodi === kod)))
      }
    } catch {
      njoftimi.hidden = false
    }
    return new Set()
  }

  let preferuarat = lexoPreferuarat()

  function shfaqPreferuarat() {
    for (const { kodi, zemra, titulli } of kartelat) {
      const ruajtur = preferuarat.has(kodi)
      const veprimi = ruajtur ? 'Hiq nga të preferuarat' : 'Ruaj te të preferuarat'
      zemra.setAttribute('aria-pressed', String(ruajtur))
      zemra.setAttribute('aria-label', veprimi + ' – ' + titulli)
    }
    numeruesi.textContent = preferuarat.size
    filtro()
  }

  for (const { kartela, kodi, zemra } of kartelat) {
    zemra.addEventListener('click', () => {
      if (preferuarat.has(kodi)) {
        preferuarat.delete(kodi)
      } else {
        preferuarat.add(kodi)
      }

      try {
        localStorage.setItem(celesi, JSON.stringify([...preferuarat]))
        njoftimi.hidden = true
      } catch {
        njoftimi.hidden = false
      }
      shfaqPreferuarat()
      if (kartela.hidden) butoniPreferuara.focus()
    })
  }

  window.addEventListener('storage', event => {
    if (event.key === celesi || event.key === null) {
      preferuarat = lexoPreferuarat()
      shfaqPreferuarat()
    }
  })

  butoniPreferuara.addEventListener('click', () => {
    vetemPreferuarat = !vetemPreferuarat
    butoniPreferuara.setAttribute('aria-pressed', String(vetemPreferuarat))
    filtro()
  })
  shfaqPreferuarat()
}

// B. Formulari përdor vetëm të dhënat e faqes. Nuk komunikon me server.
function nisFormularin() {
  const forma = document.querySelector('#kontakti')
  const { emri, email, sherbimi, qyteti, mesazhi } = forma.elements
  const gabimi = document.querySelector('#gabimi')
  const konfirmimi = document.querySelector('#konfirmimi')

  for (const fusha of [sherbimi, qyteti]) {
    fusha.value = parametrat.get(fusha.name) || ''
    if (fusha.selectedIndex === -1) fusha.value = ''
  }

  function shfaqGabim(fusha, teksti) {
    gabimi.textContent = teksti
    gabimi.hidden = false
    fusha.setAttribute('aria-invalid', 'true')
    fusha.setAttribute('aria-errormessage', 'gabimi')
    fusha.focus()
  }

  function pastroNjoftimet() {
    gabimi.hidden = true
    konfirmimi.hidden = true
    for (const fusha of forma.querySelectorAll('[aria-invalid]')) {
      fusha.removeAttribute('aria-invalid')
      fusha.removeAttribute('aria-errormessage')
    }
  }

  forma.addEventListener('input', pastroNjoftimet)
  forma.addEventListener('submit', (event) => {
    event.preventDefault()
    pastroNjoftimet()
    const emriPlote = emri.value.trim()

    if (emriPlote.length < 3) {
      return shfaqGabim(emri, 'Emri duhet të ketë të paktën 3 karaktere pa hapësirat në skaje.')
    }
    if (!email.validity.valid) {
      return shfaqGabim(email, 'Shkruaj një adresë emaili të vlefshme, p.sh. era@example.com.')
    }
    if (!qyteti.value) return shfaqGabim(qyteti, 'Zgjidh qytetin ku do të kryhet puna.')
    if (!sherbimi.value) return shfaqGabim(sherbimi, 'Zgjidh shërbimin që të duhet.')
    if (mesazhi.value.trim().length < 10) {
      return shfaqGabim(mesazhi, 'Përshkruaj punën me të paktën 10 karaktere.')
    }

    const titulli = sherbimi.selectedOptions[0].textContent
    document.querySelector('#permbledhja').textContent =
      emriPlote + ' · ' + titulli + ' · ' + qyteti.value + '\n' + mesazhi.value.trim()
    konfirmimi.hidden = false
    konfirmimi.focus()
  })
}

if (document.querySelector('.hero')) nisBallinen()
if (document.querySelector('#kartelat')) nisKatalogun()
if (document.querySelector('#kontakti')) nisFormularin()
