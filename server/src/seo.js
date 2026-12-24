// Prerendered home pages for search engines and AI search (SEO plan,
// phase 1). The shop itself is a React SPA whose bundle only renders in
// a browser, so crawlers that do not run JavaScript used to see an empty
// shell. For the three public home URLs — / (EN), /lv/ and /de/ — the
// server returns the same built index.html with a real, readable page
// already inside #root: heading, product facts, sizes and prices, how it
// works, FAQ and the workshop story. When the bundle loads, React's
// createRoot replaces that static content with the live app, so buyers
// see no change.
//
// Texts are taken from the client's own locale dictionaries
// (client/src/locales) wherever they exist; the FAQ and the three steps
// are written from the same shop facts (pricing.js, footer texts).
// Russian stays interface-only, as everywhere in the shop: there is no
// public /ru/ page.

export const BASE_URL = "https://lumen-forge.store";

const SIZES = [
  [20, 27],
  [25, 30],
  [30, 33],
  [35, 41],
  [40, 43],
];

const PAGES = {
  en: {
    lang: "en",
    path: "/",
    title: "LumenForge — Personalised deep-engraved pet ID tags",
    description:
      "Pet ID tags deep-engraved with a fibre laser in Latvia: your pet's name woven into the artwork on the front, your phone number on the back. From €27, ready in 2–3 business days.",
    h1: "A name, cut deep into metal.",
    lead: "Pet ID tags deep-engraved with a fibre laser in our Latvian workshop — not printed, not surface-marked. Your pet's name is woven into the artwork on the front, your phone number on the back. It will still be readable in ten years.",
    heroLine:
      "From €27 • Free text engraving on the back • Made in Latvia • Ready in 2–3 business days",
    cta: "Create your tag",
    etsyLink: "Our Etsy shop",
    factsTitle: "What you get",
    facts: [
      ["2 mm solid metal", "Stainless steel, brass or copper — no plating to wear off"],
      ["Deep fibre-laser engraving", "Cut into the metal, readable after years on a collar"],
      ["Phone number included", "Back text engraving at no extra cost"],
      ["Ring & gift tin", "Split ring fitted, presented in a metal tin"],
    ],
    stepsTitle: "How it works",
    steps: [
      "Pick a design from the library, a lettering style, or upload your own artwork, and add your pet's name.",
      "Preview the name in the real artwork before you order — check every letter, accents included.",
      "We deep-engrave your tag in Latvia in 2–3 business days, finish it by hand and post it with tracking.",
    ],
    sizesTitle: "Sizes & prices",
    sizeHead: "Size",
    priceHead: "Price",
    sizeHelp:
      "20–25 mm suits cats and small dogs, 30 mm is the classic medium-dog size, 35–40 mm gives large dogs — and long names — room to breathe.",
    metalsTitle: "Metals",
    metals: "Stainless steel (never tarnishes), brass (warm, ages gracefully) or copper (rich red-brown patina) — every size in every metal, 2 mm thick.",
    faqTitle: "Frequently asked questions",
    faq: [
      [
        "How much does a personalised pet ID tag cost?",
        "From €27 to €43 depending on size: 20 mm €27, 25 mm €30, 30 mm €33, 35 mm €41, 40 mm €43. The price is the same for stainless steel, brass and copper.",
      ],
      [
        "Is the phone number on the back included?",
        "Yes. Text and phone number engraving on the back is included at no extra cost. A second design on the back instead costs +50% of the tag price.",
      ],
      [
        "How long does it take, and what does delivery cost?",
        "Every tag is made to order in 2–3 business days and then posted with tracking. Delivery: Latvia €5.90, EU €9.70, UK & Norway €9.90, USA and the rest of the world €20.00.",
      ],
      [
        "Can I upload my own design?",
        "Yes — uploads are free and use none of your previews. The dark areas of your artwork are engraved into the metal and the light areas stay raised; simple, high-contrast artwork engraves best.",
      ],
      [
        "What is included with the tag?",
        "A 2 mm solid metal tag with your design deep-engraved on the front and your text on the back, a split ring fitted, and a metal presentation tin.",
      ],
    ],
    storyTitle: "Made one at a time, in Latvia",
    story:
      "Every tag starts as a blank disc of 2 mm metal. The name is set into the artwork, and the fibre laser engraves the design deep into the surface in fine cross-hatch passes. After engraving, the hand work begins — every tag is sanded and polished by hand until it gets its solid, finished look. Then it is fitted with a split ring and packed in a presentation tin.",
    story2:
      "We have sold more than six thousand tags through our Etsy shop. This page is the same workshop, without the marketplace in between.",
    company:
      "LumenForge is operated by SIA ILA Factory, reg. no. 50203161981, Nākotnes iela 1, Ķekava, LV-2123, Latvia.",
    productName: "Personalised deep-engraved pet ID tag",
    productDescription:
      "Pet ID tag deep-engraved with a fibre laser: pet's name in the artwork on the front, phone number on the back. 2 mm stainless steel, brass or copper, five sizes from 20 to 40 mm, split ring and presentation tin included.",
    moreTitle: "Designs & guides",
  },
  lv: {
    lang: "lv",
    path: "/lv/",
    title: "LumenForge — Personalizēti, dziļi gravēti mājdzīvnieku žetoni",
    description:
      "Mājdzīvnieka ID žetoni, dziļi gravēti ar šķiedras lāzeru Latvijā: vārds ieausts priekšpuses zīmējumā, tālruņa numurs aizmugurē. No €27, gatavs 2–3 darba dienās.",
    h1: "Vārds, dziļi iegravēts metālā.",
    lead: "Mājdzīvnieka ID žetoni, dziļi gravēti ar šķiedras lāzeru mūsu darbnīcā Latvijā — nevis drukāti, nevis virspusēji marķēti. Tava mājdzīvnieka vārds ir ieausts priekšpuses zīmējumā, bet tavs tālruņa numurs — aizmugurē. Tas būs salasāms arī pēc desmit gadiem.",
    heroLine:
      "No €27 • Bezmaksas teksta gravējums aizmugurē • Ražots Latvijā • Gatavs 2–3 darba dienās",
    cta: "Izveido savu žetonu",
    etsyLink: "Mūsu Etsy veikals",
    factsTitle: "Ko tu saņem",
    facts: [
      ["2 mm masīvs metāls", "Nerūsējošais tērauds, misiņš vai varš — nav pārklājuma, kas nodiltu"],
      ["Dziļš šķiedras lāzera gravējums", "Iegriezts metālā, salasāms arī pēc gadiem uz kaklasiksnas"],
      ["Tālruņa numurs iekļauts", "Aizmugures teksta gravējums bez papildu maksas"],
      ["Riņķis un dāvanu kārbīte", "Sadalītais riņķis pievienots, pasniegts metāla kārbītē"],
    ],
    stepsTitle: "Kā tas strādā",
    steps: [
      "Izvēlies dizainu no bibliotēkas, burtu stilu vai augšupielādē savu zīmējumu un pievieno mājdzīvnieka vārdu.",
      "Pirms pasūtīšanas apskati vārdu īstajā zīmējumā — pārbaudi katru burtu, arī garumzīmes.",
      "Žetonu dziļi iegravējam Latvijā 2–3 darba dienās, pabeidzam ar rokām un nosūtām ar izsekošanu.",
    ],
    sizesTitle: "Izmēri un cenas",
    sizeHead: "Izmērs",
    priceHead: "Cena",
    sizeHelp:
      "20–25 mm der kaķiem un maziem suņiem, 30 mm ir klasiskais vidēja suņa izmērs, 35–40 mm dod lieliem suņiem — un gariem vārdiem — vietu, kur izvērsties.",
    metalsTitle: "Metāli",
    metals: "Nerūsējošais tērauds (nekad nerūsē), misiņš (silts, skaisti noveco) vai varš (bagātīga sarkanbrūna patīna) — katrs izmērs katrā metālā, 2 mm biezumā.",
    faqTitle: "Biežākie jautājumi",
    faq: [
      [
        "Cik maksā personalizēts mājdzīvnieka žetons?",
        "No €27 līdz €43 atkarībā no izmēra: 20 mm €27, 25 mm €30, 30 mm €33, 35 mm €41, 40 mm €43. Cena ir vienāda nerūsējošajam tēraudam, misiņam un varam.",
      ],
      [
        "Vai tālruņa numurs aizmugurē ir iekļauts cenā?",
        "Jā. Teksta un tālruņa numura gravējums aizmugurē ir iekļauts bez papildu maksas. Otra dizaina gravējums aizmugurē tā vietā maksā +50% no žetona cenas.",
      ],
      [
        "Cik ilgs ir izgatavošanas laiks un cik maksā piegāde?",
        "Katrs žetons tiek izgatavots pēc pasūtījuma 2–3 darba dienās un pēc tam nosūtīts ar izsekošanu. Piegāde: Latvija €5.90, ES €9.70, Apvienotā Karaliste un Norvēģija €9.90, ASV un pārējā pasaule €20.00.",
      ],
      [
        "Vai varu augšupielādēt savu dizainu?",
        "Jā — augšupielāde ir bez maksas un neizmanto tavus priekšskatījumus. Tava zīmējuma tumšās vietas tiek iegravētas metālā, gaišās paliek paceltas; vislabāk gravējas vienkārši, kontrastaini zīmējumi.",
      ],
      [
        "Kas ir iekļauts komplektā ar žetonu?",
        "2 mm masīva metāla žetons ar tavu dizainu dziļi iegravētu priekšpusē un tekstu aizmugurē, pievienots sadalītais riņķis un metāla dāvanu kārbīte.",
      ],
    ],
    storyTitle: "Izgatavots pa vienam, Latvijā",
    story:
      "Katrs žetons sākas kā tukšs 2 mm metāla disks. Vārds tiek iestrādāts zīmējumā, un šķiedras lāzers smalkos krusteniskā svītrojuma gājienos dziļi iegravē dizainu virsmā. Pēc gravēšanas sākas roku darbs — katrs žetons tiek slīpēts un pucēts ar rokām, līdz iegūst zolīdu, pabeigtu izskatu. Tad tas tiek aprīkots ar sadalīto riņķi un iepakots dāvanu kārbītē.",
    story2:
      "Caur mūsu Etsy veikalu esam pārdevuši vairāk nekā sešus tūkstošus žetonu. Šī lapa ir tā pati darbnīca, bez tirgus platformas pa vidu.",
    company:
      "LumenForge pārvalda SIA ILA Factory, reģ. Nr. 50203161981, Nākotnes iela 1, Ķekava, LV-2123, Latvija.",
    moreTitle: "Dizaini un ceļveži",
    productName: "Personalizēts, dziļi gravēts mājdzīvnieka ID žetons",
    productDescription:
      "Mājdzīvnieka ID žetons, dziļi gravēts ar šķiedras lāzeru: vārds zīmējumā priekšpusē, tālruņa numurs aizmugurē. 2 mm nerūsējošais tērauds, misiņš vai varš, pieci izmēri no 20 līdz 40 mm, sadalītais riņķis un dāvanu kārbīte iekļauti.",
  },
  de: {
    lang: "de",
    path: "/de/",
    title: "LumenForge — Personalisierte, tief gravierte Tiermarken",
    description:
      "Tiermarken, in Lettland tief mit dem Faserlaser graviert: der Name vorn ins Motiv eingewoben, deine Telefonnummer auf der Rückseite. Ab €27, fertig in 2–3 Werktagen.",
    h1: "Ein Name, tief ins Metall geschnitten.",
    lead: "Tiermarken, in unserer lettischen Werkstatt tief mit dem Faserlaser graviert — nicht gedruckt, nicht nur oberflächlich markiert. Der Name deines Tieres ist vorn ins Motiv eingewoben, deine Telefonnummer steht auf der Rückseite. Noch in zehn Jahren lesbar.",
    heroLine:
      "Ab €27 • Rückseite mit Textgravur inklusive • Gefertigt in Lettland • Fertig in 2–3 Werktagen",
    cta: "Gestalte deine Marke",
    etsyLink: "Unser Etsy-Shop",
    factsTitle: "Was du bekommst",
    facts: [
      ["2 mm massives Metall", "Edelstahl, Messing oder Kupfer — keine Beschichtung, die abblättern kann"],
      ["Tiefe Faserlaser-Gravur", "Ins Metall geschnitten, nach Jahren am Halsband noch lesbar"],
      ["Telefonnummer inklusive", "Textgravur auf der Rückseite ohne Aufpreis"],
      ["Ring & Geschenkdose", "Mit Spaltring, in einer Metalldose präsentiert"],
    ],
    stepsTitle: "So funktioniert es",
    steps: [
      "Wähle ein Design aus der Bibliothek, einen Schriftstil oder lade dein eigenes Motiv hoch und füge den Namen deines Tieres hinzu.",
      "Sieh dir den Namen vor der Bestellung im echten Motiv an — prüfe jeden Buchstaben, auch die Akzente.",
      "Wir gravieren deine Marke in Lettland in 2–3 Werktagen tief ins Metall, vollenden sie von Hand und versenden sie mit Sendungsverfolgung.",
    ],
    sizesTitle: "Größen & Preise",
    sizeHead: "Größe",
    priceHead: "Preis",
    sizeHelp:
      "20–25 mm passen für Katzen und kleine Hunde, 30 mm ist die klassische Größe für mittlere Hunde, 35–40 mm geben großen Hunden — und langen Namen — Raum zum Atmen.",
    metalsTitle: "Metalle",
    metals: "Edelstahl (rostet nie), Messing (warm, altert würdevoll) oder Kupfer (reiche rotbraune Patina) — jede Größe in jedem Metall, 2 mm stark.",
    faqTitle: "Häufige Fragen",
    faq: [
      [
        "Was kostet eine personalisierte Tiermarke?",
        "Je nach Größe €27 bis €43: 20 mm €27, 25 mm €30, 30 mm €33, 35 mm €41, 40 mm €43. Der Preis ist für Edelstahl, Messing und Kupfer gleich.",
      ],
      [
        "Ist die Telefonnummer auf der Rückseite inklusive?",
        "Ja. Die Text- und Telefonnummer-Gravur auf der Rückseite ist ohne Aufpreis inklusive. Ein zweites Design auf der Rückseite kostet stattdessen +50 % des Markenpreises.",
      ],
      [
        "Wie lange dauert es, und was kostet der Versand?",
        "Jede Marke wird in 2–3 Werktagen auf Bestellung gefertigt und danach mit Sendungsverfolgung verschickt. Versand: Lettland €5.90, EU €9.70, UK & Norwegen €9.90, USA und Rest der Welt €20.00.",
      ],
      [
        "Kann ich mein eigenes Design hochladen?",
        "Ja — der Upload ist kostenlos und verbraucht keine deiner Vorschauen. Die dunklen Bereiche deines Motivs werden ins Metall graviert, die hellen bleiben erhaben; einfache, kontrastreiche Motive gravieren am besten.",
      ],
      [
        "Was ist bei der Marke enthalten?",
        "Eine Marke aus 2 mm massivem Metall mit deinem Design tief auf der Vorderseite und deinem Text auf der Rückseite, ein angebrachter Spaltring und eine Präsentationsdose aus Metall.",
      ],
    ],
    storyTitle: "Eins nach dem anderen, in Lettland gefertigt",
    story:
      "Jede Marke beginnt als blanke Scheibe aus 2 mm Metall. Der Name wird ins Motiv gesetzt, und der Faserlaser graviert das Design in feinen Kreuzschraffur-Durchgängen tief in die Oberfläche. Nach dem Gravieren beginnt die Handarbeit — jede Marke wird von Hand geschliffen und poliert, bis sie ihr solides, fertiges Aussehen bekommt. Dann wird sie mit einem Spaltring versehen und in eine Präsentationsdose verpackt.",
    story2:
      "Wir haben über unseren Etsy-Shop mehr als sechstausend Marken verkauft. Diese Seite ist dieselbe Werkstatt, ohne den Marktplatz dazwischen.",
    company:
      "LumenForge wird betrieben von SIA ILA Factory, Reg.-Nr. 50203161981, Nākotnes iela 1, Ķekava, LV-2123, Lettland.",
    moreTitle: "Designs & Ratgeber",
    productName: "Personalisierte, tief gravierte Tiermarke",
    productDescription:
      "Tiermarke, tief mit dem Faserlaser graviert: Name im Motiv auf der Vorderseite, Telefonnummer auf der Rückseite. 2 mm Edelstahl, Messing oder Kupfer, fünf Größen von 20 bis 40 mm, Spaltring und Präsentationsdose inklusive.",
  },
};

