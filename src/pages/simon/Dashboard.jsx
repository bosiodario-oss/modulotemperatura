import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import { useStore } from '../../store/Store'
import { PageHead, Kpi, TempPill, SegPill, Seg, MenuTag } from '../../components/ui'
import Icon from '../../components/Icons'
import { TEMP_STATES } from '../../data/mock'
import './config.css'

// Posición actual aproximada de cada viaje (datos de ejemplo)
const POS = {
  'V-38831': [-34.72, -58.55], 'V-64015': [-33.2, -60.45], 'V-38790': [-23.65, -70.38], 'V-38744': [-33.01, -58.52],
  'V-38775': [11.24, -74.2], 'V-38912': [-33.3, -66.33], 'V-38598': [-31.38, -58.02], 'V-38920': [-34.17, -58.96],
  'V-64102': [-34.86, -58.08], 'V-64230': [-25.5, -64.97], 'V-38702': [-30.55, -58.25], 'V-38655': [-20.5, -88.0],
  'V-38610': [-34.32, -59.35], 'V-38512': [51.96, 4.21], 'V-38540': [16.5, -78.5], 'V-38551': [30.0, -42.0],
}
const SA_BOUNDS = [[-42, -92], [14, -50]]

const FILTERS = [
  ['todos', 'Todos', null],
  ['normal', 'Normal', '#16b364'],
  ['fuera', 'Fuera de rango', '#f59e0b'],
  ['preventivo', 'Preventivo', '#eab308'],
  ['prolongado', 'Desvío prolongado', '#ef4444'],
  ['critico', 'Crítico', '#0b1220'],
  ['datos', 'Sin reportes / en el mar', '#3b82f6'],
  ['sincontrol', 'Sin control', '#94a3b8'],
]
const matchState = (t, f) => f === 'todos' || (f === 'datos' ? ['sinreportes', 'mar'].includes(t.temp) : t.temp === f)
const matchCov = (t, c) => c === 'todas' || (c === 'temp' ? !!t.tempMode : c === 'seg' ? !t.tempMode : c === 'auto' ? t.tempMode === 'automatica' : t.tempMode === 'asistida')

