import { useMemo, useState } from 'react'
import { useStore } from '../../store/Store'
import { PageHead, Modal, Field, MenuTag } from '../../components/ui'
import Icon from '../../components/Icons'
import { CLIENTS } from '../../data/mock'
import './config.css'

const DESTS = ['Cualquiera', 'Argentina', 'Brasil', 'Chile', 'China', 'España', 'Estados Unidos', 'Países Bajos', 'Perú', 'Uruguay']
const GENERIC = ['Cualquiera', 'Cualquier otro']
const f = (v) => String(v).replace('.', ',')

// Manda la más específica: cliente + mercadería + destino › cliente + mercadería › perfil por defecto del catálogo
function resolve(rules, catalog, client, merch, dest) {
  const mine = rules.filter((r) => r.client === client && r.merch === merch)
  const exact = mine.find((r) => r.dest === dest)
  if (exact) return { level: 1, rule: exact }
  const any = mine.find((r) => GENERIC.includes(r.dest))
  if (any) return { level: 2, rule: any }
  const cat = catalog.find((m) => m.name === merch)
  return { level: 3, profile: cat?.profile || null }
}

export default function MercaderiasCliente() {
  const { rules, setRules, catalog, profiles, toast } = useStore()
  const [client, setClient] = useState('c3')
  const [edit, setEdit] = useState(null)
  const mine = rules.filter((r) => r.client === client)
  const merchs = useMemo(() => [...new Set(mine.map((r) => r.merch))], [mine])
  const [tMerch, setTMerch] = useState('Salmón')
  const [tDest, setTDest] = useState('Perú')
  const testMerch = merchs.includes(tMerch) ? tMerch : merchs[0] || catalog[0].name
  const res = resolve(rules, catalog, client, testMerch, tDest)
  const resProfile = profiles.find((p) => p.id === (res.rule ? res.rule.profile : res.profile))
  const cname = CLIENTS.find((c) => c.id === client)?.name

  const save = (r) => {
    setRules((rs) => (rs.some((x) => x.id === r.id) ? rs.map((x) => (x.id === r.id ? r : x)) : [...rs, r]))
    toast(`Regla guardada: ${r.merch} → ${r.dest}.`)
    setEdit(null)
  }
  const remove = (r) => { setRules((rs) => rs.filter((x) => x.id !== r.id)); toast(`Regla ${r.merch} → ${r.dest} eliminada.`); setEdit(null) }

  // ordenar: por mercadería, y adentro lo específico primero
  const sorted = [...mine].sort((a, b) => a.merch.localeCompare(b.merch) || (GENERIC.includes(a.dest) ? 1 : 0) - (GENERIC.includes(b.dest) ? 1 : 0))

  return (
    <div>
      <PageHead crumb={['Clientes', cname, 'Mercaderías']} title="Mercaderías del cliente"
        sub="Cuáles usa cada cliente y su control de temperatura, como dice el PBI. Nuevo: la regla también puede depender del destino."
        right={<>
          <select className="select" style={{ width: 220 }} value={client} onChange={(e) => setClient(e.target.value)}>
            {CLIENTS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button className="btn primary" onClick={() => setEdit({ id: 'r' + Date.now(), client, merch: catalog.find((m) => m.frio)?.name, dest: 'Cualquiera', profile: profiles[0].id, note: 'Sin cambios al perfil', luz: true, hum: false, src: 'SIMON', isNew: true })}><Icon name="plus" size={14} />Agregar regla</button>
        </>} />

      <div className="mb16"><MenuTag path="SIMON 4.0 › Clientes › Mercaderías" kind="CAMBIA" /></div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 340px', alignItems: 'start' }}>
        <div className="card">
          <table className="table">
            <thead><tr><th>Mercadería</th><th className="hl">Destino</th><th>Perfil térmico</th><th>Luz</th><th>Humedad</th><th>Cambios al perfil</th><th>Origen</th><th /></tr></thead>
            <tbody>
              {sorted.map((r) => {
                const p = profiles.find((x) => x.id === r.profile)
                return (
                  <tr key={r.id} className="click" onClick={() => setEdit(r)}>
                    <td><b>{r.merch}</b></td>
                    <td>{GENERIC.includes(r.dest) ? <span className="muted">{r.dest}</span> : <span className="chip cov">{r.dest}</span>}</td>
                    <td>{p ? <div><b>{p.name}</b><div className="xs muted">{f(p.min)}° a {f(p.max)}°</div></div> : <span className="chip auto">Sin control de temperatura</span>}</td>
                    <td>{p ? (r.luz ? 'Sí' : 'No') : '—'}</td>
                    <td>{p ? (r.hum ? 'Sí' : 'No') : '—'}</td>
                    <td className={r.changed ? 'txt-amber b small' : 'muted small'}>{r.note}</td>
                    <td><span className="xs muted">desde {r.src}</span></td>
                    <td><Icon name="chevron" size={14} style={{ color: 'var(--muted-2)' }} /></td>
                  </tr>
                )
              })}
              {!sorted.length && <tr><td colSpan={8}><div className="empty">Este cliente todavía no tiene mercaderías con regla. Si un viaje no encuentra regla, SIMON propone el perfil general del catálogo y pide aprobación.</div></td></tr>}
            </tbody>
          </table>
        </div>

        <div className="col gap12">
          <div className="card">
            <div className="card-head"><div className="card-title">Probador: ¿qué regla aplica?</div></div>
            <div className="card-body col gap12">
              <div className="grid g2" style={{ gap: 8 }}>
                <Field label="Mercadería">
                  <select className="select" value={testMerch} onChange={(e) => setTMerch(e.target.value)}>
                    {(merchs.length ? merchs : catalog.map((m) => m.name)).map((m) => <option key={m}>{m}</option>)}
                  </select>
                </Field>
                <Field label="Destino">
                  <select className="select" value={tDest} onChange={(e) => setTDest(e.target.value)}>{DESTS.filter((d) => d !== 'Cualquiera').map((d) => <option key={d}>{d}</option>)}</select>
                </Field>
              </div>
              <div className={'rulecard ' + (res.level === 1 ? 'hl' : res.level === 2 ? 'blue' : '')}>
                <div className="xs muted b">Aplica</div>
                <div className="b mt4" style={{ fontSize: 14 }}>{resProfile ? resProfile.name : 'Sin control de temperatura'}</div>
                {resProfile && <div className="xs muted">{f(resProfile.min)}° a {f(resProfile.max)}° · riesgo {f(resProfile.riesgoFrio)}° / {f(resProfile.riesgoCalor)}°</div>}
                <div className="small mt8">
                  {res.level === 1 && <>Regla específica de <b>{cname}</b> para <b>{testMerch}</b> con destino <b>{tDest}</b>.</>}
                  {res.level === 2 && <>No hay regla para {tDest}: usa la de <b>{testMerch}</b> con destino <b>{res.rule.dest.toLowerCase()}</b>.</>}
                  {res.level === 3 && <>El cliente no tiene regla: SIMON propone el <b>perfil por defecto del catálogo</b> y pide aprobación antes de arrancar el control.</>}
                </div>
                {res.rule?.changed && <div className="xs txt-amber b mt4">{res.rule.note}</div>}
              </div>
              <div className="col gap4">
                {[['Cliente + mercadería + destino', 1], ['Cliente + mercadería, cualquier destino', 2], ['Perfil por defecto del catálogo', 3]].map(([t, n]) => (
                  <div key={n} className="row small" style={{ opacity: res.level === n ? 1 : .5 }}>
                    <span className="avatar" style={{ width: 20, height: 20, fontSize: 10, background: res.level === n ? 'var(--brand)' : 'var(--line)', color: res.level === n ? '#fff' : 'var(--ink-2)' }}>{n}</span>
                    <span className={res.level === n ? 'b' : ''}>{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="notice green">Manda la regla más específica. Los campos son los del PBI (perfil, luz, humedad); se suman el destino y los umbrales de posible siniestro, que vienen del perfil.</div>
        </div>
      </div>

      {edit && <RuleModal r={edit} catalog={catalog} profiles={profiles} onClose={() => setEdit(null)} onSave={save} onDelete={remove} />}
    </div>
  )
}

function RuleModal({ r, catalog, profiles, onClose, onSave, onDelete }) {
  const [d, setD] = useState({ ...r, profile: r.profile ?? '' })
  const p = profiles.find((x) => x.id === d.profile)
  const submit = () => {
    const { isNew, ...rest } = d
    const changed = rest.note && rest.note !== 'Sin cambios al perfil' && rest.note !== 'No necesita frío'
    onSave({ ...rest, profile: rest.profile || null, note: rest.profile ? rest.note || 'Sin cambios al perfil' : 'No necesita frío', changed: !!(rest.profile && changed) })
  }
  return (
    <Modal title={r.isNew ? 'Nueva regla de temperatura' : `${r.merch} → ${r.dest}`} sub="Si hay regla por destino, manda sobre la de «Cualquiera»." onClose={onClose}
      footer={<>
        {!r.isNew && <button className="btn ghost-danger" style={{ marginRight: 'auto' }} onClick={() => onDelete(r)}>Eliminar regla</button>}
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className="btn primary" onClick={submit}>Guardar regla</button>
      </>}>
      <div className="col gap12">
        <div className="grid g2" style={{ gap: 10 }}>
          <Field label="Mercadería (del catálogo)">
            <select className="select" value={d.merch} onChange={(e) => setD({ ...d, merch: e.target.value })}>
              {[...new Set([d.merch, ...catalog.map((m) => m.name)])].map((m) => <option key={m}>{m}</option>)}
            </select>
          </Field>
          <Field label="Destino · NUEVO">
            <select className="select" value={d.dest} onChange={(e) => setD({ ...d, dest: e.target.value })}>
              {[...new Set([d.dest, ...DESTS])].map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Perfil térmico">
          <select className="select" value={d.profile} onChange={(e) => setD({ ...d, profile: e.target.value })}>
            <option value="">Sin control de temperatura</option>
            {profiles.map((x) => <option key={x.id} value={x.id}>{x.name} · {f(x.min)}° a {f(x.max)}°</option>)}
          </select>
        </Field>
        {p && <>
          <div className="row gap16">
            <label className="check small"><input type="checkbox" checked={d.luz} onChange={(e) => setD({ ...d, luz: e.target.checked })} />Controlar luz (aperturas)</label>
            <label className="check small"><input type="checkbox" checked={d.hum} onChange={(e) => setD({ ...d, hum: e.target.checked })} />Controlar humedad</label>
          </div>
          <Field label="Cambios al perfil para esta regla" hint="Ej.: «rojo a los 45 min por calor». Dejalo en «Sin cambios al perfil» si usa el perfil tal cual.">
            <input className="input" value={d.note} onChange={(e) => setD({ ...d, note: e.target.value })} />
          </Field>
        </>}
      </div>
    </Modal>
  )
}
