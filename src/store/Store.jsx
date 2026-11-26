import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { TRIPS, PROFILES, POSSIBLE_CLAIMS, CASES, INCIDENTS, SENSORS, CLIENT_RULES, CATALOG, NOTIFY_EVENTS, OPERATORS, ME } from '../data/mock'

const Ctx = createContext(null)
const clone = (x) => JSON.parse(JSON.stringify(x))

export function StoreProvider({ children }) {
  const [trips, setTrips] = useState(() => clone(TRIPS))
  const [profiles, setProfiles] = useState(() => clone(PROFILES))
  const [possible, setPossible] = useState(() => clone(POSSIBLE_CLAIMS))
  const [cases, setCases] = useState(() => clone(CASES))
  const [incidents, setIncidents] = useState(() => clone(INCIDENTS))
  const [sensors, setSensors] = useState(() => clone(SENSORS))
  const [rules, setRules] = useState(() => clone(CLIENT_RULES))
  const [catalog, setCatalog] = useState(() => clone(CATALOG))
  const [notify, setNotify] = useState(() => clone(NOTIFY_EVENTS))
  const [operators, setOperators] = useState(() => clone(OPERATORS))
  const [toasts, setToasts] = useState([])

  const toast = useCallback((text, kind = 'ok') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, text, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600)
  }, [])

  const updateTrip = useCallback((id, patch) => setTrips((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t))), [])

  // Operador toma una alarma de la cola "Para atender ahora"
  const attend = useCallback((id) => {
    setTrips((ts) => ts.map((t) => (t.id === id && t.alarm ? { ...t, alarm: { ...t.alarm, owner: 'L. Gómez', sla: null } } : t)))
    setIncidents((is) => is.map((i) => (i.trip === id && i.state === 'Sin atender' ? { ...i, owner: 'L. Gómez', state: 'En gestión' } : i)))
    toast(`Tomaste la alarma de ${id}. Queda en gestión a tu nombre.`)
  }, [toast])

  // Operador marca "posible siniestro" → llega a la bandeja de MIPS
  const markPossible = useCallback((tripId, rule = 'Marcado a mano por el operador') => {
    const trip = trips.find((t) => t.id === tripId)
    if (!trip) return
    updateTrip(tripId, { posibleSiniestro: true })
    setPossible((ps) => ps.some((p) => p.trip === tripId && p.state !== 'descartado') ? ps : [
      { id: 'PS-' + (130 + ps.length), trip: tripId, client: trip.client, merch: trip.merch, route: `${trip.from} → ${trip.to}`, rule, mode: trip.tempMode || 'asistida', when: 'recién', state: 'sinrevisar' },
      ...ps,
    ])
    toast(`${tripId} marcado como posible siniestro. Avisamos al supervisor y al área de siniestros.`, 'warn')
  }, [trips, updateTrip, toast])

  // Supervisor / área de siniestros abre el caso → MIPS arma el caso con la evidencia
  const openClaim = useCallback((psId) => {
    const ps = possible.find((p) => p.id === psId)
    if (!ps) return null
    const next = Math.max(...cases.map((c) => parseInt(c.id.replace('SIN-', ''), 10) || 0), 241) + 1
    const caseId = 'SIN-' + String(next).padStart(4, '0')
    setCases((cs) => [{
      id: caseId, title: `${ps.merch} · ${ps.rule.toLowerCase()}`, trip: ps.trip, client: ps.client, route: ps.route, openedBy: 'Ana Ríos (supervisora)', stage: 1,
      valor: (trips.find((t) => t.id === ps.trip)?.valor) || 50000, reclamado: 0, recupero: 0, days: 0, insurer: 'A confirmar', insurerNo: '', broker: 'Del cliente', inspector: null, liquidador: null,
      stages: [
        { name: 'Denuncia', st: 'Hecho · hoy', cls: 'p-normal', text: `Abierto desde la bandeja de posibles siniestros. Regla: ${ps.rule}. Aseguradora y broker notificados.`, who: 'Manual · supervisora' },
        { name: 'Inspección', st: 'Por asignar', cls: 'p-amber', text: 'Asignar un inspector desde el caso. Le llega un enlace por mail y WhatsApp.', who: 'Manual · inspector' },
        { name: 'Liquidación', st: 'Pendiente', cls: 'p-gray', text: 'Liquidador matriculado.', who: 'Manual · liquidador' },
        { name: 'Recupero', st: 'Pendiente', cls: 'p-gray', text: 'Se activa desde la liquidación si hay algo para recuperar.', who: 'Automático al marcar recupero' },
        { name: 'Cierre', st: 'Pendiente', cls: 'p-gray', text: 'Con la indemnización pagada y el recupero cobrado.', who: 'Manual · área de siniestros' },
      ],
      docs: [], recuperoText: '', recuperos: [], isNew: true,
    }, ...cs])
    setPossible((p) => p.map((x) => (x.id === psId ? { ...x, state: 'abierto', caseId } : x)))
    toast(`Siniestro ${caseId} abierto. MIPS copió el viaje, el informe, las lecturas y los avisos.`)
    return caseId
  }, [possible, cases, trips, toast])

  const discardClaim = useCallback((psId, reason) => {
    setPossible((p) => p.map((x) => (x.id === psId ? { ...x, state: 'descartado', reason } : x)))
    toast('Posible siniestro descartado. Queda registrado con el motivo.')
  }, [toast])

  const updateCase = useCallback((id, patch) => setCases((cs) => cs.map((c) => (c.id === id ? { ...c, ...(typeof patch === 'function' ? patch(c) : patch) } : c))), [])

  const declareTrip = useCallback((data) => {
    const id = 'V-' + (39000 + Math.floor(Math.random() * 900))
    const trip = {
      id, risk: data.segMode ? 'bajo' : 'nc', seg: data.segMode ? 'normal' : 'nocontratada', segNote: data.segMode ? 'Esperando salida' : '',
      temp: data.tempMode ? 'normal' : 'sincontrol', value: null, tempNote: data.tempMode ? 'Arranca al salir de la geocerca' : 'No lleva frío',
      tramo: 'En origen', sensor: data.sensorId ? 'reportando' : null, incid: 0, isNew: true, ...data,
    }
    setTrips((ts) => [trip, ...ts])
    if (data.sensorId) setSensors((ss) => ss.map((s) => (s.id === data.sensorId ? { ...s, trip: id, status: 'reportando', last: 'hace 1 min' } : s)))
    toast(`Viaje ${id} guardado. Pasa a SIMON 4.0 y el control arranca cuando el camión sale de la geocerca de origen.`)
    return id
  }, [toast])

  const updateProfile = useCallback((id, patch) => setProfiles((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p))), [])
  const addProfile = useCallback((p) => setProfiles((ps) => [...ps, p]), [])

  const value = useMemo(() => ({
    me: ME, trips, setTrips, updateTrip, profiles, updateProfile, addProfile, possible, setPossible, cases, updateCase, setCases,
    incidents, setIncidents, sensors, setSensors, rules, setRules, catalog, setCatalog, notify, setNotify, operators, setOperators,
    attend, markPossible, openClaim, discardClaim, declareTrip, toast,
  }), [trips, updateTrip, profiles, updateProfile, addProfile, possible, cases, updateCase, incidents, sensors, rules, catalog, notify, operators, attend, markPossible, openClaim, discardClaim, declareTrip, toast])

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="toasts">
        {toasts.map((t) => (
          <div key={t.id} className={'toast ' + (t.kind === 'warn' ? 'warn' : t.kind === 'err' ? 'err' : '')}>
            <span className="ti">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                {t.kind === 'ok' ? <path d="M5 12l5 5L20 7" /> : <path d="M12 7v6M12 17h.01" />}
              </svg>
            </span>
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export const useStore = () => useContext(Ctx)
