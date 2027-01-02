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
  { id: "frode", slug: "raven", name: "The Raven", nameDe: "Der Rabe", sample: "Frode", image: "/design-photo-frode.jpg" },
  { id: "ragnar", slug: "ragnar", name: "Sword & Runestones", nameDe: "Schwert & Runensteine", sample: "Ragnar", image: "/design-photo-ragnar.jpg" },
  { id: "saga", slug: "tree-of-life", name: "Tree of Life", nameDe: "Lebensbaum", sample: "Saga", image: "/design-photo-saga.jpg" },
  { id: "skadi", slug: "skadi", name: "Snowflake", nameDe: "Schneeflocke", sample: "Skaði", image: "/design-photo-skadi.jpg" },
  { id: "ivar", slug: "ivar", name: "The Longship", nameDe: "Das Langschiff", sample: "Ivar", image: "/design-photo-ivar.jpg" },
  { id: "milo", slug: "milo", name: "Waves & Compass", nameDe: "Wellen & Kompass", sample: "Milo", image: "/design-photo-milo.jpg" },
  { id: "thor", slug: "thor", name: "Mjölnir & Peaks", nameDe: "Mjölnir & Berggipfel", sample: "Thor", image: "/design-photo-thor.jpg" },
  { id: "odin", slug: "odin", name: "Odin's Ravens", nameDe: "Odins Raben", sample: "Odin", image: "/design-photo-odin.jpg" },
  { id: "bjorn", slug: "bjorn", name: "The Bear", nameDe: "Der Bär", sample: "Björn", image: "/design-photo-bjorn.jpg" },
  { id: "freya", slug: "freya", name: "The Falcon", nameDe: "Der Falke", sample: "Freya", image: "/design-photo-freya.jpg" },
  { id: "luna", slug: "luna", name: "The Moon", nameDe: "Der Mond", sample: "Luna", image: "/design-photo-luna.jpg" },
  { id: "sigrid", slug: "knotwork", name: "Knotwork Name", nameDe: "Knotenwerk Name", sample: "Sigrid", image: "/design-photo-sigrid.jpg" },
  { id: "astrid", slug: "astrid", name: "The North Star", nameDe: "Der Nordstern", sample: "Astrid", image: "/img/h-astrid-520.jpg" },
  { id: "max", slug: "max", name: "Bear Paw & Swords", nameDe: "Bärenpfote & Schwerter", sample: "Max", image: "/img/h-max-520.jpg" },
  { id: "bella", slug: "bella", name: "Butterfly & Roses", nameDe: "Schmetterling & Rosen", sample: "Bella", image: "/img/h-bella-520.jpg" },
  { id: "rocky", slug: "rocky", name: "Mountains & Compass", nameDe: "Berge & Kompass", sample: "Rocky", image: "/img/h-rocky-520.jpg" },
  { id: "helga", slug: "helga", name: "Shield & Spears", nameDe: "Schild & Speere", sample: "Helga", image: "/img/h-helga-520.jpg" },
  { id: "erik", slug: "erik", name: "The Helmet", nameDe: "Der Helm", sample: "Erik", image: "/img/h-erik-520.jpg" },
  { id: "leif", slug: "leif", name: "The Anchor", nameDe: "Der Anker", sample: "Leif", image: "/img/h-leif-520.jpg" },
  { id: "sven", slug: "sven", name: "The Wayfinder", nameDe: "Der Wegweiser", sample: "Sven", image: "/img/h-sven-520.jpg" },
  { id: "knut", slug: "knut", name: "The Endless Knot", nameDe: "Der Endlosknoten", sample: "Knut", image: "/img/h-knut-520.jpg" },
  { id: "baldr", slug: "baldr", name: "Sun Wheel", nameDe: "Sonnenrad", sample: "Baldr", image: "/img/h-baldr-520.jpg" },
  { id: "zeus", slug: "zeus", name: "The Lightning", nameDe: "Der Blitz", sample: "Zeus", image: "/img/h-zeus-520.jpg" },
  { id: "astro", slug: "astro", name: "The Comet", nameDe: "Der Komet", sample: "Astro", image: "/img/h-astro-520.jpg" },
  { id: "teddy", slug: "teddy", name: "Paw & Knotwork", nameDe: "Pfote & Knotenwerk", sample: "Teddy", image: "/img/h-teddy-520.jpg" },
  { id: "willow", slug: "willow", name: "The Willow", nameDe: "Die Weide", sample: "Willow", image: "/img/h-willow-520.jpg" },
  { id: "rex", slug: "rex", name: "The Dragon", nameDe: "Der Drache", sample: "Rex", image: "/img/h-rex-520.jpg" },
  { id: "apollo", slug: "apollo", name: "Sun & Laurel", nameDe: "Sonne & Lorbeer", sample: "Apollo", image: "/img/h-apollo-520.jpg" },
  { id: "archie", slug: "archie", name: "Mountains & Moon", nameDe: "Berge & Mond", sample: "Archie", image: "/img/h-archie-520.jpg" },
  { id: "bailey", slug: "bailey", name: "The Clover", nameDe: "Das Kleeblatt", sample: "Bailey", image: "/img/h-bailey-520.jpg" },
  { id: "moose", slug: "moose", name: "The Moose", nameDe: "Der Elch", sample: "Moose", image: "/img/h-moose-520.jpg" },
  { id: "ember", slug: "ember", name: "The Campfire", nameDe: "Das Lagerfeuer", sample: "Ember", image: "/img/h-ember-520.jpg" },
  { id: "jasper", slug: "jasper", name: "The Tent", nameDe: "Das Zelt", sample: "Jasper", image: "/img/h-jasper-520.jpg" },
  { id: "orion", slug: "orion", name: "The Lantern", nameDe: "Die Laterne", sample: "Orion", image: "/img/h-orion-520.jpg" },
  { id: "atlas", slug: "atlas", name: "Anchor & Lighthouse", nameDe: "Anker & Leuchtturm", sample: "Atlas", image: "/img/h-atlas-520.jpg" },
  { id: "nimbus", slug: "nimbus", name: "The Balloon", nameDe: "Der Ballon", sample: "Nimbus", image: "/img/h-nimbus-520.jpg" },
  { id: "diesel", slug: "diesel", name: "The Locomotive", nameDe: "Die Lokomotive", sample: "Diesel", image: "/img/h-diesel-520.jpg" },
  { id: "axel", slug: "axel", name: "The Motorcycle", nameDe: "Das Motorrad", sample: "Axel", image: "/img/h-axel-520.jpg" },
  { id: "skipper", slug: "skipper", name: "The Tall Ship", nameDe: "Das Segelschiff", sample: "Skipper", image: "/img/h-skipper-520.jpg" },
  { id: "timber", slug: "timber", name: "The Log Cabin", nameDe: "Die Blockhütte", sample: "Timber", image: "/img/h-timber-520.jpg" },
  { id: "banjo", slug: "banjo", name: "The Banjo", nameDe: "Das Banjo", sample: "Banjo", image: "/img/h-banjo-520.jpg" },
  { id: "tempo", slug: "tempo", name: "The Pocket Watch", nameDe: "Die Taschenuhr", sample: "Tempo", image: "/img/h-tempo-520.jpg" },
  { id: "velo", slug: "velo", name: "The Penny-Farthing", nameDe: "Das Hochrad", sample: "Velo", image: "/img/h-velo-520.jpg" },
  { id: "focus", slug: "focus", name: "The Camera", nameDe: "Die Kamera", sample: "Focus", image: "/img/h-focus-520.jpg" },
  { id: "ringo", slug: "ringo", name: "The Telephone", nameDe: "Das Telefon", sample: "Ringo", image: "/img/h-ringo-520.jpg" },
  { id: "vinyl", slug: "vinyl", name: "The Gramophone", nameDe: "Das Grammophon", sample: "Vinyl", image: "/img/h-vinyl-520.jpg" },
  { id: "hugo", slug: "hugo", name: "Scrollwork & Laurel", nameDe: "Ranken & Lorbeer", sample: "Hugo", image: "/img/h-hugo-520.jpg" },
  { id: "mia", slug: "mia", name: "Crown & Ribbon", nameDe: "Krone & Schleife", sample: "Mia", image: "/img/h-mia-520.jpg" },
  { id: "koda", slug: "koda", name: "Mountains & Paw", nameDe: "Berge & Pfote", sample: "Koda", image: "/img/h-koda-520.jpg" },
  { id: "zara", slug: "zara", name: "Stars & Wheat", nameDe: "Sterne & Weizen", sample: "Zara", image: "/img/h-zara-520.jpg" },
  { id: "elsa", slug: "elsa", name: "Snowflakes & Paw", nameDe: "Schneeflocken & Pfote", sample: "Elsa", image: "/img/h-elsa-520.jpg" },
  { id: "duke", slug: "duke", name: "Horseshoe & Star", nameDe: "Hufeisen & Stern", sample: "Duke", image: "/img/h-duke-520.jpg" },
  { id: "fionn", slug: "fionn", name: "Triquetra & Paw", nameDe: "Triquetra & Pfote", sample: "Fionn", image: "/img/h-fionn-520.jpg" },
  { id: "coco", slug: "coco", name: "Art Deco Fan", nameDe: "Art-Déco-Fächer", sample: "Coco", image: "/img/h-coco-520.jpg" },
  { id: "otto", slug: "otto", name: "The Key", nameDe: "Der Schlüssel", sample: "Otto", image: "/img/h-otto-520.jpg" },
  { id: "raven", slug: "moon-knotwork", name: "Moon & Knotwork", nameDe: "Mond & Knotenwerk", sample: "Raven", image: "/img/h-raven-520.jpg" },
  { id: "zelda", slug: "zelda", name: "Crescent & Scrollwork", nameDe: "Mondsichel & Ranken", sample: "Zelda", image: "/img/h-zelda-520.jpg" },
  { id: "dexter", slug: "dexter", name: "Laurel & Star", nameDe: "Lorbeer & Stern", sample: "Dexter", image: "/img/h-dexter-520.jpg" },
  { id: "juno", slug: "juno", name: "Crescent & Laurels", nameDe: "Mondsichel & Lorbeer", sample: "Juno", image: "/img/h-juno-520.jpg" },
  { id: "percy", slug: "percy", name: "Gear & Wrenches", nameDe: "Zahnrad & Schraubenschlüssel", sample: "Percy", image: "/img/h-percy-520.jpg" },
  { id: "marlin", slug: "marlin", name: "Ship's Wheel", nameDe: "Das Steuerrad", sample: "Marlin", image: "/img/h-marlin-520.jpg" },
  { id: "cosmo", slug: "cosmo", name: "The Planet", nameDe: "Der Planet", sample: "Cosmo", image: "/img/h-cosmo-520.jpg" },
  { id: "tilly", slug: "tilly", name: "The Cupcake", nameDe: "Der Cupcake", sample: "Tilly", image: "/img/h-tilly-520.jpg" },
  { id: "bowie", slug: "bowie", name: "Lightning & Paw", nameDe: "Blitz & Pfote", sample: "Bowie", image: "/img/h-bowie-520.jpg" },
  { id: "vito", slug: "vito", name: "Fedora & Laurel", nameDe: "Fedora & Lorbeer", sample: "Vito", image: "/img/h-vito-520.jpg" },
  { id: "enzo", slug: "enzo", name: "Racing Flags", nameDe: "Rennflaggen", sample: "Enzo", image: "/img/h-enzo-520.jpg" },
  { id: "frida", slug: "frida", name: "Flowers & Paw", nameDe: "Blumen & Pfote", sample: "Frida", image: "/img/h-frida-520.jpg" },
  { id: "sophie", slug: "sophie", name: "Bow & Hearts", nameDe: "Schleife & Herzen", sample: "Sophie", image: "/img/h-sophie-520.jpg" },
  { id: "marco", slug: "marco", name: "Venetian Mask", nameDe: "Venezianische Maske", sample: "Marco", image: "/img/h-marco-520.jpg" },
  { id: "lotte", slug: "lotte", name: "The Balloons", nameDe: "Die Luftballons", sample: "Lotte", image: "/img/h-lotte-520.jpg" },
  { id: "kasper", slug: "kasper", name: "Mountain & Flag", nameDe: "Berg & Flagge", sample: "Kasper", image: "/img/h-kasper-520.jpg" },
  { id: "walter", slug: "walter", name: "The Bow Tie", nameDe: "Die Fliege", sample: "Walter", image: "/img/h-walter-520.jpg" },
  { id: "nellie", slug: "nellie", name: "Rainbow & Clouds", nameDe: "Regenbogen & Wolken", sample: "Nellie", image: "/img/h-nellie-520.jpg" },
  { id: "anwen", slug: "anwen", name: "Triskele & Triquetra", nameDe: "Triskele & Triquetra", sample: "Anwen", image: "/img/h-anwen-520.jpg" },
  { id: "mared", slug: "mared", name: "Knotwork Sun Wheel", nameDe: "Knotenwerk-Sonnenrad", sample: "Mared", image: "/img/h-mared-520.jpg" },
  { id: "ffion", slug: "ffion", name: "Triskele Ring", nameDe: "Triskele-Ring", sample: "Ffion", image: "/img/h-ffion-520.jpg" },
  { id: "tegan", slug: "tegan", name: "The Celtic Tree", nameDe: "Der keltische Baum", sample: "Tegan", image: "/img/h-tegan-520.jpg" },
  { id: "bethan", slug: "bethan", name: "The Harp", nameDe: "Die Harfe", sample: "Bethan", image: "/img/h-bethan-520.jpg" },
  { id: "gareth", slug: "gareth", name: "Anchor & Star", nameDe: "Anker & Stern", sample: "Gareth", image: "/img/h-gareth-520.jpg" },
  { id: "idris", slug: "idris", name: "Bell & Key", nameDe: "Glocke & Schlüssel", sample: "Idris", image: "/img/h-idris-520.jpg" },
  { id: "madoc", slug: "madoc", name: "Ship & Lighthouse", nameDe: "Schiff & Leuchtturm", sample: "Madoc", image: "/img/h-madoc-520.jpg" },
  { id: "wyn", slug: "wyn", name: "Moon & Star", nameDe: "Mond & Stern", sample: "Wyn", image: "/img/h-wyn-520.jpg" },
  { id: "solveig", slug: "solveig", name: "Sun Medallion", nameDe: "Sonnenmedaillon", sample: "Solveig", image: "/img/h-solveig-520.jpg" },
  { id: "munin", slug: "munin", name: "Raven & Oak", nameDe: "Rabe & Eiche", sample: "Munin", image: "/img/h-munin-520.jpg" },
  { id: "viggo", slug: "viggo", name: "Raven & Anchor", nameDe: "Rabe & Anker", sample: "Viggo", image: "/img/h-viggo-520.jpg" },
  { id: "skoll", slug: "skoll", name: "Wolf Chasing Sun", nameDe: "Wolf jagt die Sonne", sample: "Skoll", image: "/img/h-skoll-520.jpg" },
  { id: "runar", slug: "runar", name: "Rune Stones", nameDe: "Runensteine", sample: "Runar", image: "/img/h-runar-520.jpg" },
  { id: "gerda", slug: "gerda", name: "Bear & Paw Print", nameDe: "Bär & Pfotenabdruck", sample: "Gerda", image: "/img/h-gerda-520.jpg" },
  { id: "hati", slug: "hati", name: "Howling Wolf & Moon", nameDe: "Heulender Wolf & Mond", sample: "Hati", image: "/img/h-hati-520.jpg" },
  { id: "ravn", slug: "ravn", name: "Two Ravens", nameDe: "Zwei Raben", sample: "Ravn", image: "/img/h-ravn-520.jpg" },
  { id: "arvid", slug: "arvid", name: "Bear Head & Peaks", nameDe: "Bärenkopf & Gipfel", sample: "Arvid", image: "/img/h-arvid-520.jpg" },
  { id: "rhys", slug: "rhys", name: "Triskele & Paw", nameDe: "Triskele & Pfote", sample: "Rhys", image: "/img/h-rhys-520.jpg" },
  { id: "gwen", slug: "gwen", name: "Moon, Star & Paw", nameDe: "Mond, Stern & Pfote", sample: "Gwen", image: "/img/h-gwen-520.jpg" },
  { id: "ryder", slug: "ryder", name: "Cactus & Star", nameDe: "Kaktus & Stern", sample: "Ryder", image: "/img/h-ryder-520.jpg" },
  { id: "taran", slug: "taran", name: "Sun Wheel & Paw", nameDe: "Sonnenrad & Pfote", sample: "Taran", image: "/img/h-taran-520.jpg" },
  { id: "bryn", slug: "bryn", name: "Triquetra Scrollwork", nameDe: "Triquetra-Ranken", sample: "Bryn", image: "/img/h-bryn-520.jpg" },
  { id: "seren", slug: "seren", name: "Star & Paw", nameDe: "Stern & Pfote", sample: "Seren", image: "/img/h-seren-520.jpg" },
  { id: "owain", slug: "owain", name: "Celtic Knot & Paw", nameDe: "Keltischer Knoten & Pfote", sample: "Owain", image: "/img/h-owain-520.jpg" },
  { id: "alwen", slug: "alwen", name: "Knotwork Heart & Paw", nameDe: "Knotenwerk-Herz & Pfote", sample: "Alwen", image: "/img/h-alwen-520.jpg" },
  { id: "cadoc", slug: "cadoc", name: "Triquetra Ring & Paw", nameDe: "Triquetra-Ring & Pfote", sample: "Cadoc", image: "/img/h-cadoc-520.jpg" },
  { id: "eira", slug: "eira", name: "Star Knot & Paw", nameDe: "Sternknoten & Pfote", sample: "Eira", image: "/img/h-eira-520.jpg" },
  { id: "ceri", slug: "ceri", name: "Heart & Moon", nameDe: "Herz & Mond", sample: "Ceri", image: "/img/h-ceri-520.jpg" },
  { id: "dakota", slug: "dakota", name: "Mesa & Wagon Wheel", nameDe: "Mesa & Wagenrad", sample: "Dakota", image: "/img/h-dakota-520.jpg" },
  { id: "jesse", slug: "jesse", name: "Sun, Cactus & Star", nameDe: "Sonne, Kaktus & Stern", sample: "Jesse", image: "/img/h-jesse-520.jpg" },
  { id: "hank", slug: "hank", name: "Windmill & Horseshoe", nameDe: "Windmühle & Hufeisen", sample: "Hank", image: "/img/h-hank-520.jpg" },
  { id: "emil", slug: "emil", name: "Mountains & Viking Ship", nameDe: "Berge & Wikingerschiff", sample: "Emil", image: "/img/h-emil-520.jpg" },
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
      <g:image_link>${BASE_URL}${design.image}</g:image_link>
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
      <g:image_link>${BASE_URL}${design.image}</g:image_link>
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

// The German feed at /product-feed-de.xml: the same 1590 items as the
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
