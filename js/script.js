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
  return teksti.trim().toLowerCase().replaceAll('ë', 'e').replaceAll('ç', 'c')
}

function nisKatalogun() {
  const kartelat = document.querySelectorAll('#kartelat article')
  const kerkimi = document.querySelector('#kerko')
  const kategoria = document.querySelector('#kategoria')
  const rezultatet = document.querySelector('#rezultatet')
  const butoniPreferuara = document.querySelector('#te-ruajturat')
  const numeruesi = document.querySelector('#numeruesi')
  const preferuarat = new Set()
  let vetemPreferuarat = false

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

  // A. Çdo kartelë duhet t'i plotësojë të gjithë filtrat aktivë.
  function filtro() {
    const fjala = thjeshto(kerkimi.value)
    let numri = 0
    for (const kartela of kartelat) {
      const kodi = kartela.dataset.kategoria
      const titulli = kartela.querySelector('h2').textContent
      const teksti = thjeshto(titulli + ' ' + kodi + ' ' + kartela.dataset.fjalet)
      const perputhet = teksti.includes(fjala)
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
  document.querySelector('#pastro').addEventListener('click', () => {
    kerkimi.value = ''
    kategoria.value = ''
    vetemPreferuarat = false
    butoniPreferuara.setAttribute('aria-pressed', 'false')
    filtro()
  })

  // C. Numëruesi përfshin edhe të preferuarat që momentalisht janë të fshehura.
  for (const kartela of kartelat) {
    const zemra = kartela.querySelector('.zemer')
    const kodi = kartela.dataset.kategoria
    const titulli = kartela.querySelector('h2').textContent
    zemra.addEventListener('click', () => {
      if (preferuarat.has(kodi)) {
        preferuarat.delete(kodi)
      } else {
        preferuarat.add(kodi)
      }

      const ruajtur = preferuarat.has(kodi)
      const veprimi = ruajtur ? 'Hiq nga të preferuarat' : 'Ruaj te të preferuarat'
      zemra.setAttribute('aria-pressed', String(ruajtur))
      zemra.setAttribute('aria-label', veprimi + ' – ' + titulli)
      numeruesi.textContent = preferuarat.size
      filtro()
      if (kartela.hidden) butoniPreferuara.focus()
    })
  }

  butoniPreferuara.addEventListener('click', () => {
    vetemPreferuarat = !vetemPreferuarat
    butoniPreferuara.setAttribute('aria-pressed', String(vetemPreferuarat))
    filtro()
  })
  filtro()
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
