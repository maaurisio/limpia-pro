import { useState } from 'react';
import { Building2, CheckCircle2, ClipboardCheck, MessageSquareWarning, ShieldCheck, UsersRound, XCircle } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { EmptyState, FilterBar, FilterSelect, Panel, PhotoThumb, ProgressBar, SectionTitle, StatusBadge } from '../../components/shared/ui';
import { attendanceLabel, formatTime, localDate, num } from '../../lib/utils';

export function SupervisorDashboard() {
  const { sites, shifts, attendance, checklistTasks, tickets, employeeById, justifyAttendance, approveTask, observeTask, siteById } = useDemo();
  const shiftLabel = (shiftId: string) => {
    const shift = shifts.find((s) => s.id === shiftId);
    return sites.find((s) => s.id === shift?.siteId)?.areas.find((a) => a.id === shift?.areaId)?.name ?? 'Área general';
  };
  const [siteId, setSiteId] = useState('s-hospital-quito');
  const [justifications, setJustifications] = useState<Record<string, string>>({});
  const [observing, setObserving] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const todayAtt = attendance.filter((a) => a.date === localDate() && a.siteId === siteId);
  const present = todayAtt.filter((a) => a.clockIn);
  const exceptions = todayAtt.filter((a) => a.status === 'incompleta' || a.status === 'justificada');
  const tasks = checklistTasks.filter((t) => t.siteId === siteId);
  const pendingReview = tasks.filter((t) => ['realizada', 'corregida', 'observada'].includes(t.status));
  const siteTickets = tickets.filter((t) => t.siteId === siteId && ['abierto', 'asignado'].includes(t.status));

  const handleApprove = (id: string) => { approveTask(id); setObserving(null); };
  const handleObserve = (id: string) => { observeTask(id, note); setObserving(null); setNote(''); };

  return (
    <div className="space-y-6">
      <SectionTitle title="Panel del Supervisor" subtitle="Equipo en turno, excepciones y revisión de checklists" />

      <FilterBar>
        <FilterSelect label="Sede" icon={Building2} value={siteId} onChange={setSiteId} options={sites.map((s) => ({ value: s.id, label: s.name }))} />
      </FilterBar>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Equipo en turno" value={`${num(present.length)}/${num(todayAtt.length)}`} icon={UsersRound} tone="teal" hint={siteById(siteId)?.name ?? ''} />
        <KpiCard label="Excepciones" value={num(exceptions.filter((e) => e.status === 'incompleta').length)} icon={MessageSquareWarning} tone="amber" hint="Marcaciones incompletas" />
        <KpiCard label="Checklists por revisar" value={num(pendingReview.length)} icon={ClipboardCheck} tone="violet" hint="Realizadas, corregidas u observadas" />
        <KpiCard label="Novedades en sede" value={num(siteTickets.length)} icon={ShieldCheck} tone="blue" hint="Abiertas o asignadas" />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Equipo presente" subtitle="Marcaciones de hoy en la sede" className="xl:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse">
              <thead><tr>
                <th className="border-b border-slate-200 px-3 py-2 text-left text-[11px] font-semibold uppercase text-slate-500">Auxiliar</th>
                <th className="border-b border-slate-200 px-3 py-2 text-left text-[11px] font-semibold uppercase text-slate-500">Área</th>
                <th className="border-b border-slate-200 px-3 py-2 text-left text-[11px] font-semibold uppercase text-slate-500">Entrada</th>
                <th className="border-b border-slate-200 px-3 py-2 text-left text-[11px] font-semibold uppercase text-slate-500">Salida</th>
                <th className="border-b border-slate-200 px-3 py-2 text-right text-[11px] font-semibold uppercase text-slate-500">Estado</th>
              </tr></thead>
              <tbody>
                {todayAtt.map((a) => {
                  const shift = shiftLabel(a.shiftId);
                  return (
                    <tr key={a.id} className="border-b border-slate-100 text-sm">
                      <td className="px-3 py-2.5 font-medium text-slate-800">{employeeById(a.employeeId)?.name}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-500">{shift}</td>
                      <td className="px-3 py-2.5 text-xs tabular-nums">{formatTime(a.clockIn)}</td>
                      <td className="px-3 py-2.5 text-xs tabular-nums">{formatTime(a.clockOut)}</td>
                      <td className="px-3 py-2.5 text-right"><StatusBadge status={a.status === 'pendiente' && a.clockIn ? 'en_curso' : a.status} label={attendanceLabel(a)} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Excepciones de marcación" subtitle="Justifique la marcación incompleta">
          {exceptions.length === 0 ? <EmptyState text="No hay excepciones en esta sede." /> : (
            <div className="space-y-4">
              {exceptions.map((a) => (
                <div key={a.id} className={`rounded-xl border p-3 ${a.status === 'justificada' ? 'border-sky-200 bg-sky-50' : 'border-amber-200 bg-amber-50'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800">{employeeById(a.employeeId)?.name}</p>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{a.exceptionNote}</p>
                  {a.justification ? <p className="mt-2 text-xs font-medium text-sky-800">Justificación: {a.justification}</p> : (
                    <div className="mt-3">
                      <textarea
                        value={justifications[a.id] ?? ''}
                        onChange={(e) => setJustifications((j) => ({ ...j, [a.id]: e.target.value }))}
                        placeholder="Motivo de la excepción"
                        rows={2}
                        className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs outline-none focus:border-teal-400"
                      />
                      <button type="button" onClick={() => justifyAttendance(a.id, justifications[a.id] ?? '')} className="mt-2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700">Guardar justificación</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Bandeja de revisión de checklists" subtitle="Aprobar u observar tareas con evidencia" action={<StatusBadge status="p1" />}>
        <div className="grid gap-3 lg:grid-cols-2">
          {tasks.length === 0 && <EmptyState text="No hay tareas en esta sede." />}
          {tasks.map((t) => (
            <div key={t.id} className={`rounded-xl border p-4 ${t.status === 'observada' ? 'border-amber-300 bg-amber-50/60' : 'border-slate-200'}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{t.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{employeeById(t.employeeId)?.name} · {siteById(t.siteId)?.areas.find((a) => a.id === t.areaId)?.name ?? t.areaId}</p>
                </div>
                <StatusBadge status={t.status} />
              </div>
              {t.comment && <p className="mt-2 text-xs text-slate-600">“{t.comment}”</p>}
              {t.supervisorNote && <p className="mt-2 rounded-lg bg-amber-100 px-3 py-2 text-xs font-medium text-amber-800">Observación: {t.supervisorNote}</p>}
              <div className="mt-3 flex items-center gap-3">
                <PhotoThumb src={t.photo} />
                <div className="text-[11px] text-slate-400">{t.updatedAt ? `Actualizado ${formatTime(t.updatedAt)}` : 'Sin actualización'}</div>
              </div>
              {t.status !== 'aprobada' && t.status !== 'pendiente' && (
                <div className="mt-4 border-t border-slate-200 pt-3">
                  {observing === t.id ? (
                    <div className="space-y-2">
                      <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Escriba la nota de corrección para el auxiliar" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-teal-400" />
                      <div className="flex gap-2">
                        <button type="button" onClick={() => handleObserve(t.id)} className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white"><XCircle size={13} /> Enviar observación</button>
                        <button type="button" onClick={() => setObserving(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600">Cancelar</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => handleApprove(t.id)} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"><CheckCircle2 size={13} /> Aprobar</button>
                      <button type="button" onClick={() => { setObserving(t.id); setNote(''); }} className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50"><MessageSquareWarning size={13} /> Observar</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500"><ProgressBar value={Math.round((tasks.filter((t) => t.status === 'aprobada').length / Math.max(1, tasks.length)) * 100)} className="max-w-xs" /> {num(tasks.filter((t) => t.status === 'aprobada').length)} de {num(tasks.length)} tareas aprobadas</div>
      </Panel>
    </div>
  );
}
