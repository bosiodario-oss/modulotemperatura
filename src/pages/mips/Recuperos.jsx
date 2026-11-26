import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { fmtUSD } from '../../data/mock'
import { PageHead, MenuTag, Kpi, Modal, Field } from '../../components/ui'

const STATES = ['Esperando laboratorio', 'Carta enviada', 'En negociación', 'Cobrado parcial', 'Cobrado total', 'Destrucción con certificado']

export default function Recuperos() {
  const { cases, updateCase, toast } = useStore()
  const [edit, setEdit] = useState(null)
  const [amount, setAmount] = useState('')
  const [state, setState] = useState('')

  const rows = cases.filter((c) => !c.closed).flatMap((c) => (c.recuperos || []).map((r) => ({ ...r, caseId: c.id, client: c.client, trip: c.trip, title: c.title })))
  const est = rows.reduce((a, r) => a + r.est, 0)
  const cob = rows.reduce((a, r) => a + r.cobrado, 0)

  const save = () => {
    const add = Number(String(amount).replace(/\D/g, '')) || 0
    updateCase(edit.caseId, (c) => ({
      recuperos: c.recuperos.map((r) => (r.id === edit.id ? { ...r, cobrado: r.cobrado + add, state: state || (r.cobrado + add >= r.est ? 'Cobrado total' : 'Cobrado parcial') } : r)),
    }))
    toast(`Cobro de ${fmtUSD(add)} cargado en ${edit.id}. Pasa al datawarehouse al cerrar el caso.`)
    setEdit(null); setAmount(''); setState('')
  }

  return (
    <div>
      <PageHead crumb={['SIMON MIPS', 'Siniestros', 'Recuperos activos']} title="Recuperos activos"
        sub="Junta los recuperos abiertos de todos los casos. Cada recupero vive dentro de su caso y se activa desde la liquidación." />
      <div className="mb16"><MenuTag path="MIPS › Siniestros › Recuperos activos" kind="NUEVO" /></div>

      <div className="grid g4 mb16">
        <Kpi k="Recuperos abiertos" v={rows.length} s={`En ${new Set(rows.map((r) => r.caseId)).size} casos`} />
        <Kpi k="Estimado" v={fmtUSD(est)} vCls="txt-green" s="Salvamento y reclamos" />
        <Kpi k="Cobrado" v={fmtUSD(cob)} s={`${est ? Math.round((cob / est) * 100) : 0} % de lo estimado`} />
        <Kpi k="Por cobrar" v={fmtUSD(Math.max(0, est - cob))} vCls="txt-amber" s="Pendiente" />
      </div>

      <div className="card">
        <table className="table">
          <thead><tr><th>Recupero</th><th>Tipo</th><th>Caso</th><th>Estado</th><th>Estimado</th><th>Cobrado</th><th style={{ width: 160 }}>Avance</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => {
              const pct = Math.min(100, Math.round((r.cobrado / r.est) * 100))
              return (
                <tr key={r.id}>
                  <td><div className="mono b">{r.id}</div><div className="small">{r.text}</div></td>
                  <td><span className="chip auto">{r.type}</span></td>
                  <td><Link to={`/mips/siniestros/casos/${r.caseId}`} className="link mono small">{r.caseId}</Link><div className="xs muted">{r.client} · {r.trip}</div></td>
                  <td><span className={`pill ${pct >= 100 ? 'p-normal' : pct > 0 ? 'p-blue' : 'p-amber'}`}>{r.state}</span></td>
                  <td className="b">{fmtUSD(r.est)}</td>
                  <td className="b txt-green">{r.cobrado ? fmtUSD(r.cobrado) : '—'}</td>
                  <td>
                    <div style={{ height: 6, borderRadius: 3, background: 'var(--line)' }}><div style={{ width: pct + '%', height: '100%', borderRadius: 3, background: 'var(--brand)' }} /></div>
                    <div className="xs muted mt4">{pct} %</div>
                  </td>
                  <td><button className="btn sm" onClick={() => { setEdit(r); setState(r.state) }}>Cargar cobro</button></td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan={8} className="empty">No hay recuperos abiertos.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="xs muted mt12">Salvamento: venta de lo que se puede salvar, destino alternativo o destrucción con certificado. Reclamo al responsable: naviera, terminal o transportista. Se cargan los montos cobrados y los certificados.</div>

      {edit && (
        <Modal title={`Cargar cobro · ${edit.id}`} sub={`${edit.text} · caso ${edit.caseId}`} onClose={() => setEdit(null)}
          footer={<><button className="btn" onClick={() => setEdit(null)}>Cancelar</button><button className="btn primary" disabled={!amount} onClick={save}>Guardar cobro</button></>}>
          <div className="col gap12">
            <div className="grid g2">
              <div className="kpi"><div className="k">Estimado</div><div className="v" style={{ fontSize: 17 }}>{fmtUSD(edit.est)}</div></div>
              <div className="kpi"><div className="k">Cobrado hasta hoy</div><div className="v" style={{ fontSize: 17 }}>{fmtUSD(edit.cobrado)}</div></div>
            </div>
            <Field label="Monto cobrado ahora (USD)"><input className="input" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="2.400" autoFocus /></Field>
            <Field label="Estado">
              <select className="select" value={state} onChange={(e) => setState(e.target.value)}>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
            </Field>
            <div className="dropzone">Adjuntá el comprobante o el certificado (PDF). Queda en los documentos del caso.</div>
          </div>
        </Modal>
      )}
    </div>
  )
}