export const SEO_LOCALES = Object.keys(PAGES);

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function jsonLd(page) {
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "LumenForge",
    legalName: "SIA ILA Factory",
    url: `${BASE_URL}/`,
    logo: `${BASE_URL}/og-tag.jpg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Nākotnes iela 1",
      addressLocality: "Ķekava",
      postalCode: "LV-2123",
      addressCountry: "LV",
    },
    sameAs: [
      "https://www.etsy.com/uk/shop/LumenForgeEU",
      "https://www.instagram.com/lumenforgeeu/",
    ],
  };
  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: page.productName,
    description: page.productDescription,
    image: `${BASE_URL}/og-tag.jpg`,
    brand: { "@type": "Brand", name: "LumenForge" },
    material: "Stainless steel, brass, copper",
    offers: {
      "@type": "AggregateOffer",
      url: `${BASE_URL}${page.path}`,
      priceCurrency: "EUR",
      lowPrice: "27.00",
      highPrice: "43.00",
      offerCount: String(SIZES.length * 3),
      availability: "https://schema.org/InStock",
    },
  };
  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faq.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
  return [org, product, faqPage]
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`)
    .join("\n    ");
}

// Internal links from every home page to the phase-2 content pages
// (design landings and guides, English only for now — the plan adds the
// other languages in days 31–60). The anchor texts are the phrases
// buyers actually search for.
const MORE_LINKS = [
  ["/designs/tree-of-life/", "Tree of Life dog tag"],
  ["/designs/raven/", "Raven dog tag"],
  ["/designs/knotwork/", "Celtic knot dog name tag"],
  ["/guides/tag-size/", "What size dog tag?"],
  ["/guides/metals/", "Brass vs stainless steel dog tag"],
];

