import { useState } from 'react';
import { Camera, CheckCircle2, ClipboardCheck, Clock3, Home, ImagePlus, MapPin, MessageSquareWarning, Send, UserRound, X } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { DEFAULT_MOBILE_EMPLOYEE } from '../../data/mockData';
import { attendanceLabel, formatDate, formatTime, localDate, photoPlaceholder } from '../../lib/utils';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { PhotoThumb } from '../../components/shared/ui';

type Tab = 'inicio' | 'checklist' | 'novedades' | 'perfil';

export function AuxiliarMobileApp() {
  const { employees, shifts, attendance, checklistTasks, tickets, siteById, employeeById, clockIn, clockOut, completeTask } = useDemo();
  const [tab, setTab] = useState<Tab>('inicio');
  const [comments, setComments] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const employee = employeeById(DEFAULT_MOBILE_EMPLOYEE)!;
  const site = siteById(employee.siteId);
  const shift = shifts.find((s) => s.employeeId === employee.id && s.date === localDate());
  const att = attendance.find((a) => a.employeeId === employee.id && a.date === localDate());
  const tasks = checklistTasks.filter((t) => t.employeeId === employee.id && t.date === localDate());
  const siteTickets = tickets.filter((t) => t.siteId === employee.siteId);

  const notify = (id: string) => { setSaved(id); window.setTimeout(() => setSaved(null), 3000); };

  const submitTask = (taskId: string) => {
    completeTask(taskId, comments[taskId] ?? '', photos[taskId] ?? false);
    setEditing(null);
    notify(taskId);
  };

  const NavButton = ({ id, icon: Icon, label }: { id: Tab; icon: typeof Home; label: string }) => (
    <button type="button" onClick={() => setTab(id)} className={`flex flex-1 flex-col items-center gap-1 border-t-2 py-2 text-[10px] font-semibold transition ${tab === id ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
      <Icon size={19} strokeWidth={tab === id ? 2.4 : 1.8} /> {label}
    </button>
  );

  return (
    <div className="flex h-full flex-col overflow-hidden bg-slate-50">
      <header className="shrink-0 bg-gradient-to-br from-teal-700 to-teal-500 px-5 pb-5 pt-4 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] text-teal-100">{formatDate(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <h1 className="mt-1 text-xl font-semibold">Hola, {employee.name.split(' ')[0]} 👋</h1>
            <p className="mt-0.5 text-xs text-teal-100">Auxiliar de Limpieza · Turno {shift?.start ?? '07:00'}–{shift?.end ?? '15:00'}</p>
          </div>
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/20 text-sm font-bold">{employee.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span>
        </div>
      </header>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 pb-8">
        {saved && <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">✓ Cambio guardado y compartido con el supervisor.</div>}

        {tab === 'inicio' && (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Mi turno de hoy</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{site?.name}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500"><MapPin size={12} /> {site?.address}</p>
                  <p className="mt-1 text-xs text-slate-500">{site?.areas.find((a) => a.id === shift?.areaId)?.name ?? 'Área general'} · {shift?.start}–{shift?.end}</p>
                </div>
                <StatusBadge status={att?.status === 'completa' ? 'completa' : att?.clockIn ? 'en_curso' : 'pendiente'} label={att ? attendanceLabel(att) : 'Sin marcación'} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-center">
                <div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Entrada</p><p className="mt-0.5 text-sm font-semibold tabular-nums">{formatTime(att?.clockIn)}</p></div>
                <div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Salida</p><p className="mt-0.5 text-sm font-semibold tabular-nums">{formatTime(att?.clockOut)}</p></div>
              </div>
              <div className="mt-4 flex gap-2">
                <button type="button" disabled={!!att?.clockIn} onClick={() => clockIn(employee.id)} className="flex-1 rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white shadow-sm transition enabled:hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400">
                  <Clock3 size={15} className="mr-1.5 inline" /> Marcar Entrada
                </button>
                <button type="button" disabled={!att?.clockIn || !!att?.clockOut} onClick={() => clockOut(employee.id)} className="flex-1 rounded-xl border border-slate-300 bg-white py-3 text-sm font-semibold text-slate-700 transition enabled:hover:border-teal-400 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400">
                  Marcar Salida
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900">Mi checklist de hoy</p>
                <button type="button" onClick={() => setTab('checklist')} className="text-xs font-medium text-teal-700">Ver todo →</button>
              </div>
              <div className="mt-3 space-y-2">
                {tasks.map((t) => (
                  <button key={t.id} type="button" onClick={() => { setTab('checklist'); setEditing(t.id); }} className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-100 px-3 py-2.5 text-left">
                    <span className="flex min-w-0 items-center gap-2"><ClipboardCheck size={15} className="shrink-0 text-slate-400" /><span className="truncate text-xs font-medium text-slate-700">{t.title}</span></span>
                    <StatusBadge status={t.status} />
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-teal-900 p-4 text-teal-50">
              <p className="text-xs font-semibold">📍 Marcación sin GPS obligatorio</p>
              <p className="mt-1 text-[11px] leading-relaxed text-teal-200">La asistencia se registra con un toque. La ubicación es referencial y se muestra solo en la demostración.</p>
            </div>
          </>
        )}

        {tab === 'checklist' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-900">Checklist diario</p><StatusBadge status="p1" /></div>
            {tasks.map((t) => (
              <div key={t.id} className={`rounded-2xl border bg-white p-4 shadow-sm ${t.status === 'observada' ? 'border-amber-300' : 'border-slate-200'}`}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800">{t.title}</p>
                  <StatusBadge status={t.status} />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">{site?.areas.find((a) => a.id === t.areaId)?.name ?? t.areaId}</p>
                {t.comment && <p className="mt-2 text-xs text-slate-600">“{t.comment}”</p>}
                {t.photo && <div className="mt-2"><PhotoThumb src={t.photo === 'demo-photo' ? photoPlaceholder('check') : t.photo} /></div>}
                {t.supervisorNote && (
                  <div className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                    <p className="flex items-center gap-1.5 font-semibold"><MessageSquareWarning size={13} /> Observación del supervisor</p>
                    <p className="mt-1">{t.supervisorNote}</p>
                  </div>
                )}

                {editing === t.id ? (
                  <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                    <textarea value={comments[t.id] ?? ''} onChange={(e) => setComments((c) => ({ ...c, [t.id]: e.target.value }))} rows={2} placeholder="Comentario de la tarea" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-teal-400" />
                    <button type="button" onClick={() => setPhotos((p) => ({ ...p, [t.id]: !p[t.id] }))} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${photos[t.id] ? 'border-teal-300 bg-teal-50 text-teal-700' : 'border-slate-200 text-slate-600'}`}>
                      {photos[t.id] ? <CheckCircle2 size={13} /> : <ImagePlus size={13} />} {photos[t.id] ? 'Foto ilustrativa adjunta' : 'Adjuntar foto ilustrativa'}
                    </button>
                    {photos[t.id] && <div className="w-36"><PhotoThumb src={photoPlaceholder('after')} /></div>}
                    <div className="flex gap-2">
                      <button type="button" onClick={() => submitTask(t.id)} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-600 py-2.5 text-xs font-semibold text-white"><Send size={13} /> Enviar al supervisor</button>
                      <button type="button" onClick={() => setEditing(null)} className="grid w-10 place-items-center rounded-xl border border-slate-200 text-slate-500"><X size={14} /></button>
                    </div>
                  </div>
                ) : (
                  t.status === 'corregida' ? (
                    <p className="mt-3 rounded-xl bg-teal-50 px-3 py-2 text-xs font-medium text-teal-700">Corrección enviada · esperando aprobación del supervisor</p>
                  ) : t.status !== 'aprobada' ? (
                    <button type="button" onClick={() => setEditing(t.id)} className="mt-3 w-full rounded-xl border border-teal-200 py-2.5 text-xs font-semibold text-teal-700 hover:bg-teal-50">
                      {t.status === 'observada' ? 'Corregir y reenviar' : 'Marcar como realizada'}
                    </button>
                  ) : null
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'novedades' && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-900">Novedades de mi sede</p>
            {siteTickets.map((t) => (
              <div key={t.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-teal-700">{t.code}</p><StatusBadge status={t.status} /></div>
                <p className="mt-2 text-sm text-slate-800">{t.description}</p>
                <p className="mt-1 text-[11px] text-slate-500">{site?.areas.find((a) => a.id === t.areaId)?.name} · {formatTime(t.createdAt)}</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'perfil' && (
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-900">Mi perfil</p>
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-teal-600 font-bold text-white">{employee.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span><div><p className="text-sm font-semibold">{employee.name}</p><p className="text-xs text-slate-500">{employee.email}</p></div></div>
            <div className="space-y-2 text-xs text-slate-600">
              <p>Celular: {employee.phone}</p>
              <p>Sede asignada: {site?.name}</p>
              <p>Supervisor: {employees.find((e) => e.siteId === employee.siteId && e.role === 'supervisor')?.name}</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-[11px] text-amber-800"><Camera size={13} className="mr-1 inline" /> Las fotos y marcaciones son simuladas para la demostración.</div>
          </div>
        )}
      </div>

      <nav className="flex shrink-0 border-t border-slate-200 bg-white px-2 pb-1 pt-1">
        <NavButton id="inicio" icon={Home} label="Inicio" />
        <NavButton id="checklist" icon={ClipboardCheck} label="Checklist" />
        <NavButton id="novedades" icon={MessageSquareWarning} label="Novedades" />
        <NavButton id="perfil" icon={UserRound} label="Perfil" />
      </nav>
    </div>
  );
}
