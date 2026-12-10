import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const ROLES = ["admin", "teacher", "student"] as const;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false }, // bcrypt hash, hidden by default
    role: { type: String, enum: ROLES, required: true },
    className: { type: String, trim: true, default: "" }, // students only, e.g. "10-A"
    isActive: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Admin lists filter users by role (and students by class).
userSchema.index({ role: 1, className: 1 });

export type UserDoc = InferSchemaType<typeof userSchema>;

export const User = (models.User as Model<UserDoc>) || model<UserDoc>("User", userSchema);
