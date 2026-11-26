import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { fmtUSD } from '../../data/mock'
import Icon from '../../components/Icons'

const num = (s) => Number(String(s).replace(/\D/g, '')) || 0

export default function Liquidador() {
  const { id } = useParams()
  const { cases, updateCase, toast } = useStore()
  const c = cases.find((x) => x.id === id) || cases[0]
  const [valor, setValor] = useState(c.valor.toLocaleString('es-AR'))
  const [recl, setRecl] = useState((c.reclamado || 18400).toLocaleString('es-AR'))
  const [pdf, setPdf] = useState(null)
  const [rec, setRec] = useState(true)
  const [sent, setSent] = useState(false)

  const send = () => {
    const r = num(recl)
    updateCase(c.id, (cur) => ({
      valor: num(valor), reclamado: r,
      stage: Math.max(cur.stage, rec ? 4 : 3),
      docs: [...(cur.docs || []).filter((d) => d.name !== 'Informe del liquidador'), { name: pdf || 'Informe del liquidador', meta: 'PDF · liquidador · hoy', isNew: true }],
      stages: (cur.stages || []).map((s) => s.name === 'Liquidación' ? { ...s, st: 'Hecho · hoy', cls: 'p-normal', text: `Liquidador matriculado. Reclamo por ${fmtUSD(r)}.${rec ? ' Detectó recupero posible.' : ''}` }
        : s.name === 'Recupero' && rec ? { ...s, st: 'Activado', cls: 'p-amber', text: 'Se activó solo desde la liquidación.' } : s),
      recuperos: rec && !(cur.recuperos || []).length ? [{ id: 'REC-0' + (40 + Math.floor(Math.random() * 50)), type: 'Salvamento', text: 'Venta de lo que se puede salvar', est: Math.round(r * 0.3), cobrado: 0, state: 'A gestionar' }] : cur.recuperos,
    }))
    toast(rec ? 'Liquidación enviada. Se abrió el recupero dentro del caso.' : 'Liquidación enviada al caso.')
    setSent(true)
  }

  return (
    <div>
      <div className="row between mb12">
        <div>
          <div className="xs b" style={{ color: 'var(--brand)' }}>SIMON MIPS · Acceso externo al caso</div>
          <h1 className="page-title">{c.id} · Liquidación</h1>
          <div className="page-sub">{c.client} · {c.title.split(' con ')[0]} · {c.route}</div>
        </div>
        <span className="pill lg p-amber">Liquidador matriculado</span>
      </div>
      <div className="notice mb16">El área de siniestros te asignó este caso. Ves la evidencia del monitoreo y cargás tu liquidación. No ves otros casos ni el monitoreo.</div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 400px', alignItems: 'start' }}>
        <div className="card">
          <div className="card-head"><span className="card-title">Evidencia del caso</span><span className="chip auto"><Icon name="lock" size={11} />&nbsp;Solo lectura</span></div>
          <div className="card-body col gap8">
            {[
              [`Informe del viaje ${c.trip}`, 'Con mapa, desvíos y °C·h', `/extranet/informes/${c.trip}`],
              ['Lecturas de los 3 sensores', 'Minuto a minuto', null],
              ['Incidente INC-1047', 'Desvío prolongado · pico 7,8 °C', null],
              ['Inspección en destino', '24 fotos y acta · 18/11', null],
              ...(c.docs || []).filter((d) => !d.pending).map((d) => [d.name, d.meta, null]),
            ].map(([t, s, to], i) => (
              <div key={i} className="row between" style={{ padding: '11px 13px', borderRadius: 10, background: 'var(--surface-2)' }}>
                <div><div className="b small">{t}</div><div className="xs muted">{s}</div></div>
                {to ? <Link to={to} className="link small">Ver</Link> : <button className="link small" onClick={() => toast(`Abriendo «${t}» en modo lectura.`)}>Ver</button>}
              </div>
            ))}
          </div>
        </div>

        <div className="card pad">
          {sent ? (
            <div style={{ textAlign: 'center', padding: '16px 4px' }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center', margin: '0 auto 10px' }}><Icon name="check" size={26} stroke={3} /></div>
              <div className="b" style={{ fontSize: 16 }}>Liquidación enviada</div>
              <div className="small muted mt8">Reclamo por {fmtUSD(num(recl))}{rec ? ' · recupero abierto dentro del caso' : ''}. Queda en los documentos del caso con fecha y autor.</div>
              <div className="notice gray mt16 xs">El enlace vence al cerrar su etapa. Si necesitás corregir algo, escribile al área de siniestros.</div>
            </div>
          ) : (
            <>
              <div className="card-title mb12">Tu liquidación</div>
              <div className="field mb12"><label>Valor de la carga</label><div className="search"><span style={{ position: 'absolute', left: 11, top: 9, fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>USD</span><input className="input b" style={{ paddingLeft: 44 }} value={valor} onChange={(e) => setValor(e.target.value)} /></div></div>
              <div className="field mb12"><label>Monto reclamado</label><div className="search"><span style={{ position: 'absolute', left: 11, top: 9, fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>USD</span><input className="input b" style={{ paddingLeft: 44 }} value={recl} onChange={(e) => setRecl(e.target.value)} /></div><span className="xs muted">3 pallets y gastos de inspección</span></div>
              <label className="btn dashed block mb12" style={{ cursor: 'pointer', height: 42 }}>
                <Icon name="upload" size={13} />{pdf || 'Subir informe de liquidación (PDF)'}
                <input type="file" accept=".pdf" hidden onChange={(e) => setPdf(e.target.files[0]?.name || null)} />
              </label>
              <label className="check" style={{ padding: 12, borderRadius: 10, background: rec ? 'var(--brand-50)' : 'var(--surface-2)', border: `1px solid ${rec ? 'var(--brand-200)' : 'var(--line)'}`, alignItems: 'flex-start' }}>
                <input type="checkbox" checked={rec} onChange={(e) => setRec(e.target.checked)} />
                <span><span className="b small" style={{ color: 'var(--brand-700)' }}>Hay recupero posible</span><div className="xs muted">Al enviar, se abre el recupero dentro del caso</div></span>
              </label>
              <button className="btn dark block lg mt16" disabled={!num(recl)} onClick={send}>Enviar liquidación</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
