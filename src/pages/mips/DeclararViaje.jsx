import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { CLIENTS } from '../../data/mock'
import { PageHead, Field } from '../../components/ui'
import Icon from '../../components/Icons'

const DOORS = [
  { k: 'mips', label: 'Coordinador · MIPS', to: '/mips/declarar', crumb: ['SIMON MIPS', 'Operaciones', 'Vista general', 'Declarar Nuevo Viaje'] },
  { k: 'extranet', label: 'Cliente · extranet', to: '/extranet/declarar', crumb: ['Extranet', 'Mis viajes', 'Declarar viaje'] },
  { k: 'simon', label: 'SIMON 4.0 solo', to: '/simon/viajes/nuevo', crumb: ['SIMON 4.0', 'Operación', 'Viajes', 'Nuevo viaje'] },
]
const DESTS = [
  ['Lima, Perú', 'Perú'], ['Shanghái, China', 'China'], ['Maasdijk, Países Bajos', 'Países Bajos'], ['Rotterdam, Países Bajos', 'Países Bajos'],
  ['Miami, Estados Unidos', 'Estados Unidos'], ['Montevideo, Uruguay', 'Uruguay'], ['Córdoba, Argentina', 'Argentina'], ['Mendoza, Argentina', 'Argentina'], ['Santiago, Chile', 'Chile'],
]
const ORIGINS = ['Puerto Montt, Chile', 'Chía, Colombia', 'Bogotá, Colombia', 'Buenos Aires, Argentina', 'Rafaela, Argentina', 'Concordia, Argentina', 'Pilar, Argentina', 'San Jorge, Argentina']
const CARRIERS = ['Inlog', 'TransAndes', 'Transportes del Plata', 'Transportes Litoral', 'Frío Express', 'Pharma Log']
const PROMPT_DONE = { mips: '/mips/vista-general', extranet: '/extranet/cargas', simon: '/simon/viajes' }

