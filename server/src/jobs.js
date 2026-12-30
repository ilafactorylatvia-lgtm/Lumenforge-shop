// Generation job runner: the in-process replacement for the Space's
// spawned background tasks. Starting a job spawns the same Python
// pipeline scripts as child processes; when a pipeline exits, its result
// is settled exactly once — the composite PNG and production SVG are
// stored as the customer's generation, or the reserved attempt is
// refunded with the pipeline's own error message.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import {
  bumpEvent,
  getJob,
  getSessionRow,
  insertRow,
  jobsDir,
  putBlob,
  updateRow,
} from "./db.js";
import { LETTERING_STYLE_NAMES } from "./emails.js";

// The sample name engraved in each library design's source artwork. The
// Ideogram edit replaces exactly this word, inside that design's mask.
export const SAMPLE_NAMES = {
  frode: "FRODE",
  ragnar: "RAGNAR",
  saga: "SAGA",
  skadi: "SKADI",
  ivar: "IVAR",
  milo: "MILO",
  thor: "THOR",
  odin: "ODIN",
  bjorn: "BJORN",
  freya: "FREYA",
  luna: "LUNA",
  sigrid: "SIGRID",
  astrid: "ASTRID",
  max: "MAX",
  bella: "BELLA",
  rocky: "ROCKY",
  helga: "HELGA",
  erik: "ERIK",
  leif: "LEIF",
  sven: "SVEN",
  knut: "KNUT",
  baldr: "BALDR",
  zeus: "ZEUS",
  astro: "ASTRO",
  teddy: "TEDDY",
  willow: "WILLOW",
  rex: "REX",
  apollo: "APOLLO",
  archie: "ARCHIE",
  bailey: "BAILEY",
  moose: "MOOSE",
  ember: "EMBER",
  jasper: "JASPER",
  orion: "ORION",
  atlas: "ATLAS",
  nimbus: "NIMBUS",
  diesel: "DIESEL",
  axel: "AXEL",
  skipper: "SKIPPER",
  timber: "TIMBER",
  banjo: "BANJO",
  tempo: "TEMPO",
  velo: "VELO",
  focus: "FOCUS",
  ringo: "RINGO",
  vinyl: "VINYL",
  hugo: "HUGO",
  mia: "MIA",
  koda: "KODA",
  zara: "ZARA",
  elsa: "ELSA",
  duke: "DUKE",
  fionn: "FIONN",
  coco: "COCO",
  otto: "OTTO",
  raven: "RAVEN",
  zelda: "ZELDA",
  dexter: "DEXTER",
  juno: "JUNO",
  percy: "PERCY",
  marlin: "MARLIN",
  cosmo: "COSMO",
  tilly: "TILLY",
  bowie: "BOWIE",
  vito: "VITO",
  enzo: "ENZO",
  frida: "FRIDA",
  sophie: "SOPHIE",
  marco: "MARCO",
  lotte: "LOTTE",
  kasper: "KASPER",
  walter: "WALTER",
  nellie: "NELLIE",
  anwen: "ANWEN",
  mared: "MARED",
  ffion: "FFION",
  tegan: "TEGAN",
  bethan: "BETHAN",
  gareth: "GARETH",
  idris: "IDRIS",
  madoc: "MADOC",
  wyn: "WYN",
  solveig: "SOLVEIG",
  munin: "MUNIN",
  viggo: "VIGGO",
  skoll: "SKOLL",
  runar: "RUNAR",
  gerda: "GERDA",
  hati: "HATI",
  ravn: "RAVN",
  arvid: "ARVID",
  rhys: "RHYS",
  gwen: "GWEN",
  ryder: "RYDER",
  taran: "TARAN",
  bryn: "BRYN",
  seren: "SEREN",
  owain: "OWAIN",
  alwen: "ALWEN",
  cadoc: "CADOC",
  eira: "EIRA",
  ceri: "CERI",
  dakota: "DAKOTA",
  jesse: "JESSE",
  hank: "HANK",
  emil: "EMIL",
};

