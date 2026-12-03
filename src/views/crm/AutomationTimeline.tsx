import { useEffect, useState } from 'react';
import { CheckCircle2, FileCheck2, FileText, Mail, MessageCircle, Play, Sparkles, Zap } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { Panel, SectionTitle, Select, StatusBadge } from '../../components/shared/ui';
import { formatDateTime, money, num } from '../../lib/utils';

const STEPS = [
  { key: 'proforma', label: 'Proforma enviada', detail: 'Proforma ilustrativa enviada por correo', icon: FileText },
  { key: 'email', label: 'Email de recordatorio · día 3', detail: 'Correo automático simulado', icon: Mail },
  { key: 'whatsapp', label: 'WhatsApp de seguimiento · día 5', detail: 'Mensaje simulado, sin envío real', icon: MessageCircle },
  { key: 'contrato', label: 'Cerrar venta → Crear contrato', detail: 'Genera cliente, sede y contrato en Operaciones', icon: FileCheck2 },
];

export function AutomationTimeline({ compact = false, leadId: fixedLeadId }: { compact?: boolean; leadId?: string }) {
  const { leads, focusedLeadId, setFocusedLeadId, runSequenceStep, convertLeadToContract } = useDemo();
  const [selected, setSelected] = useState(fixedLeadId ?? focusedLeadId ?? leads.find((l) => l.stage === 'proforma')?.id ?? leads[0]?.id ?? '');
  const [created, setCreated] = useState<string | null>(null);

  useEffect(() => {
    if (fixedLeadId) setSelected(fixedLeadId);
    else if (focusedLeadId && leads.some((l) => l.id === focusedLeadId)) setSelected(focusedLeadId);
  }, [fixedLeadId, focusedLeadId, leads]);

  const chooseLead = (id: string) => { setSelected(id); setFocusedLeadId(id); setCreated(null); };
  const lead = leads.find((l) => l.id === selected);

  const runAll = () => {
    if (!lead) return;
    for (let i = lead.sequenceStep; i < 3; i++) runSequenceStep(lead.id);
  };

  const convert = () => {
    if (!lead) return;
    convertLeadToContract(lead.id);
    setCreated(`${lead.company} · contrato creado en el módulo de Operaciones`);
    window.setTimeout(() => setCreated(null), 6000);
  };

  const content = (
    <Panel title={compact ? 'Secuencia automática' : 'Simulador de secuencia comercial'} subtitle="Proforma → Email día 3 → WhatsApp día 5 → Convertir a contrato" action={<StatusBadge status="p1" />}>
      {!compact && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3">
          <span className="text-xs font-medium text-slate-500">Prospecto</span>
          <Select value={selected} onChange={chooseLead} options={leads.map((l) => ({ value: l.id, label: `${l.company} · ${l.stage}` }))} />
          {lead && <span className="text-xs text-slate-500">Valor estimado <strong className="text-slate-800 tabular-nums">{money(lead.estimatedValue, 0)}</strong> · Etapa <StatusBadge status={lead.stage} /></span>}
        </div>
      )}
      {created && <div className="mb-4 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">✓ {created}</div>}
      {lead ? (
        <>
          <div className="relative space-y-3">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              const done = lead.sequenceStep > i || (i === 3 && lead.stage === 'ganado');
              const active = lead.sequenceStep === i && lead.stage !== 'ganado';
              const logEntry = i < 3 ? lead.sequenceLog[i] : lead.sequenceLog.find((l) => l.text.includes('contrato'));
              return (
                <div key={step.key} className={`relative flex gap-3 rounded-xl border p-3 ${done ? 'border-emerald-200 bg-emerald-50/60' : active ? 'border-teal-300 bg-teal-50/70' : 'border-slate-200 bg-white'}`}>
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${done ? 'bg-emerald-600 text-white' : active ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                    {done ? <CheckCircle2 size={17} /> : <Icon size={17} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800">{num(i + 1)}. {step.label}</p>
                      <span className={`text-[10px] font-semibold uppercase tracking-wide ${done ? 'text-emerald-700' : active ? 'text-teal-700' : 'text-slate-400'}`}>{done ? 'Completado' : active ? 'Siguiente paso' : 'Pendiente'}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">{step.detail}</p>
                    {logEntry && <p className="mt-1.5 text-[11px] font-medium text-teal-700">{logEntry.text} · {formatDateTime(logEntry.at)}</p>}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" disabled={lead.sequenceStep >= 3 || lead.stage === 'ganado'} onClick={() => runSequenceStep(lead.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 px-3 py-2 text-xs font-semibold text-teal-700 enabled:hover:bg-teal-50 disabled:opacity-40"><Play size={13} /> Ejecutar siguiente paso</button>
            <button type="button" disabled={lead.sequenceStep >= 3 || lead.stage === 'ganado'} onClick={runAll} className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white enabled:hover:bg-teal-700 disabled:opacity-40"><Zap size={13} /> Simular envío de secuencia</button>
            <button type="button" disabled={lead.sequenceStep < 3 || lead.stage === 'ganado'} onClick={convert} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white enabled:hover:bg-slate-700 disabled:opacity-40"><Sparkles size={13} /> Cerrar Venta → Crear Contrato</button>
          </div>
          <p className="mt-3 text-[11px] text-slate-400">Los correos y mensajes son simulados: no se envía nada fuera del navegador.</p>
        </>
      ) : <p className="text-sm text-slate-500">No hay prospectos disponibles.</p>}
    </Panel>
  );

  if (compact) return content;
  return (
    <div className="space-y-6">
      <SectionTitle title="Automatización comercial" subtitle="Secuencia de recordatorios simulados y conversión a contrato" />
      {content}
    </div>
  );
}
