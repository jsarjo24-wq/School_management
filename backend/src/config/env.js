import "dotenv/config";

// Stops the server at startup, with a clear message, if a setting is missing.
export function requireEnv(...names) {
  const missing = names.filter(
    (name) => !process.env[name] || process.env[name].startsWith("replace_with")
  );
  if (missing.length > 0) {
    throw new Error(
      `Missing in backend/.env: ${missing.join(", ")}. Copy .env.example to .env and fill it in.`
    );
  }
}
