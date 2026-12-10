import { handler, json, requireAuth } from "@/lib/api";
import { User } from "@/models/User";
import { ClassModel } from "@/models/Class";
import { Assignment } from "@/models/Assignment";
import { Submission } from "@/models/Submission";

type StatusRow = { _id: string; count: number };

/** Turns [{ _id: "graded", count: 3 }, ...] into { submitted, late, graded }. */
function toStatusCounts(rows: StatusRow[]) {
  const counts = { submitted: 0, late: 0, graded: 0 };
  for (const r of rows) if (r._id in counts) counts[r._id as keyof typeof counts] = r.count;
  return counts;
}

// Dashboard numbers (and chart data) for the logged-in user's role.
export const GET = handler(async () => {
  const me = await requireAuth();

  if (me.role === "admin") {
    // All queries run at the same time, so the page waits for one round trip, not eight.
    const [students, teachers, inactive, classes, assignments, submissions, byStatus, byClass] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "teacher" }),
      User.countDocuments({ isActive: false }),
      ClassModel.countDocuments(),
      Assignment.countDocuments(),
      Submission.countDocuments(),
      Submission.aggregate<StatusRow>([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      User.aggregate<{ _id: string; count: number }>([
        { $match: { role: "student", className: { $ne: "" } } },
        { $group: { _id: "$className", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);
    return json({
      stats: { students, teachers, inactive, classes, assignments, submissions },
      statusCounts: toStatusCounts(byStatus),
      studentsPerClass: byClass.map((c) => ({ label: c._id, value: c.count })),
    });
  }

  if (me.role === "teacher") {
    const mine = await Assignment.find({ teacherId: me.id }).select("_id dueDate").lean();
    const ids = mine.map((a) => a._id);
    const byStatus = await Submission.aggregate<StatusRow>([
      { $match: { assignmentId: { $in: ids } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const statusCounts = toStatusCounts(byStatus);
    const submissions = statusCounts.submitted + statusCounts.late + statusCounts.graded;
    const toGrade = statusCounts.submitted + statusCounts.late;
    const active = mine.filter((a) => a.dueDate.getTime() > Date.now()).length;
    return json({ stats: { assignments: mine.length, active, submissions, toGrade }, statusCounts });
  }

  // Student: load assignments and own submissions at the same time.
  const [assignments, submissions] = await Promise.all([
    Assignment.find({ className: me.className }).select("_id title dueDate totalMarks").lean(),
    Submission.find({ studentId: me.id }).select("assignmentId status marksObtained submittedAt").lean(),
  ]);
  const submittedIds = new Set(submissions.map((s) => String(s.assignmentId)));
  const pending = assignments.filter((a) => !submittedIds.has(String(a._id)) && a.dueDate.getTime() > Date.now()).length;

  const byId = new Map(assignments.map((a) => [String(a._id), a]));
  const graded = submissions
    .filter((s) => s.status === "graded" && s.marksObtained != null)
    .sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime());
  const scores = graded.map((s) => {
    const a = byId.get(String(s.assignmentId));
    return { label: a?.title ?? "Assignment", value: Math.round((s.marksObtained! / (a?.totalMarks ?? 1)) * 100) };
  });
  const average = scores.length ? Math.round(scores.reduce((sum, s) => sum + s.value, 0) / scores.length) : null;

  return json({
    stats: { assignments: assignments.length, pending, submitted: submissions.length, graded: graded.length, average },
    scores,
  });
});
