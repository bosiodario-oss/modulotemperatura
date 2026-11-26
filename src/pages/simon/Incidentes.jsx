import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { PageHead, MenuTag, Kpi, TempPill } from '../../components/ui'
import { TEMP_LONG } from '../../data/mock'
import Icon from '../../components/Icons'
import './operacion.css'

const LEVELS = [['todos', 'Todos'], ['critico', 'Crítico'], ['prolongado', 'Desvío prolongado'], ['preventivo', 'Preventivo'], ['sinreportes', 'Sin reportes']]
const STATE_CLS = { 'Sin atender': 'p-red', 'En gestión': 'p-blue', 'Avisado al cliente': 'p-violet', Resuelto: 'p-normal' }

export default function Incidentes() {
  const { incidents, trips } = useStore()
  const nav = useNavigate()
  const [level, setLevel] = useState('todos')
  const [state, setState] = useState('todos')
  const [mode, setMode] = useState('todos')
  const [q, setQ] = useState('')

  const rows = useMemo(() => incidents.filter((i) => {
    if (level !== 'todos' && i.level !== level) return false
    if (state === 'abiertos' && i.state === 'Resuelto') return false
    if (state === 'resueltos' && i.state !== 'Resuelto') return false
    if (state === 'sinatender' && i.state !== 'Sin atender') return false
    if (mode !== 'todos' && i.mode !== mode) return false
    if (q && ![i.id, i.trip, i.client, i.type].some((x) => x.toLowerCase().includes(q.toLowerCase()))) return false
    return true
  }), [incidents, level, state, mode, q])

  const open = incidents.filter((i) => i.state !== 'Resuelto')

  return (
    <div>
      <PageHead
        crumb={['Operación', 'Incidentes']}
        title="Incidentes"
        sub="Cada desvío es un caso: qué pasó, guía de pasos, historial que no se edita y a quién se avisó."
        right={<div style={{ width: 300 }}><MenuTag path="SIMON 4.0 › Operación › Incidentes" kind="CAMBIA" /></div>}
      />

      <div className="grid g4 mb16">
        <Kpi k="Abiertos" v={open.length} s={`${open.filter((i) => i.mode === 'asistida').length} asistidos · ${open.filter((i) => i.mode === 'automatica').length} automáticos`} />
        <Kpi k="Sin atender" v={incidents.filter((i) => i.state === 'Sin atender').length} vCls="txt-red" s="Escalan al supervisor si nadie confirma" />
        <Kpi k="Posible siniestro" v={incidents.filter((i) => i.posibleSiniestro).length} s="Pasan a la bandeja de MIPS" />
        <Kpi k="Detectados después" v={incidents.filter((i) => i.detected === 'Detectado después').length} s="Llegaron al reconectar tras el mar" />
      </div>

      <div className="card">
        <div className="card-body row gap12 wrap">
          <div className="filters">
            {LEVELS.map(([k, l]) => (
              <button key={k} className={'fchip' + (level === k ? ' on' : '')} onClick={() => setLevel(k)}>
                {k !== 'todos' && <span className="d" style={{ background: { critico: '#0b1220', prolongado: '#ef4444', preventivo: '#eab308', sinreportes: '#ef4444' }[k], border: level === k ? '1px solid #fff' : 0 }} />}
                {l} <b>{k === 'todos' ? incidents.length : incidents.filter((i) => i.level === k).length}</b>
              </button>
            ))}
          </div>
          <div className="grow" />
          <select className="select" style={{ width: 160 }} value={state} onChange={(e) => setState(e.target.value)}>
            <option value="todos">Todos los estados</option>
            <option value="abiertos">Abiertos</option>
            <option value="sinatender">Sin atender</option>
            <option value="resueltos">Resueltos</option>
          </select>
          <select className="select" style={{ width: 170 }} value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="todos">Asistida y automática</option>
            <option value="asistida">Temp. asistida</option>
            <option value="automatica">Temp. automática</option>
          </select>
          <div className="search" style={{ width: 230 }}>
            <Icon name="search" />
            <input className="input" placeholder="Incidente, viaje o cliente" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <table className="table">
          <thead>
            <tr><th>Incidente</th><th>Viaje</th><th>Tipo</th><th>Nivel</th><th>Detección</th><th>Servicio</th><th>Abierto</th><th>Responsable</th><th>Estado</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((i) => {
              const t = trips.find((x) => x.id === i.trip)
              return (
                <tr key={i.id} className="click" onClick={() => nav(`/simon/incidentes/${i.id}`)}>
                  <td className="mono b">{i.id}</td>
                  <td>
                    <div className="b">{i.client}</div>
                    <div className="xs muted">{i.trip}{t ? ` · ${t.merch}` : ''}</div>
                  </td>
                  <td>
                    {i.type}
                    {i.posibleSiniestro && <div className="mt4"><span className="chip sin">Posible siniestro</span></div>}
                  </td>
                  <td>{i.level === 'sinreportes' ? <TempPill state="sinreportes" /> : <span className={`pill ${{ critico: 'p-crit', prolongado: 'p-prol', preventivo: 'p-prev' }[i.level]}`}><span className="d" />{TEMP_LONG[i.level]} · {String(i.peak).replace('.', ',')}°</span>}</td>
                  <td className="small">{i.detected === 'Detectado después' ? <span className="pill p-violet">Detectado después</span> : <span className="muted">En tiempo real</span>}</td>
                  <td><span className={`chip ${i.mode === 'asistida' ? 'temp' : 'auto'}`}>Temp. {i.mode === 'asistida' ? 'asistida' : 'automática'}</span></td>
                  <td className="small muted nowrap">{i.opened}</td>
                  <td className="small">{i.owner || <span className="txt-red b">Nadie</span>}</td>
                  <td><span className={`pill ${STATE_CLS[i.state] || 'p-gray'}`}>{i.state}</span></td>
                  <td><Link to={`/simon/incidentes/${i.id}`} className="link green" onClick={(e) => e.stopPropagation()}>Ver</Link></td>
                </tr>
              )
            })}
            {!rows.length && <tr><td colSpan={10}><div className="empty">No hay incidentes con esos filtros.</div></td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
