import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../store/Store'
import { TripDetail } from '../simon/DetalleViaje'
import { TEMP_STATES, fmtT } from '../../data/mock'

// Extranet: el cliente (Flores Sabana) ve todas sus cargas con frío, asistidas y automáticas, y elige una.
export default function MisCargas() {
  const { id } = useParams()
  const nav = useNavigate()
  const { trips } = useStore()
  const mine = trips.filter((t) => t.client === 'Flores Sabana' && t.tempMode && t.id !== 'V-38775')
  const sel = mine.find((t) => t.id === id) || mine.find((t) => t.id === 'V-38512') || mine[0]

  return (
    <div>
      <div className="row between mb12">
        <h1 className="page-title" style={{ fontSize: 19 }}>Mis cargas con temperatura</h1>
        <span className="xs muted">{mine.length} en viaje · asistidas y automáticas · elegí una</span>
      </div>
      <div className="grid mb16" style={{ gridTemplateColumns: `repeat(${Math.min(mine.length, 4)}, minmax(0,1fr))` }}>
        {mine.map((t) => {
          const on = t.id === sel?.id
          const c = TEMP_STATES[t.temp]?.color
          return (
            <button key={t.id} onClick={() => nav(`/extranet/cargas/${t.id}`)} className="card" style={{ textAlign: 'left', padding: '11px 14px', border: on ? '1.5px solid var(--navy)' : undefined, background: '#fff' }}>
              <div className="row between">
                <div className="row gap8"><span className="dotc" style={{ background: c }} /><b>{t.merch} → {t.to.split(',')[0]}</b></div>
                <b style={{ fontSize: 15 }}>{fmtT(t.value)}</b>
              </div>
              <div className="xs muted mt4">{t.id} · Temp. {t.tempMode === 'asistida' ? 'asistida' : 'automática'} · {t.id === 'V-38512' ? '1 desvío en gestión' : t.temp === 'mar' ? 'navegando' : 'en orden'}</div>
            </button>
          )
        })}
      </div>
      {sel ? <TripDetail key={sel.id} trip={sel} audience="cliente" /> : <div className="card empty">No tenés cargas con temperatura en viaje.</div>}
    </div>
  )
}
