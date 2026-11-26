// Arma los datos de detalle de cualquier viaje: lecturas, eventos, ruta y etapas.
// V-38512 usa el dataset completo de la propuesta; el resto se genera a partir del perfil y el estado actual.
import { READINGS_38512, EVENTS_38512, ROUTE_38512, ALERTS_LUZ_38512, PROFILES } from '../data/mock'
import { positionAt } from './RouteMap'

const G = {
  'Buenos Aires': [-34.6, -58.38], Rotterdam: [51.92, 4.48], 'Zárate': [-34.1, -59.02], 'Córdoba': [-31.42, -64.18],
  'Puerto Montt': [-41.47, -72.94], Lima: [-12.05, -77.04], Rafaela: [-31.25, -61.49], Montevideo: [-34.9, -56.16],
  'Chía': [4.86, -74.06], 'San Jorge': [-31.9, -61.86], Mendoza: [-32.89, -68.84], Concordia: [-31.39, -58.02],
  Miami: [25.76, -80.19], Pilar: [-34.46, -58.91], Rosario: [-32.95, -60.64], Ezeiza: [-34.82, -58.53], 'La Plata': [-34.92, -57.95],
  'Tucumán': [-26.82, -65.22], Salta: [-24.78, -65.42], 'Shanghái': [31.23, -238.53], 'San Antonio de Areco': [-34.25, -59.47],
  'Bogotá': [4.71, -74.07], Rionegro: [6.15, -75.37], 'Ámsterdam': [52.37, 4.9], Maasdijk: [51.96, 4.21],
}
// Recorridos simplificados: tierra hasta la posición actual; mar punteado si corresponde.
const GEO = {
  'V-38831': { land: [G['Buenos Aires'], [-34.45, -58.9], [-34.2, -59.2]], sea: [], rest: [[-34.2, -59.2], [-34.45, -58.6], [-34.58, -58.37]], progress: 1, note: 'Terrestre origen · hacia puerto de Buenos Aires' },
  'V-64015': { land: [G['Zárate'], [-33.7, -60.2], [-33.2, -61.3], [-32.9, -62.1]], rest: [[-32.9, -62.1], [-32.4, -63.2], G['Córdoba']], progress: 1 },
  'V-38790': { land: [G['Puerto Montt'], [-38.7, -72.6], [-33.4, -70.6], [-27.4, -70.3], [-23.6, -70.4], [-20.2, -70.1]], rest: [[-20.2, -70.1], [-18.0, -70.3], [-15.8, -74.4], G.Lima], progress: 1 },
  'V-38744': { land: [G.Rafaela, [-31.7, -60.5], [-32.4, -59.6], [-33.0, -58.52]], rest: [[-33.0, -58.52], [-33.4, -57.9], [-34.2, -57.3], G.Montevideo], progress: 1 },
  'V-38775': { land: [G['Chía'], [8.31, -73.62], [11.241, -74.205]], rest: [[11.241, -74.205], [18.3, -65.6], [37, -33], [51.44, 3.57], G.Maasdijk], restSea: true, progress: 1 },
  'V-38912': { land: [G['San Jorge'], [-32.3, -63.0], [-33.1, -64.3], [-33.3, -66.3]], rest: [[-33.3, -66.3], [-33.0, -67.6], G.Mendoza], progress: 1 },
  'V-38598': { land: [G.Concordia, [-32.5, -58.3], [-33.6, -58.8], [-34.3, -58.6]], rest: [[-34.3, -58.6], [-34.6, -58.4]], restAir: [[-34.82, -58.53], [-12, -45], [10, -62], G.Miami], progress: 1 },
  'V-38920': { land: [G.Pilar, [-34.25, -59.0], [-34.15, -58.96]], rest: [[-34.15, -58.96], [-33.6, -59.9], G.Rosario], progress: 1 },
  'V-64102': { land: [G.Ezeiza, [-34.8, -58.35], [-34.85, -58.15]], rest: [[-34.85, -58.15], G['La Plata']], progress: 1 },
  'V-64230': { land: [G['Tucumán'], [-26.2, -65.0], [-25.55, -64.97]], rest: [[-25.55, -64.97], G.Salta], progress: 1 },
  'V-38702': { land: [G.Concordia, [-32.3, -58.2], [-33.0, -58.5]], rest: [[-33.0, -58.5], [-34.6, -58.4]], progress: 1 },
  'V-38655': { land: [G['Puerto Montt'], [-39.5, -73.5]], sea: [[-39.5, -73.5], [-35, -95], [-20, -140], [0, -170], [20, -200]], rest: [[20, -200], [28, -225], G['Shanghái']], restSea: true, progress: 1 },
  'V-38610': { land: [G['San Antonio de Areco'], [-34.4, -59.0], [-34.5, -58.7]], rest: [[-34.5, -58.7], G['Buenos Aires']], progress: 1 },
  'V-38540': { land: [G['Bogotá'], [6, -76]], air: true, rest: [[6, -76], [15, -79], G.Miami], restAir: true, progress: 1 },
  'V-38551': { land: [G.Rionegro, [8.5, -76.0], [10.4, -75.5]], sea: [[10.4, -75.5], [15, -68], [28, -50]], rest: [[28, -50], [45, -15], [51.44, 3.57], G['Ámsterdam']], restSea: true, progress: 1 },
}

function seeded(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280 } }
const hash = (str) => [...str].reduce((a, c) => a + c.charCodeAt(0), 0)

