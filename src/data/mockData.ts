import type {
  Attendance,
  ChecklistTask,
  Client,
  Contract,
  ContractDocument,
  DemoState,
  Employee,
  FinancialDoc,
  Lead,
  ProformaQuote,
  QuoteComparison,
  Shift,
  Site,
  StockItem,
  Ticket,
} from '../types';
import { dateWithOffset, localDate, photoPlaceholder, timeWithOffset } from '../lib/utils';

export const DEFAULT_MOBILE_EMPLOYEE = 'aux-1'; // Ana Ramírez · Hospital Metropolitano del Valle
export const DEFAULT_CLIENT_ID = 'c-claro';

const clients: Client[] = [
  { id: 'c-claro', name: 'Corporación Claro Ecuador', ruc: '1234567890001', city: 'Guayaquil', contactName: 'Ing. Gabriela Noboa', contactEmail: 'gabriela.noboa@claro.example.com', sector: 'Telecomunicaciones' },
  { id: 'c-hospital', name: 'Hospital Metropolitano del Valle', ruc: '1234567890002', city: 'Quito', contactName: 'Dr. Andrés Sierra', contactEmail: 'a.sierra@hospitalvalle.example.com', sector: 'Salud' },
  { id: 'c-pacifico', name: 'Procesadora del Pacífico S.A.', ruc: '1234567890003', city: 'Manta', contactName: 'Sra. Katherine Véliz', contactEmail: 'k.veliz@procesadorapacifico.example.com', sector: 'Industria alimentaria' },
  { id: 'c-machala', name: 'Complejo Comercial El Paseo', ruc: '1234567890004', city: 'Machala', contactName: 'Sr. Fernando Loaiza', contactEmail: 'f.loaiza@elpaseo.example.com', sector: 'Retail' },
  { id: 'c-portoviejo', name: 'Hotel Playa Mar', ruc: '1234567890005', city: 'Portoviejo', contactName: 'Sra. Mónica Cedeño', contactEmail: 'monica@playamar.example.com', sector: 'Hospitalería' },
];

const sites: Site[] = [
  {
    id: 's-claro-gye', clientId: 'c-claro', name: 'Edificio Claro', address: 'Av. Miguel H. Alcívar, Guayaquil', city: 'Guayaquil',
    areas: [
      { id: 'a-claro-1', name: 'Recepción y lobby', floor: 'Piso 1' },
      { id: 'a-claro-2', name: 'Oficinas administrativas', floor: 'Piso 2' },
      { id: 'a-claro-3', name: 'Cafetería y pasillo principal', floor: 'Piso 3' },
      { id: 'a-claro-4', name: 'Salas de reunión', floor: 'Piso 4' },
      { id: 'a-claro-5', name: 'Área técnica y servidores', floor: 'Piso 5' },
    ],
  },
  {
    id: 's-hospital-quito', clientId: 'c-hospital', name: 'Torre Médica Norte', address: 'Av. Amazonas y Veintimilla, Quito', city: 'Quito',
    areas: [
      { id: 'a-hosp-em', name: 'Emergencias', floor: 'Planta baja' },
      { id: 'a-hosp-q1', name: 'Quirófano 1', floor: 'Piso 2' },
      { id: 'a-hosp-q2', name: 'Quirófano 2', floor: 'Piso 2' },
      { id: 'a-hosp-ce', name: 'Consulta Externa', floor: 'Piso 3' },
    ],
  },
  {
    id: 's-manta-planta', clientId: 'c-pacifico', name: 'Planta Industrial Manta', address: 'Km 5 vía Manta–Montecristi, Manta', city: 'Manta',
    areas: [
      { id: 'a-manta-nave', name: 'Nave de Producción', floor: 'Planta 1' },
      { id: 'a-manta-fria', name: 'Bodega Fría', floor: 'Planta 1' },
      { id: 'a-manta-of', name: 'Oficinas', floor: 'Planta 2' },
    ],
  },
  {
    id: 's-machala', clientId: 'c-machala', name: 'El Paseo Machala', address: 'Av. 9 de Mayo y Juan José Flores, Machala', city: 'Machala',
    areas: [
      { id: 'a-machala-1', name: 'Zona de tiendas', floor: 'Piso 1' },
      { id: 'a-machala-2', name: 'Patios de comida', floor: 'Piso 2' },
    ],
  },
  {
    id: 's-portoviejo', clientId: 'c-portoviejo', name: 'Hotel Playa Mar', address: 'Av. Virgilio Guerrero, Portoviejo', city: 'Portoviejo',
    areas: [
      { id: 'a-portoviejo-1', name: 'Lobby y recepción', floor: 'Piso 1' },
      { id: 'a-portoviejo-2', name: 'Habitaciones y pasillos', floor: 'Pisos 2–4' },
    ],
  },
];

