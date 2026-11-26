import { useState } from 'react'
import { useStore } from '../../store/Store'
import { PageHead, Seg, MenuTag } from '../../components/ui'
import Icon from '../../components/Icons'
import { NOTIFY_ROLES, SERVICE_TIMES, CLIENTS } from '../../data/mock'
import './config.css'

const CELL = ['–', '@', 'WA', '2']
const CELL_TITLE = ['Nada', 'Correo', 'WhatsApp', 'Correo y WhatsApp']

export default function Avisos() {
  const { notify, setNotify, toast } = useStore()
  const [client, setClient] = useState('c3')
  const [mode, setMode] = useState('asistida')
  const [changes, setChanges] = useState(0)
  const auto = mode === 'automatica'
  const cname = CLIENTS.find((c) => c.id === client)?.name

  // En automática nadie de Assistcargo opera: solo el cliente (y siniestros si contrató la gestión)
  const enabled = (ev, role) => !auto || role === 'CL' || (ev.k === 'siniestro' && (role === 'SU' || role === 'AS'))

  const cycle = (gi, ei, role) => {
    setNotify((n) => n.map((g, i) => i !== gi ? g : { ...g, items: g.items.map((it, j) => j !== ei ? it : { ...it, v: { ...it.v, [role]: (it.v[role] + 1) % 4 } }) }))
    setChanges((c) => c + 1)
  }

  return (
    <div>
      <PageHead crumb={['Notificaciones', 'Avisos de temperatura', cname]} title="Quién se entera de qué"
        sub="Tocá una celda para cambiar el canal: nada, correo, WhatsApp o los dos."
        right={<>
          <select className="select" style={{ width: 200 }} value={client} onChange={(e) => setClient(e.target.value)}>
            {CLIENTS.filter((c) => c.service.temp).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <Seg options={[['automatica', 'Temp. automática'], ['asistida', 'Temp. asistida']]} value={mode} onChange={setMode} />
        </>} />
      <div className="mb16"><MenuTag path="SIMON 4.0 › Notificaciones › Avisos de temperatura" /></div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 300px', alignItems: 'start' }}>
        <div className="card">
          <div className="card-head">
            <div className="row gap16 small">
              <span className="row gap4"><span className="ncell v1" style={{ width: 26, height: 22 }}>@</span>Correo</span>
              <span className="row gap4"><span className="ncell v2" style={{ width: 26, height: 22 }}>WA</span>WhatsApp</span>
              <span className="row gap4"><span className="ncell v3" style={{ width: 26, height: 22 }}>2</span>Los dos</span>
            </div>
            <div className="row gap8">
              {changes > 0 && <span className="xs muted">{changes} cambio{changes > 1 ? 's' : ''} sin guardar</span>}
              <button className="btn primary sm" disabled={!changes} onClick={() => { toast(`Avisos de ${cname} guardados (${auto ? 'temperatura automática' : 'temperatura asistida'}).`); setChanges(0) }}>Guardar</button>
            </div>
          </div>
          {auto && <div className="notice amber" style={{ margin: '12px 16px 0' }}>Temperatura automática: nadie de Assistcargo opera el desvío. El aviso va directo al cliente y se verifica que llegue. Solo el posible siniestro llega al supervisor y al área de siniestros, si el cliente contrató la gestión.</div>}
          <table className="table" style={{ marginTop: 4 }}>
            <thead>
              <tr>
                <th style={{ width: '34%' }} />
                {NOTIFY_ROLES.map((r) => (
                  <th key={r.k} style={{ textAlign: 'center', background: 'transparent' }}>
                    <div className="rolehead"><span className="avatar" style={{ background: r.color + '1f', color: r.color }}>{r.k}</span>{r.name}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {notify.map((g, gi) => [
                <tr key={g.group}><td colSpan={NOTIFY_ROLES.length + 1} style={{ background: 'var(--surface-2)', fontSize: 10.5, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--muted)', padding: '8px 12px' }}>{g.group}</td></tr>,
                ...g.items.map((ev, ei) => (
                  <tr key={ev.k}>
                    <td>
                      <span className="row gap8">
                        <span className="dotc" style={ev.ring ? { background: '#fff', border: `2px solid ${ev.ring}`, width: 10, height: 10 } : { background: ev.dot, width: 10, height: 10 }} />
                        <span className="b small">{ev.name}</span>
                      </span>
                    </td>
                    {NOTIFY_ROLES.map((r) => {
                      const on = enabled(ev, r.k)
                      const v = on ? ev.v[r.k] : 0
                      return (
                        <td key={r.k} style={{ textAlign: 'center', padding: '7px 4px' }}>
                          <button className={`ncell v${v}`} disabled={!on} title={on ? `${r.name}: ${CELL_TITLE[v]}` : 'No aplica en temperatura automática'} onClick={() => cycle(gi, ei, r.k)}>{CELL[v]}</button>
                        </td>
                      )
                    })}
                  </tr>
                )),
              ])}
            </tbody>
          </table>
        </div>

        <div className="col gap12">
          <div className="card dark pad" style={{ opacity: auto ? .55 : 1 }}>
            <div className="b" style={{ fontSize: 15 }}>Si nadie confirma</div>
            <div className="xs mt4" style={{ color: '#94a3b8' }}>Para rojo, negro, sin reportes y sin reconexión. Cada aviso trae un botón «Recibido».</div>
            {auto ? (
              <div className="small mt12" style={{ color: '#cbd5e1' }}>En automática no hay escalera: si un aviso no llega, reintenta por otro canal y otro contacto. Si igual falla, queda marcado en el Centro de Control y en el informe.</div>
            ) : (
              <div className="mt8">
                {[
                  ['#16a34a', 'Al instante', 'Los que marca la matriz'],
                  ['#eab308', 'Sin «Recibido»: negro 5 min · rojo 15 min', 'Supervisor de guardia, por WhatsApp. Solo en temperatura asistida.'],
                  ['#ef4444', 'Sin «Recibido»: negro 15 min · rojo 30 min', 'Gerente técnico y contacto de escalamiento del cliente'],
                ].map(([c, h, s], i) => (
                  <div key={i} className="esc">
                    <span className="n" style={{ background: c, color: i === 1 ? '#0b1220' : '#fff' }}>{i + 1}</span>
                    <div><div className="b small">{h}</div><div className="xs mt4" style={{ color: '#94a3b8' }}>{s}</div></div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card pad">
            <div className="b" style={{ fontSize: 14 }}>Plazos del servicio</div>
            <div className="mt8">
              {SERVICE_TIMES.map(([k, v]) => (
                <div key={k} className="row between small" style={{ padding: '8px 0', borderBottom: '1px solid var(--line-2)' }}>
                  <span className="muted">{k}</span><b>{v}</b>
                </div>
              ))}
            </div>
            <div className="xs muted mt8">Estándar inicial, a discusión interna. Se puede cambiar por cliente, mercadería, destino o servicio: manda el más específico.</div>
          </div>

          <div className="notice gray row gap8"><Icon name="refresh" size={14} />En todos los servicios, si un aviso no llega, reintenta por otro canal.</div>
        </div>
      </div>
    </div>
  )
}
