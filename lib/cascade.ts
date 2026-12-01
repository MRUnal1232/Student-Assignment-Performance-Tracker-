import { Assignment } from "@/models/Assignment";
import { Submission } from "@/models/Submission";
import { ClassModel } from "@/models/Class";
import { User } from "@/models/User";

// Keeps related records consistent when something is deleted.

export async function deleteAssignmentWithSubmissions(assignmentId: string) {
  await Submission.deleteMany({ assignmentId });
  await Assignment.findByIdAndDelete(assignmentId);
}

export async function deleteUserWithRelatedData(userId: string) {
  const user = await User.findById(userId);
  if (!user) return;

  if (user.role === "student") {
    await Submission.deleteMany({ studentId: userId });
  }
  if (user.role === "teacher") {
    const assignments = await Assignment.find({ teacherId: userId }).select("_id");
    const ids = assignments.map((a) => a._id);
    await Submission.deleteMany({ assignmentId: { $in: ids } });
    await Assignment.deleteMany({ _id: { $in: ids } });
    await ClassModel.updateMany({ classTeacherId: userId }, { classTeacherId: null });
  }
  await user.deleteOne();
}
