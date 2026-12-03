import { Building2, FileText, Target, TrendingUp, UsersRound } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { Panel, SectionTitle } from '../../components/shared/ui';
import { DonutChart, FunnelChart, VBarChart } from '../../components/charts/SvgCharts';
import { money, num } from '../../lib/utils';
import type { LeadOrigin, LeadStage } from '../../types';

const STAGES: LeadStage[] = ['prospecto', 'contactado', 'proforma', 'negociacion', 'ganado'];
const STAGE_LABELS: Record<LeadStage, string> = { prospecto: 'Prospecto', contactado: 'Contactado', proforma: 'Proforma Enviada', negociacion: 'Negociación', ganado: 'Ganado' };
const STAGE_COLORS: Record<LeadStage, string> = {
  prospecto: 'fill-slate-500', contactado: 'fill-blue-500', proforma: 'fill-violet-500', negociacion: 'fill-amber-500', ganado: 'fill-emerald-600',
};
const ORIGINS: LeadOrigin[] = ['Referido', 'Web', 'WhatsApp', 'Llamada'];
const ORIGIN_COLORS: Record<LeadOrigin, string> = {
  Referido: 'stroke-teal-500', Web: 'stroke-blue-500', WhatsApp: 'stroke-emerald-500', Llamada: 'stroke-amber-500',
};

export function CrmDashboardView() {
  const { leads, employees, quotes } = useDemo();
  const sellers = employees.filter((e) => e.role === 'vendedor');
  const closed = leads.filter((l) => l.stage === 'ganado');
  const pipeline = leads.filter((l) => l.stage !== 'ganado').reduce((sum, l) => sum + (l.monthlyValue ?? l.estimatedValue / 12), 0);
  const conversion = leads.length ? Math.round((closed.length / leads.length) * 100) : 0;

  const funnel = STAGES.map((stage) => ({ label: STAGE_LABELS[stage], value: leads.filter((l) => l.stage === stage).length, color: STAGE_COLORS[stage] }));
  const sellerGroups = sellers.map((e) => ({
    label: e.name.split(' ')[0],
    values: [
      { label: 'Pipeline mensual', value: leads.filter((l) => l.ownerId === e.id && l.stage !== 'ganado').reduce((sum, l) => sum + (l.monthlyValue ?? l.estimatedValue / 12), 0), color: 'fill-blue-500' },
      { label: 'Ventas cerradas', value: leads.filter((l) => l.ownerId === e.id && l.stage === 'ganado').reduce((sum, l) => sum + (l.monthlyValue ?? l.estimatedValue / 12), 0), color: 'fill-emerald-500' },
    ],
  }));
  const channels = ORIGINS.map((origin) => ({ label: origin, value: leads.filter((l) => (l.origin ?? 'Referido') === origin).length, color: ORIGIN_COLORS[origin] }));

  return (
    <div className="space-y-6">
      <SectionTitle title="Dashboard Comercial" subtitle="Conversión, desempeño por vendedor y canales de captación" action={<span className="rounded-lg bg-white px-3 py-2 text-xs text-slate-500 shadow-sm ring-1 ring-slate-200">Datos simulados · actualización en vivo</span>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Leads totales" value={num(leads.length)} icon={UsersRound} tone="blue" />
        <KpiCard label="Pipeline mensual" value={money(pipeline, 0)} icon={TrendingUp} tone="teal" />
        <KpiCard label="Tasa de conversión" value={`${num(conversion)}%`} icon={Target} tone="emerald" hint={`${num(closed.length)} ventas cerradas`} />
        <KpiCard label="Proformas emitidas" value={num(quotes.length)} icon={FileText} tone="violet" hint="Vinculadas a prospectos" />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Embudo de Conversión Comercial" subtitle="Leads por etapa y tasa entre etapas" className="xl:col-span-2">
          <FunnelChart stages={funnel} detail="La conversión entre etapas se calcula dividiendo el número de leads de la etapa actual entre el de la etapa anterior." />
          <div className="mt-4 grid gap-2 border-t border-slate-100 pt-4 sm:grid-cols-5">
            {funnel.map((stage) => {
              const value = leads.filter((l) => STAGE_LABELS[l.stage] === stage.label).reduce((sum, l) => sum + (l.monthlyValue ?? l.estimatedValue / 12), 0);
              return <div key={stage.label} className="rounded-lg bg-slate-50 p-2 text-center"><p className="truncate text-[10px] text-slate-500">{stage.label}</p><p className="text-sm font-semibold text-slate-800 tabular-nums">{money(value, 0)}</p></div>;
            })}
          </div>
        </Panel>
        <Panel title="Distribución de Leads por Canal" subtitle="Captación por origen">
          <DonutChart segments={channels} centerValue={num(leads.length)} centerLabel="Leads totales" detail="Referidos, Web, WhatsApp y Teléfono/Llamada." />
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Pipeline y Ventas Cerradas por Vendedor" subtitle="Valores mensuales estimados en USD" className="xl:col-span-2">
          <VBarChart groups={sellerGroups} suffix=" USD" detail="Barras azules: valor del pipeline activo. Barras verdes: valor de las ventas cerradas." />
        </Panel>
        <Panel title="Resumen comercial" subtitle="Indicadores de seguimiento">
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3"><span className="flex items-center gap-2 text-xs text-slate-600"><Building2 size={14} className="text-teal-600" /> Oportunidades activas</span><span className="font-semibold tabular-nums">{num(leads.filter((l) => l.stage !== 'ganado').length)}</span></div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3"><span className="flex items-center gap-2 text-xs text-slate-600"><Target size={14} className="text-emerald-600" /> Conversión global</span><span className="font-semibold tabular-nums">{num(conversion)}%</span></div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3"><span className="flex items-center gap-2 text-xs text-slate-600"><FileText size={14} className="text-violet-600" /> Proformas enviadas</span><span className="font-semibold tabular-nums">{num(quotes.filter((q) => q.status === 'enviada').length)}</span></div>
            <div className="rounded-xl bg-teal-50 p-3 text-[11px] text-teal-800">Los cambios realizados en el directorio, el embudo y las proformas se reflejan aquí de inmediato y persisten en este navegador.</div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