export default function DeclararViaje({ door = 'mips' }) {
  const nav = useNavigate()
  const { catalog, rules, profiles, sensors, declareTrip } = useStore()
  const isClient = door === 'extranet'
  const d = DOORS.find((x) => x.k === door)

  const [f, setF] = useState({
    clientId: isClient ? 'c5' : 'c3', op: 'Exportación', merch: isClient ? 'Rosas' : 'Salmón fresco',
    from: isClient ? 'Chía, Colombia' : 'Puerto Montt, Chile', to: isClient ? 'Maasdijk, Países Bajos' : 'Lima, Perú',
    start: '2026-11-28T08:00', unit: isClient ? 'MSKU 418220-7' : 'GXK047', carrier: isClient ? 'TransAndes' : 'Inlog', driver: 'J. Pérez · 3535623757',
    sensorId: isClient ? '' : 'ST-2211003', sea: true, vessel: isClient ? 'MV Atlántico Sur' : 'MV Pacífico Sur', portFrom: isClient ? 'Santa Marta' : 'San Antonio', portTo: isClient ? 'Vlissingen' : 'Callao',
  })
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const client = CLIENTS.find((c) => c.id === f.clientId)
  const merch = catalog.find((m) => m.name === f.merch)
  const destCountry = DESTS.find((x) => x[0] === f.to)?.[1] || ''
  const cold = !!merch?.frio
  const service = client?.service || {}
  const tempMode = cold ? (service.temp || 'automatica') : null

  // Regla más específica: cliente + mercadería + destino → cliente + mercadería + "cualquiera" → catálogo
  const resolved = useMemo(() => {
    if (!cold) return null
    const own = rules.filter((r) => r.client === f.clientId && r.merch === f.merch)
    const exact = own.find((r) => r.dest === destCountry)
    const generic = own.find((r) => /cualquier/i.test(r.dest))
    if (exact) return { profile: exact.profile, how: `Regla: ${client.name} › ${f.merch} › destino ${destCountry}`, note: exact.note, rule: exact }
    if (generic) return { profile: generic.profile, how: `Regla: ${client.name} › ${f.merch} › destino cualquiera`, note: generic.note, rule: generic }
    return merch.profile ? { profile: merch.profile, how: 'Perfil general del catálogo (sin regla del cliente)', note: 'Pide aprobación antes de arrancar el control', general: true } : null
  }, [cold, rules, f.clientId, f.merch, destCountry, client, merch])
  const profile = resolved && profiles.find((p) => p.id === resolved.profile)

  const available = sensors.filter((s) => s.status === 'disponible' || s.id === f.sensorId)
  const sensor = sensors.find((s) => s.id === f.sensorId)
  const seaOk = !f.sea || (f.vessel && f.portFrom && f.portTo)
  const checks = cold ? [
    ['Perfil térmico asignado', !!profile],
    ['Sensor asignado', !!sensor],
    ['Sensor reportando', !!sensor],
    ['Tramo marítimo cargado', seaOk, !f.sea],
  ] : []
  const ready = checks.every((c) => c[1])

  const save = () => {
    const [toCity] = f.to.split(',')
    const [fromCity] = f.from.split(',')
    const id = declareTrip({
      client: client.name, clientId: client.id, merch: f.merch, from: fromCity, to: toCity, destCountry,
      segMode: service.seg || null, tempMode, unit: f.unit, profile: profile?.id, sensorId: cold ? f.sensorId || null : null,
      carrier: f.carrier, valor: 50000, vessel: f.sea ? f.vessel : undefined, port: f.sea ? f.portFrom : undefined, declaredBy: d.label,
      notReady: cold && !ready,
    })
    nav(PROMPT_DONE[door], { state: { highlight: id } })
  }

  return (
    <div>
      <PageHead crumb={d.crumb} title={isClient ? 'Declarar viaje' : 'Declarar nuevo viaje'}
        right={
          <div className="row gap8">
            <span className="small muted">Quién declara</span>
            <div className="seg">
              {DOORS.map((x) => <button key={x.k} className={x.k === door ? 'on' : ''} onClick={() => nav(x.to)}>{x.label}</button>)}
            </div>
          </div>
        } />

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 320px', alignItems: 'start' }}>
        <div className="col gap16">
          <div className="card">
            <div className="card-head"><span className="card-title">1 · Datos del viaje</span><span className="xs muted">Los mismos campos de hoy</span></div>
            <div className="card-body grid g3">
              <Field label="Cliente">
                <select className="select" value={f.clientId} onChange={set('clientId')} disabled={isClient}>
                  {CLIENTS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Tipo de operación">
                <select className="select" value={f.op} onChange={set('op')}>{['Exportación', 'Importación', 'Nacional', 'Tránsito'].map((o) => <option key={o}>{o}</option>)}</select>
              </Field>
              <Field label="Mercadería">
                <select className="select" value={f.merch} onChange={set('merch')}>
                  {catalog.map((m) => <option key={m.id} value={m.name}>{m.name}{m.frio ? '' : ' · sin frío'}</option>)}
                </select>
              </Field>
              <Field label="Origen">
                <select className="select" value={f.from} onChange={set('from')}>{ORIGINS.map((o) => <option key={o}>{o}</option>)}</select>
              </Field>
              <Field label="Destino">
                <select className="select" value={f.to} onChange={set('to')}>{DESTS.map(([o]) => <option key={o}>{o}</option>)}</select>
              </Field>
              <Field label="Inicio del viaje"><input className="input" type="datetime-local" value={f.start} onChange={set('start')} /></Field>
              <Field label="Unidad"><input className="input" value={f.unit} onChange={set('unit')} /></Field>
              <Field label="Transportista">
                <select className="select" value={f.carrier} onChange={set('carrier')}>{CARRIERS.map((o) => <option key={o}>{o}</option>)}</select>
              </Field>
              <Field label="Chofer"><input className="input" value={f.driver} onChange={set('driver')} /></Field>
            </div>
          </div>

          {cold ? (
            <div className="card" style={{ borderColor: 'var(--brand)', boxShadow: '0 0 0 3px rgba(22,163,74,.08)' }}>
              <div className="card-head">
                <span className="row gap8"><span className="card-title">2 · Control de temperatura</span><span className="chip new">NUEVO</span></span>
                <span className="xs muted">Aparece solo si la mercadería lleva frío</span>
              </div>
              <div className="card-body col gap16">
                <div className="grid g2">
                  <div className="card soft pad">
                    <div className="lbl" style={{ textTransform: 'uppercase', letterSpacing: '.06em' }}>Servicio contratado</div>
                    <div className="row gap4 wrap mt8">
                      <span className={`chip ${service.seg ? 'cov' : 'cov-temp'}`}>{service.seg ? 'Seguridad + temperatura' : 'Solo temperatura'}</span>
                      {service.seg && <span className="chip seg">Seg. asistida</span>}
                      <span className={`chip ${tempMode === 'asistida' ? 'temp' : 'auto'}`}>Temp. {tempMode === 'asistida' ? 'asistida' : 'automática'}</span>
                    </div>
                    <div className="xs muted mt8 row gap4"><Icon name="lock" size={12} />Sale del contrato del cliente. Solo Assistcargo lo cambia.</div>
                  </div>
                  <div className="card soft pad">
                    <div className="lbl" style={{ textTransform: 'uppercase', letterSpacing: '.06em' }}>Perfil térmico</div>
                    {profile ? (
                      <>
                        <div className="b mt8" style={{ fontSize: 15 }}>{profile.name} · {profile.min}° a {profile.max}°</div>
                        <div className="xs muted mt4">{resolved.how}. {resolved.note}.</div>
                        <div className="xs b mt8" style={{ color: resolved.general ? '#92400e' : 'var(--brand-700)' }}>
                          {resolved.general ? 'No hay regla para esta mercadería y destino: SIMON propone el perfil general y pide aprobación.' : 'Se resuelve solo con la mercadería y el destino. Nadie lo elige a mano.'}
                        </div>
                        {isClient && <div className="xs muted mt4 row gap4"><Icon name="eye" size={12} />Lo ves y no lo podés cambiar.</div>}
                      </>
                    ) : <div className="small mt8 txt-red b">Sin perfil para esta mercadería</div>}
                  </div>
                </div>

                <div>
                  <div className="lbl mb8" style={{ textTransform: 'uppercase', letterSpacing: '.06em' }}>Sensor</div>
                  <div className="row gap8">
                    <select className={`select ${sensor ? 'ok' : ''}`} style={{ maxWidth: 380 }} value={f.sensorId} onChange={set('sensorId')}>
                      <option value="">Sin sensor (el viaje espera)</option>
                      {available.map((s) => <option key={s.id} value={s.id}>{s.brand} {s.model} · {s.id}</option>)}
                    </select>
                    {sensor && <button className="btn" onClick={() => setF((s) => ({ ...s, sensorId: '' }))}>Quitar</button>}
                    {sensor && <span className="small muted">Reportando hace 2 min · batería {sensor.battery} %</span>}
                  </div>
                  <div className="xs muted mt8">De cualquier marca integrada: Tive, Sensitech u otras. Lo puede cargar quien declara: el cliente, el coordinador u Operaciones de Assistcargo. Si se carga después, el viaje espera.</div>
                </div>

                <div>
                  <label className="check lbl mb8" style={{ textTransform: 'uppercase', letterSpacing: '.06em' }}>
                    <input type="checkbox" checked={f.sea} onChange={set('sea')} />Tramo marítimo
                  </label>
                  {f.sea && (
                    <div className="grid g3">
                      <Field label="Buque"><input className="input" value={f.vessel} onChange={set('vessel')} placeholder="MV ..." /></Field>
                      <Field label="Puerto de salida"><input className="input" value={f.portFrom} onChange={set('portFrom')} /></Field>
                      <Field label="Puerto de llegada"><input className="input" value={f.portTo} onChange={set('portTo')} /></Field>
                    </div>
                  )}
                  <div className="xs muted mt8">Con el tramo cargado, SIMON sabe que en el mar no hay señal y no da falsas alarmas.</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card pad row gap12">
              <span className="avatar"><Icon name="thermo" size={15} /></span>
              <div><div className="b">Sin control de temperatura</div><div className="small muted">{f.merch} no lleva frío. El viaje sigue como hoy, solo con seguridad.</div></div>
            </div>
          )}
        </div>

        <div className="col gap16" style={{ position: 'sticky', top: 70 }}>
          <div className="card pad" style={{ background: !cold || ready ? 'var(--brand-50)' : '#fffbeb', borderColor: !cold || ready ? 'var(--brand-200)' : '#fde68a' }}>
            <div className="b" style={{ fontSize: 17, color: !cold || ready ? 'var(--brand-700)' : '#92400e' }}>{!cold || ready ? 'Listo para salir' : 'No listo'}</div>
            <div className="xs muted mt4">{cold ? 'Tiene que tener todo lo que necesita el control de temperatura.' : 'Viaje sin frío: no necesita perfil ni sensor.'}</div>
            <div className="col gap8 mt12">
              {checks.map(([l, ok, na]) => (
                <div key={l} className="row gap8 small">
                  <span style={{ width: 18, height: 18, borderRadius: '50%', display: 'grid', placeItems: 'center', background: ok ? 'var(--brand)' : '#fff', border: ok ? 0 : '1.5px solid #f59e0b', color: '#fff' }}>
                    {ok && <Icon name="check" size={11} stroke={3} />}
                  </span>
                  <span className={ok ? '' : 'txt-amber b'}>{l}{na ? ' · no aplica' : ''}</span>
                </div>
              ))}
            </div>
            <button className="btn primary block lg mt16" onClick={save}>{cold && !ready ? 'Guardar como No listo' : 'Guardar viaje'}</button>
            {cold && !ready && <div className="xs mt8" style={{ color: '#92400e' }}>Sin sensor el viaje queda No listo hasta que alguien lo cargue.</div>}
          </div>

          <div className="card pad">
            <div className="b small mb8">Funciona igual en las tres puertas</div>
            {[
              ['extranet', 'Cliente en la extranet de MIPS', 'Ve el perfil y no lo cambia. Puede cargar su sensor.'],
              ['mips', 'Coordinador en MIPS', 'Vista general › Declarar Nuevo Viaje.'],
              ['simon', 'SIMON 4.0, cuando se vende sin MIPS', 'Operación › Viajes › Nuevo viaje.'],
            ].map(([k, t, s]) => (
              <div key={k} className="mb8" style={{ padding: '8px 10px', borderRadius: 9, background: k === door ? 'var(--brand-50)' : 'var(--surface-2)', border: `1px solid ${k === door ? 'var(--brand-200)' : 'var(--line-2)'}` }}>
                <div className="small b">{t}</div><div className="xs muted">{s}</div>
              </div>
            ))}
            <div className="xs muted">Al guardar, el viaje pasa a SIMON 4.0. El control arranca cuando el camión sale de la geocerca de origen.</div>
          </div>
        </div>
      </div>
    </div>
  )
}
