import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { fmtUSD } from '../../data/mock'
import { PageHead, MenuTag, Kpi, Modal, Field, BackLink } from '../../components/ui'
import Icon from '../../components/Icons'
import { STAGE_NAMES } from './Casos'

// Si el caso no trae el detalle de etapas, se arma a partir de la etapa actual.
export function buildStages(c) {
  if (c.stages?.length) return c.stages
  return STAGE_NAMES.map((name, i) => {
    const done = c.closed || i < c.stage - 1
    const cur = !c.closed && i === c.stage - 1
    return { name, st: done ? 'Hecho' : cur ? 'En curso' : 'Pendiente', cls: done ? 'p-normal' : cur ? 'p-amber' : 'p-gray', text: '', who: '' }
  })
}
const today = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}` }

export default function CasoDetalle() {
  const { id } = useParams()
  const { cases, updateCase, toast } = useStore()
  const c = cases.find((x) => x.id === id)
  const fileRef = useRef(null)
  const [drag, setDrag] = useState(false)
  const [assign, setAssign] = useState(null) // 'inspector' | 'liquidador'
  const [who, setWho] = useState({ name: '', mail: '', wa: '' })
  const [closing, setClosing] = useState(false)
  const [ins, setIns] = useState(null)

  if (!c) return <div className="card empty">No existe el caso {id}. <Link to="/mips/siniestros/casos" className="link">Volver a casos</Link></div>
  const stages = buildStages(c)
  const ev = c.trip

  const addFiles = (files) => {
    const list = Array.from(files || [])
    if (!list.length) return
    updateCase(c.id, (cur) => ({
      docs: [...(cur.docs || []), ...list.map((f) => ({ name: f.name, meta: `${(f.name.split('.').pop() || 'archivo').toUpperCase()} · Ana Ríos · ${today()}`, isNew: true }))],
    }))
    toast(`${list.length === 1 ? 'Documento agregado' : list.length + ' documentos agregados'} al caso ${c.id}, con fecha y autor.`)
  }

  const setStage = (idx, patch) => stages.map((s, i) => (i === idx ? { ...s, ...patch } : s))

  const doAssign = () => {
    const isIns = assign === 'inspector'
    const idx = isIns ? 1 : 2
    updateCase(c.id, {
      [assign]: who.name,
      stages: setStage(idx, { st: 'Asignado · enlace enviado', cls: 'p-amber', text: `${who.name} recibió el enlace al caso por mail y WhatsApp.`, who: isIns ? 'Manual · inspector' : 'Manual · liquidador' }),
      stage: Math.max(c.stage, idx + 1),
    })
    toast(`Enlace enviado a ${who.name} por mail${who.wa ? ' y WhatsApp' : ''}. Ve solo este caso.`)
    setAssign(null); setWho({ name: '', mail: '', wa: '' })
  }

  const doClose = () => {
    updateCase(c.id, { closed: true, stage: 5, stages: stages.map((s, i) => (i === 4 ? { ...s, st: 'Hecho · ' + today(), cls: 'p-normal', text: 'Cerrado por el área de siniestros. Los montos pasan al datawarehouse.' } : s.cls === 'p-gray' ? { ...s, st: 'No aplica', cls: 'p-gray' } : s)) })
    toast(`${c.id} cerrado. Los montos pasan a AssistData y el cliente ve el estado final en su extranet.`)
    setClosing(false)
  }

  const recEst = (c.recuperos || []).reduce((a, r) => a + r.est, 0) || c.recupero

  return (
    <div>
      <BackLink to="/mips/siniestros/casos">Siniestros</BackLink>
      <PageHead title={`${c.id} · ${c.title}`}
        sub={`${c.client} · ${c.trip} · ${c.route} · Abierto por ${c.openedBy} · Aseguradora y broker del cliente`}
        right={<>
          <button className="btn" onClick={() => setAssign('inspector')}><Icon name="camera" size={14} />Asignar inspector</button>
          <button className="btn" onClick={() => setAssign('liquidador')}><Icon name="file" size={14} />Asignar liquidador</button>
          {!c.closed && <button className="btn dark" onClick={() => setClosing(true)}>Cerrar siniestro</button>}
        </>} />

      <div className="row gap8 wrap mb16" style={{ marginTop: -8 }}>
        <span className={`pill ${c.closed ? 'p-gray' : 'p-amber'}`}>{c.closed ? 'Cerrado' : `En ${STAGE_NAMES[c.stage - 1].toLowerCase()}`}</span>
        <span className="pill p-gray">Inspector y liquidador: con enlace al caso</span>
        <span className="pill p-blue">Lo ve el cliente en su extranet</span>
      </div>

      <div className="grid g3 mb16">
        <MenuTag path="MIPS › Siniestros › Casos" kind="NUEVO" />
        <MenuTag path="MIPS › Siniestros › Recuperos activos" kind="NUEVO" />
        <MenuTag path="Casos › Asignar inspector o liquidador" kind="NUEVO" />
      </div>

      <div className="card pad mb16">
        <div className="card-title mb16">Etapas del siniestro</div>
        <div className="stages">
          {stages.map((s, i) => {
            const done = s.cls === 'p-normal'
            const cur = s.cls === 'p-amber'
            return (
              <div key={s.name} className="stage">
                <div className="node" style={{ background: done ? 'var(--brand)' : cur ? '#f59e0b' : '#fff', border: done || cur ? 0 : '2px solid var(--line)', color: done || cur ? '#fff' : 'var(--muted)', fontSize: 11, fontWeight: 800 }}>
                  {done ? <Icon name="check" size={12} stroke={3} /> : i + 1}
                </div>
                <div className={`bar ${done ? '' : 'pend'}`} />
                <div className="nm">{s.name}</div>
                <div className="ty"><span className={`pill ${s.cls}`}>{s.st}</span></div>
                {s.text && <div className="nt">{s.text}</div>}
                {s.who && <div className="mt8"><span className="chip auto">{s.who}</span></div>}
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid g4 mb16">
        <Kpi k="Valor de la carga" v={fmtUSD(c.valor)} s={c.id === 'SIN-0241' ? '20 pallets de rosas' : c.client} />
        <Kpi k="Reclamado" v={c.reclamado ? fmtUSD(c.reclamado) : '—'} vCls="txt-amber" s={c.reclamado ? 'Según liquidación' : 'Lo carga el liquidador'} />
        <Kpi k="Recupero estimado" v={recEst ? fmtUSD(recEst) : '—'} vCls="txt-green" s="Salvamento y reclamo al responsable" />
        <Kpi k="Días abierto" v={c.days} s="Desde la denuncia" />
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.15fr)', alignItems: 'start' }}>
        <div className="col gap16">
          <div className="card">
            <div className="card-head"><span className="card-title">Evidencia de SIMON 4.0</span><span className="chip auto"><Icon name="lock" size={11} />&nbsp;Solo lectura</span></div>
            <div className="card-body col gap8">
              <div className="xs muted mb8">Viene del monitoreo y no se edita acá. El monitoreo sigue limpio: el caso vive en MIPS.</div>
              {[
                [`Informe del viaje ${ev} · versión 2`, 'Con mapa, desvíos y °C·h', 'Ver PDF', `/simon/informes/${ev}`],
                ['Lecturas de los 3 sensores', 'Minuto a minuto, todo el viaje', 'Ver gráfico', `/simon/viajes/${ev}`],
                ev === 'V-38512'
                  ? ['Incidente INC-1047', 'Desvío prolongado · 3 h 10 min fuera · pico 7,8 °C', 'Ver historial', '/simon/incidentes/INC-1047']
                  : ['Incidente del viaje', 'Historial que no se edita', 'Ver incidentes', '/simon/incidentes'],
                ev === 'V-38512'
                  ? ['Avisos enviados', '6 avisos, 5 confirmados', 'Ver detalle', '/simon/incidentes/INC-1047']
                  : ['Avisos enviados', 'Con si llegaron y si se leyeron', 'Ver detalle', `/simon/viajes/${ev}`],
              ].map(([t, s, l, to]) => (
                <div key={t} className="row between" style={{ padding: '11px 13px', borderRadius: 10, background: 'var(--surface-2)' }}>
                  <div><div className="b small">{t}</div><div className="xs muted">{s}</div></div>
                  <Link to={to} className="link small">{l}</Link>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head"><span className="card-title">Aseguradora y personas del caso</span></div>
            <div className="card-body">
              <dl className="kv">
                <dt>Aseguradora</dt><dd className="b">{c.insurer}</dd>
                <dt>Nº de siniestro</dt>
                <dd>
                  {ins == null ? (
                    <span className="row gap8">{c.insurerNo ? <span className="mono b">{c.insurerNo}</span> : <span className="txt-amber b">A cargar a mano</span>}<button className="link small" onClick={() => setIns(c.insurerNo || '')}>Editar</button></span>
                  ) : (
                    <span className="row gap8">
                      <input className="input" style={{ height: 30, maxWidth: 200 }} value={ins} onChange={(e) => setIns(e.target.value)} autoFocus />
                      <button className="btn sm primary" onClick={() => { updateCase(c.id, { insurerNo: ins }); setIns(null); toast('Número de siniestro de la aseguradora guardado.') }}>Guardar</button>
                    </span>
                  )}
                </dd>
                <dt>Broker</dt><dd>{c.broker}</dd>
                <dt>Inspector</dt><dd>{c.inspector ? <span className="row gap8">{c.inspector}<Link to={`/externo/inspector/${c.id}`} className="link small">Abrir enlace</Link></span> : <button className="link small" onClick={() => setAssign('inspector')}>Asignar</button>}</dd>
                <dt>Liquidador</dt><dd>{c.liquidador ? <span className="row gap8">{c.liquidador}<Link to={`/externo/liquidador/${c.id}`} className="link small">Abrir enlace</Link></span> : <button className="link small" onClick={() => setAssign('liquidador')}>Asignar</button>}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="col gap16">
          <div className="card">
            <div className="card-head">
              <span className="card-title">Documentos del caso</span>
              <button className="btn sm primary" onClick={() => fileRef.current?.click()}><Icon name="plus" size={12} />Subir fotos o PDF</button>
              <input ref={fileRef} type="file" multiple accept="image/*,.pdf" hidden onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
            </div>
            <div className="card-body">
              <div className={`dropzone ${drag ? 'drag' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
                onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files) }}>
                <Icon name="upload" size={18} /><div className="mt4">Arrastrá fotos o PDF acá. El inspector también puede subirlos desde el celular con el enlace del caso.</div>
              </div>
              <div className="mt12">
                {(c.docs || []).map((d, i) => (
                  <div key={i} className="row between small" style={{ padding: '8px 0', borderBottom: '1px solid var(--line-2)' }}>
                    <span className="row gap8"><Icon name={/foto/i.test(d.name) || /\.(jpe?g|png|heic)$/i.test(d.name) ? 'camera' : 'file'} size={14} style={{ color: 'var(--muted)' }} />{d.name}{d.isNew && <span className="chip new">NUEVO</span>}</span>
                    <span className={d.pending ? 'muted' : 'xs muted'}>{d.meta}</span>
                  </div>
                ))}
                {!c.docs?.length && <div className="xs muted">Todavía no hay documentos.</div>}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <span className="card-title">Recupero</span>
              {c.recuperos?.length ? <span className="pill p-amber">Activado desde la liquidación</span> : <span className="pill p-gray">Sin activar</span>}
            </div>
            <div className="card-body">
              {c.recuperos?.length ? (
                <>
                  {c.recuperoText && <div className="small muted mb12">{c.recuperoText}</div>}
                  {c.recuperos.map((r) => (
                    <div key={r.id} className="row between" style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--surface-2)', marginBottom: 8 }}>
                      <div><div className="row gap8"><span className="mono xs b">{r.id}</span><span className="chip auto">{r.type}</span></div><div className="small b mt4">{r.text}</div><div className="xs muted">{r.state}</div></div>
                      <div style={{ textAlign: 'right' }}><div className="xs muted">Estimado</div><div className="b txt-green">{fmtUSD(r.est)}</div>{r.cobrado > 0 && <div className="xs">Cobrado {fmtUSD(r.cobrado)}</div>}</div>
                    </div>
                  ))}
                  <Link to="/mips/siniestros/recuperos" className="link small">Ver en Recuperos activos →</Link>
                </>
              ) : <div className="small muted">El recupero vive dentro del caso y se activa desde la liquidación, solo si hay algo para recuperar.</div>}
            </div>
          </div>
        </div>
      </div>
      <div className="xs muted mt12">El operador de monitoreo no abre siniestros: solo marca «posible siniestro». Todo queda en los documentos del caso, con fecha y autor.</div>

      {assign && (
        <Modal title={`Asignar ${assign}`} sub={`Le llega un enlace al caso ${c.id} por mail y WhatsApp. No necesita usuario de SIMON: ve solo este caso y carga solo lo suyo.`}
          onClose={() => setAssign(null)}
          footer={<><button className="btn" onClick={() => setAssign(null)}>Cancelar</button><button className="btn primary" disabled={!who.name || !who.mail} onClick={doAssign}>Enviar enlace</button></>}>
          <div className="col gap12">
            <Field label="Nombre"><input className="input" value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} placeholder={assign === 'inspector' ? 'R. Vermeulen' : 'Ana Pérez (Mat. 1123)'} /></Field>
            <Field label="Correo"><input className="input" type="email" value={who.mail} onChange={(e) => setWho({ ...who, mail: e.target.value })} placeholder="nombre@empresa.com" /></Field>
            <Field label="WhatsApp" hint="Opcional"><input className="input" value={who.wa} onChange={(e) => setWho({ ...who, wa: e.target.value })} placeholder="+31 6 1234 5678" /></Field>
            <div className="notice row between">
              <span className="row gap8"><Icon name="link" size={14} />El enlace vence al cerrar su etapa.</span>
              <Link to={`/externo/${assign}/${c.id}`} className="link small">Ver lo que va a ver</Link>
            </div>
          </div>
        </Modal>
      )}
      {closing && (
        <Modal title={`Cerrar ${c.id}`} sub="Lo cierra el área de siniestros, con la indemnización pagada y el recupero cobrado."
          onClose={() => setClosing(false)}
          footer={<><button className="btn" onClick={() => setClosing(false)}>Cancelar</button><button className="btn dark" onClick={doClose}>Cerrar siniestro</button></>}>
          <div className="notice amber">Los montos pasan al datawarehouse (AssistData › Siniestralidad) y el cliente ve el estado final en su extranet. Los enlaces de inspector y liquidador vencen.</div>
        </Modal>
      )}
    </div>
  )
}
