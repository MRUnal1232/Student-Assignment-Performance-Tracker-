import { ApiError } from "./api";
import { Assignment } from "@/models/Assignment";
import type { SessionUser } from "@/types";

/**
 * Loads an assignment and checks the user may see it:
 * admins see all, teachers see their own, students see their class's.
 */
export async function getAssignmentFor(user: SessionUser, assignmentId: string) {
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) throw new ApiError(404, "Assignment not found");

  const allowed =
    user.role === "admin" ||
    (user.role === "teacher" && String(assignment.teacherId) === user.id) ||
    (user.role === "student" && assignment.className === user.className);
  if (!allowed) throw new ApiError(403, "You do not have access to this assignment");

  return assignment;
}

/** Only the teacher who created the assignment (or an admin) can change it. */
export function canManageAssignment(user: SessionUser, teacherId: unknown) {
  return user.role === "admin" || (user.role === "teacher" && String(teacherId) === user.id);
}