// Session attempt pool: 3 attempts per session. The first use of a
// batch starts a 30-minute reset timer (resetAt, stored in the
// gen_sessions.cooldown_until column); when it runs out, the pool is
// full again. Later uses of the same batch neither extend nor restart
// the timer, and a refund only clears the timer when it returns the
// pool to full — a failed generation neither uses an attempt nor
// starts the timer.
export function saveSession(id, s) {
  const values = {
    id,
    used: s.used,
    cooldown_until: s.resetAt ?? null,
    updated_at: Date.now(),
  };
  if (getSessionRow(id)) updateRow("gen_sessions", id, values);
  else insertRow("gen_sessions", values);
}

export function loadSession(id) {
  const row = getSessionRow(id);
  if (!row) return { used: 0, resetAt: null };
  // A reset timer that has run out restores the full batch of 3.
  if (row.cooldown_until !== null && row.cooldown_until <= Date.now()) {
    saveSession(id, { used: 0, resetAt: null });
    return { used: 0, resetAt: null };
  }
  return { used: row.used, resetAt: row.cooldown_until };
}

export function refundAttempt(sessionId) {
  const s = loadSession(sessionId);
  if (s.used > 0) {
    const used = s.used - 1;
    saveSession(sessionId, { used, resetAt: used === 0 ? null : s.resetAt });
  }
}

const running = new Set();

