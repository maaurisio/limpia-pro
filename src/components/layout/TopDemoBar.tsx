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
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 xl:px-6">
        <div className="flex shrink-0 items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-400 text-slate-950"><Sparkles size={15} /></span>
          <p className="whitespace-nowrap text-sm font-semibold tracking-tight">LimpiaPro <span className="text-teal-400">Demo</span></p>
        </div>

        <div role="group" aria-label="Cambiar rol en vivo" className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-1.5">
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
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition ${active ? 'bg-teal-400 text-slate-950 shadow-sm' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'}`}
              >
                <Icon size={13} className="hidden xl:block" />
                {meta.short}
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 ring-1 ring-inset ring-white/10 md:inline-flex">
            <Info size={12} /> Demo · Datos Simulados
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-teal-400 hover:text-teal-300"
          >
            <RotateCcw size={13} /> Reiniciar
          </button>
        </div>
      </div>
    </header>
  );
}
