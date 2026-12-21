import { useRef, useEffect } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useApp } from './shared'
export default function AreaMap({ city, pros }) {
  const { cities } = useApp(),
    ref = useRef()
  useEffect(() => {
    const place = cities.find((c) => c.id === city)
    const map = L.map(ref.current, { scrollWheelZoom: false }).setView(
      place ? [place.lat, place.lng] : [42.59, 20.9],
      place ? 11 : 8,
    )
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map)
    for (const c of cities) {
      const count = pros.filter((p) => p.areas.includes(c.id)).length
      if (count && (!city || city === c.id))
        L.circleMarker([c.lat, c.lng], { radius: 10, color: '#00766b', fillOpacity: 0.8 })
          .bindTooltip(c.name + ' · ' + count + ' mjeshtër', { permanent: !!city })
          .addTo(map)
    }
    return () => map.remove()
  }, [city, pros, cities])
  return (
    <>
      <div className="map" ref={ref} />
      <small>Harta tregon qendrat e komunave ku ofrohen shërbimet.</small>
    </>
  )
}
