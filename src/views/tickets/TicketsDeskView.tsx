import { useState } from 'react';
import { Camera, CheckCircle2, ClipboardList, Clock3, MapPin, Send, UserRound } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { EmptyState, FilterActions, FilterBar, FilterSelect, Panel, PhotoThumb, SectionTitle, Select, StatusBadge } from '../../components/shared/ui';
import { elapsed, formatDateTime, num } from '../../lib/utils';

export function TicketsDeskView() {
  const { tickets, sites, employees, clientById, siteById, employeeById, assignTicket, resolveTicket, closeTicket } = useDemo();
  const [status, setStatus] = useState('todos');
  const [selectedId, setSelectedId] = useState<string>(tickets.find((t) => t.status === 'abierto')?.id ?? tickets[0]?.id ?? '');
  const [assignee, setAssignee] = useState('');
  const [resolution, setResolution] = useState('');
  const [withPhoto, setWithPhoto] = useState(true);

  const filtered = tickets.filter((t) => status === 'todos' || t.status === status);
  const selected = tickets.find((t) => t.id === selectedId) ?? filtered[0];
  const openCount = tickets.filter((t) => t.status === 'abierto' || t.status === 'asignado').length;
  const resolvedCount = tickets.filter((t) => t.status === 'resuelto' || t.status === 'cerrado').length;
  const avgMinutes = (() => {
    const closed = tickets.filter((t) => t.closedAt);
    if (!closed.length) return 0;
    return Math.round(closed.reduce((s, t) => s + (new Date(t.closedAt!).getTime() - new Date(t.createdAt).getTime()) / 60_000, 0) / closed.length);
  })();

  return (
    <div className="space-y-6">
      <SectionTitle title="Mesa de novedades" subtitle="Recepción del portal del cliente, asignación, evidencia y cierre" action={<StatusBadge status="p1" />} />

      <FilterBar>
        <FilterSelect label="Estado" icon={ClipboardList} value={status} onChange={setStatus} options={[{ value: 'todos', label: 'Todos los estados' }, { value: 'abierto', label: 'Abiertos' }, { value: 'asignado', label: 'Asignados' }, { value: 'resuelto', label: 'Resueltos' }, { value: 'cerrado', label: 'Cerrados' }]} />
        <FilterActions active={status !== 'todos'} count={filtered.length} label="tickets" onClear={() => setStatus('todos')} />
      </FilterBar>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Tickets abiertos/asignados" value={num(openCount)} icon={ClipboardList} tone="blue" />
        <KpiCard label="Resueltos y cerrados" value={num(resolvedCount)} icon={CheckCircle2} tone="emerald" />
        <KpiCard label="Tiempo medio de atención" value={`${num(avgMinutes)} min`} icon={Clock3} tone="amber" hint="Desde apertura hasta cierre" />
        <KpiCard label="Total de novedades" value={num(tickets.length)} icon={Send} tone="violet" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Panel title="Bandeja de tickets" subtitle="Cambie de rol a Cliente y abra uno nuevo para verlo aparecer aquí">
          {filtered.length === 0 ? <EmptyState text="No hay tickets con este estado." /> : (
            <div className="space-y-2">
              {filtered.map((t) => (
                <button key={t.id} type="button" onClick={() => { setSelectedId(t.id); setAssignee(t.assignedTo ?? ''); setResolution(''); }} className={`w-full rounded-xl border p-3 text-left transition ${selected?.id === t.id ? 'border-teal-300 bg-teal-50/60' : 'border-slate-200 hover:border-teal-200 hover:bg-slate-50'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-teal-700">{t.code}</span>
                    <div className="flex gap-2"><StatusBadge status={t.priority} /><StatusBadge status={t.status} /></div>
                  </div>
                  <p className="mt-2 text-sm font-medium text-slate-800">{t.description}</p>
                  <p className="mt-1 text-[11px] text-slate-500">{clientById(t.clientId)?.name} · {siteById(t.siteId)?.name} · {elapsed(t.createdAt, t.closedAt)}</p>
                </button>
              ))}
            </div>
          )}
        </Panel>

        {selected ? (
          <Panel title={`Detalle ${selected.code}`} subtitle={`Abierto el ${formatDateTime(selected.createdAt)}`} action={<StatusBadge status={selected.status} />}>
            <div className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-sm font-semibold text-slate-800">{selected.description}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500"><MapPin size={12} /> {siteById(selected.siteId)?.name} · {siteById(selected.siteId)?.areas.find((a) => a.id === selected.areaId)?.name}</p>
                <p className="mt-1 text-[11px] text-slate-500">Cliente: {clientById(selected.clientId)?.name} · Duración: <span className="font-semibold text-slate-700 tabular-nums">{elapsed(selected.createdAt, selected.closedAt)}</span></p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-[11px] font-medium text-slate-500">Evidencia antes</p><div className="mt-1"><PhotoThumb src={selected.beforePhoto} /></div></div>
                <div><p className="text-[11px] font-medium text-slate-500">Evidencia después</p><div className="mt-1"><PhotoThumb src={selected.afterPhoto} /></div></div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-slate-700">Asignación</p>
                <div className="flex gap-2">
                  <Select className="flex-1" value={assignee} onChange={setAssignee} options={[{ value: '', label: 'Seleccione un operario' }, ...employees.filter((e) => e.role === 'auxiliar' || e.role === 'supervisor').map((e) => ({ value: e.id, label: e.name }))]} />
                  <button type="button" disabled={!assignee} onClick={() => assignTicket(selected.id, assignee)} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white enabled:hover:bg-slate-700 disabled:bg-slate-200 disabled:text-slate-400">Asignar</button>
                </div>
              </div>

              {selected.status !== 'cerrado' && (
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-xs font-semibold text-slate-700">Resolver y cerrar</p>
                  <textarea value={resolution} onChange={(e) => setResolution(e.target.value)} rows={2} placeholder="Descripción de la intervención realizada" className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-teal-400" />
                  <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
                    <input type="checkbox" checked={withPhoto} onChange={(e) => setWithPhoto(e.target.checked)} className="accent-teal-600" />
                    Adjuntar evidencia fotográfica simulada <Camera size={13} className="text-slate-400" />
                  </label>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selected.status !== 'resuelto' && <button type="button" onClick={() => resolveTicket(selected.id, resolution, withPhoto)} className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700"><CheckCircle2 size={13} /> Marcar resuelto</button>}
                    {selected.status === 'resuelto' && <button type="button" onClick={() => closeTicket(selected.id)} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"><CheckCircle2 size={13} /> Cerrar ticket</button>}
                  </div>
                </div>
              )}

              {selected.assignedTo && <p className="flex items-center gap-1.5 text-xs text-blue-700"><UserRound size={13} /> Operario: {employeeById(selected.assignedTo)?.name}</p>}
              {selected.resolutionNote && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">Resolución: {selected.resolutionNote}</p>}

              <div>
                <p className="mb-2 text-xs font-semibold text-slate-700">Bitácora</p>
                <div className="space-y-2 border-l border-slate-200 pl-4">
                  {selected.log.map((l, i) => (
                    <div key={i} className="relative text-xs">
                      <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-teal-400 ring-2 ring-white" />
                      <p className="text-slate-700">{l.text}</p>
                      <p className="text-[10px] text-slate-400">{formatDateTime(l.at)} · {l.by}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Panel>
        ) : <Panel><EmptyState text="Seleccione un ticket de la bandeja." /></Panel>}
      </div>
      <p className="text-[11px] text-slate-400">Sedes disponibles: {sites.map((s) => s.name).join(' · ')}</p>
    </div>
  );
}