const contracts: Contract[] = [
  { id: 'ct-claro', clientId: 'c-claro', siteIds: ['s-claro-gye'], startDate: '2025-02-01', endDate: '2027-01-31', years: 2, monthlyValue: 9850, status: 'activo' },
  { id: 'ct-hospital', clientId: 'c-hospital', siteIds: ['s-hospital-quito'], startDate: '2024-07-01', endDate: '2027-06-30', years: 3, monthlyValue: 16400, status: 'activo' },
  { id: 'ct-pacifico', clientId: 'c-pacifico', siteIds: ['s-manta-planta'], startDate: '2026-01-01', endDate: '2026-12-31', years: 1, monthlyValue: 12250, status: 'activo' },
  { id: 'ct-machala', clientId: 'c-machala', siteIds: ['s-machala'], startDate: '2025-05-01', endDate: '2027-04-30', years: 2, monthlyValue: 5400, status: 'activo', origin: 'CRM · Constructora del Sur' },
  { id: 'ct-portoviejo', clientId: 'c-portoviejo', siteIds: ['s-portoviejo'], startDate: '2026-03-01', endDate: '2027-02-28', years: 1, monthlyValue: 4750, status: 'activo' },
];

const employees: Employee[] = [
  { id: 'jef-1', name: 'Fernanda Rojas', role: 'jefe', phone: '0981122334', email: 'fernanda@limpiapro.example.com', dailyRate: 95 },
  { id: 'sup-1', name: 'Patricia Zamora', role: 'supervisor', siteId: 's-claro-gye', phone: '0982233445', email: 'patricia@limpiapro.example.com', dailyRate: 72 },
  { id: 'sup-2', name: 'Diego Armijos', role: 'supervisor', siteId: 's-hospital-quito', phone: '0983344556', email: 'diego@limpiapro.example.com', dailyRate: 72 },
  { id: 'sup-3', name: 'Rosa Benítez', role: 'supervisor', siteId: 's-manta-planta', phone: '0984455667', email: 'rosa@limpiapro.example.com', dailyRate: 72 },
  { id: 'aux-1', name: 'Ana Ramírez', role: 'auxiliar', siteId: 's-hospital-quito', phone: '0985566778', email: 'ana.ramirez@limpiapro.example.com', dailyRate: 42 },
  { id: 'aux-2', name: 'María Torres', role: 'auxiliar', siteId: 's-hospital-quito', phone: '0986677889', email: 'maria.torres@limpiapro.example.com', dailyRate: 42 },
  { id: 'aux-3', name: 'Elena Vásquez', role: 'auxiliar', siteId: 's-hospital-quito', phone: '0987788990', email: 'elena.vasquez@limpiapro.example.com', dailyRate: 42 },
  { id: 'aux-4', name: 'Jorge Mendoza', role: 'auxiliar', siteId: 's-claro-gye', phone: '0988899001', email: 'jorge.mendoza@limpiapro.example.com', dailyRate: 42 },
  { id: 'aux-5', name: 'Lucía Paredes', role: 'auxiliar', siteId: 's-claro-gye', phone: '0989900112', email: 'lucia.paredes@limpiapro.example.com', dailyRate: 42 },
  { id: 'aux-6', name: 'Miguel Santos', role: 'auxiliar', siteId: 's-claro-gye', phone: '0990011223', email: 'miguel.santos@limpiapro.example.com', dailyRate: 42 },
  { id: 'aux-7', name: 'Sofía Alvarado', role: 'auxiliar', siteId: 's-claro-gye', phone: '0991122334', email: 'sofia.alvarado@limpiapro.example.com', dailyRate: 42 },
  { id: 'aux-8', name: 'Wilson Cañizares', role: 'auxiliar', siteId: 's-manta-planta', phone: '0992233445', email: 'wilson.canizares@limpiapro.example.com', dailyRate: 45 },
  { id: 'aux-9', name: 'Doris Macías', role: 'auxiliar', siteId: 's-manta-planta', phone: '0993344556', email: 'doris.macias@limpiapro.example.com', dailyRate: 45 },
  { id: 'aux-10', name: 'Manuel Cruz', role: 'auxiliar', siteId: 's-manta-planta', phone: '0994455667', email: 'manuel.cruz@limpiapro.example.com', dailyRate: 45 },
  { id: 'aux-11', name: 'Verónica Iturralde', role: 'auxiliar', siteId: 's-machala', phone: '0995566778', email: 'veronica.iturralde@limpiapro.example.com', dailyRate: 40 },
  { id: 'aux-12', name: 'Rubén Pacheco', role: 'auxiliar', siteId: 's-portoviejo', phone: '0996677889', email: 'ruben.pacheco@limpiapro.example.com', dailyRate: 40 },
  { id: 'ven-carlos', name: 'Carlos Mendoza', role: 'vendedor', phone: '0987001001', email: 'carlos@limpiapro.example.com', dailyRate: 70 },
  { id: 'ven-andrea', name: 'Andrea Viteri', role: 'vendedor', phone: '0987001002', email: 'andrea@limpiapro.example.com', dailyRate: 70 },
  { id: 'ven-luis', name: 'Luis Zambrano', role: 'vendedor', phone: '0987001003', email: 'luis@limpiapro.example.com', dailyRate: 70 },
];

