import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowUpRight, Building2, CalendarCheck2, ClipboardList, DollarSign, FileText, LayoutGrid, MapPin, Ticket as TicketIcon, TrendingUp } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { FilterActions, FilterBar, FilterSelect, Panel, SectionTitle, StatusBadge } from '../../components/shared/ui';
import { DonutChart, HBarChart, VBarChart } from '../../components/charts/SvgCharts';
import { addDays, attendanceLabel, elapsed, formatDate, formatTime, localDate, money, num, startOfWeek } from '../../lib/utils';

export function ExecutiveDashboard() {
  const { clients, contracts, sites, shifts, attendance, tickets, leads, stockItems, checklistTasks, clientById, siteById, employeeById } = useDemo();
  const [city, setCity] = useState('todas');
  const [siteId, setSiteId] = useState('todos');
  const [contractId, setContractId] = useState('todos');
  const [branch, setBranch] = useState('ninguna');

  const cities = [...new Set(sites.map((s) => s.city))];
  const sitesFiltered = sites.filter((s) => (city === 'todas' || s.city === city));
  const contractsFiltered = contracts.filter((c) => {
    const cs = c.siteIds.map((id) => siteById(id)).filter(Boolean);
    return (city === 'todas' || cs.some((s) => s!.city === city))
      && (siteId === 'todos' || c.siteIds.includes(siteId))
      && (contractId === 'todos' || c.id === contractId);
  });
  const areaOptions = useMemo(() =>
    sites
      .filter((s) => (city === 'todas' || s.city === city) && (siteId === 'todos' || s.id === siteId) && (contractId === 'todos' || contracts.find((c) => c.id === contractId)?.siteIds.includes(s.id)))
      .flatMap((s) => s.areas.map((a) => ({ id: a.id, label: `${s.name} · ${a.name}` }))),
  [city, siteId, contractId, sites, contracts]);

  const visibleSiteIds = useMemo(() => {
    const base = sites.filter((s) => (city === 'todas' || s.city === city) && (siteId === 'todos' || s.id === siteId));
    const ids = contractId === 'todos' ? base.map((s) => s.id) : base.filter((s) => contracts.find((c) => c.id === contractId)?.siteIds.includes(s.id)).map((s) => s.id);
    return branch === 'ninguna' ? ids : ids.filter((id) => sites.find((s) => s.id === id)?.areas.some((a) => a.id === branch));
  }, [city, siteId, contractId, branch, sites, contracts]);

  const todayShifts = shifts.filter((s) => s.date === localDate() && visibleSiteIds.includes(s.siteId));
  const todayAtt = attendance.filter((a) => a.date === localDate() && visibleSiteIds.includes(a.siteId));
  const marked = todayAtt.filter((a) => a.clockIn).length;
  const coverage = todayShifts.length ? Math.round((marked / todayShifts.length) * 100) : 0;
  const openTickets = tickets.filter((t) => (t.status === 'abierto' || t.status === 'asignado') && visibleSiteIds.includes(t.siteId));
  const monthlyBilling = contractsFiltered.reduce((sum, c) => sum + c.monthlyValue, 0);
  const lowStock = stockItems.filter((s) => visibleSiteIds.includes(s.siteId) && s.quantity < s.minQuantity);
  const exceptions = todayAtt.filter((a) => a.status === 'incompleta' || a.status === 'justificada');
  const observed = checklistTasks.filter((t) => visibleSiteIds.includes(t.siteId) && (t.status === 'observada' || t.status === 'realizada' || t.status === 'corregida'));

  const activity = [
    ...tickets.slice(0, 3).map((t) => ({ at: t.log.at(-1)?.at ?? t.createdAt, text: `${t.code} · ${t.status === 'cerrado' ? 'Cerrado' : 'Novedad registrada'}`, icon: TicketIcon })),
    ...checklistTasks.filter((t) => t.updatedAt).slice(0, 3).map((t) => ({ at: t.updatedAt!, text: `Checklist ${t.status}: ${t.title}`, icon: ClipboardList })),
    ...attendance.filter((a) => a.clockIn).slice(-3).map((a) => ({ at: a.clockIn!, text: `Marcación de ${employeeById(a.employeeId)?.name ?? 'auxiliar'} · ${attendanceLabel(a)}`, icon: CalendarCheck2 })),
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, 6);

  // Gráfico 1 · Cumplimiento de checklists y asistencia por ciudad
  const cityRows = (['Guayaquil', 'Quito', 'Manta'] as const).map((name) => {
    const citySites = sites.filter((s) => s.city === name && visibleSiteIds.includes(s.id));
    const tasks = checklistTasks.filter((t) => citySites.some((s) => s.id === t.siteId));
    const doneTasks = tasks.filter((t) => ['aprobada', 'realizada', 'corregida'].includes(t.status)).length;
    const cityShifts = shifts.filter((s) => s.date === localDate() && citySites.some((c) => c.id === s.siteId));
    const cityMarked = attendance.filter((a) => a.date === localDate() && citySites.some((c) => c.id === a.siteId) && a.clockIn).length;
    return {
      label: name,
      sub: `${num(citySites.length)} sede(s) · ${num(tasks.length)} checklists`,
      values: [
        { label: 'Checklists', value: tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0, color: 'fill-teal-500' },
        { label: 'Asistencia', value: cityShifts.length ? Math.round((cityMarked / cityShifts.length) * 100) : 0, color: 'fill-emerald-500' },
      ],
    };
  });

  // Gráfico 2 · Estados de tickets y SLA promedio
  const scopedTickets = tickets.filter((t) => visibleSiteIds.includes(t.siteId));
  const ticketSegments = [
    { label: 'Cerrados', value: scopedTickets.filter((t) => t.status === 'cerrado').length, color: 'stroke-emerald-500' },
    { label: 'En proceso', value: scopedTickets.filter((t) => t.status === 'asignado' || t.status === 'resuelto').length, color: 'stroke-blue-500' },
    { label: 'Pendientes', value: scopedTickets.filter((t) => t.status === 'abierto').length, color: 'stroke-amber-500' },
  ];
  const slaSamples = scopedTickets.filter((t) => t.closedAt).map((t) => (new Date(t.closedAt!).getTime() - new Date(t.createdAt).getTime()) / 3_600_000);
  const slaHours = slaSamples.length ? Math.round(slaSamples.reduce((a, b) => a + b, 0) / slaSamples.length) : 0;

  // Gráfico 3 · Asistencia semanal vs. turnos programados
  const weekStart = startOfWeek();
  const weekGroups = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart, i);
    const label = new Intl.DateTimeFormat('es-EC', { weekday: 'short' }).format(new Date(`${date}T12:00:00`)).replace('.', '');
    const programmed = shifts.filter((s) => s.date === date && visibleSiteIds.includes(s.siteId)).length;
    const attended = attendance.filter((a) => a.date === date && visibleSiteIds.includes(a.siteId) && a.clockIn).length;
    return { label, values: [
      { label: 'Turnos programados', value: programmed, color: 'fill-blue-500' },
      { label: 'Asistencia registrada', value: attended, color: 'fill-emerald-500' },
    ] };
  });

  const filtersActive = city !== 'todas' || siteId !== 'todos' || contractId !== 'todos' || branch !== 'ninguna';
  const clearFilters = () => { setCity('todas'); setSiteId('todos'); setContractId('todos'); setBranch('ninguna'); };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Visión consolidada de la operación"
        subtitle="Clientes, asistencia, novedades y facturación en una sola vista"
        action={<span className="rounded-lg bg-white px-3 py-2 text-xs text-slate-500 shadow-sm ring-1 ring-slate-200">Corte: {formatDate(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</span>}
      />

      <FilterBar>
        <FilterSelect label="Ciudad" icon={MapPin} value={city} onChange={(v) => { setCity(v); setSiteId('todos'); setBranch('ninguna'); }} options={[{ value: 'todas', label: 'Todas las ciudades' }, ...cities.map((c) => ({ value: c, label: c }))]} />
        <FilterSelect label="Sede" icon={Building2} value={siteId} onChange={(v) => { setSiteId(v); setBranch('ninguna'); }} options={[{ value: 'todos', label: 'Todas las sedes' }, ...sitesFiltered.map((s) => ({ value: s.id, label: s.name }))]} />
        <FilterSelect label="Contrato" icon={FileText} value={contractId} onChange={setContractId} options={[{ value: 'todos', label: 'Todos los contratos' }, ...contracts.map((c) => ({ value: c.id, label: `${clientById(c.clientId)?.name ?? c.id} · ${c.years} años` }))]} />
        <FilterSelect label="Área" icon={LayoutGrid} value={branch} onChange={setBranch} options={[{ value: 'ninguna', label: 'Todas las áreas' }, ...areaOptions.map((a) => ({ value: a.id, label: a.label }))]} />
        <FilterActions active={filtersActive} count={visibleSiteIds.length} label="sedes en vista" onClear={clearFilters} />
      </FilterBar>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Contratos activos" value={num(contractsFiltered.filter((c) => c.status === 'activo').length)} icon={Building2} tone="teal" hint={`${num(clients.length)} clientes en cartera`} />
        <KpiCard label="Asistencia de hoy" value={`${num(marked)}/${num(todayShifts.length)}`} icon={CalendarCheck2} tone="emerald" hint={`${num(coverage)}% de cobertura`} trend="+4.2%" />
        <KpiCard label="Novedades abiertas" value={num(openTickets.length)} icon={TicketIcon} tone="amber" hint={openTickets.length ? `Última hace ${elapsed(openTickets[0].createdAt)}` : 'Sin pendientes'} />
        <KpiCard label="Facturación mensual" value={money(monthlyBilling, 0)} icon={DollarSign} tone="violet" hint="Contratos filtrados · simulado" />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Cumplimiento de checklists y asistencia" subtitle="Por sede / ciudad · corte de hoy" className="xl:col-span-2">
          <HBarChart rows={cityRows} max={100} detail="Compare el porcentaje de checklists completados frente a la asistencia marcada en cada ciudad." />
        </Panel>
        <Panel title="Estado de tickets de novedades" subtitle="Distribución y tiempo promedio de resolución">
          <DonutChart segments={ticketSegments} centerValue={`${num(slaHours)} h`} centerLabel="SLA promedio" detail={`${num(scopedTickets.length)} novedades en la vista seleccionada · SLA calculado desde la apertura hasta el cierre.`} />
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Asistencia semanal vs. turnos programados" subtitle="Lunes a domingo · sedes visibles" className="xl:col-span-2">
          <VBarChart groups={weekGroups} detail="Barras azules: turnos programados. Barras verdes: marcaciones de entrada registradas." />
        </Panel>
        <Panel title="Alertas de la operación" subtitle="Requieren atención del equipo">
          <div className="space-y-3">
            {lowStock.map((s) => (
              <div key={s.id} className="flex gap-3 rounded-xl bg-amber-50 p-3">
                <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600" />
                <div><p className="text-xs font-semibold text-amber-900">Stock bajo · {s.name}</p><p className="mt-0.5 text-[11px] text-amber-700">{num(s.quantity)} {s.unit} disponibles · mínimo {num(s.minQuantity)}</p></div>
              </div>
            ))}
            {exceptions.map((a) => (
              <div key={a.id} className="flex gap-3 rounded-xl bg-orange-50 p-3">
                <AlertTriangle size={16} className="mt-0.5 shrink-0 text-orange-600" />
                <div><p className="text-xs font-semibold text-orange-900">Marcación incompleta · {employeeById(a.employeeId)?.name}</p><p className="mt-0.5 text-[11px] text-orange-700">{siteById(a.siteId)?.name} · {formatTime(a.clockIn)}</p></div>
              </div>
            ))}
            {observed.filter((t) => t.status === 'observada').map((t) => (
              <div key={t.id} className="flex gap-3 rounded-xl bg-rose-50 p-3">
                <AlertTriangle size={16} className="mt-0.5 shrink-0 text-rose-600" />
                <div><p className="text-xs font-semibold text-rose-900">Checklist observado</p><p className="mt-0.5 text-[11px] text-rose-700">{t.title} · {t.supervisorNote}</p></div>
              </div>
            ))}
            {lowStock.length + exceptions.length + observed.filter((t) => t.status === 'observada').length === 0 && <p className="text-sm text-slate-500">Sin alertas activas con los filtros actuales.</p>}
          </div>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Actividad reciente" subtitle="Eventos compartidos entre módulos" className="xl:col-span-2">
          <div className="relative space-y-4 border-l border-slate-200 pl-5">
            {activity.map((a, i) => {
              const Icon = a.icon;
              return (
                <div key={i} className="relative">
                  <span className="absolute -left-[27px] grid h-4 w-4 place-items-center rounded-full bg-white ring-2 ring-teal-200"><Icon size={10} className="text-teal-600" /></span>
                  <p className="text-sm text-slate-700">{a.text}</p>
                  <p className="text-[11px] text-slate-400">{formatDate(a.at, { day: '2-digit', month: 'short' })} · {formatTime(a.at)}</p>
                </div>
              );
            })}
          </div>
        </Panel>
        <Panel title="Embudo comercial" subtitle="Leads por etapa" action={<ArrowUpRight size={16} className="text-slate-400" />}>
          <div className="space-y-3">
            {(['prospecto', 'contactado', 'proforma', 'negociacion', 'ganado'] as const).map((stage) => {
              const items = leads.filter((l) => l.stage === stage);
              const total = items.reduce((s, l) => s + l.estimatedValue, 0);
              return (
                <div key={stage} className="flex items-center justify-between gap-3">
                  <StatusBadge status={stage} />
                  <div className="text-right"><span className="text-sm font-semibold text-slate-800 tabular-nums">{num(items.length)}</span><span className="ml-2 text-xs text-slate-400 tabular-nums">{money(total, 0)}</span></div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-teal-50 p-3 text-xs text-teal-800">
            <TrendingUp size={15} /> {num(leads.filter((l) => l.stage !== 'ganado').length)} oportunidades activas en el embudo
          </div>
        </Panel>
      </div>
    </div>
  );
}
