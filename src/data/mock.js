// Datos de ejemplo de la propuesta "Control de Temperatura · SIMON".
// Todo lo que aparece en las pantallas sale de acá (o del store, que parte de acá).

// ---------- Estados de temperatura (cinco colores + estados de dato) ----------
export const TEMP_STATES = {
  normal:     { label: 'Normal',            cls: 'p-normal', color: '#16b364', rank: 0, desc: 'La carga está bien' },
  fuera:      { label: 'Fuera de rango',    cls: 'p-fuera',  color: '#f59e0b', rank: 1, desc: 'Salió del rango admitido. Corre el tiempo, sin aviso' },
  preventivo: { label: 'Preventivo',        cls: 'p-prev',   color: '#eab308', rank: 2, desc: 'Se cumplió el tiempo preventivo. Alarma preventiva' },
  prolongado: { label: 'Desvío prol.',      cls: 'p-prol',   color: '#ef4444', rank: 3, desc: 'Se cumplió el tiempo definitivo. Avisa a más gente' },
  critico:    { label: 'Crítico',           cls: 'p-crit',   color: '#0b1220', rank: 4, desc: 'Pasó el límite de riesgo. Control urgente' },
  sincontrol: { label: 'Sin control',       cls: 'p-gray',   color: '#94a3b8', rank: -1 },
  sinreportes:{ label: 'Sin reportes',      cls: 'p-dashed', color: '#ef4444', rank: 2 },
  mar:        { label: 'En el mar',         cls: 'p-blue',   color: '#3b82f6', rank: 0 },
}
export const TEMP_FIVE = ['normal', 'fuera', 'preventivo', 'prolongado', 'critico']
export const TEMP_LONG = { normal: 'Normal', fuera: 'Fuera de rango', preventivo: 'Preventivo', prolongado: 'Desvío prolongado', critico: 'Crítico' }

export const SEG_STATES = {
  normal:      { label: 'Normal',          cls: 'p-normal' },
  desvio:      { label: 'Desvío de ruta',  cls: 'p-prol' },
  detencion:   { label: 'Detención',       cls: 'p-prev' },
  singps:      { label: 'Sin GPS',         cls: 'p-prev' },
  panico:      { label: 'Botón de pánico', cls: 'p-crit' },
  nocontratada:{ label: 'No contratada',   cls: 'p-gray' },
}
export const RISK = { critico: ['Crítico', 'p-red'], alto: ['Alto', 'p-red'], medio: ['Medio', 'p-amber'], bajo: ['Bajo', 'p-normal'], nc: ['No contratado', 'p-gray'] }

// ---------- Usuarios / roles ----------
export const ME = { name: 'Laura Gómez', initials: 'LG', role: 'Operadora · puesto Mixto' }
export const ROLES = {
  OP: 'Operador', SU: 'Supervisor', AS: 'Área de siniestros', CM: 'Coordinador de MIPS',
  IN: 'Inspector', LQ: 'Liquidador', CL: 'Cliente', AB: 'Aseguradora, broker, receptor',
}

// ---------- Clientes ----------
export const CLIENTS = [
  { id: 'c1', name: 'Frigorífico Pampa', country: 'AR', service: { seg: 'asistida', temp: 'asistida' }, siniestralidad: true },
  { id: 'c2', name: 'Electro Sur', country: 'AR', service: { seg: 'asistida', temp: null }, siniestralidad: false },
  { id: 'c3', name: 'Salmones del Sur', country: 'CL', service: { seg: null, temp: 'asistida' }, siniestralidad: true },
  { id: 'c4', name: 'Lácteos del Litoral', country: 'AR', service: { seg: 'asistida', temp: 'automatica' }, siniestralidad: true },
  { id: 'c5', name: 'Flores Sabana', country: 'CO', service: { seg: 'asistida', temp: 'asistida' }, siniestralidad: true },
  { id: 'c6', name: 'Quickfood', country: 'AR', service: { seg: 'asistida', temp: 'automatica' }, siniestralidad: false },
  { id: 'c7', name: 'Berries Andinos', country: 'AR', service: { seg: null, temp: 'automatica' }, siniestralidad: false },
  { id: 'c8', name: 'Farma Andina', country: 'AR', service: { seg: 'asistida', temp: 'asistida' }, siniestralidad: true },
  { id: 'c9', name: 'Tecno Import', country: 'AR', service: { seg: 'asistida', temp: null }, siniestralidad: false },
  { id: 'c10', name: 'Distribuidora Norte', country: 'AR', service: { seg: 'asistida', temp: null }, siniestralidad: false },
]

// ---------- Perfiles térmicos ----------
// riesgoFrio / minAceptado / maxAceptado / riesgoCalor en °C; tiempos en minutos.
export const PROFILES = [
  { id: 'p1', name: 'Ultracongelado pescado', riesgoFrio: -55, min: -50, max: -35, riesgoCalor: -30, prevMax: 10, defMax: 20, prevMin: 10, defMin: 20, margen: 0.5, estable: 15, reglas: 4, clientes: 2, luz: true, humedad: false, expMax: 8 },
  { id: 'p2', name: 'Congelado', riesgoFrio: -30, min: -22, max: -16, riesgoCalor: -12, prevMax: 20, defMax: 60, prevMin: 30, defMin: 90, margen: 0.5, estable: 15, reglas: 11, clientes: 6, luz: true, humedad: false, expMax: 10 },
  { id: 'p3', name: 'Refrigerado carnes', riesgoFrio: -2.5, min: -1, max: 2, riesgoCalor: 5, prevMax: 20, defMax: 45, prevMin: 20, defMin: 60, margen: 0.5, estable: 15, reglas: 6, clientes: 3, luz: true, humedad: false, expMax: 6 },
  { id: 'p4', name: 'Fresco pescado', riesgoFrio: -1.5, min: 0, max: 4, riesgoCalor: 8, prevMax: 20, defMax: 45, prevMin: 30, defMin: 60, margen: 0.5, estable: 15, reglas: 3, clientes: 2, luz: true, humedad: true, expMax: 5 },
  { id: 'p5', name: 'Flores frescas', riesgoFrio: 0, min: 1, max: 5, riesgoCalor: 10, prevMax: 30, defMax: 90, prevMin: 30, defMin: 90, margen: 0.5, estable: 15, reglas: 5, clientes: 1, luz: true, humedad: true, expMax: 8 },
  { id: 'p6', name: 'Lácteos', riesgoFrio: 0, min: 2, max: 8, riesgoCalor: 12, prevMax: 30, defMax: 60, prevMin: 30, defMin: 60, margen: 0.5, estable: 15, reglas: 2, clientes: 1, luz: false, humedad: false, expMax: 10 },
  { id: 'p7', name: 'Vacunas 2-8', riesgoFrio: 0, min: 2, max: 8, riesgoCalor: 12, prevMax: 10, defMax: 30, prevMin: 10, defMin: 30, margen: 0.3, estable: 10, reglas: 3, clientes: 1, luz: true, humedad: false, expMax: 3 },
  { id: 'p8', name: 'Frutas finas', riesgoFrio: -1, min: 0, max: 2, riesgoCalor: 6, prevMax: 30, defMax: 90, prevMin: 30, defMin: 90, margen: 0.5, estable: 15, reglas: 4, clientes: 1, luz: false, humedad: true, expMax: 8 },
]