export function startGenerationJob(job) {
  if (running.has(job.id)) return;
  running.add(job.id);
  const jobDir = path.join(jobsDir, job.id);
  fs.mkdirSync(jobDir, { recursive: true });

  let script;
  let args;
  if (job.design_id.startsWith("upload:")) {
    // Customer's own artwork: the action staged source.png (and
    // source.svg for vector uploads) in the job dir; the pipeline
    // composites the preview and produces the engraving SVG. No AI
    // is involved and no attempt was reserved.
    const shape = job.design_id.slice("upload:".length) || "round";
    script = path.join(config.pipelinesDir, "upload_pipeline.py");
    args = ["run", "--job-dir", jobDir, "--shape", shape];
  } else if (job.design_id.startsWith("lettering:")) {
    // Current ids: lettering:<style>:<technique>:<shape>. Generations
    // made before the technique choice existed carry the legacy
    // lettering:<style>:<shape> — those were all line technique.
    const parts = job.design_id.split(":");
    const styleId = parts[1];
    const hasTechnique = parts[2] === "line" || parts[2] === "relief";
    const technique = hasTechnique ? parts[2] : "line";
    // Legacy ids may carry the dormant shape words ("octagonal",
    // "hammer"); the pipeline knows only the three shapes the shop
    // sells now, so translate before spawning.
    const rawShape = (hasTechnique ? parts[3] : parts[2]) || "round";
    const shape =
      rawShape === "octagonal" ? "octagon" : rawShape === "hammer" ? "round" : rawShape;
    script = path.join(config.pipelinesDir, "lettering_pipeline.py");
    args = [
      "run",
      "--job-dir", jobDir,
      "--name", job.pet_name,
      "--style", LETTERING_STYLE_NAMES[styleId] ?? "",
      "--size", "2K",
      "--shape", shape,
      "--technique", technique,
    ];
  } else {
    script = path.join(config.pipelinesDir, "ideogram_pipeline.py");
    args = [
      "run",
      "--job-dir", jobDir,
      "--design-id", job.design_id,
      "--old-name", SAMPLE_NAMES[job.design_id] ?? "",
      "--new-name", job.pet_name.toUpperCase(),
      "--quality", job.quality,
    ];
  }

  let stderrTail = "";
  const child = spawn(config.pythonBin, [script, ...args], {
    env: { ...process.env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", () => {});
  child.stderr.on("data", (d) => {
    stderrTail = (stderrTail + d.toString()).slice(-2000);
  });
  child.on("error", (err) => {
    running.delete(job.id);
    settleJob(job, jobDir, false, `The generation could not be started (${err.message}).`);
  });
  child.on("close", (code) => {
    running.delete(job.id);
    if (code === 0) {
      settleJob(job, jobDir, true, null);
    } else {
      let message = null;
      try {
        const status = JSON.parse(fs.readFileSync(path.join(jobDir, "status.json"), "utf8"));
        message = status.error ?? null;
      } catch {
        // fall through to the generic message
      }
      settleJob(
        job,
        jobDir,
        false,
        message ?? "The generation did not come through, and it did not use one of your attempts. Please try again.",
      );
    }
  });
}

// Settles a finished job exactly once (the stored generationId / error
// marks it settled): stores the artwork on success, refunds on failure.
function settleJob(job, jobDir, ok, errorMessage) {
  const fresh = getJob(job.id);
  if (!fresh) return;
  if (fresh.generation_id !== null) return;
  if (fresh.error !== null || fresh.status === "failed") return;

  // Owner jobs never reserved an attempt, so there is nothing to
  // refund when they fail; customer jobs get their attempt back.
  if (!ok) {
    if (!fresh.is_owner && !fresh.design_id.startsWith("upload:")) refundAttempt(fresh.session_id);
    updateRow("generation_jobs", fresh.id, {
      status: "failed",
      error: errorMessage ?? "The generation did not come through, and it did not use one of your attempts. Please try again.",
      updated_at: Date.now(),
    });
    return;
  }

  let png;
  let svgText;
  try {
    png = fs.readFileSync(path.join(jobDir, "composite.png"));
    svgText = fs.readFileSync(path.join(jobDir, "production.svg"), "utf8");
  } catch {
    if (!fresh.is_owner && !fresh.design_id.startsWith("upload:")) refundAttempt(fresh.session_id);
    updateRow("generation_jobs", fresh.id, {
      status: "failed",
      error: "The generation did not come through, and it did not use one of your attempts. Please try again.",
      updated_at: Date.now(),
    });
    return;
  }
  if (!svgText.includes("<svg")) {
    if (!fresh.is_owner && !fresh.design_id.startsWith("upload:")) refundAttempt(fresh.session_id);
    updateRow("generation_jobs", fresh.id, {
      status: "failed",
      error: "The engraving file came back unreadable, and the generation did not use one of your attempts. Please try again.",
      updated_at: Date.now(),
    });
    return;
  }

  const pngKey = `generations/${fresh.session_id}/${fresh.id}.png`;
  const svgKey = `generations/${fresh.session_id}/${fresh.id}.svg`;
  putBlob(pngKey, png);
  putBlob(svgKey, svgText);
  const info = insertRow("generations", {
    session_id: fresh.session_id,
    design_id: fresh.design_id,
    pet_name: fresh.pet_name,
    blob_key: pngKey,
    svg_blob_key: svgKey,
    svg_text: svgText,
    quality: fresh.quality,
    created_at: Date.now(),
  });
  updateRow("generation_jobs", fresh.id, {
    status: "done",
    generation_id: Number(info.lastInsertRowid),
    updated_at: Date.now(),
  });
  // Funnel counter: this is the single success point for a generation —
  // settleJob runs exactly once per job (the guards at its top see to
  // that), only reaches here after the artwork is stored and the
  // generation row exists, so the design is genuinely ready for the
  // customer at this moment. The workshop's own (owner-mode)
  // generations are not customer interest, so they are not counted.
  if (!fresh.is_owner) {
    // The measurement plan's preview_success: the customer asked for
    // a preview and got one. Uploads count here (their preview is the
    // step too) even though they are not "generated" designs below.
    bumpEvent("preview_success");
    if (!fresh.design_id.startsWith("upload:")) {
      bumpEvent(fresh.design_id.startsWith("lettering:") ? "lettering_generated" : "design_generated");
    }
  }
}
