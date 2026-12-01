import { ApiError, assertObjectId, handler, json, requireAuth } from "@/lib/api";
import { classSchema } from "@/lib/validations";
import { ClassModel, classLabel } from "@/models/Class";
import { User } from "@/models/User";
import { Assignment } from "@/models/Assignment";
import { assertTeacher } from "@/lib/checks";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handler(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  assertObjectId(id, "class id");
  await requireAuth("admin");
  const data = classSchema.parse(await req.json());
  await assertTeacher(data);

  const existing = await ClassModel.findById(id);
  if (!existing) throw new ApiError(404, "Class not found");

  const oldLabel = classLabel(existing);
  existing.set({ ...data, classTeacherId: data.classTeacherId || null });
  await existing.save();

  // Renaming a class moves its students and assignments along with it.
  const newLabel = classLabel(existing);
  if (newLabel !== oldLabel) {
    await User.updateMany({ className: oldLabel }, { className: newLabel });
    await Assignment.updateMany({ className: oldLabel }, { className: newLabel });
  }
  return json({ message: "Class updated", class: existing });
});

export const DELETE = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  assertObjectId(id, "class id");
  await requireAuth("admin");

  const existing = await ClassModel.findById(id);
  if (!existing) throw new ApiError(404, "Class not found");

  const label = classLabel(existing);
  const [students, assignments] = await Promise.all([
    User.countDocuments({ className: label }),
    Assignment.countDocuments({ className: label }),
  ]);
  if (students || assignments) {
    throw new ApiError(409, `Cannot delete: ${students} student(s) and ${assignments} assignment(s) still use this class`);
  }

  await existing.deleteOne();
  return json({ message: "Class deleted" });
});
