import { handler, json, requireAuth } from "@/lib/api";
import { assertTeacher } from "@/lib/checks";
import { connectDB } from "@/lib/mongodb";
import { classSchema } from "@/lib/validations";
import { ClassModel, classLabel } from "@/models/Class";
import { User } from "@/models/User";

// Public, because the registration page needs the list of classes.
export const GET = handler(async () => {
  await connectDB();
  const classes = await ClassModel.find()
    .populate("classTeacherId", "name")
    .sort({ className: 1, section: 1 })
    .lean();

  const counts = await User.aggregate<{ _id: string; count: number }>([
    { $match: { role: "student" } },
    { $group: { _id: "$className", count: { $sum: 1 } } },
  ]);
  const countByLabel = new Map(counts.map((c) => [c._id, c.count]));

  return json({
    classes: classes.map((c) => ({ ...c, label: classLabel(c), studentCount: countByLabel.get(classLabel(c)) ?? 0 })),
  });
});

export const POST = handler(async (req: Request) => {
  await requireAuth("admin");
  const data = classSchema.parse(await req.json());
  await assertTeacher(data);

  const created = await ClassModel.create({ ...data, classTeacherId: data.classTeacherId || null });
  return json({ message: "Class created", class: created }, 201);
});
