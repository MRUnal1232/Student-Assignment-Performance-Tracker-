import { ApiError } from "./api";
import type { ClassInput } from "./validations";
import { User } from "@/models/User";

/** Makes sure the chosen class teacher exists and really is a teacher. */
export async function assertTeacher(data: ClassInput) {
  if (!data.classTeacherId) return;
  if (!/^[a-f\d]{24}$/i.test(data.classTeacherId)) throw new ApiError(400, "Invalid class teacher");
  if (!(await User.exists({ _id: data.classTeacherId, role: "teacher" }))) {
    throw new ApiError(400, "Class teacher must be an existing teacher");
  }
}
