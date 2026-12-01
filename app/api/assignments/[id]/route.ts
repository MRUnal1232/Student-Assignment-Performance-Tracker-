import { ApiError, assertObjectId, handler, json, requireAuth } from "@/lib/api";
import { canManageAssignment, getAssignmentFor } from "@/lib/access";
import { deleteAssignmentWithSubmissions } from "@/lib/cascade";
import { assignmentSchema } from "@/lib/validations";
import { Submission } from "@/models/Submission";
import { classExists } from "@/models/Class";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  assertObjectId(id, "assignment id");
  const me = await requireAuth();

  const assignment = await getAssignmentFor(me, id);
  await assignment.populate("teacherId", "name");

  const mySubmission =
    me.role === "student" ? await Submission.findOne({ assignmentId: id, studentId: me.id }).lean() : undefined;

  return json({ assignment, mySubmission });
});

export const PUT = handler(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  assertObjectId(id, "assignment id");
  const me = await requireAuth("teacher", "admin");

  const assignment = await getAssignmentFor(me, id);
  if (!canManageAssignment(me, assignment.teacherId)) throw new ApiError(403, "Only the assignment's teacher can edit it");

  const data = assignmentSchema.parse(await req.json());
  if (!(await classExists(data.className))) throw new ApiError(400, "Selected class does not exist");

  // Do not let total marks drop below marks already given.
  const highest = await Submission.findOne({ assignmentId: id, marksObtained: { $ne: null } })
    .sort({ marksObtained: -1 })
    .lean();
  if (highest?.marksObtained != null && data.totalMarks < highest.marksObtained) {
    throw new ApiError(400, `Total marks cannot be lower than an already given mark (${highest.marksObtained})`);
  }

  assignment.set({ ...data, dueDate: new Date(data.dueDate) });
  await assignment.save();
  return json({ message: "Assignment updated", assignment });
});

export const DELETE = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  assertObjectId(id, "assignment id");
  const me = await requireAuth("teacher", "admin");

  const assignment = await getAssignmentFor(me, id);
  if (!canManageAssignment(me, assignment.teacherId)) throw new ApiError(403, "Only the assignment's teacher can delete it");

  await deleteAssignmentWithSubmissions(id);
  return json({ message: "Assignment and its submissions deleted" });
});