// ── Cronograma mensual completo (todas las sedes, mes actual) ─────────────────
const today = localDate();
const [year, month] = today.split('-').map(Number);
const daysInMonth = new Date(year, month, 0).getDate();
const pad = (n: number) => String(n).padStart(2, '0');
const dateOf = (day: number) => `${year}-${pad(month)}-${pad(day)}`;

const shiftPools: Record<string, string[]> = {
  's-claro-gye': ['aux-4', 'aux-5', 'aux-6', 'aux-7'],
  's-hospital-quito': ['aux-1', 'aux-2', 'aux-3'],
  's-manta-planta': ['aux-8', 'aux-9', 'aux-10'],
  's-machala': ['aux-11'],
  's-portoviejo': ['aux-12'],
};

const shifts: Shift[] = [];
for (const site of sites) {
  const pool = shiftPools[site.id] ?? [];
  for (let day = 1; day <= daysInMonth; day++) {
    site.areas.forEach((area, idx) => {
      const employeeId = pool[(day + idx) % pool.length] ?? 'aux-1';
      shifts.push({
        id: `sh-${site.id}-${day}-${idx}`,
        date: dateOf(day),
        siteId: site.id,
        areaId: area.id,
        employeeId,
        start: idx % 2 === 0 ? '07:00' : '08:00',
        end: idx % 2 === 0 ? '15:00' : '16:00',
        status: 'programado',
        history: [],
      });
    });
  }
}

