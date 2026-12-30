// Google Merchant Center product feed (SEO plan follow-up): an
// RSS 2.0 / Google Shopping XML document at /product-feed.xml listing
// every design-library design in every size and metal the shop sells.
//
// Every price, delivery rate and delivery time in the feed comes from
// pricing.js — the same single source the checkout, the /shipping/
// page and the structured data in seo.js read — so the feed can never
// drift from what buyers are actually charged. The design list mirrors
// the client's library (client/src/App.tsx, DESIGNS) the same way
// seo.js mirrors its slug map: the public slug is the phrase buyers
// search for where a landing page exists (tree-of-life, raven,
// knotwork), otherwise the generator's own design id — the generator
// accepts both in its ?design= parameter. Each design's photo is its
// real hero photograph, copied to client/public/design-photo-<id>.jpg
// so the feed's image URLs are stable (the client's bundled asset
// names are hashed and change on every build).

import {
  TAG_PRICES_EUR,
  TAG_SIZES_MM,
  DELIVERY_RATES_EUR,
  PRODUCTION_DAYS,
  transitForCountry,
  zoneForCountry,
} from "./pricing.js";
import { BASE_URL } from "./seo.js";

const FEED_DESIGNS = [
  { id: "frode", slug: "raven", name: "The Raven", nameDe: "Der Rabe", sample: "Frode" },
  { id: "ragnar", slug: "ragnar", name: "Sword & Runestones", nameDe: "Schwert & Runensteine", sample: "Ragnar" },
  { id: "saga", slug: "tree-of-life", name: "Tree of Life", nameDe: "Lebensbaum", sample: "Saga" },
  { id: "skadi", slug: "skadi", name: "Snowflake", nameDe: "Schneeflocke", sample: "Skaði" },
  { id: "ivar", slug: "ivar", name: "The Longship", nameDe: "Das Langschiff", sample: "Ivar" },
  { id: "milo", slug: "milo", name: "Waves & Compass", nameDe: "Wellen & Kompass", sample: "Milo" },
  { id: "thor", slug: "thor", name: "Mjölnir & Peaks", nameDe: "Mjölnir & Berggipfel", sample: "Thor" },
  { id: "odin", slug: "odin", name: "Odin's Ravens", nameDe: "Odins Raben", sample: "Odin" },
  { id: "bjorn", slug: "bjorn", name: "The Bear", nameDe: "Der Bär", sample: "Björn" },
  { id: "freya", slug: "freya", name: "The Falcon", nameDe: "Der Falke", sample: "Freya" },
  { id: "luna", slug: "luna", name: "The Moon", nameDe: "Der Mond", sample: "Luna" },
  { id: "sigrid", slug: "knotwork", name: "Knotwork Name", nameDe: "Knotenwerk Name", sample: "Sigrid" },
];

// Mirrors METAL_NAMES in seo.js (and the client's metal ids).
const METALS = [
  ["steel", "Stainless steel"],
  ["brass", "Brass"],
  ["copper", "Copper"],
];

// German metal names for the /product-feed-de.xml variant.
const METALS_DE = [
  ["steel", "Edelstahl"],
  ["brass", "Messing"],
  ["copper", "Kupfer"],
];

// EU member states other than Latvia (Latvia has its own rate). The
// same destination set as the structured data in seo.js: countries
// with their own transit line in pricing.js ship on it, the rest of
// the EU shares the EU fallback, and outside the EU the feed lists
// GB, NO and US — the named markets of the shop's rate table. Google
// has no "rest of the world" shipping destination, so no vaguer entry
// is possible.
const EU_COUNTRIES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI",
  "ES", "SE",
];

function shippingDestinations() {
  const out = [["LV", DELIVERY_RATES_EUR[zoneForCountry("LV")], transitForCountry("LV")]];
  for (const code of EU_COUNTRIES) {
    out.push([code, DELIVERY_RATES_EUR[zoneForCountry(code)], transitForCountry(code)]);
  }
  for (const code of ["GB", "NO", "US"]) {
    out.push([code, DELIVERY_RATES_EUR[zoneForCountry(code)], transitForCountry(code)]);
  }
  return out;
}

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function shippingXml() {
  return shippingDestinations()
    .map(
      ([country, rateEur, transit]) => `      <g:shipping>
        <g:country>${country}</g:country>
        <g:service>Latvijas Pasts tracked</g:service>
        <g:price>${rateEur.toFixed(2)} EUR</g:price>
        <g:min_handling_time>${PRODUCTION_DAYS.min}</g:min_handling_time>
        <g:max_handling_time>${PRODUCTION_DAYS.max}</g:max_handling_time>
        <g:min_transit_time>${transit.min}</g:min_transit_time>
        <g:max_transit_time>${transit.max}</g:max_transit_time>
      </g:shipping>`,
    )
    .join("\n");
}

