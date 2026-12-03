import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { initialState } from '../data/mockData';
import { NAV, type ViewKey } from '../lib/roles';
import { newProformaQuote } from '../lib/proforma';
import { localDate, uid } from '../lib/utils';
import type {
  Attendance,
  City,
  Client,
  Contract,
  ContractDocType,
  ContractDocument,
  DemoState,
  Employee,
  Lead,
  LeadOrigin,
  LeadStage,
  ProformaFrequency,
  QuoteComparison,
  Role,
  Shift,
  Site,
  Ticket,
  TicketPriority,
} from '../types';

const STORAGE_KEY = 'limpiapro-demo-state-v1';
const ROLE_KEY = 'limpiapro-demo-role-v1';
const VIEW_KEY = 'limpiapro-demo-view-v1';
const LEAD_KEY = 'limpiapro-demo-lead-v1';

interface NewTicketInput {
  clientId: string;
  siteId: string;
  areaId: string;
  description: string;
  priority: TicketPriority;
}

export interface NewClientInput {
  name: string;
  ruc: string;
  city: City;
  sector: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  siteName: string;
  areas: { name: string; floor: string }[];
}

export interface NewContractInput {
  code: string;
  clientId: string;
  siteIds: string[];
  startDate: string;
  endDate: string;
  years: number;
  monthlyValue: number;
}

export interface NewDocumentInput {
  contractId: string;
  name: string;
  type: ContractDocType;
  sizeKb: number;
  summary: string;
  uploadedBy: string;
}

export interface NewShiftInput {
  date: string;
  siteId: string;
  areaId: string;
  employeeId: string;
  start: string;
  end: string;
}

export interface NewLeadInput {
  company: string;
  contact: string;
  city: City;
  origin: LeadOrigin;
  monthlyValue: number;
  nextAction: string;
  phone: string;
  ownerId: string;
}

interface DemoContextValue extends DemoState {
  role: Role;
  setRole: (role: Role) => void;
  view: ViewKey;
  setView: (view: ViewKey) => void;
  focusedLeadId: string;
  setFocusedLeadId: (id: string) => void;
  resetDemo: () => void;
  resetToken: number;
  clientById: (id?: string) => Client | undefined;
  siteById: (id?: string) => Site | undefined;
  employeeById: (id?: string) => Employee | undefined;
  contractById: (id?: string) => Contract | undefined;
  clockIn: (employeeId: string) => void;
  clockOut: (employeeId: string) => void;
  justifyAttendance: (attendanceId: string, note: string) => void;
  completeTask: (taskId: string, comment: string, withPhoto: boolean) => void;
  approveTask: (taskId: string) => void;
  observeTask: (taskId: string, note: string) => void;
  reassignShift: (shiftId: string, employeeId: string, reason: string) => void;
  createTicket: (input: NewTicketInput) => Ticket;
  assignTicket: (ticketId: string, employeeId: string) => void;
  resolveTicket: (ticketId: string, note: string, withPhoto: boolean) => void;
  closeTicket: (ticketId: string) => void;
  createClient: (input: NewClientInput) => Client;
  createContract: (input: NewContractInput) => Contract;
  addContractDocument: (input: NewDocumentInput) => ContractDocument;
  createShift: (input: NewShiftInput) => Shift;
  createLead: (input: NewLeadInput) => Lead;
  advanceLead: (leadId: string) => void;
  createProformaQuote: (input: { leadId: string; areaM2: number; auxiliaries: number; frequency: ProformaFrequency; supplies: string[] }) => void;
  sendProformaQuote: (quoteId: string) => void;
  runSequenceStep: (leadId: string) => void;
  convertLeadToContract: (leadId: string) => void;
  selectSupplier: (quoteId: string, supplierId: string) => void;
  emitInvoice: (clientId: string, contractId: string, amount: number, description: string) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

const cloneInitial = (): DemoState => JSON.parse(JSON.stringify(initialState)) as DemoState;

function loadState(): DemoState {
  const base = cloneInitial();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    if (!parsed.clients?.length || !parsed.shifts?.length || !parsed.tickets) return base;
    return {
      ...base,
      ...parsed,
      documents: parsed.documents ?? base.documents,
      quotes: parsed.quotes ?? base.quotes,
    } as DemoState;
  } catch {
    return base;
  }
}

