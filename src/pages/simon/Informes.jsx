import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHead, MenuTag, Kpi } from '../../components/ui'
import Icon from '../../components/Icons'
import { REPORTS, LEVEL, RECIPIENTS } from './informesData'
import SendReportModal from './SendReportModal'
import './operacion.css'

export default function Informes() {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [client, setClient] = useState('todos')
  const [level, setLevel] = useState('todos')
  const [mode, setMode] = useState('todos')
  const [send, setSend] = useState(null)
  const clients = [...new Set(REPORTS.map((r) => r.client))]

  // Una fila por versión: la definitiva arriba y las anteriores se conservan.
  const rows = useMemo(() => REPORTS.filter((r) => {
    if (client !== 'todos' && r.client !== client) return false
    if (level === 'con' && !r.desvios) return false
    if (level === 'sin' && r.desvios) return false
    if (mode !== 'todos' && r.mode !== mode) return false
    if (q && ![r.id, r.trip, r.client, r.merch, r.route].some((x) => x.toLowerCase().includes(q.toLowerCase()))) return false
    return true
  }).sort((a, b) => b.id.localeCompare(a.id)), [q, client, level, mode])

  return (
    <div>
      <PageHead
        crumb={['Operación', 'Informes de viaje']}
        title="Informes de viaje"
        sub="Sale al cerrar cada viaje con frío. Si después llegan datos del mar, sale una versión nueva y la anterior se conserva."
        right={<div style={{ width: 420 }}><MenuTag path="SIMON 4.0 › Operación › Informes de viaje · Extranet › Informes" kind="NUEVO" /></div>}
      />

      <div className="grid g4 mb16">
        <Kpi k="Informes del mes" v={REPORTS.length} s="Todos los viajes con frío, asistidos y automáticos" />
        <Kpi k="Con desvíos" v={REPORTS.filter((r) => r.desvios).length} s="Preventivos, prolongados o críticos" />
        <Kpi k="Con más de una versión" v={REPORTS.filter((r) => r.versions.length > 1).length} s="Datos del mar recuperados después" />
        <Kpi k="Pendientes de envío" v={REPORTS.filter((r) => r.status === 'pendiente').length} vCls="txt-amber" s="A destinatarios autorizados" />
      </div>

      <div className="card">
        <div className="card-body row gap12 wrap">
          <div className="search" style={{ width: 260 }}>
            <Icon name="search" />
            <input className="input" placeholder="Informe, viaje, cliente o ruta" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="select" style={{ width: 190 }} value={client} onChange={(e) => setClient(e.target.value)}>
            <option value="todos">Todos los clientes</option>
            {clients.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="select" style={{ width: 160 }} value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="todos">Con y sin desvíos</option><option value="con">Con desvíos</option><option value="sin">Sin desvíos</option>
          </select>
          <select className="select" style={{ width: 180 }} value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="todos">Asistida y automática</option><option value="asistida">Temp. asistida</option><option value="automatica">Temp. automática</option>
          </select>
        </div>
        <table className="table">
          <thead>
            <tr><th>Informe</th><th>Viaje</th><th>Ruta</th><th>Servicio</th><th>Nivel máximo</th><th>Fuera de rango</th><th>Versión</th><th>Destinatarios</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const cur = r.versions[r.versions.length - 1]
              return (
                <tr key={r.id} className="click" onClick={() => nav(`/simon/informes/${r.trip}`)}>
                  <td>
                    <div className="mono b">{r.id}</div>
                    <div className="xs muted">Generado {cur.date}</div>
                  </td>
                  <td><div className="b">{r.client}</div><div className="xs muted">{r.trip} · {r.merch}</div></td>
                  <td className="small">{r.route}</td>
                  <td><span className={`chip ${r.mode === 'asistida' ? 'temp' : 'auto'}`}>Temp. {r.mode === 'asistida' ? 'asistida' : 'automática'}</span></td>
                  <td><span className={`pill ${LEVEL[r.maxLevel][1]}`}><span className="d" />{LEVEL[r.maxLevel][0]}</span></td>
                  <td className="small b">{r.fuera}</td>
                  <td>
                    <span className={`pill ${cur.label.includes('Definitiva') ? 'p-normal' : 'p-amber'}`}>v{cur.v} · {cur.label.split('· ')[1]}</span>
                    {r.versions.length > 1 && <div className="xs muted mt4">v1 provisoria conservada</div>}
                  </td>
                  <td className="small">
                    <div className="row gap4 wrap">
                      {RECIPIENTS.filter(([k]) => r.recipients.includes(k)).map(([k, l]) => <span key={k} className={`chip ${k === 'cliente' || k === 'receptor' ? 'cov-temp' : 'cov'}`}>{l.replace(/^(El|La) /, '')}</span>)}
                    </div>
                    <div className="xs mt4" style={{ color: r.status === 'enviado' ? 'var(--brand-600)' : '#b45309' }}>{r.status === 'enviado' ? 'Enviado' : 'Pendiente de envío'}</div>
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="row gap4">
                      <Link to={`/simon/informes/${r.trip}`} className="btn sm"><Icon name="eye" size={13} />Ver</Link>
                      <Link to={`/simon/informes/${r.trip}?print=1`} className="btn sm" title="Descargar PDF"><Icon name="download" size={13} /></Link>
                      <button className="btn sm primary" onClick={() => setSend(r)}><Icon name="mail" size={13} />Enviar</button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan={9}><div className="empty">No hay informes con esos filtros.</div></td></tr>}
          </tbody>
        </table>
        <div className="xs muted" style={{ padding: '12px 18px', borderTop: '1px solid var(--line-2)' }}>
          Lo reciben el cliente, el receptor, la aseguradora, el broker y cualquiera que el cliente autorice. Cada versión lleva su huella SHA-256. Datos de ejemplo.
        </div>
      </div>
      {send && <SendReportModal report={send} onClose={() => setSend(null)} />}
    </div>
  )
}
