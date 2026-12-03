import { useState } from 'react';

export interface BarValue { label: string; value: number; color: string }
export interface BarRow { label: string; sub?: string; values: BarValue[] }
export interface BarGroup { label: string; values: BarValue[] }

/** Barras horizontales agrupadas con cifras alineadas a la derecha. */
export function HBarChart({ rows, max = 100, suffix = '%', detail }: { rows: BarRow[]; max?: number; suffix?: string; detail?: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const width = 440;
  const rowHeight = 48;
  const labelWidth = 108;
  const valueWidth = 58;
  const barMax = width - labelWidth - valueWidth;
  const height = Math.max(rows.length * rowHeight + 8, 72);

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label={detail ?? 'Gráfico de barras horizontales'}>
        {rows.map((row, i) => {
          const y = i * rowHeight + 10;
          return (
            <g key={`${row.label}-${i}`}>
              <text x={0} y={y + 12} className="fill-slate-700 text-[11px] font-semibold">{row.label}</text>
              {row.sub && <text x={0} y={y + 27} className="fill-slate-400 text-[9px]">{row.sub}</text>}
              {row.values.map((v, j) => {
                const barWidth = Math.max(2, Math.min(barMax, (v.value / Math.max(1, max)) * barMax));
                const barY = y + j * 16;
                const tooltip = `${row.label} · ${v.label}: ${v.value}${suffix}`;
                return (
                  <g key={v.label} onMouseEnter={() => setHover(tooltip)} onMouseLeave={() => setHover(null)}>
                    <rect x={labelWidth} y={barY} width={barWidth} height={12} rx={6} className={v.color} opacity={hover && !tooltip.includes(v.label) ? 0.55 : 1} />
                    <title>{tooltip}</title>
                  </g>
                );
              })}
              <text x={width} y={y + 20} textAnchor="end" className="fill-slate-900 text-[11px] font-semibold tabular-nums">
                {row.values.map((v) => `${v.value}${suffix}`).join(' · ')}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        {rows[0]?.values.map((v) => <span key={v.label} className="inline-flex items-center gap-1.5 text-[11px] text-slate-500"><span className={`h-2 w-2 rounded-full ${v.color.replace('fill-', 'bg-')}`} />{v.label}</span>)}
      </div>
      <p className="mt-1.5 text-[11px] text-slate-500">{hover ?? detail ?? 'Pase el cursor sobre una barra para ver el detalle.'}</p>
    </div>
  );
}

/** Gráfico de dona (SVG ring chart) con cifra central. */
export function DonutChart({ segments, centerValue, centerLabel, detail }: {
  segments: { label: string; value: number; color: string }[];
  centerValue: string;
  centerLabel: string;
  detail?: string;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 160 160" className="h-40 w-40 shrink-0" role="img" aria-label={detail ?? 'Gráfico de dona'}>
        <g transform="rotate(-90 80 80)">
          <circle cx={80} cy={80} r={radius} fill="none" strokeWidth={16} className="stroke-slate-100" />
          {segments.map((s) => {
            const length = total ? (s.value / total) * circumference : 0;
            const visible = Math.max(0, length - (length > 4 ? 2 : 0));
            const dash = `${visible} ${circumference - visible}`;
            const dashOffset = -offset;
            offset += length;
            const tooltip = `${s.label}: ${s.value} (${total ? Math.round((s.value / total) * 100) : 0}%)`;
            return (
              <circle
                key={s.label}
                cx={80} cy={80} r={radius} fill="none" strokeWidth={16}
                strokeDasharray={dash} strokeDashoffset={dashOffset}
                className={`${s.color} cursor-pointer transition-opacity`}
                opacity={hover && !tooltip.startsWith(s.label) ? 0.45 : 1}
                onMouseEnter={() => setHover(tooltip)}
                onMouseLeave={() => setHover(null)}
              >
                <title>{tooltip}</title>
              </circle>
            );
          })}
        </g>
        <text x={80} y={78} textAnchor="middle" className="fill-slate-900 text-[20px] font-bold tabular-nums">{centerValue}</text>
        <text x={80} y={95} textAnchor="middle" className="fill-slate-500 text-[9px] font-medium">{centerLabel}</text>
      </svg>
      <div className="mt-3 grid w-full grid-cols-2 gap-x-3 gap-y-1.5">
        {segments.map((s) => (
          <div key={s.label} className="flex items-center justify-between gap-1 text-[11px]">
            <span className="flex min-w-0 items-center gap-1.5 text-slate-500"><span className={`h-2 w-2 shrink-0 rounded-full ${s.color.replace('stroke-', 'bg-')}`} /><span className="truncate">{s.label}</span></span>
            <span className="font-semibold text-slate-700 tabular-nums">{s.value}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-center text-[11px] text-slate-500">{hover ?? detail ?? 'Pase el cursor sobre un segmento para ver el detalle.'}</p>
    </div>
  );
}

/** Barras verticales agrupadas, útiles para comparar dos series por día/vendedor. */
export function VBarChart({ groups, suffix = '', detail }: { groups: BarGroup[]; suffix?: string; detail?: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const width = 440;
  const height = 180;
  const baseline = 148;
  const plotHeight = 118;
  const max = Math.max(1, ...groups.flatMap((g) => g.values.map((v) => v.value)));
  const slot = (width - 44) / Math.max(1, groups.length);

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label={detail ?? 'Gráfico de barras verticales'}>
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={36} x2={width - 4} y1={baseline - plotHeight * t} y2={baseline - plotHeight * t} className="stroke-slate-100" />
            <text x={30} y={baseline - plotHeight * t + 3} textAnchor="end" className="fill-slate-400 text-[9px] tabular-nums">{Math.round(max * t)}</text>
          </g>
        ))}
        {groups.map((group, i) => {
          const barWidth = Math.min(16, slot / (group.values.length + 1.2));
          const startX = 40 + i * slot + slot / 2 - (group.values.length * barWidth) / 2;
          return (
            <g key={group.label}>
              {group.values.map((v, j) => {
                const barHeight = Math.max(2, (v.value / max) * plotHeight);
                const tooltip = `${group.label} · ${v.label}: ${v.value}${suffix}`;
                return (
                  <g key={v.label} onMouseEnter={() => setHover(tooltip)} onMouseLeave={() => setHover(null)}>
                    <rect x={startX + j * barWidth} y={baseline - barHeight} width={barWidth - 2} height={barHeight} rx={3} className={v.color} opacity={hover && !tooltip.includes(v.label) ? 0.55 : 1} />
                    <title>{tooltip}</title>
                  </g>
                );
              })}
              <text x={40 + i * slot + slot / 2} y={baseline + 16} textAnchor="middle" className="fill-slate-500 text-[10px] font-medium">{group.label}</text>
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
        {groups[0]?.values.map((v) => <span key={v.label} className="inline-flex items-center gap-1.5 text-[11px] text-slate-500"><span className={`h-2 w-2 rounded-full ${v.color.replace('fill-', 'bg-')}`} />{v.label}</span>)}
      </div>
      <p className="mt-1.5 text-[11px] text-slate-500">{hover ?? detail ?? 'Pase el cursor sobre una barra para ver el detalle.'}</p>
    </div>
  );
}

/** Embudo escalonado con tasa de conversión entre etapas. */
export function FunnelChart({ stages, detail }: { stages: { label: string; value: number; color: string }[]; detail?: string }) {
  const width = 440;
  const rowHeight = 48;
  const max = Math.max(1, ...stages.map((s) => s.value));
  const height = stages.length * rowHeight;

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label={detail ?? 'Embudo de conversión'}>
        {stages.map((s, i) => {
          const barWidth = 110 + (s.value / max) * 280;
          const x = (width - barWidth) / 2;
          const y = i * rowHeight + 8;
          const previous = i > 0 ? stages[i - 1].value : 0;
          const rate = i > 0 && previous ? Math.round((s.value / previous) * 100) : null;
          return (
            <g key={s.label}>
              {rate !== null && <text x={width / 2} y={y - 1} textAnchor="middle" className="fill-slate-500 text-[9px] font-semibold">↓ {rate}% desde etapa anterior</text>}
              <rect x={x} y={y} width={barWidth} height={29} rx={7} className={s.color}>
                <title>{`${s.label}: ${s.value} leads`}</title>
              </rect>
              <text x={width / 2} y={y + 19} textAnchor="middle" className="fill-white text-[11px] font-semibold">{s.label} · {s.value}</text>
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-[11px] text-slate-500">{detail ?? 'La tasa entre etapas se calcula sobre el número de leads.'}</p>
    </div>
  );
}