// ---------- Catálogo de mercaderías ----------
export const CATALOG = [
  { id: 'm1', name: 'Salmón fresco', family: 'Pescados', origin: 'MIPS', profile: 'p4', frio: true },
  { id: 'm2', name: 'Salmón congelado', family: 'Pescados', origin: 'MIPS', profile: 'p2', frio: true },
  { id: 'm3', name: 'Trucha', family: 'Pescados', origin: 'MIPS', profile: 'p2', frio: true },
  { id: 'm4', name: 'Harina de pescado', family: 'Pescados', origin: 'MIPS', profile: null, frio: false },
  { id: 'm5', name: 'Langostinos', family: 'Mariscos', origin: 'SIMON', profile: 'p1', frio: true },
  { id: 'm6', name: 'Cortes vacunos congelados', family: 'Carnes', origin: 'MIPS', profile: 'p2', frio: true },
  { id: 'm7', name: 'Menudencias congeladas', family: 'Carnes', origin: 'MIPS', profile: 'p2', frio: true },
  { id: 'm8', name: 'Cortes vacunos enfriados', family: 'Carnes', origin: 'MIPS', profile: 'p3', frio: true },
  { id: 'm9', name: 'Rosas', family: 'Flores', origin: 'MIPS', profile: 'p5', frio: true },
  { id: 'm10', name: 'Claveles', family: 'Flores', origin: 'MIPS', profile: 'p5', frio: true },
  { id: 'm11', name: 'Hortensias', family: 'Flores', origin: 'SIMON', profile: 'p5', frio: true },
  { id: 'm12', name: 'Quesos', family: 'Lácteos', origin: 'MIPS', profile: 'p6', frio: true },
  { id: 'm13', name: 'Vacunas', family: 'Medicamentos', origin: 'MIPS', profile: 'p7', frio: true },
  { id: 'm14', name: 'Arándanos', family: 'Frutas', origin: 'MIPS', profile: 'p8', frio: true },
  { id: 'm15', name: 'Hamburguesas congeladas', family: 'Carnes', origin: 'MIPS', profile: 'p2', frio: true },
  { id: 'm16', name: 'Electrónicos', family: 'General', origin: 'MIPS', profile: null, frio: false },
  { id: 'm17', name: 'Celulares', family: 'General', origin: 'MIPS', profile: null, frio: false },
  { id: 'm18', name: 'Electrodomésticos', family: 'General', origin: 'MIPS', profile: null, frio: false },
]

// Reglas por cliente + mercadería + destino (manda la más específica)
export const CLIENT_RULES = [
  { id: 'r1', client: 'c3', merch: 'Salmón', dest: 'China', profile: 'p1', note: 'Sin cambios al perfil', luz: true, hum: false, src: 'MIPS' },
  { id: 'r2', client: 'c3', merch: 'Salmón', dest: 'Perú', profile: 'p4', note: 'Cambio: rojo a los 45 min por calor', luz: true, hum: true, src: 'MIPS', changed: true },
  { id: 'r3', client: 'c3', merch: 'Salmón', dest: 'Cualquier otro', profile: 'p2', note: 'Sin cambios al perfil', luz: false, hum: false, src: 'MIPS' },
  { id: 'r4', client: 'c3', merch: 'Trucha', dest: 'Cualquiera', profile: 'p2', note: 'Sin cambios al perfil', luz: false, hum: false, src: 'MIPS' },
  { id: 'r5', client: 'c3', merch: 'Harina de pescado', dest: 'Cualquiera', profile: null, note: 'No necesita frío', luz: false, hum: false, src: 'MIPS' },
  { id: 'r6', client: 'c5', merch: 'Rosas', dest: 'Cualquiera', profile: 'p5', note: 'Sin cambios al perfil', luz: true, hum: true, src: 'MIPS' },
  { id: 'r7', client: 'c5', merch: 'Claveles', dest: 'Estados Unidos', profile: 'p5', note: 'Cambio: amarillo a los 20 min', luz: true, hum: true, src: 'MIPS', changed: true },
  { id: 'r8', client: 'c1', merch: 'Cortes vacunos congelados', dest: 'Cualquiera', profile: 'p2', note: 'Sin cambios al perfil', luz: true, hum: false, src: 'MIPS' },
  { id: 'r9', client: 'c1', merch: 'Menudencias congeladas', dest: 'China', profile: 'p2', note: 'Cambio: riesgo por calor -15 °C', luz: true, hum: false, src: 'MIPS', changed: true },
  { id: 'r10', client: 'c8', merch: 'Vacunas', dest: 'Cualquiera', profile: 'p7', note: 'Sin cambios al perfil', luz: true, hum: false, src: 'MIPS' },
]

// ---------- Sensores ----------
export const SENSORS = [
  { id: 'TV-77812', brand: 'Tive', model: 'Solo 5G', trip: 'V-38512', owner: 'Assistcargo · alquiler', battery: 64, last: 'hace 3 min', calib: '03/2027', status: 'reportando', probes: 3 },
  { id: 'ST-2210918', brand: 'Sensitech', model: 'TempTale GEO', trip: 'V-38790', owner: 'Assistcargo · venta', battery: 94, last: 'hace 2 min', calib: '08/2027', status: 'reportando', probes: 1 },
  { id: 'TV-77655', brand: 'Tive', model: 'Solo 5G', trip: 'V-38831', owner: 'Assistcargo · alquiler', battery: 71, last: 'hace 1 min', calib: '05/2027', status: 'reportando', probes: 2 },
  { id: 'TV-77701', brand: 'Tive', model: 'Solo 5G', trip: 'V-38744', owner: 'Cliente', battery: 38, last: 'hace 12 min', calib: '01/2027', status: 'demora', probes: 1 },
  { id: 'ST-2209411', brand: 'Sensitech', model: 'TempTale GEO', trip: 'V-38775', owner: 'Cliente', battery: 88, last: 'hace 4 min', calib: '11/2027', status: 'reportando', probes: 2 },
  { id: 'EM-50012', brand: 'Emerson', model: 'GO Real-Time', trip: 'V-38912', owner: 'Assistcargo · alquiler', battery: 77, last: 'hace 6 min', calib: '06/2027', status: 'reportando', probes: 1 },
  { id: 'EM-50034', brand: 'Emerson', model: 'GO Real-Time', trip: 'V-38598', owner: 'Cliente', battery: 59, last: 'hace 5 min', calib: '04/2027', status: 'reportando', probes: 1 },
  { id: 'TV-77590', brand: 'Tive', model: 'Solo 5G', trip: 'V-38702', owner: 'Assistcargo · alquiler', battery: 12, last: 'hace 2 h 10 min', calib: '02/2027', status: 'sinreportes', probes: 1 },
  { id: 'ST-2207760', brand: 'Sensitech', model: 'TempTale Ultra', trip: 'V-38655', owner: 'Assistcargo · venta', battery: 81, last: 'hace 4 d', calib: '09/2027', status: 'mar', probes: 1 },
  { id: 'TV-77830', brand: 'Tive', model: 'Solo 5G', trip: 'V-38920', owner: 'Assistcargo · alquiler', battery: 92, last: 'hace 1 min', calib: '12/2027', status: 'reportando', probes: 2 },
  { id: 'EM-50051', brand: 'Emerson', model: 'GO Real-Time', trip: 'V-38610', owner: 'Cliente', battery: 66, last: 'hace 7 min', calib: '07/2027', status: 'reportando', probes: 1 },
  { id: 'TV-77845', brand: 'Tive', model: 'Solo 5G', trip: 'V-38540', owner: 'Cliente', battery: 83, last: 'hace 2 min', calib: '10/2027', status: 'reportando', probes: 1 },
  { id: 'TV-77850', brand: 'Tive', model: 'Solo 5G', trip: 'V-38551', owner: 'Cliente', battery: 90, last: 'hace 1 d', calib: '10/2027', status: 'mar', probes: 1 },
  { id: 'TV-77901', brand: 'Tive', model: 'Solo 5G', trip: null, owner: 'Assistcargo · stock', battery: 100, last: '—', calib: '11/2027', status: 'disponible', probes: 3 },
  { id: 'ST-2211003', brand: 'Sensitech', model: 'TempTale GEO', trip: null, owner: 'Assistcargo · stock', battery: 100, last: '—', calib: '10/2027', status: 'disponible', probes: 1 },
]

