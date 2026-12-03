import { useState } from 'react';
import { ArrowRight, Building2, FileText, Filter, Sparkles, TrendingUp, UserRound } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { Panel, SectionTitle, Select, StatusBadge } from '../../components/shared/ui';
import { formatDate, money, num } from '../../lib/utils';
import type { LeadStage } from '../../types';
import { AutomationTimeline } from './AutomationTimeline';

const STAGES: LeadStage[] = ['prospecto', 'contactado', 'proforma', 'negociacion', 'ganado'];
const STAGE_LABELS: Record<LeadStage, string> = {
  prospecto: 'Prospecto', contactado: 'Contactado', proforma: 'Proforma Enviada', negociacion: 'Negociación', ganado: 'Ganado',
};

export function CrmPipelineView() {
  const { leads, employees, employeeById, advanceLead, setFocusedLeadId, setView } = useDemo();
  const [owner, setOwner] = useState('todos');
  const [selected, setSelected] = useState(leads.find((l) => l.stage === 'proforma')?.id ?? leads[0]?.id ?? '');
  const filtered = leads.filter((l) => owner === 'todos' || l.ownerId === owner);
  const lead = leads.find((l) => l.id === selected) ?? filtered[0];
  const sellers = employees.filter((e) => e.role === 'vendedor');
  const activeValue = filtered.filter((l) => l.stage !== 'ganado').reduce((s, l) => s + l.estimatedValue, 0);

  const openLead = (id: string) => { setSelected(id); setFocusedLeadId(id); };
  const openProforma = (id: string) => { setFocusedLeadId(id); setView('proformas'); };
  const openAutomation = (id: string) => { setFocusedLeadId(id); setView('automation'); };

  return (
    <div className="space-y-6">
      <SectionTitle title="Embudo de ventas" subtitle="Arrastre conceptualmente sus prospectos: avance etapas, arme proformas y automatice" action={
        <div className="flex items-center gap-2"><Filter size={14} className="text-slate-400" /><Select value={owner} onChange={setOwner} options={[{ value: 'todos', label: 'Todos los vendedores' }, ...sellers.map((e) => ({ value: e.id, label: e.name }))]} /></div>
      } />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Oportunidades activas" value={num(filtered.filter((l) => l.stage !== 'ganado').length)} icon={Building2} tone="blue" />
        <KpiCard label="Valor en embudo" value={money(activeValue, 0)} icon={TrendingUp} tone="teal" />
        <KpiCard label="Proformas enviadas" value={num(filtered.filter((l) => l.stage === 'proforma' || l.sequenceStep > 0).length)} icon={FileText} tone="violet" />
        <KpiCard label="Ventas cerradas" value={num(filtered.filter((l) => l.stage === 'ganado').length)} icon={UserRound} tone="emerald" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Panel title="Pipeline por etapa" subtitle="Seleccione un prospecto para ver su ficha, proforma y automatización">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
            {STAGES.map((stage) => {
              const items = filtered.filter((l) => l.stage === stage);
              return (
                <div key={stage} className="rounded-xl bg-slate-50 p-3">
                  <div className="mb-3 flex items-center justify-between gap-2"><StatusBadge status={stage} label={STAGE_LABELS[stage]} /><span className="text-xs font-semibold text-slate-500 tabular-nums">{num(items.length)}</span></div>
                  <div className="space-y-2">
                    {items.map((l) => (
                      <div key={l.id} className={`rounded-xl border bg-white p-3 transition ${lead?.id === l.id ? 'border-teal-400 ring-2 ring-teal-100' : 'border-slate-200 hover:border-teal-300'}`}>
                        <button type="button" onClick={() => openLead(l.id)} className="w-full text-left">
                          <p className="text-xs font-semibold text-slate-800">{l.company}</p>
                          <p className="mt-1 text-[11px] text-slate-500">{l.city} · {employeeById(l.ownerId)?.name?.split(' ')[0]}</p>
                          <p className="mt-2 text-sm font-semibold text-slate-900 tabular-nums">{money(l.monthlyValue ?? l.estimatedValue / 12, 0)}<span className="text-[10px] font-normal text-slate-400"> /mes</span></p>
                        </button>
                        <div className="mt-2 flex gap-1.5">
                          <button type="button" onClick={() => openProforma(l.id)} className="rounded-md bg-violet-50 px-2 py-1 text-[10px] font-semibold text-violet-700 hover:bg-violet-100">Proforma</button>
                          {stage !== 'ganado' && <button type="button" onClick={() => advanceLead(l.id)} className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-1 text-[10px] font-semibold text-teal-700 hover:bg-teal-100">Avanzar <ArrowRight size={10} /></button>}
                        </div>
                      </div>
                    ))}
                    {items.length === 0 && <p className="rounded-lg border border-dashed border-slate-200 py-4 text-center text-[11px] text-slate-400">Sin prospectos</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        <div className="space-y-5">
          {lead && (
            <Panel title={lead.company} subtitle={`Prospecto desde ${formatDate(lead.createdAt)}`} action={<StatusBadge status={lead.stage} label={STAGE_LABELS[lead.stage]} />}>
              <div className="space-y-3">
                <div className="rounded-xl bg-slate-50 p-3 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Contacto</span><span className="font-medium">{lead.contact}</span></div>
                  <div className="mt-1 flex justify-between"><span className="text-slate-500">Vendedor</span><span className="font-medium">{employeeById(lead.ownerId)?.name}</span></div>
                  <div className="mt-1 flex justify-between"><span className="text-slate-500">Valor mensual estimado</span><span className="font-semibold tabular-nums">{money(lead.monthlyValue ?? lead.estimatedValue / 12, 0)}</span></div>
                  <div className="mt-1 flex justify-between"><span className="text-slate-500">Próxima acción</span><span className="font-medium text-right text-xs">{lead.nextAction ?? '—'}</span></div>
                </div>
                <div className="rounded-xl border border-violet-200 bg-violet-50 p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-violet-800"><FileText size={13} /> Proforma ilustrativa</p>
                  <p className="mt-1 text-[11px] text-violet-700">PF-{new Date().getFullYear()}-{String(100 + leads.indexOf(lead)).padStart(3, '0')} · {money(lead.monthlyValue ?? lead.estimatedValue / 12, 0)}/mes · 12 meses · servicios de limpieza integral</p>
                </div>
                <p className="text-xs text-slate-600">{lead.note}</p>
                {lead.contractId && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">Contrato generado: {lead.contractId}</p>}
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => openProforma(lead.id)} className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700"><FileText size={13} /> Crear proforma</button>
                  <button type="button" onClick={() => openAutomation(lead.id)} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"><Sparkles size={13} /> Automatizar</button>
                  {lead.stage !== 'ganado' && <button type="button" onClick={() => advanceLead(lead.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50">Avanzar etapa <ArrowRight size={13} /></button>}
                </div>
              </div>
            </Panel>
          )}
          {lead && <AutomationTimeline compact leadId={lead.id} />}
        </div>
      </div>
    </div>
  );
}
