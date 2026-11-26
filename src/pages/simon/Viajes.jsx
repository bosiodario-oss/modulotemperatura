import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { PageHead, MenuTag, Coverage, RiskPill, TempValue, Modal } from '../../components/ui'
import Icon from '../../components/Icons'
import './operacion.css'

const SENSOR = {
  reportando: ['Reportando', 'var(--brand-600)'],
  demora: ['Demora 12 min', '#c2410c'],
  sinreportes: ['Sin reportes 2 h 10', '#dc2626'],
  mar: ['En el mar, previsto', '#2563eb'],
}

const RISK_NOTE = (t) => t.segMode ? t.segNote : ''

export default function Viajes() {
  const { trips, toast } = useStore()
  const nav = useNavigate()
  const [estado, setEstado] = useState('activos')
  const [cov, setCov] = useState('todas')
  const [q, setQ] = useState('')
  const [tempF, setTempF] = useState(null)
  const [riskF, setRiskF] = useState(null)
  const [sel, setSel] = useState([])
  const [modal, setModal] = useState(null)

  const covOf = (t) => (t.segMode && t.tempMode ? 'ambos' : t.tempMode ? 'temp' : 'seg')

  const rows = useMemo(() => trips.filter((t) => {
    if (cov !== 'todas' && covOf(t) !== cov) return false
    if (estado === 'seguimiento' && !(t.incid > 0 || t.alarm)) return false
    if (tempF && t.temp !== tempF) return false
    if (riskF && t.risk !== riskF) return false
    if (q) {
      const s = q.toLowerCase()
      if (![t.id, t.client, t.unit, t.merch].some((x) => (x || '').toLowerCase().includes(s))) return false
    }
    return true
  }), [trips, cov, estado, q, tempF, riskF])

  const count = (fn) => trips.filter(fn).length
  const riskChips = [
    ['critico', 'Riesgo Crítico', 'p-red'], ['alto', 'alto', 'p-red'], ['medio', 'medio', 'p-amber'], ['bajo', 'bajo', 'p-normal'],
  ].map(([k, l, c]) => ({ k, l, c, n: count((t) => t.risk === k) })).filter((x) => x.n)
  const tempChips = [
    ['critico', 'crítico', 'p-crit'], ['prolongado', 'desvío prolongado', 'p-prol'], ['preventivo', 'preventivo', 'p-prev'],
    ['fuera', 'fuera de rango', 'p-fuera'], ['sinreportes', 'sin reportes', 'p-dashed'],
  ].map(([k, l, c]) => ({ k, l, c, n: count((t) => t.temp === k) })).filter((x) => x.n)
  const covChips = [['seg', 'solo seguridad'], ['temp', 'solo temperatura'], ['ambos', 'seguridad + temperatura']]
    .map(([k, l]) => ({ k, l, n: count((t) => covOf(t) === k) }))

  const toggleSel = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  return (
    <div>
      <PageHead
        crumb={['Operación', 'Viajes']}
        title="Viajes"
        sub="Registro, actualización y modificación de Viaje"
        right={<>
          <div style={{ width: 300 }}><MenuTag path="SIMON 4.0 › Operación › Viajes" kind="CAMBIA" /></div>
          <Link to="/simon/viajes/nuevo" className="btn primary"><Icon name="plus" size={14} />Nuevo viaje</Link>
        </>}
      />

      <div className="card">
        <div className="card-body">
          <div className="row gap12 wrap">
            <div className="row gap8">
              <span className="lbl">Estado</span>
              <select className="select" style={{ width: 210 }} value={estado} onChange={(e) => setEstado(e.target.value)}>
                <option value="activos">Activo, Activo con Seguimiento</option>
                <option value="seguimiento">Solo con seguimiento</option>
              </select>
            </div>
            <div className="row gap8">
              <span className="lbl">Cobertura</span>
              <select className="select" style={{ width: 200 }} value={cov} onChange={(e) => setCov(e.target.value)}>
                <option value="todas">Todas</option>
                <option value="seg">Solo seguridad</option>
                <option value="temp">Solo temperatura</option>
                <option value="ambos">Seguridad + temperatura</option>
              </select>
            </div>
            <div className="search grow" style={{ minWidth: 220, maxWidth: 340 }}>
              <Icon name="search" />
              <input className="input" placeholder="Buscar viaje, cliente o patente" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            {(tempF || riskF || q || cov !== 'todas' || estado !== 'activos') && (
              <button className="link" onClick={() => { setTempF(null); setRiskF(null); setQ(''); setCov('todas'); setEstado('activos') }}>Limpiar filtros</button>
            )}
          </div>

          <div className="row gap8 mt16 wrap">
            <button className="btn primary" disabled={!sel.length} onClick={() => setModal('fin')}>Finalizar Viajes{sel.length ? ` (${sel.length})` : ''}</button>
            <button className="btn primary" disabled={!sel.length} onClick={() => setModal('del')}>Delegar</button>
            <Link to="/simon/centro-control" className="btn dark">Abrir Centro de Control</Link>
          </div>

          <div className="col mt16" style={{ gap: 7 }}>
            <div className="sum-row">
              <span className="lbl2">Niveles de Riesgo Vigentes:</span>
              {riskChips.map((c) => (
                <span key={c.k} className={`cnt pill ${c.c} ${riskF && riskF !== c.k ? 'off' : ''}`} onClick={() => setRiskF(riskF === c.k ? null : c.k)}>{c.n} {c.l}</span>
              ))}
            </div>
            <div className="sum-row">
              <span className="lbl2">Temperatura:</span>
              {tempChips.map((c) => (
                <span key={c.k} className={`cnt pill ${c.c} ${tempF && tempF !== c.k ? 'off' : ''}`} onClick={() => setTempF(tempF === c.k ? null : c.k)}>{c.n} {c.l}</span>
              ))}
            </div>
            <div className="sum-row">
              <span className="lbl2">Cobertura:</span>
              {covChips.map((c) => (
                <span key={c.k} className={`cnt chip ${c.k === 'ambos' ? 'cov' : c.k === 'temp' ? 'cov-temp' : 'cov-seg'} ${cov !== 'todas' && cov !== c.k ? 'off' : ''}`} onClick={() => setCov(cov === c.k ? 'todas' : c.k)}>{c.n} {c.l}</span>
              ))}
            </div>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 30 }} />
                <th>ID</th><th>Cliente</th><th>Mercadería</th>
                <th className="hl">Cobertura</th>
                <th>Unidad</th><th>Nivel de riesgo</th>
                <th className="hl">Temperatura</th><th className="hl">Sensor T°</th><th className="hl">Incid. T°</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => {
                const sn = SENSOR[t.sensor]
                return (
                  <tr key={t.id} className="click" onClick={() => nav(`/simon/viajes/${t.id}`)}>
                    <td onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" checked={sel.includes(t.id)} onChange={() => toggleSel(t.id)} style={{ accentColor: 'var(--brand)' }} />
                    </td>
                    <td className="mono b">{t.id.replace('V-', '')}{t.isNew && <span className="chip new" style={{ marginLeft: 6 }}>NUEVO</span>}</td>
                    <td className="b">{t.client}</td>
                    <td>{t.merch}</td>
                    <td><Coverage trip={t} /></td>
                    <td className="b nowrap">{t.unit}</td>
                    <td>
                      <RiskPill risk={t.risk} />
                      {RISK_NOTE(t) && <div className="xs muted mt4">{RISK_NOTE(t)}</div>}
                    </td>
                    <td><TempValue state={t.temp} value={t.value} /></td>
                    <td>{sn ? <span className="sensor-st" style={{ color: sn[1] }}>{t.sensor === 'sinreportes' ? `Sin reportes 2 h 10` : sn[0]}</span> : <span className="sensor-st muted">▪ —</span>}</td>
                    <td className="small">{t.tempMode ? (t.incid ? `${t.incid} abierto` : '0') : '—'}</td>
                    <td><Link to={`/simon/viajes/${t.id}`} className="link green" onClick={(e) => e.stopPropagation()}>Ver</Link></td>
                  </tr>
                )
              })}
              {!rows.length && <tr><td colSpan={11}><div className="empty">No hay viajes con esos filtros.</div></td></tr>}
            </tbody>
          </table>
        </div>
        <div className="xs muted" style={{ padding: '12px 18px', borderTop: '1px solid var(--line-2)' }}>
          Las columnas en verde son nuevas. Un viaje solo de seguridad muestra «Sin control» en temperatura; uno solo de temperatura muestra «No contratado» en nivel de riesgo. {rows.length} de {trips.length} viajes. Datos de ejemplo.
        </div>
      </div>

      {modal && (
        <Modal
          title={modal === 'fin' ? 'Finalizar viajes' : 'Delegar viajes'}
          sub={sel.join(' · ')}
          onClose={() => setModal(null)}
          footer={<>
            <button className="btn" onClick={() => setModal(null)}>Cancelar</button>
            <button className="btn primary" onClick={() => {
              toast(modal === 'fin' ? `${sel.length} viaje(s) finalizados. Los que llevan frío generan su informe.` : `${sel.length} viaje(s) delegados.`)
              setSel([]); setModal(null)
            }}>{modal === 'fin' ? 'Finalizar' : 'Delegar'}</button>
          </>}
        >
          {modal === 'fin' ? (
            <div className="notice green">Al finalizar un viaje con control de temperatura, SIMON genera el informe del viaje (versión 1). Si después llegan datos del mar, sale una versión nueva y la anterior se conserva.</div>
          ) : (
            <div className="field">
              <label>Delegar a</label>
              <select className="select">
                <option>Martín Quinteiro · puesto Temperatura</option>
                <option>Diego Ferreyra · puesto Seguridad</option>
                <option>Sofía Herrera · puesto Mixto (tarde)</option>
              </select>
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
