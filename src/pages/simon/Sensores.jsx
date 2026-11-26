import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { PageHead, Modal, Field, Seg, Kpi, MenuTag } from '../../components/ui'
import Icon from '../../components/Icons'
import './config.css'

const STATUS = {
  reportando: ['Reportando', 'p-normal'],
  demora: ['Demora', 'p-amber'],
  sinreportes: ['Sin reportes', 'p-red'],
  mar: ['En el mar, previsto', 'p-blue'],
  disponible: ['Disponible', 'p-gray'],
}
const BRANDS = { Tive: ['Solo 5G'], Sensitech: ['TempTale GEO', 'TempTale Ultra'], Emerson: ['GO Real-Time'], Otra: ['Integración genérica'] }
const battColor = (b) => (b < 20 ? '#ef4444' : b < 45 ? '#f59e0b' : '#16a34a')

export default function Sensores() {
  const { sensors, setSensors, trips, toast } = useStore()
  const [brand, setBrand] = useState('todas')
  const [st, setSt] = useState('todos')
  const [q, setQ] = useState('')
  const [modal, setModal] = useState(false)

  const rows = useMemo(() => sensors.filter((s) =>
    (brand === 'todas' || s.brand === brand) && (st === 'todos' || s.status === st) &&
    (s.id + ' ' + (s.trip || '') + ' ' + s.model).toLowerCase().includes(q.toLowerCase())), [sensors, brand, st, q])
  const count = (k) => sensors.filter((s) => s.status === k).length

  const freeTrips = trips.filter((t) => t.tempMode && !sensors.some((s) => s.trip === t.id))

  const add = (s) => {
    setSensors((ss) => [s, ...ss])
    toast(s.trip ? `Sensor ${s.id} cargado y asignado a ${s.trip}.` : `Sensor ${s.id} cargado. Queda disponible en stock.`)
    setModal(false)
  }
  const release = (id) => { setSensors((ss) => ss.map((s) => (s.id === id ? { ...s, trip: null, status: 'disponible', last: '—' } : s))); toast(`Sensor ${id} liberado.`) }

  return (
    <div>
      <PageHead crumb={['Recursos', 'Sensores de temperatura']} title="Sensores de temperatura"
        sub="De cualquier marca integrada: Tive, Sensitech, Emerson u otras. Lo puede cargar el cliente, el coordinador u Operaciones."
        right={<button className="btn primary" onClick={() => setModal(true)}><Icon name="plus" size={14} />Cargar sensor</button>} />
      <div className="mb16"><MenuTag path="SIMON 4.0 › Recursos › Sensores de temperatura" /></div>

      <div className="grid g6 mb16">
        <Kpi k="Sensores" v={sensors.length} s={`${new Set(sensors.map((s) => s.brand)).size} marcas`} />
        <Kpi k="Reportando" v={count('reportando')} vCls="txt-green" s="En viaje, al día" />
        <Kpi k="Con demora" v={count('demora')} vCls="txt-amber" s="Llegan tarde los datos" />
        <Kpi k="Sin reportes" v={count('sinreportes')} vCls="txt-red" s="Se avisa como un desvío" />
        <Kpi k="En el mar" v={count('mar')} vCls="txt-blue" s="Sin señal, previsto" />
        <Kpi k="Disponibles" v={count('disponible')} s={`${sensors.filter((s) => s.battery < 20).length} con batería baja`} />
      </div>

      <div className="card">
        <div className="card-head wrap">
          <div className="row gap8 wrap">
            <div className="search" style={{ width: 230 }}><Icon name="search" /><input className="input" placeholder="ID, viaje o modelo" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <Seg options={[['todas', 'Todas las marcas'], 'Tive', 'Sensitech', 'Emerson']} value={brand} onChange={setBrand} />
          </div>
          <div className="filters">
            {[['todos', 'Todos', null], ...Object.entries(STATUS).map(([k, [l]]) => [k, l, k])].map(([k, l]) => (
              <button key={k} className={'fchip' + (st === k ? ' on' : '')} onClick={() => setSt(k)}>{l} <b>{k === 'todos' ? sensors.length : count(k)}</b></button>
            ))}
          </div>
        </div>
        <table className="table">
          <thead><tr><th>Sensor</th><th>Marca y modelo</th><th>Sondas</th><th>Viaje</th><th>Propiedad</th><th>Batería</th><th>Último reporte</th><th>Calibración</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {rows.map((s) => {
              const [l, c] = STATUS[s.status] || STATUS.disponible
              return (
                <tr key={s.id}>
                  <td className="mono b">{s.id}</td>
                  <td><b>{s.brand}</b> <span className="muted small">· {s.model}</span></td>
                  <td>{s.probes}</td>
                  <td>{s.trip ? <Link className="link" to={`/simon/viajes/${s.trip}`}>{s.trip}</Link> : <span className="muted">—</span>}</td>
                  <td className="small">{s.owner}</td>
                  <td><span className="row gap8"><span className="batt"><span style={{ width: `${s.battery}%`, background: battColor(s.battery) }} /></span><span className="small b" style={{ color: s.battery < 20 ? '#b91c1c' : undefined }}>{s.battery} %</span></span></td>
                  <td className="small">{s.last}</td>
                  <td className="small">hasta {s.calib}</td>
                  <td><span className={`pill ${c}`}><span className="d" />{l}</span></td>
                  <td>{s.trip && s.status !== 'mar' && <button className="btn sm" onClick={() => release(s.id)}>Liberar</button>}</td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan={10}><div className="empty">No hay sensores con esos filtros.</div></td></tr>}
          </tbody>
        </table>
      </div>
      <div className="xs muted mt12">Sin sensor asignado, el viaje queda «No listo». El sensor manda la hora de medición y la hora de recepción por separado: así se ven los datos que llegan tarde, por ejemplo después del mar.</div>

      {modal && <NewSensor trips={freeTrips} onClose={() => setModal(false)} onSave={add} />}
    </div>
  )
}

function NewSensor({ trips, onClose, onSave }) {
  const [d, setD] = useState({ brand: 'Tive', model: 'Solo 5G', id: '', probes: 1, owner: 'Assistcargo · alquiler', trip: '', calib: '11/2027' })
  const ok = d.id.trim().length >= 4
  return (
    <Modal title="Cargar sensor" sub="Cualquier marca integrada. Si lo asignás a un viaje, el viaje pasa a «Listo para salir»." onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancelar</button><button className="btn primary" disabled={!ok} onClick={() => onSave({ ...d, id: d.id.trim().toUpperCase(), probes: Number(d.probes), trip: d.trip || null, battery: 100, last: d.trip ? 'hace 1 min' : '—', status: d.trip ? 'reportando' : 'disponible' })}>Guardar sensor</button></>}>
      <div className="col gap12">
        <div className="grid g2" style={{ gap: 10 }}>
          <Field label="Marca">
            <select className="select" value={d.brand} onChange={(e) => setD({ ...d, brand: e.target.value, model: BRANDS[e.target.value][0] })}>{Object.keys(BRANDS).map((b) => <option key={b}>{b}</option>)}</select>
          </Field>
          <Field label="Modelo">
            <select className="select" value={d.model} onChange={(e) => setD({ ...d, model: e.target.value })}>{BRANDS[d.brand].map((m) => <option key={m}>{m}</option>)}</select>
          </Field>
          <Field label="ID del dispositivo"><input className="input mono" autoFocus placeholder="Ej.: TV-77920" value={d.id} onChange={(e) => setD({ ...d, id: e.target.value })} /></Field>
          <Field label="Sondas"><select className="select" value={d.probes} onChange={(e) => setD({ ...d, probes: e.target.value })}>{[1, 2, 3].map((n) => <option key={n} value={n}>{n} {n === 3 ? '(frente, medio, puerta)' : ''}</option>)}</select></Field>
          <Field label="Propiedad">
            <select className="select" value={d.owner} onChange={(e) => setD({ ...d, owner: e.target.value })}>
              {['Assistcargo · venta', 'Assistcargo · alquiler', 'Assistcargo · stock', 'Cliente'].map((o) => <option key={o}>{o}</option>)}
            </select>
          </Field>
          <Field label="Calibración vigente hasta"><input className="input" value={d.calib} onChange={(e) => setD({ ...d, calib: e.target.value })} /></Field>
        </div>
        <Field label="Asignar a un viaje (opcional)" hint="Solo viajes con temperatura que todavía no tienen sensor.">
          <select className="select" value={d.trip} onChange={(e) => setD({ ...d, trip: e.target.value })}>
            <option value="">Dejar en stock</option>
            {trips.map((t) => <option key={t.id} value={t.id}>{t.id} · {t.client} · {t.merch}</option>)}
          </select>
        </Field>
      </div>
    </Modal>
  )
}
