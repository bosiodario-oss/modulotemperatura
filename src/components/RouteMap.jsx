import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { TEMP_STATES, ROUTE_38512 } from '../data/mock'

// Posición estimada de la carga en la hora h del viaje V-38512.
// Tierra: interpola sobre el recorrido con GPS. Mar: no hay posición; se ubica por etapa.
const lerpPath = (path, f) => {
  const segs = []; let tot = 0
  for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segs.push(d); tot += d }
  let target = f * tot
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i]) { const t = target / segs[i]; return [path[i][0] + (path[i + 1][0] - path[i][0]) * t, path[i][1] + (path[i + 1][1] - path[i][1]) * t] }
    target -= segs[i]
  }
  return path[path.length - 1]
}
export function positionAt(h, route = ROUTE_38512) {
  if (h <= 27) return { ll: lerpPath(route.land1, h / 27), gps: true, tramo: 'Terrestre · Chía → Santa Marta' }
  if (h <= 46) return { ll: route.land1[route.land1.length - 1], gps: true, tramo: 'Puerto origen · Santa Marta' }
  if (h <= 333) return { ll: lerpPath(route.sea, (h - 46) / (333 - 46)), gps: false, tramo: 'Marítimo · sin GPS (ubicado por etapa)' }
  if (h <= 340) return { ll: route.land2[0], gps: true, tramo: 'Puerto destino · Vlissingen' }
  return { ll: lerpPath(route.land2, Math.min(1, (h - 340) / 50)), gps: true, tramo: 'Terrestre · Vlissingen → Maasdijk' }
}

const numIcon = (n, color) => L.divIcon({ className: '', html: `<div class="num-marker" style="background:${color}">${n}</div>`, iconSize: [22, 22], iconAnchor: [11, 11] })

/**
 * Mapa del recorrido. Tierra en verde, mar punteado azul, zona sin posición como elipse.
 * hoverPos: { ll, gps, label } — el punto que marca la curva del gráfico.
 * colorBySegments: pinta tramos por temperatura (informe).
 */
