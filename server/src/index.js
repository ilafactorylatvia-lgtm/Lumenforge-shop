// LumenForge standalone shop server: serves the built client, the JSON
// action API the client calls, and the generated-artwork blobs — one
// Node process, one port. All state lives under DATA_DIR (see config.js);
// on a managed host that directory must be a persistent disk.
import fs from "node:fs";
import path from "node:path";
import express from "express";
import { config } from "./config.js";
import { blobFilePath } from "./db.js";
import { dispatchAction } from "./actions.js";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "20mb" }));

// The action API: POST /api/<actionName> with the arguments as the JSON
// body; the response is the action's result JSON (400 with { error } for
// validation failures, mirroring the client-visible messages).
app.post("/api/:name", async (req, res) => {
  try {
    const { status, body } = await dispatchAction(req.params.name, req.body);
    res.status(status).json(body);
  } catch (err) {
    console.error(`action ${req.params.name} failed:`, err);
    res.status(500).json({ error: "Something went wrong on the server. Please try again." });
  }
});

// Generated artwork previews. Only the composite PNGs are reachable this
// way in practice (generation URLs point here); production SVGs are
// stored under the same tree but are never linked from any API response.
const MIME = {
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
};
app.get("/blobs/*key", (req, res) => {
  const key = Array.isArray(req.params.key) ? req.params.key.join("/") : req.params.key;
  const file = blobFilePath(key);
  if (!file || !fs.existsSync(file)) return res.status(404).send("Not found");
  res.type(MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream");
  res.sendFile(file);
});

// The built client, with SPA fallback for the shop's own routes (the
// payment return lands on /?order=… which is just the index page).
if (fs.existsSync(config.clientDist)) {
  app.use(express.static(config.clientDist, { index: false }));
  app.get("*splat", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/blobs/")) return next();
    res.sendFile(path.join(config.clientDist, "index.html"));
  });
} else {
  console.warn(`Client build not found at ${config.clientDist} — serving API only. Run the client build first.`);
}

app.listen(config.port, () => {
  console.log(`LumenForge shop listening on port ${config.port} (data: ${config.dataDir})`);
});
