import { useMemo, useState } from 'react';
import { AlertCircle, Building2, ClipboardCheck, MapPin, ShieldCheck, UsersRound } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { EmptyState, FilterActions, FilterBar, FilterSelect, Panel, ProgressBar, SectionTitle, StatusBadge } from '../../components/shared/ui';
import { elapsed, formatTime, localDate, num } from '../../lib/utils';

export function OpsControlPanel() {
  const { shifts, attendance, checklistTasks, tickets, sites, siteById, employeeById, clientById } = useDemo();
  const [city, setCity] = useState('todas');
  const [siteId, setSiteId] = useState('todos');

  const visibleSites = sites.filter((s) => (city === 'todas' || s.city === city) && (siteId === 'todos' || s.id === siteId));
  const visibleIds = visibleSites.map((s) => s.id);
  const todayShifts = useMemo(() => shifts.filter((s) => s.date === localDate() && visibleIds.includes(s.siteId)), [shifts, visibleIds.join(',')]);
  const todayAtt = attendance.filter((a) => a.date === localDate() && visibleIds.includes(a.siteId));
  const marked = todayAtt.filter((a) => a.clockIn).length;
  const exceptions = todayAtt.filter((a) => a.status === 'incompleta' || a.status === 'justificada');
  const pendingChecklists = checklistTasks.filter((t) => visibleIds.includes(t.siteId) && ['pendiente', 'realizada', 'corregida', 'observada'].includes(t.status));
  const openTickets = tickets.filter((t) => visibleIds.includes(t.siteId) && ['abierto', 'asignado', 'resuelto'].includes(t.status));

  const bySite = visibleSites.map((site) => {
    const total = shifts.filter((s) => s.date === localDate() && s.siteId === site.id).length;
    const done = attendance.filter((a) => a.date === localDate() && a.siteId === site.id && a.clockIn).length;
    return { site, total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  });

  return (
    <div className="space-y-6">
      <SectionTitle title="Centro de Operaciones" subtitle="Control del día: cobertura, excepciones y novedades por sede" />

      <FilterBar>
        <FilterSelect label="Ciudad" icon={MapPin} value={city} onChange={(v) => { setCity(v); setSiteId('todos'); }} options={[{ value: 'todas', label: 'Todas las ciudades' }, ...[...new Set(sites.map((s) => s.city))].map((c) => ({ value: c, label: c }))]} />
        <FilterSelect label="Sede" icon={Building2} value={siteId} onChange={setSiteId} options={[{ value: 'todos', label: 'Todas las sedes' }, ...sites.filter((s) => city === 'todas' || s.city === city).map((s) => ({ value: s.id, label: s.name }))]} />
        <FilterActions active={city !== 'todas' || siteId !== 'todos'} count={visibleSites.length} label="sedes" onClear={() => { setCity('todas'); setSiteId('todos'); }} />
      </FilterBar>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Turnos programados hoy" value={num(todayShifts.length)} icon={UsersRound} tone="blue" hint={`${num(marked)} marcaciones registradas`} />
        <KpiCard label="Cobertura" value={`${todayShifts.length ? Math.round((marked / todayShifts.length) * 100) : 0}%`} icon={ClipboardCheck} tone="emerald" hint="Entradas marcadas / turnos" />
        <KpiCard label="Excepciones de marcación" value={num(exceptions.length)} icon={AlertCircle} tone="amber" hint="Pendientes de justificación" />
        <KpiCard label="Novedades activas" value={num(openTickets.length)} icon={ShieldCheck} tone="rose" hint="Abiertas, asignadas y resueltas" />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Cobertura por sede" subtitle="Turnos de hoy vs. marcaciones" className="xl:col-span-2">
          <div className="space-y-4">
            {bySite.map(({ site, total, done, pct }) => (
              <div key={site.id}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-2 font-medium text-slate-800"><MapPin size={14} className="text-rose-500" /> {site.name} <span className="text-xs font-normal text-slate-400">{site.city}</span></span>
                  <span className="text-xs text-slate-500 tabular-nums">{done}/{total} · {pct}%</span>
                </div>
                <ProgressBar value={pct} tone={pct >= 90 ? 'bg-emerald-500' : 'bg-amber-500'} />
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Excepciones de marcación" subtitle="El supervisor puede justificarlas">
          {exceptions.length === 0 ? <EmptyState text="No hay excepciones registradas." /> : (
            <div className="space-y-3">
              {exceptions.map((a) => (
                <div key={a.id} className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-amber-900">{employeeById(a.employeeId)?.name}</p>
                    <StatusBadge status={a.status === 'justificada' ? 'justificada' : 'incompleta'} />
                  </div>
                  <p className="mt-1 text-xs text-amber-800">{siteById(a.siteId)?.name} · Entrada {formatTime(a.clockIn)}</p>
                  <p className="mt-1 text-[11px] text-amber-700">{a.justification ?? a.exceptionNote ?? 'Sin justificación registrada'}</p>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Checklists por revisar" subtitle="Tareas realizadas, corregidas u observadas" action={<StatusBadge status="p1" />}>
          <div className="space-y-2">
            {pendingChecklists.slice(0, 7).map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{t.title}</p>
                  <p className="text-[11px] text-slate-500">{siteById(t.siteId)?.name} · {employeeById(t.employeeId)?.name}</p>
                </div>
                <StatusBadge status={t.status} />
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Novedades recientes" subtitle="Ticket, cliente y tiempo transcurrido">
          <div className="space-y-2">
            {openTickets.slice(0, 7).map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{t.code} · {t.description}</p>
                  <p className="text-[11px] text-slate-500">{clientById(t.clientId)?.name} · {siteById(t.siteId)?.name} · {elapsed(t.createdAt, t.closedAt)}</p>
                </div>
                <StatusBadge status={t.status} />
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
