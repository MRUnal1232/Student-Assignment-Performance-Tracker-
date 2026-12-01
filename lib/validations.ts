import { z } from "zod";

// Shared by the forms (React Hook Form) and the API route handlers.

const email = z.string().trim().toLowerCase().email("Enter a valid email address");
const name = z.string().trim().min(2, "Name must be at least 2 characters").max(80);
const password = z.string().min(6, "Password must be at least 6 characters").max(100);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name,
  email,
  password,
  className: z.string().trim().min(1, "Select your class"),
});

const userFields = z.object({
  name,
  email,
  role: z.enum(["admin", "teacher", "student"], { error: "Select a role" }),
  className: z.string().trim(),
  isActive: z.boolean(),
});

const studentNeedsClass = (d: { role?: string; className?: string }) => d.role !== "student" || !!d.className;
const classError = { message: "Students must be assigned to a class", path: ["className"] };

export const userCreateSchema = userFields.extend({ password }).refine(studentNeedsClass, classError);

// On update the password is optional: leave it empty to keep the current one.
export const userUpdateSchema = userFields
  .extend({ password: password.or(z.literal("")) })
  .partial()
  .refine(studentNeedsClass, classError);

export const classSchema = z.object({
  className: z.string().trim().min(1, "Class name is required").max(20),
  section: z.string().trim().min(1, "Section is required").max(10),
  academicYear: z.string().trim().regex(/^\d{4}-\d{2}$/, "Use the format 2026-27"),
  classTeacherId: z.string(), // "" means no class teacher
});

export const assignmentSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(5000),
  subject: z.string().trim().min(2, "Subject is required").max(60),
  className: z.string().trim().min(1, "Select a class"),
  dueDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Pick a valid due date"),
  totalMarks: z
    .number({ error: "Enter total marks" })
    .int("Total marks must be a whole number")
    .min(1, "Total marks must be at least 1")
    .max(1000, "Total marks cannot exceed 1000"),
  allowResubmission: z.boolean(),
});

export const submissionSchema = z.object({
  assignmentId: z.string().min(1),
  answer: z.string().trim().min(1, "Answer cannot be empty").max(20000),
});

export const answerSchema = submissionSchema.pick({ answer: true });

export const gradeSchema = z.object({
  marksObtained: z.number({ error: "Enter marks" }).min(0, "Marks cannot be negative"),
  teacherFeedback: z.string().trim().max(2000),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type UserCreateInput = z.infer<typeof userCreateSchema>;
export type ClassInput = z.infer<typeof classSchema>;
export type AssignmentInput = z.infer<typeof assignmentSchema>;
export type GradeInput = z.infer<typeof gradeSchema>;
