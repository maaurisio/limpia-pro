import { Fragment, useMemo, useState } from 'react';
import { CalendarRange, Clock3, History, RefreshCw, X } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { EmptyState, Panel, SectionTitle, Select, StatusBadge, Td, Th } from '../../components/shared/ui';
import { formatDate, formatDateTime, localDate, num } from '../../lib/utils';

export function MonthlyPlannerView() {
  const { shifts, sites, employees, employeeById, siteById, reassignShift } = useDemo();
  const [month, setMonth] = useState(localDate().slice(0, 7));
  const [siteId, setSiteId] = useState('s-manta-planta');
  const [week, setWeek] = useState('todas');
  const [editing, setEditing] = useState<string | null>(null);
  const [newEmployee, setNewEmployee] = useState('');
  const [reason, setReason] = useState('');
  const [expandedHistory, setExpandedHistory] = useState<string | null>(null);

  const site = siteById(siteId);
  const pool = employees.filter((e) => e.role === 'auxiliar' && e.siteId === siteId);
  const monthShifts = useMemo(() => shifts.filter((s) => s.siteId === siteId && s.date.startsWith(month)), [shifts, siteId, month]);
  const weeks = [...new Set(monthShifts.map((s) => Math.ceil(Number(s.date.slice(-2)) / 7)))];
  const visible = monthShifts.filter((s) => week === 'todas' || Math.ceil(Number(s.date.slice(-2)) / 7) === Number(week));
  const reassigned = monthShifts.filter((s) => s.status === 'reasignado').length;
  const employeesSet = new Set(monthShifts.map((s) => s.employeeId)).size;
  const todayCount = shifts.filter((s) => s.siteId === siteId && s.date === localDate()).length;

  const openEditor = (shiftId: string) => {
    const shift = shifts.find((s) => s.id === shiftId);
    setNewEmployee(shift?.employeeId ?? '');
    setReason('');
    setEditing(shiftId);
  };

  const saveReassignment = () => {
    if (editing && newEmployee) reassignShift(editing, newEmployee, reason);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Planificación mensual de turnos" subtitle="Asigne y reasigne auxiliares por área, con historial y motivo" action={<span className="rounded-lg bg-white px-3 py-2 text-xs text-slate-500 shadow-sm ring-1 ring-slate-200">Fuente: cronograma compartido</span>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Turnos del mes" value={num(monthShifts.length)} icon={CalendarRange} tone="teal" hint={site?.name ?? ''} />
        <KpiCard label="Turnos de hoy" value={num(todayCount)} icon={Clock3} tone="blue" hint="Programados en la sede" />
        <KpiCard label="Reasignados" value={num(reassigned)} icon={RefreshCw} tone="amber" hint="Con motivo registrado" />
        <KpiCard label="Auxiliares rotados" value={num(employeesSet)} icon={History} tone="violet" hint="Participantes del mes" />
      </div>

      <Panel title="Cronograma" subtitle="Seleccione mes, sede y semana" action={
        <div className="flex flex-wrap gap-2">
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-400" />
          <Select value={siteId} onChange={(v) => { setSiteId(v); setWeek('todas'); }} options={sites.map((s) => ({ value: s.id, label: s.name }))} />
          <Select value={week} onChange={setWeek} options={[{ value: 'todas', label: 'Mes completo' }, ...weeks.map((w) => ({ value: String(w), label: `Semana ${w}` }))]} />
        </div>
      }>
        {visible.length === 0 ? <EmptyState text="No existen turnos para los filtros seleccionados." /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse">
              <thead><tr>
                <Th>Fecha</Th><Th>Área</Th><Th>Auxiliar asignado</Th><Th>Horario</Th><Th>Estado</Th><Th>Historial</Th><Th right>Acción</Th>
              </tr></thead>
              <tbody>
                {visible.map((s) => {
                  const area = site?.areas.find((a) => a.id === s.areaId);
                  const editingThis = editing === s.id;
                  return (
                    <Fragment key={s.id}>
                      <tr className="hover:bg-slate-50/70">
                        <Td>
                          <span className="font-medium text-slate-800">{formatDate(s.date, { day: '2-digit', month: 'short' })}</span>
                          {s.date === localDate() && <span className="ml-2 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-700">Hoy</span>}
                        </Td>
                        <Td>{area?.name ?? s.areaId}<span className="block text-[11px] text-slate-400">{area?.floor}</span></Td>
                        <Td>
                          <div className="flex items-center gap-2">
                            <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600">{employeeById(s.employeeId)?.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span>
                            <span className="text-sm">{employeeById(s.employeeId)?.name ?? s.employeeId}</span>
                          </div>
                        </Td>
                        <Td className="whitespace-nowrap text-xs">{s.start} – {s.end}</Td>
                        <Td><StatusBadge status={s.status} /></Td>
                        <Td>
                          {s.history.length ? (
                            <button type="button" onClick={() => setExpandedHistory(expandedHistory === s.id ? null : s.id)} className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:underline">
                              <History size={13} /> {num(s.history.length)} cambio(s)
                            </button>
                          ) : <span className="text-xs text-slate-400">Sin cambios</span>}
                        </Td>
                        <Td right><button type="button" onClick={() => openEditor(s.id)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-teal-400 hover:text-teal-700">Reasignar</button></Td>
                      </tr>
                      {expandedHistory === s.id && s.history.map((h, i) => (
                        <tr key={`${s.id}-h-${i}`} className="bg-orange-50/50">
                          <Td colSpan={7} className="whitespace-normal text-xs">
                            <History size={12} className="mr-1 inline text-orange-500" />
                            {formatDateTime(h.at)} · De <strong>{employeeById(h.fromEmployeeId)?.name}</strong> a <strong>{employeeById(h.toEmployeeId)?.name}</strong> · Motivo: {h.reason}
                          </Td>
                        </tr>
                      ))}
                      {editingThis && (
                        <tr className="bg-teal-50/60">
                          <Td colSpan={7}>
                            <div className="flex flex-wrap items-end gap-3">
                              <label className="text-xs font-medium text-slate-600">Nuevo auxiliar
                                <Select className="ml-2 mt-1" value={newEmployee} onChange={setNewEmployee} options={pool.map((e) => ({ value: e.id, label: e.name }))} />
                              </label>
                              <label className="min-w-[240px] flex-1 text-xs font-medium text-slate-600">Motivo de la reasignación
                                <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ej. Cobertura por incapacidad" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-400" />
                              </label>
                              <button type="button" onClick={saveReassignment} className="rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700">Guardar cambio</button>
                              <button type="button" onClick={() => setEditing(null)} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500"><X size={15} /></button>
                            </div>
                          </Td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