export default function RouteMap({ route = ROUTE_38512, hoverPos, height = 380, showPoints = true, showUnknown = true, colorBySegments = false, interactive = true, current = true, fitPad = 30 }) {
  const el = useRef(null)
  const map = useRef(null)
  const hoverLayer = useRef(null)

  useEffect(() => {
    const m = L.map(el.current, {
      zoomControl: interactive, attributionControl: false, scrollWheelZoom: interactive, dragging: interactive,
      doubleClickZoom: interactive, boxZoom: false, keyboard: false, touchZoom: interactive, worldCopyJump: true,
    })
    map.current = m
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16 }).addTo(m)
    L.control.attribution({ prefix: false, position: 'bottomleft' }).addAttribution('© Esri, HERE, Garmin, © OpenStreetMap · mapa ilustrativo').addTo(m)

    const all = [...route.land1, ...route.sea, ...route.land2, ...(route.rest || [])]
    m.fitBounds(L.latLngBounds(all), { padding: [fitPad, fitPad], maxZoom: 9 })
    if (route.rest) {
      L.polyline(route.rest, { color: route.restSea ? '#93c5fd' : '#94a3b8', weight: 3, dashArray: '2 7', lineCap: 'round' }).addTo(m)
      const end = route.rest[route.rest.length - 1]
      L.circleMarker(end, { radius: 6, color: '#fff', weight: 2, fillColor: '#0b1220', fillOpacity: 1 }).addTo(m)
    }

    if (colorBySegments) {
      const seaPart = (a, b) => route.sea.slice(a, b + 1)
      L.polyline(route.land1.slice(0, 5), { color: '#16b364', weight: 5 }).addTo(m)
      L.polyline(route.land1.slice(4), { color: '#eab308', weight: 5 }).addTo(m)
      L.polyline(route.sea, { color: '#3b82f6', weight: 3, dashArray: '7 7' }).addTo(m)
      L.polyline(seaPart(4, 6), { color: '#fca5a5', weight: 12, opacity: .55, lineCap: 'round' }).addTo(m)
      L.polyline(seaPart(7, 8), { color: '#fcd34d', weight: 12, opacity: .55, lineCap: 'round' }).addTo(m)
      L.polyline(route.land2, { color: '#16b364', weight: 5 }).addTo(m)
    } else {
      L.polyline(route.land1, { color: '#16a34a', weight: 4 }).addTo(m)
      L.polyline(route.sea, { color: '#3b82f6', weight: 3, dashArray: '7 7' }).addTo(m)
      L.polyline(route.land2, { color: '#16a34a', weight: 4 }).addTo(m)
    }
    if (showUnknown) {
      L.polygon(ellipse([30, -47], 9, 16), { color: '#ef4444', weight: 1.5, dashArray: '5 5', fillColor: '#ef4444', fillOpacity: .07, interactive: false }).addTo(m)
      L.marker([39.5, -47], { opacity: 0, interactive: false }).bindTooltip('Sin posición registrada: se ubica solo por etapa', { className: 'map-tip', direction: 'top', permanent: true }).addTo(m)
      L.marker([19, -36], { opacity: 0, interactive: false }).bindTooltip('tramo marítimo · sin GPS · datos recuperados en puerto', { className: 'map-label', permanent: true, direction: 'center' }).addTo(m)
    }
    if (showPoints) {
      route.points.forEach((p) => {
        const c = p.st === 'mar' ? '#3b82f6' : TEMP_STATES[p.st]?.color || '#16b364'
        L.marker(p.ll, { icon: numIcon(p.n, c) }).bindTooltip(`<b>${p.n} · ${p.name}</b><br/>${p.date} · ${p.t == null ? 'sin dato' : String(p.t).replace('.', ',') + ' °C'}`, { className: 'map-tip', direction: 'top', offset: [0, -10] }).addTo(m)
      })
    } else {
      L.circleMarker(route.land1[0], { radius: 5, color: '#fff', weight: 2, fillColor: '#16a34a', fillOpacity: 1 }).bindTooltip('Chía', { className: 'map-label', permanent: true, direction: 'bottom' }).addTo(m)
      L.circleMarker(route.land1[route.land1.length - 1], { radius: 5, color: '#fff', weight: 2, fillColor: '#16a34a', fillOpacity: 1 }).bindTooltip('Santa Marta', { className: 'map-label', permanent: true, direction: 'left' }).addTo(m)
      L.circleMarker(route.sea[route.sea.length - 1], { radius: 5, color: '#fff', weight: 2, fillColor: '#334155', fillOpacity: 1 }).bindTooltip('Vlissingen', { className: 'map-label', permanent: true, direction: 'bottom' }).addTo(m)
      L.circleMarker(route.land2[route.land2.length - 1], { radius: 6, color: '#fff', weight: 2, fillColor: '#0b1220', fillOpacity: 1 }).bindTooltip('Maasdijk', { className: 'map-label', permanent: true, direction: 'right' }).addTo(m)
    }
    if (current && !colorBySegments) {
      const last = route.land2.length ? route.land2[route.land2.length - 1] : (route.sea.length ? route.sea[route.sea.length - 1] : route.land1[route.land1.length - 1])
      L.circleMarker(last, { radius: 10, color: '#2563eb', weight: 2, fillColor: '#2563eb', fillOpacity: .18 }).addTo(m)
    }
    hoverLayer.current = L.layerGroup().addTo(m)
    const ro = new ResizeObserver(() => m.invalidateSize())
    ro.observe(el.current)
    return () => { ro.disconnect(); m.remove() }
  }, [route, showPoints, showUnknown, colorBySegments, interactive, current, fitPad])

  useEffect(() => {
    const g = hoverLayer.current
    if (!g) return
    g.clearLayers()
    if (!hoverPos) return
    const c = hoverPos.gps ? '#16a34a' : '#2563eb'
    L.circleMarker(hoverPos.ll, { radius: 16, color: c, weight: 0, fillColor: c, fillOpacity: .22 }).addTo(g)
    L.circleMarker(hoverPos.ll, { radius: 7, color: '#fff', weight: 2.5, fillColor: c, fillOpacity: 1 })
      .bindTooltip(hoverPos.label, { className: 'map-tip', permanent: true, direction: 'bottom', offset: [0, 10] }).addTo(g)
  }, [hoverPos])

  return <div ref={el} style={{ height, width: '100%', borderRadius: 12, overflow: 'hidden', zIndex: 0 }} />
}

function ellipse([lat, lng], rLat, rLng) {
  const pts = []
  for (let a = 0; a < 360; a += 12) { const r = (a * Math.PI) / 180; pts.push([lat + rLat * Math.sin(r), lng + rLng * Math.cos(r)]) }
  return pts
}
