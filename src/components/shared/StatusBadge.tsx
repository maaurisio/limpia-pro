import type { ReactNode } from 'react';

const STYLES: Record<string, string> = {
  activo: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  aprobada: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  completa: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  cerrado: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  resuelto: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  ganado: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  justificada: 'bg-sky-50 text-sky-700 ring-sky-200',
  realizada: 'bg-teal-50 text-teal-700 ring-teal-200',
  corregida: 'bg-teal-50 text-teal-700 ring-teal-200',
  asignado: 'bg-blue-50 text-blue-700 ring-blue-200',
  en_curso: 'bg-blue-50 text-blue-700 ring-blue-200',
  abierto: 'bg-blue-50 text-blue-700 ring-blue-200',
  contactado: 'bg-blue-50 text-blue-700 ring-blue-200',
  observada: 'bg-amber-50 text-amber-700 ring-amber-200',
  incompleta: 'bg-amber-50 text-amber-700 ring-amber-200',
  por_vencer: 'bg-amber-50 text-amber-700 ring-amber-200',
  media: 'bg-amber-50 text-amber-700 ring-amber-200',
  proforma: 'bg-violet-50 text-violet-700 ring-violet-200',
  negociacion: 'bg-violet-50 text-violet-700 ring-violet-200',
  prospecto: 'bg-slate-100 text-slate-600 ring-slate-200',
  pendiente: 'bg-slate-100 text-slate-600 ring-slate-200',
  programado: 'bg-slate-100 text-slate-600 ring-slate-200',
  finalizado: 'bg-slate-100 text-slate-600 ring-slate-200',
  reasignado: 'bg-orange-50 text-orange-700 ring-orange-200',
  alta: 'bg-orange-50 text-orange-700 ring-orange-200',
  critica: 'bg-rose-50 text-rose-700 ring-rose-200',
  cancelado: 'bg-rose-50 text-rose-700 ring-rose-200',
  baja: 'bg-slate-100 text-slate-600 ring-slate-200',
};

const LABELS: Record<string, string> = {
  por_vencer: 'Por vencer',
  corregida: 'Corregida · por aprobar',
  en_curso: 'En curso',
  activo: 'Activo',
  critica: 'Crítica',
  p1: 'P1 · Funcional',
  p2: 'P2 · Conceptual',
};

interface Props {
  status: string;
  label?: ReactNode;
  className?: string;
  dot?: boolean;
}

export function StatusBadge({ status, label, className = '', dot = true }: Props) {
  const key = status.toLowerCase().replace(/\s+/g, '_');
  const style = STYLES[key] ?? 'bg-slate-100 text-slate-600 ring-slate-200';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset whitespace-nowrap ${style} ${className}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {label ?? LABELS[key] ?? key.replace(/_/g, ' ')}
    </span>
  );
}

export function ConceptBadge({ conceptual = true }: { conceptual?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold tracking-wide ring-1 ring-inset ${conceptual ? 'bg-amber-50 text-amber-700 ring-amber-200' : 'bg-teal-50 text-teal-700 ring-teal-200'}`}>
      {conceptual ? 'P2 · Conceptual' : 'P1 · Funcional'}
    </span>
  );
}