function genReadings(trip, profile) {
  const rnd = seeded(hash(trip.id))
  const n = 72 // 72 lecturas = 12 h cada 10 min
  const start = Date.UTC(2026, 10, 26, 0, 0)
  const mid = (profile.min + profile.max) / 2, span = (profile.max - profile.min) / 2
  const out = []
  const cur = trip.value ?? mid
  for (let i = 0; i < n; i++) {
    let v = mid + Math.sin(i / 7) * span * 0.3 + (rnd() - 0.5) * span * 0.2
    const fromEnd = n - 1 - i
    if (trip.temp === 'critico' && fromEnd < 8) v = profile.max + (cur - profile.max) * (1 - fromEnd / 8)
    if (trip.temp === 'prolongado' && fromEnd < 7) v = cur - (rnd() * 0.3) - (fromEnd === 6 ? (cur - profile.max) * 0.6 : 0)
    if (trip.temp === 'preventivo' && fromEnd < 4) v = cur - rnd() * 0.3
    if (trip.temp === 'fuera' && fromEnd < 1) v = cur
    if (fromEnd === 0 && trip.value != null) v = cur
    const gap = trip.temp === 'sinreportes' && fromEnd < 13
    const sea = trip.temp === 'mar' && fromEnd < 40
    out.push({ ts: start + i * 600e3, h: i, sea, gap: gap || (sea && fromEnd < 30), puerta: gap || (sea && fromEnd < 30) ? null : +v.toFixed(2), frente: null, medio: null })
  }
  return out
}

const lerp = (path, f) => {
  if (path.length === 1) return path[0]
  const segs = []; let tot = 0
  for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segs.push(d); tot += d }
  let t = f * tot
  for (let i = 0; i < segs.length; i++) { if (t <= segs[i]) { const k = t / (segs[i] || 1); return [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k] } t -= segs[i] }
  return path[path.length - 1]
}

export function buildTripDetail(trip) {
  const profile = PROFILES.find((p) => p.id === trip.profile) || { name: 'Sin perfil', min: 2, max: 8, riesgoFrio: 0, riesgoCalor: 12 }
  if (trip.id === 'V-38512') {
    return {
      featured: true, profile, readings: READINGS_38512, events: EVENTS_38512, luz: ALERTS_LUZ_38512, route: ROUTE_38512,
      sensors: ['frente', 'medio', 'puerta'], posAt: (i) => positionAt(READINGS_38512[i].h),
      stages: ROUTE_38512.stages,
      stats: { min: '2,1', max: '7,8', avg: '3,6' },
    }
  }
  const geo = GEO[trip.id] || { land: [[-34.6, -58.4], [-33, -60]], rest: [[-33, -60], [-32, -61]], progress: 1 }
  const readings = genReadings(trip, profile)
  const land1 = geo.land
  const sea = geo.sea || []
  const route = {
    land1, sea, land2: [],
    rest: geo.rest, restSea: geo.restSea || geo.restAir,
    points: [
      { n: 1, name: `${trip.from} · origen`, ll: land1[0], date: '26/11 00:00', t: readings[0].puerta, st: 'normal' },
      { n: 2, name: `Posición actual · ${trip.tramo}`, ll: (sea.length ? sea[sea.length - 1] : land1[land1.length - 1]), date: 'ahora', t: trip.value, st: ['sinreportes', 'sincontrol'].includes(trip.temp) ? 'fuera' : trip.temp },
    ],
  }
  const vals = readings.map((r) => r.puerta).filter((v) => v != null)
  const events = []
  if (['critico', 'prolongado', 'preventivo', 'fuera'].includes(trip.temp)) {
    const back = { critico: 8, prolongado: 6, preventivo: 4, fuera: 1 }[trip.temp]
    events.push({ n: 1, h: readings.length - 1 - back, st: 'fuera', label: 'Salió del rango', sub: 'Empieza a correr el tiempo' })
    if (trip.temp !== 'fuera') events.push({ n: 2, h: readings.length - 1, st: trip.temp, label: { critico: 'Crítico', prolongado: 'Desvío prolongado', preventivo: 'Preventivo' }[trip.temp], sub: `${String(trip.value).replace('.', ',')} °C` })
  }
  const total = [...land1, ...sea]
  return {
    featured: false, profile, readings, events, luz: [], route, sensors: ['puerta'],
    posAt: (i) => {
      const f = i / (readings.length - 1)
      const ll = lerp(total, f)
      return { ll, gps: !readings[i].sea, tramo: trip.tramo }
    },
    stages: [
      { name: trip.from, type: 'Origen', note: 'Salió hace 12 h', status: 'done' },
      ...(geo.sea || geo.restSea ? [{ name: 'Puerto de salida', type: 'Puerto origen', note: geo.sea ? 'Embarcado' : 'Pendiente', status: geo.sea ? 'done' : 'pend' }, { name: 'Navegación', type: geo.restAir || geo.air ? 'Aéreo' : 'Marítimo', note: trip.temp === 'mar' ? 'Sin señal, previsto' : 'Pendiente', status: trip.temp === 'mar' ? 'current' : 'pend', sea: true }] : []),
      ...(trip.temp === 'mar' ? [] : [{ name: trip.tramo, type: 'Tramo actual', note: 'En curso', noteCls: 'txt-blue', status: 'current' }]),
      { name: trip.to, type: 'Destino', note: 'Llegada estimada', status: 'pend' },
    ],
    stats: { min: vals.length ? Math.min(...vals).toFixed(1).replace('.', ',') : '—', max: vals.length ? Math.max(...vals).toFixed(1).replace('.', ',') : '—', avg: vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1).replace('.', ',') : '—' },
  }
}
