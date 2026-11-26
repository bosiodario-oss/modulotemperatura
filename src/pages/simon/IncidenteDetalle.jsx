import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { BackLink, MenuTag, Modal, Field } from '../../components/ui'
import { INC_1047_STEPS, INC_1047_TIMELINE, INC_1047_NOTIFY, INC_1047_LOG, TEMP_STATES, TEMP_LONG } from '../../data/mock'
import Icon from '../../components/Icons'
import './operacion.css'

const LEVEL_CLS = { critico: 'p-crit', prolongado: 'p-prol', preventivo: 'p-prev', sinreportes: 'p-dashed' }

// Para incidentes sin datos detallados, armamos una guía y un historial genéricos con lo que sabemos.
function genericData(inc, trip) {
  const auto = inc.mode === 'automatica'
  const steps = auto ? [
    { id: 'a1', text: 'Aviso automático al cliente', sub: 'Correo y WhatsApp · entregado y leído', done: true },
    { id: 'a2', text: 'Verificar que el aviso llegó', sub: 'Si no llega, reintenta por otro canal y otro contacto', done: true },
    { id: 'a3', text: 'Contactar al cliente · opcional', sub: 'No es parte del servicio. Si lo usás, queda registrado', done: false },
  ] : inc.level === 'sinreportes' ? [
    { id: 's1', text: 'Llamar al transportista para revisar el sensor', sub: 'Pedir foto del display y de la conexión', done: false },
    { id: 's2', text: 'Avisar al cliente que el sensor no reporta', sub: 'Queda en la calidad de datos del informe', done: true },
    { id: 's3', text: 'Registrar la causa', sub: 'Batería, cobertura o falla del equipo', done: false },
  ] : [
    { id: 'g1', text: 'Avisar al cliente con el gráfico del desvío', sub: 'Correo y WhatsApp a logística y calidad', done: inc.state !== 'Sin atender' },
    { id: 'g2', text: 'Llamar al chofer o a la naviera', sub: 'Confirmar equipo de frío, consigna y puertas', done: false },
    { id: 'g3', text: 'Pedir corrección de consigna o enchufe', sub: 'Si el equipo está bien, buscar la causa', done: false },
    { id: 'g4', text: 'Registrar la causa y el resultado', sub: 'Con eso se puede marcar el incidente como resuelto', done: false },
  ]
  const timeline = [
    { t: inc.opened, st: 'fuera', ring: true, text: 'Se pasó del rango', sub: `Perfil de ${trip?.merch || 'la mercadería'}` },
    ...(inc.level !== 'fuera' ? [{ t: inc.opened, st: inc.level === 'sinreportes' ? 'prolongado' : inc.level, text: inc.type, sub: `Pico ${String(inc.peak).replace('.', ',')}° · ${inc.out} afuera` }] : []),
    { t: inc.opened, st: 'mar', text: 'Avisos enviados', sub: auto ? 'Directo al cliente (temperatura automática)' : 'Cliente, operador y supervisor' },
    ...(inc.owner && inc.owner !== 'Automático' ? [{ t: inc.opened, st: 'normal', text: `Lo tomó ${inc.owner}`, sub: 'Queda en gestión a su nombre' }] : []),
  ]
  const notify = auto ? [
    { who: 'Cliente · jefa de calidad', role: 'CL', ch: 'Correo y WhatsApp', st: 'Entregado y leído', cls: 'p-normal' },
    { who: 'Cliente · logística', role: 'CL', ch: 'Correo rebotado → WhatsApp', st: 'Reintento: entregado', cls: 'p-amber' },
  ] : [
    { who: 'Operador de turno', role: 'OP', ch: 'Centro de Control', st: inc.owner ? 'Tomado' : 'Sin confirmar', cls: inc.owner ? 'p-normal' : 'p-red' },
    { who: 'Cliente · logística', role: 'CL', ch: 'WhatsApp', st: 'Recibido', cls: 'p-normal' },
    { who: 'Supervisor Assistcargo', role: 'SU', ch: 'WhatsApp', st: inc.state === 'Sin atender' ? 'Escala en 2 min' : 'Recibido', cls: inc.state === 'Sin atender' ? 'p-amber' : 'p-normal' },
  ]
  return { steps, timeline, notify, log: [] }
}

export default function IncidenteDetalle() {
  const { id } = useParams()
  return <Detalle key={id} id={id} />
}

