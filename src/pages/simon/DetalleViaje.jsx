import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../store/Store'
import Icon from '../../components/Icons'
import TempChart, { fmtFull } from '../../components/TempChart'
import RouteMap from '../../components/RouteMap'
import { buildTripDetail } from '../../components/tripData'
import { BackLink, Kpi, Modal, Sparkline, Tabs, TempPill, SegPill } from '../../components/ui'
import { TEMP_STATES, TEMP_LONG, coverageLabel, fmtT, AVISOS_38744, INC_1047_STEPS, INC_1047_NOTIFY } from '../../data/mock'

export default function DetalleViaje() {
  const { id } = useParams()
  const { trips } = useStore()
  const trip = trips.find((t) => t.id === id)
  if (!trip) return <div className="card empty">No encontramos el viaje {id}. <Link className="link" to="/simon/viajes">Volver a Viajes</Link></div>
  return <TripDetail trip={trip} audience="operador" />
}

const RETRO_EVENTS = [
  { id: 'INC-1047', st: 'prolongado', title: 'INC-1047 · Desvío prolongado (retrospectivo)', med: 'Medición: 09/11 03:05 a 06:23 (UTC)', rec: 'Recepción: 17/11 06:12 · 8 días después', where: 'Marítimo · sin posición registrada',
    text: 'Ocurrió navegando, sin comunicación prevista. Se detectó al reconectar en Vlissingen y se avisó como retrospectivo.' },
  { id: 'INC-1042', st: 'preventivo', title: 'INC-1042 · Preventivo', med: 'Medición: 04/11 14:20 a 15:06', rec: 'Recepción: en tiempo real', where: 'Puerto de Santa Marta · GPS',
    text: 'Apertura por inspección antinarcóticos autorizada. Volvió al rango en 46 min.' },
]

