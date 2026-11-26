import { useState } from 'react'
import { useStore } from '../../store/Store'
import { PageHead, Seg, Kpi, Modal, MenuTag } from '../../components/ui'
import Icon from '../../components/Icons'
import { CLIENTS } from '../../data/mock'
import './config.css'

const PUESTOS = {
  Mixto: { color: '#16a34a', text: 'Atiende seguridad y temperatura asistida de sus clientes. Ve también los automáticos, sin atenderlos.' },
  Seguridad: { color: '#1e3a8a', text: 'Solo alarmas de seguridad. La temperatura la ve en la fila, pero no le entra a la cola.' },
  Temperatura: { color: '#0b1220', text: 'Solo desvíos de temperatura asistida, de punta a punta. Ideal para carga delicada.' },
}

function Load({ n }) {
  const max = 70
  const c = n === 0 ? '#cbd5e1' : n < 40 ? '#2563eb' : n <= 60 ? '#16a34a' : '#ef4444'
  return (
    <div className="row gap8">
      <div className="load">
        <span className="zone" style={{ left: `${(40 / max) * 100}%`, width: `${(20 / max) * 100}%` }} />
        <span className="bar" style={{ width: `${Math.min(100, (n / max) * 100)}%`, background: c }} />
      </div>
      <span className="small b" style={{ color: n > 60 ? '#b91c1c' : undefined }}>{n}</span>
    </div>
  )
}

export default function Puestos() {
  const { operators, setOperators, toast } = useStore()
  const [edit, setEdit] = useState(null)
  const online = operators.filter((o) => o.online)
  const live = online.reduce((a, o) => a + o.live, 0)

  const setPuesto = (id, puesto) => {
    setOperators((os) => os.map((o) => (o.id === id ? { ...o, puesto } : o)))
    const o = operators.find((x) => x.id === id)
    toast(`${o.name} pasa al puesto ${puesto}. Su Centro de Control se ajusta al próximo refresco.`)
  }
  const saveClients = (id, clients) => {
    setOperators((os) => os.map((o) => (o.id === id ? { ...o, clients } : o)))
    toast('Clientes asignados actualizados.')
    setEdit(null)
  }

  return (
    <div>
      <PageHead crumb={['Usuarios', 'Puestos de operador']} title="Puestos de operador"
        sub="Cada operador trabaja en un puesto Mixto, Seguridad o Temperatura, con 40 a 60 viajes en vivo de sus clientes asignados." />
      <div className="mb16"><MenuTag path="SIMON 4.0 › Usuarios › Puestos de operador" /></div>

      <div className="grid g4 mb16">
        <Kpi k="Operadores en línea" v={`${online.length} de ${operators.length}`} s="Turno mañana" />
        <Kpi k="Viajes en vivo" v={live} s="Repartidos entre los puestos activos" />
        <Kpi k="Carga promedio" v={online.length ? Math.round(live / online.length) : 0} s="Objetivo: 40 a 60 por puesto" vCls="txt-green" />
        <Kpi k="Fuera de objetivo" v={online.filter((o) => o.live > 60 || o.live < 40).length} s="Puestos por debajo o por encima" vCls="txt-amber" />
      </div>

      <div className="grid g3 mb16">
        {Object.entries(PUESTOS).map(([k, p]) => (
          <div key={k} className="card pad">
            <div className="row gap8"><span className="dotc" style={{ background: p.color, width: 10, height: 10 }} /><b>Puesto {k}</b><span className="xs muted" style={{ marginLeft: 'auto' }}>{operators.filter((o) => o.puesto === k).length} operadores</span></div>
            <div className="small muted mt8">{p.text}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <table className="table">
          <thead><tr><th>Operador</th><th>Puesto</th><th>Turno</th><th>Clientes asignados</th><th>Viajes en vivo · objetivo 40–60</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {operators.map((o) => (
              <tr key={o.id}>
                <td><span className="row gap8"><span className="avatar" style={{ background: PUESTOS[o.puesto].color, color: '#fff' }}>{o.initials}</span><b>{o.name}</b></span></td>
                <td><Seg options={Object.keys(PUESTOS)} value={o.puesto} onChange={(v) => setPuesto(o.id, v)} /></td>
                <td className="small">{o.turno}</td>
                <td>
                  <div className="row gap4 wrap" style={{ maxWidth: 320 }}>
                    {o.clients.slice(0, 3).map((c) => <span key={c} className="chip auto">{c}</span>)}
                    {o.clients.length > 3 && <span className="chip cov">+{o.clients.length - 3}</span>}
                  </div>
                </td>
                <td>{o.online ? <Load n={o.live} /> : <span className="xs muted">Fuera de turno</span>}</td>
                <td>{o.online ? <span className="pill p-normal"><span className="d" />En línea</span> : <span className="pill p-gray">Desconectado</span>}</td>
                <td><button className="btn sm" onClick={() => setEdit(o)}><Icon name="users" size={13} />Clientes</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="xs muted mt12">El operador ve en el Centro de Control todos los viajes de sus clientes: con y sin frío, asistidos y automáticos. Los automáticos no entran en su cola «Para atender ahora».</div>

      {edit && <ClientsModal op={edit} onClose={() => setEdit(null)} onSave={saveClients} />}
    </div>
  )
}

function ClientsModal({ op, onClose, onSave }) {
  const [sel, setSel] = useState(op.clients)
  const toggle = (n) => setSel((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n]))
  return (
    <Modal title={`Clientes de ${op.name}`} sub={`Puesto ${op.puesto} · ${op.turno}`} onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancelar</button><button className="btn primary" onClick={() => onSave(op.id, sel)}>Guardar</button></>}>
      <div className="col gap8">
        {CLIENTS.map((c) => {
          const svc = [c.service.seg && 'Seg. asistida', c.service.temp && `Temp. ${c.service.temp === 'asistida' ? 'asistida' : 'automática'}`].filter(Boolean).join(' · ')
          return (
            <label key={c.id} className="check row between" style={{ padding: '6px 0', borderBottom: '1px solid var(--line-2)' }}>
              <span className="row gap8"><input type="checkbox" checked={sel.includes(c.name)} onChange={() => toggle(c.name)} /><b className="small">{c.name}</b></span>
              <span className="xs muted">{svc}</span>
            </label>
          )
        })}
      </div>
    </Modal>
  )
}
