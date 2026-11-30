import { useState, type ReactNode } from 'react';
import { Expand, Minimize2, Smartphone, Wifi, BatteryFull, Signal } from 'lucide-react';
import type { Role } from '../../types';
import { ROLE_META } from '../../lib/roles';

interface Props {
  role: Extract<Role, 'auxiliar' | 'cliente'>;
  children: ReactNode;
}

export function MobileFrame({ role, children }: Props) {
  const [expanded, setExpanded] = useState(false);
  const meta = ROLE_META[role];
  const clock = new Intl.DateTimeFormat('es-EC', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());

  return (
    <div className="flex min-h-[calc(100vh-56px)] flex-col items-center bg-gradient-to-br from-slate-100 via-teal-50/40 to-slate-200 px-4 py-6">
      <div className="mb-4 flex w-full max-w-3xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-600 text-white"><Smartphone size={18} /></span>
          <div>
            <p className="text-sm font-semibold text-slate-900">Experiencia móvil · {meta.short}</p>
            <p className="text-xs text-slate-500">Vista aislada del rol de campo · {meta.person}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm hover:border-teal-400 hover:text-teal-700"
        >
          {expanded ? <Minimize2 size={14} /> : <Expand size={14} />}
          {expanded ? 'Contraer vista' : 'Expandir vista'}
        </button>
      </div>

      <div
        className={`relative rounded-[2.5rem] border-[10px] border-slate-900 bg-white shadow-2xl transition-all duration-300 ${expanded ? 'w-[min(880px,95vw)]' : 'w-[min(400px,94vw)]'}`}
        style={{ height: expanded ? 'calc(100vh - 190px)' : 'min(760px, calc(100vh - 190px))', minHeight: 560 }}
      >
        {/* Notch y barra de estado */}
        <div className="absolute left-1/2 top-0 z-20 h-6 w-32 -translate-x-1/2 rounded-b-2xl bg-slate-900" />
        <div className="flex items-center justify-between border-b border-slate-100 px-6 pb-1 pt-2 text-[11px] font-medium text-slate-700">
          <span className="tabular-nums">{clock}</span>
          <div className="flex items-center gap-1.5"><Signal size={12} /><Wifi size={12} /><BatteryFull size={14} /></div>
        </div>
        <div className={`h-[calc(100%-30px)] overflow-y-auto rounded-b-[1.7rem] ${expanded ? 'p-4' : ''}`}>
          {expanded && role === 'auxiliar' ? (
            <div className="mx-auto grid max-w-4xl gap-4 lg:grid-cols-2">{children}</div>
          ) : expanded ? (
            <div className="mx-auto max-w-3xl">{children}</div>
          ) : children}
        </div>
      </div>
      <p className="mt-4 text-center text-[11px] text-slate-500">Marque una entrada, corrija una tarea o abra un ticket y cambie de rol en la barra superior para ver el dato compartido.</p>
    </div>
  );
}
