import { Link } from 'react-router-dom'
import Icon from '../components/Icons'
import { useStore } from '../store/Store'

const PRODUCTS = [
  { to: '/simon/centro-control', name: 'SIMON 4.0', tag: 'Monitoreo · donde se controla', color: '#16a34a', bg: '#ecfdf3', icon: 'dashboard',
    items: [['Centro de Control', '/simon/centro-control'], ['Detalle del viaje', '/simon/viajes/V-38512'], ['Viajes', '/simon/viajes'], ['Incidentes', '/simon/incidentes'], ['Informes de viaje', '/simon/informes'], ['Perfiles térmicos', '/simon/config/perfiles'], ['Avisos de temperatura', '/simon/avisos'], ['Sensores', '/simon/sensores']] },
  { to: '/mips/vista-general', name: 'SIMON MIPS', tag: 'Uso interno · carga de datos y siniestros', color: '#3b82f6', bg: '#eff6ff', icon: 'database',
    items: [['Vista general', '/mips/vista-general'], ['Declarar nuevo viaje', '/mips/declarar'], ['Posibles siniestros', '/mips/siniestros/posibles'], ['Casos', '/mips/siniestros/casos'], ['Recuperos activos', '/mips/siniestros/recuperos']] },
  { to: '/extranet/cargas', name: 'Extranet del cliente', tag: 'Dentro de MIPS, con su usuario', color: '#8b5cf6', bg: '#f5f3ff', icon: 'user',
    items: [['Mis cargas con temperatura', '/extranet/cargas'], ['Declarar viaje', '/extranet/declarar'], ['Informes', '/extranet/informes'], ['Mis siniestros', '/extranet/siniestros']] },
  { to: '/assistdata/kpis', name: 'AssistData', tag: 'Lee del datawarehouse, que se alimenta de MIPS', color: '#f59e0b', bg: '#fffbeb', icon: 'chart',
    items: [['KPIs Temperatura', '/assistdata/kpis'], ['Datos desde MIPS', '/assistdata/datos']] },
]

const FIVE = [
  ['Normal', '#16b364', '#fff', 'La carga está bien'],
  ['Fuera de rango', '#fff4e5', '#c2410c', 'Corre el tiempo, sin aviso'],
  ['Preventivo', '#eab308', '#0b1220', 'Alarma preventiva'],
  ['Desvío prolongado', '#ef4444', '#fff', 'Avisa a más gente'],
  ['Crítico', '#0b1220', '#fff', 'Control urgente'],
]

const MODES = [
  ['El más simple', 'Solo temperatura · automática', 'Sin operador. El sistema mide, avisa al cliente y hace el informe.', '#f3f4f6', 'var(--ink)'],
  ['Seguridad con operador', 'Seguridad + temperatura automática', 'El operador cuida la seguridad. La temperatura avisa sola al cliente.', '#f3f4f6', 'var(--ink)'],
  ['Carga delicada', 'Solo temperatura · asistida', 'Un operador sigue cada desvío de temperatura de punta a punta.', '#0b1220', '#fff'],
  ['El más completo', 'Seguridad + temperatura asistida', 'El mismo operador cuida la seguridad y la temperatura.', '#16a34a', '#fff'],
]

