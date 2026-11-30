import { useState } from 'react';
import { Building2, FileText, Filter, TrendingUp, UserRound } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { Panel, SectionTitle, Select, StatusBadge } from '../../components/shared/ui';
import { formatDate, money, num } from '../../lib/utils';
import type { LeadStage } from '../../types';
import { AutomationTimeline } from './AutomationTimeline';

const STAGES: LeadStage[] = ['prospecto', 'contactado', 'proforma', 'negociacion', 'ganado'];

export function CrmPipelineView() {
  const { leads, employees, employeeById } = useDemo();
  const [owner, setOwner] = useState('todos');
  const [selected, setSelected] = useState(leads.find((l) => l.stage === 'proforma')?.id ?? leads[0]?.id ?? '');
  const filtered = leads.filter((l) => owner === 'todos' || l.ownerId === owner);
  const lead = leads.find((l) => l.id === selected) ?? filtered[0];
  const sellers = employees.filter((e) => e.role === 'vendedor');
  const activeValue = filtered.filter((l) => l.stage !== 'ganado').reduce((s, l) => s + l.estimatedValue, 0);

  return (
    <div className="space-y-6">
      <SectionTitle title="Embudo comercial" subtitle="Tres vendedores, prospectos en etapas y proformas ilustrativas" action={
        <div className="flex items-center gap-2"><Filter size={14} className="text-slate-400" /><Select value={owner} onChange={setOwner} options={[{ value: 'todos', label: 'Todos los vendedores' }, ...sellers.map((e) => ({ value: e.id, label: e.name }))]} /></div>
      } />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Oportunidades activas" value={num(filtered.filter((l) => l.stage !== 'ganado').length)} icon={Building2} tone="blue" />
        <KpiCard label="Valor en embudo" value={money(activeValue, 0)} icon={TrendingUp} tone="teal" />
        <KpiCard label="Proformas enviadas" value={num(filtered.filter((l) => l.stage === 'proforma' || l.sequenceStep > 0).length)} icon={FileText} tone="violet" />
        <KpiCard label="Ventas cerradas" value={num(filtered.filter((l) => l.stage === 'ganado').length)} icon={UserRound} tone="emerald" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Panel title="Pipeline por etapa" subtitle="Haga clic en un prospecto para ver su ficha y automatización">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
            {STAGES.map((stage) => {
              const items = filtered.filter((l) => l.stage === stage);
              return (
                <div key={stage} className="rounded-xl bg-slate-50 p-3">
                  <div className="mb-3 flex items-center justify-between gap-2"><StatusBadge status={stage} /><span className="text-xs font-semibold text-slate-500 tabular-nums">{num(items.length)}</span></div>
                  <div className="space-y-2">
                    {items.map((l) => (
                      <button key={l.id} type="button" onClick={() => setSelected(l.id)} className={`w-full rounded-xl border bg-white p-3 text-left transition ${lead?.id === l.id ? 'border-teal-400 ring-2 ring-teal-100' : 'border-slate-200 hover:border-teal-300'}`}>
                        <p className="text-xs font-semibold text-slate-800">{l.company}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{l.city} · {employeeById(l.ownerId)?.name?.split(' ')[0]}</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900 tabular-nums">{money(l.estimatedValue, 0)}</p>
                      </button>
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
            <Panel title={lead.company} subtitle={`Prospecto desde ${formatDate(lead.createdAt)}`} action={<StatusBadge status={lead.stage} />}>
              <div className="space-y-3">
                <div className="rounded-xl bg-slate-50 p-3 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Contacto</span><span className="font-medium">{lead.contact}</span></div>
                  <div className="mt-1 flex justify-between"><span className="text-slate-500">Vendedor</span><span className="font-medium">{employeeById(lead.ownerId)?.name}</span></div>
                  <div className="mt-1 flex justify-between"><span className="text-slate-500">Valor anual estimado</span><span className="font-semibold tabular-nums">{money(lead.estimatedValue, 0)}</span></div>
                </div>
                <div className="rounded-xl border border-violet-200 bg-violet-50 p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-violet-800"><FileText size={13} /> Proforma ilustrativa</p>
                  <p className="mt-1 text-[11px] text-violet-700">PF-2026-{String(100 + leads.indexOf(lead)).padStart(3, '0')} · {money(lead.estimatedValue / 12, 0)}/mes · 12 meses · servicios de limpieza integral</p>
                </div>
                <p className="text-xs text-slate-600">{lead.note}</p>
                {lead.contractId && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">Contrato generado: {lead.contractId}</p>}
              </div>
            </Panel>
          )}
          {lead && <AutomationTimeline compact leadId={lead.id} />}
        </div>
      </div>
    </div>
  );
}
