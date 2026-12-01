import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const classSchema = new Schema({
  className: { type: String, required: true, trim: true }, // e.g. "10"
  section: { type: String, required: true, trim: true }, // e.g. "A"
  classTeacherId: { type: Schema.Types.ObjectId, ref: "User", default: null },
  academicYear: { type: String, required: true, trim: true }, // e.g. "2026-27"
});

classSchema.index({ className: 1, section: 1 }, { unique: true });

export type ClassDoc = InferSchemaType<typeof classSchema>;

export const ClassModel = (models.Class as Model<ClassDoc>) || model<ClassDoc>("Class", classSchema);

// The label stored on users and assignments, e.g. "10-A".
export const classLabel = (c: { className: string; section: string }) => `${c.className}-${c.section}`;

/** Checks that a label such as "10-A" matches a class in the database. */
export async function classExists(label: string) {
  const i = label.lastIndexOf("-");
  if (i <= 0) return false;
  return !!(await ClassModel.exists({ className: label.slice(0, i), section: label.slice(i + 1) }));
}
