import { createContext, useContext, useState } from 'react'
import Icon from './Icons'

// Acceso al prototipo. Se guarda solo la huella SHA-256 de "usuario:clave", nunca la clave.
const HASH = '7025d8779def55a33dc8154400c282ecd8acb0ceb848731a6da29e9f5b5842f0'
const KEY = 'simon-auth'

const read = () => { try { return sessionStorage.getItem(KEY) === HASH } catch { return false } }
const write = (v) => { try { v ? sessionStorage.setItem(KEY, HASH) : sessionStorage.removeItem(KEY) } catch { /* sin storage: queda en memoria */ } }

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const Ctx = createContext({ logout: () => {} })
export const useAuth = () => useContext(Ctx)

export default function AuthGate({ children }) {
  const [ok, setOk] = useState(read)
  const logout = () => { write(false); setOk(false) }
  if (ok) return <Ctx.Provider value={{ logout }}>{children}</Ctx.Provider>
  return <Login onOk={() => { write(true); setOk(true) }} />
}

function Login({ onOk }) {
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setErr('')
    const h = await sha256(`${user.trim().toLowerCase()}:${pass}`)
    setBusy(false)
    if (h === HASH) onOk()
    else setErr('Usuario o contraseña incorrectos.')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: 'minmax(0,1.1fr) minmax(380px,1fr)', background: '#fff' }}>
      <div style={{ background: 'var(--navy)', color: '#fff', padding: '48px 56px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div className="row gap8 b" style={{ fontSize: 20 }}>
          <Icon name="globe" size={24} stroke={2.1} style={{ color: '#4ade80' }} />
          <span><span style={{ color: '#4ade80', fontWeight: 600 }}>simon</span> 4.0</span>
        </div>
        <div>
          <span className="pill lg" style={{ background: 'rgba(22,163,74,.18)', color: '#4ade80' }}>SIMON · Assistcargo</span>
          <h1 style={{ fontSize: 44, fontWeight: 800, letterSpacing: '-.03em', marginTop: 18, lineHeight: 1.05 }}>Control de Temperatura</h1>
          <p style={{ opacity: .7, fontSize: 15.5, maxWidth: 460, marginTop: 12, lineHeight: 1.5 }}>
            Medimos, avisamos, documentamos y analizamos la carga que viaja con frío, y gestionamos la siniestralidad hasta el recupero.
          </p>
          <div className="row gap8 mt24">
            {['#16b364', '#f59e0b', '#eab308', '#ef4444', '#ffffff'].map((c) => <span key={c} className="dotc" style={{ background: c, width: 11, height: 11 }} />)}
          </div>
        </div>
        <div className="xs" style={{ opacity: .45 }}>Prototipo navegable · datos de ejemplo · uso interno</div>
      </div>

      <div style={{ display: 'grid', placeItems: 'center', padding: 32 }}>
        <form onSubmit={submit} style={{ width: '100%', maxWidth: 360 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800 }}>Ingresar</h2>
          <div className="muted mt4 mb16">Acceso restringido al equipo de Assistcargo.</div>
          <div className="col gap12">
            <div className="field">
              <label>Usuario</label>
              <input className="input" style={{ height: 42 }} autoFocus autoComplete="username" value={user} onChange={(e) => setUser(e.target.value)} />
            </div>
            <div className="field">
              <label>Contraseña</label>
              <div style={{ position: 'relative' }}>
                <input className="input" style={{ height: 42, paddingRight: 40 }} type={show ? 'text' : 'password'} autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  style={{ position: 'absolute', right: 8, top: 9, border: 0, background: 'none', color: 'var(--muted)' }}><Icon name="eye" size={17} /></button>
              </div>
            </div>
            {err && <div className="notice red">{err}</div>}
            <button className="btn primary lg block" disabled={busy || !user || !pass}><Icon name="lock" size={15} />{busy ? 'Verificando…' : 'Ingresar'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
