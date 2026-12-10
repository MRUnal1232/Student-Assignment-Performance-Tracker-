// Lightweight charts made with plain SVG and Tailwind (no chart library needed).

export type Slice = { label: string; value: number; color: string };

/** Ring chart with a total in the middle and a legend beside it. `color` is a CSS colour. */
export function DonutChart({ data, centerLabel = "Total" }: { data: Slice[]; centerLabel?: string }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#eef2f7" strokeWidth="14" />
          {total > 0 &&
            data.map((d) => {
              const length = (d.value / total) * circumference;
              const circle = (
                <circle
                  key={d.label}
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={d.color}
                  strokeWidth="14"
                  strokeDasharray={`${Math.max(length - 1.5, 0)} ${circumference}`}
                  strokeDashoffset={-offset}
                  className="chart-draw"
                >
                  <title>{`${d.label}: ${d.value}`}</title>
                </circle>
              );
              offset += length;
              return circle;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-900">{total}</span>
          <span className="text-xs text-slate-500">{centerLabel}</span>
        </div>
      </div>
      <ul className="space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.label} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: d.color }} />
            <span className="text-slate-600">{d.label}</span>
            <span className="ml-auto pl-4 font-semibold text-slate-900">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Horizontal bars, one per item. Pass `suffix="%"` and `max={100}` for percentages. */
export function BarList({ data, max, suffix = "" }: { data: { label: string; value: number }[]; max?: number; suffix?: string }) {
  const top = max ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d) => {
        const pct = Math.min(100, (d.value / top) * 100);
        return (
          <li key={d.label}>
            <div className="mb-1 flex justify-between gap-3 text-sm">
              <span className="truncate text-slate-600">{d.label}</span>
              <span className="font-semibold text-slate-900">{d.value}{suffix}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div className={`bar-grow h-full rounded-full bg-gradient-to-r ${barColor(d.value, top, suffix)}`} style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// Scores are coloured by how good they are; plain counts use the brand colour.
function barColor(value: number, top: number, suffix: string) {
  if (suffix !== "%") return "from-indigo-500 to-violet-500";
  const pct = (value / top) * 100;
  if (pct >= 75) return "from-emerald-400 to-emerald-600";
  if (pct >= 50) return "from-amber-300 to-amber-500";
  return "from-rose-400 to-rose-600";
}

/** Circular progress for a single percentage, e.g. an average score. */
export function ProgressRing({ value, label }: { value: number | null; label: string }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const pct = value ?? 0;
  const color = pct >= 75 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#f43f5e";
  return (
    <div className="relative mx-auto h-40 w-40">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#eef2f7" strokeWidth="10" />
        {value != null && (
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${(pct / 100) * circumference} ${circumference}`}
            className="chart-draw"
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-slate-900">{value != null ? `${value}%` : "—"}</span>
        <span className="text-xs text-slate-500">{label}</span>
      </div>
    </div>
  );
}

/** Colours shared by the charts for submission statuses. */
export const STATUS_COLORS = { submitted: "#6366f1", late: "#f59e0b", graded: "#10b981" };
