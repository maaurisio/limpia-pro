import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, FilePlus2, FileText, Send } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { EmptyState, Modal, Panel, SectionTitle, StatusBadge, Td, Th } from '../../components/shared/ui';
import { FREQUENCY_LABELS, SUPPLY_OPTIONS, calculateProforma } from '../../lib/proforma';
import { formatDateTime, money, num } from '../../lib/utils';
import type { ProformaFrequency, ProformaQuote } from '../../types';

const FREQUENCIES = Object.keys(FREQUENCY_LABELS) as ProformaFrequency[];

export function CrmProformasView() {
  const { leads, quotes, focusedLeadId, createProformaQuote, sendProformaQuote } = useDemo();
  const [leadId, setLeadId] = useState(focusedLeadId || leads[0]?.id || '');
  const [form, setForm] = useState({ areaM2: 1200, auxiliaries: 4, frequency: 'diaria' as ProformaFrequency, supplies: ['Desinfectante'] });
  const [preview, setPreview] = useState<ProformaQuote | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => { if (focusedLeadId && leads.some((l) => l.id === focusedLeadId)) setLeadId(focusedLeadId); }, [focusedLeadId, leads]);

  const lead = leads.find((l) => l.id === leadId);
  const totals = calculateProforma({ leadId, areaM2: Number(form.areaM2) || 0, auxiliaries: Number(form.auxiliaries) || 0, frequency: form.frequency, supplies: form.supplies });
  const inputClass = 'h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100';
  const labelClass = 'mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500';

  const toggleSupply = (item: string) => setForm((prev) => ({ ...prev, supplies: prev.supplies.includes(item) ? prev.supplies.filter((s) => s !== item) : [...prev.supplies, item] }));

  const saveQuote = () => {
    if (!leadId || form.areaM2 <= 0 || form.auxiliaries <= 0) return;
    createProformaQuote({ leadId, areaM2: Number(form.areaM2), auxiliaries: Number(form.auxiliaries), frequency: form.frequency, supplies: form.supplies });
    setSaved('Proforma guardada y vinculada al prospecto.');
    window.setTimeout(() => setSaved(null), 4000);
  };

  const breakdown = (q: Pick<ProformaQuote, 'areaM2' | 'auxiliaries' | 'frequency' | 'supplies' | 'serviceMonthly' | 'personnelMonthly' | 'suppliesMonthly' | 'subtotal' | 'iva' | 'total'>) => (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between gap-3"><span className="text-slate-500">Área · {num(q.areaM2)} m²</span><span className="font-medium tabular-nums">{money(q.serviceMonthly, 0)}</span></div>
      <div className="flex justify-between gap-3"><span className="text-slate-500">Auxiliares · {num(q.auxiliaries)} · {FREQUENCY_LABELS[q.frequency]}</span><span className="font-medium tabular-nums">{money(q.personnelMonthly, 0)}</span></div>
      <div className="flex justify-between gap-3"><span className="text-slate-500">Insumos ({num(q.supplies.length)})</span><span className="font-medium tabular-nums">{money(q.suppliesMonthly, 0)}</span></div>
      <div className="flex justify-between gap-3 border-t border-slate-100 pt-2"><span className="font-semibold text-slate-700">Subtotal mensual</span><span className="font-semibold tabular-nums">{money(q.subtotal, 0)}</span></div>
      <div className="flex justify-between gap-3"><span className="text-slate-500">IVA 12%</span><span className="font-medium tabular-nums">{money(q.iva, 0)}</span></div>
      <div className="flex justify-between gap-3 rounded-lg bg-teal-50 px-3 py-2"><span className="font-semibold text-teal-900">Total mensual</span><span className="font-bold text-teal-900 tabular-nums">{money(q.total, 0)}</span></div>
      <div className="flex justify-between gap-3"><span className="text-slate-500">Compromiso anual (12 meses)</span><span className="font-semibold tabular-nums">{money(q.total * 12, 0)}</span></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <SectionTitle title="Proformas y cotizaciones" subtitle="Arme una propuesta comercial con cálculo automático y vinculación al lead" action={<span className="rounded-lg bg-white px-3 py-2 text-xs text-slate-500 shadow-sm ring-1 ring-slate-200">{num(quotes.length)} proformas guardadas</span>} />

      {saved && <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">✓ {saved}</div>}

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Armar proforma" subtitle="Seleccione el prospecto y los parámetros del servicio">
          <div className="space-y-4">
            <label className="block"><span className={labelClass}>Prospecto vinculado</span>
              <select className={inputClass} value={leadId} onChange={(e) => setLeadId(e.target.value)}>{leads.map((l) => <option key={l.id} value={l.id}>{l.company} · {l.city}</option>)}</select>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className={labelClass}>Superficie (m²)</span><input type="number" min={0} className={inputClass} value={form.areaM2} onChange={(e) => setForm({ ...form, areaM2: Number(e.target.value) })} /></label>
              <label className="block"><span className={labelClass}>Número de auxiliares</span><input type="number" min={0} className={inputClass} value={form.auxiliaries} onChange={(e) => setForm({ ...form, auxiliaries: Number(e.target.value) })} /></label>
            </div>
            <label className="block"><span className={labelClass}>Frecuencia del servicio</span>
              <select className={inputClass} value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value as ProformaFrequency })}>{FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}</select>
            </label>
            <div><span className={labelClass}>Insumos incluidos</span>
              <div className="flex flex-wrap gap-2">
                {SUPPLY_OPTIONS.map((item) => (
                  <button key={item} type="button" onClick={() => toggleSupply(item)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${form.supplies.includes(item) ? 'border-teal-400 bg-teal-50 text-teal-700' : 'border-slate-200 text-slate-600 hover:border-teal-300'}`}>
                    {form.supplies.includes(item) && <CheckCircle2 size={12} />} {item}
                  </button>
                ))}
              </div>
            </div>
            <button type="button" onClick={saveQuote} disabled={!leadId || form.areaM2 <= 0 || form.auxiliaries <= 0} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-600 py-2.5 text-xs font-semibold text-white enabled:hover:bg-teal-700 disabled:opacity-40"><FilePlus2 size={14} /> Guardar proforma en el pipeline</button>
          </div>
        </Panel>

        <Panel title="Vista previa en vivo" subtitle={lead ? `${lead.company} · ${lead.contact}` : 'Sin prospecto seleccionado'}>
          {breakdown(totals)}
          {!lead && <p className="mt-3 text-xs text-amber-600">Seleccione un prospecto para vincular la proforma.</p>}
          <div className="mt-4 rounded-xl border border-dashed border-teal-200 bg-teal-50/50 p-3 text-[11px] text-teal-800">
            Documento ilustrativo generado en el navegador. El envío es simulado y no representa una oferta comercial real.
          </div>
        </Panel>
      </div>

      <Panel title="Proformas guardadas" subtitle="Cálculo, estado y acciones de envío simulado">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse">
            <thead><tr><Th>Código</Th><Th>Prospecto</Th><Th>Creada</Th><Th right>m²</Th><Th right>Aux.</Th><Th right>Total mensual</Th><Th>Estado</Th><Th right>Acciones</Th></tr></thead>
            <tbody>
              {quotes.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50/70">
                  <Td><span className="flex items-center gap-2 font-semibold text-slate-800"><FileText size={14} className="text-violet-600" />{q.code}</span></Td>
                  <Td className="text-xs">{leads.find((l) => l.id === q.leadId)?.company ?? q.leadId}</Td>
                  <Td className="whitespace-nowrap text-xs">{formatDateTime(q.createdAt)}</Td>
                  <Td right>{num(q.areaM2)}</Td>
                  <Td right>{num(q.auxiliaries)}</Td>
                  <Td right><span className="font-semibold text-slate-900">{money(q.total, 0)}</span></Td>
                  <Td><StatusBadge status={q.status === 'enviada' ? 'aprobada' : 'pendiente'} label={q.status === 'enviada' ? 'Enviada' : 'Borrador'} /></Td>
                  <Td right>
                    <div className="flex justify-end gap-1.5">
                      <button type="button" onClick={() => setPreview(q)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600 hover:border-teal-300"><Eye size={11} /> Vista previa</button>
                      <button type="button" disabled={q.status === 'enviada'} onClick={() => sendProformaQuote(q.id)} className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2 py-1 text-[10px] font-semibold text-teal-700 enabled:hover:bg-teal-100 disabled:opacity-40"><Send size={11} /> Enviar</button>
                    </div>
                  </Td>
                </tr>
              ))}
              {quotes.length === 0 && <tr><Td colSpan={8}><EmptyState text="Aún no hay proformas guardadas." /></Td></tr>}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.code ?? 'Proforma'} subtitle={leads.find((l) => l.id === preview?.leadId)?.company} wide footer={
        <button type="button" onClick={() => setPreview(null)} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white">Cerrar</button>
      }>
        {preview && (
          <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center justify-between border-b-2 border-teal-600 pb-3">
              <div><p className="text-base font-bold text-slate-900">LimpiaPro</p><p className="text-[10px] text-slate-500">Propuesta comercial · documento simulado</p></div>
              <div className="text-right"><p className="text-xs font-bold text-slate-800">{preview.code}</p><p className="text-[10px] text-slate-500">{formatDateTime(preview.createdAt)}</p></div>
            </div>
            <p className="mt-6 text-[10px] font-semibold uppercase tracking-widest text-teal-700">Proforma de servicios de limpieza</p>
            <h3 className="mt-1 text-lg font-semibold text-slate-900">{leads.find((l) => l.id === preview.leadId)?.company}</h3>
            <p className="mt-1 text-[11px] text-slate-500">Atención: {leads.find((l) => l.id === preview.leadId)?.contact}</p>
            <div className="mt-6">{breakdown(preview)}</div>
            <p className="mt-6 border-t border-slate-100 pt-3 text-[10px] leading-relaxed text-slate-400">Los valores son estimados para la demostración. No constituyen una oferta comercial ni factura. IVA calculado al 12%.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
