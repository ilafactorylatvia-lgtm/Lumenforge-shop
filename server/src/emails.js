// Order email composition — the texts are the workshop's, unchanged from
// the Space version. The full owner email is composed once at order
// creation and stored on the order row, so the fulfilment send uses it
// exactly as written; the production SVG travels as an attachment, never
// as a link.
import { config } from "./config.js";
import { shapeOfDesignId } from "./production.js";

export const LETTERING_STYLE_NAMES = {
  graffiti: "Graffiti",
  "luxury-calligraphy": "Luxury Calligraphy",
  "gothic-blackletter": "Gothic Blackletter",
  "wild-west-western": "Wild West Western",
  "norse-viking": "Norse Viking",
  "vintage-cartoon": "Vintage Cartoon",
  "japanese-ink": "Japanese Ink",
  "art-nouveau": "Art Nouveau",
  "cyberpunk-tech": "Cyberpunk Tech",
  "luxury-monogram": "Luxury Monogram",
  "celtic-nordic-ornamental": "Celtic Nordic Ornamental",
  egyptian: "Egyptian",
  "greek-mythology": "Greek Mythology",
  "roman-legion": "Roman Legion",
  "medieval-knight": "Medieval Knight",
  pirate: "Pirate",
  steampunk: "Steampunk",
  "space-scifi": "Space Sci-Fi",
  "rock-metal": "Rock Metal",
  "art-deco": "Art Deco",
};

export const METAL_NAMES = {
  steel: "Stainless steel",
  brass: "Brass",
  copper: "Copper",
};

// The tag shapes the shop sells (owner, 2026-12-21): exactly these
// three, lettering only — the design library is round-only. The square
// name carries its corner radius because that is part of the shape's
// definition, not a size option.
export const SHAPE_NAMES = {
  round: "Round",
  octagon: "Octagon",
  square: "Square (1 mm corners)",
};

// The shape an order's front is engraved on, read from its design id
// (production.js holds the one parser; legacy ids with the dormant
// "octagonal" / "hammer" words normalise there too).
export function shapeNameForDesign(designId) {
  return SHAPE_NAMES[shapeOfDesignId(designId)] ?? "Round";
}

export function designDescription(designId) {
  if (designId.startsWith("upload:")) {
    return `Customer's own uploaded design, ${shapeNameForDesign(designId)} shape (their artwork, traced to the production SVG)`; 
  }
  if (designId.startsWith("lettering:")) {
    // Current ids: lettering:<style>:<technique>:<shape>; legacy ids
    // (lettering:<style>:<shape>) predate the technique choice and
    // were all made in the line technique. The technique is named in
    // the description because the workshop engraves the two
    // differently: line cuts the strokes, relief cuts the whole field
    // away and leaves the name raised. The shape is named too, so the
    // workshop picks the right blank before reading any further.
    const parts = designId.slice("lettering:".length).split(":");
    const styleId = parts[0];
    const technique = parts[1] === "relief" ? "Relief" : "Line";
    const styleName = (styleId && LETTERING_STYLE_NAMES[styleId]) || styleId || "lettering";
    return `Lettering — ${styleName}, ${technique} technique, ${shapeNameForDesign(designId)} shape (the name drawn whole by AI and traced to the production SVG)`;
  }
  return `Design library — "${designId}" (AI edit of the library artwork)`;
}

export const eurText = (cents) => `€${(cents / 100).toFixed(2)}`;

