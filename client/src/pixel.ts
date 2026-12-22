// Meta (Facebook) ad pixel — conversion measurement only, nothing
// customer-visible. Loaded by the shop App alone (never by the /owner
// page), and fully disabled in owner mode: the workshop's own visits,
// generations and test orders must not train or pollute the ad data,
// the same reason the funnel counter skips owner sessions.
//
// Events:
//   PageView         — once, when the shop loads (single-view SPA: the
//                      whole configurator and the post-payment return
//                      are the same page, told apart by query string)
//   Lead             — a design or lettering generation succeeds
//   InitiateCheckout — an order is created, just before the buyer is
//                      sent to the hosted payment page
//   Purchase         — the return view first sees the order as paid;
//                      value + currency come from the order itself, and
//                      the event carries the order id as its eventID so
//                      a future server-side (Conversions API) Purchase
//                      can be deduplicated against it.

import { getOwnerToken } from "./api";

const PIXEL_ID = "154248571107389";

type FbqFn = ((...args: unknown[]) => void) & {
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  callMethod?: (...args: unknown[]) => void;
};

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: unknown;
  }
}

let initialised = false;

export function initPixel(): void {
  if (initialised || typeof window === "undefined") return;
  initialised = true;
  if (getOwnerToken()) return; // owner mode: stay completely silent

  // The standard Meta stub: queues calls until fbevents.js arrives and
  // takes over window.fbq itself.
  const w = window;
  if (!w.fbq) {
    const fbq: FbqFn = (...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args);
      else (fbq.queue ??= []).push(args);
    };
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    w.fbq = fbq;
    w._fbq = fbq;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    const first = document.getElementsByTagName("script")[0];
    if (first?.parentNode) first.parentNode.insertBefore(script, first);
    else document.head.appendChild(script);
  }
  const fbq = w.fbq;
  if (fbq) {
    fbq("init", PIXEL_ID);
    fbq("track", "PageView");
  }
}

function track(event: string, params?: Record<string, unknown>, eventId?: string): void {
  initPixel();
  const fbq = typeof window !== "undefined" ? window.fbq : undefined;
  if (!fbq || getOwnerToken()) return;
  if (eventId) fbq("track", event, params ?? {}, { eventID: eventId });
  else if (params) fbq("track", event, params);
  else fbq("track", event);
}

// A finished preview generation (library design or lettering). The
// design id names the design — or, for lettering, the style, technique
// and shape — which is all the ad side needs; the pet's name is never
// sent.
export function trackGenerationSuccess(designId: string): void {
  track("Lead", {
    content_name: designId,
    content_category: designId.startsWith("lettering:") ? "lettering" : "design",
  });
}

// The order exists on the server and the buyer is about to be sent to
// the payment page. Value/currency ride along when the server returned
// the price breakdown; the event fires either way.
export function trackInitiateCheckout(args: {
  orderId: string | null;
  totalEur?: number;
  currency?: string;
}): void {
  const params: Record<string, unknown> = {};
  if (typeof args.totalEur === "number") {
    params.value = args.totalEur;
    params.currency = args.currency ?? "EUR";
  }
  track("InitiateCheckout", params, args.orderId ? `initiate-checkout-${args.orderId}` : undefined);
}

// Fired once per order (a session marker guards reloads of the return
// page; the eventID guards everything else).
export function trackPurchase(order: { id: string; totalEur: number; currency: string }): void {
  const key = `lumenforge-pixel-purchase-${order.id}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // storage blocked: fire anyway — the App's own guard and the
    // eventID keep duplicates down
  }
  track(
    "Purchase",
    { value: order.totalEur, currency: order.currency || "EUR" },
    `purchase-${order.id}`,
  );
}