// ---------- Viajes ----------
// cov: 'seg' | 'temp' | 'ambos'. segMode/tempMode: 'asistida' | 'automatica' | null.
export const TRIPS = [
  { id: 'V-38831', client: 'Frigorífico Pampa', clientId: 'c1', merch: 'Cortes vacunos congelados', from: 'Buenos Aires', to: 'Rotterdam', destCountry: 'Países Bajos',
    segMode: 'asistida', tempMode: 'asistida', unit: 'AB123CD', risk: 'bajo', seg: 'normal', segNote: 'En ruta',
    temp: 'critico', value: -9.8, tempNote: 'Límite de riesgo -12°', tramo: 'Terrestre origen', sensor: 'reportando', sensorId: 'TV-77655', incid: 1, profile: 'p2',
    posibleSiniestro: true, alarm: { kind: 'temp', title: 'Frigorífico Pampa · Crítico', text: 'Carga congelada en -9,8°: superó el límite de riesgo.', sla: 'Sin atender 3 min · escala en 2 min', level: 4 }, carrier: 'Transportes del Plata', port: 'Buenos Aires', vessel: 'MSC Paola', valor: 182000 },
  { id: 'V-64015', client: 'Electro Sur', clientId: 'c2', merch: 'Electrónicos', from: 'Zárate', to: 'Córdoba', destCountry: 'Argentina',
    segMode: 'asistida', tempMode: null, unit: 'AE512KD', risk: 'alto', seg: 'desvio', segNote: '3,2 km fuera del corredor',
    temp: 'sincontrol', value: null, tempNote: 'No lleva frío', tramo: 'Ruta 9 · km 212', sensor: null, incid: 1,
    alarm: { kind: 'seg', title: 'Electro Sur · Desvío de ruta', text: 'El camión salió del corredor autorizado hace 6 min.', sla: 'Sin atender 1 min', level: 3.5 }, carrier: 'Logística Centro', valor: 95000 },
  { id: 'V-38790', client: 'Salmones del Sur', clientId: 'c3', merch: 'Salmón fresco', from: 'Puerto Montt', to: 'Lima', destCountry: 'Perú',
    segMode: null, tempMode: 'asistida', unit: 'GXK047', risk: 'nc', seg: 'nocontratada', segNote: '',
    temp: 'prolongado', value: 5.6, tempNote: '52 min afuera', tramo: 'Terrestre', sensor: 'reportando', sensorId: 'ST-2210918', incid: 1, profile: 'p4',
    alarm: { kind: 'temp', title: 'Salmones del Sur · Prolongado', text: 'Salmón fresco en 5,6° hace 52 min.', owner: 'L. Gómez', level: 3 }, carrier: 'Inlog', valor: 64000 },
  { id: 'V-38744', client: 'Lácteos del Litoral', clientId: 'c4', merch: 'Quesos', from: 'Rafaela', to: 'Montevideo', destCountry: 'Uruguay',
    segMode: 'asistida', tempMode: 'automatica', unit: 'AD901LM', risk: 'medio', seg: 'detencion', segNote: '25 min sin moverse',
    temp: 'prolongado', value: 9.4, tempNote: 'Aviso al cliente: entregado y leído', tempNoteCls: 'txt-blue', tramo: 'Ruta 14 · Gualeguaychú', sensor: 'demora', sensorId: 'TV-77701', incid: 1, profile: 'p6',
    posibleSiniestro: true, alarm: { kind: 'seg', title: 'Lácteos del Litoral · Detención', text: '25 min detenido fuera de parada. La temperatura va en automático: el cliente ya recibió su aviso.', sla: 'Sin atender 4 min', level: 2.5, warn: true }, carrier: 'Transportes Litoral', valor: 48000 },
  { id: 'V-38775', client: 'Flores Sabana', clientId: 'c5', merch: 'Rosas', from: 'Chía', to: 'Maasdijk', destCountry: 'Países Bajos',
    segMode: 'asistida', tempMode: 'asistida', unit: 'VCS002', risk: 'bajo', seg: 'normal', segNote: 'En puerto',
    temp: 'preventivo', value: 6.4, tempNote: '34 min afuera', tramo: 'Puerto Santa Marta', sensor: 'reportando', sensorId: 'ST-2209411', incid: 1, profile: 'p5',
    alarm: { kind: 'temp', title: 'Flores Sabana · Preventivo', text: 'Rosas en 6,4° en el puerto de Santa Marta.', owner: 'M. Quinteiro', level: 2 }, carrier: 'TransAndes', port: 'Santa Marta', vessel: 'MV Atlántico Sur', valor: 58000 },
  { id: 'V-38912', client: 'Quickfood', clientId: 'c6', merch: 'Hamburguesas congeladas', from: 'San Jorge', to: 'Mendoza', destCountry: 'Argentina',
    segMode: 'asistida', tempMode: 'automatica', unit: 'AF330TR', risk: 'medio', seg: 'singps', segNote: 'Hace 12 min',
    temp: 'normal', value: -18.2, tempNote: 'Sensor reporta', tramo: 'Ruta 7 · San Luis', sensor: 'reportando', sensorId: 'EM-50012', incid: 0, profile: 'p2', carrier: 'Frío Express', valor: 41000 },
  { id: 'V-38598', client: 'Berries Andinos', clientId: 'c7', merch: 'Arándanos', from: 'Concordia', to: 'Miami', destCountry: 'Estados Unidos',
    segMode: null, tempMode: 'automatica', unit: 'JGR390', risk: 'nc', seg: 'nocontratada', segNote: '',
    temp: 'fuera', value: 2.3, tempNote: 'Corre el tiempo · sin aviso', tempNoteCls: 'txt-blue', tramo: 'Terrestre', sensor: 'reportando', sensorId: 'EM-50034', incid: 0, profile: 'p8', carrier: 'Inlog', valor: 72000 },
  { id: 'V-38920', client: 'Farma Andina', clientId: 'c8', merch: 'Vacunas', from: 'Pilar', to: 'Rosario', destCountry: 'Argentina',
    segMode: 'asistida', tempMode: 'asistida', unit: 'AE118ZX', risk: 'bajo', seg: 'normal', segNote: 'En ruta',
    temp: 'normal', value: 4.1, tempNote: 'Rango 2° a 8°', tramo: 'Ruta 9 · Campana', sensor: 'reportando', sensorId: 'TV-77830', incid: 0, profile: 'p7', carrier: 'Pharma Log', valor: 310000 },
  { id: 'V-64102', client: 'Tecno Import', clientId: 'c9', merch: 'Celulares', from: 'Ezeiza', to: 'La Plata', destCountry: 'Argentina',
    segMode: 'asistida', tempMode: null, unit: 'AC447PQ', risk: 'bajo', seg: 'normal', segNote: 'Con custodia',
    temp: 'sincontrol', value: null, tempNote: 'No lleva frío', tramo: 'Autopista Bs. As. – La Plata', sensor: null, incid: 0, carrier: 'Custodia Sur', valor: 420000 },
  { id: 'V-64230', client: 'Distribuidora Norte', clientId: 'c10', merch: 'Electrodomésticos', from: 'Tucumán', to: 'Salta', destCountry: 'Argentina',
    segMode: 'asistida', tempMode: null, unit: 'AH216CL', risk: 'critico', seg: 'panico', segNote: 'Botón de pánico',
    temp: 'sincontrol', value: null, tempNote: 'No lleva frío', tramo: 'RN 9 · Metán', sensor: null, incid: 0, hidden: true, carrier: 'Norte Cargas', valor: 88000 },
  { id: 'V-38702', client: 'Berries Andinos', clientId: 'c7', merch: 'Arándanos', from: 'Concordia', to: 'Buenos Aires', destCountry: 'Argentina',
    segMode: 'asistida', tempMode: 'asistida', unit: 'MHT905', risk: 'bajo', seg: 'normal', segNote: 'En ruta',
    temp: 'sinreportes', value: 1.2, tempNote: 'Última 1,2° · hace 2 h 10', tramo: 'Ruta 14', sensor: 'sinreportes', sensorId: 'TV-77590', incid: 1, profile: 'p8', hidden: true, carrier: 'Inlog', valor: 36000 },
  { id: 'V-38655', client: 'Salmones del Sur', clientId: 'c3', merch: 'Salmón congelado', from: 'Puerto Montt', to: 'Shanghái', destCountry: 'China',
    segMode: null, tempMode: 'asistida', unit: 'Contenedor', risk: 'nc', seg: 'nocontratada', segNote: '',
    temp: 'mar', value: -21.4, tempNote: 'En el mar, previsto', tramo: 'Navegación', sensor: 'mar', sensorId: 'ST-2207760', incid: 0, profile: 'p1', hidden: true, vessel: 'COSCO Pride', valor: 154000 },
  { id: 'V-38610', client: 'Frigorífico Pampa', clientId: 'c1', merch: 'Menudencias congeladas', from: 'San Antonio de Areco', to: 'Buenos Aires', destCountry: 'Argentina',
    segMode: 'asistida', tempMode: 'automatica', unit: 'VUN829', risk: 'bajo', seg: 'normal', segNote: 'En ruta',
    temp: 'normal', value: -19.0, tempNote: 'Sensor reporta', tramo: 'Ruta 8', sensor: 'reportando', sensorId: 'EM-50051', incid: 0, profile: 'p2', hidden: true, carrier: 'Transportes del Plata', valor: 27000 },
  { id: 'V-38512', client: 'Flores Sabana', clientId: 'c5', merch: 'Rosas', from: 'Chía, Colombia', to: 'Maasdijk, Países Bajos', destCountry: 'Países Bajos', container: 'MSKU 418220-7',
    segMode: 'asistida', tempMode: 'asistida', unit: 'MSKU 418220-7', risk: 'bajo', seg: 'normal', segNote: 'En ruta',
    temp: 'normal', value: 3.4, tempNote: 'Reportando', tramo: 'Terrestre destino', sensor: 'reportando', sensorId: 'TV-77812', incid: 1, profile: 'p5', hidden: true, featured: true, carrier: 'TransAndes', port: 'Santa Marta', vessel: 'MV Atlántico Sur', valor: 64000 },
  { id: 'V-38540', client: 'Flores Sabana', clientId: 'c5', merch: 'Claveles', from: 'Bogotá', to: 'Miami', destCountry: 'Estados Unidos',
    segMode: null, tempMode: 'automatica', unit: 'Aéreo', risk: 'nc', seg: 'nocontratada', segNote: '', temp: 'normal', value: 2.1, tempNote: 'En orden', tramo: 'Aéreo', sensor: 'reportando', sensorId: 'TV-77845', incid: 0, profile: 'p5', hidden: true, valor: 22000 },
  { id: 'V-38551', client: 'Flores Sabana', clientId: 'c5', merch: 'Hortensias', from: 'Rionegro', to: 'Ámsterdam', destCountry: 'Países Bajos',
    segMode: null, tempMode: 'automatica', unit: 'MSKU 552019-3', risk: 'nc', seg: 'nocontratada', segNote: '', temp: 'mar', value: 4.0, tempNote: 'Navegando', tramo: 'Navegación', sensor: 'mar', sensorId: 'TV-77850', incid: 0, profile: 'p5', hidden: true, valor: 47000 },
]

