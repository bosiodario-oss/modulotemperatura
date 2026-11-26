import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { PageHead, Modal, Field } from '../../components/ui'
import Icon from '../../components/Icons'
import { CLIENTS } from '../../data/mock'
import './config.css'

const f = (v) => String(v).replace('.', ',')
const round5 = (v) => Math.round(v * 2) / 2

function ScaleBar({ p }) {
  const span = p.riesgoCalor - p.riesgoFrio || 1
  const lo = p.riesgoFrio - span * 0.18, hi = p.riesgoCalor + span * 0.18
  const pct = (v) => ((v - lo) / (hi - lo)) * 100
  const segs = [
    [lo, p.riesgoFrio, 'var(--navy)'], [p.riesgoFrio, p.min, '#fcd34d'], [p.min, p.max, '#86efac'],
    [p.max, p.riesgoCalor, '#fcd34d'], [p.riesgoCalor, hi, 'var(--navy)'],
  ]
  return (
    <div>
      <div className="scale-wrap">
        <div className="scale">
          {segs.map(([a, b, c], i) => <div key={i} style={{ width: `${Math.max(0, pct(b) - pct(a))}%`, background: c }} />)}
        </div>
        {[p.riesgoFrio, p.min, p.max, p.riesgoCalor].map((v, i) => (
          <span key={i} className="scale-lbl" style={{ left: `${pct(v)}%` }}>{f(v)}°</span>
        ))}
      </div>
      <div className="legend">
        <span><i style={{ background: '#86efac' }} />Bien</span>
        <span><i style={{ background: '#fcd34d' }} />Afuera: cuenta el tiempo (amarillo y después rojo)</span>
        <span><i style={{ background: 'var(--navy)' }} />Riesgo: alarma negra al instante</span>
      </div>
    </div>
  )
}

function TempLine({ t1, t2, value, onChange }) {
  return (
    <div className="tline">
      <div><div className="t1">{t1}</div><div className="t2">{t2}</div></div>
      <input className="input num" type="number" step="0.5" value={value} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />
      <span className="unit">°C</span>
    </div>
  )
}

function When({ color, pre, value, post, onChange }) {
  return (
    <div className="awhen">
      <span className="dotc" style={{ background: color }} />
      <span style={{ minWidth: 118 }}>{pre}</span>
      <input className="input num" style={{ width: 58, height: 30 }} type="number" min="0" value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <span className="muted">{post}</span>
    </div>
  )
}

// Cómo se comporta una lectura con este perfil
function simulate(p, r) {
  if (r === '' || isNaN(r)) return null
  if (r <= p.riesgoFrio || r >= p.riesgoCalor) {
    return { tone: 'critico', steps: [
      { c: 'var(--navy)', h: 'Al instante', s: `Pasó el límite de riesgo (${f(r >= p.riesgoCalor ? p.riesgoCalor : p.riesgoFrio)}°): negro, control urgente` },
      { c: '#cbd5e1', h: 'No espera', s: 'No pasa por amarillo ni rojo', off: true },
      { c: '#cbd5e1', h: 'Posible siniestro', s: 'Regla «Llegó a crítico»: avisa al supervisor y al área de siniestros' },
      { c: 'var(--navy)', h: 'Aviso inmediato', s: 'Según la matriz de avisos, por los dos canales' },
    ] }
  }
  if (r >= p.min && r <= p.max) {
    return { tone: 'normal', steps: [
      { c: '#16b364', h: 'Normal', s: 'Dentro del rango aceptado. La carga está bien.' },
      { c: '#cbd5e1', h: 'Sin tiempo corriendo', s: 'No hay aviso', off: true },
      { c: '#cbd5e1', h: '—', s: '', off: true },
      { c: '#cbd5e1', h: '—', s: '', off: true },
    ] }
  }
  const up = r > p.max
  return { tone: 'fuera', steps: [
    { c: '#f59e0b', h: 'Al instante', s: 'Se ve «fuera de rango», sin aviso' },
    { c: '#eab308', h: `A los ${up ? p.prevMax : p.prevMin} min`, s: 'Amarillo: aviso preventivo' },
    { c: '#ef4444', h: `A los ${up ? p.defMax : p.defMin} min`, s: 'Rojo: desvío prolongado' },
    { c: 'var(--navy)', h: `Si llega a ${f(up ? p.riesgoCalor : p.riesgoFrio)}°`, s: 'Negro al instante, sin esperar' },
  ] }
}