function Detalle({ id }) {
  const { incidents, setIncidents, trips, markPossible, toast } = useStore()
  const inc = incidents.find((i) => i.id === id)
  const trip = inc && trips.find((t) => t.id === inc.trip)
  const base = inc?.id === 'INC-1047'
    ? { steps: INC_1047_STEPS, timeline: INC_1047_TIMELINE, notify: INC_1047_NOTIFY, log: INC_1047_LOG }
    : inc ? genericData(inc, trip) : null

  const [steps, setSteps] = useState(() => base?.steps.map((s) => ({ ...s })) || [])
  const [log, setLog] = useState(() => base?.log || [])
  const [type, setType] = useState('Llamado')
  const [text, setText] = useState('')
  const [modal, setModal] = useState(null)
  const [reassignTo, setReassignTo] = useState('Martín Quinteiro')

  if (!inc) return <div className="card pad">No encontramos el incidente {id}. <Link className="link" to="/simon/incidentes">Volver</Link></div>

  const isPossible = inc.posibleSiniestro || trip?.posibleSiniestro
  const allDone = steps.every((s) => s.done)
  const resolved = inc.state === 'Resuelto'
  const auto = inc.mode === 'automatica'
  const gestStage = resolved ? 3 : inc.owner ? 2 : 1
  const levelLabel = inc.level === 'sinreportes' ? 'Sin reportes' : TEMP_LONG[inc.level]

  const patchInc = (p) => setIncidents((is) => is.map((i) => (i.id === inc.id ? { ...i, ...p } : i)))
  const addLog = () => {
    if (!text.trim()) return
    const now = new Date()
    setLog((l) => [...l, { who: 'LG', type, t: `hoy ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`, text: text.trim() }])
    setText('')
    toast('Entrada agregada a la bitácora.')
  }

  return (
    <div>
      <BackLink to={trip ? `/simon/viajes/${trip.id}` : '/simon/incidentes'}>{trip ? `${trip.client} · ${trip.id}` : 'Incidentes'}</BackLink>
      <div className="page-head" style={{ marginBottom: 12 }}>
        <div>
          <div className="row gap8 wrap">
            <h1 className="page-title">{inc.type}</h1>
            <span className="chip p-red" style={{ background: '#fee2e2', color: '#b91c1c' }}>{inc.id}</span>
            {inc.detected === 'Detectado después' && <span className="pill p-violet">Detectado después</span>}
            {trip?.segMode && <span className="chip seg">Seg. {trip.segMode === 'asistida' ? 'asistida' : 'automática'}</span>}
            <span className={`chip ${auto ? 'auto' : 'temp'}`}>Temp. {auto ? 'automática' : 'asistida'}</span>
          </div>
          <div className="page-sub">{inc.client} · {trip ? `${trip.merch} · ${trip.from} → ${trip.to}` : inc.trip} · abierto {inc.opened}</div>
        </div>
        <div style={{ width: 300 }}><MenuTag path="SIMON 4.0 › Operación › Incidentes" kind="CAMBIA" /></div>
      </div>

      <div className="row gap8 wrap mb12">
        <button className="btn ghost-danger" disabled={isPossible} onClick={() => { markPossible(inc.trip); patchInc({ posibleSiniestro: true }) }}>
          <Icon name="alert" size={14} />{isPossible ? 'Marcado como posible siniestro' : 'Marcar posible siniestro'}
        </button>
        <button className="btn" disabled={resolved} onClick={() => setModal('escalar')}>Escalar</button>
        <button className="btn" disabled={resolved} onClick={() => setModal('reasignar')}>Reasignar</button>
        <button className="btn primary" disabled={!allDone || resolved} title={allDone ? '' : 'Completá la guía de pasos para resolver'}
          onClick={() => { patchInc({ state: 'Resuelto', now: 'Cerrado' }); toast(`${inc.id} marcado como resuelto. Queda en el informe del viaje.`) }}>
          <Icon name="check" size={14} />{resolved ? 'Resuelto' : 'Marcar resuelto'}
        </button>
        <div className="grow" />
        {trip && <Link to={`/simon/viajes/${trip.id}`} className="btn sm"><Icon name="truck" size={13} />Ver viaje</Link>}
        {trip?.tempMode && <Link to={`/simon/informes/${trip.id}`} className="btn sm"><Icon name="file" size={13} />Informe del viaje</Link>}
      </div>

      {isPossible && (
        <div className="banner red mb12" style={{ alignItems: 'center' }}>
          <span className="ic" style={{ background: '#fee2e2', color: '#b91c1c' }}><Icon name="alert" size={17} /></span>
          <div className="grow">
            <div className="b" style={{ color: '#b91c1c' }}>SIMON marcó este viaje como posible siniestro</div>
            <div className="small muted mt4">
              Regla: {inc.id === 'INC-1047' ? 'desvío que apareció tarde, al reconectar después del mar' : inc.level === 'critico' ? 'llegó a crítico' : 'desvío prolongado con mucha exposición'}. Se avisó al supervisor y al área de siniestros; ellos lo abren o lo descartan.
            </div>
          </div>
          {inc.siniestro
            ? <Link to={`/mips/siniestros/casos/${inc.siniestro}`} className="btn danger">Siniestro abierto en MIPS: {inc.siniestro} · Ver caso</Link>
            : <Link to="/mips/siniestros/posibles" className="btn ghost-danger">Ver en la bandeja de MIPS</Link>}
        </div>
      )}

      <div className="card mb16">
        <div className="card-body">
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, lineHeight: 1.5 }}>{inc.summary}</p>
          <div className="grid g5 mt16">
            <div className="kpi"><div className="k">Temperatura máxima</div><div className="v" style={{ color: TEMP_STATES[inc.level]?.color === '#0b1220' ? '#0b1220' : '#b91c1c' }}>{String(inc.peak).replace('.', ',')}°</div></div>
            <div className="kpi"><div className="k">Tiempo fuera de rango</div><div className="v">{inc.out}</div></div>
            <div className="kpi"><div className="k">Exposición</div><div className="v">{inc.exposure}</div></div>
            <div className="kpi"><div className="k">Nos enteramos</div><div className="v" style={{ color: inc.detectedAfter ? '#7c3aed' : 'inherit' }}>{inc.detectedAfter || 'En el momento'}</div></div>
            <div className="kpi"><div className="k">Temperatura ahora</div><div className="v txt-green">{inc.now}</div></div>
          </div>
          <div className="mt16">
            <div className="row between xs muted b" style={{ textTransform: 'uppercase', letterSpacing: '.06em' }}>
              <span>Gestión</span><span className="row gap8"><span className={`pill ${LEVEL_CLS[inc.level]}`}>{levelLabel}</span></span>
            </div>
            <div className="gest-bar">{[1, 2, 3].map((k) => <div key={k} className={k <= gestStage ? 'on' : ''} />)}</div>
            <div className="grid g3 xs muted mt4" style={{ gap: 4 }}>
              <span>Pendiente de atención</span>
              <span style={{ textAlign: 'center' }}>{inc.owner ? `En gestión · ${inc.owner}` : 'Sin responsable'}</span>
              <span style={{ textAlign: 'right' }}>{resolved ? 'Resuelto' : 'Resuelto'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.6fr) minmax(300px, 1fr)', alignItems: 'start' }}>
        <div className="col gap16">
          <div className="card">
            <div className="card-head">
              <div>
                <div className="card-title">Qué hacer ahora</div>
                <div className="xs muted mt4">
                  {auto ? 'Temperatura automática: nadie de Assistcargo opera este desvío. El aviso llega directo al cliente.' : 'Solo con temperatura asistida. Con temperatura automática, el incidente se cierra solo al normalizarse y los avisos van directo al cliente.'}
                </div>
              </div>
              <span className="small b muted nowrap">{steps.filter((s) => s.done).length} de {steps.length} hechos</span>
            </div>
            <div className="card-body" style={{ paddingTop: 4, paddingBottom: 4 }}>
              {steps.map((s) => (
                <label key={s.id} className={'step' + (s.done ? ' done' : '')}>
                  <input type="checkbox" checked={s.done} disabled={resolved} onChange={() => setSteps((ss) => ss.map((x) => (x.id === s.id ? { ...x, done: !x.done, sub: !x.done && !x.sub.startsWith('Hecho') ? 'Hecho recién · L. Gómez' : x.sub } : x)))} />
                  <div>
                    <div className="tx">{s.text}</div>
                    <div className="xs muted mt4">{s.sub}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div className="card-title">Qué pasó, paso a paso</div>
              <span className="xs muted row gap4"><Icon name="lock" size={12} />Historial que no se edita</span>
            </div>
            <div className="card-body timeline">
              {base.timeline.map((e, k) => {
                const c = TEMP_STATES[e.st]?.color || '#94a3b8'
                return (
                  <div key={k} className="tl-item">
                    <span className="t">{e.t}</span>
                    <span className={'dt' + (e.ring ? ' ring' : '')} style={{ background: c, borderColor: e.ring ? c : undefined }} />
                    <div>
                      <div className="b">{e.text}</div>
                      <div className="xs muted">{e.sub}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="col gap16">
          <div className="card">
            <div className="card-head"><div className="card-title">A quién se avisó</div><Link to="/simon/avisos" className="xs link">Reglas de avisos</Link></div>
            <div className="card-body" style={{ paddingTop: 6, paddingBottom: 6 }}>
              {base.notify.map((n, k) => (
                <div key={k} className="row gap8" style={{ padding: '8px 0', borderBottom: k < base.notify.length - 1 ? '1px solid var(--line-2)' : 0 }}>
                  <span className="avatar" style={{ width: 26, height: 26, fontSize: 9.5 }}>{n.role}</span>
                  <div className="grow">
                    <div className="small b">{n.who}</div>
                    <div className="xs muted">{n.ch}</div>
                  </div>
                  <span className={`pill ${n.cls}`}>{n.st}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head"><div className="card-title">Bitácora</div><span className="xs muted">{log.length} entradas</span></div>
            <div className="card-body" style={{ paddingTop: 4 }}>
              {!log.length && <div className="xs muted" style={{ padding: '10px 0' }}>Sin entradas todavía.</div>}
              {log.map((l, k) => (
                <div key={k} className="log-item">
                  <span className="avatar green">{l.who}</span>
                  <div className="grow">
                    <div className="row gap8"><span className="small b">{l.type}</span><span className="xs muted">{l.t}</span></div>
                    <div className="small mt4" style={{ color: 'var(--ink-2)' }}>{l.text}</div>
                  </div>
                </div>
              ))}
              {!resolved && (
                <div className="mt12">
                  <textarea className="textarea" rows={2} placeholder="Contá qué hablaste y qué se acordó…" value={text} onChange={(e) => setText(e.target.value)} />
                  <div className="row between mt8">
                    <div className="seg">
                      {['Llamado', 'Correo', 'WhatsApp', 'Nota'].map((t) => <button key={t} className={type === t ? 'on' : ''} onClick={() => setType(t)}>{t}</button>)}
                    </div>
                    <button className="btn primary sm" disabled={!text.trim()} onClick={addLog}>Registrar</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {modal === 'escalar' && (
        <Modal title="Escalar incidente" sub={`${inc.id} · ${inc.client}`} onClose={() => setModal(null)}
          footer={<><button className="btn" onClick={() => setModal(null)}>Cancelar</button><button className="btn dark" onClick={() => { setModal(null); toast('Escalado al supervisor de guardia por WhatsApp.', 'warn') }}>Escalar</button></>}>
          <div className="col gap12">
            <Field label="A quién"><select className="select"><option>Supervisor de guardia · WhatsApp</option><option>Gerente técnico · llamado</option><option>Contacto de escalamiento del cliente</option></select></Field>
            <Field label="Motivo"><textarea className="textarea" rows={3} placeholder="Por qué lo escalás" /></Field>
          </div>
        </Modal>
      )}
      {modal === 'reasignar' && (
        <Modal title="Reasignar incidente" sub={`Hoy: ${inc.owner || 'sin responsable'}`} onClose={() => setModal(null)}
          footer={<><button className="btn" onClick={() => setModal(null)}>Cancelar</button><button className="btn primary" onClick={() => { patchInc({ owner: reassignTo.split(' ').map((p, k) => (k === 0 ? p[0] + '.' : p)).join(' '), state: 'En gestión' }); setModal(null); toast(`Reasignado a ${reassignTo}.`) }}>Reasignar</button></>}>
          <Field label="Operador">
            <select className="select" value={reassignTo} onChange={(e) => setReassignTo(e.target.value)}>
              <option>Martín Quinteiro</option><option>Laura Gómez</option><option>Sofía Herrera</option><option>Pablo Ibáñez</option>
            </select>
          </Field>
        </Modal>
      )}
    </div>
  )
}