function staticBody(page) {
  const facts = page.facts
    .map(([t, s]) => `        <li><strong>${esc(t)}</strong> — ${esc(s)}</li>`)
    .join("\n");
  const steps = page.steps.map((s) => `        <li>${esc(s)}</li>`).join("\n");
  const rows = SIZES.map(
    ([mm, eur]) => `        <tr><td>${mm} mm</td><td>€${eur}</td></tr>`,
  ).join("\n");
  const faq = page.faq
    .map(
      ([q, a]) => `        <dt>${esc(q)}</dt>\n        <dd>${esc(a)}</dd>`,
    )
    .join("\n");
  return `<div id="seo-content" style="font-family:system-ui,sans-serif;max-width:44rem;margin:0 auto;padding:1.5rem 1rem;line-height:1.55;color:#1c1917">
      <p><strong>LumenForge</strong> · <a href="https://www.etsy.com/uk/shop/LumenForgeEU">${esc(page.etsyLink)}</a> · <a href="/">${esc("EN")}</a> <a href="/lv/">LV</a> <a href="/de/">DE</a></p>
      <h1>${esc(page.h1)}</h1>
      <p>${esc(page.lead)}</p>
      <p>${esc(page.heroLine)}</p>
      <p><a href="#create">${esc(page.cta)}</a></p>
      <img src="/og-tag.jpg" alt="${esc(page.h1)}" width="1200" height="1200" style="max-width:100%;height:auto" />
      <h2>${esc(page.factsTitle)}</h2>
      <ul>
${facts}
      </ul>
      <h2>${esc(page.stepsTitle)}</h2>
      <ol>
${steps}
      </ol>
      <h2>${esc(page.sizesTitle)}</h2>
      <table>
        <tr><th>${esc(page.sizeHead)}</th><th>${esc(page.priceHead)}</th></tr>
${rows}
      </table>
      <p>${esc(page.sizeHelp)}</p>
      <h2>${esc(page.metalsTitle)}</h2>
      <p>${esc(page.metals)}</p>
      <h2>${esc(page.moreTitle)}</h2>
      <ul>
${MORE_LINKS.map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`).join("\n")}
      </ul>
      <h2>${esc(page.faqTitle)}</h2>
      <dl>
