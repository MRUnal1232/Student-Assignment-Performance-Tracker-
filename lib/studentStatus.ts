import type { Assignment } from "@/types";

export type StudentStatus = "pending" | "missed" | "submitted" | "late" | "graded";

/** What an assignment looks like from the student's side. */
export function studentStatus(a: Assignment): StudentStatus {
  if (a.mySubmission) return a.mySubmission.status;
  return new Date(a.dueDate).getTime() < Date.now() ? "missed" : "pending";
}