export default function Hub() {
  const { trips, possible } = useStore()
  const alarms = trips.filter((t) => t.alarm && !t.alarm.owner).length
  const sinRevisar = possible.filter((p) => p.state === 'sinrevisar').length
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div style={{ background: 'var(--navy)', color: '#fff' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '40px 28px 92px' }}>
          <div className="row between">
            <span className="pill lg" style={{ background: 'rgba(22,163,74,.18)', color: '#4ade80' }}>SIMON · Assistcargo</span>
            <span className="xs" style={{ opacity: .55 }}>Prototipo navegable · datos de ejemplo · noviembre 2026</span>
          </div>
          <h1 style={{ fontSize: 52, fontWeight: 800, letterSpacing: '-.035em', marginTop: 26, lineHeight: 1.02 }}>Control de Temperatura</h1>
          <p style={{ fontSize: 17, opacity: .72, maxWidth: 680, marginTop: 14, lineHeight: 1.5 }}>
            Medimos, avisamos, documentamos y analizamos la carga que viaja con frío, y gestionamos la siniestralidad hasta el recupero.
          </p>
          <div className="row gap12 mt24 wrap">
            <Link to="/simon/centro-control" className="btn primary lg">Abrir Centro de Control <Icon name="arrow" size={15} /></Link>
            <Link to="/simon/viajes/V-38512" className="btn lg" style={{ background: 'rgba(255,255,255,.08)', color: '#fff', borderColor: 'rgba(255,255,255,.16)' }}>Ver un viaje con tramo marítimo</Link>
            {alarms > 0 && <span className="pill lg" style={{ background: 'rgba(239,68,68,.18)', color: '#fca5a5' }}><span className="d" />{alarms} alarmas sin atender</span>}
            {sinRevisar > 0 && <span className="pill lg" style={{ background: 'rgba(234,179,8,.16)', color: '#fde047' }}><span className="d" />{sinRevisar} posibles siniestros sin revisar</span>}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1240, margin: '-60px auto 0', padding: '0 28px 48px' }}>
        <div className="grid g4">
          {PRODUCTS.map((p) => (
            <div key={p.name} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column' }}>
              <div className="row gap8">
                <span style={{ width: 34, height: 34, borderRadius: 10, display: 'grid', placeItems: 'center', background: p.bg, color: p.color }}><Icon name={p.icon} size={18} /></span>
                <div><div className="b" style={{ fontSize: 15 }}>{p.name}</div><div className="xs muted">{p.tag}</div></div>
              </div>
              <div className="col gap4 mt12 grow">
                {p.items.map(([l, to]) => (
                  <Link key={to} to={to} className="row between small" style={{ padding: '6px 8px', borderRadius: 8, color: 'var(--ink-2)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = p.bg)} onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                    {l}<Icon name="chevron" size={13} style={{ color: 'var(--muted-2)' }} />
                  </Link>
                ))}
              </div>
              <Link to={p.to} className="btn block mt12" style={{ borderColor: p.color, color: p.color }}>Entrar</Link>
            </div>
          ))}
        </div>

        <div className="grid g2 mt24" style={{ gridTemplateColumns: '1.1fr 1fr' }}>
          <div className="card pad">
            <div className="section-title">Cinco colores, y en el mar sigue midiendo</div>
            <div className="grid g5" style={{ gap: 8 }}>
              {FIVE.map(([l, bg, fg, s]) => (
                <div key={l}>
                  <div style={{ background: bg, color: fg, borderRadius: 999, padding: '9px 6px', textAlign: 'center', fontWeight: 800, fontSize: 12, border: l === 'Fuera de rango' ? '1.5px solid #f59e0b' : 'none' }}>{l}</div>
                  <div className="xs muted mt8" style={{ textAlign: 'center' }}>{s}</div>
                </div>
              ))}
            </div>
            <div className="divider" />
            <div className="small muted">Rango admitido, límites de riesgo y tiempos preventivo y definitivo, por cliente y mercadería. <b className="txt-green">Nuevo: también por destino.</b> Se guardan tres horas: cuándo pasó, cuándo llegó el dato y cuándo se detectó.</div>
          </div>
          <div className="card pad">
            <div className="section-title">Un producto, cuatro formas de contratarlo</div>
            <div className="grid g2" style={{ gap: 8 }}>
              {MODES.map(([t, s, d, bg, fg]) => (
                <div key={t} style={{ background: bg, color: fg, borderRadius: 12, padding: 12 }}>
                  <div className="b">{t}</div>
                  <div className="xs" style={{ opacity: .7, marginTop: 2 }}>{s}</div>
                  <div className="xs mt8" style={{ opacity: .85 }}>{d}</div>
                </div>
              ))}
            </div>
            <div className="xs muted mt12">Por ahora la seguridad siempre la cuida un operador. El sistema ya queda preparado para la seguridad automática.</div>
          </div>
        </div>

        <div className="card pad mt16">
          <div className="section-title">Del sensor al cierre del siniestro</div>
          <div className="grid g5" style={{ gap: 10 }}>
            {[
              ['1', 'Declarar', 'MIPS, extranet o SIMON 4.0', '/mips/declarar'], ['2', 'Antes de salir', 'Perfil y sensor asignados. Si falta algo: No listo.', '/mips/declarar'],
              ['3', 'En viaje', 'Centro de Control: mide, evalúa y muestra cada viaje en vivo.', '/simon/centro-control'], ['4', 'Desvío', 'Asistida: actúa el operador. Automática: avisa al cliente y verifica que le llegó.', '/simon/incidentes/INC-1047'],
              ['5', 'Llegada y siniestro', 'Informe con mapa. Si hay pérdida: inspección, liquidación y recupero en MIPS.', '/simon/informes/V-38512'],
            ].map(([n, t, d, to]) => (
              <Link key={n} to={to} className="card soft" style={{ padding: 14 }}>
                <span className="avatar green" style={{ width: 28, height: 28 }}>{n}</span>
                <div className="b mt8">{t}</div>
                <div className="xs muted mt4">{d}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
