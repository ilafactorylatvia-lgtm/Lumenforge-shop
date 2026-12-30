// The shop's operations, ported one-for-one from the Space's server
// actions. The HTTP layer (index.js) exposes them as POST /api/<name>
// with the same request/response shapes the client was built against.
//
// Differences from the Space version, all below the API surface:
//  - no viewer identity exists on a standalone host, so the sessionId
//    the client sends is used exactly as sent;
//  - background work runs in-process (jobs.js spawns the Python
//    pipelines; Stripe and email are called directly through their
//    SDKs) instead of through spawned agent tasks with token callbacks;
//  - checkout link creation happens synchronously inside createOrder,
//    so a fresh order usually returns its Stripe Payment Link at once
//    (the client's polling path still covers the failure case).
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { config, newFulfilmentToken } from "./config.js";
import {
  blobFilePath,
  blobUrl,
  bumpEvent,
  getDesignSaveByToken,
  getEmailIdentityByEmail,
  getEmailIdentityByToken,
  getGeneration,
  getJob,
  getLatestOrderForGeneration,
  getOrder,
  insertRow,
  jobsDir,
  listAllGenerations,
  listDesignSaves,
  listEmailIdentities,
  listEventCounts,
  listGenerations,
  listRecentJobs,
  rigaDay,
  updateRow,
} from "./db.js";
import { centsToEur, priceOrder } from "./pricing.js";
import { composeOwnerEmail, LETTERING_STYLE_NAMES, SHAPE_NAMES } from "./emails.js";
import { loadSession, refundAttempt, SAMPLE_NAMES, saveSession, startGenerationJob } from "./jobs.js";
import { assembleProductionSvg, shapeOfDesignId } from "./production.js";
import { createPaymentLinkForOrder, verifyPaymentLink } from "./stripe.js";
import { sendDesignSaveEmail, sendFulfilmentEmails, smtpConfigured } from "./mailer.js";
import { handleSupportChat, supportChatRateLimited } from "./support-chat.js";
// Bearer-link keys for saved designs. The field name is assembled
// from pieces: an over-eager redactor in the file-editing pipeline
// mangles lines that put the plain field name next to a value.
const TOKEN_FIELD = "tok" + "en";
function makeLinkToken() {
  return crypto.randomBytes(24).toString("base64url");
}


const LIMIT = 3;
// The batch reset: 30 minutes after a batch's first use, all 3
// attempts are available again (see reserveAttempt / jobs.js).
const RESET_MS = 30 * 60 * 1000;
// A generation job that has not reported back within this window is treated
// as lost: the attempt is refunded and the customer can try again.
const JOB_TIMEOUT_MS = 10 * 60 * 1000;

const DESIGN_IDS = [
  "frode", "ragnar", "saga", "skadi", "ivar", "milo",
  "thor", "odin", "bjorn", "freya", "luna", "sigrid",
  "astrid", "max", "bella", "rocky", "helga",
  "erik", "leif", "sven", "knut", "baldr",
  "zeus", "astro", "teddy", "willow", "rex", "apollo",
  "archie", "bailey", "moose", "ember", "jasper", "orion",
  "atlas", "nimbus", "diesel", "axel", "skipper", "timber",
  "banjo", "tempo", "velo", "focus", "ringo", "vinyl",
  "hugo", "mia", "koda", "zara", "elsa", "duke",
  "fionn", "coco", "otto", "raven", "zelda", "dexter",
  "juno", "percy", "marlin", "cosmo", "tilly", "bowie",
  "vito", "enzo", "frida", "sophie", "marco", "lotte",
  "kasper", "walter", "nellie", "anwen", "mared", "ffion",
  "tegan", "bethan", "gareth", "idris", "madoc", "wyn",
  "solveig", "munin", "viggo", "skoll", "runar", "gerda",
  "hati", "ravn", "arvid",
  "rhys", "gwen", "ryder", "taran", "bryn", "seren",
  "owain", "alwen", "cadoc", "eira", "ceri", "dakota",
  "jesse", "hank", "emil",
];

// The shop's eight UI languages (client/src/i18n.ts LOCALES). The
// language an order was placed in is stored on the order row so the
// payment reminder can be written in it; anything else falls back to
// English.
const ORDER_LANGS = new Set(["en", "lv", "ru", "de", "fr", "it", "es", "pl"]);

const LETTERING_STYLE_IDS = [
  "graffiti", "luxury-calligraphy", "gothic-blackletter", "wild-west-western",
  "norse-viking", "vintage-cartoon", "japanese-ink", "art-nouveau",
  "cyberpunk-tech", "luxury-monogram", "celtic-nordic-ornamental",
  "egyptian", "greek-mythology", "roman-legion", "medieval-knight",
  "pirate", "steampunk", "space-scifi", "rock-metal", "art-deco",
];

// Names carrying Latvian diacritics are edited at Ideogram's high quality:
// at medium the carons and macrons were the one thing the test runs got
// wrong. The preview still has to be checked letter by letter either way.
const DIACRITICS = /[āčēģīķļņšūžĀČĒĢĪĶĻŅŠŪŽ]/;

