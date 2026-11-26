import { useMemo, useState } from 'react'
import Icon from '../../components/Icons'
import { useStore } from '../../store/Store'
import { AD_MONTHS, AD_TRAMOS, AD_CAUSAS, AD_SIN, AD_RANKING } from '../../data/mock'
import './assistdata.css'

// ---------- Escalado simple de los números según filtros ----------
// f: cuánto volumen representa el filtro (Salmones del Sur = 1, base de la hoja 24).
// q: qué tan bien cuida la carga (1 = base; < 1 menos desvíos).
const CLIENT_F = {
  'Todos los clientes': { f: 4.6, q: 1.05 }, 'Salmones del Sur': { f: 1, q: 1 }, 'Flores Sabana': { f: 1.3, q: 1.35 },
  'Frigorífico Pampa': { f: 0.8, q: 0.9 }, 'Lácteos del Litoral': { f: 0.4, q: 1.2 }, 'Farma Andina': { f: 0.5, q: 0.35 },
  'Berries Andinos': { f: 0.6, q: 1.1 }, 'Quickfood': { f: 0.35, q: 0.7 },
}
const SERVICE_F = {
  'Automática y asistida': { f: 1, q: 1 }, 'Solo asistida': { f: 0.62, q: 0.72 }, 'Solo automática': { f: 0.38, q: 1.45 },
}
const SECONDARY = ['merc', 'perfil', 'origen', 'destino', 'modo', 'tipo', 'transp', 'naviera', 'puerto', 'cobertura', 'sensor']

const nf = (v, d = 0) => v.toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d })
const usd = (v) => v >= 1e6 ? `USD ${nf(v / 1e6, 2)} M` : `USD ${nf(Math.round(v / 100) * 100)}`

function compute(flt) {
  const c = CLIENT_F[flt.cliente] || CLIENT_F['Todos los clientes']
  const s = SERVICE_F[flt.servicio]
  const narrowed = SECONDARY.filter((k) => !String(flt[k]).startsWith('Tod') && !String(flt[k]).startsWith('Con y sin') && !String(flt[k]).startsWith('Terrestre, mar')).length
  const f = c.f * s.f * Math.pow(0.55, narrowed)
  const q = c.q * s.q
  const viajes = Math.max(3, Math.round(148 * f))
  const pctSin = Math.max(70, Math.min(99.5, 100 - 10.1 * q))
  const conDesv = Math.max(0, viajes - Math.round((viajes * pctSin) / 100))
  const r = conDesv / 15 // relación de desvíos con la base (15 viajes con desvío)
  const desvios = Math.max(conDesv, Math.round(21 * r))
  const prev = Math.round(desvios * 12 / 21), crit = desvios >= 6 ? Math.max(1, Math.round(desvios * 2 / 21)) : 0
  const prol = Math.max(0, desvios - prev - crit)
  const horas = 54190 * f, fuera = 49 * r
  return {
    f, q, r, viajes, pctSin, conDesv, desvios, prev, prol, crit,
    tiempoRango: 100 - (fuera / horas) * 100, fuera, horas,
    exposicion: 102 * r, valor: 1.94e6 * r, valorPct: Math.min(40, 10.4 * q),
    despues: flt.servicio === 'Solo asistida' ? 31 : flt.servicio === 'Solo automática' ? 26 : 29, despuesN: Math.round(6 * r),
    cobertura: Math.min(99.9, 98.4 + (1 - q) * 0.8),
    months: AD_MONTHS.map((m, i) => {
      const tot = Math.max(1, Math.round((m.ok + m.bad) * f))
      const bad = Math.min(tot, Math.round(m.bad * f * q + (i % 2 ? 0.2 : 0)))
      return { m: m.m, ok: tot - bad, bad, pct: ((tot - bad) / tot) * 100 }
    }),
    tramos: AD_TRAMOS.map((t) => ({ ...t, min: Math.round(t.min * r) })),
    causas: AD_CAUSAS.map(([n, v, c]) => [n, Math.round(v * r), c]),
    acuse: 4.2 * (flt.servicio === 'Solo automática' ? 1.6 : 1), normalizar: 58 * q, escal: Math.round(9 * r), avisos: 99.2 - (q - 1) * 1.2,
    sin: {
      posibles: Math.round(AD_SIN.posibles * r), abiertos: Math.round(AD_SIN.abiertos * r), reclamado: AD_SIN.reclamado * r, recuperado: AD_SIN.recuperado * r,
      dias: Math.round(AD_SIN.dias * (0.85 + q * 0.15)), reglas: AD_SIN.reglas.map(([n, v]) => [n, Math.round(v * r)]),
    },
  }
}

