import { BriefcaseBusiness, Building2, ClipboardList, CreditCard, HardHat, LayoutDashboard, Package, ShieldCheck, UserRound, UsersRound, Wallet, CalendarRange, Bot, ClipboardCheck, Factory, FileText } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Role } from '../types';

export interface RoleMeta {
  label: string;
  short: string;
  icon: LucideIcon;
  subtitle: string;
  person: string;
}

export const ROLE_META: Record<Role, RoleMeta> = {
  gerencia: { label: 'Gerencia', short: 'Gerencia', icon: BriefcaseBusiness, subtitle: 'Tablero consolidado de la operación', person: 'Fernanda Rojas' },
  operaciones: { label: 'Jefe de Operaciones', short: 'Operaciones', icon: HardHat, subtitle: 'Clientes, contratos y planificación de turnos', person: 'Jefe de Operaciones' },
  supervisor: { label: 'Supervisor', short: 'Supervisor', icon: ShieldCheck, subtitle: 'Asistencia, checklists y novedades en campo', person: 'Diego Armijos' },
  auxiliar: { label: 'Auxiliar (Móvil)', short: 'Auxiliar', icon: UserRound, subtitle: 'Marcación y checklist desde el celular', person: 'Ana Ramírez' },
  comercial: { label: 'Comercial', short: 'Comercial', icon: Building2, subtitle: 'Embudo de ventas y automatizaciones', person: 'Carlos Mendoza' },
  cliente: { label: 'Cliente Corporativo (Portal/Móvil)', short: 'Cliente', icon: ClipboardList, subtitle: 'Portal de novedades y sedes contratadas', person: 'Corporación Claro Ecuador' },
  p2: { label: 'Administración P2', short: 'Admin P2', icon: CreditCard, subtitle: 'RR.HH., compras y finanzas (conceptual)', person: 'Administración' },
};

export const ROLE_ORDER: Role[] = ['gerencia', 'operaciones', 'supervisor', 'auxiliar', 'comercial', 'cliente', 'p2'];

export type ViewKey = 'dashboard' | 'clients' | 'planner' | 'ops' | 'supervisor' | 'attendance' | 'tickets' | 'crm' | 'directory' | 'proformas' | 'crm-dashboard' | 'automation' | 'hr' | 'inventory' | 'finance';

export interface NavItem { key: ViewKey; label: string; icon: LucideIcon }

export const NAV: Record<Exclude<Role, 'auxiliar' | 'cliente'>, NavItem[]> = {
  gerencia: [
    { key: 'dashboard', label: 'Tablero Gerencial', icon: LayoutDashboard },
    { key: 'ops', label: 'Centro de Operaciones', icon: ClipboardCheck },
    { key: 'clients', label: 'Clientes y Contratos', icon: Building2 },
    { key: 'planner', label: 'Planificación Mensual', icon: CalendarRange },
    { key: 'tickets', label: 'Mesa de Novedades', icon: ClipboardList },
    { key: 'crm', label: 'Embudo Comercial', icon: Factory },
  ],
  operaciones: [
    { key: 'ops', label: 'Panel de Operaciones', icon: ClipboardCheck },
    { key: 'clients', label: 'Clientes y Contratos', icon: Building2 },
    { key: 'planner', label: 'Planificación Mensual', icon: CalendarRange },
    { key: 'tickets', label: 'Mesa de Novedades', icon: ClipboardList },
  ],
  supervisor: [
    { key: 'supervisor', label: 'Panel del Supervisor', icon: ShieldCheck },
    { key: 'attendance', label: 'Resumen de Asistencia', icon: UsersRound },
    { key: 'tickets', label: 'Mesa de Novedades', icon: ClipboardList },
    { key: 'ops', label: 'Centro de Operaciones', icon: ClipboardCheck },
  ],
  comercial: [
    { key: 'directory', label: 'Directorio de Clientes y Leads', icon: Building2 },
    { key: 'crm', label: 'Embudo de Ventas', icon: Factory },
    { key: 'proformas', label: 'Proformas y Cotizaciones', icon: FileText },
    { key: 'automation', label: 'Automatización CRM', icon: Bot },
    { key: 'crm-dashboard', label: 'Dashboard Comercial', icon: LayoutDashboard },
  ],
  p2: [
    { key: 'hr', label: 'RR.HH. y Nómina', icon: UsersRound },
    { key: 'inventory', label: 'Compras y Bodega', icon: Package },
    { key: 'finance', label: 'Finanzas y Facturación', icon: Wallet },
  ],
};

export const VIEW_TITLES: Record<ViewKey, string> = {
  dashboard: 'Tablero Gerencial',
  clients: 'Clientes, Contratos y Sedes',
  planner: 'Planificación Mensual de Turnos',
  ops: 'Centro de Operaciones',
  supervisor: 'Panel del Supervisor',
  attendance: 'Resumen de Asistencia',
  tickets: 'Mesa de Novedades',
  crm: 'Embudo de Ventas',
  directory: 'Directorio de Clientes y Leads',
  proformas: 'Proformas y Cotizaciones',
  'crm-dashboard': 'Dashboard Comercial',
  automation: 'Automatización CRM',
  hr: 'Recursos Humanos y Nómina preliminar',
  inventory: 'Compras y Bodega',
  finance: 'Finanzas y Facturación simulada',
};
