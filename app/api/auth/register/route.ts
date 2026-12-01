import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { ApiError, handler, json } from "@/lib/api";
import { registerSchema } from "@/lib/validations";
import { User } from "@/models/User";
import { classExists } from "@/models/Class";

// Public sign-up creates a student account. Admins create teachers from the dashboard.
export const POST = handler(async (req: Request) => {
  const data = registerSchema.parse(await req.json());
  await connectDB();

  if (!(await classExists(data.className))) throw new ApiError(400, "Selected class does not exist");
  if (await User.exists({ email: data.email })) throw new ApiError(409, "An account with this email already exists");

  const user = await User.create({
    ...data,
    password: await bcrypt.hash(data.password, 10),
    role: "student",
  });

  return json({ message: "Registration successful. You can log in now.", id: user._id }, 201);
});