function itemXml(design, sizeMm, [metal, metalName], shipping) {
  const price = TAG_PRICES_EUR[sizeMm];
  const title = `${design.name} Personalised Dog ID Tag — ${sizeMm} mm, ${metalName}`;
  const description =
    `${design.name} personalised dog ID tag, deep-engraved with a fibre laser in our Latvian workshop. ` +
    `Your pet's name is woven into the ${design.name} artwork on the front — the example tag in the photo carries the name ${design.sample} — ` +
    `and your phone number is engraved on the back at no extra cost. ` +
    `${sizeMm} mm disc in solid 2 mm ${metalName.toLowerCase()}, split ring fitted, presented in a metal tin. ` +
    `Made to order in ${PRODUCTION_DAYS.min}–${PRODUCTION_DAYS.max} business days.`;
  const link = `${BASE_URL}/?design=${design.slug}&size=${sizeMm}&metal=${metal}`;
  return `    <item>
      <g:id>${design.slug}-${sizeMm}-${metal}</g:id>
      <g:item_group_id>${design.slug}</g:item_group_id>
      <title>${esc(title)}</title>
      <description>${esc(description)}</description>
      <link>${esc(link)}</link>
      <g:image_link>${BASE_URL}/design-photo-${design.id}.jpg</g:image_link>
      <g:availability>in_stock</g:availability>
      <g:price>${price.toFixed(2)} EUR</g:price>
      <g:brand>LumenForge</g:brand>
      <g:condition>new</g:condition>
      <g:google_product_category>Animals &amp; Pet Supplies &gt; Pet Supplies &gt; Pet ID Tags</g:google_product_category>
      <g:material>${esc(metalName)}</g:material>
      <g:identifier_exists>no</g:identifier_exists>
${shipping}
    </item>`;
}

// German variant of an item: identical structure, prices and shipping
// to the English one; only the id (suffixed "-de"), the landing link
// (the German generator home), the design/metal names and the copy are
// German. German nouns keep their capitalisation, so the disc sentence
// reads "Scheibe aus massivem, 2 mm starkem Edelstahl/Messing/Kupfer".
function itemXmlDe(design, sizeMm, [metal, metalName], shipping) {
  const price = TAG_PRICES_EUR[sizeMm];
  const title = `${design.nameDe} Personalisierte Hundemarke — ${sizeMm} mm, ${metalName}`;
  const description =
    `${design.nameDe} personalisierte Hundemarke, in unserer lettischen Werkstatt mit einem Faserlaser tief graviert. ` +
    `Der Name Ihres Tieres wird auf der Vorderseite in das Motiv ${design.nameDe} eingewoben — die Beispielmarke auf dem Foto trägt den Namen ${design.sample} — ` +
    `und Ihre Telefonnummer wird ohne Aufpreis auf der Rückseite graviert. ` +
    `${sizeMm} mm Scheibe aus massivem, 2 mm starkem ${metalName}, mit Spaltring, in einer Metalldose präsentiert. ` +
    `Wird auf Bestellung in ${PRODUCTION_DAYS.min}–${PRODUCTION_DAYS.max} Werktagen gefertigt.`;
  const link = `${BASE_URL}/de/?design=${design.slug}&size=${sizeMm}&metal=${metal}`;
  return `    <item>
      <g:id>${design.slug}-${sizeMm}-${metal}-de</g:id>
      <g:item_group_id>${design.slug}</g:item_group_id>
      <title>${esc(title)}</title>
      <description>${esc(description)}</description>
      <link>${esc(link)}</link>
      <g:image_link>${BASE_URL}/design-photo-${design.id}.jpg</g:image_link>
      <g:availability>in_stock</g:availability>
      <g:price>${price.toFixed(2)} EUR</g:price>
      <g:brand>LumenForge</g:brand>
      <g:condition>new</g:condition>
      <g:google_product_category>Animals &amp; Pet Supplies &gt; Pet Supplies &gt; Pet ID Tags</g:google_product_category>
      <g:material>${esc(metalName)}</g:material>
      <g:identifier_exists>no</g:identifier_exists>
${shipping}
    </item>`;
}

export function renderProductFeed() {
  const shipping = shippingXml();
  const items = FEED_DESIGNS.flatMap((design) =>
    TAG_SIZES_MM.flatMap((sizeMm) =>
      METALS.map((metalPair) => itemXml(design, sizeMm, metalPair, shipping)),
    ),
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>LumenForge</title>
    <link>${BASE_URL}/</link>
    <description>Personalised pet ID tags deep-engraved with a fibre laser in Latvia — Google Merchant Center product feed.</description>
${items}
  </channel>
</rss>
`;
}

// The German feed at /product-feed-de.xml: the same 180 items as the
// English feed, with German titles, descriptions and landing links, so
// Merchant Center can serve the products to German-speaking buyers in
// their own language.
export function renderProductFeedDe() {
  const shipping = shippingXml();
  const items = FEED_DESIGNS.flatMap((design) =>
    TAG_SIZES_MM.flatMap((sizeMm) =>
      METALS_DE.map((metalPair) => itemXmlDe(design, sizeMm, metalPair, shipping)),
    ),
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>LumenForge</title>
    <link>${BASE_URL}/</link>
    <description>Personalisierte Hundemarken, mit Faserlaser tief graviert in Lettland — Produktfeed für Google Merchant Center.</description>
${items}
  </channel>
</rss>
`;
}
