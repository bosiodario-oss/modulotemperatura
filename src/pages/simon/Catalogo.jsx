import { useMemo, useState } from 'react'
import { useStore } from '../../store/Store'
import { PageHead, Modal, Field, Seg, Kpi } from '../../components/ui'
import Icon from '../../components/Icons'
import './config.css'

const FAMILIES = ['Pescados', 'Mariscos', 'Carnes', 'Flores', 'Lácteos', 'Medicamentos', 'Frutas', 'General']
const f = (v) => String(v).replace('.', ',')

export default function Catalogo() {
  const { catalog, setCatalog, profiles, rules, toast } = useStore()
  const [q, setQ] = useState('')
  const [fam, setFam] = useState('Todas')
  const [orig, setOrig] = useState('todos')
  const [frio, setFrio] = useState('todos')
  const [edit, setEdit] = useState(null)

  const rows = useMemo(() => catalog.filter((m) =>
    (fam === 'Todas' || m.family === fam) && (orig === 'todos' || m.origin === orig) &&
    (frio === 'todos' || (frio === 'si' ? m.frio : !m.frio)) && m.name.toLowerCase().includes(q.toLowerCase())), [catalog, fam, orig, frio, q])

  const save = (m) => {
    setCatalog((c) => (c.some((x) => x.id === m.id) ? c.map((x) => (x.id === m.id ? m : x)) : [...c, m]))
    toast(`Mercadería «${m.name}» guardada en el catálogo.`)
    setEdit(null)
  }

  return (
    <div>
      <PageHead crumb={['Configuración', 'Catálogo de mercaderías']} title="Catálogo de mercaderías"
        sub="La lista única de todas las mercaderías de SIMON. Llegan de MIPS o se cargan en SIMON."
        right={<button className="btn primary" onClick={() => setEdit({ id: 'm' + Date.now(), name: '', family: 'Pescados', origin: 'SIMON', profile: profiles[0].id, frio: true, isNew: true })}><Icon name="plus" size={14} />Nueva mercadería</button>} />

      <div className="grid g4 mb16">
        <Kpi k="Mercaderías" v={catalog.length} s="En el catálogo único" />
        <Kpi k="Llevan frío" v={catalog.filter((m) => m.frio).length} s="Con perfil térmico por defecto" vCls="txt-green" />
        <Kpi k="Desde MIPS" v={catalog.filter((m) => m.origin === 'MIPS').length} s="Sincronizadas con MIPS" />
        <Kpi k="Cargadas en SIMON" v={catalog.filter((m) => m.origin === 'SIMON').length} s="Cuando SIMON 4.0 se vende solo" />
      </div>

      <div className="card">
        <div className="card-head wrap">
          <div className="row gap8 wrap">
            <div className="search" style={{ width: 240 }}><Icon name="search" /><input className="input" placeholder="Buscar mercadería" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <select className="select" style={{ width: 160 }} value={fam} onChange={(e) => setFam(e.target.value)}>
              <option>Todas</option>{FAMILIES.map((x) => <option key={x}>{x}</option>)}
            </select>
            <Seg options={[['todos', 'Todo origen'], ['MIPS', 'MIPS'], ['SIMON', 'SIMON']]} value={orig} onChange={setOrig} />
            <Seg options={[['todos', 'Todas'], ['si', 'Con frío'], ['no', 'Sin frío']]} value={frio} onChange={setFrio} />
          </div>
          <span className="xs muted">{rows.length} de {catalog.length}</span>
        </div>
        <table className="table">
          <thead><tr><th>Mercadería</th><th>Familia</th><th>Origen</th><th>Lleva frío</th><th>Perfil térmico por defecto</th><th>Reglas de clientes</th><th /></tr></thead>
          <tbody>
            {rows.map((m) => {
              const p = profiles.find((x) => x.id === m.profile)
              const used = rules.filter((r) => r.merch === m.name || m.name.startsWith(r.merch + ' ')).length
              return (
                <tr key={m.id} className="click" onClick={() => setEdit(m)}>
                  <td><b>{m.name}</b></td>
                  <td className="muted">{m.family}</td>
                  <td><span className={`chip ${m.origin === 'MIPS' ? 'cov' : 'cov-temp'}`}>{m.origin === 'MIPS' ? 'desde MIPS' : 'cargada en SIMON'}</span></td>
                  <td>{m.frio ? <span className="pill p-normal"><span className="d" />Sí</span> : <span className="pill p-gray">No</span>}</td>
                  <td>{p ? <span><b>{p.name}</b> <span className="muted xs">· {f(p.min)}° a {f(p.max)}°</span></span> : <span className="muted">Sin control de temperatura</span>}</td>
                  <td>{used ? <span className="b">{used}</span> : <span className="muted">—</span>}</td>
                  <td style={{ textAlign: 'right' }}><Icon name="chevron" size={14} style={{ color: 'var(--muted-2)' }} /></td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan={7}><div className="empty">No hay mercaderías con esos filtros.</div></td></tr>}
          </tbody>
        </table>
      </div>
      <div className="xs muted mt12">Las que llegan de MIPS mantienen nombre y familia de MIPS; acá solo se completa si lleva frío y el perfil por defecto. Cada cliente después elige cuáles usa en Clientes › Mercaderías.</div>

      {edit && <MerchModal m={edit} profiles={profiles} onClose={() => setEdit(null)} onSave={save} />}
    </div>
  )
}

function MerchModal({ m, profiles, onClose, onSave }) {
  const [d, setD] = useState(m)
  const fromMips = m.origin === 'MIPS' && !m.isNew
  return (
    <Modal title={m.isNew ? 'Nueva mercadería' : d.name} sub={fromMips ? 'Llega de MIPS: el nombre y la familia se editan en MIPS.' : 'Se carga en SIMON 4.0.'} onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancelar</button><button className="btn primary" disabled={!d.name.trim()} onClick={() => { const { isNew, ...rest } = d; onSave({ ...rest, name: rest.name.trim(), profile: rest.frio ? rest.profile : null }) }}>Guardar</button></>}>
      <div className="col gap12">
        <Field label="Nombre"><input className="input" autoFocus disabled={fromMips} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder="Ej.: Langostinos" /></Field>
        <Field label="Familia"><select className="select" disabled={fromMips} value={d.family} onChange={(e) => setD({ ...d, family: e.target.value })}>{FAMILIES.map((x) => <option key={x}>{x}</option>)}</select></Field>
        <label className="check b small"><input type="checkbox" checked={d.frio} onChange={(e) => setD({ ...d, frio: e.target.checked, profile: e.target.checked ? d.profile || profiles[0].id : null })} />Lleva frío</label>
        {d.frio && (
          <Field label="Perfil térmico por defecto" hint="Se usa si el cliente no tiene una regla más específica para la mercadería y el destino.">
            <select className="select" value={d.profile || ''} onChange={(e) => setD({ ...d, profile: e.target.value })}>
              {profiles.map((p) => <option key={p.id} value={p.id}>{p.name} · {f(p.min)}° a {f(p.max)}°</option>)}
            </select>
          </Field>
        )}
      </div>
    </Modal>
  )
}
