import { useEffect, useRef, useState } from 'react'
import { TEMP_STATES } from '../data/mock'

const SENSOR_COLORS = { frente: '#94a3b8', medio: '#64748b', puerta: '#ea580c' }
const fmtDate = (ts) => { const d = new Date(ts - 3 * 3600e3); return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}` }
const fmtFull = (ts) => { const d = new Date(ts - 3 * 3600e3); return `${fmtDate(ts)} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}` }
export { fmtFull }

/**
 * Gráfico de temperatura del viaje.
 * readings: [{ts, h, frente, medio, puerta, sea, gap}]
 * profile: { min, max, riesgoFrio, riesgoCalor }
 * events: [{n, h, st, label}]
 * hover / onHover: índice de lectura bajo el cursor (se comparte con el mapa).
 */
export default function TempChart({ readings, profile, events = [], luz = [], sensors = ['puerta'], height = 230,
  hover, onHover, onEvent, show = { umbrales: true, eventos: true, etapas: true, luz: true }, compact }) {
  const wrap = useRef(null)
  const [w, setW] = useState(700)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(320, e.contentRect.width)))
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])

  const pad = { l: 34, r: 12, t: 14, b: compact ? 18 : 24 }
  const iw = w - pad.l - pad.r, ih = height - pad.t - pad.b
  const lo = Math.min(profile.riesgoFrio - 2, 0), hi = profile.riesgoCalor + 2
  const n = readings.length
  const x = (i) => pad.l + (i / (n - 1)) * iw
  const y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * ih
  const ticks = [lo, profile.riesgoFrio, profile.min, profile.max, profile.riesgoCalor].filter((v, i, a) => a.indexOf(v) === i)
  const yTicks = (() => { const st = (hi - lo) > 20 ? 10 : 4; const out = []; for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) out.push(v); return out })()

  const path = (key) => {
    let d = '', pen = false
    readings.forEach((r, i) => {
      const v = r[key]
      if (v == null) { pen = false; return }
      d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1) + ' '
      pen = true
    })
    return d
  }

  // Bandas: navegación (azul) y sin datos (ocre)
  const ranges = (pred) => {
    const out = []; let s = null
    readings.forEach((r, i) => { if (pred(r) && s == null) s = i; if (!pred(r) && s != null) { out.push([s, i - 1]); s = null } })
    if (s != null) out.push([s, n - 1])
    return out
  }
  const seaR = ranges((r) => r.sea), gapR = ranges((r) => r.gap)
  const long = n > 200
  const days = readings.filter((r, i) => i % (long ? 72 : 12) === 0 && i > 0)
  const xLabel = (ts) => long ? fmtDate(ts) : fmtFull(ts).slice(6)

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * w
    const i = Math.round(((px - pad.l) / iw) * (n - 1))
    onHover?.(Math.max(0, Math.min(n - 1, i)))
  }
  const hr = hover != null ? readings[hover] : null

  return (
    <div ref={wrap} style={{ position: 'relative', width: '100%' }}>
      <svg width={w} height={height} style={{ display: 'block', cursor: 'crosshair' }} onMouseMove={handleMove} onMouseLeave={() => onHover?.(null)}>
        {show.etapas && seaR.map(([a, b], k) => <rect key={'s' + k} x={x(a)} y={pad.t} width={x(b) - x(a)} height={ih} fill="#3b82f6" opacity=".06" />)}
        {gapR.map(([a, b], k) => <rect key={'g' + k} x={x(a)} y={pad.t} width={Math.max(4, x(b) - x(a))} height={ih} fill="#d97706" opacity=".22" />)}
        {/* rango aceptado */}
        {show.umbrales && <rect x={pad.l} y={y(profile.max)} width={iw} height={y(profile.min) - y(profile.max)} fill="#16a34a" opacity=".09" />}
        {show.umbrales && [profile.min, profile.max].map((v) => <line key={v} x1={pad.l} x2={pad.l + iw} y1={y(v)} y2={y(v)} stroke="#16a34a" strokeOpacity=".55" strokeWidth="1" />)}
        {show.umbrales && [profile.riesgoFrio, profile.riesgoCalor].map((v) => <line key={v} x1={pad.l} x2={pad.l + iw} y1={y(v)} y2={y(v)} stroke="#0b1220" strokeOpacity=".55" strokeDasharray="4 4" />)}
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={pad.l + iw} y1={y(v)} y2={y(v)} stroke="#eef0f3" />
            <text x={pad.l - 6} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="#94a3b8">{v}°</text>
          </g>
        ))}
        {!compact && days.map((r) => <text key={r.ts} x={x(r.h)} y={height - 6} textAnchor="middle" fontSize="10" fill="#94a3b8">{xLabel(r.ts)}</text>)}
        {sensors.map((s) => <path key={s} d={path(s)} fill="none" stroke={SENSOR_COLORS[s]} strokeWidth={s === 'puerta' ? 1.7 : 1.2} strokeLinejoin="round" />)}
        {show.luz && luz.map((h) => <g key={'l' + h}><line x1={x(h)} x2={x(h)} y1={pad.t} y2={pad.t + ih} stroke="#eab308" strokeDasharray="2 3" /><circle cx={x(h)} cy={pad.t + ih - 7} r="4" fill="#fde047" stroke="#ca8a04" strokeWidth="1.2" /></g>)}
        {show.eventos && events.map((ev) => {
          const r = readings[ev.h]; const v = r?.puerta ?? profile.max + 3
          const c = TEMP_STATES[ev.st]?.color || '#64748b'
          return (
            <g key={ev.n} style={{ cursor: 'pointer' }} onClick={() => onEvent?.(ev)}>
              <line x1={x(ev.h)} x2={x(ev.h)} y1={y(v) - 9} y2={y(v)} stroke={c} strokeOpacity=".5" />
              <circle cx={x(ev.h)} cy={y(v) - 15} r="8" fill={c} stroke="#fff" strokeWidth="1.5" />
              <text x={x(ev.h)} y={y(v) - 11.5} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#fff">{ev.n}</text>
            </g>
          )
        })}
        {hr && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} stroke="#0b1220" strokeWidth="1.2" />
            {hr.puerta != null && <circle cx={x(hover)} cy={y(hr.puerta)} r="4.5" fill="#ea580c" stroke="#fff" strokeWidth="2" />}
          </g>
        )}
      </svg>
      {hr && (
        <div style={{ position: 'absolute', top: 2, left: Math.min(Math.max(x(hover) - 110, 0), w - 240), background: '#0b1220', color: '#fff', borderRadius: 7, padding: '4px 9px', fontSize: 11, fontWeight: 600, pointerEvents: 'none', whiteSpace: 'nowrap' }}>
          {fmtFull(hr.ts)} · {hr.gap ? 'sin datos' : `Frente ${hr.frente?.toFixed(1).replace('.', ',')} °C · Medio ${hr.medio?.toFixed(1).replace('.', ',')} °C · Puerta ${hr.puerta?.toFixed(1).replace('.', ',')} °C`}
        </div>
      )}
    </div>
  )
}
