import { useState } from 'react'
import Icon from '../../components/Icons'
import { MenuTag } from '../../components/ui'
import './assistdata.css'

const FLOW = [
  { name: 'SIMON 4.0', text: 'Recibe lecturas de cualquier marca de sensor en un formato común. Guarda lecturas, desvíos y avisos.', c: '#16a34a', bg: '#ecfdf3' },
  { arrow: 'Al cerrar cada desvío y cada viaje. Lecturas cada 15 min' },
  { name: 'SIMON MIPS', text: 'Tablas nuevas de temperatura, colgadas del viaje que ya existe.', c: '#2563eb', bg: '#eff6ff' },
  { arrow: 'Carga habitual del datawarehouse' },
  { name: 'Datawarehouse', text: 'Mismas tablas, con historia de todos los clientes.', c: '#7c3aed', bg: '#f5f3ff' },
  { arrow: 'Consulta' },
  { name: 'AssistData', text: 'KPIs Temperatura, con todos los filtros.', c: '#d97706', bg: '#fffbeb' },
]

const TABLES = [
  { name: 'viaje_temperatura', grain: '1 fila por viaje con control', fields: [
    'viaje_id (el de MIPS)', 'cliente, mercadería, perfil térmico y sus límites', 'servicio de temperatura y cobertura', 'modo, origen, destino, país, puertos',
    'transportista, naviera o aerolínea, buque o vuelo', 'marca de sensor (Tive, Sensitech u otras) y cantidad', 'inicio y fin controlados', 'sin_desvios (sí o no), estado peor',
    'minutos fuera, °C·h sobre y bajo el rango, horas sobre la referencia +3 y +6 °C, tramo seguido más largo, ciclos', 'temperatura mínima, máxima, media y cinética media',
    'temperatura al salir (carga a temperatura)', 'lecturas esperadas, recibidas y tardías', 'cortes de energía y aperturas de puerta', 'valor declarado (USD)', 'versión y fecha del informe',
  ] },
  { name: 'desvio', grain: '1 fila por desvío', fields: [
    'desvio_id, viaje_id, sensor', 'inicio, fin, duración y pico', 'nivel máximo: preventivo, prolongado, crítico',
    'tramo: origen, ruta, puerto de salida, navegación, puerto de llegada, última milla', 'lugar (geocerca) y posición si hubo GPS',
    'detección: en el momento o al reconectar, y su retraso', 'causa: corte de energía, puerta, espera en puerto, carga caliente, falla de sensor, sin informar',
    'responsable del tramo', 'acuse, normalización, escalamientos', 'intervención: contacto con naviera, reconexión, corrección de consigna…', 'cortado a tiempo (sí o no)', 'servicio con que se gestionó',
  ] },
  { name: 'aviso', grain: '1 fila por aviso', fields: [
    'aviso_id, desvio_id', 'rol: cliente, operador, supervisor, receptor, broker…', 'canal: correo o WhatsApp', 'enviado, recibido, leído, confirmado', 'escalado (sí o no)',
  ] },
  { name: 'lectura_15min', grain: '1 fila por sensor cada 15 min', fields: [
    'viaje_id, sensor_id, posición (aire puerta, aire centro, sonda de producto), desde, hasta', 'temperatura mínima, máxima y media', 'humedad media, luz máxima, golpe máximo',
    'cantidad de lecturas', 'hora de recepción (para medir el retraso)', 'estado del tramo (dentro o fuera de rango)',
  ] },
  { name: 'tramo_viaje', grain: '1 fila por tramo', fields: [
    'viaje_id, tramo o hito: carga, puerto, transbordo, aduana, apertura…', 'inicio, fin, minutos', 'minutos fuera de rango', 'corregido a mano (sí o no) y por quién',
  ] },
  { name: 'inspeccion_preventiva', grain: '1 fila por inspección preventiva, en origen o destino', fields: [
    'viaje_id, lugar, inspector, fecha', 'precinto, consigna, revisión previa del equipo de frío', 'temperatura en el núcleo de 5 cajas',
    'muestras y resultados: histamina, sensorial, exudado', 'nivel de daño acordado, fotos con huella',
  ] },
  { name: 'condicion_pago_seguro', grain: '1 fila por condición de pago evaluada', fields: [
    'viaje_id, póliza, condición de pago', 'se cumplió (sí o no), valor medido', 'tramo de pago si corresponde',
  ] },
]

const INDICATORS = [
  ['Viajes sin desvíos', 'Viajes que nunca pasaron el tiempo de tolerancia fuera del rango, sobre viajes con control', 'viaje_temperatura'],
  ['Tiempo en rango', '1 − minutos fuera de rango / minutos controlados', 'viaje_temperatura'],
  ['Desvíos cada 100 viajes', 'Desvíos / viajes con control × 100', 'desvio'],
  ['Exposición (°C·h)', 'Suma de los grados por encima o por debajo del límite, por cada hora afuera', 'lectura_15min'],
  ['Condición de pago cumplida', 'Viajes en que se cumplió la condición de pago de la póliza / viajes con control', 'condicion_pago_seguro'],
  ['Temperatura cinética media', 'Fórmula de Arrhenius sobre las lecturas (estándar de la industria farmacéutica)', 'lectura_15min'],
  ['Valor de carga con desvíos', 'Suma del valor declarado de los viajes con algún desvío', 'viaje_temperatura'],
  ['Detectados después', 'Desvíos conocidos al reconectar el sensor / total de desvíos', 'desvio'],
  ['Cobertura de datos', 'Lecturas recibidas / lecturas esperadas según la frecuencia del sensor', 'viaje_temperatura'],
  ['Retraso de los datos', 'Hora de recepción − hora de la lectura', 'lectura_15min'],
  ['Salieron con la carga en rango', 'Primera lectura después de cerrar la puerta, dentro del rango', 'viaje_temperatura'],
  ['Tiempo medio de acuse', 'Hora en que se tomó el aviso − hora de envío', 'aviso'],
  ['Tiempo hasta normalizar', 'Fin del desvío (estable) − inicio', 'desvio'],
  ['Minutos fuera por tramo y puerto', 'Suma de minutos fuera de rango por tramo y por geocerca', 'tramo_viaje'],
  ['Siniestros y recuperos', 'Casos, montos reclamados y recuperados. Se cargan en MIPS y pasan directo al datawarehouse', 'casos de MIPS'],
]

