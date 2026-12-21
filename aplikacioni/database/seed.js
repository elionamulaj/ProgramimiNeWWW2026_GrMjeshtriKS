import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { transaction, one, query, demo } from '../backend/db.js'
import cities from './cities.json' with { type: 'json' }
import catalog from '../frontend/src/catalog.json' with { type: 'json' }

const first = [
  'Arben',
  'Blerim',
  'Dardan',
  'Ilir',
  'Jeton',
  'Besnik',
  'Luan',
  'Rron',
  'Ermal',
  'Genc',
  'Valon',
  'Ardit',
  'Fisnik',
  'Endrit',
  'Flamur',
  'Driton',
  'Krenar',
]
const last = [
  'Krasniqi',
  'Gashi',
  'Rexha',
  'Berisha',
  'Hoxha',
  'Rama',
  'Morina',
  'Shala',
  'Kelmendi',
  'Bajrami',
  'Mustafa',
  'Tahiri',
  'Bytyqi',
]
export const experience = [
  'Pastroj banesa, shtëpi dhe zyra. Sjell me vete pajisjet dhe detergjentët e nevojshëm.',
  'Montoj mobilie, rafte dhe dyer. Merrem edhe me riparime të vogla në shtëpi.',
  'Riparoj rrjedhje uji, ndërroj rubineta dhe instaloj pajisje sanitare.',
  'Bëj instalime elektrike, ndriçim dhe riparime në banesa e lokale.',
  'Lyej mure e fasada dhe përgatis sipërfaqet para ngjyrosjes.',
  'Kujdesem për oborre dhe kopshte gjatë gjithë vitit, nga kositja deri te mbjellja.',
  'Ofroj transport, paketim dhe bartje të mobilieve sipas orarit tuaj.',
  'Instaloj dhe mirëmbaj pajisje për ftohje, ventilim dhe ngrohje.',
  'Punoj kuzhina dhe dollapë sipas masave të hapësirës suaj.',
  'Merrem me renovime, shtrim pllakash dhe punime ndërtimore.',
  'Riparoj dhe ndërroj brava, doreza dhe mekanizma të dyerve.',
  'Konfiguroj rrjete, riparoj kompjuterë dhe instaloj programe për shtëpi e zyra.',
  'Ofroj diagnostikim dhe mirëmbajtje për vetura.',
]
const comments = [
  'U morëm vesh për çmimin që në fillim. Puna u krye brenda ditës dhe gjithçka mbeti e pastër.',
  'E gjeta shumë lehtë një termin për të shtunën. Mjeshtri erdhi në kohë dhe më shpjegoi çdo hap.',
  'Më ndihmoi edhe me zgjedhjen e materialeve. Rezultati doli pikërisht siç e kisha menduar.',
  'Komunikim i shpejtë dhe punë e përpiktë. Do ta kontaktoj përsëri për punët e ardhshme.',
  'Jam shumë e kënaqur me rezultatin. E rekomandoj për korrektësinë dhe kujdesin ndaj detajeve.',
]
export async function seed() {
  if (await one('SELECT id FROM cities LIMIT 1')) return
  await transaction(async (con) => {
    const put = (table, rows) => query('INSERT INTO ' + table + ' VALUES ?', [rows], con)
    await put(
      'cities (id,name,lat,lng)',
      cities.map((c, i) => [i + 1, ...c]),
    )
    await put(
      'categories (id,name,keywords,image)',
      catalog.map(([n, k, p], i) => [i + 1, n, k, p[1]]),
    )
    if (!demo) return
    const hash = await bcrypt.hash('Mjeshtri123!', 10)
    const locked = await bcrypt.hash(randomUUID(), 10)
    const users = [
      [1, 'Elira Berisha', 'klient@demo.ks', hash, 'client', 1, 'a2'],
      [2, 'Administratori', 'admin@demo.ks', hash, 'admin', 1, null],
    ]
    const clients = [
      'Arta',
      'Besa',
      'Dren',
      'Leon',
      'Alba',
      'Nora',
      'Bleron',
      'Ardian',
      'Vlora',
      'Edona',
      'Eron',
      'Alban',
    ]
    for (let i = 0; i < 96; i++)
      users.push([
        3 + i,
        clients[i % 12] + ' ' + last[i % 13],
        'klient' + i + '@example.com',
        locked,
        'client',
        (i % 7) + 1,
        null,
      ])
    const pros = [],
      areas = [],
      services = [],
      photos = [],
      bookings = [],
      reviews = []
    catalog.forEach(([name, , ...items], index) => {
      for (let n = 0; n < 12; n++) {
        const i = index * 12 + n,
          id = 100 + i,
          city = (n % 7) + 1
        const avatar = [3, 1, 6, 14, 5, 0, 8, 9, 10, 12, 13, 14][(n + index) % 12]
        const person =
          index === 0 && (n === 1 || n === 8)
            ? n === 1
              ? ['Drita Gashi', 11]
              : ['Vesa Tahiri', 2]
            : [first[i % 17] + ' ' + last[((i % 17) * 7 + Math.floor(i / 17)) % 13], avatar]
        users.push([
          id,
          person[0],
          i === 0 ? 'mjeshter@demo.ks' : 'profili' + i + '@example.com',
          i === 0 ? hash : locked,
          'pro',
          city,
          'a' + person[1],
        ])
        pros.push([
          id,
          index + 1,
          1,
          experience[index] +
            ' Kam ' +
            (4 + (i % 12)) +
            ' vjet përvojë. Më shkruani për detajet e projektit dhe për një ofertë të përshtatur.',
          n === 7 ? 'busy' : 'free',
        ])
        cities.forEach((_, k) => {
          if (k + 1 === city || (k + n) % 3 === 0 || n === 0) areas.push([id, k + 1])
        })
        const price = 10 + ((i * 7) % 25)
        items.forEach(([s, p], j) => {
          services.push([id, s, price + j * 5])
          if (j < 3) photos.push([id, p])
        })
        for (let j = 0; j < 32; j++) {
          const date = new Date(Date.now() - (j * 5 + (i % 5) + 1) * 86400000).toISOString().slice(0, 10)
          bookings.push([
            3 + ((i + j) % 96),
            id,
            city,
            items[j % 4][0],
            price + (j % 4) * 5,
            'Shërbim i kryer',
            date + ' 10:00:00',
            'done',
          ])
          if (j < 12 + (i % 5))
            reviews.push([
              bookings.length,
              j < (i * 11) % 4 ? 4 : 5,
              comments[(j + i) % comments.length],
              date + ' 12:00:00',
            ])
        }
      }
    })
    await put('users (id,name,email,password_hash,role,city_id,avatar)', users)
    await put('professionals (user_id,category_id,verified,bio,availability)', pros)
    await put('service_areas (pro_id,city_id)', areas)
    await put('services (pro_id,name,price)', services)
    await put('portfolio_images (pro_id,url)', photos)
    await put('bookings (client_id,pro_id,city_id,service,price,details,scheduled,status)', bookings)
    await put('reviews (booking_id,stars,comment,created_at)', reviews)
  })
}