export const coverageLabel = (t) => t.segMode && t.tempMode ? 'Seguridad + temperatura' : t.tempMode ? 'Solo temperatura' : 'Solo seguridad'
export const coverageCls = (t) => t.segMode && t.tempMode ? 'cov' : t.tempMode ? 'cov-temp' : 'cov-seg'
export const coverageSub = (t) => [
  t.segMode ? `Seg. ${t.segMode === 'asistida' ? 'asistida' : 'automática'}` : 'sin seguridad',
  t.tempMode ? `Temp. ${t.tempMode === 'asistida' ? 'asistida' : 'automática'}` : 'sin temperatura',
].join(' · ')
export const fmtT = (v, d = 1) => v == null ? '—' : `${v.toFixed(d).replace('.', ',')}°`
export const fmtUSD = (v) => 'USD ' + v.toLocaleString('es-AR')
export const profileById = (id) => PROFILES.find((p) => p.id === id)

// ---------- Viaje destacado V-38512 (detalle, extranet, informe, siniestro) ----------
// Ruta con coordenadas reales; la navegación no tiene posición (sin GPS en el mar).
export const ROUTE_38512 = {
  stages: [
    { name: 'Chía, Colombia', type: 'Terrestre', note: 'Salió 03/11 08:10 · 1 d 2 h', status: 'done' },
    { name: 'Santa Marta', type: 'Puerto origen', note: '1 incidente amarillo', noteCls: 'txt-amber', status: 'done' },
    { name: 'Navegación', type: 'Marítimo', note: 'Datos recuperados · 1 rojo · 6 h sin datos', noteCls: 'txt-red', status: 'done', sea: true },
    { name: 'Vlissingen, Países Bajos', type: 'Puerto destino', note: 'Reconectó en 1 h 12', status: 'done' },
    { name: 'Maasdijk, Países Bajos', type: 'Terrestre destino', note: 'En curso', noteCls: 'txt-blue', status: 'current' },
  ],
  land1: [[4.861, -74.058], [5.55, -73.83], [6.55, -73.4], [7.45, -73.55], [8.31, -73.62], [9.3, -73.75], [10.25, -74.05], [11.241, -74.205]],
  sea: [[11.241, -74.205], [12.4, -73.0], [14.8, -70.5], [18.3, -65.6], [23.5, -58], [30, -47], [37, -33], [43.5, -19], [47.5, -9], [49.6, -3.5], [50.7, 0.9], [51.443, 3.573]],
  land2: [[51.443, 3.573], [51.6, 3.85], [51.82, 4.05], [51.963, 4.213]],
  points: [
    { n: 1, name: 'Chía, Colombia · origen', ll: [4.861, -74.058], date: '03/11 08:10', t: 3.1, st: 'normal', what: 'Carga verificada: pulpa 3,1 °C, contenedor prefriado a 2,0 °C.' },
    { n: 2, name: 'Aguachica · parada', ll: [8.31, -73.62], date: '03/11 19:40 · 45 min', t: 3.3, st: 'normal', what: 'Descanso del chofer, contenedor cerrado. Sin novedades.' },
    { n: 3, name: 'Santa Marta · puerto', ll: [11.241, -74.205], date: '04/11 14:20 · 46 min', t: 6.4, st: 'preventivo', what: 'INC-1042 preventivo. Apertura por inspección autorizada.' },
    { n: 4, name: 'Santa Marta · zarpe', ll: [12.0, -73.4], date: '05/11 06:00', t: 3.2, st: 'mar', what: 'Embarque en MV Atlántico Sur. Aviso de inicio de navegación.' },
    { n: 5, name: 'Navegación', ll: [30, -47], date: '09/11 03:05 a 06:23', t: 7.8, st: 'prolongado', what: 'INC-1047 desvío prolongado. Sin posición exacta: detectado al llegar a puerto.' },
    { n: 6, name: 'Navegación', ll: [43.5, -19], date: '12/11 10:00 a 16:00', t: null, st: 'fuera', what: 'El dispositivo no registró lecturas durante 6 h.' },
    { n: 7, name: 'Vlissingen · puerto', ll: [51.443, 3.573], date: '17/11 05:00 a 07:40', t: 3.6, st: 'critico', what: 'Reconexión 06:12 y recuperación de datos. Apertura autorizada por control fitosanitario.' },
    { n: 8, name: 'Maasdijk · destino', ll: [51.963, 4.213], date: '19/11 14:10', t: 3.4, st: 'normal', what: 'Entrega y fin del control.' },
  ],
}