${faq}
      </dl>
      <h2>${esc(page.storyTitle)}</h2>
      <p>${esc(page.story)}</p>
      <p>${esc(page.story2)}</p>
      <p>${esc(page.company)}</p>
    </div>`;
}

// ---------------------------------------------------------------------------
// Phase 2 (SEO plan days 11–30): design landing pages and guides.
//
// Each design page is a real, readable document whose call to action
// deep-links into the generator with that design — and, per size row,
// that exact size and metal — already selected: /?design=<slug>&size=<mm>
// &metal=<metal>#create. The client reads those parameters on load
// (see the URL-parameter handling in client/src/App.tsx). The public
// slugs below are the names buyers search for; the generator's own
// design ids live in client/src/App.tsx (DESIGNS) and the mapping is
// DESIGN_SLUG_TO_ID, mirrored in the client.
//
// The pages are English only in this phase, as the plan schedules the
// other languages for days 31–60. Unlike the home pages these are pure
// content pages: the client bundle deliberately does not mount on them
// (see main.tsx), so what the server sends is what the visitor reads.
// ---------------------------------------------------------------------------

export const DESIGN_SLUG_TO_ID = {
  "tree-of-life": "saga",
  raven: "frode",
  knotwork: "sigrid",
};

const METAL_NAMES = {
  steel: "Stainless steel",
  brass: "Brass",
  copper: "Copper",
};

const COMPANY_LINE =
  "LumenForge is operated by SIA ILA Factory, reg. no. 50203161981, Nākotnes iela 1, Ķekava, LV-2123, Latvia.";

const DESIGN_PAGES = [
  {
    slug: "tree-of-life",
    designName: "Tree of Life",
    title: "Tree of Life Dog ID Tag with Custom Engraving | LumenForge",
    description:
      "Preview your dog's name in a Tree of Life design. Choose stainless steel, brass or copper in five sizes. Back text is included. Made in Latvia.",
    h1: "Design your own Tree of Life dog tag",
    intro:
      "See how your dog's name fits the Tree of Life artwork before ordering. We engrave your chosen design into 2 mm metal and finish each tag by hand in Latvia.",
    image: "/design-tree-of-life.jpg",
    imageAlt: "Round steel dog tag with the name Saga engraved in a Tree of Life design",
    cta: "Preview my Tree of Life tag",
    about: [
      "The Tree of Life is the design our own workshop reaches for first: roots and branches in one unbroken circle, and your dog's name set into the artwork itself — not stamped underneath it. The example tag above carries the name Saga, deep-engraved so the lettering is cut into the metal and stays readable for years on a collar.",
      "Every Tree of Life tag starts as a blank disc of 2 mm metal. The fibre laser engraves the design deep into the surface in fine cross-hatch passes; after engraving, each tag is sanded and polished by hand, fitted with a split ring and packed in a metal presentation tin. Your phone number is engraved on the back at no extra cost.",
    ],
  },
  {
    slug: "raven",
    designName: "The Raven",
    title: "Raven Dog ID Tag with Custom Engraving | LumenForge",
    description:
      "Preview your dog's name in The Raven design — a single bold raven, deep-engraved. Stainless steel, brass or copper in five sizes. Back text is included. Made in Latvia.",
    h1: "Design your own Raven dog tag",
    intro:
      "See how your dog's name fits The Raven artwork before ordering. We engrave your chosen design into 2 mm metal and finish each tag by hand in Latvia.",
    image: "/design-raven.jpg",
    imageAlt: "Round steel dog tag with the name Frode engraved in The Raven design",
    cta: "Preview my Raven tag",
    about: [
      "The Raven is a single, bold raven — the design on the example tag above, which carries the name Frode. It is not the same design as Odin's Ravens: that one shows Odin's two messenger ravens together, while The Raven gives one bird the whole tag, with your dog's name set into the artwork around it.",
      "Every Raven tag starts as a blank disc of 2 mm metal. The fibre laser engraves the design deep into the surface in fine cross-hatch passes; after engraving, each tag is sanded and polished by hand, fitted with a split ring and packed in a metal presentation tin. Your phone number is engraved on the back at no extra cost.",
    ],
  },
  {
    slug: "knotwork",
    designName: "Knotwork Name",
    title: "Celtic Knot Dog Name Tag with Custom Engraving | LumenForge",
    description:
      "Your dog's name woven into Celtic knotwork. Preview short and long names in the Knotwork Name design. Five sizes, three metals, back text included. Made in Latvia.",
    h1: "Design your own Celtic knot dog tag",
    intro:
      "See how your dog's name fits the Knotwork Name artwork before ordering. We engrave your chosen design into 2 mm metal and finish each tag by hand in Latvia.",
    image: "/design-knotwork.jpg",
    imageAlt: "Round steel dog tag with the name Sigrid engraved in a Celtic knotwork design",
    cta: "Preview my knotwork tag",
    about: [
      "In the Knotwork Name design the lettering is the artwork: your dog's name is drawn into an unbroken Celtic knotwork band, as on the example tag above, which carries the name Sigrid. A short name — Max, Rex, Luna — sits large and bold in the band. A longer name is set a little smaller so the knotwork stays unbroken, and the preview shows you exactly how your name will look before you order.",
      "Every knotwork tag starts as a blank disc of 2 mm metal. The fibre laser engraves the design deep into the surface in fine cross-hatch passes; after engraving, each tag is sanded and polished by hand, fitted with a split ring and packed in a metal presentation tin. Your phone number is engraved on the back at no extra cost.",
    ],
  },
];

const GUIDE_PAGES = [
  {
    slug: "tag-size",
    title: "What Size Dog Tag? A 20–40 mm Guide | LumenForge",
    description:
      "Dog tag sizes explained: 20, 25, 30, 35 and 40 mm compared at one scale — which size suits cats, small, medium and large dogs, and how your dog's name length changes the answer.",
    h1: "What size dog tag should you choose?",
    image: "/tag-sizes.jpg",
    imageAlt: "Pet ID tags in 20, 25, 30, 35 and 40 mm shown at one scale next to a ruler",
    sections: [
      [
        "The five sizes, at one scale",
        "Every LumenForge tag is a 2 mm thick disc, and the size is the width across it: 20, 25, 30, 35 or 40 mm. The photo above shows all five at the same scale, so the difference you see is the difference on the collar.",
      ],
      [
        "Cats and small dogs: 20–25 mm",
        "The two smallest sizes suit cats and small dogs. They are light on a small collar, and a short name — most cat and small-dog names — engraves large and clear even at 20 mm.",
      ],
      [
        "Medium dogs: 30 mm",
        "30 mm is the classic medium-dog size and the one most of our customers choose: big enough for the name to read at a glance, small enough to sit neatly on the collar.",
      ],
      [
        "Large dogs and long names: 35–40 mm",
        "The two largest sizes give large dogs — and long names — room to breathe. The name is drawn into the artwork, so a longer name needs a wider disc to stay as bold as a short one. If your dog's name has more than about eight letters, step one size up from the size you first had in mind.",
      ],
      [
        "Check it in the preview",
        "Whichever size you lean towards, the generator preview shows your dog's actual name in the actual artwork at the size you picked — check every letter there before ordering, accents included.",
      ],
    ],
  },
  {
    slug: "metals",
    title: "Brass vs Stainless Steel vs Copper Dog Tags | LumenForge",
    description:
      "Stainless steel, brass or copper for a dog tag? How the three metals look, how each one ages, and what care each needs — every LumenForge tag is 2 mm solid metal at the same price.",
    h1: "Brass, stainless steel or copper — which tag metal?",
    image: "/og-tag.jpg",
    imageAlt: "Deep-engraved metal pet ID tag with split ring",
    sections: [
      [
        "One tag, three metals",
        "Every LumenForge tag is cut from 2 mm solid metal — no plating to wear off — and deep-engraved with a fibre laser the same way, whichever metal you choose. The price is also the same: the size sets the price, never the metal. What changes is the look, and how the metal lives with your dog.",
      ],
      [
        "Stainless steel — never tarnishes",
        "Stainless steel stays bright and silver-grey and never tarnishes, so it asks for no upkeep at all: the engraving you receive is the engraving that is still there years later. It is the practical choice for dogs that swim, dig and live outdoors.",
      ],
      [
        "Brass — warm, ages gracefully",
        "Brass has a warm, golden tone that deepens softly as it ages — the graceful ageing is part of its character, and many owners choose brass for exactly that lived-in look. The deep engraving stays dark and readable against it.",
      ],
      [
        "Copper — rich red-brown patina",
        "Copper starts bright and red-toned and settles into a rich red-brown patina. It is the warmest-looking of the three and the one that changes most over the tag's life, while the engraved name stays cut deep into the metal underneath.",
      ],
      [
        "Which one should you pick?",
        "Pick steel if you want zero upkeep, brass if you like a warm tone that matures, and copper if you want the richest colour change. Then check the size guide — the size matters more to readability than the metal does.",
      ],
    ],
  },
];

function variantUrl(slug, sizeMm, metal) {
  return `${BASE_URL}/?design=${slug}&size=${sizeMm}&metal=${metal}`;
}

function designJsonLd(page) {
  const designId = DESIGN_SLUG_TO_ID[page.slug];
  const group = {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    name: `${page.designName} personalised dog ID tag`,
    description: page.description,
    url: `${BASE_URL}/designs/${page.slug}/`,
    productGroupID: designId,
    brand: { "@type": "Brand", name: "LumenForge" },
    variesBy: ["size", "material"],
    hasVariant: SIZES.flatMap(([mm, eur]) =>
      Object.entries(METAL_NAMES).map(([metal, metalName]) => ({
        "@type": "Product",
        name: `${page.designName} dog ID tag — ${mm} mm, ${metalName.toLowerCase()}`,
        description: page.description,
        image: `${BASE_URL}${page.image}`,
        material: metalName,
        size: `${mm} mm`,
        offers: {
          "@type": "Offer",
          url: variantUrl(page.slug, mm, metal),
          priceCurrency: "EUR",
          price: eur.toFixed(2),
          availability: "https://schema.org/InStock",
        },
      })),
    ),
  };
  return `<script type="application/ld+json">${JSON.stringify(group)}</script>`;
}

function guideJsonLd(page) {
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.h1,
    description: page.description,
    image: `${BASE_URL}${page.image}`,
    author: { "@type": "Organization", name: "LumenForge", url: `${BASE_URL}/` },
    publisher: { "@type": "Organization", name: "LumenForge", url: `${BASE_URL}/` },
    mainEntityOfPage: `${BASE_URL}/guides/${page.slug}/`,
  };
  return `<script type="application/ld+json">${JSON.stringify(article)}</script>`;
}

function contentShell(templateHtml, { title, description, canonical, ldJson, body }) {
  const head = [
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="LumenForge" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:image" content="${BASE_URL}/og-tag.jpg" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ldJson,
  ].join("\n    ");
  return templateHtml
    .replace('<html lang="en">', `<html lang="en">`)
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>\n    ${head}`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

