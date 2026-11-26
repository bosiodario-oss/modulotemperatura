import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { BackLink, MenuTag } from '../../components/ui'
import Icon from '../../components/Icons'
import RouteMap from '../../components/RouteMap'
import TempChart from '../../components/TempChart'
import { ROUTE_38512, READINGS_38512, EVENTS_38512, PROFILES, TEMP_STATES } from '../../data/mock'
import { reportByTrip, REPORTS, LEVEL } from './informesData'
import SendReportModal from './SendReportModal'
import './operacion.css'

const PROFILE = PROFILES.find((p) => p.id === 'p5')
const ptColor = (st) => (st === 'mar' ? '#3b82f6' : TEMP_STATES[st]?.color || '#16b364')
const tColor = (p) => (p.t == null ? '#b45309' : p.st === 'preventivo' ? '#b45309' : p.st === 'prolongado' ? '#dc2626' : '#15803d')

function Sheet({ children, page, total, report, version }) {
  return (
    <div className="sheet">
      {children}
      <div className="foot">
        <span>{report.id} · {version.label} · Huella SHA-256: {version.hash}</span>
        <span>Página {page} de {total}</span>
      </div>
    </div>
  )
}

export default function InformeViaje({ external }) {
  const { id } = useParams()
  const [params] = useSearchParams()
  const report = reportByTrip(id) || REPORTS[0]
  const [v, setV] = useState(report.version)
  const [send, setSend] = useState(false)
  const version = report.versions.find((x) => x.v === v) || report.versions[report.versions.length - 1]
  const isV1 = report.full && v === 1
  const total = report.full ? 3 : 2

  useEffect(() => {
    if (params.get('print')) { const t = setTimeout(() => window.print(), 900); return () => clearTimeout(t) }
  }, [params])

  const back = external ? '/extranet/informes' : '/simon/informes'

  return (
    <div>
      <div className="no-print">
        <BackLink to={back}>Informes</BackLink>
        <div className="page-head" style={{ marginBottom: 14 }}>
          <div>
            <h1 className="page-title">Informe de condiciones de transporte</h1>
            <div className="page-sub">{report.id} · Viaje {report.trip} · {report.merch} · {report.route}</div>
          </div>
          <div className="row gap8 wrap">
            {!external && <div style={{ width: 320 }}><MenuTag path="SIMON 4.0 › Operación › Informes de viaje" kind="NUEVO" /></div>}
          </div>
        </div>
        <div className="card mb16">
          <div className="card-body row gap12 wrap">
            <span className="lbl">Versión</span>
            <div className="seg">
              {report.versions.map((x) => <button key={x.v} className={v === x.v ? 'on' : ''} onClick={() => setV(x.v)}>{x.label}</button>)}
            </div>
            {report.versions.length > 1 && <span className="xs muted">La versión anterior se conserva: nunca se pisa un informe enviado.</span>}
            <div className="grow" />
            {!external && <Link to={`/simon/viajes/${report.trip}`} className="btn sm"><Icon name="truck" size={13} />Ver viaje</Link>}
            <button className="btn" onClick={() => setSend(true)}><Icon name="mail" size={14} />Enviar</button>
            <button className="btn primary" onClick={() => window.print()}><Icon name="download" size={14} />Descargar PDF</button>
          </div>
        </div>
      </div>

      <div className="report-wrap">
        {/* ---------------- Página 1 · Qué pasó ---------------- */}
        <Sheet page={1} total={total} report={report} version={version}>
          <div className="row between" style={{ alignItems: 'flex-start' }}>
            <div>
              <div className="b small" style={{ color: 'var(--brand-600)' }}>assistcargo · SIMON</div>
              <div style={{ fontSize: 23, fontWeight: 800, marginTop: 4, letterSpacing: '-.02em' }}>Informe de condiciones de transporte</div>
              <div className="muted mt4">{report.id} · Viaje {report.trip} · {report.merch} · {report.route}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className={`pill lg ${version.label.includes('Definitiva') ? 'p-normal' : 'p-amber'}`}>{version.label}</span>
              <div className="xs muted mt8">Generado {version.date} (UTC-3)</div>
              <div className="xs muted mt4">Huella SHA-256: <span className="mono">{version.hash}</span></div>
            </div>
          </div>
          <div style={{ height: 2, background: 'var(--ink)', margin: '18px 0 22px' }} />

          <div className="synth">
            <b>En síntesis:</b> {report.synth}
            {isV1 && <div className="notice amber mt8">Versión provisoria: faltaban 2 h del sensor 1 todavía no descargadas.</div>}
            <div className="num4">
              <div><div className="k">Salida</div><div className="v txt-green">{report.salida} en rango</div></div>
              <div><div className="k">Llegada</div><div className="v txt-green">{report.llegada} en rango</div></div>
              <div><div className="k">Peor momento</div><div className="v" style={{ color: report.desvios ? '#dc2626' : '#15803d' }}>{report.peor} {report.peorDonde}</div></div>
              <div><div className="k">Tiempo fuera de rango</div><div className="v">{report.fuera}</div></div>
            </div>
          </div>

          <h2>1. Identificación</h2>
          <dl className="idt">
            <dt>Cliente</dt><dd>{report.client}</dd>
            <dt>Mercadería</dt><dd>{report.merch} · {report.container}</dd>
            <dt>Período controlado</dt><dd>{report.period}</dd>
            <dt>Servicio</dt><dd>{report.service}</dd>
            <dt>Dispositivos</dt><dd>{report.devices}</dd>
            <dt>Destinatarios</dt><dd>Cliente{report.recipients.includes('receptor') ? ', receptor en destino' : ''}{report.recipients.includes('aseguradora') ? ', aseguradora' : ''}{report.recipients.includes('broker') ? ' y broker' : ''} autorizados por el cliente</dd>
            <dt>Nivel máximo</dt><dd><span className={`pill ${LEVEL[report.maxLevel][1]}`}><span className="d" />{LEVEL[report.maxLevel][0]}</span></dd>
          </dl>

          {!report.full && (
            <>
              <h2>2. Exposición y gestión</h2>
              <p>Desvíos registrados: <b>{report.desvios}</b>. Tiempo fuera de rango: <b>{report.fuera}</b>. Peor momento: <b>{report.peor}</b> {report.peorDonde}.</p>
              <p className="muted small">Informe de ejemplo resumido. El informe modelo completo, con mapa, tabla de eventos, exposición térmica y calidad de datos, es <Link className="link" to={external ? '/extranet/informes/V-38512' : '/simon/informes/V-38512'}>INF-2026-0512</Link>.</p>
            </>
          )}
        </Sheet>

        {/* ---------------- Página 2 · Dónde y cuándo ---------------- */}
        {report.full && (
          <Sheet page={2} total={total} report={report} version={version}>
            <h2 style={{ marginTop: 0 }}>2. Recorrido y eventos</h2>
            <div className="xs muted mb8">Cada número del mapa coincide con la tabla. El color del recorrido muestra el estado de la temperatura en cada tramo.</div>
            <RouteMap colorBySegments showPoints showUnknown={false} interactive={false} current={false} height={300} fitPad={18} />
            <div className="legend">
              <span><i style={{ background: '#16b364' }} />En rango</span>
              <span><i style={{ background: '#eab308' }} />Preventivo</span>
              <span><i style={{ background: '#fca5a5', height: 8 }} />Desvío prolongado (tramo)</span>
              <span><i style={{ background: 'repeating-linear-gradient(90deg,#3b82f6 0 4px,transparent 4px 7px)' }} />Navegación, sin señal prevista</span>
              <span><i style={{ background: '#fcd34d', height: 8 }} />Sin datos</span>
            </div>
            <table className="ev mt12">
              <thead><tr><th>N°</th><th>Lugar</th><th>Fecha y hora</th><th>T°</th><th>Qué pasó</th></tr></thead>
              <tbody>
                {ROUTE_38512.points.map((p) => (
                  <tr key={p.n}>
                    <td><span className="num-marker" style={{ background: ptColor(p.st), width: 20, height: 20, fontSize: 10, boxShadow: 'none' }}>{p.n}</span></td>
                    <td className="b">{p.name}</td>
                    <td className="nowrap">{p.date}</td>
                    <td className="b nowrap" style={{ color: tColor(p) }}>{p.t == null ? 'sin dato' : `${String(p.t).replace('.', ',')} °C`}</td>
                    <td>{p.what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h2>3. Configuración aplicada</h2>
            <p>
              Perfil «Flores frescas» por regla específica del cliente (no se usó configuración general). Riesgo mínima {PROFILE.riesgoFrio} °C · aceptado {PROFILE.min} a {PROFILE.max} °C ·
              riesgo máxima {PROFILE.riesgoCalor} °C · preventivo {PROFILE.prevMax} min · definitivo {PROFILE.defMax} min · margen de retorno {String(PROFILE.margen).replace('.', ',')} °C · estabilidad {PROFILE.estable} min.
              Cambios durante el viaje: ninguno.
            </p>
          </Sheet>
        )}

        {/* ---------------- Página 3 · Números y gestión ---------------- */}
        {report.full && (
          <Sheet page={3} total={total} report={report} version={version}>
            <h2 style={{ marginTop: 0 }}>4. Exposición térmica</h2>
            <div className="k6">
              <div><div className="k">Extremos</div><div className="v">2,1 / 7,8 °C</div></div>
              <div><div className="k">Tiempo fuera de rango</div><div className="v">3 h 56 min</div></div>
              <div><div className="k">Grados por hora sobre la máxima</div><div className="v">6,9 °C·h</div></div>
              <div><div className="k">Nivel máximo</div><div className="v" style={{ color: '#dc2626' }}>Desvío prolongado</div></div>
              <div><div className="k">Temperatura cinética media</div><div className="v">3,6 °C</div></div>
              <div><div className="k">Cobertura de datos</div><div className="v">{isV1 ? '97,4 %' : '98,5 %'}</div></div>
            </div>
            <div className="mt12">
              <TempChart compact readings={READINGS_38512} profile={PROFILE} events={EVENTS_38512.filter((e) => e.n === 3 || e.n === 5)} sensors={['puerta']} height={170}
                show={{ umbrales: true, eventos: true, etapas: true, luz: false }} />
            </div>
            <div className="xs muted mt4">Sensor 3 (puerta), el más expuesto. Verde: rango aceptado; punteado: límites de riesgo; franja azul: navegación (datos recuperados en puerto); franja ocre: sin mediciones.</div>

            <h2>5. Gestión de los incidentes</h2>
            <p><b>INC-1042</b> · preventivo · detectado en tiempo real · apertura por inspección antinarcóticos autorizada · cerrado 04/11.</p>
            <p><b>INC-1047</b> · desvío prolongado · detectado al reconectar en Vlissingen el 17/11 06:12 · 6 avisos enviados · 3 actuaciones del operador · la naviera confirmó un corte de energía de 2 h 50.</p>

            <h2>6. Calidad de los datos</h2>
            <p>
              Lecturas esperadas 7.020 (3 sensores cada 10 min) · recibidas {isV1 ? '6.840 (97,4 %)' : '6.912 (98,5 %)'} · faltantes {isV1 ? '180' : '108'}, el 12/11 entre 10:00 y 16:00 durante la navegación{isV1 ? ' y 2 h del sensor 1 sin descargar' : ''} ·
              recibidas con demora 5.076, al reconectar en Vlissingen. Hora de medición y de recepción guardadas por separado.
            </p>

            <h2>7. Versiones</h2>
            {report.versions.map((x) => (
              <p key={x.v} style={{ fontWeight: x.v === v ? 700 : 400 }}>
                v{x.v} {x.label.split('· ')[1].toLowerCase()} · {x.date.slice(0, 5)} {x.date.slice(11)} · {x.note}
              </p>
            ))}
            <div style={{ borderTop: '1px solid var(--line)', marginTop: 18, paddingTop: 10 }} className="xs muted">
              Este informe documenta las condiciones registradas durante el transporte. No determina por sí solo la existencia de daño ni la procedencia de un reclamo. Datos de ejemplo.
            </div>
          </Sheet>
        )}
      </div>

      {send && <SendReportModal report={report} clientView={external} onClose={() => setSend(false)} />}
    </div>
  )
}