export default function Perfiles() {
  const { profiles, updateProfile, addProfile, rules, toast } = useStore()
  const [sel, setSel] = useState(profiles[0].id)
  const base = profiles.find((p) => p.id === sel) || profiles[0]
  const [d, setD] = useState(base)
  const [reading, setReading] = useState(-32.5)
  const [ctrl, setCtrl] = useState(true)
  const [modal, setModal] = useState(false)
  const [ruleClient, setRuleClient] = useState('c3')

  useEffect(() => {
    setD(base)
    setReading(round5(base.max + (base.riesgoCalor - base.max) / 2))
    setCtrl(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel])

  const set = (k) => (v) => setD((x) => ({ ...x, [k]: v }))
  const valid = [d.riesgoFrio, d.min, d.max, d.riesgoCalor].every((v) => v !== '' && !isNaN(v)) && d.riesgoFrio < d.min && d.min < d.max && d.max < d.riesgoCalor
  const dirty = JSON.stringify(d) !== JSON.stringify(base)
  const sim = valid ? simulate(d, reading) : null

  const save = () => {
    updateProfile(d.id, d)
    toast(`Perfil «${d.name}» guardado. Lo toman los viajes nuevos; los que están en curso no cambian.`)
  }

  const clientRules = rules.filter((r) => r.client === ruleClient)
  const clientName = CLIENTS.find((c) => c.id === ruleClient)?.name

  return (
    <div>
      <PageHead crumb={['Configuración', 'Perfiles térmicos']} title="Perfiles térmicos"
        sub="Un perfil se carga una vez y lo usan todas las mercaderías que lo necesiten. Probá cambiar los valores."
        right={<button className="btn dark" onClick={() => setModal(true)}><Icon name="plus" size={14} />Nuevo perfil</button>} />

      <div className="grid" style={{ gridTemplateColumns: '240px minmax(0,1fr)', alignItems: 'start' }}>
        <div className="plist">
          {profiles.map((p) => {
            const lo = -60, hi = 15
            const l = ((p.min - lo) / (hi - lo)) * 100, w = ((p.max - p.min) / (hi - lo)) * 100
            return (
              <button key={p.id} className={'pitem' + (p.id === sel ? ' on' : '')} onClick={() => setSel(p.id)}>
                <div className="row between"><span className="nm">{p.name}</span><span className="xs muted nowrap">{p.reglas} reglas</span></div>
                <div className="xs muted mt4">{f(p.min)}° a {f(p.max)}°</div>
                <div className="mini"><span style={{ left: `${l}%`, width: `${Math.max(3, w)}%` }} /></div>
              </button>
            )
          })}
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title" style={{ fontSize: 17 }}>{d.name}</div>
              <div className="xs muted mt4">Lo usan {d.reglas} reglas de {d.clientes} clientes</div>
            </div>
            <label className="check b small"><input type="checkbox" checked={ctrl} onChange={(e) => setCtrl(e.target.checked)} />Controlar temperatura</label>
          </div>

          <div className="card-body" style={{ opacity: ctrl ? 1 : .45, pointerEvents: ctrl ? 'auto' : 'none' }}>
            {valid ? <ScaleBar p={d} /> : <div className="notice red">Los valores tienen que ir en orden: riesgo por frío &lt; mínimo &lt; máximo &lt; riesgo por calor.</div>}

            <div className="grid g2 mt16">
              <div className="card soft pad">
                <div className="section-title" style={{ fontSize: 13.5 }}>Temperaturas</div>
                <TempLine t1="Riesgo por frío" t2="En este valor o menos: negro al instante" value={d.riesgoFrio} onChange={set('riesgoFrio')} />
                <TempLine t1="Mínimo aceptado" t2="Por debajo empieza a contar el tiempo" value={d.min} onChange={set('min')} />
                <TempLine t1="Máximo aceptado" t2="Por encima empieza a contar el tiempo" value={d.max} onChange={set('max')} />
                <TempLine t1="Riesgo por calor" t2="En este valor o más: negro al instante" value={d.riesgoCalor} onChange={set('riesgoCalor')} />
              </div>
              <div className="card soft pad">
                <div className="section-title" style={{ fontSize: 13.5 }}>Cuándo avisar</div>
                <When color="#eab308" pre="Amarillo después de" value={d.prevMax} post="min por encima del máximo" onChange={set('prevMax')} />
                <When color="#ef4444" pre="Rojo después de" value={d.defMax} post="min por encima del máximo" onChange={set('defMax')} />
                <When color="#eab308" pre="Amarillo después de" value={d.prevMin} post="min por debajo del mínimo" onChange={set('prevMin')} />
                <When color="#ef4444" pre="Rojo después de" value={d.defMin} post="min por debajo del mínimo" onChange={set('defMin')} />
                <div className="divider" />
                <div className="awhen">
                  <span style={{ minWidth: 136 }}>Para darlo por normalizado, volver</span>
                  <input className="input num" style={{ width: 58, height: 30 }} type="number" step="0.1" value={d.margen} onChange={(e) => set('margen')(Number(e.target.value))} />
                  <span className="muted">°C adentro del rango</span>
                </div>
                <div className="awhen">
                  <span style={{ minWidth: 136 }}>y quedarse estable</span>
                  <input className="input num" style={{ width: 58, height: 30 }} type="number" value={d.estable} onChange={(e) => set('estable')(Number(e.target.value))} />
                  <span className="muted">min</span>
                </div>
                <div className="xs muted mt4">Estándar del sistema: 15 min y 0,5 °C. {d.estable === 15 && d.margen === 0.5 ? 'Este perfil no los cambia.' : 'Este perfil los cambia.'}</div>
              </div>
            </div>

            <div className="sim mt16">
              <div className="row between wrap">
                <div className="row b">
                  Así se va a comportar con una lectura de
                  <input className="input num" style={{ width: 76, height: 30 }} type="number" step="0.5" value={reading} onChange={(e) => setReading(e.target.value === '' ? '' : Number(e.target.value))} />
                  °C
                </div>
                {sim && <span className={`pill ${sim.tone === 'critico' ? 'p-crit' : sim.tone === 'normal' ? 'p-normal' : 'p-fuera'}`}><span className="d" />{sim.tone === 'critico' ? 'Crítico' : sim.tone === 'normal' ? 'Normal' : 'Fuera de rango'}</span>}
              </div>
              {sim && (
                <div className="sim-steps">
                  {sim.steps.map((s, i) => (
                    <div key={i} className={'sim-step' + (s.off ? ' off' : '')}>
                      <div className="h"><span className="dotc" style={{ background: s.c }} />{s.h}</div>
                      <div className="s">{s.s}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="claimbox mt16">
              <div className="b" style={{ color: '#b91c1c' }}>Posible siniestro: cuándo avisar al supervisor y al área de siniestros</div>
              <div className="grid g2 mt8" style={{ gap: 8 }}>
                <div><span>Llegó a crítico</span><b>siempre</b></div>
                <div>
                  <span>Exposición máxima</span>
                  <span className="row gap4"><input className="input num" style={{ width: 58, height: 28 }} type="number" value={d.expMax} onChange={(e) => set('expMax')(Number(e.target.value))} /><span className="muted">°C·h</span></span>
                </div>
                <div><span>Desvío que apareció tarde</span><b>sí</b></div>
                <div><span>Apertura con desvío</span><b>sí</b></div>
              </div>
              <div className="xs mt8" style={{ color: '#b91c1c' }}>Vale igual para temperatura asistida y automática. Los valores se acuerdan con liquidadores y aseguradoras.</div>
            </div>

            <div className="row gap12 mt16 wrap">
              <button className="btn primary" disabled={!valid || !dirty} onClick={save}><Icon name="check" size={14} />Guardar perfil</button>
              {dirty && <button className="btn" onClick={() => setD(base)}>Descartar cambios</button>}
              <span className="xs muted">Los viajes en curso no cambian. Para eso está el «cambio excepcional en viaje», con motivo.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card mt16">
        <div className="card-head">
          <div>
            <div className="xs muted">Clientes › {clientName} › Mercaderías</div>
            <div className="card-title" style={{ fontSize: 16 }}>Mismo {ruleClient === 'c3' ? 'salmón' : 'producto'}, distinto destino, distinto perfil</div>
          </div>
          <div className="row gap8">
            <select className="select" style={{ width: 200 }} value={ruleClient} onChange={(e) => setRuleClient(e.target.value)}>
              {CLIENTS.filter((c) => rules.some((r) => r.client === c.id)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <Link to="/simon/clientes/mercaderias" className="btn"><Icon name="plus" size={14} />Agregar regla</Link>
          </div>
        </div>
        <div className="card-body">
          <div className="grid g4">
            {clientRules.map((r) => {
              const p = profiles.find((x) => x.id === r.profile)
              return (
                <div key={r.id} className={'rulecard' + (r.changed ? ' hl' : r.dest !== 'Cualquiera' && r.dest !== 'Cualquier otro' && p ? ' blue' : '')}>
                  <div className="row between"><b>{r.merch}</b><span className="xs muted">desde {r.src}</span></div>
                  <div className="small mt4">Destino: <b>{r.dest}</b></div>
                  <div className="mt8">{p ? <span className="chip cov">{p.name}</span> : <span className="chip auto">Sin control de temperatura</span>}</div>
                  <div className={`xs mt8 ${r.changed ? 'txt-amber b' : 'muted'}`}>{r.note}</div>
                  {p && <div className="xs muted mt4">Luz: {r.luz ? 'sí' : 'no'} · Humedad: {r.hum ? 'sí' : 'no'}</div>}
                </div>
              )
            })}
          </div>
          <div className="xs muted mt12">Si un viaje no encuentra regla para su mercadería y destino, SIMON propone el perfil general y pide aprobación antes de arrancar el control. La aprobación queda en el informe.</div>
        </div>
      </div>

      {modal && <NewProfile profiles={profiles} onClose={() => setModal(false)} onCreate={(p) => { addProfile(p); setSel(p.id); setModal(false); toast(`Perfil «${p.name}» creado.`) }} />}
    </div>
  )
}

function NewProfile({ profiles, onClose, onCreate }) {
  const [name, setName] = useState('')
  const [from, setFrom] = useState(profiles[0].id)
  const src = useMemo(() => profiles.find((p) => p.id === from), [from, profiles])
  const [vals, setVals] = useState({ riesgoFrio: src.riesgoFrio, min: src.min, max: src.max, riesgoCalor: src.riesgoCalor })
  useEffect(() => setVals({ riesgoFrio: src.riesgoFrio, min: src.min, max: src.max, riesgoCalor: src.riesgoCalor }), [src])
  const ok = name.trim() && vals.riesgoFrio < vals.min && vals.min < vals.max && vals.max < vals.riesgoCalor
  return (
    <Modal title="Nuevo perfil térmico" sub="Partí de uno existente y ajustá lo que cambie." onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancelar</button><button className="btn primary" disabled={!ok} onClick={() => onCreate({ ...src, ...vals, id: 'p' + Date.now(), name: name.trim(), reglas: 0, clientes: 0 })}>Crear perfil</button></>}>
      <div className="col gap12">
        <Field label="Nombre"><input className="input" autoFocus placeholder="Ej.: Langostinos congelados" value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Copiar tiempos y umbrales de"><select className="select" value={from} onChange={(e) => setFrom(e.target.value)}>{profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <div className="grid g4" style={{ gap: 8 }}>
          {[['riesgoFrio', 'Riesgo frío'], ['min', 'Mínimo'], ['max', 'Máximo'], ['riesgoCalor', 'Riesgo calor']].map(([k, l]) => (
            <Field key={k} label={l + ' °C'}><input className="input" type="number" step="0.5" value={vals[k]} onChange={(e) => setVals((v) => ({ ...v, [k]: Number(e.target.value) }))} /></Field>
          ))}
        </div>
        {!ok && name && <div className="notice red">Revisá el orden: riesgo por frío &lt; mínimo &lt; máximo &lt; riesgo por calor.</div>}
      </div>
    </Modal>
  )
}