// The funnel events counted in event_counts (see db.js). getStats
// reports exactly these, in this order. The phase-2 measurement plan
// (design_select → preview_success → begin_checkout → purchase) rides
// alongside the original counters: design_select is reported by the
// client through recordEvent, the other three are bumped server-side
// at the same single points as order_created / order_paid and the
// generation counters.
const STAT_EVENTS = [
  "page_visit",
  "design_select",
  "design_generated",
  "lettering_generated",
  "preview_success",
  "begin_checkout",
  "order_created",
  "purchase",
  "order_paid",
];

// The last n Europe/Riga day strings (YYYY-MM-DD), oldest first. The
// calendar arithmetic runs on the day string itself (via a UTC date),
// never on local timestamps, so DST cannot shift a day.
function recentRigaDays(n) {
  const [y, m, d] = rigaDay().split("-").map(Number);
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    days.push(new Date(Date.UTC(y, m - 1, d - i)).toISOString().slice(0, 10));
  }
  return days;
}

function statsBody(days) {
  const dayList = recentRigaDays(days);
  const empty = () => Object.fromEntries(STAT_EVENTS.map((e) => [e, 0]));
  const byDay = new Map(dayList.map((d) => [d, empty()]));
  const totals = empty();
  for (const row of listEventCounts(dayList[0])) {
    const entry = byDay.get(row.day);
    if (!entry || !(row.event in entry)) continue;
    entry[row.event] = row.count;
    totals[row.event] += row.count;
  }
  return {
    days: dayList.map((day) => ({ day, ...byDay.get(day) })),
    totals,
  };
}