/** Detalle del viaje. audience: 'operador' (SIMON 4.0) | 'cliente' (extranet). */
export function TripDetail({ trip, audience = 'operador' }) {
  const nav = useNavigate()
  const { markPossible, incidents, toast } = useStore()
  const isClient = audience === 'cliente'
  const d = useMemo(() => buildTripDetail(trip), [trip.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const [hover, setHover] = useState(null)
  const [sensors, setSensors] = useState(d.sensors.includes('puerta') ? (d.featured ? ['puerta'] : ['puerta']) : d.sensors)
  const [show, setShow] = useState({ umbrales: true, eventos: true, etapas: true, luz: true })
  const [tab, setTab] = useState('sensores')
  const [evIdx, setEvIdx] = useState(0)
  const [modal, setModal] = useState(null)
  const [comments, setComments] = useState([{ who: 'MQ', t: '17/11 07:10', text: 'Naviera confirmó corte de energía. Pedimos inspección al llegar.' }])
  const [draft, setDraft] = useState('')

  const tripIncidents = incidents.filter((i) => i.trip === trip.id)
  const openInc = tripIncidents.find((i) => i.state !== 'Resuelto')
  const hoverPos = hover != null ? (() => { const p = d.posAt(hover); const r = d.readings[hover]; return { ...p, label: `${fmtFull(r.ts)} · ${r.puerta == null ? 'sin dato' : 'Puerta ' + r.puerta.toFixed(1).replace('.', ',') + ' °C'}<br/><span style="opacity:.7">${p.tramo}${p.gps ? ' · GPS' : ''}</span>` } })() : null
  const isAuto = trip.tempMode === 'automatica'
  const hasTemp = !!trip.tempMode

  const headline = (() => {
    if (!hasTemp) return { ok: trip.seg === 'normal', title: 'Viaje solo de seguridad: sin control de temperatura.', sub: 'La seguridad la cuida un operador de Assistcargo.' }
    if (d.featured) return isClient
      ? { ok: true, title: 'Tu carga está bien: 3,4° y reportando.', sub: 'En el viaje hubo 2 desvíos. Uno pasó en el mar y se supo al llegar a puerto. Assistcargo lo está gestionando y te avisa cada paso.' }
      : { ok: true, title: 'Ahora está todo en orden: 3,4° y reportando.', sub: 'En el viaje hubo 2 desvíos. Uno pasó en el mar y se supo al llegar a puerto: sigue en gestión.' }
    const st = TEMP_STATES[trip.temp]
    if (trip.temp === 'normal') return { ok: true, title: `Está todo en orden: ${fmtT(trip.value)} y reportando.`, sub: 'Sin desvíos en el viaje.' }
    if (trip.temp === 'mar') return { ok: true, title: `Navegando, sin señal prevista. Última lectura ${fmtT(trip.value)}.`, sub: 'No da falsas alarmas: al llegar a puerto el sensor manda todo lo que guardó y SIMON revisa el viaje.' }
    if (trip.temp === 'sinreportes') return { ok: false, title: `El sensor no reporta hace 2 h 10. Última lectura ${fmtT(trip.value)}.`, sub: 'Se avisó como cualquier desvío y queda en la calidad de datos.' }
    return { ok: false, title: `${TEMP_LONG[trip.temp] || st.label}: ${fmtT(trip.value)} · ${trip.tempNote}.`, sub: isAuto ? 'Temperatura automática: el aviso le llegó directo al cliente. Nadie de Assistcargo opera este desvío.' : 'Un operador de Assistcargo está gestionando el desvío.' }
  })()

  const kpis = d.featured
    ? [
      isClient ? ['Desvíos en gestión', '1', 'Assistcargo te avisa cada paso', 'txt-red'] : ['Incidentes abiertos', '1', 'INC-1047 en gestión', 'txt-red'],
      ['Eventos totales', '5', '2 incidentes · 3 informativos'], ['Llegada estimada', '19/11 14:10', 'Maasdijk'],
      ['Tramo actual', 'Terrestre destino', 'Vlissingen → Maasdijk'], ['Último reporte', 'hace 3 min', 'Frecuencia 10 min', 'txt-green'],
      ['Tiempo fuera de rango', '3 h 56 min', '6,9 °C·h · cobertura 98,5 %', 'txt-red'],
    ]
    : [
      [isClient ? 'Desvíos en gestión' : 'Incidentes abiertos', String(tripIncidents.filter((i) => i.state !== 'Resuelto').length), openInc ? `${openInc.id} · ${openInc.state}` : 'Sin incidentes', openInc ? 'txt-red' : ''],
      ['Eventos totales', String(d.events.length), 'En este viaje'], ['Llegada estimada', 'Mañana 09:30', trip.to],
      ['Tramo actual', trip.tramo, `${trip.from} → ${trip.to}`], ['Último reporte', trip.sensor === 'sinreportes' ? 'hace 2 h 10' : trip.sensor === 'demora' ? 'hace 12 min' : trip.sensor === 'mar' ? 'en el mar' : hasTemp ? 'hace 3 min' : '—', hasTemp ? 'Frecuencia 10 min' : 'Sin sensor', trip.sensor === 'sinreportes' ? 'txt-red' : trip.sensor === 'demora' ? 'txt-amber' : 'txt-green'],
      ['Tiempo fuera de rango', ['critico', 'prolongado', 'preventivo', 'fuera'].includes(trip.temp) ? trip.tempNote.match(/\d+ min/)?.[0] || '38 min' : '0 min', hasTemp ? `cobertura ${trip.sensor === 'sinreportes' ? '86,1' : '99,6'} %` : '—', ['critico', 'prolongado'].includes(trip.temp) ? 'txt-red' : ''],
    ]

  const sensorRows = d.featured
    ? [
      ['Temperatura (°C)', '3,40 °C', 'En rango · peor de 3 sensores', 'txt-green', d.readings.filter((_, i) => i % 6 === 0).map((r) => r.puerta)],
      ['Humedad (%)', '81,0 %', 'Solo registro', 'muted', d.readings.filter((_, i) => i % 6 === 0).map((r, i) => 80 + Math.sin(i / 5) * 3 - (i > 50 ? 4 : 0))],
      ['Luz (lux)', '0,00 lux', 'Control activo · 2 aperturas autorizadas', 'txt-green', d.readings.filter((_, i) => i % 6 === 0).map((r, i) => (i === 5 || i === 55 ? 9 : 0))],
      ['Aceleración (G)', '0,98 G', '1 golpe de 2,4 G en puerto origen', 'txt-amber', d.readings.filter((_, i) => i % 6 === 0).map((r, i) => 1 + Math.sin(i * 1.7) * 0.15 + (i === 6 ? 1.4 : 0))],
      ['Batería (%)', '64 %', 'Alcanza para 9 días más', 'txt-green', d.readings.filter((_, i) => i % 6 === 0).map((r, i) => 100 - i * 0.55)],
    ]
    : hasTemp ? [
      ['Temperatura (°C)', fmtT(trip.value, 2).replace('°', ' °C'), trip.temp === 'normal' ? 'En rango' : TEMP_STATES[trip.temp]?.label, trip.temp === 'normal' ? 'txt-green' : 'txt-red', d.readings.map((r) => r.puerta)],
      ['Batería (%)', '77 %', 'Alcanza para 12 días más', 'txt-green', d.readings.map((r, i) => 80 - i * 0.04)],
    ] : []

  const avisos = trip.id === 'V-38744' ? AVISOS_38744 : d.featured
    ? INC_1047_NOTIFY.map((n) => ({ who: n.who, ch: n.ch.split(' ')[0], icon: n.ch.startsWith('Whats') ? 'WA' : '@', st: n.st, cls: n.cls, t: n.ch.split(' ')[1] }))
    : openInc ? [{ who: 'Cliente · logística', ch: 'Correo', icon: '@', st: 'Entregado y leído', cls: 'p-normal', t: 'hace 40 min' }, { who: 'Operador de turno', ch: 'Centro de Control', icon: 'OP', st: openInc.owner ? 'Tomado' : 'Sin tomar', cls: openInc.owner ? 'p-normal' : 'p-red', t: '—' }] : []

  const ev = RETRO_EVENTS[evIdx]

  return (
    <div>
      <BackLink to={isClient ? '/extranet/cargas' : '/simon/centro-control'}>{isClient ? 'Mis cargas con temperatura' : 'Centro de Control'}</BackLink>
      <div className="row between wrap gap12" style={{ alignItems: 'flex-end' }}>
        <div>
          <h1 className="mono" style={{ fontSize: 22, fontWeight: 700 }}>{trip.id}{trip.container ? ` · CONT ${trip.container}` : ` · ${trip.unit}`}</h1>
          <div className="muted small mt4">{trip.client} · {trip.merch} · {trip.from} → {trip.to}{d.profile ? ` · Perfil «${d.profile.name}» ${d.profile.min} a ${d.profile.max} °C` : ''}</div>
        </div>
      </div>
      <div className="row wrap gap8 mt12">
        {trip.segMode && <span className="chip seg">Seg. asistida</span>}
        {trip.tempMode && <span className={`chip ${isAuto ? 'auto' : 'temp'}`}>Temp. {isAuto ? 'automática' : 'asistida'}</span>}
        <span className="chip cov">{coverageLabel(trip)}</span>
        {trip.segMode && <span className="row gap4 small"><span className="dotc" style={{ background: trip.seg === 'normal' ? 'var(--t-normal)' : 'var(--t-prol)' }} />Seguridad: <SegPill state={trip.seg} /></span>}
        {hasTemp && <span className="row gap4 small">Temperatura: <TempPill state={trip.temp} value={trip.value} /></span>}
        {hasTemp && <span className={`pill ${trip.sensor === 'sinreportes' ? 'p-red' : trip.sensor === 'demora' ? 'p-amber' : trip.sensor === 'mar' ? 'p-blue' : 'p-normal'}`}><span className="d" />{trip.sensor === 'sinreportes' ? 'Sin reportes' : trip.sensor === 'demora' ? 'Demora 12 min' : trip.sensor === 'mar' ? 'En el mar, previsto' : 'Reportando'}</span>}
        {trip.posibleSiniestro && <span className="chip sin">Posible siniestro</span>}
        <div className="grow" />
        {hasTemp && <button className="btn sm" onClick={() => nav(isClient ? `/extranet/informes/${trip.id}` : `/simon/informes/${trip.id}`)}><Icon name="file" size={13} />Informe del viaje</button>}
        {isClient && <button className="btn sm ghost-danger" onClick={() => setModal('rechazo')}><Icon name="alert" size={13} />Informar rechazo o daño</button>}
        {!isClient && hasTemp && !trip.posibleSiniestro && <button className="btn sm ghost-danger" onClick={() => markPossible(trip.id)}>Marcar posible siniestro</button>}
      </div>

      <div className={`banner mt16 ${headline.ok ? '' : ''}`} style={headline.ok ? undefined : { background: '#1a0f12' }}>
        <span className="ic" style={headline.ok ? undefined : { background: 'rgba(239,68,68,.2)', color: '#f87171' }}><Icon name={headline.ok ? 'check' : 'alert'} size={18} stroke={2.6} /></span>
        <div className="grow">
          <div className="b" style={{ fontSize: 14.5 }}>{headline.title}</div>
          <div className="small" style={{ opacity: .72, marginTop: 2 }}>{headline.sub}</div>
        </div>
        {openInc && !isClient && <button className="btn white" onClick={() => nav(`/simon/incidentes/${openInc.id}`)}>Ver incidente abierto</button>}
        {isClient && d.featured && <button className="btn white" onClick={() => setModal('assist')}>Qué está haciendo Assistcargo</button>}
      </div>

      <div className="grid g6 mt16">
        {kpis.map(([k, v, s, c]) => <Kpi key={k} k={k} v={v} s={s} vCls={c} style={{ padding: '11px 13px' }} />)}
      </div>

      <div className="card pad mt16">
        <div className="b mb12">Ruta</div>
        <div className="stages">
          {d.stages.map((s, i) => (
            <div className="stage" key={i}>
              <div className={`node ${s.status === 'current' ? 'cur' : s.status === 'pend' ? 'pend' : ''}`}>{s.status === 'done' && <Icon name="check" stroke={3.4} />}</div>
              <div className={`bar ${d.stages[i + 1]?.sea || s.sea ? 'sea' : ''} ${s.status === 'pend' || d.stages[i + 1]?.status === 'pend' ? 'pend' : ''}`} />
              <div className="nm">{s.name}</div>
              <div className="ty"><span className={`chip ${s.sea ? 'cov' : s.status === 'current' ? 'cov' : 'cov-temp'}`} style={{ height: 17, fontSize: 10 }}>{s.type}</span></div>
              <div className={`nt ${s.noteCls || ''}`}>{s.note}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt16" style={{ display: 'grid', gridTemplateColumns: '360px minmax(0,1fr)', gap: 14 }}>
        {/* Columna izquierda */}
        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="card-body">
            <dl className="kv" style={{ gridTemplateColumns: '84px 1fr' }}>
              <dt>Desde</dt><dd>{trip.from}</dd>
              <dt>Hasta</dt><dd>{trip.to}</dd>
              <dt>En tránsito</dt><dd>{d.featured ? '16 días, 4 horas' : '12 horas'}</dd>
              <dt>Dispositivo</dt><dd>{d.featured ? 'Tive · 3 sensores · calibrado hasta 03/2027' : trip.sensorId ? `${trip.sensorId} · 1 sensor` : 'Sin sensor'}</dd>
            </dl>
          </div>
          <div style={{ padding: '0 10px' }}>
            <Tabs tight value={tab} onChange={setTab} tabs={[
              ['sensores', 'Sensores'], ['eventos', 'Eventos', d.featured ? 5 : d.events.length], ['avisos', 'Avisos', avisos.length],
              ...(isClient ? [] : [['incidentes', 'Incidentes', tripIncidents.length], ['comentarios', 'Comentarios']]),
            ]} />
          </div>
          <div className="card-body">
            {tab === 'sensores' && (
              <div>
                {d.featured && (
                  <div className="card soft" style={{ padding: 12, borderRadius: 11 }}>
                    <div className="row-top gap8">
                      <span className="num-marker" style={{ background: TEMP_STATES[ev.st].color, width: 20, height: 20, fontSize: 10, flexShrink: 0 }}>{ev.st === 'prolongado' ? 5 : 3}</span>
                      <div className="grow">
                        <div className="b small">{isClient ? ev.title.replace(/INC-\d+ · /, '') : ev.title}</div>
                        <div className="xs muted mt4">{ev.med}<br />{ev.rec}<br />{ev.where}</div>
                      </div>
                      <div className="col gap4">
                        <button className="btn sm" style={{ padding: '0 6px' }} onClick={() => setEvIdx((evIdx + 1) % 2)}><Icon name="back" size={12} /></button>
                        <button className="btn sm" style={{ padding: '0 6px' }} onClick={() => setEvIdx((evIdx + 1) % 2)}><Icon name="chevron" size={12} /></button>
                      </div>
                    </div>
                    <div className="xs mt8" style={{ color: 'var(--ink-2)' }}>{ev.text}</div>
                    {!isClient && <Link to={`/simon/incidentes/${ev.id}`} className="link xs mt8" style={{ display: 'inline-block' }}>Abrir {ev.id} →</Link>}
                  </div>
                )}
                <div className="b small mt12 mb8">Sensores</div>
                {sensorRows.length === 0 && <div className="muted small">Este viaje no lleva sensor de temperatura.</div>}
                {sensorRows.map(([k, v, s, c, data], i) => (
                  <div key={k} className="row between" style={{ padding: '9px 8px', borderRadius: 9, background: i === 0 ? '#f0f7ff' : 'transparent', borderBottom: '1px solid var(--line-2)' }}>
                    <div>
                      <div className="xs muted">{k}</div>
                      <div className="b" style={{ fontSize: 16 }}>{v}</div>
                      <div className={`xs ${c}`}>{s}</div>
                    </div>
                    <Sparkline data={data} color={i === 0 ? '#ea580c' : '#64748b'} />
                  </div>
                ))}
              </div>
            )}
            {tab === 'eventos' && (
              <div className="col gap4">
                {(d.featured ? d.events.filter((e) => e.n !== 6 && e.n !== 8).slice(0, 5) : d.events).map((e) => (
                  <div key={e.n} className="row-top gap8" style={{ padding: '8px 0', borderBottom: '1px solid var(--line-2)', cursor: 'pointer' }} onMouseEnter={() => setHover(e.h)} onMouseLeave={() => setHover(null)}>
                    <span className="num-marker" style={{ background: e.st === 'mar' ? '#3b82f6' : TEMP_STATES[e.st]?.color, width: 20, height: 20, fontSize: 10, flexShrink: 0 }}>{e.n}</span>
                    <div><div className="b small">{e.label}</div><div className="xs muted">{e.sub}</div></div>
                  </div>
                ))}
                {d.events.length === 0 && <div className="muted small">Sin eventos en este viaje.</div>}
                <div className="xs muted mt8">Pasá el cursor por un evento para verlo en el gráfico y en el mapa.</div>
              </div>
            )}
            {tab === 'avisos' && (
              <div>
                {trip.id === 'V-38744' && (
                  <div className="grid g3 mb12" style={{ gap: 6 }}>
                    <div className="kpi" style={{ padding: 8, background: 'var(--brand-50)' }}><div className="b">2 de 2</div><div className="xs muted">contactos avisados</div></div>
                    <div className="kpi" style={{ padding: 8, background: 'var(--brand-50)' }}><div className="b">2</div><div className="xs muted">leídos</div></div>
                    <div className="kpi" style={{ padding: 8, background: '#fffbeb' }}><div className="b txt-amber">1</div><div className="xs muted">reintento</div></div>
                  </div>
                )}
                {avisos.map((a, i) => (
                  <div key={i} className="row gap8" style={{ padding: '8px 0', borderBottom: '1px solid var(--line-2)' }}>
                    <span className="avatar" style={{ width: 26, height: 26, fontSize: 9, background: a.icon === 'WA' ? 'var(--brand-50)' : '#eef2ff', color: a.icon === 'WA' ? 'var(--brand-700)' : '#4338ca' }}>{a.icon}</span>
                    <div className="grow"><div className="b xs">{a.who}</div><div className="xs muted">{a.ch}</div></div>
                    <div style={{ textAlign: 'right' }}><span className={`pill ${a.cls}`} style={{ height: 19, fontSize: 10 }}>{a.st}</span><div className="xs muted mt4">{a.t}</div></div>
                  </div>
                ))}
                {avisos.length === 0 && <div className="muted small">No hubo avisos en este viaje.</div>}
                {isAuto && !isClient && (
                  <div className="notice gray mt12 xs">
                    Temperatura automática: nadie de Assistcargo opera este desvío. Todo queda en el informe.
                    <button className="btn sm dashed mt8" onClick={() => toast('Contacto con el cliente registrado en el viaje (opcional, no es parte del servicio).')}>Contactar al cliente · opcional</button>
                  </div>
                )}
              </div>
            )}
            {tab === 'incidentes' && (
              <div className="col">
                {tripIncidents.map((i) => (
                  <Link key={i.id} to={`/simon/incidentes/${i.id}`} className="card soft" style={{ padding: 10, display: 'block' }}>
                    <div className="row between"><b className="small">{i.id}</b><span className={`pill ${TEMP_STATES[i.level]?.cls}`} style={{ height: 19, fontSize: 10 }}>{TEMP_STATES[i.level]?.label}</span></div>
                    <div className="xs muted mt4">{i.type} · {i.detected} · {i.state}</div>
                  </Link>
                ))}
                {tripIncidents.length === 0 && <div className="muted small">Sin incidentes.</div>}
              </div>
            )}
            {tab === 'comentarios' && (
              <div>
                {comments.map((c, i) => (
                  <div key={i} className="row-top gap8" style={{ padding: '8px 0', borderBottom: '1px solid var(--line-2)' }}>
                    <span className="avatar" style={{ width: 26, height: 26, fontSize: 9 }}>{c.who}</span>
                    <div><div className="xs muted">{c.t}</div><div className="small">{c.text}</div></div>
                  </div>
                ))}
                <textarea className="textarea mt8" rows={3} placeholder="Escribí un comentario interno…" value={draft} onChange={(e) => setDraft(e.target.value)} />
                <button className="btn primary sm mt8" disabled={!draft.trim()} onClick={() => { setComments([...comments, { who: 'LG', t: 'ahora', text: draft }]); setDraft('') }}>Agregar comentario</button>
              </div>
            )}
          </div>
        </div>

        {/* Columna derecha: gráfico + mapa */}
        <div className="col gap12" style={{ minWidth: 0 }}>
          {hasTemp ? (
            <div className="card pad">
              <div className="row between wrap gap8">
                <div className="row gap8"><b>Temperatura (°C)</b><span className="xs muted">MÍN {d.stats.min} °C · MÁX {d.stats.max} °C · PROMEDIO {d.stats.avg} °C</span></div>
                {d.featured && (
                  <div className="row gap4">
                    {['frente', 'medio', 'puerta'].map((s) => (
                      <button key={s} className="btn sm" style={sensors.includes(s) ? { borderColor: s === 'puerta' ? '#ea580c' : '#64748b', color: s === 'puerta' ? '#ea580c' : 'var(--ink)', background: s === 'puerta' ? '#fff7ed' : '#f1f5f9' } : { color: 'var(--muted)' }}
                        onClick={() => setSensors((cur) => cur.includes(s) ? (cur.length > 1 ? cur.filter((x) => x !== s) : cur) : [...cur, s])}>
                        {s[0].toUpperCase() + s.slice(1)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt8">
                <TempChart readings={d.readings} profile={d.profile} events={d.events} luz={d.luz} sensors={sensors} hover={hover} onHover={setHover} show={show}
                  onEvent={(e) => { if (d.featured && (e.n === 5 || e.n === 3)) { setEvIdx(e.n === 5 ? 0 : 1); setTab('sensores') } }} />
              </div>
              <div className="row gap16 mt8 wrap">
                {[['umbrales', 'Umbrales'], ['eventos', 'Eventos'], ['etapas', 'Etapas'], ['luz', 'Alertas de luz']].map(([k, l]) => (
                  <label key={k} className="check small"><input type="checkbox" checked={show[k]} onChange={() => setShow({ ...show, [k]: !show[k] })} />{l}</label>
                ))}
              </div>
              <div className="xs muted mt8">Pasá el cursor por la curva: el mapa marca dónde estaba la carga en ese momento. Tocá un número para ver el evento.</div>
            </div>
          ) : (
            <div className="card pad muted">Este viaje es solo de seguridad: no tiene curva de temperatura.</div>
          )}
          <div className="card" style={{ padding: 6, position: 'relative' }}>
            <RouteMap key={trip.id} route={d.route} hoverPos={hoverPos} height={400} showPoints={!d.featured} showUnknown={d.featured} />
            <div className="xs muted" style={{ padding: '6px 8px 2px' }}>Arrastrá para mover · doble clic o + para acercar · mapa ilustrativo</div>
          </div>
        </div>
      </div>

      {modal === 'assist' && (
        <Modal title="Qué está haciendo Assistcargo" sub="Desvío prolongado en la navegación · lo gestiona M. Quinteiro" onClose={() => setModal(null)} footer={<button className="btn primary" onClick={() => setModal(null)}>Entendido</button>}>
          <div className="col">
            {INC_1047_STEPS.map((s) => (
              <div key={s.id} className="row-top gap8">
                <span className="avatar" style={{ width: 22, height: 22, background: s.done ? 'var(--brand)' : 'var(--line)', color: '#fff' }}>{s.done && <Icon name="check" size={12} stroke={3} />}</span>
                <div><div className="small b">{s.text}</div><div className="xs muted">{s.done ? s.sub : 'Pendiente'}</div></div>
              </div>
            ))}
          </div>
          <div className="notice green mt12">Te avisamos por correo y WhatsApp cada vez que avanza la gestión.</div>
        </Modal>
      )}
      {modal === 'rechazo' && <RechazoModal trip={trip} onClose={() => setModal(null)} onSend={() => { markPossible(trip.id, 'Rechazo en destino'); setModal(null) }} />}
    </div>
  )
}

function RechazoModal({ trip, onClose, onSend }) {
  const [tipo, setTipo] = useState('Rechazo del receptor')
  const [txt, setTxt] = useState('')
  return (
    <Modal title="Informar rechazo o daño" sub={`${trip.id} · ${trip.merch} · ${trip.from} → ${trip.to}`} onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancelar</button><button className="btn danger" disabled={!txt.trim()} onClick={onSend}>Enviar a Assistcargo</button></>}>
      <div className="col gap12">
        <div className="field"><label>Qué pasó</label>
          <select className="select" value={tipo} onChange={(e) => setTipo(e.target.value)}><option>Rechazo del receptor</option><option>Daño parcial de la carga</option><option>Faltante</option></select>
        </div>
        <div className="field"><label>Contanos en detalle</label><textarea className="textarea" rows={4} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Ej.: el receptor rechazó 3 pallets por pétalos quemados…" /></div>
        <div className="dropzone">Arrastrá fotos o PDF acá</div>
        <div className="notice xs">Le llega al supervisor y al área de siniestros como «posible siniestro · Rechazo en destino». Vas a poder seguirlo en Mis siniestros.</div>
      </div>
    </Modal>
  )
}
