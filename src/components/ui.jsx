import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icons'
import { TEMP_STATES, SEG_STATES, RISK, coverageLabel, coverageCls, coverageSub, fmtT } from '../data/mock'

export function PageHead({ crumb, title, sub, right, live }) {
  return (
    <div className="page-head">
      <div>
        {crumb && (
          <div className="crumb">
            {crumb.map((c, i) => (
              <span key={i} className="row gap4">
                {i > 0 && <span>›</span>}
                {i === crumb.length - 1 ? <b>{c}</b> : <span>{c}</span>}
              </span>
            ))}
            {live && <span className="live" style={{ marginLeft: 6 }}>{live}</span>}
          </div>
        )}
        <h1 className="page-title">{title}</h1>
        {sub && <div className="page-sub">{sub}</div>}
      </div>
      {right && <div className="row gap12 wrap">{right}</div>}
    </div>
  )
}

export function TempPill({ state, value, lg }) {
  const s = TEMP_STATES[state] || TEMP_STATES.sincontrol
  let label = s.label
  if (value != null && state !== 'sincontrol') label = state === 'sinreportes' ? `Última ${fmtT(value)}` : state === 'normal' || state === 'mar' ? `${s.label} · ${fmtT(value)}` : `${s.label} · ${fmtT(value)}`
  return <span className={`pill ${s.cls} ${lg ? 'lg' : ''}`}><span className="d" />{label}</span>
}

export function TempValue({ state, value }) {
  // Grilla de viajes: solo el valor con el color del estado
  if (state === 'sincontrol') return <span className="pill p-gray"><span className="d" />Sin control</span>
  const s = TEMP_STATES[state]
  return <span className={`pill ${s.cls}`}><span className="d" />{state === 'sinreportes' ? `Última ${fmtT(value)}` : `${fmtT(value)} C`.replace('° C', ' °C')}</span>
}

export function SegPill({ state }) {
  const s = SEG_STATES[state] || SEG_STATES.normal
  return <span className={`pill ${s.cls}`}><span className="d" />{s.label}</span>
}

export function RiskPill({ risk }) {
  const [l, c] = RISK[risk] || RISK.nc
  return <span className={`pill ${c}`}>{l}</span>
}

export function ServiceChips({ trip, showCoverage = true }) {
  return (
    <div className="row gap4 wrap">
      {showCoverage && <span className={`chip ${coverageCls(trip)}`}>{coverageLabel(trip)}</span>}
      {trip.segMode && <span className="chip seg">Seg. {trip.segMode === 'asistida' ? 'asistida' : 'automática'}</span>}
      {trip.tempMode && <span className={`chip ${trip.tempMode === 'asistida' ? 'temp' : 'auto'}`}>Temp. {trip.tempMode === 'asistida' ? 'asistida' : 'automática'}</span>}
      {trip.posibleSiniestro && <span className="chip sin">Posible siniestro</span>}
    </div>
  )
}

export function Coverage({ trip }) {
  return (
    <div>
      <span className={`chip ${coverageCls(trip)}`}>{coverageLabel(trip)}</span>
      <div className="xs muted mt4">{coverageSub(trip)}</div>
    </div>
  )
}

export function MenuTag({ path, kind = 'NUEVO' }) {
  return (
    <div className="notice row between" style={{ background: '#eff6ff' }}>
      <span><b style={{ color: '#1d4ed8' }}>Menú</b>&nbsp; <b style={{ color: 'var(--ink)' }}>{path}</b></span>
      <span className={`chip ${kind === 'NUEVO' ? 'new' : 'cambia'}`}>{kind}</span>
    </div>
  )
}

export function Kpi({ k, v, s, vCls, style }) {
  return (
    <div className="kpi" style={style}>
      <div className="k">{k}</div>
      <div className={`v ${vCls || ''}`}>{v}</div>
      {s && <div className="s">{s}</div>}
    </div>
  )
}

export function Seg({ options, value, onChange }) {
  return (
    <div className="seg">
      {options.map((o) => {
        const [v, l] = Array.isArray(o) ? o : [o, o]
        return <button key={v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{l}</button>
      })}
    </div>
  )
}

export function Tabs({ tabs, value, onChange, tight }) {
  return (
    <div className={`tabs ${tight ? 'tight' : ''}`}>
      {tabs.map((t) => {
        const [v, l, c] = Array.isArray(t) ? t : [t, t]
        return <button key={v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{l}{c != null && <span className="count">{c}</span>}</button>
      })}
    </div>
  )
}

export function Modal({ title, sub, children, onClose, footer, wide }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`}>
        <div className="modal-head row between">
          <div>
            <h3 style={{ fontSize: 17 }}>{title}</h3>
            {sub && <div className="muted small mt4">{sub}</div>}
          </div>
          <button className="btn sm" onClick={onClose} aria-label="Cerrar"><Icon name="x" size={14} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

export function BackLink({ to, children }) {
  return <Link to={to} className="row gap4 small b" style={{ color: 'var(--brand-600)', marginBottom: 4 }}><Icon name="back" size={13} />{children}</Link>
}

export function Field({ label, children, hint }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
      {hint && <span className="xs muted">{hint}</span>}
    </div>
  )
}

export function Dot({ color, size = 8 }) {
  return <span className="dotc" style={{ background: color, width: size, height: size }} />
}

export function Sparkline({ data, color = '#ea580c', w = 90, h = 26 }) {
  const vals = data.filter((v) => v != null)
  const min = Math.min(...vals), max = Math.max(...vals)
  const pts = data.map((v, i) => v == null ? null : [(i / (data.length - 1)) * w, h - 3 - ((v - min) / (max - min || 1)) * (h - 6)])
  let d = ''
  pts.forEach((p, i) => { if (!p) return; d += (i === 0 || !pts[i - 1] ? 'M' : 'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' })
  return <svg width={w} height={h}><path d={d} fill="none" stroke={color} strokeWidth="1.4" /></svg>
}
