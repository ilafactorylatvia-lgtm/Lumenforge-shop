// HTTP client for the standalone shop server. Each method POSTs its
// arguments as JSON to /api/<actionName> and resolves with the action's
// result — the same shapes the Space's action client returned. A
// non-2xx answer (validation failure, server error) rejects with an
// Error carrying the server's message, which is the customer-facing
// wording from the server's validation schemas.

export interface Generation {
  id: number;
  designId: string;
  petName: string;
  url: string;
  svgUrl: string | null;
  quality: string | null;
  createdAt: number;
}

export interface GenState {
  used: number;
  limit: number;
  remaining: number;
  resetAt: number | null;
  serverNow: number;
  generations: Generation[];
}

export interface GenerateResult {
  ok: boolean;
  pending: boolean;
  jobId: string | null;
  quality: string | null;
  error: string | null;
  generation: Generation | null;
  state: GenState;
}

export interface JobResult {
  status: "running" | "done" | "failed";
  stage: string | null;
  error: string | null;
  generation: Generation | null;
  state: GenState;
}

export type OrderStatus = "awaiting_payment" | "paid" | "payment_setup_pending" | "cancelled";
export type EmailStatus = "not_queued" | "queued" | "sent" | "failed";

export interface OrderSummary {
  id: string;
  status: OrderStatus;
  emailStatus: EmailStatus;
  designId: string;
  petName: string;
  sizeMm: number;
  metal: string;
  backOption: string;
  productPriceEur: number;
  deliveryPriceEur: number;
  totalEur: number;
  currency: string;
  createdAt: number;
  paidAt: number | null;
  checkoutUrl: string | null;
  checkoutError: string | null;
}

export interface CreateOrderResult {
  ok: boolean;
  orderId: string | null;
  status: OrderStatus | null;
  checkoutUrl: string | null;
  error: string | null;
  breakdown: {
    productPriceEur: number;
    deliveryPriceEur: number;
    totalEur: number;
    currency: string;
    zone: string;
  } | null;
}

export interface OrderLookup {
  found: boolean;
  order: OrderSummary | null;
}

export interface CreateOrderArgs {
  sessionId: string;
  returnUrlBase?: string;
  // The language the buyer is shopping in (one of the shop's eight
  // locale codes). Stored on the order so follow-up email — the
  // payment reminder — can be written in the same language.
  lang?: string;
  generationId: number;
  sizeMm: number;
  metal: "steel" | "brass" | "copper";
  designScale?: number;
  backOption: "text" | "design" | "none";
  backDesignId?: string | null;
  backLine1?: string | null;
  backPhone: string;
  customer: {
    fullName: string;
    email: string;
    street: string;
    city: string;
    postcode: string;
    country: string;
  };
}

// Owner mode: the workshop's own browser stores the owner token (the
// same one the stats endpoint uses) in localStorage, entered once on
// the /owner page. When present it rides along on visit and generation
// requests, and the server answers as the owner: no preview attempts
// are consumed, no cooldown starts, and the funnel counters skip the
// visit and the generations. Absent or wrong, nothing changes — the
// requests are ordinary customer requests.
const OWNER_TOKEN_KEY = "lumenforge-owner-token";

export function getOwnerToken(): string | null {
  try {
    const v = localStorage.getItem(OWNER_TOKEN_KEY);
    return v && v.length > 0 ? v : null;
  } catch {
    return null;
  }
}

export function setOwnerToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(OWNER_TOKEN_KEY, token);
    else localStorage.removeItem(OWNER_TOKEN_KEY);
  } catch {
    // storage blocked: owner mode simply stays off
  }
}

function ownerArgs(): { ownerToken?: string } {
  const token = getOwnerToken();
  return token ? { ownerToken: token } : {};
}

export interface OwnerGeneration {
  id: number;
  createdAt: number;
  kind: "design" | "lettering";
  designId: string;
  label: string;
  petName: string;
  previewUrl: string;
  hasSvg: boolean;
  order: { id: string; sizeMm: number; status: string } | null;
}

export interface OwnerDownload {
  filename?: string;
  content?: string;
  sizeMm?: number | null;
  error?: string;
}

