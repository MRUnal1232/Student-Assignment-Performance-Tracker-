import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-4xl font-bold text-slate-900">404</h1>
      <p className="text-slate-500">This page does not exist.</p>
      <Link href="/" className="btn-primary">
        Go home
      </Link>
    </div>
  );
}