// Historial de reasignación en Manta (demostración en el planificador)
const mantaShift = shifts.find((s) => s.siteId === 's-manta-planta' && s.date === today && s.areaId === 'a-manta-nave');
if (mantaShift) {
  mantaShift.employeeId = 'aux-10';
  mantaShift.status = 'reasignado';
  mantaShift.history.push({
    at: timeWithOffset(180),
    fromEmployeeId: 'aux-8',
    toEmployeeId: 'aux-10',
    reason: 'Cobertura por incapacidad temporal de Wilson Cañizares',
  });
}

// ── Asistencia: marcaciones de hoy y ayer ─────────────────────────────────────
const attendance: Attendance[] = [];
for (const shift of shifts.filter((s) => s.date === today)) {
  const isException = shift.employeeId === 'aux-2' && shift.areaId === 'a-hosp-q1';
  const isPending = shift.employeeId === 'aux-1' || shift.areaId.endsWith('-2') || shift.areaId.endsWith('-4');
  attendance.push({
    id: `att-${shift.id}`,
    shiftId: shift.id,
    employeeId: shift.employeeId,
    siteId: shift.siteId,
    date: shift.date,
    clockIn: isException ? timeWithOffset(285) : isPending ? undefined : timeWithOffset(355),
    clockOut: isPending || isException ? undefined : timeWithOffset(35),
    status: isException ? 'incompleta' : isPending ? 'pendiente' : 'completa',
    exceptionNote: isException ? 'Marcó entrada pero no registró salida al finalizar el turno.' : undefined,
  });
}
for (const shift of shifts.filter((s) => s.date === dateWithOffset(-1)).slice(0, 12)) {
  attendance.push({
    id: `att-${shift.id}`,
    shiftId: shift.id,
    employeeId: shift.employeeId,
    siteId: shift.siteId,
    date: shift.date,
    clockIn: timeWithOffset(24 * 60 + 350),
    clockOut: timeWithOffset(24 * 60 + 25),
    status: 'completa',
  });
}

// ── Checklists de hoy ─────────────────────────────────────────────────────────
const checklistTasks: ChecklistTask[] = [
  { id: 'chk-q2', date: today, siteId: 's-hospital-quito', areaId: 'a-hosp-q2', employeeId: 'aux-1', supervisorId: 'sup-2', title: 'Desinfección terminal Quirófano 2', status: 'observada', comment: 'Desinfección completada con amonio cuaternario.', photo: photoPlaceholder('check'), supervisorNote: 'Falta evidencia fotográfica de lavabos', updatedAt: timeWithOffset(95) },
  { id: 'chk-em', date: today, siteId: 's-hospital-quito', areaId: 'a-hosp-em', employeeId: 'aux-1', supervisorId: 'sup-2', title: 'Limpieza y desinfección de Emergencias', status: 'aprobada', comment: 'Área despejada y desinfectada.', photo: photoPlaceholder('after'), updatedAt: timeWithOffset(120) },
  { id: 'chk-ce', date: today, siteId: 's-hospital-quito', areaId: 'a-hosp-ce', employeeId: 'aux-1', supervisorId: 'sup-2', title: 'Reposición de insumos en Consulta Externa', status: 'realizada', comment: 'Repuestos papel higiénico y jabón.', photo: photoPlaceholder('check'), updatedAt: timeWithOffset(60) },
  { id: 'chk-q1', date: today, siteId: 's-hospital-quito', areaId: 'a-hosp-q1', employeeId: 'aux-2', supervisorId: 'sup-2', title: 'Limpieza de Quirófano 1 entre cirugías', status: 'pendiente' },
  { id: 'chk-claro-2', date: today, siteId: 's-claro-gye', areaId: 'a-claro-2', employeeId: 'aux-5', supervisorId: 'sup-1', title: 'Limpieza de oficinas Piso 2', status: 'aprobada', photo: photoPlaceholder('after'), updatedAt: timeWithOffset(180) },
  { id: 'chk-claro-1', date: today, siteId: 's-claro-gye', areaId: 'a-claro-1', employeeId: 'aux-4', supervisorId: 'sup-1', title: 'Recepción y lobby Piso 1', status: 'realizada', comment: 'Ventanales y pisos limpios.', updatedAt: timeWithOffset(75) },
  { id: 'chk-manta-1', date: today, siteId: 's-manta-planta', areaId: 'a-manta-nave', employeeId: 'aux-10', supervisorId: 'sup-3', title: 'Limpieza de Nave de Producción', status: 'aprobada', photo: photoPlaceholder('after'), updatedAt: timeWithOffset(200) },
  { id: 'chk-manta-2', date: today, siteId: 's-manta-planta', areaId: 'a-manta-fria', employeeId: 'aux-9', supervisorId: 'sup-3', title: 'Higienización Bodega Fría', status: 'pendiente' },
];

