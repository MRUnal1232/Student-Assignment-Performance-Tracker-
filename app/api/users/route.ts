import bcrypt from "bcryptjs";
import type { QueryFilter } from "mongoose";
import { ApiError, escapeRegex, handler, json, requireAuth } from "@/lib/api";
import { userCreateSchema } from "@/lib/validations";
import { User, type UserDoc } from "@/models/User";
import { classExists } from "@/models/Class";

// GET /api/users?role=student&q=ana&className=10-A&status=active
export const GET = handler(async (req: Request) => {
  const me = await requireAuth("admin", "teacher");
  const params = new URL(req.url).searchParams;

  const filter: QueryFilter<UserDoc> = {};
  const role = params.get("role");
  if (role === "admin" || role === "teacher" || role === "student") filter.role = role;
  if (me.role === "teacher") filter.role = "student"; // teachers may only list students

  const className = params.get("className");
  if (className) filter.className = className;

  const status = params.get("status");
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  const q = params.get("q")?.trim();
  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();
  return json({ users });
});

export const POST = handler(async (req: Request) => {
  await requireAuth("admin");
  const data = userCreateSchema.parse(await req.json());

  if (data.role === "student" && !(await classExists(data.className))) {
    throw new ApiError(400, "Selected class does not exist");
  }
  if (await User.exists({ email: data.email })) throw new ApiError(409, "An account with this email already exists");

  const user = await User.create({
    ...data,
    className: data.role === "student" ? data.className : "",
    password: await bcrypt.hash(data.password, 10),
  });

  const { password: _password, ...safeUser } = user.toObject();
  return json({ message: "User created", user: safeUser }, 201);
});
