import { useState } from 'react';
import { Building2, CheckCircle2, Clock3, FilePlus2, MapPin, Plus, Ticket as TicketIcon } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { DEFAULT_CLIENT_ID } from '../../data/mockData';
import { elapsed, formatDate, formatTime } from '../../lib/utils';
import { StatusBadge } from '../../components/shared/StatusBadge';
import type { TicketPriority } from '../../types';

type Tab = 'sedes' | 'tickets' | 'historial';

export function ClientPortalApp() {
  const { sites, tickets, clientById, siteById, employeeById, createTicket } = useDemo();
  const [tab, setTab] = useState<Tab>('sedes');
  const [siteId, setSiteId] = useState('s-claro-gye');
  const [areaId, setAreaId] = useState('a-claro-3');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('alta');
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const client = clientById(DEFAULT_CLIENT_ID)!;
  const clientSites = sites.filter((s) => s.clientId === client.id);
  const clientTickets = tickets.filter((t) => t.clientId === client.id);
  const open = clientTickets.filter((t) => t.status !== 'cerrado');
  const history = clientTickets.filter((t) => t.status === 'cerrado');
  const currentSite = siteById(siteId) ?? clientSites[0];

  const submit = () => {
    if (!description.trim()) return;
    const ticket = createTicket({ clientId: client.id, siteId: currentSite.id, areaId, description: description.trim(), priority });
    setConfirmation(`${ticket.code} · abierto ${formatTime(ticket.createdAt)}`);
    setDescription('');
    window.setTimeout(() => setConfirmation(null), 5000);
  };

  const NavButton = ({ id, icon: Icon, label }: { id: Tab; icon: typeof Building2; label: string }) => (
    <button type="button" onClick={() => setTab(id)} className={`flex flex-1 flex-col items-center gap-1 border-t-2 py-2 text-[10px] font-semibold transition ${tab === id ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
      <Icon size={19} strokeWidth={tab === id ? 2.4 : 1.8} /> {label}
    </button>
  );

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-50">
      <header className="shrink-0 border-b border-slate-200 bg-white px-5 pb-4 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">Portal del Cliente</p>
            <h1 className="mt-1 text-lg font-semibold text-slate-900">{client.name}</h1>
            <p className="mt-0.5 text-[11px] text-slate-500">Sesión aislada · solo sus sedes contratadas</p>
          </div>
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-teal-50 text-xs font-bold text-teal-700">{client.name.split(' ').slice(0, 2).map((p) => p[0]).join('')}</span>
        </div>
      </header>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 pb-8">
        {confirmation && <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">✓ Novedad registrada: {confirmation}</div>}

        {tab === 'sedes' && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Sedes contratadas</p><p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">{clientSites.length}</p></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Novedades abiertas</p><p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">{open.length}</p></div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm font-semibold text-slate-900">Ticket reciente</p>
              {open[0] ? (
                <div className="mt-3 rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-teal-700">{open[0].code}</p><StatusBadge status={open[0].status} /></div>
                  <p className="mt-1.5 text-sm text-slate-800">{open[0].description}</p>
                  <p className="mt-1 text-[11px] text-slate-500">{siteById(open[0].siteId)?.name} · hace {elapsed(open[0].createdAt)}</p>
                </div>
              ) : <p className="mt-2 text-xs text-slate-500">No hay novedades abiertas.</p>}
            </div>
            <p className="text-sm font-semibold text-slate-900">Mis Sedes</p>
            {clientSites.map((s) => (
              <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"><Building2 size={15} className="text-teal-600" /> {s.name}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500"><MapPin size={12} /> {s.address}</p>
                <div className="mt-3 space-y-1.5">
                  {s.areas.map((a) => <div key={a.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"><span className="font-medium text-slate-700">{a.name}</span><span className="text-slate-500">{a.floor}</span></div>)}
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'tickets' && (
          <div className="space-y-3">
            <button type="button" onClick={() => document.getElementById('nueva-novedad')?.scrollIntoView({ behavior: 'smooth' })} className="w-full rounded-2xl bg-gradient-to-br from-teal-700 to-teal-500 p-5 text-left text-white shadow-sm">
              <FilePlus2 size={22} />
              <p className="mt-3 text-lg font-semibold">Reportar una novedad</p>
              <p className="mt-1 text-xs text-teal-100">Seleccione la sede, el piso o área y describa lo ocurrido.</p>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white/20 px-3 py-2 text-xs font-semibold"><Plus size={13} /> Crear ticket</span>
            </button>
            <div id="nueva-novedad" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900"><FilePlus2 size={15} className="text-teal-600" /> Nueva novedad</p>
              <div className="mt-3 space-y-2">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Sede
                  <select value={currentSite.id} onChange={(e) => { setSiteId(e.target.value); setAreaId(siteById(e.target.value)?.areas[0]?.id ?? ''); }} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100">
                    {clientSites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </label>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Piso / Área
                  <select value={areaId} onChange={(e) => setAreaId(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100">
                    {currentSite.areas.map((a) => <option key={a.id} value={a.id}>{a.floor} · {a.name}</option>)}
                  </select>
                </label>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Descripción
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Ej. Derrame en área de cafetería y pasillo principal" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100" />
                </label>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Prioridad
                  <select value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100">
                    {(['baja', 'media', 'alta', 'crítica'] as const).map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </label>
                <button type="button" onClick={submit} disabled={!description.trim()} className="w-full rounded-xl bg-teal-600 py-2.5 text-xs font-semibold text-white enabled:hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400">Enviar novedad</button>
              </div>
            </div>
            <p className="text-sm font-semibold text-slate-900">Mis novedades activas</p>
            {open.map((t) => (
              <div key={t.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-teal-700">{t.code}</p><StatusBadge status={t.status} /></div>
                <p className="mt-2 text-sm text-slate-800">{t.description}</p>
                <p className="mt-1 text-[11px] text-slate-500">{siteById(t.siteId)?.areas.find((a) => a.id === t.areaId)?.name} · abierto hace {elapsed(t.createdAt)}</p>
                {t.assignedTo && <p className="mt-1 text-[11px] text-blue-600">Asignado a {employeeById(t.assignedTo)?.name}</p>}
              </div>
            ))}
          </div>
        )}

        {tab === 'historial' && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-900">Historial de novedades</p>
            {history.map((t) => (
              <div key={t.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-teal-700">{t.code}</p><StatusBadge status={t.status} /></div>
                <p className="mt-2 text-sm text-slate-800">{t.description}</p>
                <p className="mt-1 text-[11px] text-slate-500">{formatDate(t.createdAt, { day: '2-digit', month: 'short' })} · {siteById(t.siteId)?.areas.find((a) => a.id === t.areaId)?.name}</p>
                <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-700"><CheckCircle2 size={13} /> Resuelto en {elapsed(t.createdAt, t.closedAt)} · {t.resolutionNote}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <nav className="flex shrink-0 border-t border-slate-200 bg-white px-2 pb-1 pt-1">
        <NavButton id="sedes" icon={Building2} label="Mis Sedes" />
        <NavButton id="tickets" icon={TicketIcon} label="Nuevo Ticket" />
        <NavButton id="historial" icon={Clock3} label="Historial" />
      </nav>
    </div>
  );
}
