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
