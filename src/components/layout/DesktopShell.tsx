import type { ReactNode } from 'react';
import { Bell, CalendarDays, ChevronRight, Sparkles } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { NAV, ROLE_META, VIEW_TITLES, type ViewKey } from '../../lib/roles';
import type { Role } from '../../types';
import { formatDate, initials, localDate } from '../../lib/utils';
import { ConceptBadge } from '../shared/StatusBadge';

interface Props {
  role: Exclude<Role, 'auxiliar' | 'cliente'>;
  view: ViewKey;
  onNavigate: (view: ViewKey) => void;
  children: ReactNode;
}

export function DesktopShell({ role, view, onNavigate, children }: Props) {
  const { tickets, attendance, role: currentRole } = useDemo();
  const meta = ROLE_META[role];
  const items = NAV[role];
  const openTickets = tickets.filter((t) => t.status === 'abierto' || t.status === 'asignado').length;
  const exceptions = attendance.filter((a) => a.date === localDate() && (a.status === 'incompleta' || a.status === 'justificada')).length;

  return (
    <div className="flex min-h-[calc(100vh-56px)] bg-slate-100">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="border-b border-slate-100 px-5 py-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-600 text-sm font-bold text-white">{initials(meta.person)}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{meta.person}</p>
              <p className="truncate text-xs text-slate-500">{meta.label}</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Módulos</p>
          {items.map((item) => {
            const Icon = item.icon;
            const active = view === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${active ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                <Icon size={17} className={active ? 'text-teal-600' : 'text-slate-400'} />
                <span className="flex-1">{item.label}</span>
                {item.key === 'tickets' && openTickets > 0 && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 tabular-nums">{openTickets}</span>}
                {item.key === 'attendance' && exceptions > 0 && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700 tabular-nums">{exceptions}</span>}
                {active && <ChevronRight size={14} />}
              </button>
            );
          })}
        </nav>
        <div className="m-3 rounded-xl bg-slate-900 p-3.5 text-white">
          <div className="flex items-center gap-2 text-xs font-semibold"><Sparkles size={14} className="text-teal-400" /> Demo interactiva</div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">Los cambios se comparten entre roles y se guardan en este navegador.</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 lg:px-8">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-slate-900">{VIEW_TITLES[view]}</h1>
              {role === 'p2' && <ConceptBadge />}
              {role === 'gerencia' && <ConceptBadge conceptual={false} />}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">{meta.subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 text-xs text-slate-500 sm:inline-flex"><CalendarDays size={14} /> {formatDate(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <button type="button" className="relative grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50" title={`${openTickets} novedades abiertas`}>
              <Bell size={16} />
              {openTickets > 0 && <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-rose-500 text-[9px] font-bold text-white tabular-nums">{openTickets}</span>}
            </button>
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-900 text-xs font-semibold text-white">{initials(meta.person)}</span>
          </div>
        </div>

        {/* Navegación horizontal para pantallas medianas */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-4 py-2 lg:hidden">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.key} type="button" onClick={() => onNavigate(item.key)} className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${view === item.key ? 'bg-teal-50 text-teal-700' : 'text-slate-500'}`}>
                <Icon size={14} /> {item.label}
              </button>
            );
          })}
        </div>

        {currentRole !== role && <div className="bg-amber-50 px-6 py-2 text-xs text-amber-700">El contenido mostrado corresponde al rol {meta.label}.</div>}
        <main className="demo-fade flex-1 p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
