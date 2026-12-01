// Shapes returned by the API, used by the frontend.

export type Role = "admin" | "teacher" | "student";
export type SubmissionStatus = "submitted" | "late" | "graded";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  className: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  className: string;
  isActive: boolean;
  createdAt: string;
}

export interface ClassItem {
  _id: string;
  className: string;
  section: string;
  academicYear: string;
  classTeacherId: { _id: string; name: string } | null;
  label: string;
  studentCount?: number;
}

export interface Assignment {
  _id: string;
  title: string;
  description: string;
  subject: string;
  className: string;
  teacherId: { _id: string; name: string } | string;
  dueDate: string;
  totalMarks: number;
  allowResubmission: boolean;
  createdAt: string;
  submissionCount?: number; // teacher view
  mySubmission?: Pick<Submission, "_id" | "status" | "marksObtained"> | null; // student view
}

export interface Submission {
  _id: string;
  assignmentId: Assignment;
  studentId: { _id: string; name: string; email: string; className: string };
  answer: string;
  submittedAt: string;
  status: SubmissionStatus;
  marksObtained: number | null;
  teacherFeedback: string;
}
