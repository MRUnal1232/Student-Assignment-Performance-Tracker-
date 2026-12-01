import type { QueryFilter } from "mongoose";
import { ApiError, escapeRegex, handler, json, requireAuth } from "@/lib/api";
import { assignmentSchema } from "@/lib/validations";
import { Assignment, type AssignmentDoc } from "@/models/Assignment";
import { Submission } from "@/models/Submission";
import { classExists } from "@/models/Class";

// GET /api/assignments?q=essay&subject=English&className=10-A
export const GET = handler(async (req: Request) => {
  const me = await requireAuth();
  const params = new URL(req.url).searchParams;

  const filter: QueryFilter<AssignmentDoc> = {};
  if (me.role === "teacher") filter.teacherId = me.id;
  if (me.role === "student") filter.className = me.className;

  const className = params.get("className");
  if (className && me.role !== "student") filter.className = className;

  const subject = params.get("subject");
  if (subject) filter.subject = subject;

  const q = params.get("q")?.trim();
  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ title: regex }, { subject: regex }, { description: regex }];
  }

  const assignments = await Assignment.find(filter).populate("teacherId", "name").sort({ dueDate: 1 }).lean();
  const ids = assignments.map((a) => a._id);

  if (me.role === "student") {
    // Attach the student's own submission (if any) to each assignment.
    const mine = await Submission.find({ studentId: me.id, assignmentId: { $in: ids } })
      .select("assignmentId status marksObtained")
      .lean();
    const byAssignment = new Map(mine.map((s) => [String(s.assignmentId), s]));
    return json({
      assignments: assignments.map((a) => ({ ...a, mySubmission: byAssignment.get(String(a._id)) ?? null })),
    });
  }

  // Teachers and admins see how many submissions each assignment has.
  const counts = await Submission.aggregate<{ _id: unknown; count: number }>([
    { $match: { assignmentId: { $in: ids } } },
    { $group: { _id: "$assignmentId", count: { $sum: 1 } } },
  ]);
  const countById = new Map(counts.map((c) => [String(c._id), c.count]));
  return json({
    assignments: assignments.map((a) => ({ ...a, submissionCount: countById.get(String(a._id)) ?? 0 })),
  });
});

export const POST = handler(async (req: Request) => {
  const me = await requireAuth("teacher");
  const data = assignmentSchema.parse(await req.json());
  if (!(await classExists(data.className))) throw new ApiError(400, "Selected class does not exist");

  const assignment = await Assignment.create({ ...data, dueDate: new Date(data.dueDate), teacherId: me.id });
  return json({ message: "Assignment created", assignment }, 201);
});
