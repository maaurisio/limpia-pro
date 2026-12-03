import { useState } from 'react';
import { AlertTriangle, Building2, CheckCircle2, ClipboardCheck, Package, ShoppingCart } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { ConceptBadge } from '../../components/shared/StatusBadge';
import { KpiCard } from '../../components/shared/KpiCard';
import { FilterBar, FilterSelect, Panel, ProgressBar, SectionTitle, StatusBadge, Td, Th } from '../../components/shared/ui';
import { formatDateTime, money, num } from '../../lib/utils';

export function InventoryProcurementView() {
  const { stockItems, quoteComparisons, sites, siteById, selectSupplier } = useDemo();
  const [siteFilter, setSiteFilter] = useState('todos');
  const [selections, setSelections] = useState<Record<string, string>>({});

  const visibleStock = stockItems.filter((s) => siteFilter === 'todos' || s.siteId === siteFilter);
  const lowStock = visibleStock.filter((s) => s.quantity < s.minQuantity);
  const visibleQuotes = quoteComparisons.filter((q) => siteFilter === 'todos' || q.siteId === siteFilter);

  return (
    <div className="space-y-6">
      <SectionTitle title="Compras y Bodega" subtitle="Stock por sede, alertas de mínimo y cuadro comparativo de cotizaciones" action={<ConceptBadge />} />

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        <ClipboardCheck size={17} className="mt-0.5 shrink-0" />
        <p><strong>Módulo conceptual.</strong> Las órdenes de compra se generan solo en la demostración: no se envían a proveedores reales ni se registra en un sistema contable externo.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Ítems en inventario" value={num(visibleStock.length)} icon={Package} tone="teal" />
        <KpiCard label="Alertas de stock mínimo" value={num(lowStock.length)} icon={AlertTriangle} tone="amber" />
        <KpiCard label="Cuadros comparativos" value={num(visibleQuotes.length)} icon={ClipboardCheck} tone="violet" />
        <KpiCard label="Órdenes generadas" value={num(quoteComparisons.filter((q) => q.purchaseOrder).length)} icon={ShoppingCart} tone="emerald" />
      </div>

      <FilterBar>
        <FilterSelect label="Sede" icon={Building2} value={siteFilter} onChange={setSiteFilter} options={[{ value: 'todos', label: 'Todas las sedes' }, ...sites.map((s) => ({ value: s.id, label: s.name }))]} />
      </FilterBar>

      <Panel title="Stock por sede" subtitle="Comparación contra mínimos definidos">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse">
            <thead><tr><Th>Insumo</Th><Th>Sede</Th><Th right>Disponible</Th><Th right>Mínimo</Th><Th right>Costo unitario</Th><Th right>Estado</Th></tr></thead>
            <tbody>
              {visibleStock.map((s) => {
                const low = s.quantity < s.minQuantity;
                return (
                  <tr key={s.id} className="border-b border-slate-100">
                    <Td><span className="font-medium text-slate-800">{s.name}</span></Td>
                    <Td className="text-xs">{siteById(s.siteId)?.name}</Td>
                    <Td right className={low ? 'font-semibold text-amber-700' : ''}>{num(s.quantity)} {s.unit}</Td>
                    <Td right>{num(s.minQuantity)} {s.unit}</Td>
                    <Td right>{money(s.unitCost)}</Td>
                    <Td right><StatusBadge status={low ? 'media' : 'activo'} label={low ? 'Stock bajo' : 'Normal'} /></Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="space-y-5">
        {visibleQuotes.map((q, idx) => {
          const chosenId = q.selectedSupplierId ?? selections[q.id];
          const chosen = q.quotes.find((s) => s.id === chosenId);
          return (
            <Panel key={q.id} title={`Cuadro comparativo ${idx + 1} · ${q.item}`} subtitle={`${q.specification} · ${num(q.quantity)} ${q.unit} · ${siteById(q.siteId)?.name}`} action={<ConceptBadge />}>
              <div className="grid gap-3 lg:grid-cols-3">
                {q.quotes.map((quote) => {
                  const selected = chosenId === quote.id;
                  const bestPrice = Math.min(...q.quotes.map((s) => s.unitPrice));
                  return (
                    <button key={quote.id} type="button" onClick={() => setSelections((s) => ({ ...s, [q.id]: quote.id }))} className={`rounded-xl border p-4 text-left transition ${selected ? 'border-teal-400 bg-teal-50/60 ring-2 ring-teal-100' : 'border-slate-200 hover:border-teal-200'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-800">{quote.supplier}</p>
                        <span className={`h-4 w-4 rounded-full border-2 ${selected ? 'border-teal-600 bg-teal-600 ring-2 ring-teal-200' : 'border-slate-300'}`} />
                      </div>
                      <p className="mt-2 text-xl font-semibold text-slate-900 tabular-nums">{money(quote.unitPrice)}<span className="ml-1 text-[11px] font-normal text-slate-400">/ {q.unit}</span></p>
                      {quote.unitPrice === bestPrice && <span className="mt-1 inline-block rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">Mejor precio</span>}
                      <div className="mt-3 space-y-1 text-[11px] text-slate-500">
                        <p>Entrega: {num(quote.leadDays)} días · Pago: {quote.paymentTerms}</p>
                        <p>Cumplimiento: <span className="font-semibold text-slate-700 tabular-nums">{num(quote.score)}/100</span></p>
                      </div>
                      <div className="mt-2"><ProgressBar value={quote.score} tone="bg-teal-500" /></div>
                      <p className="mt-2 text-sm font-semibold text-slate-700 tabular-nums">Total: {money(quote.unitPrice * q.quantity, 0)}</p>
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div>
                  {q.purchaseOrder ? (
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700"><CheckCircle2 size={15} /> Orden {q.purchaseOrder.number} generada · {formatDateTime(q.purchaseOrder.at)} · {money(q.purchaseOrder.total, 0)}</p>
                  ) : (
                    <p className="text-xs text-slate-500">Seleccione un proveedor para generar la orden de compra simulada.</p>
                  )}
                </div>
                <button type="button" disabled={!chosen} onClick={() => chosen && selectSupplier(q.id, chosen.id)} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white enabled:hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400">
                  <ShoppingCart size={13} className="mr-1.5 inline" /> {q.purchaseOrder ? 'Regenerar orden' : 'Generar Orden de Compra'}
                </button>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
