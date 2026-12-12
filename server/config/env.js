if (process.env.NODE_ENV !== "production") {
  const { default: dotenv } = await import("dotenv");
  dotenv.config();
}

const required = ["MONGO_URI", "JWT_SECRET"];
const missing = required.filter((k) => !process.env[k]);

if (missing.length) {
  console.error(
    `\n❌ Missing required environment variables: ${missing.join(", ")}\n` +
      `   Copy server/.env.example to server/.env and fill it in.\n`,
  );
  process.exit(1);
}

const isProd = process.env.NODE_ENV === "production";
const bool = (v, d = false) =>
  v === undefined || v === "" ? d : String(v).toLowerCase() === "true";

if (isProd && process.env.JWT_SECRET.length < 32) {
  console.error("❌ Production JWT_SECRET must be at least 32 characters.");
  process.exit(1);
}

if (!isProd && process.env.JWT_SECRET.length < 24) {
  console.warn(
    "⚠️ JWT_SECRET is short. Use a long random string (32+ characters).",
  );
}

const clientUrls = (
  process.env.CLIENT_URL || (isProd ? "" : "http://localhost:5173")
)
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""))
  .filter(Boolean);

if (!clientUrls.length) {
  console.error("❌ CLIENT_URL must contain at least one frontend origin.");
  process.exit(1);
}

if (
  isProd &&
  clientUrls.some((url) => {
    try {
      return new URL(url).protocol !== "https:";
    } catch {
      return true;
    }
  })
) {
  console.error(
    "❌ Production CLIENT_URL entries must be valid HTTPS origins.",
  );
  process.exit(1);
}

const sameSite = (process.env.COOKIE_SAMESITE || "lax").toLowerCase();

if (!["lax", "strict", "none"].includes(sameSite)) {
  console.error("❌ COOKIE_SAMESITE must be lax, strict, or none.");
  process.exit(1);
}

const jwtExpiresDays = Number(process.env.JWT_EXPIRES_DAYS ?? 7);

if (
  !Number.isInteger(jwtExpiresDays) ||
  jwtExpiresDays < 1 ||
  jwtExpiresDays > 30
) {
  console.error("❌ JWT_EXPIRES_DAYS must be an integer between 1 and 30.");
  process.exit(1);
}

export const env = {
  isProd,
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_DAYS: jwtExpiresDays,
  CLIENT_URL: clientUrls[0],
  COOKIE_SAMESITE: sameSite,
  COOKIE_SECURE: isProd || bool(process.env.COOKIE_SECURE, sameSite === "none"),
  SMTP_HOST: process.env.SMTP_HOST || "",
  SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
  SMTP_USER: process.env.SMTP_USER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
  EMAIL_FROM: process.env.EMAIL_FROM || "Connectly <no-reply@connectly.app>",
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  ALLOW_DEMO_LOGIN: isProd ? false : bool(process.env.ALLOW_DEMO_LOGIN, true),
  SERVE_CLIENT: bool(process.env.SERVE_CLIENT, false),
};

export const allowedOrigins = clientUrls;
