import { useState } from 'react';
import { Building2, CalendarDays, CheckCircle2, Download, FileSpreadsheet, UsersRound } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { FilterActions, FilterBar, FilterSelect, Panel, ProgressBar, SectionTitle, StatusBadge, Td, Th } from '../../components/shared/ui';
import { attendanceLabel, dateWithOffset, formatDate, formatTime, localDate, num } from '../../lib/utils';

export function AttendanceSummary() {
  const { shifts, attendance, sites, employees, siteById, employeeById } = useDemo();
  const [siteId, setSiteId] = useState('s-hospital-quito');
  const [date, setDate] = useState(localDate());
  const [exported, setExported] = useState(false);

  const dayShifts = shifts.filter((s) => s.siteId === siteId && s.date === date);
  const records = attendance.filter((a) => a.siteId === siteId && a.date === date);
  const completed = records.filter((a) => a.status === 'completa').length;
  const inProgress = records.filter((a) => a.clockIn && !a.clockOut).length;
  const pending = records.filter((a) => !a.clockIn).length;
  const exceptions = records.filter((a) => a.status === 'incompleta' || a.status === 'justificada').length;
  const coverage = dayShifts.length ? Math.round((records.filter((a) => a.clockIn).length / dayShifts.length) * 100) : 0;
  const hoursEstimated = records.reduce((sum, a) => {
    if (!a.clockIn || !a.clockOut) return sum;
    return sum + (new Date(a.clockOut).getTime() - new Date(a.clockIn).getTime()) / 3_600_000;
  }, 0);

  return (
    <div className="space-y-6">
      <SectionTitle title="Resumen de asistencia" subtitle="Turnos programados vs. marcaciones reales · insumo para RR.HH." />

      <FilterBar>
        <FilterSelect label="Sede" icon={Building2} value={siteId} onChange={setSiteId} options={sites.map((s) => ({ value: s.id, label: s.name }))} />
        <FilterSelect label="Fecha" icon={CalendarDays} value={date} onChange={setDate} options={[{ value: localDate(), label: 'Hoy' }, { value: dateWithOffset(-1), label: 'Ayer' }, { value: dateWithOffset(-2), label: 'Hace 2 días' }]} />
        <FilterActions active={siteId !== 's-hospital-quito' || date !== localDate()} count={dayShifts.length} label="turnos" onClear={() => { setSiteId('s-hospital-quito'); setDate(localDate()); }} />
      </FilterBar>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Turnos programados" value={num(dayShifts.length)} icon={UsersRound} tone="blue" hint={formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })} />
        <KpiCard label="Marcaciones completas" value={num(completed)} icon={CheckCircle2} tone="emerald" hint={`${num(inProgress)} en curso · ${num(pending)} pendientes`} />
        <KpiCard label="Cobertura" value={`${num(coverage)}%`} icon={FileSpreadsheet} tone="teal" hint="Entradas / turnos programados" />
        <KpiCard label="Horas marcadas" value={hoursEstimated.toFixed(1)} icon={Download} tone="violet" hint="Estimación de jornada real" />
      </div>

      <Panel title="Conciliación de turnos y marcaciones" subtitle="Cada marcación se vincula a un turno del cronograma" action={
        <button
          type="button"
          onClick={() => { setExported(true); window.setTimeout(() => setExported(false), 3500); }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-teal-400 hover:text-teal-700"
        >
          <Download size={13} /> Exportar conciliación
        </button>
      }>
        {exported && <div className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">Archivo simulado generado · conciliación_{siteId}_{date}.csv (no se descarga nada real).</div>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse">
            <thead><tr><Th>Turno programado</Th><Th>Auxiliar</Th><Th>Área</Th><Th>Horario</Th><Th>Entrada real</Th><Th>Salida real</Th><Th right>Estado</Th></tr></thead>
            <tbody>
              {dayShifts.map((s) => {
                const a = records.find((r) => r.shiftId === s.id || (r.employeeId === s.employeeId && r.date === s.date));
                return (
                  <tr key={s.id} className="border-b border-slate-100 text-sm">
                    <Td className="whitespace-nowrap text-xs">{s.start}–{s.end}</Td>
                    <Td className="whitespace-nowrap">{employeeById(s.employeeId)?.name ?? s.employeeId}</Td>
                    <Td className="text-xs">{siteById(s.siteId)?.areas.find((x) => x.id === s.areaId)?.name ?? s.areaId}</Td>
                    <Td className="text-xs text-slate-500">{s.start} – {s.end}</Td>
                    <Td className="text-xs tabular-nums">{formatTime(a?.clockIn)}</Td>
                    <Td className="text-xs tabular-nums">{formatTime(a?.clockOut)}</Td>
                    <Td right><StatusBadge status={a?.status ?? 'pendiente'} label={a ? attendanceLabel(a) : 'Sin marcación'} /></Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={coverage} className="max-w-xs" />
          <span className="text-xs text-slate-500">{num(records.filter((a) => a.clockIn).length)} de {num(dayShifts.length)} turnos con marcación · {num(exceptions)} excepción(es)</span>
        </div>
      </Panel>

      <Panel title="Vista previa para nómina preliminar" subtitle="Los auxiliares y empleados administrativos se consolidan en el módulo P2">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Personal de campo</p><p className="mt-1 text-lg font-semibold tabular-nums">{num(employees.filter((e) => e.role === 'auxiliar').length)}</p></div>
          <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Supervisores</p><p className="mt-1 text-lg font-semibold tabular-nums">{num(employees.filter((e) => e.role === 'supervisor').length)}</p></div>
          <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Jefatura y comerciales</p><p className="mt-1 text-lg font-semibold tabular-nums">{num(employees.filter((e) => e.role === 'jefe' || e.role === 'vendedor').length)}</p></div>
        </div>
      </Panel>
    </div>
  );
}
