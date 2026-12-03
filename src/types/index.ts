export type Role = 'gerencia' | 'operaciones' | 'supervisor' | 'auxiliar' | 'comercial' | 'cliente' | 'p2';

export type City = 'Guayaquil' | 'Quito' | 'Manta' | 'Machala' | 'Portoviejo';

export type EmployeeRole = 'auxiliar' | 'supervisor' | 'jefe' | 'vendedor';

export interface Area {
  id: string;
  name: string;
  floor: string;
}

export interface Site {
  id: string;
  clientId: string;
  name: string;
  address: string;
  city: City;
  areas: Area[];
}

export interface Client {
  id: string;
  name: string;
  ruc: string;
  city: City;
  contactName: string;
  contactEmail: string;
  sector: string;
  phone?: string;
}

export type ContractDocType = 'Contrato Marco' | 'Anexo de Áreas y Frecuencias' | 'Póliza de Cumplimiento' | 'Adenda';

export interface ContractDocument {
  id: string;
  contractId: string;
  name: string;
  type: ContractDocType;
  sizeKb: number;
  uploadedAt: string;
  uploadedBy: string;
  summary: string;
}

export type ContractStatus = 'activo' | 'por_vencer' | 'finalizado';

export interface Contract {
  id: string;
  clientId: string;
  siteIds: string[];
  startDate: string;
  endDate: string;
  years: number;
  monthlyValue: number;
  status: ContractStatus;
  origin?: string;
}

export interface Employee {
  id: string;
  name: string;
  role: EmployeeRole;
  siteId?: string;
  phone: string;
  email: string;
  dailyRate: number;
}

export type ShiftStatus = 'programado' | 'reasignado' | 'cancelado';

export interface Reassignment {
  at: string;
  fromEmployeeId: string;
  toEmployeeId: string;
  reason: string;
}

export interface Shift {
  id: string;
  date: string;
  siteId: string;
  areaId: string;
  employeeId: string;
  start: string;
  end: string;
  status: ShiftStatus;
  history: Reassignment[];
}

export type AttendanceStatus = 'pendiente' | 'completa' | 'incompleta' | 'justificada';

export interface Attendance {
  id: string;
  shiftId: string;
  employeeId: string;
  siteId: string;
  date: string;
  clockIn?: string;
  clockOut?: string;
  status: AttendanceStatus;
  exceptionNote?: string;
  justification?: string;
}

export type TaskStatus = 'pendiente' | 'realizada' | 'observada' | 'aprobada' | 'corregida';

export interface ChecklistTask {
  id: string;
  date: string;
  siteId: string;
  areaId: string;
  employeeId: string;
  supervisorId: string;
  title: string;
  status: TaskStatus;
  comment?: string;
  photo?: string;
  supervisorNote?: string;
  updatedAt?: string;
}

export type TicketStatus = 'abierto' | 'asignado' | 'resuelto' | 'cerrado';
export type TicketPriority = 'baja' | 'media' | 'alta' | 'crítica';

export interface TicketLog {
  at: string;
  text: string;
  by: string;
}

export interface Ticket {
  id: string;
  code: string;
  clientId: string;
  siteId: string;
  areaId: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  assignedTo?: string;
  resolvedAt?: string;
  closedAt?: string;
  resolutionNote?: string;
  beforePhoto?: string;
  afterPhoto?: string;
  log: TicketLog[];
}

export type LeadStage = 'prospecto' | 'contactado' | 'proforma' | 'negociacion' | 'ganado';
export type LeadOrigin = 'Referido' | 'Web' | 'WhatsApp' | 'Llamada';
export type ProformaFrequency = 'diaria' | '3x_semana' | 'semanal' | 'mensual';

export interface SequenceStep {
  key: string;
  label: string;
  channel: 'proforma' | 'email' | 'whatsapp' | 'contrato';
  at?: string;
}

export interface Lead {
  id: string;
  company: string;
  contact: string;
  city: City;
  estimatedValue: number;
  monthlyValue?: number;
  origin?: LeadOrigin;
  nextAction?: string;
  phone?: string;
  stage: LeadStage;
  ownerId: string;
  createdAt: string;
  note: string;
  sequenceStep: number;
  sequenceLog: { at: string; text: string }[];
  contractId?: string;
}

export interface ProformaQuote {
  id: string;
  code: string;
  leadId: string;
  createdAt: string;
  areaM2: number;
  auxiliaries: number;
  frequency: ProformaFrequency;
  supplies: string[];
  serviceMonthly: number;
  personnelMonthly: number;
  suppliesMonthly: number;
  subtotal: number;
  iva: number;
  total: number;
  status: 'borrador' | 'enviada';
}

export interface SupplierQuote {
  id: string;
  supplier: string;
  unitPrice: number;
  leadDays: number;
  paymentTerms: string;
  score: number;
}

export interface QuoteComparison {
  id: string;
  siteId: string;
  item: string;
  specification: string;
  quantity: number;
  unit: string;
  quotes: SupplierQuote[];
  selectedSupplierId?: string;
  purchaseOrder?: { number: string; at: string; total: number };
}

export interface StockItem {
  id: string;
  siteId: string;
  name: string;
  unit: string;
  quantity: number;
  minQuantity: number;
  unitCost: number;
}

export type FinancialDocType = 'factura' | 'gasto' | 'nomina';

export interface FinancialDoc {
  id: string;
  type: FinancialDocType;
  clientId?: string;
  contractId?: string;
  siteId?: string;
  description: string;
  amount: number;
  date: string;
  status: string;
}

export interface DemoState {
  clients: Client[];
  contracts: Contract[];
  sites: Site[];
  employees: Employee[];
  shifts: Shift[];
  attendance: Attendance[];
  checklistTasks: ChecklistTask[];
  tickets: Ticket[];
  leads: Lead[];
  quotes: ProformaQuote[];
  documents: ContractDocument[];
  quoteComparisons: QuoteComparison[];
  stockItems: StockItem[];
  financialDocs: FinancialDoc[];
}