export interface SaveDesignResult {
  ok: boolean;
  error?: string;
  emailSent?: boolean;
  restoreUrl?: string;
  designsUrl?: string;
}

export interface RestoreResult {
  ok: boolean;
  error: string | null;
  generation: Generation | null;
  state: GenState;
}

export interface SavedDesign {
  saveToken: string;
  generationId: number;
  designId: string;
  label: string;
  petName: string;
  url: string;
  createdAt: number;
}

export interface MyDesignsResult {
  ok: boolean;
  email: string | null;
  designs: SavedDesign[];
}

export interface OwnerEmail {
  email: string;
  marketingConsent: boolean;
  saves: number;
  createdAt: number;
}

async function call<T>(name: string, args: unknown): Promise<T> {
  const res = await fetch(`/api/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(args ?? {}),
  });
  const data = (await res.json().catch(() => null)) as { error?: string } | T | null;
  if (!res.ok) {
    const message =
      data && typeof data === "object" && "error" in data && typeof data.error === "string"
        ? data.error
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  recordVisit: () => call<{ ok: boolean }>("recordVisit", ownerArgs()),
  // Funnel events the client can see (the rest of the funnel is
  // counted server-side at its single points). Counts only — the
  // event name is the whole payload, never anything about the visitor.
  recordEvent: (args: { event: "design_select" }) =>
    call<{ ok: boolean }>("recordEvent", { ...args, ...ownerArgs() }),
  getGenerationState: (args: { sessionId: string }) => call<GenState>("getGenerationState", args),
  generateDesign: (args: { sessionId: string; designId: string; petName: string }) =>
    call<GenerateResult>("generateDesign", { ...args, ...ownerArgs() }),
  generateLettering: (args: {
    sessionId: string;
    styleId: string;
    technique?: "line" | "relief";
    shape?: "round" | "octagon" | "square";
    petName: string;
  }) => call<GenerateResult>("generateLettering", { ...args, ...ownerArgs() }),
  getGenerationJob: (args: { sessionId: string; jobId: string }) =>
    call<JobResult>("getGenerationJob", args),
  saveDesignByEmail: (args: {
    sessionId: string;
    generationId: number;
    email: string;
    marketingConsent: boolean;
  }) => call<SaveDesignResult>("saveDesignByEmail", args),
  restoreDesign: (args: { sessionId: string; token: string }) =>
    call<RestoreResult>("restoreDesign", args),
  myDesigns: (args: { key: string }) => call<MyDesignsResult>("myDesigns", args),
  uploadDesign: (args: {
    sessionId: string;
    shape: "round" | "octagon" | "square";
    petName?: string;
    fileName?: string;
    pngBase64: string;
    svgBase64?: string;
  }) => call<GenerateResult>("uploadDesign", { ...args, ...ownerArgs() }),
  createOrder: (args: CreateOrderArgs) => call<CreateOrderResult>("createOrder", args),
  confirmOrderPayment: (args: { sessionId: string; orderId: string }) =>
    call<OrderLookup>("confirmOrderPayment", args),
  getOrder: (args: { sessionId: string; orderId: string }) => call<OrderLookup>("getOrder", args),
  ownerListGenerations: (args: { token: string; limit?: number }) =>
    call<{ generations: OwnerGeneration[] }>("ownerListGenerations", args),
  ownerDownloadGeneration: (args: {
    token: string;
    generationId: number;
    kind: "raw" | "production";
  }) => call<OwnerDownload>("ownerDownloadGeneration", args),
  ownerListEmails: (args: { token: string; limit?: number }) =>
    call<{ emails: OwnerEmail[] }>("ownerListEmails", args),
  // The support chat widget (src/support-chat.tsx): one message per
  // call; the server keeps the transcript and answers from the shop's
  // knowledge base.
  supportChat: (args: { sessionId: string; locale: string; message: string }) =>
    call<{ reply: string; escalated: boolean }>("supportChat", args),
};

// Type helper kept from the Space client: ApiResponse<typeof api, "x">
// is the resolved return type of api.x.
export type ApiResponse<T, K extends keyof T> =
  T[K] extends (args: never) => Promise<infer R> ? R : never;