const CONTENT_STYLE =
  'style="font-family:system-ui,sans-serif;max-width:44rem;margin:0 auto;padding:1.5rem 1rem;line-height:1.55;color:#1c1917"';

function otherLinks(currentPath) {
  const all = [
    ...DESIGN_PAGES.map((d) => [`/designs/${d.slug}/`, `${d.designName} dog tag`]),
    ...GUIDE_PAGES.map((g) => [`/guides/${g.slug}/`, g.h1]),
    ["/", "Design your own pet ID tag"],
  ];
  return all.filter(([href]) => href !== currentPath);
}

function designBody(page) {
  const rows = SIZES.map(([mm, eur]) => {
    const links = Object.entries(METAL_NAMES)
      .map(
        ([metal, metalName]) =>
          `<a href="/?design=${page.slug}&amp;size=${mm}&amp;metal=${metal}#create">${esc(metalName)}</a>`,
      )
      .join(" · ");
    return `        <tr><td>${mm} mm</td><td>€${eur}</td><td>${links}</td></tr>`;
  }).join("\n");
  const about = page.about.map((p) => `      <p>${esc(p)}</p>`).join("\n");
  const others = otherLinks(`/designs/${page.slug}/`)
    .map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`)
    .join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/">Design your own pet ID tag</a></p>
      <h1>${esc(page.h1)}</h1>
      <p>${esc(page.intro)}</p>
      <img src="${page.image}" alt="${esc(page.imageAlt)}" style="max-width:100%;height:auto" />
      <p><a href="/?design=${page.slug}#create">${esc(page.cta)}</a></p>
      <h2>About this design</h2>
${about}
      <h2>Sizes &amp; prices</h2>
      <p>The price is set by the size only — stainless steel, brass and copper cost the same. Pick a metal to open the generator with exactly that variant selected:</p>
      <table>
        <tr><th>Size</th><th>Price</th><th>Preview in</th></tr>
${rows}
      </table>
      <p>Back text and phone number engraving are included at no extra cost. Every tag is made to order in 2–3 business days in Latvia and posted with tracking.</p>
      <h2>More designs &amp; guides</h2>
      <ul>
${others}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

function guideBody(page) {
  const sections = page.sections
    .map(([h, p]) => `      <h2>${esc(h)}</h2>\n      <p>${esc(p)}</p>`)
    .join("\n");
  const others = otherLinks(`/guides/${page.slug}/`)
    .map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`)
    .join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/">Design your own pet ID tag</a></p>
      <h1>${esc(page.h1)}</h1>
      <img src="${page.image}" alt="${esc(page.imageAlt)}" style="max-width:100%;height:auto" />
