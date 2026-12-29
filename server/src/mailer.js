// Fulfilment emails over SMTP (nodemailer). On a verified payment the
// workshop gets the full order email with the production SVG attached,
// and the customer gets a confirmation. Sending is guarded to be
// exactly-once per order: only an order whose email_status is "queued"
// is sent, an in-flight set prevents parallel sends, and a sent order
// stays sent.
import fs from "node:fs";
import nodemailer from "nodemailer";
import { config } from "./config.js";
import { blobFilePath, db, getGeneration, getOrder, updateRow } from "./db.js";
import { composeCustomerEmail, composeDesignSaveEmail, composePaymentReminderEmail } from "./emails.js";
import { verifyPaymentLink } from "./stripe.js";
import { assembleProductionSvg } from "./production.js";
import { ensureOrderSnapshot } from "./snapshot.js";

let transporter = null;

export function smtpConfigured() {
  return Boolean(config.smtp.host && config.smtp.user);
}

function mailer() {
  if (!smtpConfigured()) {
    throw new Error(
      "Email is not configured on the server (SMTP_HOST / SMTP_USER are not set), so the fulfilment emails could not be sent. The order is paid and its email payload is stored on the order row.",
    );
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
    });
  }
  return transporter;
}

const mailFrom = () => config.smtp.from || config.smtp.user;

const sending = new Set();

export async function sendFulfilmentEmails(orderId) {
  if (sending.has(orderId)) return;
  const order = getOrder(orderId);
  if (!order || order.email_status !== "queued") return;
  sending.add(orderId);
  try {
    const generation = getGeneration(order.generation_id);
    if (!generation?.svg_blob_key) {
      throw new Error("The production SVG for this order is not stored.");
    }
    if (!generation.svg_text) {
      // Generations completed before order fulfilment storage existed
      // keep their SVG only as a blob; the payload stays on the order
      // row as the designed fallback.
      throw new Error(
        "This generation's production SVG predates order fulfilment storage and cannot be attached automatically.",
      );
    }
    const tx = mailer();
    const attachments = [
      {
        filename: `lumenforge-order-${order.id}-production.svg`,
        // The stored generation SVG is the pipeline's raw trace
        // (pixel frame, no physical size). What the workshop receives
        // is the production assembly: the same traced design fitted
        // into the ordered shape's contour at the ordered size, in
        // millimetres (see production.js).
        content: assembleProductionSvg(generation.svg_text, order.design_id, order.size_mm),
        contentType: "image/svg+xml",
      },
    ];
    // The preview snapshot rides along when it can be composed — it is
    // the record of what the customer saw at purchase time. Best
    // effort: ensureOrderSnapshot never throws, and a missing file
    // simply means the email goes out with the SVG alone.
    const snapshotKey = await ensureOrderSnapshot(order);
    if (snapshotKey) {
      const snapshotPath = blobFilePath(snapshotKey);
      if (snapshotPath) {
        attachments.push({
          filename: `lumenforge-order-${order.id}-preview.png`,
          path: snapshotPath,
          contentType: "image/png",
        });
      }
    }
    // 1. The workshop order email, with the production SVG attached.
    await tx.sendMail({
      from: mailFrom(),
      to: order.owner_email_to,
      subject: order.owner_email_subject,
      text: order.owner_email_body,
      attachments,
    });
    // 2. The customer confirmation, no attachment.
    const customer = composeCustomerEmail(order);
    await tx.sendMail({
      from: mailFrom(),
      to: customer.to,
      subject: customer.subject,
      text: customer.body,
    });
    updateRow("orders", orderId, { email_status: "sent", email_error: null });
  } catch (err) {
    updateRow("orders", orderId, {
      email_status: "failed",
      email_error:
        err instanceof Error ? err.message.slice(0, 500) : "The fulfilment emails could not be sent.",
    });
  } finally {
    sending.delete(orderId);
  }
}

// --- abandoned-checkout reminder -------------------------------------------
// One reminder email per order, ever. An order qualifies when its
// payment link exists but no payment landed (status awaiting_payment),
// it was created 3–72 hours ago, it carries a customer email and a
// stored checkout link, and no reminder has been claimed yet. Two
// hard guards on top of the window:
//  - Orders created before 2026-12-28 (Europe/Riga) are NEVER
//    reminded — the shop's first days hold test orders (e.g. the REX
//    order of 2026-12-19) that must not wake up in a customer's inbox.
//  - Before emailing, the payment is re-checked with Stripe: an order
//    whose link was in fact paid (the customer paid but never returned
//    to the shop to confirm) is skipped, never reminded. A Stripe error
//    verifies nothing, so it also skips — the next sweep retries.
// The reminder is claimed by stamping reminder_sent_at BEFORE the
// send (an atomic UPDATE … WHERE reminder_sent_at IS NULL), so a
// crash or a parallel sweep can never produce a second one; a failed
// send is logged and the stamp stands, exactly-once like the
// fulfilment emails above. The email is composed in the language
// stored on the order (orders.lang — the language the customer
// shopped in); composePaymentReminderEmail picks the text by it.
const REMINDER_MIN_AGE_MS = 3 * 60 * 60 * 1000;
const REMINDER_MAX_AGE_MS = 72 * 60 * 60 * 1000;
const REMINDER_EPOCH_MS = Date.UTC(2026, 11, 27, 22, 0, 0); // 2026-12-28 00:00 Europe/Riga
const REMINDER_SWEEP_MS = 30 * 60 * 1000;