// Lecturas horarias de los 3 sensores (frente, medio, puerta), 03/11 08:00 → 19/11 14:00.
const START = Date.UTC(2026, 10, 3, 11, 0) // 08:00 UTC-3
const HOURS = 16 * 24 + 6
function seeded(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280 } }
export const READINGS_38512 = (() => {
  const rnd = seeded(7)
  const out = []
  for (let h = 0; h <= HOURS; h++) {
    const ts = START + h * 3600e3
    const day = h / 24
    let base = 3.1 + Math.sin(h / 9) * 0.35 + (rnd() - 0.5) * 0.25
    // INC-1042 Santa Marta (04/11 ~14:20) → h≈30
    if (h >= 29 && h <= 31) base = [5.2, 6.4, 4.9][h - 29]
    // INC-1047 navegación 09/11 03:05 → 06:23 → h≈139-142 (pico 7,8)
    if (h >= 139 && h <= 142) base = [6.2, 7.8, 7.4, 5.9][h - 139]
    const gap = h >= 219 && h <= 225 // 12/11 10:00-16:00 sin datos
    const sea = day >= 1.9 && day < 13.85
    const vliss = h >= 333 && h <= 335
    if (vliss) base = 3.6 + (h - 333) * 0.15
    if (h >= 380) base = 3.4 + (rnd() - 0.5) * 0.1
    out.push({
      ts, h, sea, gap,
      frente: gap ? null : +(base - 0.25 + (rnd() - 0.5) * 0.15).toFixed(2),
      medio: gap ? null : +(base + 0.1 + (rnd() - 0.5) * 0.15).toFixed(2),
      puerta: gap ? null : +(base + (h >= 29 && h <= 31 ? 0.6 : 0.2) + (h >= 139 && h <= 142 ? 0 : 0) + (rnd() - 0.5) * 0.2).toFixed(2),
    })
  }
  return out
})()
export const READINGS_START = START
export const EVENTS_38512 = [
  { n: 1, h: 0, st: 'normal', label: 'Salida de Chía', sub: '3,1 °C en rango' },
  { n: 2, h: 11, st: 'normal', label: 'Parada Aguachica', sub: '45 min · contenedor cerrado' },
  { n: 3, h: 30, st: 'preventivo', label: 'INC-1042 · Preventivo', sub: 'Santa Marta · 6,4 °C · 46 min' },
  { n: 4, h: 46, st: 'mar', label: 'Zarpe · inicio navegación', sub: 'MV Atlántico Sur' },
  { n: 5, h: 140, st: 'prolongado', label: 'INC-1047 · Desvío prolongado', sub: 'Navegación · pico 7,8 °C · 3 h 10' },
  { n: 6, h: 222, st: 'fuera', label: 'Sin datos 6 h', sub: '12/11 10:00 a 16:00' },
  { n: 7, h: 333, st: 'critico', label: 'Reconexión Vlissingen', sub: '17/11 06:12 · datos recuperados' },
  { n: 8, h: 390, st: 'normal', label: 'Entrega en Maasdijk', sub: '19/11 14:10' },
]
export const ALERTS_LUZ_38512 = [30, 334] // aperturas autorizadas (horas)

// ---------- Incidentes ----------
export const INCIDENTS = [
  { id: 'INC-1047', trip: 'V-38512', client: 'Flores Sabana', type: 'Desvío prolongado por calor', level: 'prolongado', detected: 'Detectado después', mode: 'asistida',
    summary: 'Navegando, sin señal, la carga estuvo 3 h 10 min por encima de 5° y llegó a 7,8°. Nos enteramos al llegar a Vlissingen, 8 días después. La temperatura ya volvió a la normalidad; falta cerrar la gestión.',
    peak: 7.8, out: '3 h 10', exposure: '5,9 °C·h', detectedAfter: '8 días después', now: '3,4° normal', owner: 'M. Quinteiro', state: 'En gestión', opened: '17/11 06:12', posibleSiniestro: true, siniestro: 'SIN-0241' },
  { id: 'INC-1042', trip: 'V-38512', client: 'Flores Sabana', type: 'Preventivo en puerto', level: 'preventivo', detected: 'En tiempo real', mode: 'asistida',
    summary: 'Apertura por inspección antinarcóticos autorizada en Santa Marta. 46 min fuera de rango, pico 6,4°.', peak: 6.4, out: '46 min', exposure: '0,9 °C·h', now: 'Cerrado', owner: 'L. Gómez', state: 'Resuelto', opened: '04/11 14:20' },
  { id: 'INC-1051', trip: 'V-38831', client: 'Frigorífico Pampa', type: 'Crítico por calor', level: 'critico', detected: 'En tiempo real', mode: 'asistida',
    summary: 'La carga congelada llegó a -9,8°, por encima del límite de riesgo de -12°. Alarma inmediata.', peak: -9.8, out: '38 min', exposure: '2,4 °C·h', now: '-9,8° crítico', owner: null, state: 'Sin atender', opened: 'hace 3 min', posibleSiniestro: true },
  { id: 'INC-1052', trip: 'V-38790', client: 'Salmones del Sur', type: 'Desvío prolongado por calor', level: 'prolongado', detected: 'En tiempo real', mode: 'asistida',
    summary: 'Salmón fresco en 5,6° desde hace 52 min.', peak: 5.6, out: '52 min', exposure: '1,4 °C·h', now: '5,6° prolongado', owner: 'L. Gómez', state: 'En gestión', opened: 'hace 52 min' },
  { id: 'INC-1053', trip: 'V-38744', client: 'Lácteos del Litoral', type: 'Desvío prolongado por calor', level: 'prolongado', detected: 'En tiempo real', mode: 'automatica',
    summary: 'Quesos en 9,4°. Temperatura automática: el aviso se envió directo al cliente (entregado y leído).', peak: 9.4, out: '1 h 05', exposure: '3,1 °C·h', now: '9,4° prolongado', owner: 'Automático', state: 'Avisado al cliente', opened: 'hace 1 h', posibleSiniestro: true },
  { id: 'INC-1049', trip: 'V-38775', client: 'Flores Sabana', type: 'Preventivo en puerto', level: 'preventivo', detected: 'En tiempo real', mode: 'asistida',
    summary: 'Rosas en 6,4° en el puerto de Santa Marta.', peak: 6.4, out: '34 min', exposure: '0,6 °C·h', now: '6,4° preventivo', owner: 'M. Quinteiro', state: 'En gestión', opened: 'hace 34 min' },
  { id: 'INC-1048', trip: 'V-38702', client: 'Berries Andinos', type: 'Sensor sin reportar', level: 'sinreportes', detected: 'En tiempo real', mode: 'asistida',
    summary: 'El sensor no reporta desde hace 2 h 10. Última lectura 1,2°.', peak: 1.2, out: '—', exposure: '—', now: 'Sin datos', owner: 'L. Gómez', state: 'En gestión', opened: 'hace 2 h' },
]

