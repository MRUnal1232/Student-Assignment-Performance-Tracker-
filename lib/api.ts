import { NextResponse } from "next/server";
import { ZodError } from "zod";
import mongoose from "mongoose";
import { connectDB } from "./mongodb";
import { getSession } from "./auth";
import { User } from "@/models/User";
import type { Role, SessionUser } from "@/types";

/** Throw this inside a route handler to send an error response. */
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

/** Wraps a route handler so every error becomes a clean JSON response. */
export function handler<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

function errorResponse(error: unknown) {
  if (error instanceof ApiError) return json({ error: error.message }, error.status);
  if (error instanceof ZodError) {
    return json({ error: error.issues[0]?.message ?? "Invalid input", issues: error.issues }, 400);
  }
  if (error instanceof SyntaxError) return json({ error: "Request body must be valid JSON" }, 400);
  if (error instanceof mongoose.Error.ValidationError) return json({ error: error.message }, 400);
  if (error instanceof mongoose.Error.CastError) return json({ error: `Invalid value for ${error.path}` }, 400);
  if ((error as { code?: number }).code === 11000) {
    const field = Object.keys((error as { keyValue?: object }).keyValue ?? {})[0] ?? "value";
    return json({ error: `That ${field} is already in use` }, 409);
  }
  console.error(error);
  return json({ error: "Something went wrong on the server" }, 500);
}

/** Throws 400 unless the value is a valid MongoDB ObjectId. */
export function assertObjectId(id: string, label = "id") {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new ApiError(400, `Invalid ${label}`);
}

/**
 * Checks the login cookie, connects to MongoDB and loads the user again,
 * so deactivated or deleted accounts lose access straight away.
 * Pass roles to also restrict by role.
 */
export async function requireAuth(...roles: Role[]): Promise<SessionUser> {
  const session = await getSession();
  if (!session) throw new ApiError(401, "Please log in");

  await connectDB();
  const user = await User.findById(session.id).select("name email role className isActive").lean();
  if (!user) throw new ApiError(401, "Account not found");
  if (!user.isActive) throw new ApiError(403, "Your account has been deactivated");
  if (roles.length && !roles.includes(user.role)) {
    throw new ApiError(403, "You do not have permission to do this");
  }
  return { id: String(user._id), name: user.name, email: user.email, role: user.role, className: user.className ?? "" };
}

/** Escapes user text so it can be used safely inside a RegExp search. */
export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
