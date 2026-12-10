import { CheckIcon, ChartIcon, LogoIcon } from "./Icons";

const FEATURES = [
  "Teachers post assignments in seconds",
  "Students submit and track every deadline",
  "Marks and feedback in one place",
];

export default function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 p-4">
      {/* floating colour blobs in the background */}
      <div className="animate-float absolute -top-24 -left-24 h-80 w-80 rounded-full bg-fuchsia-500/30 blur-3xl" />
      <div className="animate-float absolute -right-20 -bottom-32 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl" style={{ animationDelay: "-4s" }} />

      <div className="animate-fade-up relative grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-indigo-950/50 md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-600 to-violet-600 p-10 text-white md:flex">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20"><LogoIcon /></span>
            <span className="font-semibold">Assignment Tracker</span>
          </div>
          <div>
            <h2 className="text-3xl leading-tight font-bold">Track every assignment. Celebrate every grade.</h2>
            <ul className="mt-6 space-y-3 text-sm text-indigo-100">
              {FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-2"><CheckIcon className="h-5 w-5 text-emerald-300" />{f}</li>
              ))}
            </ul>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 text-sm ring-1 ring-white/20">
            <ChartIcon className="h-8 w-8 text-amber-300" />
            <p>Dashboards with live charts for admins, teachers and students.</p>
          </div>
        </div>
        <div className="p-8 md:p-10">
          <p className="text-sm font-semibold text-indigo-600">Assignment & Performance Tracker</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 mb-6 text-sm text-slate-500">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