export const INC_1047_STEPS = [
  { id: 's1', text: 'Avisar al cliente con el gráfico del desvío', sub: 'Hecho 17/11 06:31 · logística de Flores Sabana', done: true },
  { id: 's2', text: 'Pedir a la naviera la causa del desvío', sub: 'Hecho 17/11 07:02 · confirmó corte de energía de 2 h 50', done: true },
  { id: 's3', text: 'Adjuntar la constancia de la naviera', sub: 'Queda como evidencia en el informe', done: true },
  { id: 's4', text: 'Pedir inspección de la carga al llegar', sub: 'Al receptor en Maasdijk: pulpa de 5 cajas y fotos', done: false },
  { id: 's5', text: 'Registrar el resultado de la inspección', sub: 'Con eso se puede marcar el incidente como resuelto', done: false },
]
export const INC_1047_TIMELINE = [
  { t: '09/11 03:05', st: 'fuera', ring: true, text: 'Se pasó del rango: 5,3°', sub: 'Empieza a correr el tiempo afuera' },
  { t: '09/11 03:35', st: 'preventivo', text: 'Amarillo: preventivo', sub: 'Lleva 30 min afuera, pico 6,9°' },
  { t: '09/11 04:35', st: 'prolongado', text: 'Rojo: desvío prolongado', sub: 'Lleva 90 min afuera. Pico 7,8° a las 04:10' },
  { t: '09/11 05:48', st: 'normal', text: 'Volvió al rango: 4,4°', sub: 'Empieza a contar la estabilidad (15 min)' },
  { t: '09/11 05:58', st: 'fuera', ring: true, text: 'Se volvió a pasar: 5,2°', sub: 'No llegó a estabilizar; sigue el mismo incidente' },
  { t: '09/11 06:23', st: 'normal', text: 'Volvió al rango: 4,5°', sub: 'Ya debajo del margen de retorno' },
  { t: '09/11 06:38', st: 'normal', text: 'Normalizado', sub: '15 min estable. Queda abierto para gestión' },
  { t: '17/11 06:12', st: 'mar', text: 'Lo supimos al llegar a Vlissingen', sub: 'Llegaron 5.076 lecturas guardadas en el viaje' },
  { t: '17/11 06:13', st: 'mar', text: 'Avisos enviados', sub: 'Cliente, operador y supervisor, por correo y WhatsApp' },
  { t: '17/11 06:29', st: 'normal', text: 'Lo tomó M. Quinteiro', sub: '17 min después del aviso' },
]
export const INC_1047_NOTIFY = [
  { who: 'Operador de turno', role: 'OP', ch: 'Correo 06:13', st: 'Tomado 06:29', cls: 'p-normal' },
  { who: 'Cliente · logística', role: 'CL', ch: 'WhatsApp 06:13', st: 'Recibido 06:15', cls: 'p-normal' },
  { who: 'Cliente · logística', role: 'CL', ch: 'Correo 06:13', st: 'Leído 06:40', cls: 'p-normal' },
  { who: 'Supervisor Assistcargo', role: 'SU', ch: 'WhatsApp 06:13', st: 'Recibido 06:13', cls: 'p-normal' },
  { who: 'Receptor en destino', role: 'AB', ch: 'Correo 06:40', st: 'Enviado', cls: 'p-amber' },
  { who: 'Broker de seguro', role: 'AB', ch: 'Correo 07:10', st: 'Leído 08:02', cls: 'p-normal' },
]
export const INC_1047_LOG = [
  { who: 'MQ', type: 'Llamado', t: '17/11 06:31', text: 'Hablé con logística del cliente. Piden inspección de la carga al llegar a Maasdijk.' },
  { who: 'MQ', type: 'Correo', t: '17/11 06:44', text: 'Mandé al receptor el gráfico del incidente y el pedido de inspección.' },
  { who: 'MQ', type: 'Nota', t: '17/11 07:02', text: 'La naviera confirma un corte de energía del contenedor de 2 h 50 el 09/11.' },
]

// Avisos (pestaña Avisos del detalle) — viaje automático V-38744
export const AVISOS_38744 = [
  { who: 'Cliente · jefa de calidad', ch: 'Correo', icon: '@', st: 'Entregado y leído', cls: 'p-normal', t: '10:02 · 10:05' },
  { who: 'Cliente · jefa de calidad', ch: 'WhatsApp', icon: 'WA', st: 'Entregado y leído', cls: 'p-normal', t: '10:02 · 10:03' },
  { who: 'Cliente · logística', ch: 'Correo rebotado', icon: '@', st: 'No entregado', cls: 'p-red', t: '10:02' },
  { who: 'Cliente · logística', ch: 'Reintento por otro canal', icon: 'WA', st: 'Reintento: entregado', cls: 'p-amber', t: '10:04' },
]

