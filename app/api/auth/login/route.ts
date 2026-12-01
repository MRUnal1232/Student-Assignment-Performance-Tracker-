import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { ApiError, handler, json } from "@/lib/api";
import { createToken, setAuthCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";
import { User } from "@/models/User";

export const POST = handler(async (req: Request) => {
  const { email, password } = loginSchema.parse(await req.json());
  await connectDB();

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (!user.isActive) throw new ApiError(403, "Your account has been deactivated. Contact the admin.");

  const session = {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    className: user.className ?? "",
  };
  await setAuthCookie(await createToken(session));

  return json({ message: "Logged in", user: session });
});