// ---------- Tooltip flotante compartido ----------
function useTip() {
  const [tip, setTip] = useState(null)
  const on = (content) => ({
    onMouseMove: (e) => setTip({ x: e.clientX, y: e.clientY, content }),
    onMouseLeave: () => setTip(null),
  })
  const node = tip && (
    <div className="ad-tip" style={{ left: Math.min(tip.x + 14, window.innerWidth - 270), top: tip.y + 14 }}>{tip.content}</div>
  )
  return [on, node]
}

function AdKpi({ v, k, s, c, ink, variant = 'left', sm }) {
  return (
    <div className={`ad-kpi ${variant} ${sm ? 'sm' : ''}`} style={{ '--c': c, '--cbg': c + '1f', '--ink-c': ink || c }}>
      <div className="v">{v}</div>
      <div className="k">{k}</div>
      {s && <div className="s">{s}</div>}
    </div>
  )
}

function Title({ children, sub }) {
  return (
    <div>
      <h2 className="ad-h2">{children}</h2>
      <div className="ad-under" />
      {sub && <div className="small muted" style={{ marginTop: -8, marginBottom: 14 }}>{sub}</div>}
    </div>
  )
}

const CLIENTES = Object.keys(CLIENT_F)
const OPTS = {
  merc: ['Todas', 'Salmón fresco', 'Salmón congelado', 'Rosas', 'Quesos', 'Vacunas', 'Arándanos', 'Cortes vacunos congelados'],
  perfil: ['Todos', 'Fresco pescado', 'Congelado', 'Ultracongelado pescado', 'Flores frescas', 'Lácteos', 'Vacunas 2-8'],
  origen: ['Todos', 'Puerto Montt', 'Chía', 'Buenos Aires', 'Rafaela', 'Concordia'],
  destino: ['Todos', 'Perú', 'China', 'Países Bajos', 'Uruguay', 'Estados Unidos'],
  modo: ['Terrestre, marítimo, aéreo', 'Solo terrestre', 'Con tramo marítimo', 'Con tramo aéreo'],
  tipo: ['Exportación', 'Importación', 'Doméstico', 'Todos'],
  transp: ['Todos', 'Inlog', 'TransAndes', 'Transportes Litoral', 'Transportes del Plata', 'Pharma Log'],
  naviera: ['Todas', 'Maersk', 'MSC', 'Hapag-Lloyd', 'COSCO', 'LATAM Cargo'],
  puerto: ['Todos', 'San Antonio', 'Callao', 'Santa Marta', 'Vlissingen', 'Buenos Aires'],
  servicio: Object.keys(SERVICE_F),
  cobertura: ['Con y sin seguridad', 'Solo temperatura', 'Seguridad + temperatura'],
  sensor: ['Todas', 'Tive', 'Sensitech', 'Emerson'],
}
const LABELS = {
  merc: 'Mercadería', perfil: 'Perfil térmico', origen: 'Origen', destino: 'Destino (país)', modo: 'Modo', tipo: 'Tipo de operación',
  transp: 'Transportista', naviera: 'Naviera o aerolínea', puerto: 'Puerto', servicio: 'Servicio', cobertura: 'Cobertura', sensor: 'Marca de sensor',
}
const INITIAL = {
  cliente: 'Salmones del Sur', desde: '2026-06-01', hasta: '2026-11-30',
  ...Object.fromEntries(Object.entries(OPTS).map(([k, v]) => [k, v[0]])),
}

