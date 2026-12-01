import type { QueryFilter } from "mongoose";
import { ApiError, assertObjectId, handler, json, requireAuth } from "@/lib/api";
import { getAssignmentFor } from "@/lib/access";
import { submissionSchema } from "@/lib/validations";
import { Assignment } from "@/models/Assignment";
import { Submission, type SubmissionDoc } from "@/models/Submission";

// GET /api/submissions?assignmentId=...&status=graded
export const GET = handler(async (req: Request) => {
  const me = await requireAuth();
  const params = new URL(req.url).searchParams;
  const filter: QueryFilter<SubmissionDoc> = {};

  // Students only ever see their own submissions.
  if (me.role === "student") filter.studentId = me.id;

  // Teachers only see submissions for assignments they created.
  if (me.role === "teacher") {
    const mine = await Assignment.find({ teacherId: me.id }).select("_id").lean();
    filter.assignmentId = { $in: mine.map((a) => a._id) };
  }

  const assignmentId = params.get("assignmentId");
  if (assignmentId) {
    assertObjectId(assignmentId, "assignment id");
    await getAssignmentFor(me, assignmentId); // 403 if not allowed
    filter.assignmentId = assignmentId;
  }

  const status = params.get("status");
  if (status === "submitted" || status === "late" || status === "graded") filter.status = status;

  const submissions = await Submission.find(filter)
    .populate("assignmentId", "title subject className dueDate totalMarks")
    .populate("studentId", "name email className")
    .sort({ submittedAt: -1 })
    .lean();

  return json({ submissions });
});

// A student submits (or resubmits) an answer for an assignment of their class.
export const POST = handler(async (req: Request) => {
  const me = await requireAuth("student");
  const { assignmentId, answer } = submissionSchema.parse(await req.json());
  assertObjectId(assignmentId, "assignment id");

  const assignment = await getAssignmentFor(me, assignmentId);
  const status = Date.now() > assignment.dueDate.getTime() ? "late" : "submitted";

  const existing = await Submission.findOne({ assignmentId, studentId: me.id });
  if (existing) {
    if (existing.status === "graded") throw new ApiError(409, "This assignment has already been graded");
    if (!assignment.allowResubmission) throw new ApiError(409, "You have already submitted this assignment");
    existing.set({ answer, status, submittedAt: new Date() });
    await existing.save();
    return json({ message: "Submission updated", submission: existing });
  }

  const submission = await Submission.create({ assignmentId, studentId: me.id, answer, status });
  return json({ message: status === "late" ? "Submitted (late)" : "Submitted", submission }, 201);
});
