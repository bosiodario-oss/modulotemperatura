import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { fmtUSD } from '../../data/mock'
import { PageHead, MenuTag, Kpi } from '../../components/ui'

export const STAGE_NAMES = ['Denuncia', 'Inspección', 'Liquidación', 'Recupero', 'Cierre']
export const stageLabel = (c) => (c.closed ? 'Cerrado' : STAGE_NAMES[Math.min(c.stage, 5) - 1] || 'Denuncia')
export const stageCls = (c) => (c.closed ? 'p-gray' : c.stage >= 4 ? 'p-violet' : c.stage === 3 ? 'p-amber' : 'p-blue')

export default function Casos() {
  const { cases } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState('abiertos')
  const rows = cases.filter((c) => (f === 'todos' ? true : f === 'abiertos' ? !c.closed : c.closed))
  const open = cases.filter((c) => !c.closed)
  const recl = cases.reduce((a, c) => a + (c.reclamado || 0), 0)
  const rec = cases.reduce((a, c) => a + (c.recuperos || []).reduce((s, r) => s + (r.cobrado || 0), 0), 0)

  return (
    <div>
      <PageHead crumb={['SIMON MIPS', 'Siniestros', 'Casos']} title="Casos de siniestro"
        sub="Cada siniestro se sigue acá, aparte del monitoreo: denuncia, inspección, liquidación, recupero y cierre." />
      <div className="mb16"><MenuTag path="MIPS › Siniestros › Casos" kind="NUEVO" /></div>

      <div className="grid g4 mb16">
        <Kpi k="Casos abiertos" v={open.length} s={`${cases.length} en total`} />
        <Kpi k="Reclamado" v={fmtUSD(recl)} vCls="txt-amber" s="Suma de todos los casos" />
        <Kpi k="Recuperado" v={fmtUSD(rec)} vCls="txt-green" s="Cobrado en recuperos" />
        <Kpi k="Días promedio abierto" v={Math.round(open.reduce((a, c) => a + c.days, 0) / (open.length || 1))} s="Desde la denuncia" />
      </div>

      <div className="card">
        <div className="card-head">
          <div className="filters">
            {[['abiertos', 'Abiertos'], ['cerrados', 'Cerrados'], ['todos', 'Todos']].map(([k, l]) => (
              <button key={k} className={`fchip ${f === k ? 'on' : ''}`} onClick={() => setF(k)}>{l}</button>
            ))}
          </div>
        </div>
        <table className="table">
          <thead><tr><th>Caso</th><th>Cliente · viaje</th><th>Etapa</th><th>Aseguradora</th><th>Valor carga</th><th>Reclamado</th><th>Recupero est.</th><th>Días</th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} className="click" onClick={() => nav(`/mips/siniestros/casos/${c.id}`)}>
                <td><div className="mono b">{c.id}{c.isNew && <span className="chip new" style={{ marginLeft: 6 }}>NUEVO</span>}</div><div className="xs muted">{c.title}</div></td>
                <td><div className="b small">{c.client}</div><div className="xs muted mono">{c.trip} · {c.route}</div></td>
                <td>
                  <span className={`pill ${stageCls(c)}`}><span className="d" />{stageLabel(c)}</span>
                  <div className="row gap4 mt4">{STAGE_NAMES.map((s, i) => <span key={s} style={{ width: 16, height: 4, borderRadius: 2, background: c.closed || i < c.stage - 1 ? 'var(--brand)' : i === c.stage - 1 ? '#f59e0b' : 'var(--line)' }} />)}</div>
                </td>
                <td className="small">{c.insurer}<div className="xs muted">{c.insurerNo || 'Nº a cargar'}</div></td>
                <td className="small b">{fmtUSD(c.valor)}</td>
                <td className="small b txt-amber">{c.reclamado ? fmtUSD(c.reclamado) : '—'}</td>
                <td className="small b txt-green">{c.recupero ? fmtUSD(c.recupero) : '—'}</td>
                <td className="b">{c.days}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={8} className="empty">No hay casos.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