// ── Tickets ────────────────────────────────────────────────────────────────────
const tickets: Ticket[] = [
  {
    id: 't-004', code: 'TCK-2026-004', clientId: 'c-claro', siteId: 's-claro-gye', areaId: 'a-claro-3',
    description: 'Derrame en área de cafetería y pasillo principal', priority: 'alta', status: 'abierto',
    createdAt: timeWithOffset(42),
    log: [{ at: timeWithOffset(42), text: 'Ticket abierto desde el Portal del Cliente por Ing. Gabriela Noboa', by: 'Cliente' }],
  },
  {
    id: 't-005', code: 'TCK-2026-005', clientId: 'c-pacifico', siteId: 's-manta-planta', areaId: 'a-manta-fria',
    description: 'Acumulamiento de residuos en pasillo de Bodega Fría', priority: 'media', status: 'asignado',
    createdAt: timeWithOffset(150), assignedTo: 'aux-9',
    beforePhoto: photoPlaceholder('before'),
    log: [
      { at: timeWithOffset(150), text: 'Ticket abierto desde el Portal del Cliente', by: 'Cliente' },
      { at: timeWithOffset(120), text: 'Asignado a Doris Macías', by: 'Rosa Benítez' },
    ],
  },
  {
    id: 't-003', code: 'TCK-2026-003', clientId: 'c-claro', siteId: 's-claro-gye', areaId: 'a-claro-1',
    description: 'Manchas en pisos de recepción tras ingreso de visitantes', priority: 'baja', status: 'cerrado',
    createdAt: timeWithOffset(3 * 24 * 60 + 60), assignedTo: 'aux-4',
    resolvedAt: timeWithOffset(3 * 24 * 60 - 40), closedAt: timeWithOffset(3 * 24 * 60 - 20),
    resolutionNote: 'Limpieza correctiva realizada en recepción y lobby.',
    beforePhoto: photoPlaceholder('before'), afterPhoto: photoPlaceholder('after'),
    log: [
      { at: timeWithOffset(3 * 24 * 60 + 60), text: 'Ticket abierto desde el Portal del Cliente', by: 'Cliente' },
      { at: timeWithOffset(3 * 24 * 60 + 30), text: 'Asignado a Jorge Mendoza', by: 'Patricia Zamora' },
      { at: timeWithOffset(3 * 24 * 60 - 40), text: 'Resuelto: limpieza correctiva finalizada', by: 'Jorge Mendoza' },
      { at: timeWithOffset(3 * 24 * 60 - 20), text: 'Cerrado y notificado al cliente', by: 'Patricia Zamora' },
    ],
  },
  {
    id: 't-002', code: 'TCK-2026-002', clientId: 'c-hospital', siteId: 's-hospital-quito', areaId: 'a-hosp-ce',
    description: 'Fuga menor en lavabo de Consulta Externa', priority: 'crítica', status: 'cerrado',
    createdAt: timeWithOffset(5 * 24 * 60 + 30), assignedTo: 'aux-3',
    resolvedAt: timeWithOffset(5 * 24 * 60 - 15), closedAt: timeWithOffset(5 * 24 * 60 - 10),
    resolutionNote: 'Contención realizada y reporte enviado a mantenimiento.',
    beforePhoto: photoPlaceholder('before'), afterPhoto: photoPlaceholder('after'),
    log: [
      { at: timeWithOffset(5 * 24 * 60 + 30), text: 'Ticket abierto desde el Portal del Cliente', by: 'Cliente' },
      { at: timeWithOffset(5 * 24 * 60 + 10), text: 'Asignado a Elena Vásquez', by: 'Diego Armijos' },
      { at: timeWithOffset(5 * 24 * 60 - 15), text: 'Resuelto y evidencia adjunta', by: 'Elena Vásquez' },
      { at: timeWithOffset(5 * 24 * 60 - 10), text: 'Cerrado', by: 'Diego Armijos' },
    ],
  },
];