export default function KpisTemperatura() {
  const { toast } = useStore()
  const [draft, setDraft] = useState(INITIAL)
  const [applied, setApplied] = useState(INITIAL)
  const [more, setMore] = useState(true)
  const [tab, setTab] = useState('resumen')
  const set = (k, v) => {
    const next = { ...draft, [k]: v }
    setDraft(next)
    // Cliente y servicio se aplican al instante; el resto con "Generar informe".
    if (k === 'cliente' || k === 'servicio') setApplied(next)
  }
  const d = useMemo(() => compute(applied), [applied])
  const dirty = JSON.stringify(draft) !== JSON.stringify(applied)
  const periodo = `${fmtD(applied.desde)} a ${fmtD(applied.hasta)}`

  const generar = () => {
    setApplied(draft)
    toast(`Informe generado · ${draft.cliente} · ${fmtD(draft.desde)} a ${fmtD(draft.hasta)}`)
  }

  return (
    <div className="ad-page">
      <div className="ad-topnav">
        <span className="t">Dashboard</span>
        <span className="t on">Reports</span>
        <div className="grow" />
        <button className="btn sm"><Icon name="logout" size={13} />Cerrar sesión</button>
      </div>
      <div className="ad-tabs">
        <button className="ad-tab" disabled title="Fuera del alcance de esta propuesta">KPIs Logística</button>
        <button className="ad-tab" disabled title="Fuera del alcance de esta propuesta">KPIs Seguridad</button>
        <button className="ad-tab on">KPIs Temperatura <span className="chip new">NUEVO</span></button>
      </div>

      <div className="ad-panel ad-filters">
        <div className="ad-fgrid">
          <div className="field" style={{ gridColumn: 'span 2' }}>
            <label>Cliente</label>
            <select className="select" value={draft.cliente} onChange={(e) => set('cliente', e.target.value)}>
              {CLIENTES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Fecha desde</label>
            <input type="date" className="input" value={draft.desde} onChange={(e) => set('desde', e.target.value)} />
          </div>
          <div className="field">
            <label>Fecha hasta</label>
            <input type="date" className="input" value={draft.hasta} onChange={(e) => set('hasta', e.target.value)} />
          </div>
          <div className="field" style={{ justifyContent: 'flex-end', gridColumn: 'span 2' }}>
            <div className="row gap8">
              <button className="btn sm" style={{ height: 32 }} onClick={() => setMore(!more)}>{more ? 'Menos filtros' : 'Más filtros'}</button>
              <button className="btn primary grow" style={{ height: 32 }} onClick={generar}>Generar informe</button>
            </div>
          </div>
        </div>
        {more && (
          <div className="ad-fgrid" style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--line-2)' }}>
            {Object.keys(OPTS).map((k) => (
              <div className="field" key={k}>
                <label>{LABELS[k]}</label>
                <select className="select" value={draft[k]} onChange={(e) => set(k, e.target.value)}>
                  {OPTS[k].map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>
        )}
        {dirty && <div className="notice amber mt12">Cambiaste filtros. Tocá <b>Generar informe</b> para recalcular los indicadores.</div>}
      </div>

      <div className="ad-body">
        <div className="row between wrap gap12">
          <div>
            <h1 className="ad-h" style={{ fontSize: 24 }}>{tab === 'resumen' ? 'Resumen general del período' : tab === 'cumplimiento' ? 'Cumplimiento' : 'Siniestralidad y recupero'}</h1>
            <div className="ad-under" style={{ marginBottom: 0 }} />
          </div>
          <div className="row gap8 small muted">
            <span className="chip cov-temp">{applied.cliente}</span>
            <span className="chip cov-seg">{applied.servicio}</span>
            <span>{periodo}</span>
            <button className="btn sm" onClick={() => toast('Exportación a PDF en preparación (maqueta).', 'warn')}><Icon name="download" size={13} />Exportar</button>
          </div>
        </div>
        <div className="ad-subtabs">
          {[['resumen', 'Resumen'], ['cumplimiento', 'Cumplimiento'], ['siniestralidad', 'Siniestralidad']].map(([k, l]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
        <div style={{ marginTop: 20 }}>
          {tab === 'resumen' && <Resumen d={d} periodo={periodo} />}
          {tab === 'cumplimiento' && <Cumplimiento d={d} periodo={periodo} />}
          {tab === 'siniestralidad' && <Siniestralidad d={d} />}
        </div>
      </div>
    </div>
  )
}

function fmtD(iso) {
  const [y, m, dd] = iso.split('-')
  return `${dd}/${m}/${y}`
}

// ======================= Resumen =======================
function Resumen({ d, periodo }) {
  return (
    <>
      <div className="grid g3">
        <AdKpi variant="top" c="#16a34a" ink="#15803d" v={nf(d.viajes)} k="Viajes con control de temperatura" s={periodo} />
        <AdKpi variant="top" c="#16a34a" ink="#15803d" v={`${nf(d.pctSin, 1)} %`} k="Viajes sin desvíos" s={`${nf(d.viajes - d.conDesv)} de ${nf(d.viajes)} viajes`} />
        <AdKpi variant="top" c="#16a34a" ink="#15803d" v={`${nf(d.tiempoRango, 2)} %`} k="Tiempo en rango" s={`${nf(d.fuera)} h fuera de rango sobre ${nf(d.horas)} h de viaje`} />
      </div>
      <div className="grid g3 mt16">
        <AdKpi c="#f59e0b" ink="#b45309" v={nf(d.desvios)} k="Desvíos" s={`${nf((d.desvios / d.viajes) * 100, 1)} cada 100 viajes · ${d.prev} preventivos, ${d.prol} prolongados`} />
        <AdKpi c="#dc2626" ink="#b91c1c" v={nf(d.crit)} k="Desvíos críticos" s="Llegaron a temperatura de riesgo" />
        <AdKpi c="#7c3aed" ink="#6d28d9" v={`${nf(d.exposicion)} °C·h`} k="Exposición total" s="Grados por hora fuera del rango" />
      </div>
      <div className="grid g3 mt16">
        <AdKpi c="#f59e0b" ink="#b45309" v={usd(d.valor)} k="Valor de carga con desvíos" s={`${nf(d.valorPct, 1)} % de lo transportado`} />
        <AdKpi c="#2563eb" ink="#1d4ed8" v={`${d.despues} %`} k="Detectados después" s={`${d.despuesN} desvíos en el mar, sin señal`} />
        <AdKpi c="#16a34a" ink="#15803d" v={`${nf(d.cobertura, 1)} %`} k="Cobertura de datos" s="Lecturas recibidas sobre esperadas" />
      </div>
      <div className="ad-foot">Período: {periodo}. Un viaje «sin desvíos» nunca salió del rango acordado por más del tiempo de tolerancia. Todos los indicadores se pueden filtrar por servicio: asistida o automática.</div>
    </>
  )
}

// ======================= Cumplimiento =======================
function MonthsChart({ months, tipOn }) {
  const W = 640, H = 250, pad = { l: 34, r: 10, t: 30, b: 30 }
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b
  const max = Math.max(...months.map((m) => m.ok + m.bad))
  const step = max > 60 ? 20 : max > 24 ? 10 : 5
  const top = Math.ceil(max / step) * step
  const y = (v) => pad.t + ih - (v / top) * ih
  const slot = iw / months.length, bw = Math.min(24, slot * 0.5)
  const ticks = []; for (let v = 0; v <= top; v += step) ticks.push(v)
  const roundTop = (x, yy, w, h) => {
    const r = Math.min(4, h)
    return `M${x} ${yy + h} V${yy + r} Q${x} ${yy} ${x + r} ${yy} H${x + w - r} Q${x + w} ${yy} ${x + w} ${yy + r} V${yy + h} Z`
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }} role="img" aria-label="Viajes sin desvíos y con desvíos, por mes">
      {ticks.map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#eef0f3" />
          <text x={pad.l - 6} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="#94a3b8">{v}</text>
        </g>
      ))}
      {months.map((m, i) => {
        const cx = pad.l + slot * i + slot / 2, x = cx - bw / 2
        const okH = y(0) - y(m.ok), badH = y(0) - y(m.ok + m.bad) - okH
        const gap = m.bad > 0 && m.ok > 0 ? 2 : 0
        return (
          <g key={m.m} {...tipOn(<><b>{m.m}</b><br /><span className="sw" style={{ background: '#16a34a' }} />Sin desvíos: <b>{m.ok}</b><br /><span className="sw" style={{ background: '#dc2626' }} />Con desvíos: <b>{m.bad}</b><br />{nf(m.pct, 1)} % de viajes sin desvíos</>)}>
            <rect x={cx - slot / 2} y={pad.t - 20} width={slot} height={ih + 20} fill="transparent" />
            {m.bad === 0
              ? <path d={roundTop(x, y(m.ok), bw, okH)} fill="#16a34a" />
              : <rect x={x} y={y(m.ok)} width={bw} height={okH} fill="#16a34a" />}
            {m.bad > 0 && <path d={roundTop(x, y(m.ok + m.bad), bw, Math.max(1, badH - gap))} fill="#dc2626" />}
            <text x={cx} y={y(m.ok + m.bad) - 7} textAnchor="middle" fontSize="11" fontWeight="800" fill="#0b1220">{nf(m.pct, 1)} %</text>
            <text x={cx} y={H - 10} textAnchor="middle" fontSize="10.5" fill="#64748b">{m.m}</text>
          </g>
        )
      })}
    </svg>
  )
}

function Cumplimiento({ d, periodo }) {
  const [tipOn, tip] = useTip()
  const maxMin = Math.max(1, ...d.tramos.map((t) => t.min))
  const totMin = d.tramos.reduce((a, t) => a + t.min, 0) || 1
  const puertos = d.tramos.filter((t) => t.name.startsWith('Puerto')).reduce((a, t) => a + t.min, 0)
  const pctPuertos = Math.round((puertos / totMin) * 100)
  const TRAMO_COLOR = { 'Carga en origen': '#7c3aed', 'Ruta terrestre': '#16a34a', 'Puerto de salida': '#d97706', 'Navegación': '#2563eb', 'Puerto de llegada': '#d97706', 'Última milla': '#16a34a' }
  return (
    <>
      {tip}
      <div className="grid" style={{ gridTemplateColumns: '1.35fr 1fr', gap: 18 }}>
        <div className="ad-mini">
          <Title sub="Viajes sin desvíos y con desvíos, por mes">Cumplimiento por mes</Title>
          <MonthsChart months={d.months} tipOn={tipOn} />
          <div className="ad-legend" style={{ justifyContent: 'center' }}>
            <span><i style={{ background: '#16a34a' }} />Sin desvíos</span>
            <span><i style={{ background: '#dc2626' }} />Con desvíos</span>
            <span><b style={{ color: 'var(--ink)' }}>%</b> = viajes sin desvíos</span>
          </div>
        </div>
        <div className="col gap12">
          <div className="ad-mini">
            <h3 className="ad-h3">Exposición</h3>
            <div className="ad-under" style={{ margin: '6px 0 6px' }} />
            <div className="row-k"><span>°C·h fuera de rango</span><b>{nf(d.exposicion)}</b></div>
            <div className="row-k"><span>Temperatura cinética media</span><b>{nf(3.4 + (d.q - 1) * 0.6, 1)} °C</b></div>
            <div className="row-k"><span>Valor de carga con desvíos</span><b>{usd(d.valor)}</b></div>
          </div>
          <div className="ad-mini">
            <h3 className="ad-h3">Gestión</h3>
            <div className="ad-under" style={{ margin: '6px 0 6px' }} />
            <div className="row-k"><span>Tiempo medio de acuse</span><b>{nf(d.acuse, 1)} min</b></div>
            <div className="row-k"><span>Tiempo hasta normalizar</span><b>{nf(d.normalizar)} min</b></div>
            <div className="row-k"><span>Escalamientos</span><b>{d.escal}</b></div>
            <div className="row-k"><span>Avisos entregados</span><b>{nf(Math.min(100, d.avisos), 1)} %</b></div>
          </div>
          <div className="ad-mini">
            <h3 className="ad-h3">Datos</h3>
            <div className="ad-under" style={{ margin: '6px 0 6px' }} />
            <div className="row-k"><span>Cobertura de lecturas</span><b>{nf(d.cobertura, 1)} %</b></div>
            <div className="row-k"><span>Desvíos detectados después</span><b>{d.despues} %</b></div>
            <div className="row-k"><span>Sensores sin reportar</span><b>{Math.max(0, Math.round(2 * d.f))}</b></div>
          </div>
        </div>
      </div>

      <div className="ad-mini mt16">
        <Title>Dónde y por qué se pierde el frío</Title>
        <div className="grid" style={{ gridTemplateColumns: '1.45fr 1fr', gap: 28 }}>
          <div>
            <div className="small b mb8">Minutos fuera de rango, por tramo del viaje</div>
            {d.tramos.map((t) => {
              const pct = Math.round((t.min / totMin) * 100)
              return (
                <div className="ad-hbar" key={t.name} {...tipOn(<><b>{t.name}</b><br />{nf(t.min)} min fuera de rango<br />{pct} % del total del período</>)}>
                  <span className="nm">{t.name}</span>
                  <span className="track">
                    <span className="bar" style={{ width: `${(t.min / maxMin) * 78}%`, background: TRAMO_COLOR[t.name] }} />
                    <span className="val">{nf(t.min)} min · {pct} %</span>
                  </span>
                </div>
              )
            })}
            <div className="ad-legend mt8" style={{ paddingLeft: 142 }}>
              <span><i style={{ background: '#7c3aed' }} />Origen</span>
              <span><i style={{ background: '#16a34a' }} />Ruta</span>
              <span><i style={{ background: '#d97706' }} />Puerto</span>
              <span><i style={{ background: '#2563eb' }} />Navegación</span>
            </div>
            <div className="ad-callout mt12">
              <b>La mitad de los minutos fuera de rango pasan en puertos ({pctPuertos} %).</b> Ahí conviene negociar enchufe y tiempos de espera con terminales y navieras.
            </div>
          </div>
          <div>
            <div className="small b mb8">Causa registrada de cada desvío</div>
            {d.causas.map(([n, v, c]) => (
              <div className="ad-cause" key={n} {...tipOn(<><b>{n}</b><br />{v} desvíos · {Math.round((v / Math.max(1, d.causas.reduce((a, x) => a + x[1], 0))) * 100)} % de los desvíos con causa</>)}>
                <span className="row gap8"><span className="dotc" style={{ background: c }} />{n}</span>
                <b>{v}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="ad-foot">Período {periodo}. Los tramos salen de las geocercas de origen, puertos y destino. La causa la carga el operador al cerrar el incidente, o queda «sin informar».</div>
      </div>
    </>
  )
}

// ======================= Siniestralidad =======================
function Siniestralidad({ d }) {
  const [tipOn, tip] = useTip()
  const [dim, setDim] = useState('mercaderia')
  const [metric, setMetric] = useState('desvios')
  const [sel, setSel] = useState(null)
  const s = d.sin
  const rows = AD_RANKING[dim].map(([n, desv, exp]) => ({ n, desv: Math.max(0, Math.round(desv * d.r)), exp: exp * d.r }))
    .sort((a, b) => (metric === 'desvios' ? b.desv - a.desv : b.exp - a.exp))
  const max = Math.max(1, ...rows.map((r) => (metric === 'desvios' ? r.desv : r.exp)))
  const maxRule = Math.max(1, ...s.reglas.map((x) => x[1]))
  const selRow = rows.find((r) => r.n === sel)
  return (
    <>
      {tip}
      <div className="grid g5">
        <AdKpi sm variant="top" c="#dc2626" ink="#b91c1c" v={nf(s.posibles)} k="Posibles siniestros" s={`${Math.round(s.posibles * 0.67)} asistidos · ${s.posibles - Math.round(s.posibles * 0.67)} automáticos`} />
        <AdKpi sm variant="top" c="#0b1220" ink="#0b1220" v={nf(s.abiertos)} k="Siniestros abiertos" s={`de los ${s.posibles} posibles`} />
        <AdKpi sm variant="top" c="#d97706" ink="#b45309" v={usd(s.reclamado)} k="Reclamado" s={`${s.abiertos} siniestros`} />
        <AdKpi sm variant="top" c="#16a34a" ink="#15803d" v={usd(s.recuperado)} k="Recuperado" s={`${s.reclamado ? Math.round((s.recuperado / s.reclamado) * 100) : 0} % de lo reclamado`} />
        <AdKpi sm variant="top" c="#64748b" ink="#0b1220" v={nf(s.dias)} k="Días hasta el cierre" s="Promedio" />
      </div>

      <div className="grid mt16" style={{ gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <div className="ad-mini">
          <h3 className="ad-h3">Posibles siniestros por regla</h3>
          <div className="ad-under" style={{ margin: '6px 0 8px' }} />
          {s.reglas.map(([n, v]) => (
            <div key={n} className="ad-hbar" style={{ gridTemplateColumns: '1fr 120px' }} {...tipOn(<><b>{n}</b><br />{v} posibles siniestros en el período</>)}>
              <span className="small">{n}</span>
              <span className="track">
                <span className="bar" style={{ width: `${(v / maxRule) * 80}%`, background: '#dc2626', height: 12, minWidth: v ? 2 : 0 }} />
                <span className="val b" style={{ color: 'var(--ink)' }}>{v}</span>
              </span>
            </div>
          ))}
        </div>
        <div className="notice green" style={{ alignSelf: 'start', lineHeight: 1.6 }}>
          <div className="b mb8">De dónde salen estos datos</div>
          Los datos del siniestro vienen de SIMON MIPS (casos y recuperos) y los posibles siniestros de SIMON 4.0.
          Se filtran igual que el resto: cliente, mercadería, ruta, servicio asistido o automático.
          <div className="mt8 xs">Los montos se cargan en MIPS al cerrar cada etapa y pasan directo al datawarehouse.</div>
        </div>
      </div>

      <div className="ad-mini mt16">
        <div className="row between wrap gap12">
          <Title>Ranking</Title>
          <div className="row gap8">
            <div className="seg">
              {[['mercaderia', 'Mercadería'], ['ruta', 'Ruta'], ['transportista', 'Transportista']].map(([k, l]) => (
                <button key={k} className={dim === k ? 'on' : ''} onClick={() => { setDim(k); setSel(null) }}>{l}</button>
              ))}
            </div>
            <div className="seg">
              <button className={metric === 'desvios' ? 'on' : ''} onClick={() => setMetric('desvios')}>Desvíos</button>
              <button className={metric === 'exp' ? 'on' : ''} onClick={() => setMetric('exp')}>Exposición °C·h</button>
            </div>
          </div>
        </div>
        <div className="grid" style={{ gridTemplateColumns: '1.5fr 1fr', gap: 24 }}>
          <div>
            {rows.map((r, i) => {
              const v = metric === 'desvios' ? r.desv : r.exp
              return (
                <div key={r.n} className={`ad-rank ${sel === r.n ? 'sel' : ''}`} onClick={() => setSel(sel === r.n ? null : r.n)}
                  {...tipOn(<><b>{r.n}</b><br />{r.desv} desvíos · {nf(r.exp, 1)} °C·h<br />Tocá para ver el detalle</>)}>
                  <span className="pos">{i + 1}</span>
                  <span className="small b" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.n}</span>
                  <span className="track row gap8">
                    <span style={{ height: 14, width: `${(v / max) * 75}%`, minWidth: v ? 2 : 0, background: sel && sel !== r.n ? '#cbd5e1' : metric === 'desvios' ? '#16a34a' : '#7c3aed', borderRadius: '0 4px 4px 0', transition: 'width .35s, background .15s' }} />
                    <span className="xs muted">{metric === 'desvios' ? `${v} desvíos` : `${nf(v, 1)} °C·h`}</span>
                  </span>
                </div>
              )
            })}
          </div>
          <div className="ad-mini" style={{ background: 'var(--surface-2)' }}>
            {selRow ? (
              <>
                <div className="xs muted b" style={{ textTransform: 'uppercase', letterSpacing: '.06em' }}>{dim === 'mercaderia' ? 'Mercadería' : dim === 'ruta' ? 'Ruta' : 'Transportista'}</div>
                <h3 className="ad-h3 mt4">{selRow.n}</h3>
                <div className="row-k mt8"><span>Desvíos</span><b>{selRow.desv}</b></div>
                <div className="row-k"><span>Exposición</span><b>{nf(selRow.exp, 1)} °C·h</b></div>
                <div className="row-k"><span>Exposición por desvío</span><b>{selRow.desv ? nf(selRow.exp / selRow.desv, 1) : '—'} °C·h</b></div>
                <div className="row-k"><span>Posibles siniestros</span><b>{Math.round(selRow.desv / 3)}</b></div>
                <div className="xs muted mt8">Sirve para tarificar por ruta, mercadería y transportista con la aseguradora.</div>
              </>
            ) : (
              <div className="small muted" style={{ padding: '20px 4px', textAlign: 'center' }}>Elegí una fila del ranking para ver su detalle.</div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
