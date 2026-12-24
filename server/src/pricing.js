// Single source of truth for all money in the shop. The server is
// authoritative: createOrder computes every total from these tables and
// the client only mirrors them for display.
//
// All amounts are EUR. priceOrder() works in integer cents so totals
// never drift on floating point.

export const TAG_PRICES_EUR = {
  // Owner lowered all prices by €15 on 2026-12-19 (were 42/45/48/56/58).
  20: 27,
  25: 30,
  30: 33,
  35: 41,
  40: 43,
};

export const TAG_SIZES_MM = [20, 25, 30, 35, 40];

// A second design engraved on the back costs +50% of the tag price.
// Back options "text" and "none" add nothing.
export const BACK_DESIGN_SURCHARGE_RATE = 0.5;

export const DELIVERY_RATES_EUR = {
  // Owner-approved rates (2026-12-19).
  latvia: 5.9,
  eu: 9.7,
  // United Kingdom and Norway ship at their own rate.
  uk_norway: 9.9,
  // Owner-set rate (2026-12-19): USA delivery starts at €20.
  usa: 20.0,
  rest_of_world: 20.0,
};

// EU member states (ISO 3166-1 alpha-2). Latvia is checked before this
// set, and the USA before it too, in zoneForCountry().
const EU_COUNTRY_CODES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE",
]);

// Production and transit times, in business days (owner-supplied
// 2026-12-24; transit is Latvijas Pasts, from handover to the buyer).
// This is the single source for every delivery-time promise the shop
// makes: the /shipping/ page, the structured data in seo.js and — via
// its mirror in client/src/App.tsx — the checkout's estimated-delivery
// window all read these numbers.
export const PRODUCTION_DAYS = { min: 2, max: 3 };

export const TRANSIT_DAYS_BY_COUNTRY = {
  LV: { min: 1, max: 3 },
  DE: { min: 4, max: 7 },
  FR: { min: 4, max: 6 },
  IT: { min: 5, max: 8 },
  ES: { min: 5, max: 8 },
  PL: { min: 3, max: 5 },
  GB: { min: 6, max: 8 },
  NO: { min: 5, max: 10 },
  US: { min: 7, max: 14 },
};

// Fallbacks for countries without their own line above: the EU as a
// whole runs up to 10 business days, the rest of the world 10–21.
export const TRANSIT_DAYS_BY_ZONE = {
  latvia: { min: 1, max: 3 },
  eu: { min: 3, max: 10 },
  uk_norway: { min: 5, max: 10 },
  usa: { min: 7, max: 14 },
  rest_of_world: { min: 10, max: 21 },
};

export function transitForCountry(country) {
  const code = String(country).trim().toUpperCase();
  return (
    TRANSIT_DAYS_BY_COUNTRY[code] ??
    TRANSIT_DAYS_BY_ZONE[zoneForCountry(code)]
  );
}

// Country arrives as an ISO alpha-2 code from the checkout's country
// select. Anything unrecognised falls into rest_of_world.
export function zoneForCountry(country) {
  const code = String(country).trim().toUpperCase();
  if (code === "LV") return "latvia";
  if (code === "US" || code === "USA") return "usa";
  if (code === "GB" || code === "NO") return "uk_norway";
  if (EU_COUNTRY_CODES.has(code)) return "eu";
  return "rest_of_world";
}

export function priceOrder({ sizeMm, backOption, country }) {
  const baseEur = TAG_PRICES_EUR[sizeMm];
  if (baseEur === undefined) return null;
  const productEur =
    backOption === "design" ? baseEur * (1 + BACK_DESIGN_SURCHARGE_RATE) : baseEur;
  const zone = zoneForCountry(country);
  const deliveryEur = DELIVERY_RATES_EUR[zone];
  const productPriceCents = Math.round(productEur * 100);
  const deliveryPriceCents = Math.round(deliveryEur * 100);
  return {
    zone,
    productPriceCents,
    deliveryPriceCents,
    totalCents: productPriceCents + deliveryPriceCents,
  };
}

export const centsToEur = (cents) => cents / 100;