// ── CRM ───────────────────────────────────────────────────────────────────────
const leads: Lead[] = [
  { id: 'l-1', company: 'Inversiones Costa Azul', contact: 'Sr. Mauricio Haro', city: 'Guayaquil', estimatedValue: 48000, monthlyValue: 4000, origin: 'Referido', nextAction: 'Enviar proforma revisada', phone: '0981122001', stage: 'proforma', ownerId: 'ven-carlos', createdAt: timeWithOffset(6 * 24 * 60), note: 'Proforma enviada · listo para ejecutar secuencia automática', sequenceStep: 0, sequenceLog: [] },
  { id: 'l-2', company: 'Grupo Farmacéutico Andina', contact: 'Dra. Cecilia Robles', city: 'Quito', estimatedValue: 72000, monthlyValue: 6000, origin: 'Web', nextAction: 'Negociar turnos nocturnos', phone: '0981122002', stage: 'negociacion', ownerId: 'ven-andrea', createdAt: timeWithOffset(12 * 24 * 60), note: 'Negociando alcance de turnos nocturnos', sequenceStep: 0, sequenceLog: [] },
  { id: 'l-3', company: 'Terminal Marítima del Pacífico', contact: 'Ing. Pablo Moncayo', city: 'Manta', estimatedValue: 95000, monthlyValue: 7917, origin: 'Llamada', nextAction: 'Enviar visita técnica', phone: '0981122003', stage: 'contactado', ownerId: 'ven-luis', createdAt: timeWithOffset(3 * 24 * 60), note: 'Reunión inicial realizada', sequenceStep: 0, sequenceLog: [] },
  { id: 'l-4', company: 'Colegio San Francisco', contact: 'Sra. Norma Figueroa', city: 'Machala', estimatedValue: 26000, monthlyValue: 2167, origin: 'WhatsApp', nextAction: 'Calificar presupuesto', phone: '0981122004', stage: 'prospecto', ownerId: 'ven-carlos', createdAt: timeWithOffset(2 * 24 * 60), note: 'Contacto frío pendiente de calificación', sequenceStep: 0, sequenceLog: [] },
  { id: 'l-5', company: 'Hotel Playa Blanca', contact: 'Sr. Alfredo Bravo', city: 'Portoviejo', estimatedValue: 38000, monthlyValue: 3167, origin: 'Web', nextAction: 'Confirmar frecuencia de servicios', phone: '0981122005', stage: 'proforma', ownerId: 'ven-andrea', createdAt: timeWithOffset(9 * 24 * 60), note: 'Interesado en contrato anual', sequenceStep: 0, sequenceLog: [] },
  { id: 'l-6', company: 'Constructora del Sur', contact: 'Sra. Irene Palacios', city: 'Guayaquil', estimatedValue: 54000, monthlyValue: 4500, origin: 'Referido', nextAction: 'Contrato activo · seguimiento mensual', phone: '0981122006', stage: 'ganado', ownerId: 'ven-luis', createdAt: timeWithOffset(60 * 24 * 60), note: 'Convertido a contrato activo', sequenceStep: 4, sequenceLog: [], contractId: 'ct-machala' },
];