export default function DatosMips() {
  const [q, setQ] = useState('')
  const [tableSel, setTableSel] = useState(null)
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const rows = INDICATORS.filter(([a, b, c]) => (!q || norm(a + ' ' + b + ' ' + c).includes(norm(q))) && (!tableSel || c === tableSel))

  return (
    <div className="ad-page">
      <div className="row between wrap gap12 mb16">
        <div>
          <div className="crumb"><span>AssistData</span><span>›</span><b>Datos desde MIPS</b></div>
          <h1 className="ad-h mt4" style={{ fontSize: 24 }}>Qué tiene que llegar al datawarehouse, y desde dónde</h1>
          <div className="ad-under" style={{ marginBottom: 6 }} />
          <div className="small muted">El datawarehouse se alimenta de MIPS. Por eso SIMON 4.0 le pasa a MIPS lo que calcula, y desde ahí sigue el camino de siempre.</div>
        </div>
        <div style={{ minWidth: 420 }}><MenuTag path="SIMON 4.0 › MIPS › datawarehouse › AssistData" /></div>
      </div>

      <div className="ad-body" style={{ marginTop: 0 }}>
        <div className="dw-flow">
          {FLOW.map((b, i) => b.arrow ? (
            <div className="dw-arrow" key={i}><span>{b.arrow}</span><span className="ln" /></div>
          ) : (
            <div key={i} className="dw-box" style={{ borderColor: b.c, background: b.bg }}>
              <h4 style={{ color: b.c === '#d97706' ? '#b45309' : b.c }}>{b.name}</h4>
              <p>{b.text}</p>
            </div>
          ))}
        </div>
        <div className="notice gray mt16">
          Las lecturas completas, minuto a minuto, quedan en SIMON 4.0 para el detalle del viaje y el informe. Al datawarehouse van resumidas cada 15 minutos: alcanza para todos los indicadores y no lo llena de datos.
        </div>

        <div className="row between mt24 mb12 wrap gap8">
          <div>
            <h2 className="ad-h2">Las siete tablas</h2>
            <div className="ad-under" style={{ marginBottom: 0 }} />
          </div>
          <span className="small muted">Tocá una tabla para ver qué indicadores salen de ella.</span>
        </div>
        <div className="grid g3">
          {TABLES.map((t) => (
            <div key={t.name} className="dw-table" style={{ cursor: 'pointer', outline: tableSel === t.name ? '2px solid var(--brand)' : 'none' }}
              onClick={() => setTableSel(tableSel === t.name ? null : t.name)}>
              <div className="hd"><span className="mono">{t.name}</span><span className="xs">{t.grain}</span></div>
              <ul>{t.fields.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
          ))}
          <div className="dw-table" style={{ background: 'var(--surface-2)' }}>
            <div className="hd" style={{ background: '#334155' }}><span className="b">Tablas de apoyo</span></div>
            <div style={{ padding: '10px 12px', fontSize: 11.5, color: 'var(--ink-2)', lineHeight: 1.6 }}>
              Perfiles térmicos y sus versiones · sensores y proveedor · puertos y geocercas · buques y vuelos.
              <div className="mt8">Clientes, mercaderías, transportistas y valor declarado ya están en MIPS y se cruzan por <span className="mono">viaje_id</span>.</div>
            </div>
          </div>
        </div>

        <div className="row between mt24 mb12 wrap gap12">
          <div>
            <h2 className="ad-h2">Cómo se calcula cada indicador</h2>
            <div className="ad-under" style={{ marginBottom: 4 }} />
            <div className="small muted">Los mismos que usa el mercado global de cadena de frío. Se calculan igual para todos los clientes.</div>
          </div>
          <div className="row gap8">
            {tableSel && <button className="btn sm" onClick={() => setTableSel(null)}><span className="mono">{tableSel}</span><Icon name="x" size={12} /></button>}
            <div className="search" style={{ width: 260 }}>
              <Icon name="search" />
              <input className="input" placeholder="Buscar indicador o tabla" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="card" style={{ overflow: 'hidden', boxShadow: 'none' }}>
          <table className="table dw-ind">
            <thead><tr><th style={{ width: '24%' }}>Indicador</th><th>Cómo se calcula</th><th style={{ width: '18%' }}>Tabla</th></tr></thead>
            <tbody>
              {rows.map(([a, b, c]) => (
                <tr key={a}>
                  <td className="b">{a}</td>
                  <td className="muted">{b}</td>
                  <td className="mono">{c}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={3} className="empty">No hay indicadores que coincidan.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="ad-foot">La integración técnica la definen Desarrollo y Datos. Los siniestros y recuperos se cargan en MIPS y pasan directo al datawarehouse.</div>
      </div>
    </div>
  )
}
