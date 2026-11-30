import { useState } from 'react';
import { CircleDollarSign, FileText, ReceiptText, TrendingDown, Wallet } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { ConceptBadge } from '../../components/shared/StatusBadge';
import { KpiCard } from '../../components/shared/KpiCard';
import { Panel, ProgressBar, SectionTitle, Select, StatusBadge, Td, Th } from '../../components/shared/ui';
import { formatDate, money } from '../../lib/utils';

export function FinanceBillingView() {
  const { contracts, clients, financialDocs, clientById, contractById, emitInvoice } = useDemo();
  const [clientId, setClientId] = useState('todos');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const docs = financialDocs.filter((d) => clientId === 'todos' || d.clientId === clientId);
  const income = docs.filter((d) => d.type === 'factura').reduce((s, d) => s + d.amount, 0);
  const expenses = Math.abs(docs.filter((d) => d.type === 'gasto').reduce((s, d) => s + d.amount, 0));
  const pending = docs.filter((d) => d.type === 'factura' && d.status === 'Pendiente').reduce((s, d) => s + d.amount, 0);
  const maxContractValue = Math.max(...contracts.map((c) => c.monthlyValue), 1);

  const issue = () => {
    const value = Number(amount);
    if (!clientId || clientId === 'todos' || !value || value <= 0) return;
    const contract = contracts.find((c) => c.clientId === clientId);
    emitInvoice(clientId, contract?.id ?? '', value, description || 'Factura mensual de servicios (simulada)');
    setAmount('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Finanzas y facturación simulada" subtitle="Facturación por contrato, gastos y rentabilidad estimada" action={<ConceptBadge />} />

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        <ReceiptText size={17} className="mt-0.5 shrink-0" />
        <p><strong>Módulo conceptual.</strong> No se emiten comprobantes del SRI ni se realizan cálculos tributarios o legales. Las facturas son registros visuales de la demostración.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Facturación acumulada" value={money(income, 0)} icon={Wallet} tone="teal" />
        <KpiCard label="Gastos registrados" value={money(expenses, 0)} icon={TrendingDown} tone="rose" />
        <KpiCard label="Por cobrar" value={money(pending, 0)} icon={CircleDollarSign} tone="amber" />
        <KpiCard label="Resultado estimado" value={money(income - expenses, 0)} icon={FileText} tone="emerald" hint="Ingresos − gastos simulados" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title="Ingreso mensual por contrato" subtitle="Comparación de valores contratados" action={<Select value={clientId} onChange={setClientId} options={[{ value: 'todos', label: 'Todos los clientes' }, ...clients.map((c) => ({ value: c.id, label: c.name }))]} />}>
          <div className="space-y-4">
            {contracts.filter((c) => clientId === 'todos' || c.clientId === clientId).map((c) => (
              <div key={c.id}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium text-slate-700">{clientById(c.clientId)?.name}</span>
                  <span className="shrink-0 text-xs font-semibold tabular-nums">{money(c.monthlyValue, 0)}</span>
                </div>
                <ProgressBar value={(c.monthlyValue / maxContractValue) * 100} />
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Rentabilidad estimada por contrato" subtitle="Margen ilustrativo asumiendo costos del 62% del ingreso">
          <div className="space-y-3">
            {contracts.filter((c) => clientId === 'todos' || c.clientId === clientId).map((c) => {
              const cost = c.monthlyValue * 0.62;
              const margin = c.monthlyValue - cost;
              return (
                <div key={c.id} className="rounded-xl border border-slate-100 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-slate-800">{clientById(c.clientId)?.name}</p>
                    <span className="text-xs font-semibold text-emerald-700 tabular-nums">{money(margin, 0)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 tabular-nums"><span>Ingreso {money(c.monthlyValue, 0)}</span><span>Costo est. {money(cost, 0)}</span></div>
                  <ProgressBar value={((c.monthlyValue - cost) / c.monthlyValue) * 100} className="mt-2" tone="bg-emerald-500" />
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

      <Panel title="Emitir factura simulada" subtitle="Sin emisión SRI · solo se agrega al estado de la demo">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_160px_minmax(0,1.5fr)_auto] md:items-end">
          <label className="text-[11px] font-medium text-slate-500">Cliente
            <Select className="mt-1 w-full" value={clientId} onChange={setClientId} options={[{ value: 'todos', label: 'Seleccione un cliente' }, ...clients.map((c) => ({ value: c.id, label: c.name }))]} />
          </label>
          <label className="text-[11px] font-medium text-slate-500">Valor
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-400" />
          </label>
          <label className="text-[11px] font-medium text-slate-500">Descripción
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Servicio de limpieza mensual" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-400" />
          </label>
          <button type="button" onClick={issue} disabled={clientId === 'todos' || !Number(amount)} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white enabled:hover:bg-slate-700 disabled:bg-slate-200 disabled:text-slate-400">Emitir (demo)</button>
        </div>
      </Panel>

      <Panel title="Libro de movimientos simulado" subtitle="Facturas y gastos registrados en la demostración" action={<ConceptBadge />}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse">
            <thead><tr><Th>Documento</Th><Th>Cliente / Contrato</Th><Th>Descripción</Th><Th>Fecha</Th><Th right>Monto</Th><Th right>Estado</Th></tr></thead>
            <tbody>
              {docs.map((d) => (
                <tr key={d.id} className="border-b border-slate-100">
                  <Td><span className={`font-medium ${d.type === 'factura' ? 'text-teal-700' : 'text-rose-600'}`}>{d.type === 'factura' ? 'Factura' : 'Gasto'}</span></Td>
                  <Td className="text-xs">{clientById(d.clientId ?? '')?.name ?? 'Operación interna'}<span className="block text-[11px] text-slate-400">{contractById(d.contractId ?? '')?.id ?? '—'}</span></Td>
                  <Td className="text-xs">{d.description}</Td>
                  <Td className="text-xs">{formatDate(d.date)}</Td>
                  <Td right className={d.amount < 0 ? 'text-rose-600' : 'font-semibold text-slate-900'}>{money(d.amount)}</Td>
                  <Td right><StatusBadge status={d.status === 'Pagada' || d.status === 'Emitida (demo)' ? 'activo' : d.status === 'Pendiente' ? 'media' : 'pendiente'} label={d.status} /></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
