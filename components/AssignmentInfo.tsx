import { formatDate, isPastDue, timeLeft } from "@/lib/format";
import type { Assignment } from "@/types";

/** The full details of one assignment, shown to teachers and students. */
export default function AssignmentInfo({ assignment: a }: { assignment: Assignment }) {
  const teacher = typeof a.teacherId === "object" ? a.teacherId?.name : "";
  const overdue = isPastDue(a.dueDate);

  return (
    <div className="card">
      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-medium text-indigo-700">{a.subject}</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">Class {a.className}</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">{a.totalMarks} marks</span>
        {!a.allowResubmission && (
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-700">One submission only</span>
        )}
      </div>
      <p className="mt-4 whitespace-pre-wrap text-slate-700">{a.description}</p>
      <dl className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-slate-500">Deadline</dt>
          <dd className={`font-medium ${overdue ? "text-rose-600" : ""}`}>
            {formatDate(a.dueDate)} ({timeLeft(a.dueDate)})
          </dd>
        </div>
        {teacher && (
          <div>
            <dt className="text-slate-500">Teacher</dt>
            <dd className="font-medium">{teacher}</dd>
          </div>
        )}
        <div>
          <dt className="text-slate-500">Created</dt>
          <dd className="font-medium">{formatDate(a.createdAt)}</dd>
        </div>
      </dl>
    </div>
  );
}
