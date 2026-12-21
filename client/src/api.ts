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
  recordVisit: () => call<{ ok: boolean }>("recordVisit", {}),
  getGenerationState: (args: { sessionId: string }) => call<GenState>("getGenerationState", args),
  generateDesign: (args: { sessionId: string; designId: string; petName: string }) =>
    call<GenerateResult>("generateDesign", args),
  generateLettering: (args: {
    sessionId: string;
    styleId: string;
    technique?: "line" | "relief";
    shape?: "round" | "octagonal" | "hammer";
    petName: string;
  }) => call<GenerateResult>("generateLettering", args),
  getGenerationJob: (args: { sessionId: string; jobId: string }) =>
    call<JobResult>("getGenerationJob", args),
  createOrder: (args: CreateOrderArgs) => call<CreateOrderResult>("createOrder", args),
  confirmOrderPayment: (args: { sessionId: string; orderId: string }) =>
    call<OrderLookup>("confirmOrderPayment", args),
  getOrder: (args: { sessionId: string; orderId: string }) => call<OrderLookup>("getOrder", args),
};

// Type helper kept from the Space client: ApiResponse<typeof api, "x">
// is the resolved return type of api.x.
export type ApiResponse<T, K extends keyof T> =
  T[K] extends (args: never) => Promise<infer R> ? R : never;