// ---------- Matriz de avisos (Notificaciones › Avisos de temperatura) ----------
export const NOTIFY_ROLES = [
  { k: 'CL', name: 'Cliente', color: '#2563eb' }, { k: 'TR', name: 'Transportista', color: '#f59e0b' },
  { k: 'AD', name: 'Aduana', color: '#64748b' }, { k: 'RD', name: 'Receptor', color: '#db2777' },
  { k: 'OP', name: 'Operador', color: '#16a34a' }, { k: 'SU', name: 'Supervisor', color: '#0b1220' },
  { k: 'AS', name: 'Siniestros', color: '#b91c1c' },
]
// valores: 0 nada, 1 correo, 2 WhatsApp, 3 los dos
export const NOTIFY_EVENTS = [
  { group: 'Temperatura', items: [
    { k: 'preventivo', name: 'Preventivo', dot: '#eab308', v: { CL: 1, TR: 2, AD: 0, RD: 0, OP: 1, SU: 0, AS: 0 } },
    { k: 'prolongado', name: 'Desvío prolongado', dot: '#ef4444', v: { CL: 3, TR: 2, AD: 0, RD: 1, OP: 1, SU: 2, AS: 0 } },
    { k: 'critico', name: 'Crítico', dot: '#0b1220', v: { CL: 3, TR: 2, AD: 1, RD: 3, OP: 3, SU: 2, AS: 1 } },
    { k: 'normal', name: 'Volvió a la normalidad', dot: '#16b364', v: { CL: 1, TR: 0, AD: 0, RD: 0, OP: 1, SU: 0, AS: 0 } },
  ] },
  { group: 'Comunicación y tramo marítimo', items: [
    { k: 'sinrep', name: 'Sin reportes', ring: '#ef4444', v: { CL: 1, TR: 2, AD: 0, RD: 0, OP: 1, SU: 2, AS: 0 } },
    { k: 'entra', name: 'Entra al tramo marítimo', ring: '#3b82f6', v: { CL: 1, TR: 0, AD: 0, RD: 0, OP: 1, SU: 0, AS: 0 } },
    { k: 'reconecto', name: 'Reconectó en puerto', ring: '#3b82f6', v: { CL: 1, TR: 0, AD: 0, RD: 0, OP: 1, SU: 0, AS: 0 } },
    { k: 'noreconecto', name: 'No reconectó a tiempo', ring: '#ef4444', v: { CL: 3, TR: 0, AD: 0, RD: 0, OP: 1, SU: 2, AS: 0 } },
    { k: 'faltan', name: 'Faltan datos', ring: '#f59e0b', v: { CL: 1, TR: 0, AD: 0, RD: 0, OP: 1, SU: 0, AS: 0 } },
    { k: 'tarde', name: 'Desvío detectado después', dot: '#7c3aed', v: { CL: 3, TR: 0, AD: 0, RD: 0, OP: 1, SU: 2, AS: 0 } },
  ] },
  { group: 'Otros', items: [
    { k: 'apertura', name: 'Apertura fuera de zona', dot: '#0b1220', v: { CL: 3, TR: 2, AD: 0, RD: 0, OP: 1, SU: 2, AS: 0 } },
    { k: 'informe', name: 'Informe listo', ring: '#16b364', v: { CL: 1, TR: 0, AD: 1, RD: 1, OP: 0, SU: 0, AS: 0 } },
    { k: 'siniestro', name: 'Posible siniestro · también área de siniestros', dot: '#b91c1c', v: { CL: 0, TR: 0, AD: 0, RD: 0, OP: 1, SU: 3, AS: 3 } },
  ] },
]
export const SERVICE_TIMES = [
  ['Sin reportes en tierra', '20 min'], ['Espera para reconectar tras el mar', '6 h'], ['Frecuencia de medición esperada', '10 min'],
  ['Avisar cuando se normaliza', 'Sí'], ['Aviso no entregado', 'Otro canal'],
]

// ---------- Puestos de operador ----------
export const OPERATORS = [
  { id: 'o1', name: 'Laura Gómez', initials: 'LG', puesto: 'Mixto', turno: 'Mañana 06–14', clients: ['Frigorífico Pampa', 'Electro Sur', 'Salmones del Sur', 'Lácteos del Litoral', 'Flores Sabana', 'Quickfood', 'Berries Andinos', 'Farma Andina', 'Tecno Import'], live: 48, online: true },
  { id: 'o2', name: 'Martín Quinteiro', initials: 'MQ', puesto: 'Temperatura', turno: 'Mañana 06–14', clients: ['Flores Sabana', 'Salmones del Sur', 'Farma Andina'], live: 41, online: true },
  { id: 'o3', name: 'Diego Ferreyra', initials: 'DF', puesto: 'Seguridad', turno: 'Mañana 06–14', clients: ['Electro Sur', 'Tecno Import', 'Distribuidora Norte', 'Quickfood'], live: 57, online: true },
  { id: 'o4', name: 'Sofía Herrera', initials: 'SH', puesto: 'Mixto', turno: 'Tarde 14–22', clients: ['Frigorífico Pampa', 'Lácteos del Litoral', 'Berries Andinos'], live: 0, online: false },
  { id: 'o5', name: 'Pablo Ibáñez', initials: 'PI', puesto: 'Temperatura', turno: 'Noche 22–06', clients: ['Flores Sabana', 'Salmones del Sur', 'Frigorífico Pampa', 'Farma Andina'], live: 0, online: false },
]