// ── Documentos y anexos contractuales ─────────────────────────────────────────
const documents: ContractDocument[] = [
  { id: 'doc-claro-1', contractId: 'ct-claro', name: 'Contrato_Marco_Claro_2025.pdf', type: 'Contrato Marco', sizeKb: 842, uploadedAt: timeWithOffset(60 * 24 * 60 + 120), uploadedBy: 'Fernanda Rojas', summary: 'Contrato marco de servicios de limpieza integral para Edificio Claro. Incluye alcance general, jornada de lunes a viernes, responsabilidades de ambas partes y vigencia de 24 meses.' },
  { id: 'doc-claro-2', contractId: 'ct-claro', name: 'Anexo_Areas_y_Frecuencias_Claro.pdf', type: 'Anexo de Áreas y Frecuencias', sizeKb: 318, uploadedAt: timeWithOffset(45 * 24 * 60), uploadedBy: 'Patricia Zamora', summary: 'Detalle de las 5 áreas contratadas (recepción, oficinas, cafetería, salas de reunión y área técnica) con frecuencias diarias, semanales y mensuales por piso.' },
  { id: 'doc-hosp-1', contractId: 'ct-hospital', name: 'Poliza_Cumplimiento_Hospital.pdf', type: 'Póliza de Cumplimiento', sizeKb: 1264, uploadedAt: timeWithOffset(30 * 24 * 60), uploadedBy: 'Fernanda Rojas', summary: 'Póliza de cumplimiento contractual del Hospital Metropolitano del Valle, con cobertura por incumplimiento de obligaciones de higiene y desinfección.' },
  { id: 'doc-hosp-2', contractId: 'ct-hospital', name: 'Adenda_Turnos_Nocturnos.pdf', type: 'Adenda', sizeKb: 276, uploadedAt: timeWithOffset(8 * 24 * 60), uploadedBy: 'Diego Armijos', summary: 'Adenda que incorpora turnos nocturnos de desinfección terminal en quirófanos y emergencias, con nuevo anexo de frecuencias y sobrecosto mensual acordado.' },
  { id: 'doc-manta-1', contractId: 'ct-pacifico', name: 'Contrato_Marco_Pacifico.pdf', type: 'Contrato Marco', sizeKb: 694, uploadedAt: timeWithOffset(20 * 24 * 60), uploadedBy: 'Fernanda Rojas', summary: 'Contrato marco de limpieza industrial para Planta Industrial Manta, con protocolos específicos para nave de producción y bodega fría.' },
];

const quotes: ProformaQuote[] = [
  {
    id: 'pf-seed-1', code: 'PF-2026-101', leadId: 'l-1', createdAt: timeWithOffset(6 * 24 * 60),
    areaM2: 1400, auxiliaries: 4, frequency: 'diaria', supplies: ['Desinfectante', 'Papel higiénico', 'Jabón dispenser'],
    serviceMonthly: 26180, personnelMonthly: 3696, suppliesMonthly: 4862, subtotal: 34738, iva: 4169, total: 38907, status: 'enviada',
  },
];

// ── Compras / bodega ──────────────────────────────────────────────────────────
const quoteComparisons: QuoteComparison[] = [
  {
    id: 'qc-manta-1', siteId: 's-manta-planta', item: 'Desinfectante Industrial Amonio 5L', specification: 'Amonio cuaternario · concentrado · registro sanitario vigente', quantity: 40, unit: 'galones',
    quotes: [
      { id: 'q1', supplier: 'Químicos del Ecuador', unitPrice: 12.5, leadDays: 3, paymentTerms: '30 días', score: 92 },
      { id: 'q2', supplier: 'Distribuidora Marina', unitPrice: 11.8, leadDays: 5, paymentTerms: 'Contado', score: 84 },
      { id: 'q3', supplier: 'Sanitec S.A.', unitPrice: 13.2, leadDays: 2, paymentTerms: '45 días', score: 88 },
    ],
  },
  {
    id: 'qc-claro-1', siteId: 's-claro-gye', item: 'Papel higiénico doble hoja', specification: 'Paquete x 12 rollos · alta resistencia', quantity: 60, unit: 'paquetes',
    quotes: [
      { id: 'q4', supplier: 'Papelera Ecuatoriana', unitPrice: 8.4, leadDays: 2, paymentTerms: '30 días', score: 90 },
      { id: 'q5', supplier: 'Sanitec S.A.', unitPrice: 8.9, leadDays: 1, paymentTerms: 'Contado', score: 87 },
    ],
  },
];