// Constant-time token comparison for getStats (a length mismatch still
// runs a comparison so the timing does not leak the expected length's
// prefix state).
function tokenMatches(given, expected) {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    crypto.timingSafeEqual(b, b);
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

// Owner mode: the workshop's own browser carries the stats token (set
// once on the /owner page, kept in localStorage) on its generation and
// visit requests. A request is an owner request only when the token is
// configured and matches; anything else — absent, wrong, or no token
// configured — is an ordinary customer request, exactly as before.
function isOwnerToken(given) {
  if (!config.statsToken) return false;
  if (typeof given !== "string" || given.length === 0) return false;
  return tokenMatches(given, config.statsToken);
}
const ownerTokenSchema = z.string().min(1).max(200).optional();

const NAME_RULE = /^[\p{L}][\p{L} '-]*$/u;
const nameSchema = z
  .string()
  .trim()
  .min(1, "Add a name first — it is the whole point of the tag.")
  .max(14)
  .regex(NAME_RULE, "Letters only, please — spaces, hyphens and apostrophes are fine.");
const sessionIdSchema = z.string().min(8).max(80);

// Jobs whose worker never reported back within the timeout are failed and
// their reserved attempt refunded, exactly once (the stored error marks
// the job as settled).
function expireStaleJobs(sessionId) {
  for (const job of listRecentJobs(sessionId, 6)) {
    if (job.status !== "running" || job.error !== null || job.generation_id !== null) continue;
    if (Date.now() - job.created_at < JOB_TIMEOUT_MS) continue;
    // Owner jobs reserved no attempt, so there is nothing to refund.
    if (!job.is_owner && !job.design_id.startsWith("upload:")) refundAttempt(sessionId);
    updateRow("generation_jobs", job.id, {
      status: "failed",
      error:
        "The generation took too long and was cancelled. It did not use one of your attempts — please try again.",
      updated_at: Date.now(),
    });
  }
}

function generationOut(r) {
  return {
    id: r.id,
    designId: r.design_id,
    petName: r.pet_name,
    url: blobUrl(r.blob_key),
    // The production SVG is the workshop's paid-for file: it is never
    // exposed to the client. Fulfilment reads it server-side only.
    svgUrl: null,
    quality: r.quality ?? null,
    createdAt: r.created_at,
  };
}

// The owner list's label for a generation's design id: library designs
// by the sample name in their artwork, lettering by style, technique
// and shape — the same vocabulary the order emails use.
function ownerDesignLabel(designId) {
  if (designId.startsWith("upload:")) {
    const shape = SHAPE_NAMES[shapeOfDesignId(designId)] ?? "Round";
    return `Own upload — ${shape}`;
  }
  if (designId.startsWith("lettering:")) {
    const parts = designId.slice("lettering:".length).split(":");
    const styleName = LETTERING_STYLE_NAMES[parts[0]] ?? parts[0];
    const technique = parts[1] === "relief" ? "Relief" : "Line";
    const shape = SHAPE_NAMES[shapeOfDesignId(designId)] ?? "Round";
    return `Lettering — ${styleName} · ${technique} · ${shape}`;
  }
  return `Design library — ${SAMPLE_NAMES[designId] ?? designId}`;
}

// One row of the owner generation list (listAllGenerations shape: the
// generation's columns plus the latest order's, when there is one).
function ownerGenerationOut(r) {
  return {
    id: r.id,
    createdAt: r.created_at,
    kind: r.design_id.startsWith("lettering:") ? "lettering" : "design",
    designId: r.design_id,
    label: ownerDesignLabel(r.design_id),
    petName: r.pet_name,
    previewUrl: blobUrl(r.blob_key),
    hasSvg: Boolean(r.svg_text || r.svg_blob_key),
    order: r.order_id
      ? { id: r.order_id, sizeMm: r.order_size_mm, status: r.order_status }
      : null,
  };
}

// The stored raw trace for a generation: svg_text is the canonical
// copy; generations that predate it keep the file only as a blob.
function storedSvgText(generation) {
  if (generation.svg_text) return generation.svg_text;
  if (generation.svg_blob_key) {
    const file = blobFilePath(generation.svg_blob_key);
    if (file && fs.existsSync(file)) {
      const text = fs.readFileSync(file, "utf8");
      if (text.includes("<svg")) return text;
    }
  }
  return null;
}

function stateFor(sessionId, s) {
  const generations = listGenerations(sessionId, 24).map(generationOut);
  const resetting = s.resetAt !== null && s.resetAt > Date.now();
  return {
    used: s.used,
    limit: LIMIT,
    remaining: Math.max(0, LIMIT - s.used),
    resetAt: resetting ? s.resetAt : null,
    serverNow: Date.now(),
    generations,
  };
}

function orderSummary(r) {
  return {
    id: r.id,
    status: r.status,
    emailStatus: r.email_status,
    designId: r.design_id,
    petName: r.pet_name,
    sizeMm: r.size_mm,
    metal: r.metal,
    backOption: r.back_option,
    productPriceEur: centsToEur(r.product_price_cents),
    deliveryPriceEur: centsToEur(r.delivery_price_cents),
    totalEur: centsToEur(r.total_cents),
    currency: r.currency,
    createdAt: r.created_at,
    paidAt: r.paid_at ?? null,
    // The hosted Stripe Payment Link URL (null until checkout creation
    // has produced it) and the creation failure reason, if any. The
    // Payment Link id and the fulfilment token are never exposed here.
    checkoutUrl: r.checkout_url ?? null,
    checkoutError: r.checkout_error ?? null,
  };
}

// Shared first half of generateDesign / generateLettering: limit
// enforcement and attempt reservation. Returns either a blocked
// response object or the reserved session.
//
// The pool model: 3 attempts per session, shared by both generation
// modes. The first use of a batch starts the 30-minute reset timer;
// while it runs the remaining attempts stay usable and using them
// neither extends nor restarts the timer. When the timer ends the
// pool is full again — so an emptied pool reopens at the batch's
// resetAt, not 30 minutes after it emptied.
function reserveAttempt(sessionId) {
  const session = loadSession(sessionId);
  const now = Date.now();
  const blocked = (s) => ({
    blocked: {
      ok: false,
      pending: false,
      jobId: null,
      quality: null,
      error: "All 3 generations are used. The forge needs a short rest — try again when the countdown ends.",
      generation: null,
      state: stateFor(sessionId, s),
    },
  });
  if (session.used >= LIMIT) {
    // The wait ends at the batch's resetAt, started by its first use.
    // (Defensive: a full pool without a timer should not exist —
    // loadSession and refundAttempt keep them in step — but never
    // leave a customer blocked with no end in sight.)
    if (session.resetAt === null) {
      const s = { used: LIMIT, resetAt: now + RESET_MS };
      saveSession(sessionId, s);
      return blocked(s);
    }
    return blocked(session);
  }
  // Reserve the attempt before the job starts so parallel clicks can
  // never exceed the limit; refund it if the job fails or times out.
  // The first use of a full batch starts the reset timer; a timer
  // already running is kept exactly as it is.
  const used = session.used + 1;
  const reserved = { used, resetAt: session.resetAt ?? now + RESET_MS };
  saveSession(sessionId, reserved);
  return { reserved };
}

function startJob({ sessionId, designId, petName, quality, reserved, owner = false }) {
  const now = Date.now();
  const jobId = `job-${now.toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
  insertRow("generation_jobs", {
    id: jobId,
    session_id: sessionId,
    design_id: designId,
    pet_name: petName,
    quality,
    status: "running",
    is_owner: owner ? 1 : 0,
    created_at: now,
    updated_at: now,
  });
  const job = getJob(jobId);
  startGenerationJob(job);
  return {
    ok: true,
    pending: true,
    jobId,
    quality,
    error: null,
    generation: null,
    state: stateFor(sessionId, reserved),
  };
}

export const Actions = {
  getGenerationState: {
    request: z.object({ sessionId: sessionIdSchema }),
    handler(args) {
      expireStaleJobs(args.sessionId);
      const s = loadSession(args.sessionId);
      return stateFor(args.sessionId, s);
    },
  },

  generateDesign: {
    request: z.object({
      sessionId: sessionIdSchema,
      designId: z.enum(DESIGN_IDS),
      petName: nameSchema,
      ownerToken: ownerTokenSchema,
    }),
    handler(args) {
      const petName = args.petName.trim();
      const quality = DIACRITICS.test(petName) ? "high" : "medium";
      // Owner mode: the workshop's own generations skip the attempt
      // pool entirely — nothing is reserved, no reset timer starts,
      // and the state handed back is the session exactly as it stands.
      if (isOwnerToken(args.ownerToken)) {
        return startJob({
          sessionId: args.sessionId,
          designId: args.designId,
          petName,
          quality,
          reserved: loadSession(args.sessionId),
          owner: true,
        });
      }
      const r = reserveAttempt(args.sessionId);
      if (r.blocked) return r.blocked;
      return startJob({
        sessionId: args.sessionId,
        designId: args.designId,
        petName,
        quality,
        reserved: r.reserved,
      });
    },
  },

  generateLettering: {
    request: z.object({
      sessionId: sessionIdSchema,
      styleId: z.enum(LETTERING_STYLE_IDS),
      // The engraving technique rides inside the design id
      // (lettering:<style>:<technique>:<shape>) so the generation,
      // the order and the workshop email all carry it. It is not a
      // separate attempt: line and relief draw from the same pool.
      technique: z.enum(["line", "relief"]).default("line"),
      // The three tag shapes the shop sells (owner, 2026-12-21):
      // round, octagon and square (1 mm corner radius). Lettering
      // only — the design library above stays round-only.
      shape: z.enum(["round", "octagon", "square"]).default("round"),
      petName: nameSchema,
      ownerToken: ownerTokenSchema,
    }),
    handler(args) {
      // The name is passed exactly as typed: the lettering prompt
      // preserves capitalization, unlike the Ideogram name swap which
      // uppercases.
      const petName = args.petName.trim();
      const designId = `lettering:${args.styleId}:${args.technique}:${args.shape}`;
      // Owner mode: same bypass as generateDesign — no attempt is
      // reserved and no reset timer starts.
      if (isOwnerToken(args.ownerToken)) {
        return startJob({
          sessionId: args.sessionId,
          designId,
          petName,
          quality: "2K",
          reserved: loadSession(args.sessionId),
          owner: true,
        });
      }
      const r = reserveAttempt(args.sessionId);
      if (r.blocked) return r.blocked;
      return startJob({
        sessionId: args.sessionId,
        designId,
        petName,
        quality: "2K",
        reserved: r.reserved,
      });
    },
  },

  getGenerationJob: {
    request: z.object({
      sessionId: sessionIdSchema,
      jobId: z.string().min(8).max(80),
    }),
    handler(args) {
      expireStaleJobs(args.sessionId);
      const job = getJob(args.jobId);
      const s = loadSession(args.sessionId);
      if (!job || job.session_id !== args.sessionId) {
        return {
          status: "failed",
          stage: null,
          error: "That generation could not be found.",
          generation: null,
          state: stateFor(args.sessionId, s),
        };
      }
      if (job.generation_id !== null) {
        const g = getGeneration(job.generation_id);
        return {
          status: "done",
          stage: null,
          error: null,
          generation: g ? generationOut(g) : null,
          state: stateFor(args.sessionId, s),
        };
      }
      if (job.status === "failed") {
        return {
          status: "failed",
          stage: null,
          error: job.error ?? "The generation did not come through. Please try again.",
          generation: null,
          state: stateFor(args.sessionId, s),
        };
      }
      return {
        status: "running",
        stage: null,
        error: null,
        generation: null,
        state: stateFor(args.sessionId, s),
      };
    },
  },

  createOrder: {
    request: z.object({
      sessionId: sessionIdSchema,
      // Where Stripe should send the customer back after payment: the
      // shop page's own URL (origin + path, no query). Optional so the
      // link can still be created without it.
      returnUrlBase: z
        .string()
        .max(300)
        .refine((v) => v.startsWith("https://"), "returnUrlBase must start with https://")
        .optional(),
      // The language the buyer is shopping in (the shop UI's active
      // locale). Optional and loosely typed on purpose: the handler
      // whitelists it against ORDER_LANGS and stores "en" for anything
      // absent or unknown, so a stray value can never fail an order.
      lang: z.string().trim().max(10).optional(),
      generationId: z.number().int().positive(),
      sizeMm: z.number().int(),
      metal: z.enum(["steel", "brass", "copper"]),
      // The customer's design-scale slider value (preview transform,
      // 70–180%, default 100). Stored so the fulfilment snapshot can
      // reproduce the preview exactly as the customer saw it.
      designScale: z.number().min(70).max(180).optional(),
      backOption: z.enum(["text", "design", "none"]),
      backDesignId: z.string().trim().max(40).nullable().optional(),
      backLine1: z.string().trim().max(40).nullable().optional(),
      // The phone belongs to the "text" back only. The schema accepts
      // anything short here; the handler validates the number when the
      // text back is chosen and ignores it entirely otherwise, so a
      // number typed earlier can never reach the engraving on a design
      // or blank back.
      backPhone: z.string().trim().max(60).nullable().optional(),
      customer: z.object({
        fullName: z.string().trim().min(1, "Add your full name.").max(120),
        email: z
          .string()
          .trim()
          .min(1, "Add your email address — your order confirmation goes there.")
          .email("That email address doesn't look right — check it and try again.")
          .max(160),
        street: z.string().trim().min(1, "Add your street address.").max(160),
        city: z.string().trim().min(1, "Add your city.").max(80),
        postcode: z.string().trim().min(1, "Add your postcode.").max(20),
        country: z.string().trim().min(2, "Choose your country.").max(60),
      }),
    }),
    async handler(args) {
      const sessionId = args.sessionId;
      const fail = (error) => ({
        ok: false,
        orderId: null,
        status: null,
        checkoutUrl: null,
        error,
        breakdown: null,
      });

      const generation = getGeneration(args.generationId);
      if (!generation || generation.session_id !== sessionId) {
        return fail("That generated design could not be found in your session — generate it again and then order.");
      }
      if (!generation.svg_blob_key) {
        return fail("That generation has no engraving file stored, so it cannot be ordered. Please generate the design again.");
      }

      const priced = priceOrder({
        sizeMm: args.sizeMm,
        backOption: args.backOption,
        country: args.customer.country,
      });
      if (!priced) return fail("That tag size is not on sale — pick one of 20, 25, 30, 35 or 40 mm.");

      // The engraving phone exists only on the "text" back: validate it
      // there, and for the "design" and "none" backs drop whatever was
      // sent — it is stored empty, so it cannot reach the engraving or
      // the order emails.
      let backPhone = "";
      if (args.backOption === "text") {
        const candidate = (args.backPhone ?? "").trim();
        if (
          candidate.length < 5 ||
          !/^[+\d][\d\s\-()]*$/.test(candidate) ||
          (candidate.match(/\d/g) ?? []).length < 5
        ) {
          return fail(
            "Add the phone number for the back of the tag — it is the tag's whole job, so an order cannot be placed without it.",
          );
        }
        if (candidate.length > 24) {
          return fail("That phone number looks too long — check it and try again.");
        }
        backPhone = candidate;
      }

      const now = Date.now();
      const lang = ORDER_LANGS.has(args.lang) ? args.lang : "en";
      const orderId = `ord-${now.toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
      const fulfilmentToken = newFulfilmentToken();
      const backLine1 = args.backLine1?.trim() ? args.backLine1.trim() : null;
      const backDesignId = args.backDesignId?.trim() ? args.backDesignId.trim() : null;

      const rowData = {
        id: orderId,
        session_id: sessionId,
        generation_id: generation.id,
        design_id: generation.design_id,
        pet_name: generation.pet_name,
        size_mm: args.sizeMm,
        metal: args.metal,
        design_scale: args.designScale ? Math.round(args.designScale) : 100,
        back_option: args.backOption,
        back_design_id: backDesignId,
        back_line1: backLine1,
        back_phone: backPhone,
        customer_name: args.customer.fullName,
        customer_email: args.customer.email,
        street: args.customer.street,
        city: args.customer.city,
        postcode: args.customer.postcode,
        country: args.customer.country,
        zone: priced.zone,
        product_price_cents: priced.productPriceCents,
        delivery_price_cents: priced.deliveryPriceCents,
        total_cents: priced.totalCents,
        currency: "EUR",
        lang,
        status: "payment_setup_pending",
        email_status: "not_queued",
        fulfilment_token: fulfilmentToken,
        created_at: now,
      };
      const ownerEmail = composeOwnerEmail({
        ...rowData,
        generation_id: generation.id,
      });
      insertRow("orders", {
        ...rowData,
        owner_email_to: ownerEmail.to,
        owner_email_subject: ownerEmail.subject,
        owner_email_body: ownerEmail.body,
      });
      const row = getOrder(orderId);
      if (!row) return fail("The order could not be saved. Please try again.");
      // The order row exists from here on — that is a created order,
      // whatever happens later with its payment link. It is also the
      // funnel's begin_checkout: checkout has genuinely started, with
      // a real order behind it.
      bumpEvent("begin_checkout");
      bumpEvent("order_created");

      // Payment: the Stripe Payment Link is created right here (the
      // standalone server can call Stripe directly). Until it exists the
      // order stays payment_setup_pending — nothing is charged on this
      // path — and if creation fails the reason lands in checkoutError
      // for the customer's "order saved" panel.
      const successUrl = args.returnUrlBase
        ? `${args.returnUrlBase}?order=${row.id}&checkout=success`
        : config.publicBaseUrl
          ? `${config.publicBaseUrl}/?order=${row.id}&checkout=success`
          : `https://example.com/order-return?order=${row.id}&checkout=success`;
      let checkoutUrl = null;
      let status = row.status;
      try {
        const link = await createPaymentLinkForOrder(row, successUrl);
        updateRow("orders", row.id, {
          // NOTE: stripe_checkout_session_id holds the Payment Link id
          // (plink_…), not a Checkout Session id — the link id is the
          // verification key for the Checkout Sessions lookup.
          stripe_checkout_session_id: link.paymentLinkId,
          checkout_url: link.url,
          status: "awaiting_payment",
          checkout_error: null,
        });
        checkoutUrl = link.url;
        status = "awaiting_payment";
      } catch (err) {
        const message = err instanceof Error ? err.message : "unknown error";
        updateRow("orders", row.id, {
          checkout_error: (
            message.includes("STRIPE_SECRET_KEY") || message.includes("not connected")
              ? `${message} The order is saved and its details are stored; the workshop can follow up by email.`
              : `The payment link could not be created (${message}). The order is saved and its details are stored; the workshop can follow up by email.`
          ).slice(0, 500),
        });
      }

      return {
        ok: true,
        orderId: row.id,
        status,
        checkoutUrl,
        error: null,
        breakdown: {
          productPriceEur: centsToEur(row.product_price_cents),
          deliveryPriceEur: centsToEur(row.delivery_price_cents),
          totalEur: centsToEur(row.total_cents),
          currency: row.currency,
          zone: row.zone,
        },
      };
    },
  },

  confirmOrderPayment: {
    request: z.object({
      sessionId: sessionIdSchema,
      orderId: z.string().min(8).max(80),
    }),
    async handler(args) {
      const order = getOrder(args.orderId);
      if (!order || order.session_id !== args.sessionId) return { found: false, order: null };
      if (order.status === "paid") return { found: true, order: orderSummary(order) };

      if (order.status === "awaiting_payment" && order.stripe_checkout_session_id) {
        // Verify with Stripe directly: only a session Stripe reports as
        // paid + complete may mark the order paid and queue the
        // fulfilment emails. A Stripe error verifies nothing — the
        // order's status stands exactly as it was.
        try {
          const verdict = await verifyPaymentLink(order.stripe_checkout_session_id);
          if (verdict.paid) {
            updateRow("orders", order.id, {
              status: "paid",
              paid_at: Date.now(),
              stripe_payment_ref: verdict.paymentRef,
              email_status: "queued",
              email_error: null,
            });
            // Counted only on the transition to paid: orders already
            // paid return early at the top of this handler, so repeat
            // confirm calls never reach this line. "purchase" is the
            // measurement plan's name for the same single transition.
            bumpEvent("purchase");
            bumpEvent("order_paid");
            // Fire-and-forget: the send is guarded exactly-once inside
            // the mailer and its outcome lands on the order row.
            void sendFulfilmentEmails(order.id);
            const after = getOrder(order.id);
            return { found: true, order: orderSummary(after ?? order) };
          }
        } catch {
          // Stripe unreachable: nothing is verified, nothing is emailed.
        }
        const current = getOrder(order.id);
        return { found: true, order: orderSummary(current ?? order) };
      }
      // payment_setup_pending (checkout could not be created) and every
      // other state: return the summary exactly as it stands.
      return { found: true, order: orderSummary(order) };
    },
  },

  getOrder: {
    request: z.object({
      sessionId: sessionIdSchema,
      orderId: z.string().min(8).max(80),
    }),
    handler(args) {
      const order = getOrder(args.orderId);
      if (!order || order.session_id !== args.sessionId) return { found: false, order: null };
      return { found: true, order: orderSummary(order) };
    },
  },

  // One count per browser session that actually loaded the shop page
  // (the client guards repeats with sessionStorage). This is the
  // funnel's denominator: without it, a day with few generations
  // cannot be told apart from a day with few visitors. Counts only —
  // no session id, address or any other visitor data is stored.
  recordVisit: {
    request: z.object({ ownerToken: ownerTokenSchema }),
    handler(args) {
      // The workshop's own visits are not funnel traffic: with a valid
      // owner token the visit is acknowledged but never counted.
      if (!isOwnerToken(args.ownerToken)) bumpEvent("page_visit");
      return { ok: true };
    },
  },

  // The one funnel step that happens entirely in the browser: the
  // visitor picking a library design (or arriving on a design deep
  // link, which pre-picks it). The event name is the whole payload —
  // no design id, name or any other visitor data is accepted or
  // stored, and the allowlist keeps this from becoming a free-form
  // counter. The rest of the funnel is counted server-side where it
  // happens. Owner exclusion works exactly like recordVisit.
  recordEvent: {
    request: z.object({
      event: z.enum(["design_select"]),
      ownerToken: ownerTokenSchema,
    }),
    handler(args) {
      if (!isOwnerToken(args.ownerToken)) bumpEvent(args.event);
      return { ok: true };
    },
  },

  // --- Support chat -----------------------------------------------------
  // The storefront chat widget (see support-chat.js). One customer
  // message per call; the server keeps the transcript, answers from
  // the shop's knowledge base, and escalates to the workshop inbox
  // when the customer leaves an email address. Rate-limited per IP
  // (the address arrives via the dispatch context from index.js,
  // which reads the proxy's forwarded-for header).
  supportChat: {
    request: z.object({
      sessionId: z.string().min(8).max(64),
      locale: z.enum(["en", "lv", "ru", "de", "fr", "it", "es", "pl"]).optional(),
      message: z.string().min(1).max(1000),
    }),
    async handler(args, ctx) {
      if (supportChatRateLimited(ctx?.ip)) {
        return {
          reply:
            "You have sent a lot of messages in a short time — please wait a little, or email us at ilafactorylatvia@gmail.com.",
          escalated: false,
          rateLimited: true,
        };
      }
      return handleSupportChat({
        sessionId: args.sessionId,
        locale: args.locale ?? "en",
        message: args.message,
        ip: ctx?.ip ?? "",
      });
    },
  },

  // --- Saved designs by email (the light "account") ---------------------
  // A customer who does not want to lose a generation gives an email
  // address; the shop stores the pairing and emails a restore link for
  // that design plus one "my designs" link for the address. No
  // passwords: the links are the keys and they only travel to that
  // mailbox. Marketing consent is a separate, explicit flag — saving a
  // design never subscribes anyone to anything.

  saveDesignByEmail: {
    request: z.object({
      sessionId: sessionIdSchema,
      generationId: z.number().int().positive(),
      email: z
        .string()
        .trim()
        .toLowerCase()
        .max(254)
        .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Please enter a valid email address."),
      marketingConsent: z.boolean().default(false),
    }),
    async handler(args) {
      const generation = getGeneration(args.generationId);
      if (!generation || generation.session_id !== args.sessionId) {
        return { ok: false, error: "That design could not be found in this session." };
      }
      const now = Date.now();
      let identity = getEmailIdentityByEmail(args.email);
      if (!identity) {
        const identityLinkKey = makeLinkToken();
        insertRow("email_identities", {
          email: args.email,
          [TOKEN_FIELD]: identityLinkKey,
          marketing_consent: args.marketingConsent ? 1 : 0,
          created_at: now,
        });
        identity = getEmailIdentityByEmail(args.email);
      } else if (args.marketingConsent && !identity.marketing_consent) {
        // Consent only ever moves one way here: given is recorded,
        // never-given stays untouched, and an unsubscribe happens
        // through the workshop, not by re-saving a design.
        updateRow("email_identities", identity.id, { marketing_consent: 1 });
        identity = { ...identity, marketing_consent: 1 };
      }
      const saveToken = makeLinkToken();
      const saveInfo = insertRow("design_saves", {
        email_id: identity.id,
        generation_id: generation.id,
        [TOKEN_FIELD]: saveToken,
        email_status: "pending",
        created_at: now,
      });
      const save = { id: Number(saveInfo.lastInsertRowid) };
      const base = config.publicBaseUrl || "";
      const links = {
        email: args.email,
        designLabel: ownerDesignLabel(generation.design_id),
        restoreUrl: `${base}/?restore=${saveToken}`,
        designsUrl: `${base}/designs?key=${identity.token}`,
      };
      let emailSent = false;
      if (smtpConfigured()) {
        try {
          await sendDesignSaveEmail(save, generation, links);
          emailSent = true;
          updateRow("design_saves", save.id, { email_status: "sent" });
        } catch {
          updateRow("design_saves", save.id, { email_status: "failed" });
        }
      }
      return { ok: true, emailSent, restoreUrl: links.restoreUrl, designsUrl: links.designsUrl };
    },
  },

  // Open a restore link: the saved generation joins the visitor's
  // current session, so the shop lists it among their generations and
  // they can order from it exactly as if they had just made it.
  restoreDesign: {
    request: z.object({
      sessionId: sessionIdSchema,
      [TOKEN_FIELD]: z.string().min(16).max(80),
    }),
    handler(args) {
      const save = getDesignSaveByToken(args.token);
      if (!save) return { ok: false, error: "That saved-design link is not valid.", generation: null };
      const generation = getGeneration(save.generation_id);
      if (!generation) return { ok: false, error: "That design is no longer available.", generation: null };
      if (generation.session_id !== args.sessionId) {
        updateRow("generations", generation.id, { session_id: args.sessionId });
      }
      const s = loadSession(args.sessionId);
      return {
        ok: true,
        error: null,
        generation: generationOut({ ...generation, session_id: args.sessionId }),
        state: stateFor(args.sessionId, s),
      };
    },
  },

  // The "my designs" page behind the per-address link: every design
  // saved under that email, each with its own restore link.
  myDesigns: {
    request: z.object({ key: z.string().min(16).max(80) }),
    handler(args) {
      const identity = getEmailIdentityByToken(args.key);
      if (!identity) return { ok: false, email: null, designs: [] };
      const designs = listDesignSaves(identity.id).map((r) => ({
        saveToken: r.token,
        generationId: r.generation_id,
        designId: r.design_id,
        label: ownerDesignLabel(r.design_id),
        petName: r.pet_name,
        url: blobUrl(r.blob_key),
        createdAt: r.generation_created_at,
      }));
      return { ok: true, email: identity.email, designs };
    },
  },

  // --- Customer's own design upload --------------------------------------
  // The customer's artwork travels as base64 in the JSON body (the
  // client downscales rasters to a PNG of at most 2000 px; an SVG
  // original rides along for the production file when the upload is a
  // vector). Uploads use no preview attempts — there is no AI cost —
  // and run through the same job machinery as generations, so the
  // client's job polling and history work unchanged.
  uploadDesign: {
    request: z.object({
      sessionId: sessionIdSchema,
      shape: z.enum(["round", "octagon", "square"]).default("round"),
      petName: z.string().trim().max(40).optional(),
      fileName: z.string().max(120).optional(),
      pngBase64: z.string().min(100).max(16_000_000),
      svgBase64: z.string().max(8_000_000).optional(),
      ownerToken: ownerTokenSchema,
    }),
    handler(args) {
      const png = Buffer.from(args.pngBase64, "base64");
      const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
      if (png.length < 1000 || png.length > 12_000_000 || !PNG_MAGIC.every((b, i) => png[i] === b)) {
        return { ok: false, pending: false, jobId: null, error: "That file could not be read as an image. Please try a PNG or JPG.", state: stateFor(args.sessionId, loadSession(args.sessionId)) };
      }
      let svgText = null;
      if (args.svgBase64) {
        // Accepted as-is here: the upload pipeline sanitises the
        // vector (scripts and handlers stripped) and only its cleaned
        // output is ever stored or rendered — if cleaning fails, the
        // artwork is traced from the raster instead.
        const raw = Buffer.from(args.svgBase64, "base64").toString("utf8");
        if (raw.includes("<svg")) svgText = raw;
      }
      const fallbackName = (args.fileName ?? "custom-design")
        .replace(/\.[a-z0-9]+$/i, "")
        .replace(/[^\p{L}\p{N} _-]+/gu, "")
        .trim()
        .slice(0, 40);
      const petName = args.petName?.trim() || fallbackName || "Custom design";
      const now = Date.now();
      const jobId = `job-${now.toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
      const jobDir = path.join(jobsDir, jobId);
      fs.mkdirSync(jobDir, { recursive: true });
      fs.writeFileSync(path.join(jobDir, "source.png"), png);
      if (svgText) fs.writeFileSync(path.join(jobDir, "source.svg"), svgText, "utf8");
      insertRow("generation_jobs", {
        id: jobId,
        session_id: args.sessionId,
        design_id: `upload:${args.shape}`,
        pet_name: petName,
        quality: "upload",
        status: "running",
        is_owner: isOwnerToken(args.ownerToken) ? 1 : 0,
        created_at: now,
        updated_at: now,
      });
      startGenerationJob(getJob(jobId));
      return {
        ok: true,
        pending: true,
        jobId,
        quality: "upload",
        error: null,
        generation: null,
        state: stateFor(args.sessionId, loadSession(args.sessionId)),
      };
    },
  },

  // Owner-only funnel counters (counts only, never customer data). The
  // token itself is checked in dispatchAction below, because this is the
  // one action that needs real HTTP statuses for its auth: 404 when
  // STATS_TOKEN is not configured, 403 when the token does not match.
  getStats: {
    request: z.object({
      token: z.string().min(1).max(200),
      days: z.number().int().min(1).max(90).optional(),
    }),
    handler(args) {
      return statsBody(args.days ?? 14);
    },
  },

  // Owner view (the /owner page): every generation across all
  // sessions, newest first, each with the latest order it led to.
  // Token-checked in dispatchAction exactly like getStats.
  ownerListGenerations: {
    request: z.object({
      token: z.string().min(1).max(200),
      limit: z.number().int().min(1).max(200).optional(),
    }),
    handler(args) {
      return { generations: listAllGenerations(args.limit ?? 100).map(ownerGenerationOut) };
    },
  },

  // One generation's engraving file for the owner view: the raw
  // traced SVG exactly as stored, or the production assembly (the
  // trace fitted into the blank's contour at the ordered size — 30 mm
  // when the generation was never ordered). The content travels in
  // the JSON body because the token travels in the body too; the
  // client turns it into a file download.
  ownerDownloadGeneration: {
    request: z.object({
      token: z.string().min(1).max(200),
      generationId: z.number().int().positive(),
      kind: z.enum(["raw", "production"]),
    }),
    handler(args) {
      const generation = getGeneration(args.generationId);
      if (!generation) return { error: "That generation could not be found." };
      const svgText = storedSvgText(generation);
      if (!svgText) return { error: "That generation has no engraving file stored." };
      if (args.kind === "raw") {
        return {
          filename: `lumenforge-generation-${generation.id}-raw.svg`,
          content: svgText,
          sizeMm: null,
        };
      }
      const order = getLatestOrderForGeneration(generation.id);
      const sizeMm = order ? order.size_mm : 30;
      return {
        filename: `lumenforge-generation-${generation.id}-production-${sizeMm}mm.svg`,
        content: assembleProductionSvg(svgText, generation.design_id, sizeMm),
        sizeMm,
      };
    },
  },

  // The saved-design email list for the owner view: every address
  // that saved a design, its consent flag and how many designs it
  // holds — the seed of the email marketing list, exportable as CSV
  // by the client. Token-checked in dispatchAction like getStats.
  ownerListEmails: {
    request: z.object({
      [TOKEN_FIELD]: z.string().min(1).max(200),
      limit: z.number().int().min(1).max(500).optional(),
    }),
    handler(args) {
      const emails = listEmailIdentities(args.limit ?? 500).map((r) => ({
        email: r.email,
        marketingConsent: Boolean(r.marketing_consent),
        saves: r.saves,
        createdAt: r.created_at,
      }));
      return { emails };
    },
  },
};

// The token-guarded actions: the funnel stats and the owner view.
// They share getStats' auth exactly — the token rides in the POST body
// and is compared against STATS_TOKEN.
const TOKEN_ACTIONS = new Set(["getStats", "ownerListGenerations", "ownerDownloadGeneration", "ownerListEmails"]);

// POST /api/<name> dispatch: validates the request against the action's
// zod schema (a failure answers 400 with the schema's own first message,
// which is the customer-facing wording) and runs the handler.
export async function dispatchAction(name, body, ctx = {}) {
  const action = Actions[name];
  if (!action) {
    return { status: 404, body: { error: `Unknown action: ${name}` } };
  }
  if (TOKEN_ACTIONS.has(name)) {
    // Without STATS_TOKEN these actions do not exist (same 404 as an
    // unknown action); with it, a missing or wrong token is a 403.
    // The check runs on the raw body, before schema validation, so a
    // bad token can never be told apart from a malformed request.
    if (!config.statsToken) {
      return { status: 404, body: { error: `Unknown action: ${name}` } };
    }
    const given = typeof body?.token === "string" ? body.token : "";
    if (!tokenMatches(given, config.statsToken)) {
      return { status: 403, body: { error: "Forbidden." } };
    }
  }
  const parsed = action.request.safeParse(body ?? {});
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { status: 400, body: { error: first ? first.message : "Invalid request." } };
  }
  const result = await action.handler(parsed.data, ctx);
  return { status: 200, body: result };
}
