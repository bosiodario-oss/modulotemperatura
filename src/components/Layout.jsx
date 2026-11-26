import { NavLink, Link, Outlet, useLocation } from 'react-router-dom'
import Icon from './Icons'
import { useAuth } from './AuthGate'

// Menús de cada producto, con lo NUEVO marcado como en la propuesta (hoja 9).
const NAVS = {
  simon: {
    brand: ['simon', '4.0'],
    user: { initials: 'LG', name: 'Laura Gómez', role: 'Operadora · puesto Mixto' },
    sections: [
      { title: 'General', items: [{ to: '/simon/dashboard', label: 'Dashboard', icon: 'dashboard' }] },
      { title: 'Gestión operativa', items: [
        { label: 'Operación', icon: 'truck', children: [
          { to: '/simon/centro-control', label: 'Centro de Control', isNew: true },
          { to: '/simon/viajes', label: 'Viajes' },
          { to: '/simon/incidentes', label: 'Incidentes' },
          { to: '/simon/informes', label: 'Informes de viaje', isNew: true },
        ] },
        { label: 'Recursos', icon: 'clock', children: [{ to: '/simon/sensores', label: 'Sensores de temperatura', isNew: true }] },
        { to: '/simon/rutas', label: 'Rutas', icon: 'pin', disabled: true },
        { label: 'Notificaciones', icon: 'bell', children: [{ to: '/simon/avisos', label: 'Avisos de temperatura', isNew: true }] },
      ] },
      { title: 'Administración', items: [
        { label: 'Clientes', icon: 'users', children: [{ to: '/simon/clientes/mercaderias', label: 'Mercaderías' }] },
        { label: 'Usuarios', icon: 'user', children: [{ to: '/simon/usuarios/puestos', label: 'Puestos de operador', isNew: true }] },
      ] },
      { title: 'Configuración', items: [
        { label: 'Configuración del sistema', icon: 'gear', children: [
          { to: '/simon/config/perfiles', label: 'Perfiles térmicos', isNew: true },
          { to: '/simon/config/catalogo', label: 'Catálogo de mercaderías', isNew: true },
        ] },
        { to: '/simon/simulador', label: 'Simulador AVL', icon: 'sim', disabled: true },
      ] },
    ],
  },
  mips: {
    brand: ['simon', 'MIPS'],
    user: { initials: 'AR', name: 'Ana Ríos', role: 'Supervisora · siniestros' },
    sections: [
      { title: 'General', items: [{ to: '/mips/dashboard', label: 'Dashboard', icon: 'dashboard', disabled: true }] },
      { title: 'Operación', items: [
        { label: 'Operaciones', icon: 'truck', children: [
          { to: '/mips/vista-general', label: 'Vista general' },
          { to: '/mips/declarar', label: 'Declarar nuevo viaje' },
          { label: 'Vista supervisor', disabled: true }, { label: 'Seguimiento por hora', disabled: true }, { label: 'Status Cliente', disabled: true },
        ] },
        { label: 'Siniestros', icon: 'bell', children: [
          { to: '/mips/siniestros/posibles', label: 'Posibles siniestros', isNew: true },
          { to: '/mips/siniestros/casos', label: 'Casos', isNew: true },
          { to: '/mips/siniestros/recuperos', label: 'Recuperos activos', isNew: true },
        ] },
        { to: '/mips/programas', label: 'Programas', icon: 'grid', disabled: true },
        { to: '/mips/unidades', label: 'Unidades', icon: 'dashboard', disabled: true },
      ] },
    ],
  },
  extranet: {
    brand: ['simon', 'MIPS'],
    tag: 'Extranet del cliente',
    user: { initials: 'MR', name: 'María Ruiz', role: 'Flores Sabana · cliente' },
    sections: [
      { title: 'Extranet del cliente', items: [
        { to: '/extranet/dashboard', label: 'Dashboard', icon: 'dashboard', disabled: true },
        { label: 'Mis viajes', icon: 'truck', children: [{ to: '/extranet/declarar', label: 'Declarar viaje' }] },
        { label: 'Mis cargas con temperatura', icon: 'thermo', children: [{ to: '/extranet/cargas', label: 'Cargas y detalle', isNew: true }] },
        { to: '/extranet/informes', label: 'Informes', icon: 'file', isNew: true },
        { to: '/extranet/siniestros', label: 'Mis siniestros', icon: 'bell', isNew: true },
      ] },
    ],
  },
  assistdata: {
    brand: ['assist', 'data'],
    ad: true,
    user: { initials: 'JL', name: 'José Luis', role: 'Comercial · Assistcargo' },
    sections: [
      { title: 'Reports', items: [
        { to: '/assistdata/logistica', label: 'KPIs Logística', icon: 'truck', disabled: true },
        { to: '/assistdata/seguridad', label: 'KPIs Seguridad', icon: 'shield', disabled: true },
        { to: '/assistdata/kpis', label: 'KPIs Temperatura', icon: 'thermo', isNew: true },
        { to: '/assistdata/datos', label: 'Datos desde MIPS', icon: 'database', isNew: true },
      ] },
    ],
  },
}

