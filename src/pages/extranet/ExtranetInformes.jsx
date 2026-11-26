import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHead, MenuTag } from '../../components/ui'
import Icon from '../../components/Icons'
import { REPORTS, LEVEL } from '../simon/informesData'
import SendReportModal from '../simon/SendReportModal'
import '../simon/operacion.css'

// La extranet muestra solo los informes del cliente logueado (Flores Sabana).
const CLIENT = 'Flores Sabana'

export default function ExtranetInformes() {
  const nav = useNavigate()
  const [send, setSend] = useState(null)
  const [q, setQ] = useState('')
  const mine = REPORTS.filter((r) => r.client === CLIENT && (!q || [r.id, r.trip, r.merch, r.route].some((x) => x.toLowerCase().includes(q.toLowerCase()))))

  return (
    <div>
      <PageHead
        crumb={['Extranet', 'Informes']}
        title="Informes"
        sub="El informe de cada viaje con frío, para reclamar o para mostrar que cumpliste. Asistidos y automáticos."
        right={<div style={{ width: 380 }}><MenuTag path="Extranet › Informes y Mis siniestros" kind="NUEVO" /></div>}
      />

      <div className="card">
        <div className="card-body row gap12 wrap">
          <div className="search" style={{ width: 280 }}>
            <Icon name="search" />
            <input className="input" placeholder="Buscar informe, viaje o mercadería" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="grow" />
          <span className="xs muted">Se generan al cerrar el viaje. Si después llegan datos del mar, sale una versión nueva y la anterior se conserva.</span>
        </div>
        <table className="table">
          <thead><tr><th>Informe</th><th>Viaje</th><th>Ruta</th><th>Resultado</th><th>Fuera de rango</th><th>Versión</th><th /></tr></thead>
          <tbody>
            {mine.map((r) => {
              const cur = r.versions[r.versions.length - 1]
              return (
                <tr key={r.id} className="click" onClick={() => nav(`/extranet/informes/${r.trip}`)}>
                  <td><div className="mono b">{r.id}</div><div className="xs muted">{cur.date}</div></td>
                  <td><div className="b">{r.merch}</div><div className="xs muted">{r.trip}</div></td>
                  <td className="small">{r.route}</td>
                  <td><span className={`pill ${LEVEL[r.maxLevel][1]}`}><span className="d" />{LEVEL[r.maxLevel][0]}</span></td>
                  <td className="small b">{r.fuera}</td>
                  <td><span className={`pill ${cur.label.includes('Definitiva') ? 'p-normal' : 'p-amber'}`}>v{cur.v} · {cur.label.split('· ')[1]}</span></td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="row gap4">
                      <Link to={`/extranet/informes/${r.trip}`} className="btn sm"><Icon name="eye" size={13} />Ver</Link>
                      <Link to={`/extranet/informes/${r.trip}?print=1`} className="btn sm primary"><Icon name="download" size={13} />Descargar</Link>
                      <button className="btn sm" onClick={() => setSend(r)}><Icon name="mail" size={13} />Compartir</button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {!mine.length && <tr><td colSpan={7}><div className="empty">No hay informes.</div></td></tr>}
          </tbody>
        </table>
      </div>
      <div className="notice gray mt16">
        ¿Hubo rechazo o daño en destino? Informalo desde <Link to="/extranet/cargas/V-38512" className="link">el detalle de la carga</Link> y seguí el caso en <Link to="/extranet/siniestros" className="link">Mis siniestros</Link>.
      </div>
      {send && <SendReportModal report={send} clientView onClose={() => setSend(null)} />}
    </div>
  )
}