// f mirrors the orders table columns (snake_case in the DB).
export function composeOwnerEmail(f) {
  const backLines =
    f.back_option === "text"
      ? [
          "Back       : Text & phone (included)",
          `Back line 1: ${f.back_line1 ?? "—"}`,
          `Back phone : ${f.back_phone}`,
        ]
      : f.back_option === "design"
        ? [
            `Back       : Design on the back (+50%) — library design "${f.back_design_id ?? "?"}"`,
            `Back phone : ${f.back_phone} (add under the design if it fits)`,
          ]
        : [
            "Back       : Blank (no engraving)",
            `Back phone : ${f.back_phone} (not engraved — blank back chosen)`,
          ];
  const body = [
    "NEW LUMENFORGE ORDER — paid and ready to make",
    "==========================================",
    `Order ID   : ${f.id}`,
    `Placed     : ${new Date(f.created_at).toISOString()}`,
    "Payment    : verified with Stripe before this email was sent",
    "",
    "CUSTOMER",
    `Name       : ${f.customer_name}`,
    `Email      : ${f.customer_email}`,
    `Address    : ${f.street}, ${f.postcode} ${f.city}, ${f.country} (delivery zone: ${f.zone})`,
    "",
    "THE TAG",
    `Front      : ${designDescription(f.design_id)}`,
    `Generation : #${f.generation_id} (production SVG attached to this email)`,
    `Pet name   : ${f.pet_name} (check spelling against the attached artwork)`,
    `Shape/size : ${shapeNameForDesign(f.design_id)}, ${f.size_mm} mm`,
    `Metal      : ${METAL_NAMES[f.metal] ?? f.metal}, 2 mm`,
    ...backLines,
    "",
    "PRICE",
    `Tag        : ${eurText(f.product_price_cents)}`,
    `Delivery   : ${eurText(f.delivery_price_cents)}`,
    `Total paid : ${eurText(f.total_cents)} EUR`,
    "",
    "Make time 2–3 business days · split ring + presentation tin included.",
  ].join("\n");
  return {
    to: config.ownerEmail,
    subject: `LumenForge order ${f.id} — ${f.pet_name}, ${f.size_mm} mm ${METAL_NAMES[f.metal] ?? f.metal}`,
    body,
  };
}

export function composeCustomerEmail(o) {
  const body = [
    `Dear ${o.customer_name},`,
    "",
    "Thank you — your LumenForge tag is paid for and will be made by hand in our Latvian workshop.",
    "",
    `Order ID   : ${o.id}`,
    `Front      : ${designDescription(o.design_id)}`,
    `Pet name   : ${o.pet_name}`,
    `Tag        : ${shapeNameForDesign(o.design_id)}, ${o.size_mm} mm, ${METAL_NAMES[o.metal] ?? o.metal}, 2 mm`,
    o.back_option === "text"
      ? `Back       : "${o.back_line1 ?? ""}" and ${o.back_phone}`
      : o.back_option === "design"
        ? "Back       : design on the back"
        : "Back       : blank",
    `Total paid : ${eurText(o.total_cents)} EUR (delivery included)`,
    `Delivery to: ${o.street}, ${o.postcode} ${o.city}, ${o.country}`,
    "",
    "Made to order in 2–3 business days, then posted with tracking. We will email you again when it ships.",
    "",
    "— LumenForge",
  ].join("\n");
  return {
    to: o.customer_email,
    subject: `Your LumenForge tag is being made — order ${o.id}`,
    body,
  };
}

// The save-my-design email: the customer asked us to keep a generated
// design for them. It carries the preview, a restore link that reopens
// the shop with exactly this design loaded, and their "my designs"
// link that lists everything saved under the address. Server emails
// stay English, like the order emails.
export function composeDesignSaveEmail({ email, petName, designLabel, restoreUrl, designsUrl }) {
  const body = [
    `Good news — your LumenForge design for ${petName} is saved.`,
    "",
    `Design: ${designLabel}`,
    `Name on the tag: ${petName}`,
    "",
    "Open this link whenever you are ready — the shop reopens with your design in place, ready to order:",
    restoreUrl,
    "",
    "All the designs you have saved with this email address live here:",
    designsUrl,
    "",
    "Keep this email: the links in it are how you get back to your designs. Anyone with a link can open that design, so treat it like a key.",
    "",
    "— LumenForge",
    "Personalised dog ID tags, deep-engraved and hand-finished in Latvia.",
  ].join("\n");
  return {
    to: email,
    subject: `Your saved LumenForge design for ${petName}`,
    body,
  };
}
