// Order preview snapshot: on fulfilment, compose one image recording
// how the customer's design looked on the shop's tag preview at
// purchase time (pipelines/snapshot_pipeline.py mirrors the preview's
// geometry) and store it with the order's files. The mailer attaches
// it to the workshop order email next to the production SVG.
//
// Best-effort by design: any failure is logged and reported as null —
// a missing snapshot must never block or fail fulfilment.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { blobFilePath, getGeneration, jobsDir, putBlob, updateRow } from "./db.js";
import { METAL_NAMES } from "./emails.js";
import { shapeOfDesignId } from "./production.js";

const SNAPSHOT_TIMEOUT_MS = 90 * 1000;

// The caption's back line, mirroring composeOwnerEmail's wording.
function backText(order) {
  if (order.back_option === "design") {
    return `Design on the back — library design "${order.back_design_id ?? "?"}"`;
  }
  if (order.back_option === "text") return "Text & phone";
  return "Blank";
}

function runSnapshotScript(args) {
  return new Promise((resolve, reject) => {
    const script = path.join(config.pipelinesDir, "snapshot_pipeline.py");
    const child = spawn(config.pythonBin, [script, ...args], {
      env: { ...process.env },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stderrTail = "";
    child.stderr.on("data", (d) => {
      stderrTail = (stderrTail + d.toString()).slice(-2000);
    });
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("snapshot composition timed out"));
    }, SNAPSHOT_TIMEOUT_MS);
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`snapshot script exited ${code}: ${stderrTail.trim()}`));
    });
  });
}

// Returns the snapshot's blob key, or null when it could not be made.
// An already-stored snapshot is reused, so a re-run never recomposes.
export async function ensureOrderSnapshot(order) {
  try {
    if (order.snapshot_blob_key) {
      const existing = blobFilePath(order.snapshot_blob_key);
      if (existing && fs.existsSync(existing)) return order.snapshot_blob_key;
    }
    const generation = getGeneration(order.generation_id);
    if (!generation?.blob_key) return null;
    const frontPath = blobFilePath(generation.blob_key);
    if (!frontPath || !fs.existsSync(frontPath)) return null;

    // The back design is engraved from the library artwork itself, so
    // its preview record uses the same source file the workshop cuts
    // from (pipelines/design-assets/<id>.png). The id comes from the
    // order row; only a plain design id may reach the filesystem.
    let backPath = null;
    if (order.back_option === "design" && order.back_design_id) {
      if (/^[a-z]+$/.test(order.back_design_id)) {
        const candidate = path.join(
          config.pipelinesDir,
          "design-assets",
          `${order.back_design_id}.png`,
        );
        if (fs.existsSync(candidate)) backPath = candidate;
      }
    }

    const tmpOut = path.join(jobsDir, `snapshot-${order.id}.png`);
    const args = [
      "compose",
      "--front", frontPath,
      "--out", tmpOut,
      "--pet-name", order.pet_name,
      "--size-mm", String(order.size_mm),
      "--metal", order.metal,
      "--metal-name", METAL_NAMES[order.metal] ?? order.metal,
      "--back-text", backText(order),
      "--order-id", order.id,
      "--scale", String(order.design_scale ?? 100),
    ];
    // Lettering fronts (either technique) are recorded with the
    // engraving rendering the lettering preview uses, so a relief
    // order's snapshot shows the dark field and raised name as
    // previewed — not a multiplied black disc.
    if (generation.design_id?.startsWith("lettering:")) {
      args.push("--blend", "engraved");
    }
    // The blank's shape comes from the front's design id (lettering
    // carries it; library fronts are round). Both discs are drawn on
    // it — the back is the same physical tag.
    args.push("--shape", shapeOfDesignId(generation.design_id));
    if (backPath) args.push("--back", backPath);
    await runSnapshotScript(args);

    const key = `orders/${order.id}/snapshot.png`;
    putBlob(key, fs.readFileSync(tmpOut));
    fs.rmSync(tmpOut, { force: true });
    updateRow("orders", order.id, { snapshot_blob_key: key });
    return key;
  } catch (err) {
    console.error(
      `Order snapshot failed for ${order.id}:`,
      err instanceof Error ? err.message : err,
    );
    return null;
  }
}
