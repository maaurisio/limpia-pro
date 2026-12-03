import { useMemo, useState } from 'react';
import { Building2, FileText, LayoutGrid, MapPin, Plus, Sparkles, TrendingUp, UserRound, UsersRound } from 'lucide-react';
import { useDemo, type NewLeadInput } from '../../context/DemoContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { EmptyState, FilterActions, FilterBar, FilterSearch, FilterSelect, Modal, SectionTitle, StatusBadge, Td, Th } from '../../components/shared/ui';
import { formatDate, money, num } from '../../lib/utils';
import type { City, Lead, LeadOrigin, LeadStage } from '../../types';

const STAGES: LeadStage[] = ['prospecto', 'contactado', 'proforma', 'negociacion', 'ganado'];
const STAGE_LABELS: Record<LeadStage, string> = { prospecto: 'Prospecto', contactado: 'Contactado', proforma: 'Proforma Enviada', negociacion: 'Negociación', ganado: 'Ganado' };
const ORIGINS: LeadOrigin[] = ['Referido', 'Web', 'WhatsApp', 'Llamada'];
const ORIGIN_STYLE: Record<LeadOrigin, string> = {
  Referido: 'bg-teal-50 text-teal-700', Web: 'bg-blue-50 text-blue-700', WhatsApp: 'bg-emerald-50 text-emerald-700', Llamada: 'bg-amber-50 text-amber-700',
};