async function sendPaymentReminder(order) {
  if (order.stripe_checkout_session_id) {
    let verdict;
    try {
      verdict = await verifyPaymentLink(order.stripe_checkout_session_id);
    } catch {
      return; // Stripe unreachable: nothing verified — skip this round.
    }
    if (verdict.paid) {
      console.log(
        `payment reminder: order ${order.id} is in fact paid at Stripe — no reminder sent`,
      );
      return;
    }
  }
  const claim = db
    .prepare(
      "UPDATE orders SET reminder_sent_at = ? WHERE id = ? AND reminder_sent_at IS NULL",
    )
    .run(Date.now(), order.id);
  if (claim.changes === 0) return; // another sweep got there first
  const mail = composePaymentReminderEmail(order);
  const tx = mailer();
  await tx.sendMail({
    from: mailFrom(),
    to: mail.to,
    subject: mail.subject,
    text: mail.body,
  });
  console.log(`payment reminder sent: order ${order.id} to ${mail.to}`);
}

let reminderSweepRunning = false;

export async function sweepPaymentReminders() {
  if (reminderSweepRunning) return;
  if (!smtpConfigured()) return; // nowhere to send from — stay silent
  reminderSweepRunning = true;
  try {
    const now = Date.now();
    const candidates = db
      .prepare(
        `SELECT * FROM orders
         WHERE status = 'awaiting_payment'
           AND customer_email <> ''
           AND checkout_url IS NOT NULL AND checkout_url <> ''
           AND reminder_sent_at IS NULL
           AND created_at >= ?
           AND created_at <= ?
           AND created_at >= ?
         ORDER BY created_at ASC`,
      )
      .all(
        REMINDER_EPOCH_MS,
        now - REMINDER_MIN_AGE_MS,
        now - REMINDER_MAX_AGE_MS,
      );
    for (const order of candidates) {
      try {
        await sendPaymentReminder(order);
      } catch (err) {
        console.error(
          `payment reminder failed for order ${order.id}:`,
          err instanceof Error ? err.message : err,
        );
      }
    }
  } finally {
    reminderSweepRunning = false;
  }
}

export function startPaymentReminderSweep() {
  void sweepPaymentReminders();
  const timer = setInterval(() => void sweepPaymentReminders(), REMINDER_SWEEP_MS);
  timer.unref?.();
}

// The support-chat escalation: when a chat customer leaves an email
// address, the whole transcript goes to the workshop inbox so a human
// can reply personally. The destination is fixed in support-chat.js
// (the shop's published contact inbox), not the order owner address.
export async function sendSupportChatEscalation({ inbox, customerEmail, locale, transcript }) {
  const tx = mailer();
  await tx.sendMail({
    from: mailFrom(),
    to: inbox,
    replyTo: customerEmail,
    subject: `Support chat escalation — ${customerEmail}`,
    text: [
      "A visitor used the support chat on lumen-forge.store and left an email address.",
      `Customer email: ${customerEmail}`,
      `Chat language: ${locale}`,
      "",
      "Transcript:",
      transcript,
    ].join("\n"),
  });
  return true;
}

// The save-my-design email, with the generation's composite preview
// attached so the design also lives in the customer's inbox. Returns
// true when the mail went out; a failure is the caller's to record on
// the save row — the save itself never depends on the mail.
export async function sendDesignSaveEmail(save, generation, links) {
  const tx = mailer();
  const mail = composeDesignSaveEmail({
    email: links.email,
    petName: generation.pet_name,
    designLabel: links.designLabel,
    restoreUrl: links.restoreUrl,
    designsUrl: links.designsUrl,
  });
  const attachments = [];
  const preview = generation.blob_key ? blobFilePath(generation.blob_key) : null;
  if (preview && fs.existsSync(preview)) {
    attachments.push({ filename: `lumenforge-${generation.pet_name}-design.png`, path: preview });
  }
  await tx.sendMail({
    from: mailFrom(),
    to: mail.to,
    subject: mail.subject,
    text: mail.body,
    attachments,
  });
  return true;
}
