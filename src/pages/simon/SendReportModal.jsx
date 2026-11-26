import { useState } from 'react'
import { Modal } from '../../components/ui'
import { useStore } from '../../store/Store'
import { RECIPIENTS } from './informesData'

// Enviar el informe a los destinatarios que el cliente autorizó.
export default function SendReportModal({ report, onClose, clientView }) {
  const { toast } = useStore()
  const [sel, setSel] = useState(() => [...report.recipients])
  const [extra, setExtra] = useState('')
  const toggle = (k) => setSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))
  return (
    <Modal
      title="Enviar informe"
      sub={`${report.id} · ${report.trip} · ${report.client}`}
      onClose={onClose}
      footer={<>
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className="btn primary" disabled={!sel.length && !extra} onClick={() => {
          toast(`Informe ${report.id} enviado a ${sel.length + (extra ? 1 : 0)} destinatario(s). Queda registrado quién lo recibió.`)
          onClose()
        }}>Enviar</button>
      </>}
    >
      <div className="notice gray mb12">
        {clientView ? 'Elegí a quién se lo mandamos. Assistcargo lo envía con la huella digital del informe.' : 'Solo se envía a los destinatarios que el cliente autorizó. Sale con la huella digital para que nadie lo pueda alterar.'}
      </div>
      <div className="col gap8">
        {RECIPIENTS.map(([k, l]) => {
          const authorized = clientView || report.recipients.includes(k)
          return (
            <label key={k} className="check" style={{ padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 9, opacity: authorized ? 1 : .5 }}>
              <input type="checkbox" checked={sel.includes(k)} disabled={!authorized} onChange={() => toggle(k)} />
              <span className="grow b small">{l}</span>
              {!authorized && <span className="xs muted">No autorizado por el cliente</span>}
              {authorized && !clientView && <span className="chip new">Autorizado</span>}
            </label>
          )
        })}
        <div className="field mt8">
          <label>Otro destinatario {clientView ? '' : '(requiere autorización del cliente)'}</label>
          <input className="input" placeholder="correo@empresa.com" value={extra} onChange={(e) => setExtra(e.target.value)} />
        </div>
      </div>
    </Modal>
  )
}
