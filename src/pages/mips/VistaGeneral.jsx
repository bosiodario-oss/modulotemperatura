import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { PageHead, MenuTag, TempValue, RiskPill, Coverage } from '../../components/ui'
import Icon from '../../components/Icons'

const COVS = [['todas', 'Todas'], ['seg', 'Solo seguridad'], ['temp', 'Solo temperatura'], ['ambos', 'Seguridad + temperatura']]
const covOf = (t) => (t.segMode && t.tempMode ? 'ambos' : t.tempMode ? 'temp' : 'seg')

export default function VistaGeneral() {
  const { trips } = useStore()
  const nav = useNavigate()
  const loc = useLocation()
  const hl = loc.state?.highlight
  const [cov, setCov] = useState('todas')
  const [q, setQ] = useState('')

  const rows = useMemo(() => trips.filter((t) => (cov === 'todas' || covOf(t) === cov) &&
    (!q || `${t.id} ${t.client} ${t.merch} ${t.unit}`.toLowerCase().includes(q.toLowerCase()))), [trips, cov, q])
  const counts = useMemo(() => ({
    todas: trips.length, seg: trips.filter((t) => covOf(t) === 'seg').length,
    temp: trips.filter((t) => covOf(t) === 'temp').length, ambos: trips.filter((t) => covOf(t) === 'ambos').length,
  }), [trips])

  return (
    <div>
      <PageHead crumb={['SIMON MIPS', 'Operaciones', 'Vista general']} title="Vista general"
        sub="Todos los viajes declarados. La columna Temperatura es nueva y se lee de SIMON 4.0."
        right={<>
          <div className="search" style={{ width: 240 }}><Icon name="search" /><input className="input" placeholder="Viaje, cliente o patente" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <Link to="/mips/declarar" className="btn primary"><Icon name="plus" size={14} />Declarar nuevo viaje</Link>
        </>} />

      <div className="grid g2 mb16">
        <MenuTag path="MIPS › Operaciones › Vista general" kind="CAMBIA" />
        <MenuTag path="Columna Temperatura" kind="NUEVO" />
      </div>

      <div className="card">
        <div className="card-head">
          <div className="filters">
            {COVS.map(([k, l]) => (
              <button key={k} className={`fchip ${cov === k ? 'on' : ''}`} onClick={() => setCov(k)}>{l} <b>{counts[k]}</b></button>
            ))}
          </div>
          <span className="xs muted">Estado: Activo, Activo con seguimiento</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Viaje</th><th>Cliente</th><th>Mercadería</th><th>Origen → destino</th><th className="hl">Cobertura</th><th>Unidad</th><th>Transportista</th><th>Nivel de riesgo</th><th className="hl">Temperatura</th><th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} className="click" onClick={() => nav(`/simon/viajes/${t.id}`)} style={t.id === hl ? { background: 'var(--brand-50)' } : undefined}>
                  <td className="mono b nowrap">{t.id}{t.isNew && <span className="chip new" style={{ marginLeft: 6 }}>NUEVO</span>}</td>
                  <td className="b">{t.client}</td>
                  <td>{t.merch}</td>
                  <td className="small nowrap">{t.from} → {t.to}</td>
                  <td><Coverage trip={t} /></td>
                  <td className="mono small">{t.unit}</td>
                  <td className="small">{t.carrier || '—'}</td>
                  <td><RiskPill risk={t.risk} /></td>
                  <td>
                    {t.notReady ? <span className="pill p-amber"><span className="d" />No listo · sin sensor</span>
                      : t.value == null && t.tempMode ? <span className="pill p-gray"><span className="d" />Esperando salida</span>
                      : <TempValue state={t.temp} value={t.value} />}
                  </td>
                  <td><span className="link green small">Ver</span></td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={10} className="empty">No hay viajes con ese filtro.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <div className="xs muted mt12">Las columnas en verde son nuevas. Un viaje solo de seguridad muestra «Sin control» en temperatura; uno solo de temperatura muestra «No contratado» en nivel de riesgo. Datos de ejemplo.</div>
    </div>
  )
}