const stockItems: StockItem[] = [
  { id: 'st-1', siteId: 's-manta-planta', name: 'Desinfectante Industrial Amonio 5L', unit: 'galones', quantity: 6, minQuantity: 20, unitCost: 12.5 },
  { id: 'st-2', siteId: 's-manta-planta', name: 'Guantes de nitrilo', unit: 'cajas', quantity: 18, minQuantity: 10, unitCost: 14 },
  { id: 'st-3', siteId: 's-hospital-quito', name: 'Desinfectante hospitalario', unit: 'galones', quantity: 14, minQuantity: 12, unitCost: 15.6 },
  { id: 'st-4', siteId: 's-claro-gye', name: 'Papel higiénico doble hoja', unit: 'paquetes', quantity: 9, minQuantity: 15, unitCost: 8.4 },
  { id: 'st-5', siteId: 's-hospital-quito', name: 'Bolsas de desecho rojas', unit: 'rollos', quantity: 32, minQuantity: 20, unitCost: 3.2 },
];

// ── Finanzas simuladas ────────────────────────────────────────────────────────
const financialDocs: FinancialDoc[] = [
  { id: 'fin-1', type: 'factura', clientId: 'c-claro', contractId: 'ct-claro', description: 'Factura mensual de servicios · Septiembre', amount: 9850, date: dateWithOffset(-60), status: 'Pagada' },
  { id: 'fin-2', type: 'factura', clientId: 'c-hospital', contractId: 'ct-hospital', description: 'Factura mensual de servicios · Septiembre', amount: 16400, date: dateWithOffset(-58), status: 'Pagada' },
  { id: 'fin-3', type: 'factura', clientId: 'c-pacifico', contractId: 'ct-pacifico', description: 'Factura mensual de servicios · Septiembre', amount: 12250, date: dateWithOffset(-55), status: 'Pendiente' },
  { id: 'fin-4', type: 'factura', clientId: 'c-claro', contractId: 'ct-claro', description: 'Factura mensual de servicios · Octubre', amount: 9850, date: dateWithOffset(-30), status: 'Pagada' },
  { id: 'fin-5', type: 'factura', clientId: 'c-hospital', contractId: 'ct-hospital', description: 'Factura mensual de servicios · Octubre', amount: 16400, date: dateWithOffset(-28), status: 'Pendiente' },
  { id: 'fin-6', type: 'gasto', siteId: 's-manta-planta', contractId: 'ct-pacifico', description: 'Insumos de limpieza · Planta Manta', amount: -2340, date: dateWithOffset(-24), status: 'Registrado' },
  { id: 'fin-7', type: 'gasto', description: 'Nómina preliminar del personal', amount: -26700, date: dateWithOffset(-20), status: 'Registrado' },
  { id: 'fin-8', type: 'gasto', siteId: 's-claro-gye', contractId: 'ct-claro', description: 'Movilización y combustible · Guayaquil', amount: -860, date: dateWithOffset(-15), status: 'Registrado' },
];

export const initialState: DemoState = {
  clients, contracts, sites, employees, shifts, attendance, checklistTasks, tickets, leads, quotes, documents, quoteComparisons, stockItems, financialDocs,
};