${sections}
      <p><a href="/#create">Create your tag</a></p>
      <h2>More designs &amp; guides</h2>
      <ul>
${others}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

export function renderDesignPage(templateHtml, slug) {
  const page = DESIGN_PAGES.find((d) => d.slug === slug);
  if (!page) return null;
  return contentShell(templateHtml, {
    title: page.title,
    description: page.description,
    canonical: `${BASE_URL}/designs/${page.slug}/`,
    ldJson: designJsonLd(page),
    body: designBody(page),
  });
}

export function renderGuidePage(templateHtml, slug) {
  const page = GUIDE_PAGES.find((g) => g.slug === slug);
  if (!page) return null;
  return contentShell(templateHtml, {
    title: page.title,
    description: page.description,
    canonical: `${BASE_URL}/guides/${page.slug}/`,
    ldJson: guideJsonLd(page),
    body: guideBody(page),
  });
}

// Builds the full HTML for one locale home page from the built SPA index
// template: swaps in the locale's head metadata and puts the static page
// inside #root, where React replaces it as soon as the bundle runs.
export function renderSeoPage(templateHtml, locale) {
  const page = PAGES[locale];
  if (!page) return null;
  const canonical = `${BASE_URL}${page.path}`;
  const head = [
    `<meta name="description" content="${esc(page.description)}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    `<link rel="alternate" hreflang="en" href="${BASE_URL}/" />`,
    `<link rel="alternate" hreflang="lv" href="${BASE_URL}/lv/" />`,
    `<link rel="alternate" hreflang="de" href="${BASE_URL}/de/" />`,
    `<link rel="alternate" hreflang="x-default" href="${BASE_URL}/" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="LumenForge" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:image" content="${BASE_URL}/og-tag.jpg" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    jsonLd(page),
  ].join("\n    ");
  return templateHtml
    .replace('<html lang="en">', `<html lang="${page.lang}">`)
    .replace(/<title>.*?<\/title>/, `<title>${esc(page.title)}</title>\n    ${head}`)
    .replace('<div id="root"></div>', `<div id="root">${staticBody(page)}</div>`);
}
