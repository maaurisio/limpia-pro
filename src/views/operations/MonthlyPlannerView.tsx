import { useMemo, useState } from 'react';
import { CalendarDays, CalendarRange, ChevronLeft, ChevronRight, Clock3, History, Plus, RefreshCw, UserPlus } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { EmptyState, Modal, Panel, SectionTitle, Segmented, Select, Td, Th } from '../../components/shared/ui';
import { addDays, formatDate, formatDateTime, localDate, num, shiftMonth, startOfWeek } from '../../lib/utils';
import type { Shift } from '../../types';

type ShiftState = 'programado' | 'en_curso' | 'reasignado' | 'cancelado';

const STATUS_META: Record<ShiftState, { label: string; dot: string; pill: string }> = {
  programado: { label: 'Programado', dot: 'bg-slate-400', pill: 'bg-slate-50 text-slate-600' },
  en_curso: { label: 'En curso', dot: 'bg-blue-500', pill: 'bg-blue-50 text-blue-700' },
  reasignado: { label: 'Reasignado', dot: 'bg-orange-500', pill: 'bg-orange-50 text-orange-700' },
  cancelado: { label: 'Cancelado', dot: 'bg-rose-500', pill: 'bg-rose-50 text-rose-700' },
};

const WEEKDAYS = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];

