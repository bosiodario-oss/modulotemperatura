import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { fmtUSD } from '../../data/mock'
import { PageHead, MenuTag, Modal, Field } from '../../components/ui'
import Icon from '../../components/Icons'
import { STAGE_NAMES } from '../mips/Casos'
import { buildStages } from '../mips/CasoDetalle'

const CLIENT = 'Flores Sabana'

export default function MisSiniestros() {
  const { cases, possible, trips, markPossible, toast } = useStore()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ trip: '', type: 'Rechazo en destino', desc: '', photos: [] })

  const mine = cases.filter((c) => c.client === CLIENT)
  const reported = possible.filter((p) => p.client === CLIENT && p.state === 'sinrevisar')
  const myTrips = trips.filter((t) => t.client === CLIENT)

  const send = () => {
    markPossible(form.trip, form.type === 'Rechazo en destino' ? 'Rechazo en destino' : 'Daño informado por el cliente')
    toast('Recibimos tu aviso. El área de siniestros de Assistcargo lo revisa y te contacta.')
    setOpen(false)
    setForm({ trip: '', type: 'Rechazo en destino', desc: '', photos: [] })
  }

  return (
    <div>
      <PageHead crumb={['Extranet', 'Mis siniestros']} title="Mis siniestros"
        sub="Seguí el estado de cada siniestro: inspección, liquidación, recupero y cierre."
        right={<button className="btn danger" onClick={() => setOpen(true)}><Icon name="alert" size={14} />Informar rechazo o daño</button>} />
      <div className="mb16"><MenuTag path="Extranet › Informes y Mis siniestros" kind="NUEVO" /></div>

      {reported.length > 0 && (
        <div className="notice amber mb16 row gap8">
          <Icon name="clock" size={15} />
          {reported.length === 1 ? 'Tenés un aviso' : `Tenés ${reported.length} avisos`} en revisión por el área de siniestros: {reported.map((p) => `${p.trip} (${p.rule.toLowerCase()})`).join(', ')}.
        </div>
      )}

      <div className="col gap16">
        {mine.map((c) => {
          const stages = buildStages(c)
          return (
            <div key={c.id} className="card">
              <div className="card-head">
                <div>
                  <div className="row gap8"><span className="mono b">{c.id}</span><span className="b">{c.title}</span></div>
                  <div className="xs muted mt4">{c.trip} · {c.route} · Aseguradora: {c.insurer}{c.insurerNo ? ` · Nº ${c.insurerNo}` : ''}</div>
                </div>
                <span className={`pill lg ${c.closed ? 'p-gray' : 'p-amber'}`}><span className="d" />{c.closed ? 'Cerrado' : `En ${STAGE_NAMES[c.stage - 1].toLowerCase()}`}</span>
              </div>
              <div className="card-body">
                <div className="stages">
                  {stages.map((s, i) => {
                    const done = s.cls === 'p-normal'; const cur = s.cls === 'p-amber'
                    return (
                      <div key={s.name} className="stage">
                        <div className="node" style={{ background: done ? 'var(--brand)' : cur ? '#f59e0b' : '#fff', border: done || cur ? 0 : '2px solid var(--line)', color: done || cur ? '#fff' : 'var(--muted)', fontSize: 11, fontWeight: 800 }}>
                          {done ? <Icon name="check" size={12} stroke={3} /> : i + 1}
                        </div>
                        <div className={`bar ${done ? '' : 'pend'}`} />
                        <div className="nm">{s.name}</div>
                        <div className="ty"><span className={`pill ${s.cls}`}>{s.st}</span></div>
                      </div>
                    )
                  })}
                </div>
                <div className="grid g4 mt16">
                  <div className="kpi"><div className="k">Valor de la carga</div><div className="v" style={{ fontSize: 17 }}>{fmtUSD(c.valor)}</div></div>
                  <div className="kpi"><div className="k">Reclamado</div><div className="v txt-amber" style={{ fontSize: 17 }}>{c.reclamado ? fmtUSD(c.reclamado) : '—'}</div></div>
                  <div className="kpi"><div className="k">Recupero estimado</div><div className="v txt-green" style={{ fontSize: 17 }}>{c.recupero ? fmtUSD(c.recupero) : '—'}</div></div>
                  <div className="kpi"><div className="k">Días abierto</div><div className="v" style={{ fontSize: 17 }}>{c.days}</div></div>
                </div>
                <div className="row gap12 mt12">
                  <Link to={`/extranet/informes/${c.trip}`} className="btn sm"><Icon name="file" size={13} />Informe del viaje</Link>
                  <Link to={`/extranet/cargas/${c.trip}`} className="btn sm"><Icon name="thermo" size={13} />Ver la carga</Link>
                  <span className="xs muted">Assistcargo te avisa cada paso por correo y WhatsApp.</span>
                </div>
              </div>
            </div>
          )
        })}
        {!mine.length && <div className="card empty">No tenés siniestros abiertos.</div>}
      </div>

      {open && (
        <Modal title="Informar rechazo o daño" sub="Llega al área de siniestros de Assistcargo como posible siniestro, con la evidencia del viaje."
          onClose={() => setOpen(false)}
          footer={<><button className="btn" onClick={() => setOpen(false)}>Cancelar</button><button className="btn danger" disabled={!form.trip || !form.desc} onClick={send}>Enviar aviso</button></>}>
          <div className="col gap12">
            <Field label="Viaje">
              <select className="select" value={form.trip} onChange={(e) => setForm({ ...form, trip: e.target.value })}>
                <option value="">Elegí el viaje</option>
                {myTrips.map((t) => <option key={t.id} value={t.id}>{t.id} · {t.merch} · {t.from} → {t.to}</option>)}
              </select>
            </Field>
            <Field label="Qué pasó">
              <div className="seg">
                {['Rechazo en destino', 'Daño en la carga'].map((t) => <button key={t} className={form.type === t ? 'on' : ''} onClick={() => setForm({ ...form, type: t })}>{t}</button>)}
              </div>
            </Field>
            <Field label="Descripción"><textarea className="textarea" rows={3} placeholder="Ej.: el receptor rechazó 3 pallets por pétalos quemados" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} /></Field>
            <Field label="Fotos" hint="Opcional. También las podés mandar después.">
              <label className="dropzone" style={{ cursor: 'pointer' }}>
                <input type="file" accept="image/*,.pdf" multiple hidden onChange={(e) => setForm({ ...form, photos: Array.from(e.target.files).map((f) => f.name) })} />
                {form.photos.length ? `${form.photos.length} archivo(s): ${form.photos.join(', ')}` : 'Tocá para subir fotos o PDF'}
              </label>
            </Field>
          </div>
        </Modal>
      )}
    </div>
  )
}
