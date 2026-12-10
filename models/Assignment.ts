import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const assignmentSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    className: { type: String, required: true, trim: true }, // class label, e.g. "10-A"
    teacherId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    dueDate: { type: Date, required: true },
    totalMarks: { type: Number, required: true, min: 1 },
    allowResubmission: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Indexes make the common lookups fast: a teacher's assignments and a class's assignments, by due date.
assignmentSchema.index({ teacherId: 1, dueDate: 1 });
assignmentSchema.index({ className: 1, dueDate: 1 });

export type AssignmentDoc = InferSchemaType<typeof assignmentSchema>;

export const Assignment =
  (models.Assignment as Model<AssignmentDoc>) || model<AssignmentDoc>("Assignment", assignmentSchema);