const PRODUCTS = [
  { key: 'simon', to: '/simon/centro-control', label: 'SIMON 4.0', color: '#16a34a' },
  { key: 'mips', to: '/mips/vista-general', label: 'SIMON MIPS', color: '#3b82f6' },
  { key: 'extranet', to: '/extranet/cargas', label: 'Extranet cliente', color: '#8b5cf6' },
  { key: 'assistdata', to: '/assistdata/kpis', label: 'AssistData', color: '#f59e0b' },
]

function Brand({ nav }) {
  if (nav.ad) {
    return (
      <div className="brand ad">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.6"><circle cx="12" cy="12" r="9.5" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" fill="#16a34a" /></svg>
        <span><span style={{ fontWeight: 600 }}>assist</span>data</span>
      </div>
    )
  }
  return (
    <div>
      <div className="brand">
        <Icon name="globe" size={24} stroke={2.1} className="logo" />
        <span><span className="logo" style={{ fontWeight: 600 }}>{nav.brand[0]}</span> <span className="prod">{nav.brand[1]}</span></span>
      </div>
      {nav.tag && <div className="xs b" style={{ padding: '0 20px 4px', color: '#7c3aed' }}>{nav.tag}</div>}
    </div>
  )
}

function NavGroup({ item }) {
  const loc = useLocation()
  if (!item.children) {
    if (item.disabled) return <span className="nav-item" style={{ opacity: .55, cursor: 'default' }}><Icon name={item.icon} />{item.label}</span>
    return (
      <NavLink to={item.to} className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
        <Icon name={item.icon} />{item.label}{item.isNew && <span className="tag-new">NUEVO</span>}
      </NavLink>
    )
  }
  const open = item.children.some((c) => c.to && loc.pathname.startsWith(c.to))
  return (
    <div>
      <div className={'nav-item' + (open ? ' active' : '')} style={{ cursor: 'default' }}>
        <Icon name={item.icon} />{item.label}
        {item.children.some((c) => c.isNew) && !open && <span className="dotc" style={{ marginLeft: 'auto', background: 'var(--brand)', width: 6, height: 6 }} />}
        <Icon name={open ? 'chevronDown' : 'chevron'} size={13} style={{ marginLeft: item.children.some((c) => c.isNew) && !open ? 6 : 'auto', opacity: .6 }} />
      </div>
      <div className="nav-sub">
        {item.children.map((c) => c.disabled
          ? <span key={c.label} className="nav-item" style={{ opacity: .5, cursor: 'default' }}>{c.label}</span>
          : (
            <NavLink key={c.to} to={c.to} className={({ isActive }) => 'nav-item' + (isActive || loc.pathname.startsWith(c.to + '/') ? ' active' : '')}>
              {c.label}{c.isNew && <span className="tag-new">NUEVO</span>}
            </NavLink>
          ))}
      </div>
    </div>
  )
}

export default function Layout({ product }) {
  const nav = NAVS[product]
  const { logout } = useAuth()
  return (
    <div className="shell">
      <aside className="sidebar">
        <Brand nav={nav} />
        <nav className="nav">
          {nav.sections.map((s) => (
            <div key={s.title}>
              <div className="nav-sec">{s.title}</div>
              {s.items.map((it) => <NavGroup key={it.label} item={it} />)}
            </div>
          ))}
        </nav>
        <div className="user-chip">
          <span className="avatar">{nav.user.initials}</span>
          <div style={{ minWidth: 0 }}>
            <div className="b small">{nav.user.name}</div>
            <div className="xs muted">{nav.user.role}</div>
          </div>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <Link to="/" className="row gap4 small b muted" title="Inicio"><Icon name="home" size={15} />Inicio</Link>
          <div className="switcher">
            {PRODUCTS.map((p) => (
              <NavLink key={p.key} to={p.to} className={() => (product === p.key ? 'active' : '')}>
                <span className="dot" style={{ background: p.color }} />{p.label}
              </NavLink>
            ))}
          </div>
          <div className="grow" />
          <span className="xs muted">Assistcargo · Control de Temperatura · Datos de ejemplo</span>
          <button className="btn sm" onClick={logout}><Icon name="logout" size={13} />Salir</button>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

// Layout mínimo para quienes entran con un enlace (inspector, liquidador): sin usuario de SIMON.
export function ExternalLayout() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <header className="topbar" style={{ background: '#fff' }}>
        <div className="row gap8 b"><Icon name="globe" size={20} className="logo" style={{ color: 'var(--brand)' }} /><span style={{ color: 'var(--brand)' }}>simon</span> MIPS</div>
        <span className="chip new">Acceso externo al caso</span>
        <div className="grow" />
        <Link to="/mips/siniestros/casos/SIN-0241" className="small b muted row gap4"><Icon name="back" size={13} />Volver al caso (vista interna)</Link>
      </header>
      <main className="page" style={{ maxWidth: 1240, margin: '0 auto' }}><Outlet /></main>
    </div>
  )
}
