import { useMemo, useState } from 'react';
import { Building2, CalendarRange, MapPin, Search, UsersRound } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { EmptyState, Panel, SectionTitle, Select, StatusBadge } from '../../components/shared/ui';
import { formatDate, money, num } from '../../lib/utils';

export function ClientsContractsView() {
  const { clients, contracts, sites, employees } = useDemo();
  const [city, setCity] = useState('todas');
  const [search, setSearch] = useState('');
  const [clientId, setClientId] = useState('c-claro');

  const cities = [...new Set(clients.map((c) => c.city))];
  const filtered = useMemo(() => clients.filter((c) =>
    (city === 'todas' || c.city === city) && (c.name.toLowerCase().includes(search.toLowerCase()) || c.ruc.includes(search))), [city, search, clients]);
  const selected = clients.find((c) => c.id === clientId) ?? filtered[0];
  const selectedContracts = contracts.filter((c) => c.clientId === selected?.id);
  const selectedSites = sites.filter((s) => s.clientId === selected?.id);
  const auxCount = employees.filter((e) => e.role === 'auxiliar' && selectedSites.some((s) => s.id === e.siteId)).length;

  return (
    <div className="space-y-6">
      <SectionTitle title="Clientes, contratos y sedes" subtitle="Cartera activa con alcance por pisos y áreas" action={<span className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-medium text-teal-700">{num(contracts.filter((c) => c.status === 'activo').length)} contratos activos</span>} />

      <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <Panel title="Cartera de clientes" subtitle="Seleccione un cliente para ver su detalle" className="h-fit">
          <div className="mb-4 flex flex-wrap gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar cliente o RUC" className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100" />
            </div>
            <Select value={city} onChange={setCity} options={[{ value: 'todas', label: 'Todas las ciudades' }, ...cities.map((c) => ({ value: c, label: c }))]} />
          </div>
          <div className="space-y-2">
            {filtered.length === 0 && <EmptyState text="No se encontraron clientes con esos filtros." />}
            {filtered.map((c) => {
              const cSites = sites.filter((s) => s.clientId === c.id);
              const active = selected?.id === c.id;
              return (
                <button key={c.id} type="button" onClick={() => setClientId(c.id)} className={`w-full rounded-xl border p-3 text-left transition ${active ? 'border-teal-300 bg-teal-50/70' : 'border-slate-200 hover:border-teal-200 hover:bg-slate-50'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${active ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'}`}><Building2 size={17} /></span>
                      <div><p className="text-sm font-semibold text-slate-800">{c.name}</p><p className="text-[11px] text-slate-500">RUC {c.ruc} · {c.city}</p></div>
                    </div>
                    <StatusBadge status={contracts.find((ct) => ct.clientId === c.id)?.status ?? 'pendiente'} />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500">{num(cSites.length)} sede(s) · {num(cSites.reduce((n, s) => n + s.areas.length, 0))} áreas contratadas</p>
                </button>
              );
            })}
          </div>
        </Panel>

        {selected ? (
          <div className="space-y-5">
            <Panel title={selected.name} subtitle={`${selected.sector} · Contacto: ${selected.contactName} · ${selected.contactEmail}`} action={<StatusBadge status="activo" />}>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Contratos</p><p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">{num(selectedContracts.length)}</p></div>
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Valor mensual</p><p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">{money(selectedContracts.reduce((s, c) => s + c.monthlyValue, 0), 0)}</p></div>
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Auxiliares asignados</p><p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">{num(auxCount)}</p></div>
              </div>
            </Panel>

            <Panel title="Contratos" subtitle="Duración, vigencia y valor mensual">
              <div className="space-y-3">
                {selectedContracts.map((c) => (
                  <div key={c.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2"><CalendarRange size={16} className="text-teal-600" /><p className="text-sm font-semibold text-slate-800">{c.id.toUpperCase()}</p><StatusBadge status={c.status} /></div>
                      <p className="text-sm font-semibold text-slate-900 tabular-nums">{money(c.monthlyValue, 0)}<span className="text-xs font-normal text-slate-400"> / mes</span></p>
                    </div>
                    {c.origin && <p className="mt-1 text-[11px] text-violet-600">Origen: {c.origin}</p>}
                    <div className="mt-3 grid gap-2 text-xs text-slate-500 sm:grid-cols-3">
                      <p><span className="text-slate-400">Inicio:</span> {formatDate(c.startDate)}</p>
                      <p><span className="text-slate-400">Fin:</span> {formatDate(c.endDate)}</p>
                      <p><span className="text-slate-400">Plazo:</span> {num(c.years)} año(s)</p>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Sedes, pisos y áreas" subtitle="Alcance operativo contratado">
              <div className="space-y-4">
                {selectedSites.map((s) => (
                  <div key={s.id} className="rounded-xl border border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
                      <div className="flex items-center gap-2"><MapPin size={16} className="text-rose-500" /><div><p className="text-sm font-semibold text-slate-800">{s.name}</p><p className="text-[11px] text-slate-500">{s.address}</p></div></div>
                      <span className="text-xs text-slate-500">{num(s.areas.length)} áreas</span>
                    </div>
                    <div className="grid gap-2 p-4 sm:grid-cols-2">
                      {s.areas.map((a) => (
                        <div key={a.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                          <span className="text-xs font-medium text-slate-700">{a.name}</span>
                          <span className="text-[11px] text-slate-500">{a.floor}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {selectedSites.length === 0 && <EmptyState text="Este cliente aún no tiene sedes registradas." />}
              </div>
            </Panel>

            <Panel title="Equipo asignado" subtitle="Personal de campo vinculado a las sedes del cliente">
              <div className="flex flex-wrap gap-2">
                {employees.filter((e) => e.role === 'auxiliar' && selectedSites.some((s) => s.id === e.siteId)).map((e) => (
                  <span key={e.id} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-700"><UsersRound size={12} className="text-slate-400" /> {e.name}</span>
                ))}
              </div>
            </Panel>
          </div>
        ) : <EmptyState text="Seleccione un cliente para ver el detalle." />}
      </div>
    </div>
  );
}
