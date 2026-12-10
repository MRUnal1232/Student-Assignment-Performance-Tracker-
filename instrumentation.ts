// Runs once when the Next.js server starts.
// We open the MongoDB connection here so the first button click does not have to wait for it.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { connectDB } = await import("./lib/mongodb");
  const started = Date.now();
  connectDB()
    .then(() => console.log(`MongoDB connected in ${Date.now() - started} ms`))
    .catch((error) => console.error("MongoDB connection failed:", error.message));
}