export function CrmDirectoryView() {
  const { leads, employees, employeeById, createLead, setFocusedLeadId, setView } = useDemo();
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('todos');
  const [owner, setOwner] = useState('todos');
  const [city, setCity] = useState('todas');
  const [modal, setModal] = useState<'new' | 'ficha' | null>(null);
  const [ficha, setFicha] = useState<Lead | null>(null);
  const [form, setForm] = useState<{ company: string; contact: string; city: City; origin: LeadOrigin; monthlyValue: number; nextAction: string; phone: string; ownerId: string }>({
    company: '', contact: '', city: 'Guayaquil', origin: 'Referido', monthlyValue: 0, nextAction: '', phone: '', ownerId: 'ven-carlos',
  });

  const sellers = employees.filter((e) => e.role === 'vendedor');
  const cities = [...new Set(leads.map((l) => l.city))];
  const filtered = useMemo(() => leads.filter((l) =>
    (stage === 'todos' || l.stage === stage)
    && (owner === 'todos' || l.ownerId === owner)
    && (city === 'todas' || l.city === city)
    && (l.company.toLowerCase().includes(search.toLowerCase()) || l.contact.toLowerCase().includes(search.toLowerCase()))),
  [leads, stage, owner, city, search]);

  const filtersActive = search !== '' || stage !== 'todos' || owner !== 'todos' || city !== 'todas';
  const clearFilters = () => { setSearch(''); setStage('todos'); setOwner('todos'); setCity('todas'); };
  const activePipeline = filtered.filter((l) => l.stage !== 'ganado').reduce((sum, l) => sum + (l.monthlyValue ?? l.estimatedValue / 12), 0);

  const saveLead = () => {
    if (!form.company.trim() || !form.contact.trim() || form.monthlyValue <= 0) return;
    const input: NewLeadInput = form;
    createLead(input);
    setModal(null);
    setForm({ company: '', contact: '', city: 'Guayaquil', origin: 'Referido', monthlyValue: 0, nextAction: '', phone: '', ownerId: 'ven-carlos' });
  };
  const openProforma = (id: string) => { setFocusedLeadId(id); setView('proformas'); };
  const openAutomation = (id: string) => { setFocusedLeadId(id); setView('automation'); };
  const inputClass = 'h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100';
  const labelClass = 'mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500';

  return (
    <div className="space-y-6">
      <SectionTitle title="Directorio de Clientes y Leads" subtitle="Prospectos corporativos con origen, vendedor, valor estimado y próxima acción" action={
        <button type="button" onClick={() => setModal('new')} className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700"><Plus size={14} /> Nuevo Prospecto</button>
      } />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Leads en directorio" value={num(filtered.length)} icon={UsersRound} tone="blue" />
        <KpiCard label="Pipeline mensual" value={money(activePipeline, 0)} icon={TrendingUp} tone="teal" hint="Oportunidades activas" />
        <KpiCard label="Proformas enviadas" value={num(filtered.filter((l) => l.stage === 'proforma' || l.sequenceStep > 0).length)} icon={FileText} tone="violet" />
        <KpiCard label="Ventas ganadas" value={num(filtered.filter((l) => l.stage === 'ganado').length)} icon={Building2} tone="emerald" />
      </div>

      <FilterBar>
        <FilterSearch value={search} onChange={setSearch} placeholder="Buscar empresa o contacto" />
        <FilterSelect label="Etapa" icon={LayoutGrid} value={stage} onChange={setStage} options={[{ value: 'todos', label: 'Todas las etapas' }, ...STAGES.map((s) => ({ value: s, label: STAGE_LABELS[s] }))]} />
        <FilterSelect label="Vendedor" icon={UserRound} value={owner} onChange={setOwner} options={[{ value: 'todos', label: 'Todos' }, ...sellers.map((e) => ({ value: e.id, label: e.name }))]} />
        <FilterSelect label="Ciudad" icon={MapPin} value={city} onChange={setCity} options={[{ value: 'todas', label: 'Todas' }, ...cities.map((c) => ({ value: c, label: c }))]} />
        <FilterActions active={filtersActive} count={filtered.length} label="leads" onClear={clearFilters} />
      </FilterBar>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] border-collapse">
            <thead><tr>
              <Th>Empresa</Th><Th>Contacto</Th><Th>Ciudad</Th><Th>Origen</Th><Th>Vendedor</Th><Th right>Valor mensual</Th><Th>Etapa</Th><Th>Próxima acción</Th><Th right>Acciones rápidas</Th>
            </tr></thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/70">
                  <Td><span className="font-semibold text-slate-800">{l.company}</span><span className="block text-[10px] text-slate-400">Desde {formatDate(l.createdAt, { day: '2-digit', month: 'short' })}</span></Td>
                  <Td><span className="text-xs">{l.contact}</span><span className="block text-[10px] text-slate-400">{l.phone ?? '—'}</span></Td>
                  <Td className="text-xs">{l.city}</Td>
                  <Td><span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${ORIGIN_STYLE[l.origin ?? 'Referido']}`}>{l.origin ?? 'Referido'}</span></Td>
                  <Td className="text-xs">{employeeById(l.ownerId)?.name ?? l.ownerId}</Td>
                  <Td right><span className="font-semibold text-slate-900">{money(l.monthlyValue ?? l.estimatedValue / 12, 0)}</span></Td>
                  <Td><StatusBadge status={l.stage} label={STAGE_LABELS[l.stage]} /></Td>
                  <Td className="text-xs"><span className="text-slate-600">{l.nextAction ?? '—'}</span></Td>
                  <Td right>
                    <div className="flex justify-end gap-1.5">
                      <button type="button" onClick={() => { setFicha(l); setModal('ficha'); }} className="rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600 hover:border-teal-300 hover:text-teal-700">Ver Ficha</button>
                      <button type="button" onClick={() => openProforma(l.id)} className="rounded-lg border border-violet-200 bg-violet-50 px-2 py-1 text-[10px] font-semibold text-violet-700 hover:bg-violet-100">Crear Proforma</button>
                      <button type="button" onClick={() => openAutomation(l.id)} className="rounded-lg border border-teal-200 bg-teal-50 px-2 py-1 text-[10px] font-semibold text-teal-700 hover:bg-teal-100">Automatizar</button>
                    </div>
                  </Td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><Td colSpan={9}><EmptyState text="No se encontraron leads con los filtros seleccionados." /></Td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal === 'new'} onClose={() => setModal(null)} title="Nuevo prospecto" subtitle="Se agrega al directorio y al embudo comercial" footer={
        <>
          <button type="button" onClick={() => setModal(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600">Cancelar</button>
          <button type="button" onClick={saveLead} disabled={!form.company.trim() || !form.contact.trim() || form.monthlyValue <= 0} className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white enabled:hover:bg-teal-700 disabled:opacity-40">Guardar prospecto</button>
        </>
      }>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2"><span className={labelClass}>Empresa</span><input className={inputClass} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Razón social del prospecto" /></label>
          <label><span className={labelClass}>Contacto</span><input className={inputClass} value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="Nombre del responsable" /></label>
          <label><span className={labelClass}>Teléfono</span><input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="09XXXXXXXX" /></label>
          <label><span className={labelClass}>Ciudad</span><select className={inputClass} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value as City })}>{cities.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label><span className={labelClass}>Origen</span><select className={inputClass} value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value as LeadOrigin })}>{ORIGINS.map((o) => <option key={o}>{o}</option>)}</select></label>
          <label><span className={labelClass}>Valor mensual estimado (USD)</span><input type="number" min={0} className={inputClass} value={form.monthlyValue || ''} onChange={(e) => setForm({ ...form, monthlyValue: Number(e.target.value) })} /></label>
          <label><span className={labelClass}>Vendedor asignado</span><select className={inputClass} value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })}>{sellers.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
          <label className="sm:col-span-2"><span className={labelClass}>Próxima acción</span><input className={inputClass} value={form.nextAction} onChange={(e) => setForm({ ...form, nextAction: e.target.value })} placeholder="Ej. Enviar proforma, agendar visita..." /></label>
        </div>
      </Modal>

      <Modal open={modal === 'ficha'} onClose={() => setModal(null)} title={ficha?.company ?? 'Ficha del prospecto'} subtitle={ficha ? `Lead desde ${formatDate(ficha.createdAt)}` : ''} wide footer={
        <>
          <button type="button" onClick={() => setModal(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600">Cerrar</button>
          {ficha && <button type="button" onClick={() => { openProforma(ficha.id); setModal(null); }} className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white"><FileText size={13} /> Crear proforma</button>}
        </>
      }>
        {ficha && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Etapa</p><div className="mt-1"><StatusBadge status={ficha.stage} label={STAGE_LABELS[ficha.stage]} /></div></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Valor mensual</p><p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">{money(ficha.monthlyValue ?? ficha.estimatedValue / 12, 0)}</p></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Origen</p><p className="mt-1 text-sm font-semibold text-slate-800">{ficha.origin ?? 'Referido'}</p></div>
            </div>
            <div className="space-y-2 rounded-xl border border-slate-200 p-4 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Contacto</span><span className="font-medium">{ficha.contact} {ficha.phone ? `· ${ficha.phone}` : ''}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Ciudad</span><span className="font-medium">{ficha.city}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Vendedor</span><span className="font-medium">{employeeById(ficha.ownerId)?.name}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Próxima acción</span><span className="font-medium text-right text-xs">{ficha.nextAction ?? '—'}</span></div>
            </div>
            <p className="text-xs text-slate-600">{ficha.note}</p>
            {ficha.sequenceLog.length > 0 && <div className="rounded-xl bg-teal-50 p-3"><p className="flex items-center gap-1.5 text-xs font-semibold text-teal-800"><Sparkles size={13} /> Secuencia comercial</p>{ficha.sequenceLog.map((entry, i) => <p key={i} className="mt-1 text-[11px] text-teal-700">• {entry.text} · {formatDate(entry.at, { day: '2-digit', month: 'short' })}</p>)}</div>}
            {ficha.contractId && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">Contrato generado: {ficha.contractId}</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}