export function MonthlyPlannerView() {
  const { shifts, sites, employees, attendance, employeeById, siteById, reassignShift, createShift } = useDemo();
  const [month, setMonth] = useState(localDate().slice(0, 7));
  const [siteId, setSiteId] = useState('s-manta-planta');
  const [viewMode, setViewMode] = useState<'calendario' | 'lista'>('calendario');
  const [calendarMode, setCalendarMode] = useState<'mes' | 'semana' | 'dia'>('mes');
  const [selectedDate, setSelectedDate] = useState(localDate());
  const [reassigning, setReassigning] = useState<Shift | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [newEmployee, setNewEmployee] = useState('');
  const [reason, setReason] = useState('');
  const [expandedHistory, setExpandedHistory] = useState<string | null>(null);
  const [assignForm, setAssignForm] = useState({ areaId: '', employeeId: '', start: '07:00', end: '15:00' });

  const site = siteById(siteId);
  const pool = employees.filter((e) => e.role === 'auxiliar' && e.siteId === siteId);
  const monthShifts = useMemo(() => shifts.filter((s) => s.siteId === siteId && s.date.startsWith(month)), [shifts, siteId, month]);
  const shiftsByDate = useMemo(() => {
    const map = new Map<string, Shift[]>();
    monthShifts.forEach((s) => { const list = map.get(s.date) ?? []; list.push(s); map.set(s.date, list); });
    return map;
  }, [monthShifts]);

  const [year, monthNumber] = month.split('-').map(Number);
  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const firstOffset = (new Date(year, monthNumber - 1, 1).getDay() + 6) % 7;
  const cells: (string | null)[] = [
    ...Array.from({ length: firstOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ];
  const monthTitle = new Intl.DateTimeFormat('es-EC', { month: 'long', year: 'numeric' }).format(new Date(year, monthNumber - 1, 1));
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(selectedDate), i));
  const dayShifts = shiftsByDate.get(selectedDate) ?? [];
  const filteredShifts = calendarMode === 'dia' ? dayShifts : calendarMode === 'semana' ? monthShifts.filter((s) => weekDays.includes(s.date)) : monthShifts;
  const reassigned = monthShifts.filter((s) => s.status === 'reasignado').length;
  const employeesSet = new Set(monthShifts.map((s) => s.employeeId)).size;
  const todayCount = shifts.filter((s) => s.siteId === siteId && s.date === localDate()).length;

  const statusOf = (shift: Shift): ShiftState => {
    if (shift.status === 'cancelado') return 'cancelado';
    if (shift.status === 'reasignado') return 'reasignado';
    const record = attendance.find((a) => a.shiftId === shift.id);
    return record?.clockIn && !record?.clockOut ? 'en_curso' : 'programado';
  };

  const changeMonth = (delta: number) => {
    const next = shiftMonth(month, delta);
    setMonth(next);
    if (!selectedDate.startsWith(next)) setSelectedDate(`${next}-01`);
  };
  const goToday = () => { const today = localDate(); setMonth(today.slice(0, 7)); setSelectedDate(today); };

  const openReassign = (shift: Shift) => { setNewEmployee(shift.employeeId); setReason(''); setReassigning(shift); };
  const saveReassign = () => {
    if (reassigning && newEmployee) reassignShift(reassigning.id, newEmployee, reason);
    setReassigning(null);
  };
  const openAssign = () => {
    setAssignForm({ areaId: site?.areas[0]?.id ?? '', employeeId: pool[0]?.id ?? '', start: '07:00', end: '15:00' });
    setAssignOpen(true);
  };
  const saveAssign = () => {
    if (!site || !assignForm.areaId || !assignForm.employeeId) return;
    createShift({ date: selectedDate, siteId: site.id, areaId: assignForm.areaId, employeeId: assignForm.employeeId, start: assignForm.start, end: assignForm.end });
    setAssignOpen(false);
  };

  const shiftCard = (s: Shift) => {
    const status = statusOf(s);
    const meta = STATUS_META[status];
    const area = site?.areas.find((a) => a.id === s.areaId);
    return (
      <div key={s.id} className={`flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 ${meta.pill}`}>
        <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dot}`} />
        <span className="w-24 shrink-0 text-xs font-semibold tabular-nums">{s.start}–{s.end}</span>
        <span className="min-w-0 flex-1 text-xs text-slate-700"><span className="font-medium">{employeeById(s.employeeId)?.name ?? s.employeeId}</span> · {area?.name ?? s.areaId}</span>
        <span className="text-[10px] font-semibold uppercase tracking-wide">{meta.label}</span>
        <button type="button" onClick={() => openReassign(s)} className="rounded-lg border border-current/20 px-2 py-1 text-[10px] font-semibold hover:bg-white/60">Reasignar</button>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Planificación mensual de turnos"
        subtitle="Asigne y reasigne auxiliares por área, con historial y motivo"
        action={<Segmented value={viewMode} onChange={setViewMode} options={[{ value: 'calendario', label: 'Calendario' }, { value: 'lista', label: 'Lista' }]} />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Turnos del mes" value={num(monthShifts.length)} icon={CalendarRange} tone="teal" hint={site?.name ?? ''} />
        <KpiCard label="Turnos de hoy" value={num(todayCount)} icon={Clock3} tone="blue" hint="Programados en la sede" />
        <KpiCard label="Reasignados" value={num(reassigned)} icon={RefreshCw} tone="amber" hint="Con motivo registrado" />
        <KpiCard label="Auxiliares rotados" value={num(employeesSet)} icon={History} tone="violet" hint="Participantes del mes" />
      </div>

      <Panel title="Cronograma" subtitle="Navegue por mes, semana o día y seleccione una fecha">
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => changeMonth(-1)} aria-label="Mes anterior" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-teal-400 hover:text-teal-700"><ChevronLeft size={15} /></button>
            <button type="button" onClick={() => changeMonth(1)} aria-label="Mes siguiente" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-teal-400 hover:text-teal-700"><ChevronRight size={15} /></button>
            <button type="button" onClick={goToday} className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:border-teal-400 hover:text-teal-700">Hoy</button>
          </div>
          <h3 className="text-center text-sm font-semibold text-slate-900 sm:flex-1">{monthTitle}</h3>
          <Select value={siteId} onChange={(v) => { setSiteId(v); setSelectedDate(localDate()); setMonth(localDate().slice(0, 7)); }} options={sites.map((s) => ({ value: s.id, label: s.name }))} />
          <Segmented value={calendarMode} onChange={setCalendarMode} options={[{ value: 'mes', label: 'Mes' }, { value: 'semana', label: 'Semana' }, { value: 'dia', label: 'Día' }]} />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            {viewMode === 'calendario' && calendarMode === 'mes' && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
                <div className="grid grid-cols-7 bg-slate-50">
                  {WEEKDAYS.map((day) => <div key={day} className="py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">{day}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-px">
                  {cells.map((date, i) => {
                    if (!date) return <div key={`empty-${i}`} className="min-h-[104px] bg-white/60" />;
                    const dayShifts = shiftsByDate.get(date) ?? [];
                    const isToday = date === localDate();
                    const isSelected = date === selectedDate;
                    return (
                      <button
                        key={date}
                        type="button"
                        onClick={() => setSelectedDate(date)}
                        className={`min-h-[104px] bg-white p-1.5 text-left align-top transition hover:bg-teal-50/60 ${isSelected ? 'ring-2 ring-inset ring-teal-400' : ''}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-semibold tabular-nums ${isToday ? 'grid h-5 min-w-5 place-items-center rounded-full bg-teal-600 px-1 text-white' : 'text-slate-600'}`}>{Number(date.slice(-2))}</span>
                          {dayShifts.length > 0 && <span className="text-[9px] font-medium text-slate-400 tabular-nums">{dayShifts.length}</span>}
                        </div>
                        <div className="mt-1.5 space-y-1">
                          {dayShifts.slice(0, 3).map((s) => {
                            const meta = STATUS_META[statusOf(s)];
                            return (
                              <div key={s.id} className={`flex items-center gap-1 rounded-md px-1.5 py-1 text-[9px] font-medium ${meta.pill}`} title={`${s.start} · ${employeeById(s.employeeId)?.name ?? s.employeeId} · ${site?.areas.find((a) => a.id === s.areaId)?.name ?? s.areaId}`}>
                                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dot}`} />
                                <span className="tabular-nums">{s.start}</span>
                                <span className="truncate">{employeeById(s.employeeId)?.name.split(' ')[0] ?? '—'} · {site?.areas.find((a) => a.id === s.areaId)?.name.split(' ')[0] ?? 'Área'}</span>
                              </div>
                            );
                          })}
                          {dayShifts.length > 3 && <p className="pl-1 text-[9px] font-semibold text-slate-400">+{num(dayShifts.length - 3)} turnos</p>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {viewMode === 'calendario' && calendarMode !== 'mes' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-teal-50 px-4 py-3">
                  <p className="text-sm font-semibold text-teal-900">{calendarMode === 'dia' ? formatDate(selectedDate, { weekday: 'long', day: 'numeric', month: 'long' }) : `${formatDate(weekDays[0], { day: 'numeric', month: 'short' })} – ${formatDate(weekDays[6], { day: 'numeric', month: 'short' })}`}</p>
                  <button type="button" onClick={() => setCalendarMode('mes')} className="text-xs font-semibold text-teal-700 hover:underline">Volver al mes</button>
                </div>
                {calendarMode === 'semana' && (
                  <div className="grid grid-cols-7 gap-1">
                    {weekDays.map((date) => (
                      <button key={date} type="button" onClick={() => setSelectedDate(date)} className={`rounded-lg border p-1.5 text-center text-[10px] transition ${date === selectedDate ? 'border-teal-400 bg-teal-50 text-teal-800' : 'border-slate-200 bg-white text-slate-500'}`}>
                        <span className="block font-semibold">{new Intl.DateTimeFormat('es-EC', { weekday: 'short' }).format(new Date(`${date}T12:00:00`))}</span>
                        <span className="block font-bold tabular-nums">{Number(date.slice(-2))}</span>
                        <span className="block text-[9px] tabular-nums">{shiftsByDate.get(date)?.length ?? 0} turnos</span>
                      </button>
                    ))}
                  </div>
                )}
                {filteredShifts.length === 0 ? <EmptyState text="No hay turnos en el período seleccionado." /> : <div className="space-y-2">{filteredShifts.map(shiftCard)}</div>}
              </div>
            )}

            {viewMode === 'lista' && (
              filteredShifts.length === 0 ? <EmptyState text="No existen turnos para los filtros seleccionados." /> : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] border-collapse">
                    <thead><tr><Th>Fecha</Th><Th>Área</Th><Th>Auxiliar asignado</Th><Th>Horario</Th><Th>Estado</Th><Th>Historial</Th><Th right>Acción</Th></tr></thead>
                    <tbody>
                      {filteredShifts.map((s) => {
                        const area = site?.areas.find((a) => a.id === s.areaId);
                        const status = statusOf(s);
                        return (
                          <tr key={s.id} className="hover:bg-slate-50/70" onClick={() => setSelectedDate(s.date)}>
                            <Td><span className="font-medium text-slate-800">{formatDate(s.date, { day: '2-digit', month: 'short' })}</span>{s.date === localDate() && <span className="ml-2 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-700">Hoy</span>}</Td>
                            <Td>{area?.name ?? s.areaId}<span className="block text-[11px] text-slate-400">{area?.floor}</span></Td>
                            <Td><div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600">{employeeById(s.employeeId)?.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span><span className="text-sm">{employeeById(s.employeeId)?.name ?? s.employeeId}</span></div></Td>
                            <Td className="whitespace-nowrap text-xs">{s.start} – {s.end}</Td>
                            <Td><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ring-slate-200 ${STATUS_META[status].pill}`}><span className={`h-1.5 w-1.5 rounded-full ${STATUS_META[status].dot}`} />{STATUS_META[status].label}</span></Td>
                            <Td>{s.history.length ? (
                              <button type="button" onClick={(e) => { e.stopPropagation(); setExpandedHistory(expandedHistory === s.id ? null : s.id); }} className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:underline"><History size={13} /> {num(s.history.length)} cambio(s)</button>
                            ) : <span className="text-xs text-slate-400">Sin cambios</span>}</Td>
                            <Td right><button type="button" onClick={(e) => { e.stopPropagation(); openReassign(s); }} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-teal-400 hover:text-teal-700">Reasignar</button></Td>
                          </tr>
                        );
                      })}
                      {filteredShifts.map((s) => expandedHistory === s.id && s.history.map((h, i) => (
                        <tr key={`${s.id}-h-${i}`} className="bg-orange-50/50">
                          <Td colSpan={7} className="whitespace-normal text-xs"><History size={12} className="mr-1 inline text-orange-500" />{formatDateTime(h.at)} · De <strong>{employeeById(h.fromEmployeeId)?.name}</strong> a <strong>{employeeById(h.toEmployeeId)?.name}</strong> · Motivo: {h.reason}</Td>
                        </tr>
                      )))}
                    </tbody>
                  </table>
                </div>
              )
            )}
          </div>

          <aside className="h-fit rounded-xl border border-slate-200 bg-white p-4 shadow-sm xl:sticky xl:top-4">
            <div className="flex items-center justify-between gap-2">
              <div><p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Agenda del día seleccionado</p><p className="mt-1 text-sm font-semibold text-slate-900">{formatDate(selectedDate, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>
              <CalendarDays size={18} className="text-teal-600" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-50 p-2"><p className="text-lg font-semibold text-slate-900 tabular-nums">{num(dayShifts.length)}</p><p className="text-[10px] text-slate-500">Turnos</p></div>
              <div className="rounded-lg bg-blue-50 p-2"><p className="text-lg font-semibold text-blue-700 tabular-nums">{num(dayShifts.filter((s) => statusOf(s) === 'en_curso').length)}</p><p className="text-[10px] text-blue-600">En curso</p></div>
              <div className="rounded-lg bg-orange-50 p-2"><p className="text-lg font-semibold text-orange-700 tabular-nums">{num(dayShifts.filter((s) => s.status === 'reasignado').length)}</p><p className="text-[10px] text-orange-600">Reasignados</p></div>
            </div>
            <button type="button" onClick={openAssign} className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-600 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"><Plus size={14} /> Asignar Turno</button>
            <div className="mt-4 space-y-2">
              {dayShifts.length === 0 && <EmptyState text="Sin turnos para este día." />}
              {dayShifts.map((s) => {
                const status = statusOf(s);
                return (
                  <div key={s.id} className={`rounded-xl border border-slate-200 p-3 ${STATUS_META[status].pill}`}>
                    <div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold tabular-nums">{s.start}–{s.end}</span><span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide"><span className={`h-1.5 w-1.5 rounded-full ${STATUS_META[status].dot}`} />{STATUS_META[status].label}</span></div>
                    <p className="mt-1.5 text-xs font-medium text-slate-800">{employeeById(s.employeeId)?.name ?? s.employeeId}</p>
                    <p className="text-[11px] text-slate-500">{site?.areas.find((a) => a.id === s.areaId)?.name ?? s.areaId}</p>
                    <div className="mt-2 flex gap-2"><button type="button" onClick={() => openReassign(s)} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-600 hover:border-teal-300">Reasignar</button>{s.history.length > 0 && <span className="inline-flex items-center gap-1 text-[10px] text-orange-600"><History size={11} /> {num(s.history.length)}</span>}</div>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </Panel>

      <Modal open={!!reassigning} onClose={() => setReassigning(null)} title="Reasignar turno" subtitle={reassigning ? `${formatDate(reassigning.date)} · ${reassigning.start}–${reassigning.end}` : ''} footer={
        <>
          <button type="button" onClick={() => setReassigning(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600">Cancelar</button>
          <button type="button" onClick={saveReassign} className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700">Guardar cambio</button>
        </>
      }>
        <div className="space-y-4">
          <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Nuevo auxiliar</span>
            <select className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" value={newEmployee} onChange={(e) => setNewEmployee(e.target.value)}>{pool.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
          </label>
          <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Motivo de la reasignación</span>
            <textarea rows={3} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ej. Cobertura por incapacidad temporal" />
          </label>
        </div>
      </Modal>

      <Modal open={assignOpen} onClose={() => setAssignOpen(false)} title="Asignar turno" subtitle={`${formatDate(selectedDate, { weekday: 'long', day: 'numeric', month: 'long' })} · ${site?.name ?? ''}`} footer={
        <>
          <button type="button" onClick={() => setAssignOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600">Cancelar</button>
          <button type="button" onClick={saveAssign} disabled={!assignForm.areaId || !assignForm.employeeId} className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white enabled:hover:bg-teal-700 disabled:opacity-40"><UserPlus size={14} /> Asignar turno</button>
        </>
      }>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Área</span>
            <select className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" value={assignForm.areaId} onChange={(e) => setAssignForm({ ...assignForm, areaId: e.target.value })}>{site?.areas.map((a) => <option key={a.id} value={a.id}>{a.name} · {a.floor}</option>)}</select>
          </label>
          <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Auxiliar</span>
            <select className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" value={assignForm.employeeId} onChange={(e) => setAssignForm({ ...assignForm, employeeId: e.target.value })}>{pool.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
          </label>
          <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Inicio</span><input type="time" className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" value={assignForm.start} onChange={(e) => setAssignForm({ ...assignForm, start: e.target.value })} /></label>
          <label className="block"><span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Fin</span><input type="time" className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" value={assignForm.end} onChange={(e) => setAssignForm({ ...assignForm, end: e.target.value })} /></label>
        </div>
      </Modal>
    </div>
  );
}
