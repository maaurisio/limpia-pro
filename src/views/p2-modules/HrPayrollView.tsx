import { useState } from 'react';
import { Building2, Calculator, RefreshCw, UsersRound } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { ConceptBadge } from '../../components/shared/StatusBadge';
import { KpiCard } from '../../components/shared/KpiCard';
import { FilterActions, FilterBar, FilterSelect, Panel, SectionTitle, StatusBadge, Td, Th } from '../../components/shared/ui';
import { money, num } from '../../lib/utils';

export function HrPayrollView() {
  const { employees, attendance, sites, employeeById } = useDemo();
  const [siteFilter, setSiteFilter] = useState('todos');
  const [roleFilter, setRoleFilter] = useState('todos');
  const [reconciled, setReconciled] = useState(false);

  const rows = employees.filter((e) => (siteFilter === 'todos' || e.siteId === siteFilter) && (roleFilter === 'todos' || e.role === roleFilter));
  const markedDays = (employeeId: string) => new Set(attendance.filter((a) => a.employeeId === employeeId && a.clockIn).map((a) => a.date)).size;
  const totalPreliminary = rows.reduce((sum, e) => sum + (e.role === 'auxiliar' ? e.dailyRate * markedDays(e.id) : e.dailyRate * 22), 0);
  const exceptions = attendance.filter((a) => a.status === 'justificada').length;

  return (
    <div className="space-y-6">
      <SectionTitle title="Recursos Humanos y nómina preliminar" subtitle="Fichas de personal y conciliación de asistencia → nómina estimada" action={<ConceptBadge />} />

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        <Calculator size={17} className="mt-0.5 shrink-0" />
        <p><strong>Módulo conceptual.</strong> Los cálculos son ilustrativos (tarifa diaria × días marcados) y no incluyen descuentos del IESS, impuestos ni cálculos legales reales. No constituye un rol de pagos válido.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Personal activo" value={num(employees.length)} icon={UsersRound} tone="teal" hint="12 auxiliares · 3 supervisores · 1 jefatura · 3 ventas" />
        <KpiCard label="Marcaciones conciliadas" value={num(attendance.filter((a) => a.clockIn).length)} icon={RefreshCw} tone="blue" hint="Incluye marcaciones desde la app móvil" />
        <KpiCard label="Excepciones justificadas" value={num(exceptions)} icon={UsersRound} tone="amber" hint="Registradas por supervisores" />
        <KpiCard label="Nómina preliminar" value={money(totalPreliminary, 0)} icon={Calculator} tone="violet" hint="Estimación del período filtrado" />
      </div>

      <Panel title="Conciliación de asistencia" subtitle="Las marcaciones de la app móvil alimentan esta vista" action={
        <button type="button" onClick={() => { setReconciled(true); window.setTimeout(() => setReconciled(false), 3500); }} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700">Conciliar asistencia</button>
      }>
        {reconciled && <div className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">✓ Conciliación simulada completada: {num(attendance.filter((a) => a.clockIn).length)} marcaciones vinculadas a turnos.</div>}
        <FilterBar>
          <FilterSelect label="Sede" icon={Building2} value={siteFilter} onChange={setSiteFilter} options={[{ value: 'todos', label: 'Todas las sedes' }, ...sites.map((s) => ({ value: s.id, label: s.name }))]} />
          <FilterSelect label="Cargo" icon={UsersRound} value={roleFilter} onChange={setRoleFilter} options={[{ value: 'todos', label: 'Todos los cargos' }, { value: 'auxiliar', label: 'Auxiliares' }, { value: 'supervisor', label: 'Supervisores' }, { value: 'jefe', label: 'Jefatura' }, { value: 'vendedor', label: 'Vendedores' }]} />
          <FilterActions active={siteFilter !== 'todos' || roleFilter !== 'todos'} count={rows.length} label="personas" onClear={() => { setSiteFilter('todos'); setRoleFilter('todos'); }} />
        </FilterBar>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse">
            <thead><tr><Th>Empleado</Th><Th>Cargo</Th><Th>Sede</Th><Th right>Días marcados</Th><Th right>Tarifa diaria</Th><Th right>Nómina preliminar</Th></tr></thead>
            <tbody>
              {rows.map((e) => {
                const days = e.role === 'auxiliar' ? markedDays(e.id) : 22;
                return (
                  <tr key={e.id} className="border-b border-slate-100">
                    <Td><span className="font-medium text-slate-800">{e.name}</span><span className="block text-[11px] text-slate-400">{e.email}</span></Td>
                    <Td><StatusBadge status={e.role === 'auxiliar' ? 'pendiente' : e.role === 'supervisor' ? 'asignado' : 'activo'} label={e.role} /></Td>
                    <Td className="text-xs">{sites.find((s) => s.id === e.siteId)?.name ?? 'Administración / Comercial'}</Td>
                    <Td right>{num(days)}</Td>
                    <Td right>{money(e.dailyRate)}</Td>
                    <Td right className="font-semibold text-slate-900">{money(e.dailyRate * days)}</Td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot><tr className="bg-slate-50"><Td className="font-semibold">Total del período (estimado)</Td><Td /><Td /><Td /><Td /><Td right className="font-semibold text-teal-700">{money(totalPreliminary)}</Td></tr></tfoot>
          </table>
        </div>
      </Panel>

      <Panel title="Fichas de personal" subtitle="Datos ficticios de contacto y asignación" action={<ConceptBadge />}>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {employees.slice(0, 9).map((e) => (
            <div key={e.id} className="rounded-xl border border-slate-200 p-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">{e.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span>
                <div><p className="text-sm font-semibold text-slate-800">{e.name}</p><p className="text-[11px] text-slate-500">{e.role} · {e.phone}</p></div>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">Supervisor de referencia: {employees.find((s) => s.role === 'supervisor' && s.siteId === e.siteId)?.name ?? 'No aplica'}</p>
              <p className="text-[11px] text-slate-400">Registro interno: {employeeById(e.id)?.id}</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
