type Color = "indigo" | "emerald" | "amber" | "rose" | "violet" | "sky";
type Props = { label: string; value: string | number; hint?: string; color?: Color; icon?: React.ReactNode; delay?: number };

const COLORS: Record<Color, { icon: string; glow: string }> = {
  indigo: { icon: "from-indigo-500 to-indigo-600 shadow-indigo-200", glow: "bg-indigo-400" },
  emerald: { icon: "from-emerald-400 to-emerald-600 shadow-emerald-200", glow: "bg-emerald-400" },
  amber: { icon: "from-amber-400 to-orange-500 shadow-amber-200", glow: "bg-amber-400" },
  rose: { icon: "from-rose-400 to-rose-600 shadow-rose-200", glow: "bg-rose-400" },
  violet: { icon: "from-violet-500 to-fuchsia-500 shadow-violet-200", glow: "bg-violet-400" },
  sky: { icon: "from-sky-400 to-blue-500 shadow-sky-200", glow: "bg-sky-400" },
};

/** Coloured stat tile with an icon, used on every dashboard. */
export default function DashboardCard({ label, value, hint, color = "indigo", icon, delay = 0 }: Props) {
  const c = COLORS[color];
  return (
    <div className="card card-hover animate-fade-up relative overflow-hidden" style={{ animationDelay: `${delay}ms` }}>
      {/* soft coloured glow in the corner */}
      <div className={`pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full opacity-15 blur-2xl ${c.glow}`} />
      {icon && (
        <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md ${c.icon}`}>
          {icon}
        </div>
      )}
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
