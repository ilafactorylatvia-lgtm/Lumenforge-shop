// Stripe payments via the official Stripe API (the `stripe` npm package)
// with the workshop's own secret key from STRIPE_SECRET_KEY.
//
// Route: Payment Links, exactly as in the Space version —
//   1. Two standing products ("Personalised engraved pet ID tag" and
//      "Delivery"), created once in the workshop's Stripe account and
//      reused for every order (their ids are cached in the settings
//      table).
//   2. Per order: a one-off price on each product, then a Payment Link
//      with both prices as line items, metadata { order_id } on the link
//      and on the payment intent, and an after_completion redirect back
//      to the shop page.
//   3. Verification: list the Checkout Sessions created from the link —
//      a session with payment_status "paid" and status "complete" proves
//      payment; its payment_intent is the payment reference.
import Stripe from "stripe";
import { config } from "./config.js";
import { getSetting, setSetting } from "./db.js";

let client = null;

export function stripeConfigured() {
  return Boolean(config.stripeSecretKey);
}

function stripe() {
  if (!config.stripeSecretKey) {
    throw new Error(
      "Online payment is not open yet — the workshop has not connected Stripe (STRIPE_SECRET_KEY is not set).",
    );
  }
  if (!client) client = new Stripe(config.stripeSecretKey);
  return client;
}

const PRODUCT_DEFS = [
  { role: "tag", name: "Personalised engraved pet ID tag" },
  { role: "delivery", name: "Delivery" },
];

async function ensureProduct(role, name) {
  const cached = getSetting(`stripe_product_${role}`);
  if (cached) return cached;
  const s = stripe();
  // Reuse a product from a previous boot/deploy if one is already marked.
  const listed = await s.products.list({ active: true, limit: 100 });
  const existing = listed.data.find((p) => p.metadata?.lumenforge_role === role);
  const product =
    existing ??
    (await s.products.create({ name, metadata: { lumenforge_role: role } }));
  setSetting(`stripe_product_${role}`, product.id);
  return product.id;
}

export async function ensureProducts() {
  const ids = {};
  for (const def of PRODUCT_DEFS) ids[def.role] = await ensureProduct(def.role, def.name);
  return ids;
}

// Creates the order's Payment Link. Returns { paymentLinkId, url }.
export async function createPaymentLinkForOrder(order, successUrl) {
  const s = stripe();
  const products = await ensureProducts();
  const currency = (order.currency || "EUR").toLowerCase();
  const tagPrice = await s.prices.create({
    product: products.tag,
    currency,
    unit_amount: order.product_price_cents,
  });
  const deliveryPrice = await s.prices.create({
    product: products.delivery,
    currency,
    unit_amount: order.delivery_price_cents,
  });
  const link = await s.paymentLinks.create({
    line_items: [
      { price: tagPrice.id, quantity: 1 },
      { price: deliveryPrice.id, quantity: 1 },
    ],
    metadata: { order_id: order.id },
    payment_intent_data: { metadata: { order_id: order.id } },
    after_completion: { type: "redirect", redirect: { url: successUrl } },
  });
  return { paymentLinkId: link.id, url: link.url };
}

// Checks whether any Checkout Session from this Payment Link is paid.
// Returns { paid, paymentRef }. Throws on Stripe API errors — callers
// treat a throw as "not verified", never as "paid".
export async function verifyPaymentLink(paymentLinkId) {
  const s = stripe();
  const sessions = await s.checkout.sessions.list({
    payment_link: paymentLinkId,
    limit: 10,
  });
  const paidSession = sessions.data.find(
    (sess) => sess.payment_status === "paid" && sess.status === "complete",
  );
  if (!paidSession) return { paid: false, paymentRef: null };
  return {
    paid: true,
    paymentRef:
      typeof paidSession.payment_intent === "string"
        ? paidSession.payment_intent
        : (paidSession.payment_intent?.id ?? null),
  };
}
