import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/Store'
import Icon from '../../components/Icons'
import { PageHead, Seg, SegPill, ServiceChips, TempPill } from '../../components/ui'

// Gravedad para ordenar: lo más grave primero, sin buscar viaje por viaje.
const SEG_SCORE = { panico: 11, desvio: 9, detencion: 6, singps: 4, normal: 0, nocontratada: 0 }
const tempScore = (t) => ({ critico: 10, prolongado: t.tempMode === 'asistida' ? 8 : 7, preventivo: 5, sinreportes: 5, fuera: 3 }[t.temp] || 0)
const score = (t) => Math.max(SEG_SCORE[t.seg] || 0, tempScore(t))
const needsAttention = (t) => score(t) > 0

export default function CentroControl() {
  const nav = useNavigate()
  const { trips, attend } = useStore()
  const [puesto, setPuesto] = useState('Mixto')
  const [filter, setFilter] = useState('todos')
  const [q, setQ] = useState('')
  const [secs, setSecs] = useState(40)
  useEffect(() => { const i = setInterval(() => setSecs((s) => (s >= 59 ? 5 : s + 1)), 1000); return () => clearInterval(i) }, [])

  const mine = useMemo(() => trips.filter((t) => !t.hidden || t.isNew).filter((t) =>
    puesto === 'Mixto' ? true : puesto === 'Seguridad' ? !!t.segMode : !!t.tempMode), [trips, puesto])

  const counts = {
    todos: mine.filter(needsAttention).length,
    alarma: mine.filter((t) => t.alarm).length,
    seguridad: mine.filter((t) => (SEG_SCORE[t.seg] || 0) > 0).length,
    temperatura: mine.filter((t) => tempScore(t) > 0 && t.tempMode === 'asistida').length,
    automaticos: mine.filter((t) => t.tempMode === 'automatica').length,
  }
  const segAlarms = mine.filter((t) => t.alarm?.kind === 'seg').length
  const tempAlarms = mine.filter((t) => t.alarm?.kind === 'temp').length

  const rows = mine
    .filter((t) => filter === 'todos' ? true
      : filter === 'alarma' ? !!t.alarm
        : filter === 'seguridad' ? (SEG_SCORE[t.seg] || 0) > 0
          : filter === 'temperatura' ? tempScore(t) > 0 && t.tempMode === 'asistida'
            : t.tempMode === 'automatica')
    .filter((t) => !q || `${t.id} ${t.client} ${t.unit} ${t.merch}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => score(b) - score(a))

  // La cola: solo lo que atiende un operador (lo automático le avisa directo al cliente).
  const queue = mine.filter((t) => t.alarm && (puesto === 'Mixto' || (puesto === 'Seguridad' ? t.alarm.kind === 'seg' : t.alarm.kind === 'temp')))
    .sort((a, b) => (a.alarm.owner ? 1 : 0) - (b.alarm.owner ? 1 : 0) || b.alarm.level - a.alarm.level)

  return (
    <div>
      <PageHead crumb={['Operación', 'Centro de Control']} live={`en vivo, hace ${secs} s`} title="Centro de Control"
        right={<>
          <span className="xs muted">Mi puesto</span>
          <Seg options={['Mixto', 'Seguridad', 'Temperatura']} value={puesto} onChange={setPuesto} />
          <div className="search" style={{ width: 240 }}><Icon name="search" /><input className="input" placeholder="Viaje, cliente o patente" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        </>} />

      <div className="card pad mb16">
        <div className="row between wrap gap8">
          <div>
            <div className="b" style={{ fontSize: 16 }}>{counts.todos} de 48 viajes necesitan atención</div>
            <div className="small muted mt4">{segAlarms} de seguridad y {tempAlarms} de temperatura. Las de temperatura automática le llegan directo al cliente.</div>
          </div>
          <div className="xs muted">Ve todos los viajes de sus clientes: con y sin frío, asistidos y automáticos</div>
        </div>
        <div className="filters mt12">
          {[['todos', 'Todos', null], ['alarma', 'Con alarma', '#ef4444'], ['seguridad', 'Seguridad', '#3b82f6'], ['temperatura', 'Temperatura', '#16a34a'], ['automaticos', 'Automáticos', '#3b82f6']].map(([k, l, c]) => (
            <button key={k} className={`fchip ${filter === k ? 'on' : ''}`} onClick={() => setFilter(k)}>
              {c ? <span className="d" style={{ background: c }} /> : <span className="d" style={{ background: filter === k ? '#fff' : 'var(--ink)' }} />}
              {l} <b>{counts[k]}</b>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 330px', gap: 14, alignItems: 'start' }}>
        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: '38%' }}>Viaje · {rows.length} {filter === 'todos' && !q ? 'de ejemplo' : 'filtrados'}</th>
                <th>Seguridad</th><th>Temperatura</th><th>Tramo</th><th />
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => {
                const hot = t.temp === 'critico' || t.seg === 'panico'
                return (
                  <tr key={t.id} className="click" onClick={() => nav(`/simon/viajes/${t.id}`)} style={hot ? { boxShadow: 'inset 3px 0 0 #ef4444', background: '#fffafa' } : undefined}>
                    <td>
                      <div><b>{t.client}</b> <span className="muted">· {t.merch}</span> {t.isNew && <span className="chip new" style={{ marginLeft: 4 }}>Nuevo</span>}</div>
                      <div className="xs muted mt4">{t.id} · {t.from} → {t.to}</div>
                      <div className="mt4"><ServiceChips trip={t} /></div>
                    </td>
                    <td>
                      {t.segMode ? <SegPill state={t.seg} /> : <span className="pill p-gray"><span className="d" />No contratada</span>}
                      <div className="xs muted mt4">{t.segNote}</div>
                    </td>
                    <td>
                      {t.tempMode ? <TempPill state={t.temp} value={t.value} /> : <span className="pill p-gray"><span className="d" />Sin control</span>}
                      <div className={`xs mt4 ${t.tempNoteCls || 'muted'}`}>{t.tempNote}</div>
                    </td>
                    <td className="small" style={{ color: 'var(--ink-2)' }}>{t.tramo}</td>
                    <td style={{ width: 20 }}><Icon name="chevron" size={14} style={{ color: 'var(--muted-2)' }} /></td>
                  </tr>
                )
              })}
              {rows.length === 0 && <tr><td colSpan={5} className="empty">No hay viajes con este filtro.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="col gap12">
          <div className="card dark" style={{ padding: 14 }}>
            <div className="row between mb12"><b>Para atender ahora</b><span className="xs" style={{ opacity: .55 }}>por gravedad</span></div>
            <div className="col gap8">
              {queue.map((t) => {
                const a = t.alarm
                const dot = a.kind === 'seg' ? (a.warn ? '#eab308' : '#ef4444') : t.temp === 'preventivo' ? '#eab308' : t.temp === 'critico' ? '#ef4444' : '#ef4444'
                return (
                  <div key={t.id} style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 11, padding: 11 }}>
                    <span className="chip" style={{ background: a.kind === 'seg' ? '#dbeafe' : '#dcfce7', color: a.kind === 'seg' ? '#1e3a8a' : '#166534', height: 17, fontSize: 9.5, letterSpacing: '.04em' }}>{a.kind === 'seg' ? 'SEGURIDAD' : 'TEMPERATURA'}</span>
                    <div className="row between gap8 mt8">
                      <div className="row gap8" style={{ minWidth: 0 }}><span className="dotc" style={{ background: dot }} /><b className="small">{a.title}</b></div>
                      {a.owner
                        ? <button className="btn sm white" onClick={() => nav(`/simon/viajes/${t.id}`)}>Ver</button>
                        : <button className="btn sm white" onClick={() => attend(t.id)}>Atender</button>}
                    </div>
                    <div className="xs mt4" style={{ opacity: .7 }}>{a.text}</div>
                    {a.owner
                      ? <div className="xs b mt8" style={{ opacity: .85 }}>En gestión · {a.owner}</div>
                      : <div className="xs b mt8" style={{ color: a.warn ? '#facc15' : '#f87171' }}>{a.sla}</div>}
                  </div>
                )
              })}
              {queue.length === 0 && <div className="small" style={{ opacity: .6 }}>Nada para atender en este puesto.</div>}
            </div>
          </div>

          <div className="card pad">
            <div className="b mb12">Mis viajes en vivo · 48</div>
            {[['Solo seguridad', 31, '#94a3b8'], ['Con temperatura asistida', 10, '#0b1220'], ['Con temperatura automática: los ve, no los atiende', 7, '#3b82f6'], ['Sensores sin reportar', 2, '#ef4444']].map(([l, n, c]) => (
              <div key={l} className="row between small" style={{ padding: '5px 0' }}>
                <span className="row gap8"><span className="dotc" style={{ background: c, borderRadius: 2 }} />{l}</span><b>{n}</b>
              </div>
            ))}
            <div className="notice gray xs mt12">
              Cada viaje dice si la seguridad y la temperatura son asistidas o automáticas. Los automáticos le avisan directo al cliente: el operador los ve, pero no los atiende. La seguridad automática ya queda prevista para cuando se habilite.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
