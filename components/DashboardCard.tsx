type Props = { label: string; value: string | number; hint?: string; color?: "indigo" | "emerald" | "amber" | "rose" };

const COLORS = {
  indigo: "bg-indigo-50 text-indigo-700",
  emerald: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  rose: "bg-rose-50 text-rose-700",
};

export default function DashboardCard({ label, value, hint, color = "indigo" }: Props) {
  return (
    <div className="card">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-2 inline-block rounded-lg px-2 text-3xl font-bold ${COLORS[color]}`}>{value}</p>
      {hint && <p className="mt-2 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
