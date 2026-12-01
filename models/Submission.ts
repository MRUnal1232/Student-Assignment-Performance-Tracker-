import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const SUBMISSION_STATUSES = ["submitted", "late", "graded"] as const;

const submissionSchema = new Schema({
  assignmentId: { type: Schema.Types.ObjectId, ref: "Assignment", required: true },
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  answer: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
  status: { type: String, enum: SUBMISSION_STATUSES, default: "submitted" },
  marksObtained: { type: Number, default: null, min: 0 },
  teacherFeedback: { type: String, default: "" },
});

// One submission per student per assignment (resubmitting updates it).
submissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });

export type SubmissionDoc = InferSchemaType<typeof submissionSchema>;

export const Submission =
  (models.Submission as Model<SubmissionDoc>) || model<SubmissionDoc>("Submission", submissionSchema);
