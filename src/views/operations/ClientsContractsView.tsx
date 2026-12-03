import { useMemo, useState } from 'react';
import { Building2, CalendarRange, FileText, FileUp, MapPin, Plus, Upload, UsersRound } from 'lucide-react';
import { useDemo, type NewContractInput, type NewDocumentInput } from '../../context/DemoContext';
import { ROLE_META } from '../../lib/roles';
import { EmptyState, FilterActions, FilterBar, FilterSearch, FilterSelect, Modal, Panel, SectionTitle, StatusBadge, Td, Th } from '../../components/shared/ui';
import { formatDate, formatDateTime, localDate, money, num } from '../../lib/utils';
import type { City, ContractDocType, ContractDocument } from '../../types';

const DOC_TYPES: ContractDocType[] = ['Contrato Marco', 'Anexo de Áreas y Frecuencias', 'Póliza de Cumplimiento', 'Adenda'];

const endFor = (start: string, years: number) => {
  if (!start) return '';
  const d = new Date(`${start}T12:00:00`);
  d.setFullYear(d.getFullYear() + years);
  return localDate(d);
};

const parseAreas = (raw: string) => raw.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
  const [name, floor] = line.split('|').map((piece) => piece?.trim() ?? '');
  return { name, floor };
});

export function ClientsContractsView() {
  const { clients, contracts, sites, employees, documents, role, createClient, createContract, addContractDocument } = useDemo();
  const [city, setCity] = useState('todas');
  const [sector, setSector] = useState('todos');
  const [contractStatus, setContractStatus] = useState('todos');
  const [search, setSearch] = useState('');
  const [clientId, setClientId] = useState('c-claro');
  const [modal, setModal] = useState<'client' | 'contract' | 'doc' | 'preview' | null>(null);
  const [docContractId, setDocContractId] = useState('');
  const [preview, setPreview] = useState<ContractDocument | null>(null);
  const [dragging, setDragging] = useState(false);
  const [clientForm, setClientForm] = useState({ name: '', ruc: '', city: 'Guayaquil' as City, sector: '', contactName: '', contactEmail: '', phone: '', siteName: '', areasText: '' });
  const [contractForm, setContractForm] = useState<NewContractInput>({ code: '', clientId: '', siteIds: [], startDate: localDate(), endDate: '', years: 2, monthlyValue: 0 });
  const [docForm, setDocForm] = useState<{ file: File | null; name: string; type: ContractDocType; summary: string }>({ file: null, name: '', type: 'Contrato Marco', summary: '' });

  const cities = [...new Set(clients.map((c) => c.city))];
  const sectors = [...new Set(clients.map((c) => c.sector))];
  const filtered = useMemo(() => clients.filter((c) => {
    const clientContracts = contracts.filter((ct) => ct.clientId === c.id);
    return (city === 'todas' || c.city === city)
      && (sector === 'todos' || c.sector === sector)
      && (contractStatus === 'todos' || clientContracts.some((ct) => ct.status === contractStatus))
      && (c.name.toLowerCase().includes(search.toLowerCase()) || c.ruc.includes(search));
  }), [city, sector, contractStatus, search, clients, contracts]);
  const selected = clients.find((c) => c.id === clientId) ?? filtered[0];
  const selectedContracts = contracts.filter((c) => c.clientId === selected?.id);
  const selectedSites = sites.filter((s) => s.clientId === selected?.id);
  const auxCount = employees.filter((e) => e.role === 'auxiliar' && selectedSites.some((s) => s.id === e.siteId)).length;
  const docContract = selectedContracts.find((c) => c.id === docContractId) ?? selectedContracts[0];
  const contractDocs = documents.filter((d) => d.contractId === docContract?.id);
  const filtersActive = city !== 'todas' || sector !== 'todos' || contractStatus !== 'todos' || search !== '';

  const clearFilters = () => { setCity('todas'); setSector('todos'); setContractStatus('todos'); setSearch(''); };

  const saveClient = () => {
    if (!clientForm.name.trim() || !clientForm.ruc.trim()) return;
    const created = createClient({
      name: clientForm.name, ruc: clientForm.ruc, city: clientForm.city, sector: clientForm.sector,
      contactName: clientForm.contactName, contactEmail: clientForm.contactEmail, phone: clientForm.phone,
      siteName: clientForm.siteName, areas: parseAreas(clientForm.areasText),
    });
    clearFilters();
    setClientId(created.id);
    setModal(null);
    setClientForm({ name: '', ruc: '', city: 'Guayaquil', sector: '', contactName: '', contactEmail: '', phone: '', siteName: '', areasText: '' });
  };

  const openContractModal = () => {
    if (!selected) return;
    const start = localDate();
    setContractForm({
      code: `CT-${new Date().getFullYear()}-${String(contracts.length + 1).padStart(3, '0')}`,
      clientId: selected.id, siteIds: selectedSites.map((s) => s.id),
      startDate: start, endDate: endFor(start, 2), years: 2, monthlyValue: 0,
    });
    setModal('contract');
  };

  const saveContract = () => {
    if (!contractForm.code.trim() || !contractForm.siteIds.length || contractForm.monthlyValue <= 0) return;
    const created = createContract(contractForm);
    setClientId(created.clientId);
    setDocContractId(created.id);
    setModal(null);
  };

  const takeFile = (files: FileList | null) => {
    const file = files?.[0];
    if (file) setDocForm((prev) => ({ ...prev, file, name: file.name }));
  };

  const saveDocument = () => {
    if (!docContract || (!docForm.name.trim() && !docForm.file)) return;
    const input: NewDocumentInput = {
      contractId: docContract.id,
      name: (docForm.name || docForm.file?.name || 'documento.pdf').trim(),
      type: docForm.type,
      sizeKb: docForm.file ? Math.max(1, Math.round(docForm.file.size / 1024)) : Math.round(180 + Math.random() * 600),
      summary: docForm.summary.trim() || `Documento tipo ${docForm.type} registrado en la demostración. Contenido ilustrativo generado para el prototipo.`,
      uploadedBy: ROLE_META[role].person,
    };
    addContractDocument(input);
    setDocForm({ file: null, name: '', type: 'Contrato Marco', summary: '' });
    setModal(null);
  };

  const inputClass = 'h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100';
  const labelClass = 'mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500';

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Clientes, contratos y sedes"
        subtitle="Cartera activa con alcance por pisos, áreas y documentación contractual"
        action={
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-medium text-teal-700">{num(contracts.filter((c) => c.status === 'activo').length)} contratos activos</span>
            <button type="button" onClick={() => setModal('client')} className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-teal-700"><Plus size={14} /> Nuevo Cliente</button>
          </div>
        }
      />

      <FilterBar>
        <FilterSearch value={search} onChange={setSearch} placeholder="Buscar cliente o RUC" />
        <FilterSelect label="Ciudad" icon={MapPin} value={city} onChange={setCity} options={[{ value: 'todas', label: 'Todas' }, ...cities.map((c) => ({ value: c, label: c }))]} />
        <FilterSelect label="Sector" icon={Building2} value={sector} onChange={setSector} options={[{ value: 'todos', label: 'Todos' }, ...sectors.map((s) => ({ value: s, label: s }))]} />
        <FilterSelect label="Contrato" icon={FileText} value={contractStatus} onChange={setContractStatus} options={[{ value: 'todos', label: 'Todos' }, { value: 'activo', label: 'Activos' }, { value: 'por_vencer', label: 'Por vencer' }]} />
        <FilterActions active={filtersActive} count={filtered.length} label="clientes" onClear={clearFilters} />
      </FilterBar>

      <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <Panel title="Cartera de clientes" subtitle="Seleccione un cliente para ver su detalle" className="h-fit">
          <div className="space-y-2">
            {filtered.length === 0 && <EmptyState text="No se encontraron clientes con esos filtros." />}
            {filtered.map((c) => {
              const cSites = sites.filter((s) => s.clientId === c.id);
              const active = selected?.id === c.id;
              return (
                <button key={c.id} type="button" onClick={() => { setClientId(c.id); setDocContractId(''); }} className={`w-full rounded-xl border p-3 text-left transition ${active ? 'border-teal-300 bg-teal-50/70' : 'border-slate-200 hover:border-teal-200 hover:bg-slate-50'}`}>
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
            <Panel title={selected.name} subtitle={`${selected.sector} · Contacto: ${selected.contactName} · ${selected.contactEmail}${selected.phone ? ` · ${selected.phone}` : ''}`} action={<StatusBadge status="activo" />}>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Contratos</p><p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">{num(selectedContracts.length)}</p></div>
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Valor mensual</p><p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">{money(selectedContracts.reduce((s, c) => s + c.monthlyValue, 0), 0)}</p></div>
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] text-slate-500">Auxiliares asignados</p><p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">{num(auxCount)}</p></div>
              </div>
            </Panel>

            <Panel title="Contratos" subtitle="Duración, vigencia y valor mensual" action={
              <button type="button" onClick={openContractModal} className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-100"><Plus size={14} /> Nuevo Contrato</button>
            }>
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
                      <p><span className="text-slate-400">Plazo:</span> {num(c.years)} año(s) · {num(c.siteIds.length)} sede(s)</p>
                    </div>
                  </div>
                ))}
                {selectedContracts.length === 0 && <EmptyState text="Este cliente aún no tiene contratos. Use «+ Nuevo Contrato» para registrar el primero." />}
              </div>
            </Panel>

            <Panel title="Documentos y Anexos del Contrato" subtitle="Archivos contractuales cargados en la cartera" action={
              <button type="button" disabled={!docContract} onClick={() => setModal('doc')} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white enabled:hover:bg-slate-700 disabled:opacity-40"><FileUp size={14} /> Subir Contrato / Anexo</button>
            }>
              {docContract ? (
                <>
                  {selectedContracts.length > 1 && (
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Contrato</span>
                      <select value={docContract.id} onChange={(e) => setDocContractId(e.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100">
                        {selectedContracts.map((c) => <option key={c.id} value={c.id}>{c.id.toUpperCase()}</option>)}
                      </select>
                    </div>
                  )}
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse">
                      <thead><tr><Th>Documento</Th><Th>Tipo</Th><Th>Peso</Th><Th>Fecha de subida</Th><Th>Usuario</Th><Th right>Acción</Th></tr></thead>
                      <tbody>
                        {contractDocs.map((d) => (
                          <tr key={d.id} className="hover:bg-slate-50/70">
                            <Td><span className="flex items-center gap-2"><FileText size={15} className="shrink-0 text-teal-600" /><span className="font-medium text-slate-800">{d.name}</span></span></Td>
                            <Td><span className="text-xs">{d.type}</span></Td>
                            <Td className="text-xs tabular-nums">{num(d.sizeKb)} KB</Td>
                            <Td className="whitespace-nowrap text-xs">{formatDateTime(d.uploadedAt)}</Td>
                            <Td className="text-xs">{d.uploadedBy}</Td>
                            <Td right><button type="button" onClick={() => { setPreview(d); setModal('preview'); }} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-teal-700 hover:border-teal-300 hover:bg-teal-50">Vista previa</button></Td>
                          </tr>
                        ))}
                        {contractDocs.length === 0 && <tr><Td colSpan={6}><EmptyState text="Aún no hay documentos para este contrato." /></Td></tr>}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : <EmptyState text="Registre un contrato para poder adjuntar documentos y anexos." />}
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

      {/* Alta de cliente corporativo */}
      <Modal open={modal === 'client'} onClose={() => setModal(null)} title="Nuevo cliente corporativo" subtitle="Se crea de inmediato en la cartera junto a su sede inicial" wide footer={
        <>
          <button type="button" onClick={() => setModal(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600">Cancelar</button>
          <button type="button" onClick={saveClient} disabled={!clientForm.name.trim() || !clientForm.ruc.trim()} className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white enabled:hover:bg-teal-700 disabled:opacity-40">Guardar cliente</button>
        </>
      }>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className={labelClass}>Razón social</span><input className={inputClass} value={clientForm.name} onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })} placeholder="Ej. Inversiones Costa Azul S.A." /></label>
          <label><span className={labelClass}>RUC</span><input className={inputClass} value={clientForm.ruc} onChange={(e) => setClientForm({ ...clientForm, ruc: e.target.value })} placeholder="0999999999001" /></label>
          <label><span className={labelClass}>Ciudad</span><select className={inputClass} value={clientForm.city} onChange={(e) => setClientForm({ ...clientForm, city: e.target.value as City })}>{cities.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label><span className={labelClass}>Sector / Industria</span><input className={inputClass} value={clientForm.sector} onChange={(e) => setClientForm({ ...clientForm, sector: e.target.value })} placeholder="Ej. Salud, Retail, Telecomunicaciones" /></label>
          <label><span className={labelClass}>Contacto</span><input className={inputClass} value={clientForm.contactName} onChange={(e) => setClientForm({ ...clientForm, contactName: e.target.value })} placeholder="Nombre del responsable" /></label>
          <label><span className={labelClass}>Email</span><input type="email" className={inputClass} value={clientForm.contactEmail} onChange={(e) => setClientForm({ ...clientForm, contactEmail: e.target.value })} placeholder="contacto@empresa.com" /></label>
          <label><span className={labelClass}>Teléfono</span><input className={inputClass} value={clientForm.phone} onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })} placeholder="09XXXXXXXX" /></label>
          <label><span className={labelClass}>Nombre de sede inicial</span><input className={inputClass} value={clientForm.siteName} onChange={(e) => setClientForm({ ...clientForm, siteName: e.target.value })} placeholder="Ej. Matriz Guayaquil" /></label>
          <label className="sm:col-span-2"><span className={labelClass}>Áreas / Pisos <span className="normal-case font-normal tracking-normal text-slate-400">(una por línea: Área | Piso)</span></span>
            <textarea rows={3} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" value={clientForm.areasText} onChange={(e) => setClientForm({ ...clientForm, areasText: e.target.value })} placeholder={'Recepción | Piso 1\nOficinas | Piso 2\nCafetería | Piso 3'} />
          </label>
        </div>
      </Modal>

      {/* Alta de contrato */}
      <Modal open={modal === 'contract'} onClose={() => setModal(null)} title="Nuevo contrato" subtitle={`Se asocia al cliente ${selected?.name ?? ''}`} footer={
        <>
          <button type="button" onClick={() => setModal(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600">Cancelar</button>
          <button type="button" onClick={saveContract} disabled={!contractForm.code.trim() || contractForm.siteIds.length === 0 || contractForm.monthlyValue <= 0} className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white enabled:hover:bg-teal-700 disabled:opacity-40">Guardar contrato</button>
        </>
      }>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className={labelClass}>Código</span><input className={inputClass} value={contractForm.code} onChange={(e) => setContractForm({ ...contractForm, code: e.target.value })} /></label>
          <label><span className={labelClass}>Valor mensual (USD)</span><input type="number" min={0} className={inputClass} value={contractForm.monthlyValue || ''} onChange={(e) => setContractForm({ ...contractForm, monthlyValue: Number(e.target.value) })} placeholder="0.00" /></label>
          <label><span className={labelClass}>Vigencia inicio</span><input type="date" className={inputClass} value={contractForm.startDate} onChange={(e) => setContractForm({ ...contractForm, startDate: e.target.value, endDate: endFor(e.target.value, contractForm.years) })} /></label>
          <label><span className={labelClass}>Vigencia fin</span><input type="date" className={inputClass} value={contractForm.endDate} onChange={(e) => setContractForm({ ...contractForm, endDate: e.target.value })} /></label>
          <label className="sm:col-span-2"><span className={labelClass}>Plazo</span>
            <div className="flex gap-2">{([1, 2, 3] as const).map((years) => (
              <button key={years} type="button" onClick={() => setContractForm({ ...contractForm, years, endDate: endFor(contractForm.startDate, years) })} className={`flex-1 rounded-lg border py-2 text-xs font-semibold transition ${contractForm.years === years ? 'border-teal-400 bg-teal-50 text-teal-700' : 'border-slate-200 text-slate-600'}`}>{years} año(s)</button>
            ))}</div>
          </label>
          <label className="sm:col-span-2"><span className={labelClass}>Sedes asociadas</span>
            <div className="space-y-2 rounded-lg border border-slate-200 p-3">
              {selectedSites.map((s) => (
                <label key={s.id} className="flex items-center gap-2 text-sm text-slate-700">
                  <input type="checkbox" checked={contractForm.siteIds.includes(s.id)} onChange={(e) => setContractForm({ ...contractForm, siteIds: e.target.checked ? [...contractForm.siteIds, s.id] : contractForm.siteIds.filter((id) => id !== s.id) })} className="h-4 w-4 accent-teal-600" />
                  {s.name} <span className="text-[11px] text-slate-400">{s.city}</span>
                </label>
              ))}
              {selectedSites.length === 0 && <span className="text-xs text-slate-500">El cliente aún no tiene sedes.</span>}
            </div>
          </label>
        </div>
      </Modal>

      {/* Subida de documento / anexo */}
      <Modal open={modal === 'doc'} onClose={() => setModal(null)} title="Subir Contrato / Anexo" subtitle={`Contrato ${docContract?.id.toUpperCase() ?? ''} · ${selected?.name ?? ''}`} footer={
        <>
          <button type="button" onClick={() => setModal(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600">Cancelar</button>
          <button type="button" onClick={saveDocument} disabled={!docForm.name.trim()} className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white enabled:hover:bg-teal-700 disabled:opacity-40"><Upload size={13} className="mr-1 inline" /> Adjuntar documento</button>
        </>
      }>
        <div className="space-y-4">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); takeFile(e.dataTransfer.files); }}
            className={`rounded-xl border-2 border-dashed p-6 text-center transition ${dragging ? 'border-teal-400 bg-teal-50' : 'border-slate-200 bg-slate-50'}`}
          >
            <Upload size={22} className="mx-auto text-teal-600" />
            <p className="mt-2 text-sm font-medium text-slate-700">Arrastre el archivo aquí o selecciónelo</p>
            <p className="mt-1 text-[11px] text-slate-500">Simulación: no se envía ningún archivo a un servidor.</p>
            <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:border-teal-400">
              Seleccionar archivo
              <input type="file" className="hidden" onChange={(e) => takeFile(e.target.files)} />
            </label>
            {docForm.file && <p className="mt-2 text-[11px] font-medium text-teal-700">{docForm.file.name} · {num(Math.max(1, Math.round(docForm.file.size / 1024)))} KB</p>}
          </div>
          <label><span className={labelClass}>Nombre del archivo</span><input className={inputClass} value={docForm.name} onChange={(e) => setDocForm({ ...docForm, name: e.target.value })} placeholder="Contrato_Marco_2026.pdf" /></label>
          <label><span className={labelClass}>Tipo de documento</span><select className={inputClass} value={docForm.type} onChange={(e) => setDocForm({ ...docForm, type: e.target.value as ContractDocType })}>{DOC_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label><span className={labelClass}>Resumen / nota</span><textarea rows={2} className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" value={docForm.summary} onChange={(e) => setDocForm({ ...docForm, summary: e.target.value })} placeholder="Descripción ilustrativa del contenido" /></label>
        </div>
      </Modal>

      {/* Vista previa ilustrativa */}
      <Modal open={modal === 'preview'} onClose={() => setModal(null)} title="Vista previa del documento" subtitle={preview?.name} wide footer={
        <button type="button" onClick={() => setModal(null)} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white">Cerrar</button>
      }>
        {preview && (
          <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center justify-between border-b-2 border-teal-600 pb-3">
              <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-600 text-sm font-bold text-white">L</span><div><p className="text-xs font-bold text-slate-900">LimpiaPro</p><p className="text-[9px] text-slate-500">Gestión integral de limpieza</p></div></div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Documento · Demo</span>
            </div>
            <p className="mt-6 text-center text-[10px] font-semibold uppercase tracking-widest text-teal-700">{preview.type}</p>
            <h3 className="mt-1 text-center text-lg font-semibold text-slate-900">{selected?.name}</h3>
            <p className="mt-1 text-center text-[11px] text-slate-500">Contrato {docContract?.id.toUpperCase()} · {preview.name}</p>
            <div className="mt-6 grid grid-cols-3 gap-3 rounded-lg bg-slate-50 p-3 text-[10px]">
              <div><p className="text-slate-400">Fecha de subida</p><p className="font-semibold text-slate-700">{formatDate(preview.uploadedAt)}</p></div>
              <div><p className="text-slate-400">Peso</p><p className="font-semibold text-slate-700 tabular-nums">{num(preview.sizeKb)} KB</p></div>
              <div><p className="text-slate-400">Usuario</p><p className="font-semibold text-slate-700">{preview.uploadedBy}</p></div>
            </div>
            <div className="mt-6 space-y-3 text-[11px] leading-relaxed text-slate-600">
              <p className="font-semibold text-slate-800">Resumen del contenido</p>
              <p>{preview.summary}</p>
              <div className="space-y-1.5 border-t border-slate-100 pt-3">
                <p>1. Alcance de los servicios y áreas contratadas.</p>
                <p>2. Frecuencias, jornadas y responsabilidades operativas.</p>
                <p>3. Vigencia, valor mensual y condiciones de renovación.</p>
              </div>
            </div>
            <div className="mt-8 flex justify-between border-t border-slate-100 pt-3 text-[9px] text-slate-400"><span>Documento simulado para demostración</span><span>LimpiaPro · Ecuador</span></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
