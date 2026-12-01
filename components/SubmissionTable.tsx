import Link from "next/link";
import { Badge } from "./ui";
import { formatDate } from "@/lib/format";
import type { Submission } from "@/types";

/** Table of submissions for teachers, with a link to the evaluation page. */
export default function SubmissionTable({ submissions, showAssignment = true }: { submissions: Submission[]; showAssignment?: boolean }) {
  return (
    <div className="card overflow-x-auto p-0">
      <table className="table">
        <thead>
          <tr>
            <th>Student</th>
            {showAssignment && <th>Assignment</th>}
            <th>Submitted</th>
            <th>Status</th>
            <th>Marks</th>
            <th className="text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {submissions.map((s) => (
            <tr key={s._id}>
              <td>
                <p className="font-medium">{s.studentId?.name ?? "Deleted student"}</p>
                <p className="text-xs text-slate-500">{s.studentId?.className}</p>
              </td>
              {showAssignment && <td>{s.assignmentId?.title}</td>}
              <td className="text-slate-600">{formatDate(s.submittedAt)}</td>
              <td><Badge status={s.status} /></td>
              <td>{s.marksObtained != null ? `${s.marksObtained} / ${s.assignmentId?.totalMarks}` : "—"}</td>
              <td className="text-right">
                <Link href={`/teacher/submissions/${s._id}`} className="btn-secondary px-3 py-1 whitespace-nowrap">
                  {s.status === "graded" ? "Review" : "Evaluate"}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
