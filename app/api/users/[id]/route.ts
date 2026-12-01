import bcrypt from "bcryptjs";
import { ApiError, assertObjectId, handler, json, requireAuth } from "@/lib/api";
import { userUpdateSchema } from "@/lib/validations";
import { deleteUserWithRelatedData } from "@/lib/cascade";
import { User } from "@/models/User";
import { classExists } from "@/models/Class";

type Ctx = { params: Promise<{ id: string }> };

// Admins can see anyone, teachers can see students, everyone can see themselves.
export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  assertObjectId(id, "user id");
  const me = await requireAuth();

  const user = await User.findById(id).lean();
  if (!user) throw new ApiError(404, "User not found");

  const allowed = me.role === "admin" || me.id === id || (me.role === "teacher" && user.role === "student");
  if (!allowed) throw new ApiError(403, "You do not have permission to view this user");

  return json({ user });
});

// Admins can change everything. Other users can only change their own name and password.
export const PUT = handler(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  assertObjectId(id, "user id");
  const me = await requireAuth();
  if (me.role !== "admin" && me.id !== id) throw new ApiError(403, "You can only update your own profile");

  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "User not found");

  const data = userUpdateSchema.parse({ role: user.role, className: user.className, ...(await req.json()) });

  if (me.role !== "admin") {
    if (data.name) user.name = data.name;
  } else {
    if (me.id === id && (data.isActive === false || (data.role && data.role !== "admin"))) {
      throw new ApiError(400, "You cannot deactivate yourself or remove your own admin role");
    }
    if (data.email && data.email !== user.email && (await User.exists({ email: data.email }))) {
      throw new ApiError(409, "An account with this email already exists");
    }
    if (data.role === "student" && data.className && !(await classExists(data.className))) {
      throw new ApiError(400, "Selected class does not exist");
    }
    if (data.name !== undefined) user.name = data.name;
    if (data.email !== undefined) user.email = data.email;
    if (data.role !== undefined) user.role = data.role;
    if (data.isActive !== undefined) user.isActive = data.isActive;
    user.className = user.role === "student" ? (data.className ?? user.className) : "";
  }
  if (data.password) user.password = await bcrypt.hash(data.password, 10);

  await user.save();
  const { password: _password, ...safeUser } = user.toObject();
  return json({ message: "User updated", user: safeUser });
});

export const DELETE = handler(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  assertObjectId(id, "user id");
  const me = await requireAuth("admin");
  if (me.id === id) throw new ApiError(400, "You cannot delete your own account");

  if (!(await User.exists({ _id: id }))) throw new ApiError(404, "User not found");
  await deleteUserWithRelatedData(id);

  return json({ message: "User and related records deleted" });
});
