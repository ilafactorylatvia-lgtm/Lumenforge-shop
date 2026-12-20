// Server configuration, all from environment variables (see .env.example
// at the repository root). Nothing secret is ever hard-coded here.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const serverDir = path.dirname(fileURLToPath(import.meta.url));
export const rootDir = path.resolve(serverDir, "..", "..");

function env(name, fallback = "") {
  const v = process.env[name];
  return v === undefined || v === "" ? fallback : v;
}

export const config = {
  port: Number(env("PORT", "3000")),
  // All durable state lives under DATA_DIR: the SQLite database, the
  // generated artwork blobs and the per-job working folders. On a managed
  // host this MUST be a persistent disk mount, or data is lost on redeploy.
  dataDir: path.resolve(env("DATA_DIR", path.join(rootDir, "data"))),
  // Public base URL of the shop, e.g. https://lumen-forge.eu — used as the
  // fallback return address after Stripe payment.
  publicBaseUrl: env("PUBLIC_BASE_URL").replace(/\/+$/, ""),
  ownerEmail: env("OWNER_EMAIL", "leonovsigors@gmail.com"),
  pythonBin: env("PYTHON_BIN", "python3"),
  pipelinesDir: path.join(rootDir, "pipelines"),
  clientDist: path.join(rootDir, "client", "dist"),
  stripeSecretKey: env("STRIPE_SECRET_KEY"),
  // Token for the getStats funnel-counter action. Empty (the default)
  // disables that action entirely — it answers 404 like any unknown
  // action name.
  statsToken: env("STATS_TOKEN"),
  smtp: {
    host: env("SMTP_HOST"),
    port: Number(env("SMTP_PORT", "587")),
    user: env("SMTP_USER"),
    pass: env("SMTP_PASS"),
    from: env("MAIL_FROM"),
  },
};

// Secret used to derive the per-order fulfilment tokens. Taken from
// SESSION_SECRET; if it is not set, one is generated once and persisted
// in the data dir so tokens stay stable across restarts.
function loadSessionSecret() {
  const fromEnv = env("SESSION_SECRET");
  if (fromEnv) return fromEnv;
  const file = path.join(config.dataDir, ".session-secret");
  try {
    const existing = fs.readFileSync(file, "utf8").trim();
    if (existing) return existing;
  } catch {
    // first boot — generate below
  }
  const generated = crypto.randomBytes(32).toString("hex");
  fs.mkdirSync(config.dataDir, { recursive: true });
  fs.writeFileSync(file, generated, { mode: 0o600 });
  return generated;
}

export const sessionSecret = loadSessionSecret();

export function newFulfilmentToken() {
  const rand = crypto.randomBytes(18).toString("base64url");
  const mac = crypto
    .createHmac("sha256", sessionSecret)
    .update(rand)
    .digest("base64url")
    .slice(0, 24);
  return `ft-${rand}-${mac}`;
}
