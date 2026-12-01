import { handler, json, requireAuth } from "@/lib/api";
import { User } from "@/models/User";
import { ClassModel } from "@/models/Class";
import { Assignment } from "@/models/Assignment";
import { Submission } from "@/models/Submission";

// Dashboard numbers for the logged-in user's role.
export const GET = handler(async () => {
  const me = await requireAuth();

  if (me.role === "admin") {
    const [students, teachers, inactive, classes, assignments, submissions] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "teacher" }),
      User.countDocuments({ isActive: false }),
      ClassModel.countDocuments(),
      Assignment.countDocuments(),
      Submission.countDocuments(),
    ]);
    return json({ stats: { students, teachers, inactive, classes, assignments, submissions } });
  }

  if (me.role === "teacher") {
    const mine = await Assignment.find({ teacherId: me.id }).select("_id dueDate").lean();
    const ids = mine.map((a) => a._id);
    const [submissions, toGrade] = await Promise.all([
      Submission.countDocuments({ assignmentId: { $in: ids } }),
      Submission.countDocuments({ assignmentId: { $in: ids }, status: { $ne: "graded" } }),
    ]);
    const active = mine.filter((a) => a.dueDate.getTime() > Date.now()).length;
    return json({ stats: { assignments: mine.length, active, submissions, toGrade } });
  }

  // Student
  const assignments = await Assignment.find({ className: me.className }).select("_id dueDate totalMarks").lean();
  const submissions = await Submission.find({ studentId: me.id }).lean();
  const submittedIds = new Set(submissions.map((s) => String(s.assignmentId)));
  const pending = assignments.filter((a) => !submittedIds.has(String(a._id)) && a.dueDate.getTime() > Date.now()).length;

  const totals = new Map(assignments.map((a) => [String(a._id), a.totalMarks]));
  const graded = submissions.filter((s) => s.status === "graded" && s.marksObtained != null);
  const percentages = graded.map((s) => (s.marksObtained! / (totals.get(String(s.assignmentId)) ?? 1)) * 100);
  const average = percentages.length ? Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length) : null;

  return json({
    stats: { assignments: assignments.length, pending, submitted: submissions.length, graded: graded.length, average },
  });
});
