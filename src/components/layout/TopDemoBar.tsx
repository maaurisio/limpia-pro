import { Info, RotateCcw, Sparkles } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';
import { ROLE_META, ROLE_ORDER } from '../../lib/roles';

export function TopDemoBar() {
  const { role, setRole, resetDemo } = useDemo();

  const handleReset = () => {
    if (window.confirm('¿Reiniciar la demostración? Se restaurarán todos los datos ficticios precargados.')) resetDemo();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900 text-white shadow-md">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 xl:px-6">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-500 text-slate-950"><Sparkles size={17} /></span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">LimpiaPro <span className="text-teal-400">Demo</span></p>
            <p className="hidden text-[10px] text-slate-400 sm:block">Gestión integral de limpieza · Ecuador</p>
          </div>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto" role="group" aria-label="Cambiar rol en vivo">
          <span className="hidden shrink-0 text-[11px] font-medium uppercase tracking-wide text-slate-400 lg:inline">Cambiar rol en vivo</span>
          {ROLE_ORDER.map((r) => {
            const meta = ROLE_META[r];
            const Icon = meta.icon;
            const active = role === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                title={meta.label}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${active ? 'bg-teal-400 text-slate-950 shadow-sm' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'}`}
              >
                <Icon size={14} />
                {meta.short}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-amber-400/10 px-2.5 py-1 text-[11px] font-medium text-amber-300 ring-1 ring-inset ring-amber-400/20 md:inline-flex">
            <Info size={12} /> Entorno de Demostración · Datos Simulados
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-teal-400 hover:text-teal-300"
          >
            <RotateCcw size={13} /> Reiniciar Demo
          </button>
        </div>
      </div>
    </header>
  );
}
