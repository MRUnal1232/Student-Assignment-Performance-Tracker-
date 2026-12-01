/**
 * Fills the database with demo data.
 * WARNING: it first deletes everything in the users, classes, assignments and submissions collections.
 * Run with: npm run seed
 */
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../lib/mongodb";
import { User } from "../models/User";
import { ClassModel } from "../models/Class";
import { Assignment } from "../models/Assignment";
import { Submission } from "../models/Submission";

process.loadEnvFile(".env.local");

const days = (n: number) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

async function main() {
  await connectDB();
  await Promise.all([User.deleteMany({}), ClassModel.deleteMany({}), Assignment.deleteMany({}), Submission.deleteMany({})]);
  await Promise.all([User.syncIndexes(), ClassModel.syncIndexes(), Assignment.syncIndexes(), Submission.syncIndexes()]);

  const hash = (p: string) => bcrypt.hash(p, 10);

  await User.create({ name: "Admin", email: "admin@school.com", password: await hash("admin123"), role: "admin" });

  const [priya, rahul] = await User.create([
    { name: "Priya Sharma", email: "priya@school.com", password: await hash("teacher123"), role: "teacher" },
    { name: "Rahul Verma", email: "rahul@school.com", password: await hash("teacher123"), role: "teacher" },
  ]);

  await ClassModel.create([
    { className: "10", section: "A", academicYear: "2026-27", classTeacherId: priya._id },
    { className: "10", section: "B", academicYear: "2026-27", classTeacherId: rahul._id },
  ]);

  const studentPassword = await hash("student123");
  const [aman, sneha] = await User.create([
    { name: "Aman Gupta", email: "aman@school.com", password: studentPassword, role: "student", className: "10-A" },
    { name: "Sneha Patil", email: "sneha@school.com", password: studentPassword, role: "student", className: "10-A" },
    { name: "Karan Mehta", email: "karan@school.com", password: studentPassword, role: "student", className: "10-B" },
  ]);

  const [algebra, essay] = await Assignment.create([
    {
      title: "Quadratic Equations Worksheet",
      description: "Solve the 10 quadratic equations from chapter 4 and show every step of your working.",
      subject: "Mathematics",
      className: "10-A",
      teacherId: priya._id,
      dueDate: days(5),
      totalMarks: 20,
    },
    {
      title: "Essay: My Favourite Scientist",
      description: "Write a 300 word essay about a scientist who inspires you and explain why.",
      subject: "English",
      className: "10-A",
      teacherId: priya._id,
      dueDate: days(-2),
      totalMarks: 10,
      allowResubmission: false,
    },
    {
      title: "Newton's Laws Lab Report",
      description: "Write up the trolley experiment from Monday's lab, including your results table.",
      subject: "Physics",
      className: "10-B",
      teacherId: rahul._id,
      dueDate: days(7),
      totalMarks: 25,
    },
  ]);

  await Submission.create([
    { assignmentId: algebra._id, studentId: aman._id, answer: "1) x = 2 or x = 3 ...", status: "submitted" },
    {
      assignmentId: essay._id,
      studentId: aman._id,
      answer: "Marie Curie inspires me because ...",
      submittedAt: days(-3),
      status: "graded",
      marksObtained: 8,
      teacherFeedback: "Well structured. Add more detail about her research next time.",
    },
    { assignmentId: essay._id, studentId: sneha._id, answer: "A. P. J. Abdul Kalam ...", submittedAt: days(-1), status: "late" },
  ]);

  console.log("Seed complete. Logins:");
  console.log("  admin@school.com / admin123");
  console.log("  priya@school.com / teacher123   (teacher, 10-A)");
  console.log("  aman@school.com  / student123   (student, 10-A)");
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