export default function Dashboard() {
  const { trips } = useStore()
  const nav = useNavigate()
  const navRef = useRef(nav); navRef.current = nav
  const [st, setSt] = useState('todos')
  const [cov, setCov] = useState('todas')
  const [hover, setHover] = useState(null)
  const el = useRef(null), map = useRef(null), layer = useRef(null), markers = useRef({})

  const rows = useMemo(() => trips.filter((t) => POS[t.id] && matchState(t, st) && matchCov(t, cov))
    .sort((a, b) => (TEMP_STATES[b.temp]?.rank ?? -1) - (TEMP_STATES[a.temp]?.rank ?? -1)), [trips, st, cov])

  useEffect(() => {
    const m = L.map(el.current, { zoomControl: true, attributionControl: false, worldCopyJump: true })
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16 }).addTo(m)
    L.control.attribution({ prefix: false, position: 'bottomleft' }).addAttribution('© Esri, HERE, Garmin, © OpenStreetMap').addTo(m)
    m.fitBounds(SA_BOUNDS)
    layer.current = L.layerGroup().addTo(m)
    map.current = m
    const ro = new ResizeObserver(() => m.invalidateSize())
    ro.observe(el.current)
    return () => { ro.disconnect(); m.remove() }
  }, [])

  useEffect(() => {
    const g = layer.current
    if (!g) return
    g.clearLayers(); markers.current = {}
    rows.forEach((t) => {
      const c = TEMP_STATES[t.temp]?.color || '#94a3b8'
      const alarm = (TEMP_STATES[t.temp]?.rank ?? 0) >= 2
      const icon = L.divIcon({ className: '', iconSize: [16, 16], iconAnchor: [8, 8],
        html: `<div class="map-dot" style="background:${c};${alarm ? `box-shadow:0 0 0 6px ${c}33,0 1px 5px rgba(0,0,0,.35)` : ''}"></div>` })
      const temp = t.value == null ? 'sin control de temperatura' : `${String(t.value.toFixed(1)).replace('.', ',')} °C · ${TEMP_STATES[t.temp].label}`
      const mk = L.marker(POS[t.id], { icon })
        .bindTooltip(`<b>${t.client}</b> · ${t.id}<br/>${t.merch} · ${temp}<br/><span style="opacity:.7">${t.tramo}</span>`, { className: 'map-tip', direction: 'top', offset: [0, -8] })
        .on('click', () => navRef.current(`/simon/viajes/${t.id}`))
        .addTo(g)
      markers.current[t.id] = mk
    })
  }, [rows])

  useEffect(() => {
    Object.entries(markers.current).forEach(([id, mk]) => (id === hover ? mk.openTooltip() : mk.closeTooltip()))
  }, [hover])

  const withTemp = trips.filter((t) => t.tempMode)
  const count = (f) => trips.filter((t) => POS[t.id] && matchState(t, f) && matchCov(t, cov)).length

  return (
    <div>
      <PageHead crumb={['General', 'Dashboard']} title="Dashboard" live="en vivo"
        sub="El mapa de siempre, ahora con filtro de temperatura. Tocá un viaje para ver el detalle." />
      <div className="mb16"><MenuTag path="SIMON 4.0 › Dashboard › mapa con filtro de temperatura" kind="CAMBIA" /></div>

      <div className="grid g5 mb16">
        <Kpi k="Viajes en vivo" v={trips.length} s={`${withTemp.length} con control de temperatura`} />
        <Kpi k="En rango" v={trips.filter((t) => t.temp === 'normal').length} vCls="txt-green" s="Temperatura normal" />
        <Kpi k="Con alarma de temperatura" v={trips.filter((t) => ['preventivo', 'prolongado', 'critico'].includes(t.temp)).length} vCls="txt-red" s="Preventivo, prolongado o crítico" />
        <Kpi k="En el mar" v={trips.filter((t) => t.temp === 'mar').length} vCls="txt-blue" s="Sin señal, previsto: no da falsas alarmas" />
        <Kpi k="Sensores sin reportar" v={trips.filter((t) => t.temp === 'sinreportes').length} vCls="txt-amber" s="Se avisa como cualquier desvío" />
      </div>

      <div className="card mb16">
        <div className="card-head wrap">
          <div className="filters">
            {FILTERS.map(([k, l, c]) => (
              <button key={k} className={'fchip' + (st === k ? ' on' : '')} onClick={() => setSt(k)}>
                {c && <span className="d" style={{ background: c }} />}{l} <b>{count(k)}</b>
              </button>
            ))}
          </div>
          <Seg options={[['todas', 'Toda cobertura'], ['temp', 'Con temperatura'], ['asis', 'Asistida'], ['auto', 'Automática'], ['seg', 'Solo seguridad']]} value={cov} onChange={setCov} />
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 340px', gap: 0 }}>
          <div style={{ position: 'relative', padding: 12 }}>
            <div ref={el} style={{ height: 560, borderRadius: 12, overflow: 'hidden', zIndex: 0 }} />
            <div className="row gap8" style={{ position: 'absolute', top: 24, right: 24, zIndex: 400 }}>
              <button className="btn sm" onClick={() => map.current?.fitBounds(SA_BOUNDS)}>Sudamérica</button>
              <button className="btn sm" onClick={() => map.current?.fitBounds(L.latLngBounds(Object.values(POS)), { padding: [30, 30] })}>Todo el mundo</button>
            </div>
            <div className="card" style={{ position: 'absolute', left: 24, bottom: 34, zIndex: 400, padding: '8px 12px' }}>
              <div className="row gap12 xs wrap">
                {['normal', 'fuera', 'preventivo', 'prolongado', 'critico'].map((k) => <span key={k} className="row gap4"><span className="dotc" style={{ background: TEMP_STATES[k].color }} />{TEMP_STATES[k].label}</span>)}
                <span className="row gap4"><span className="dotc" style={{ background: '#3b82f6' }} />En el mar</span>
                <span className="row gap4"><span className="dotc" style={{ background: '#94a3b8' }} />Sin control</span>
              </div>
            </div>
          </div>
          <div style={{ borderLeft: '1px solid var(--line-2)' }}>
            <div className="row between" style={{ padding: '12px 14px', borderBottom: '1px solid var(--line-2)' }}>
              <b>{rows.length} viajes</b><span className="xs muted">lo más grave primero</span>
            </div>
            <div className="dash-list">
              {rows.map((t) => (
                <div key={t.id} className="dash-row" onMouseEnter={() => setHover(t.id)} onMouseLeave={() => setHover(null)} onClick={() => nav(`/simon/viajes/${t.id}`)}>
                  <div className="grow">
                    <div className="small"><b>{t.client}</b> <span className="muted">· {t.merch}</span></div>
                    <div className="xs muted mono mt4">{t.id} · {t.tramo}</div>
                  </div>
                  <div className="col gap4" style={{ alignItems: 'flex-end' }}>
                    {t.tempMode ? <TempPill state={t.temp} value={t.value} /> : <SegPill state={t.seg} />}
                  </div>
                  <Icon name="chevron" size={13} style={{ color: 'var(--muted-2)' }} />
                </div>
              ))}
              {!rows.length && <div className="empty">No hay viajes con esos filtros.</div>}
            </div>
          </div>
        </div>
      </div>
      <div className="xs muted">El dashboard todavía no tenía pantalla en la propuesta: esta es una primera versión para discutir. Posiciones de ejemplo.</div>
    </div>
  )
}