function loadRole(): Role {
  try {
    const raw = localStorage.getItem(ROLE_KEY) as Role | null;
    const roles: Role[] = ['gerencia', 'operaciones', 'supervisor', 'auxiliar', 'comercial', 'cliente', 'p2'];
    return raw && roles.includes(raw) ? raw : 'gerencia';
  } catch {
    return 'gerencia';
  }
}

function loadView(): ViewKey {
  try {
    const raw = localStorage.getItem(VIEW_KEY) as ViewKey | null;
    const valid = new Set<ViewKey>(Object.values(NAV).flat().map((item) => item.key));
    return raw && valid.has(raw) ? raw : 'dashboard';
  } catch {
    return 'dashboard';
  }
}

function loadFocusedLead(): string {
  try {
    return localStorage.getItem(LEAD_KEY) ?? '';
  } catch {
    return '';
  }
}

const now = () => new Date().toISOString();
const today = () => localDate();
const LEAD_STAGES: LeadStage[] = ['prospecto', 'contactado', 'proforma', 'negociacion', 'ganado'];

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(loadState);
  const [role, setRoleState] = useState<Role>(loadRole);
  const [view, setViewState] = useState<ViewKey>(loadView);
  const [focusedLeadId, setFocusedLeadIdState] = useState<string>(loadFocusedLead);
  const [resetToken, setResetToken] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* almacenamiento no disponible: la demo sigue funcionando en memoria */
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(ROLE_KEY, role);
    } catch {
      /* ignorado */
    }
  }, [role]);

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_KEY, view);
    } catch {
      /* ignorado */
    }
  }, [view]);

  useEffect(() => {
    try {
      localStorage.setItem(LEAD_KEY, focusedLeadId);
    } catch {
      /* ignorado */
    }
  }, [focusedLeadId]);

  const setRole = (next: Role) => setRoleState(next);
  const setView = (next: ViewKey) => setViewState(next);
  const setFocusedLeadId = (next: string) => setFocusedLeadIdState(next);

  const resetDemo = () => {
    setState(cloneInitial());
    setRoleState('gerencia');
    setViewState('dashboard');
    setFocusedLeadIdState('');
    setResetToken((n) => n + 1);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ROLE_KEY);
      localStorage.removeItem(VIEW_KEY);
      localStorage.removeItem(LEAD_KEY);
    } catch {
      /* ignorado */
    }
  };

  const value = useMemo<DemoContextValue>(() => {
    const clientById = (id?: string) => state.clients.find((c) => c.id === id);
    const siteById = (id?: string) => state.sites.find((s) => s.id === id);
    const employeeById = (id?: string) => state.employees.find((e) => e.id === id);
    const contractById = (id?: string) => state.contracts.find((c) => c.id === id);

    const clockIn = (employeeId: string) => {
      const d = today();
      setState((prev) => {
        const shift = prev.shifts.find((s) => s.employeeId === employeeId && s.date === d);
        if (!shift) return prev;
        const existing = prev.attendance.find((a) => a.shiftId === shift.id || (a.employeeId === employeeId && a.date === d));
        if (existing) {
          if (existing.clockIn) return prev;
          return {
            ...prev,
            attendance: prev.attendance.map((a) =>
              a.id === existing.id ? { ...a, clockIn: now(), status: 'pendiente' as const } : a,
            ),
          };
        }
        const record: Attendance = {
          id: uid('att'), shiftId: shift.id, employeeId, siteId: shift.siteId, date: d, clockIn: now(), status: 'pendiente',
        };
        return { ...prev, attendance: [...prev.attendance, record] };
      });
    };

    const clockOut = (employeeId: string) => {
      const d = today();
      setState((prev) => ({
        ...prev,
        attendance: prev.attendance.map((a) =>
          a.employeeId === employeeId && a.date === d && a.clockIn && !a.clockOut && !a.justification
            ? { ...a, clockOut: now(), status: 'completa' as const }
            : a,
        ),
      }));
    };

    const justifyAttendance = (attendanceId: string, note: string) =>
      setState((prev) => ({
        ...prev,
        attendance: prev.attendance.map((a) =>
          a.id === attendanceId ? { ...a, status: 'justificada', justification: note || 'Justificada por el supervisor' } : a,
        ),
      }));

    const completeTask = (taskId: string, comment: string, withPhoto: boolean) =>
      setState((prev) => ({
        ...prev,
        checklistTasks: prev.checklistTasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: t.status === 'observada' ? ('corregida' as const) : ('realizada' as const),
                comment: comment || t.comment,
                photo: withPhoto ? t.photo || 'demo-photo' : t.photo,
                updatedAt: now(),
              }
            : t,
        ),
      }));

    const approveTask = (taskId: string) =>
      setState((prev) => ({
        ...prev,
        checklistTasks: prev.checklistTasks.map((t) =>
          t.id === taskId ? { ...t, status: 'aprobada' as const, supervisorNote: undefined, updatedAt: now() } : t,
        ),
      }));

    const observeTask = (taskId: string, note: string) =>
      setState((prev) => ({
        ...prev,
        checklistTasks: prev.checklistTasks.map((t) =>
          t.id === taskId ? { ...t, status: 'observada' as const, supervisorNote: note || 'Requiere corrección', updatedAt: now() } : t,
        ),
      }));

    const reassignShift = (shiftId: string, employeeId: string, reason: string) => {
      setState((prev) => {
        const shift = prev.shifts.find((s) => s.id === shiftId);
        if (!shift || shift.employeeId === employeeId) return prev;
        return {
          ...prev,
          shifts: prev.shifts.map((s) =>
            s.id === shiftId
              ? {
                  ...s,
                  employeeId,
                  status: 'reasignado' as const,
                  history: [...s.history, { at: now(), fromEmployeeId: s.employeeId, toEmployeeId: employeeId, reason: reason || 'Reasignación operativa' }],
                }
              : s,
          ),
          attendance: prev.attendance.map((a) => (a.shiftId === shiftId ? { ...a, employeeId } : a)),
        };
      });
    };

    const createTicket = (input: NewTicketInput): Ticket => {
      const nextNumber = Math.max(0, ...state.tickets.map((t) => Number(t.code.split('-').pop()) || 0)) + 1;
      const ticket: Ticket = {
        id: uid('t'),
        code: `TCK-${new Date().getFullYear()}-${String(nextNumber).padStart(3, '0')}`,
        clientId: input.clientId,
        siteId: input.siteId,
        areaId: input.areaId,
        description: input.description,
        priority: input.priority,
        status: 'abierto',
        createdAt: now(),
        log: [{ at: now(), text: `Ticket abierto desde el Portal del Cliente por ${clientById(input.clientId)?.contactName ?? 'Cliente'}`, by: 'Cliente' }],
      };
      setState((prev) => ({ ...prev, tickets: [ticket, ...prev.tickets] }));
      return ticket;
    };

    const assignTicket = (ticketId: string, employeeId: string) =>
      setState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: 'asignado' as const,
                assignedTo: employeeId,
                log: [...t.log, { at: now(), text: `Asignado a ${employeeById(employeeId)?.name ?? employeeId}`, by: 'Mesa de novedades' }],
              }
            : t,
        ),
      }));

    const resolveTicket = (ticketId: string, note: string, withPhoto: boolean) =>
      setState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: 'resuelto' as const,
                resolvedAt: now(),
                resolutionNote: note || 'Novedad atendida en sitio',
                afterPhoto: withPhoto ? 'demo-photo' : t.afterPhoto,
                log: [...t.log, { at: now(), text: `Resuelto: ${note || 'novedad atendida en sitio'}`, by: employeeById(t.assignedTo ?? '')?.name ?? 'Operario' }],
              }
            : t,
        ),
      }));

    const closeTicket = (ticketId: string) =>
      setState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) =>
          t.id === ticketId
            ? { ...t, status: 'cerrado' as const, closedAt: now(), log: [...t.log, { at: now(), text: 'Cerrado y notificado al cliente', by: 'Mesa de novedades' }] }
            : t,
        ),
      }));

    const createClient = (input: NewClientInput): Client => {
      const id = uid('c');
      const client: Client = {
        id,
        name: input.name.trim(),
        ruc: input.ruc.trim(),
        city: input.city,
        sector: input.sector.trim() || 'Servicios de limpieza',
        contactName: input.contactName.trim(),
        contactEmail: input.contactEmail.trim(),
        phone: input.phone.trim(),
      };
      const site: Site = {
        id: uid('s'),
        clientId: id,
        name: input.siteName.trim() || 'Sede principal',
        address: `Dirección por confirmar · ${input.city}`,
        city: input.city,
        areas: input.areas.length
          ? input.areas.map((a) => ({ id: uid('a'), name: a.name.trim(), floor: a.floor.trim() || 'Planta baja' }))
          : [{ id: uid('a'), name: 'Áreas generales', floor: 'Planta baja' }],
      };
      setState((prev) => ({ ...prev, clients: [...prev.clients, client], sites: [...prev.sites, site] }));
      return client;
    };

    const createContract = (input: NewContractInput): Contract => {
      const slug = input.code.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || uid('ct');
      const id = state.contracts.some((c) => c.id === slug) ? uid('ct') : slug;
      const contract: Contract = {
        id,
        clientId: input.clientId,
        siteIds: input.siteIds,
        startDate: input.startDate,
        endDate: input.endDate,
        years: input.years,
        monthlyValue: input.monthlyValue,
        status: 'activo',
        origin: 'Alta manual desde Cartera de clientes',
      };
      setState((prev) => ({ ...prev, contracts: [contract, ...prev.contracts] }));
      return contract;
    };

    const addContractDocument = (input: NewDocumentInput): ContractDocument => {
      const doc: ContractDocument = { ...input, id: uid('doc'), uploadedAt: now() };
      setState((prev) => ({ ...prev, documents: [doc, ...prev.documents] }));
      return doc;
    };

    const createShift = (input: NewShiftInput): Shift => {
      const shift: Shift = { ...input, id: uid('sh'), status: 'programado', history: [] };
      setState((prev) => ({ ...prev, shifts: [...prev.shifts, shift] }));
      return shift;
    };

    const createLead = (input: NewLeadInput): Lead => {
      const lead: Lead = {
        id: uid('l'),
        company: input.company.trim(),
        contact: input.contact.trim(),
        city: input.city,
        monthlyValue: input.monthlyValue,
        estimatedValue: input.monthlyValue * 12,
        origin: input.origin,
        nextAction: input.nextAction.trim() || 'Contacto inicial pendiente',
        phone: input.phone.trim(),
        stage: 'prospecto',
        ownerId: input.ownerId,
        createdAt: now(),
        note: 'Prospecto creado desde el directorio comercial (demo).',
        sequenceStep: 0,
        sequenceLog: [],
      };
      setState((prev) => ({ ...prev, leads: [lead, ...prev.leads] }));
      setFocusedLeadIdState(lead.id);
      return lead;
    };

    const advanceLead = (leadId: string) => {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((lead) => {
          if (lead.id !== leadId) return lead;
          const idx = LEAD_STAGES.indexOf(lead.stage);
          const next = LEAD_STAGES[Math.min(idx + 1, LEAD_STAGES.length - 1)];
          if (next === lead.stage) return lead;
          return {
            ...lead,
            stage: next,
            note: `Avanzó a ${next} desde el embudo comercial (simulado).`,
            sequenceLog: [...lead.sequenceLog, { at: now(), text: `Etapa actualizada a ${next}` }],
          };
        }),
      }));
    };

    const createProformaQuote = (input: { leadId: string; areaM2: number; auxiliaries: number; frequency: ProformaFrequency; supplies: string[] }) => {
      const quote = newProformaQuote(input);
      setState((prev) => ({ ...prev, quotes: [quote, ...prev.quotes] }));
    };

    const sendProformaQuote = (quoteId: string) => {
      setState((prev) => {
        const quote = prev.quotes.find((q) => q.id === quoteId);
        if (!quote) return prev;
        return {
          ...prev,
          quotes: prev.quotes.map((q) => (q.id === quoteId ? { ...q, status: 'enviada' as const } : q)),
          leads: prev.leads.map((l) => l.id === quote.leadId && LEAD_STAGES.indexOf(l.stage) < LEAD_STAGES.indexOf('proforma')
            ? {
                ...l,
                stage: 'proforma' as const,
                note: `Proforma ${quote.code} enviada (simulado).`,
                sequenceLog: [...l.sequenceLog, { at: now(), text: `Proforma ${quote.code} enviada al cliente (simulado)` }],
              }
            : l),
        };
      });
    };

    const runSequenceStep = (leadId: string) => {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((lead) => {
          if (lead.id !== leadId || lead.sequenceStep >= 3) return lead;
          const step = lead.sequenceStep;
          const messages = [
            'Proforma enviada por correo (simulado)',
            'Recordatorio automático por email · día 3 (simulado)',
            'Seguimiento por WhatsApp · día 5 (simulado)',
          ];
          return { ...lead, sequenceStep: lead.sequenceStep + 1, sequenceLog: [...lead.sequenceLog, { at: now(), text: messages[step] }] };
        }),
      }));
    };

    const convertLeadToContract = (leadId: string) => {
      setState((prev) => {
        const lead = prev.leads.find((l) => l.id === leadId);
        if (!lead || lead.stage === 'ganado') return prev;
        const slug = lead.company.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const clientId = `c-${slug}`;
        const siteId = `s-${slug}`;
        const contractId = `ct-${slug}`;
        const start = new Date();
        const end = new Date(start.getFullYear() + 1, start.getMonth(), start.getDate());
        const client: Client = {
          id: clientId, name: lead.company, ruc: '0999999999001', city: lead.city,
          contactName: lead.contact, contactEmail: `contacto@${slug}.example.com`, sector: 'Nuevo cliente CRM',
        };
        const site: Site = {
          id: siteId, clientId, name: `Sede principal · ${lead.city}`, address: `Dirección por confirmar · ${lead.city}`, city: lead.city,
          areas: [{ id: `a-${slug}-1`, name: 'Áreas generales', floor: 'Planta baja' }],
        };
        const contract: Contract = {
          id: contractId, clientId, siteIds: [siteId],
          startDate: localDate(start), endDate: localDate(end), years: 1,
          monthlyValue: Math.round(lead.estimatedValue / 12), status: 'activo', origin: 'CRM · Cerrado por ' + (employeeById(lead.ownerId)?.name ?? 'vendedor'),
        };
        return {
          ...prev,
          clients: prev.clients.some((c) => c.id === clientId) ? prev.clients : [...prev.clients, client],
          sites: prev.sites.some((s) => s.id === siteId) ? prev.sites : [...prev.sites, site],
          contracts: prev.contracts.some((c) => c.id === contractId) ? prev.contracts : [...prev.contracts, contract],
          leads: prev.leads.map((l) =>
            l.id === leadId
              ? {
                  ...l, stage: 'ganado' as const, contractId, sequenceStep: 4,
                  sequenceLog: [...l.sequenceLog, { at: now(), text: `Venta cerrada · contrato ${contractId} creado en Operaciones (simulado)` }],
                }
              : l,
          ),
        };
      });
    };

    const selectSupplier = (quoteId: string, supplierId: string) =>
      setState((prev) => ({
        ...prev,
        quoteComparisons: prev.quoteComparisons.map((q: QuoteComparison) => {
          if (q.id !== quoteId) return q;
          const chosen = q.quotes.find((s) => s.id === supplierId);
          if (!chosen) return q;
          return {
            ...q,
            selectedSupplierId: supplierId,
            purchaseOrder: { number: `OC-${new Date().getFullYear()}-${String(prev.quoteComparisons.indexOf(q) + 101)}`, at: now(), total: chosen.unitPrice * q.quantity },
          };
        }),
        stockItems: prev.stockItems.map((item) => {
          const quote = prev.quoteComparisons.find((q) => q.id === quoteId);
          const chosen = quote?.quotes.find((s) => s.id === supplierId);
          return quote && chosen && item.name === quote.item && item.siteId === quote.siteId
            ? { ...item, quantity: item.quantity + quote.quantity }
            : item;
        }),
      }));

    const emitInvoice = (clientId: string, contractId: string, amount: number, description: string) =>
      setState((prev) => ({
        ...prev,
        financialDocs: [
          { id: uid('fin'), type: 'factura', clientId, contractId, description, amount, date: now(), status: 'Emitida (demo)' },
          ...prev.financialDocs,
        ],
      }));

    return {
      ...state,
      role, setRole, view, setView, focusedLeadId, setFocusedLeadId, resetDemo, resetToken,
      clientById, siteById, employeeById, contractById,
      clockIn, clockOut, justifyAttendance,
      completeTask, approveTask, observeTask, reassignShift,
      createTicket, assignTicket, resolveTicket, closeTicket,
      createClient, createContract, addContractDocument, createShift,
      createLead, advanceLead, createProformaQuote, sendProformaQuote,
      runSequenceStep, convertLeadToContract, selectSupplier, emitInvoice,
    };
  }, [state, role, view, focusedLeadId, resetToken]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo debe usarse dentro de DemoProvider');
  return ctx;
}

export type { DemoContextValue };