// ---------- Posibles siniestros / casos (MIPS) ----------
export const POSSIBLE_CLAIMS = [
  { id: 'PS-118', trip: 'V-38512', client: 'Flores Sabana', merch: 'Rosas', route: 'Chía → Maasdijk', rule: 'Desvío que apareció tarde', mode: 'asistida', when: 'hace 8 días', state: 'abierto', caseId: 'SIN-0241' },
  { id: 'PS-121', trip: 'V-38831', client: 'Frigorífico Pampa', merch: 'Cortes vacunos', route: 'Buenos Aires → Rotterdam', rule: 'Llegó a crítico', mode: 'asistida', when: 'hace 6 min', state: 'sinrevisar' },
  { id: 'PS-122', trip: 'V-38744', client: 'Lácteos del Litoral', merch: 'Quesos', route: 'Rafaela → Montevideo', rule: 'Desvío prolongado con mucha exposición', mode: 'automatica', note: 'gestión de siniestralidad contratada', when: 'hace 22 min', state: 'sinrevisar' },
  { id: 'PS-116', trip: 'V-38540', client: 'Flores Sabana', merch: 'Claveles', route: 'Bogotá → Miami', rule: 'Rechazo en destino', mode: 'automatica', when: 'hace 2 días', state: 'descartado', reason: 'El cliente lo resolvió con el receptor' },
]
export const CLAIM_RULES = [
  { n: 1, name: 'Llegó a crítico', text: 'La temperatura pasó el límite de riesgo del perfil. Es la regla del PBI: alarma inmediata.', hot: true },
  { n: 2, name: 'Desvío prolongado con mucha exposición', text: 'Se cumplió el tiempo definitivo y los grados por hora acumulados superan el máximo del perfil.', hot: true },
  { n: 3, name: 'Desvío que apareció tarde', text: 'Al reconectar, por ejemplo después del mar, llegan lecturas fuera de rango que nadie vio en vivo.' },
  { n: 4, name: 'Condición de pago del seguro', text: 'Si la póliza tiene un parámetro de pago, SIMON avisa apenas se cumple.' },
  { n: 5, name: 'Apertura con desvío', text: 'El sensor de luz detecta una apertura no autorizada y después la temperatura se sale de rango.' },
  { n: 6, name: 'Rechazo en destino', text: 'El cliente lo informa desde su extranet, o el supervisor lo carga a mano.' },
]
export const CASES = [
  { id: 'SIN-0241', title: 'Rosas con daño por temperatura', trip: 'V-38512', client: 'Flores Sabana', route: 'Chía, Colombia → Maasdijk, Países Bajos', openedBy: 'la supervisora de turno', stage: 3,
    valor: 64000, reclamado: 18400, recupero: 6900, days: 8, insurer: 'Seguros del Atlántico', insurerNo: 'SA-77/2026-1182', broker: 'Marsh Colombia', inspector: 'R. Vermeulen', liquidador: 'Ana Pérez (Mat. 1123)',
    stages: [
      { name: 'Denuncia', st: 'Hecho · 17/11', cls: 'p-normal', text: 'La abrió la supervisora desde el incidente INC-1047 de SIMON 4.0. Aseguradora y broker notificados.', who: 'Manual · supervisora' },
      { name: 'Inspección', st: 'Hecho · 18/11', cls: 'p-normal', text: 'En destino, Maasdijk: 3 de 20 pallets con daño. Fotos y muestras a laboratorio.', who: 'Manual · inspector' },
      { name: 'Liquidación', st: 'En curso', cls: 'p-amber', text: 'Liquidador matriculado asignado. Reclamo por USD 18.400. Detectó recupero posible.', who: 'Manual · liquidador' },
      { name: 'Recupero', st: 'Activado', cls: 'p-amber', text: 'Se activó desde la liquidación: salvamento de 3 pallets y reclamo a la naviera.', who: 'Automático al marcar recupero' },
      { name: 'Cierre', st: 'Pendiente', cls: 'p-gray', text: 'Con la indemnización pagada y el recupero cobrado.', who: 'Manual · área de siniestros' },
    ],
    docs: [
      { name: 'Fotos de la inspección', meta: '24 fotos · inspector · 18/11' },
      { name: 'Acta de inspección', meta: 'PDF · inspector · 18/11' },
      { name: 'Resultado de laboratorio', meta: 'Pendiente', pending: true },
      { name: 'Informe del liquidador', meta: 'Pendiente', pending: true },
      { name: 'Carta de reclamo a la naviera', meta: 'PDF · supervisora · 19/11' },
    ],
    recuperoText: 'El liquidador marcó que hay algo para recuperar. Salvamento: venta con descuento de 3 pallets si el laboratorio lo permite; si no, destrucción con certificado. Reclamo a la naviera por el corte de energía en el mar.',
    recuperos: [
      { id: 'REC-031', type: 'Salvamento', text: 'Venta con descuento de 3 pallets de rosas', est: 2400, cobrado: 0, state: 'Esperando laboratorio' },
      { id: 'REC-032', type: 'Reclamo al responsable', text: 'Reclamo a la naviera por corte de energía (2 h 50)', est: 4500, cobrado: 0, state: 'Carta enviada 19/11' },
    ],
  },
  { id: 'SIN-0236', title: 'Salmón con ruptura de cadena de frío', trip: 'V-38102', client: 'Salmones del Sur', route: 'Puerto Montt → Shanghái', openedBy: 'el área de siniestros', stage: 4,
    valor: 210000, reclamado: 37500, recupero: 12000, days: 21, insurer: 'Mapfre', insurerNo: 'MF-2026-55120', broker: 'Aon Chile', inspector: 'Li Wei', liquidador: 'Crawford Chile',
    stages: [], docs: [], recuperos: [{ id: 'REC-027', type: 'Reclamo al responsable', text: 'Reclamo a la terminal por espera sin enchufe', est: 12000, cobrado: 8200, state: 'Cobrado parcial' }] },
  { id: 'SIN-0229', title: 'Vacunas con excursión de temperatura', trip: 'V-37980', client: 'Farma Andina', route: 'Pilar → Córdoba', openedBy: 'la supervisora de turno', stage: 5,
    valor: 120000, reclamado: 22800, recupero: 0, days: 34, insurer: 'Sancor Seguros', insurerNo: 'SC-889201', broker: 'Willis AR', inspector: 'J. Molina', liquidador: 'Ana Pérez (Mat. 1123)', closed: true,
    stages: [], docs: [], recuperos: [] },
]

// ---------- AssistData ----------
export const AD_SUMMARY = [
  { v: '148', k: 'Viajes con control de temperatura', s: 'Junio a noviembre 2026', c: '#16a34a' },
  { v: '89,9 %', k: 'Viajes sin desvíos', s: '133 de 148 viajes', c: '#16a34a' },
  { v: '99,91 %', k: 'Tiempo en rango', s: '49 h fuera de rango sobre 54.190 h de viaje', c: '#16a34a' },
  { v: '21', k: 'Desvíos', s: '14,2 cada 100 viajes · 12 preventivos, 7 prolongados', c: '#f59e0b' },
  { v: '2', k: 'Desvíos críticos', s: 'Llegaron a temperatura de riesgo', c: '#dc2626' },
  { v: '102 °C·h', k: 'Exposición total', s: 'Grados por hora fuera del rango', c: '#7c3aed' },
  { v: 'USD 1,94 M', k: 'Valor de carga con desvíos', s: '10,4 % de lo transportado', c: '#f59e0b' },
  { v: '29 %', k: 'Detectados después', s: '6 desvíos en el mar, sin señal', c: '#2563eb' },
  { v: '98,4 %', k: 'Cobertura de datos', s: 'Lecturas recibidas sobre esperadas', c: '#16a34a' },
]
export const AD_MONTHS = [
  { m: 'JUN/26', ok: 19, bad: 3, pct: 86.4 }, { m: 'JUL/26', ok: 21, bad: 3, pct: 87.5 }, { m: 'AGO/26', ok: 22, bad: 3, pct: 88 },
  { m: 'SEP/26', ok: 21, bad: 2, pct: 91.3 }, { m: 'OCT/26', ok: 24, bad: 2, pct: 92.3 }, { m: 'NOV/26', ok: 26, bad: 2, pct: 92.9 },
]
export const AD_TRAMOS = [
  { name: 'Carga en origen', min: 210, pct: 7, c: '#7c3aed' }, { name: 'Ruta terrestre', min: 380, pct: 13, c: '#16a34a' },
  { name: 'Puerto de salida', min: 1020, pct: 35, c: '#f59e0b' }, { name: 'Navegación', min: 690, pct: 23, c: '#2563eb' },
  { name: 'Puerto de llegada', min: 520, pct: 18, c: '#f59e0b' }, { name: 'Última milla', min: 120, pct: 4, c: '#16a34a' },
]
export const AD_CAUSAS = [
  ['Corte de energía del contenedor', 7, '#dc2626'], ['Apertura de puerta', 5, '#f59e0b'], ['Espera en puerto sin enchufe', 4, '#f59e0b'],
  ['Carga entregada caliente', 3, '#2563eb'], ['Falla del sensor', 2, '#2563eb'],
]
export const AD_SIN = { posibles: 6, posiblesSub: '4 asistidos · 2 automáticos', abiertos: 3, reclamado: 41200, recuperado: 9800, dias: 34,
  reglas: [['Llegó a crítico', 2], ['Desvío prolongado con mucha exposición', 2], ['Desvío que apareció tarde', 1], ['Apertura con desvío', 0], ['Rechazo en destino', 1]] }
export const AD_RANKING = {
  mercaderia: [['Rosas', 6, 31.2], ['Salmón fresco', 4, 18.4], ['Quesos', 3, 12.1], ['Arándanos', 3, 9.8], ['Cortes vacunos congelados', 2, 14.0], ['Vacunas', 1, 1.2]],
  ruta: [['Chía → Maasdijk', 5, 28.9], ['Puerto Montt → Lima', 4, 18.4], ['Rafaela → Montevideo', 3, 12.1], ['Concordia → Miami', 3, 9.8], ['Buenos Aires → Rotterdam', 2, 14.0]],
  transportista: [['TransAndes', 6, 31.2], ['Inlog', 7, 28.2], ['Transportes Litoral', 3, 12.1], ['Transportes del Plata', 2, 14.0], ['Pharma Log', 1, 1.2]],
}
