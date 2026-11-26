import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { CLAIM_RULES } from '../../data/mock'
import { PageHead, MenuTag, Modal, Field } from '../../components/ui'
import Icon from '../../components/Icons'

const REASONS = ['El cliente lo resolvió con el receptor', 'La carga se inspeccionó y está en condiciones', 'Falla del sensor confirmada', 'Apertura autorizada, sin impacto en la carga', 'Otro']

export default function PosiblesSiniestros() {
  const { possible, openClaim, discardClaim } = useStore()
  const nav = useNavigate()
  const [showRules, setShowRules] = useState(false)
  const [discard, setDiscard] = useState(null)
  const [reason, setReason] = useState('')
  const [other, setOther] = useState('')
  const [filter, setFilter] = useState('todos')

  const pending = possible.filter((p) => p.state === 'sinrevisar').length
  const rows = possible.filter((p) => filter === 'todos' || p.state === filter)
  const finalReason = reason === 'Otro' ? other.trim() : reason

  const doOpen = (id) => {
    const caseId = openClaim(id)
    if (caseId) nav(`/mips/siniestros/casos/${caseId}`)
  }
  const doDiscard = () => {
    discardClaim(discard.id, finalReason)
    setDiscard(null); setReason(''); setOther('')
  }

  return (
    <div>
      <PageHead crumb={['SIMON MIPS', 'Siniestros', 'Posibles siniestros']} title="Posibles siniestros"
        sub="Los marca SIMON 4.0 solo, con las reglas del perfil térmico. Llegan acá y por correo y WhatsApp al supervisor y al área de siniestros, sean asistidos o automáticos."
        right={pending > 0
          ? <span className="pill lg p-red"><span className="d" />{pending} sin revisar · escala en 15 min</span>
          : <span className="pill lg p-normal"><span className="d" />Todo revisado</span>} />

      <div className="grid g2 mb16">
        <MenuTag path="MIPS › Siniestros › Posibles siniestros" kind="NUEVO" />
        <MenuTag path="SIMON 4.0 › Incidentes › Marcar posible siniestro" kind="CAMBIA" />
      </div>

      <div className="card mb16">
        <button className="card-head" style={{ width: '100%', background: 'none', border: 0, borderBottom: showRules ? '1px solid var(--line-2)' : 0, textAlign: 'left' }} onClick={() => setShowRules((s) => !s)}>
          <span className="row gap8"><Icon name="shield" size={16} /><span className="card-title">Cuándo SIMON marca un posible siniestro, sin depender de nadie</span><span className="chip auto">6 reglas</span></span>
          <Icon name={showRules ? 'chevronDown' : 'chevron'} size={15} />
        </button>
        {showRules && (
          <div className="card-body">
            <div className="grid g3">
              {CLAIM_RULES.map((r) => (
                <div key={r.n} className="row-top gap12" style={{ padding: 12, borderRadius: 11, background: r.hot ? '#fff1f1' : 'var(--surface-2)' }}>
                  <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#b91c1c', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 12, flexShrink: 0 }}>{r.n}</span>
                  <div><div className="b small">{r.name}</div><div className="xs muted mt4">{r.text}</div></div>
                </div>
              ))}
            </div>
            <div className="notice gray mt12">
              <b>Los umbrales van en el perfil térmico de cada mercadería y destino.</b> Los valores los ajustamos con liquidadores y aseguradoras. En los automáticos, solo si el cliente contrató la gestión de la siniestralidad. El operador también puede marcar un posible siniestro a mano.
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-head">
          <div className="filters">
            {[['todos', 'Todos'], ['sinrevisar', 'Sin revisar'], ['abierto', 'Abiertos'], ['descartado', 'Descartados']].map(([k, l]) => (
              <button key={k} className={`fchip ${filter === k ? 'on' : ''}`} onClick={() => setFilter(k)}>
                {l} <b>{k === 'todos' ? possible.length : possible.filter((p) => p.state === k).length}</b>
              </button>
            ))}
          </div>
        </div>
        <table className="table">
          <thead><tr><th>Viaje</th><th>Regla que se cumplió</th><th>Servicio</th><th>Cuándo</th><th style={{ width: 330 }}>Estado</th></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="b">{p.client} · <Link to={`/simon/viajes/${p.trip}`} className="mono">{p.trip}</Link></div>
                  <div className="xs muted">{p.merch} · {p.route}{p.note ? ` · ${p.note}` : ''}</div>
                </td>
                <td className="b" style={{ color: '#b91c1c' }}>{p.rule}</td>
                <td><span className={`chip ${p.mode === 'asistida' ? 'temp' : 'auto'}`}>Temp. {p.mode === 'asistida' ? 'asistida' : 'automática'}</span></td>
                <td className="small muted nowrap">{p.when}</td>
                <td>
                  {p.state === 'abierto' && (
                    <Link to={`/mips/siniestros/casos/${p.caseId}`} className="pill p-normal">Siniestro abierto · {p.caseId}</Link>
                  )}
                  {p.state === 'sinrevisar' && (
                    <div className="row gap8">
                      <span className="pill p-red">Sin revisar</span>
                      <button className="btn sm danger" onClick={() => doOpen(p.id)}>Abrir siniestro</button>
                      <button className="btn sm" onClick={() => setDiscard(p)}>Descartar</button>
                    </div>
                  )}
                  {p.state === 'descartado' && (
                    <span className="small" style={{ display: 'inline-block', padding: '5px 10px', borderRadius: 8, background: 'var(--surface-2)', color: 'var(--ink-2)' }}>
                      <b>Descartado:</b> {p.reason?.toLowerCase()}
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5} className="empty">Nada en esta bandeja.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="xs muted mt12">Abrir o descartar lo hace solo el supervisor o el área de siniestros, y queda registrado con el motivo. Al abrir, MIPS arma el caso con la evidencia de SIMON 4.0. Si nadie los revisa, escalan.</div>

      {discard && (
        <Modal title={`Descartar posible siniestro · ${discard.trip}`} sub={`${discard.client} · ${discard.rule}`} onClose={() => setDiscard(null)}
          footer={<>
            <button className="btn" onClick={() => setDiscard(null)}>Cancelar</button>
            <button className="btn dark" disabled={!finalReason} onClick={doDiscard}>Descartar con motivo</button>
          </>}>
          <Field label="Motivo (obligatorio)">
            <div className="col gap8">
              {REASONS.map((r) => (
                <label key={r} className="check small"><input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} />{r}</label>
              ))}
              {reason === 'Otro' && <textarea className="textarea" rows={3} placeholder="Contá por qué se descarta" value={other} onChange={(e) => setOther(e.target.value)} />}
            </div>
          </Field>
          <div className="notice gray mt12">Queda en el historial del viaje con tu nombre, la fecha y el motivo. No se puede borrar.</div>
        </Modal>
      )}
    </div>
  )
}
