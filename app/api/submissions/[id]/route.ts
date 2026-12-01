import { ApiError, assertObjectId, handler, json, requireAuth } from "@/lib/api";
import { canManageAssignment } from "@/lib/access";
import { answerSchema, gradeSchema } from "@/lib/validations";
import { Assignment } from "@/models/Assignment";
import { Submission } from "@/models/Submission";
import type { SessionUser } from "@/types";

type Ctx = { params: Promise<{ id: string }> };

/** Loads a submission with its assignment and checks the user may access it. */
async function loadSubmission(me: SessionUser, id: string) {
  assertObjectId(id, "submission id");
  const submission = await Submission.findById(id);
  if (!submission) throw new ApiError(404, "Submission not found");

  const assignment = await Assignment.findById(submission.assignmentId);
  if (!assignment) throw new ApiError(404, "Assignment for this submission no longer exists");

  const isOwner = me.role === "student" && String(submission.studentId) === me.id;
  const isTeacher = canManageAssignment(me, assignment.teacherId);
  if (!isOwner && !isTeacher) throw new ApiError(403, "You do not have access to this submission");

  return { submission, assignment, isOwner };
}

export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const me = await requireAuth();
  const { submission } = await loadSubmission(me, (await params).id);
  await submission.populate([
    { path: "assignmentId", select: "title description subject className dueDate totalMarks allowResubmission" },
    { path: "studentId", select: "name email className" },
  ]);
  return json({ submission });
});

// Teachers grade. Students may edit their answer until it is graded (if resubmission is allowed).
export const PUT = handler(async (req: Request, { params }: Ctx) => {
  const me = await requireAuth();
  const { submission, assignment, isOwner } = await loadSubmission(me, (await params).id);
  const body = await req.json();

  if (isOwner) {
    if (submission.status === "graded") throw new ApiError(409, "Graded submissions cannot be changed");
    if (!assignment.allowResubmission) throw new ApiError(409, "Resubmission is not allowed for this assignment");
    const { answer } = answerSchema.parse(body);
    const status = Date.now() > assignment.dueDate.getTime() ? "late" : "submitted";
    submission.set({ answer, status, submittedAt: new Date() });
  } else {
    const { marksObtained, teacherFeedback } = gradeSchema.parse(body);
    if (marksObtained > assignment.totalMarks) {
      throw new ApiError(400, `Marks cannot exceed the total of ${assignment.totalMarks}`);
    }
    submission.set({ marksObtained, teacherFeedback, status: "graded" });
  }

  await submission.save();
  return json({ message: isOwner ? "Answer updated" : "Submission graded", submission });
});

// Teachers/admins can delete any submission they manage; students only their own ungraded ones.
export const DELETE = handler(async (_req: Request, { params }: Ctx) => {
  const me = await requireAuth();
  const { submission, isOwner } = await loadSubmission(me, (await params).id);
  if (isOwner && submission.status === "graded") throw new ApiError(409, "Graded submissions cannot be deleted");

  await submission.deleteOne();
  return json({ message: "Submission deleted" });
});
