// Prerendered home pages for search engines and AI search (SEO plan,
// phase 1; fr/it/es/pl added in phase 3, SEO plan days 31–60). The shop
// itself is a React SPA whose bundle only renders in a browser, so
// crawlers that do not run JavaScript used to see an empty shell. For
// the seven public home URLs — / (EN), /lv/, /de/, /fr/, /it/, /es/ and
// /pl/ — the server returns the same built index.html with a real,
// readable page already inside #root: heading, product facts, sizes and
// prices, how it works, FAQ and the workshop story. When the bundle
// loads, React's createRoot replaces that static content with the live
// app, so buyers see no change.
//
// Texts are taken from the client's own locale dictionaries
// (client/src/locales) wherever they exist; the FAQ and the three steps
// are written from the same shop facts (pricing.js, footer texts).
// Russian stays interface-only, as everywhere in the shop: there is no
// public /ru/ page.

import {
  DELIVERY_RATES_EUR,
  PRODUCTION_DAYS,
  TRANSIT_DAYS_BY_COUNTRY,
  TRANSIT_DAYS_BY_ZONE,
  transitForCountry,
  zoneForCountry,
} from "./pricing.js";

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
    h1: "Design Your Own Deep-Engraved Pet ID Tag",
    slogan: "A name, cut deep into metal.",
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
    h1: "Izveido savu dziļi gravēto mājdzīvnieka žetonu",
    slogan: "Vārds, dziļi iegravēts metālā.",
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
    h1: "Gestalte deine eigene tiefgravierte Tiermarke",
    slogan: "Ein Name, tief ins Metall geschnitten.",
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
  fr: {
    lang: "fr",
    path: "/fr/",
    title: "LumenForge — Médailles pour animaux personnalisées, gravées en profondeur",
    description:
      "Médailles pour animaux gravées en profondeur au laser fibre en Lettonie : le nom de votre animal tissé dans le motif au recto, votre numéro de téléphone au verso. À partir de €27, prêt en 2–3 jours ouvrés.",
    h1: "Créez votre propre médaille pour animal profondément gravée",
    slogan: "Un nom, gravé profondément dans le métal.",
    lead: "Des médailles pour animaux gravées en profondeur au laser fibre dans notre atelier letton — ni imprimées, ni simplement marquées en surface. Le nom de votre animal est tissé dans le motif au recto, votre numéro de téléphone au verso. Il sera encore lisible dans dix ans.",
    heroLine:
      "À partir de €27 • Texte gravé au verso offert • Fabriqué en Lettonie • Prêt en 2–3 jours ouvrés",
    cta: "Créez votre médaille",
    etsyLink: "Notre boutique Etsy",
    factsTitle: "Ce que vous recevez",
    facts: [
      ["Métal massif de 2 mm", "Acier inoxydable, laiton ou cuivre — aucun placage qui s'use"],
      ["Gravure profonde au laser fibre", "Creusée dans le métal, lisible après des années au collier"],
      ["Numéro de téléphone inclus", "Texte gravé au verso sans supplément"],
      ["Anneau & écrin cadeau", "Anneau brisé monté, présentée dans un écrin en métal"],
    ],
    stepsTitle: "Comment ça marche",
    steps: [
      "Choisissez un motif dans la bibliothèque, un style de lettrage, ou importez votre propre visuel, et ajoutez le nom de votre animal.",
      "Voyez le nom dans l'œuvre réelle avant de commander — vérifiez chaque lettre, accents compris.",
      "Nous gravons votre médaille en profondeur en Lettonie en 2–3 jours ouvrés, la finissons à la main et l'expédions avec suivi.",
    ],
    sizesTitle: "Tailles & prix",
    sizeHead: "Taille",
    priceHead: "Prix",
    sizeHelp:
      "20–25 mm conviennent aux chats et aux petits chiens, 30 mm est la taille classique pour les chiens moyens, 35–40 mm donnent de l'espace aux grands chiens — et aux noms longs.",
    metalsTitle: "Métaux",
    metals: "Acier inoxydable (ne ternit jamais), laiton (chaleureux, vieillit avec élégance) ou cuivre (riche patine brun-rouge) — chaque taille dans chaque métal, 2 mm d'épaisseur.",
    faqTitle: "Questions fréquentes",
    faq: [
      [
        "Combien coûte une médaille personnalisée pour animal ?",
        "De €27 à €43 selon la taille : 20 mm €27, 25 mm €30, 30 mm €33, 35 mm €41, 40 mm €43. Le prix est le même pour l'acier inoxydable, le laiton et le cuivre.",
      ],
      [
        "Le numéro de téléphone au verso est-il inclus ?",
        "Oui. La gravure du texte et du numéro de téléphone au verso est incluse sans supplément. Un second motif au verso à la place coûte +50 % du prix de la médaille.",
      ],
      [
        "Combien de temps cela prend-il, et combien coûte la livraison ?",
        "Chaque médaille est fabriquée sur commande en 2–3 jours ouvrés, puis expédiée avec suivi. Livraison : Lettonie €5.90, UE €9.70, Royaume-Uni & Norvège €9.90, États-Unis et reste du monde €20.00.",
      ],
      [
        "Puis-je importer mon propre motif ?",
        "Oui — l'import est gratuit et n'utilise aucun de vos aperçus. Les zones sombres de votre visuel sont gravées dans le métal et les zones claires restent en relief ; les visuels simples et contrastés se gravent le mieux.",
      ],
      [
        "Qu'est-ce qui est inclus avec la médaille ?",
        "Une médaille en métal massif de 2 mm avec votre motif gravé en profondeur au recto et votre texte au verso, un anneau brisé monté et un écrin de présentation en métal.",
      ],
    ],
    storyTitle: "Fabriqué un par un, en Lettonie",
    story:
      "Chaque médaille commence comme un disque vierge de métal de 2 mm. Le nom est placé dans l'œuvre, et le laser fibre grave le motif profondément dans la surface en fines passes hachurées. Après la gravure vient le travail manuel — chaque médaille est poncée et polie à la main jusqu'à obtenir son aspect solide et fini. Elle est ensuite munie d'un anneau brisé et emballée dans un écrin de présentation.",
    story2:
      "Nous avons vendu plus de six mille médailles via notre boutique Etsy. Cette page, c'est le même atelier, sans la place de marché entre les deux.",
    company:
      "LumenForge est exploité par SIA ILA Factory, n° d'enregistrement 50203161981, Nākotnes iela 1, Ķekava, LV-2123, Lettonie.",
    moreTitle: "Motifs & guides",
    productName: "Médaille d'identification personnalisée pour animal, gravée en profondeur",
    productDescription:
      "Médaille pour animal gravée en profondeur au laser fibre : le nom dans le motif au recto, le numéro de téléphone au verso. Acier inoxydable, laiton ou cuivre de 2 mm, cinq tailles de 20 à 40 mm, anneau brisé et écrin de présentation inclus.",
  },
  it: {
    lang: "it",
    path: "/it/",
    title: "LumenForge — Medagliette per animali personalizzate, incise in profondità",
    description:
      "Medagliette per animali incise in profondità con laser a fibra in Lettonia: il nome del tuo animale intrecciato nel motivo sul davanti, il tuo numero di telefono sul retro. Da €27, pronto in 2–3 giorni lavorativi.",
    h1: "Crea la tua medaglietta per animali con incisione profonda",
    slogan: "Un nome, inciso in profondità nel metallo.",
    lead: "Medagliette per animali incise in profondità con laser a fibra nel nostro laboratorio lettone — non stampate, non solo segnate in superficie. Il nome del tuo animale è intrecciato nel motivo sul davanti, il tuo numero di telefono sul retro. Sarà ancora leggibile tra dieci anni.",
    heroLine:
      "Da €27 • Testo inciso sul retro gratuito • Realizzato in Lettonia • Pronto in 2–3 giorni lavorativi",
    cta: "Crea la tua medaglietta",
    etsyLink: "Il nostro negozio Etsy",
    factsTitle: "Cosa ricevi",
    facts: [
      ["Metallo pieno da 2 mm", "Acciaio inox, ottone o rame — nessuna placcatura che si consuma"],
      ["Incisione profonda al laser a fibra", "Tagliata nel metallo, leggibile dopo anni al collare"],
      ["Numero di telefono incluso", "Testo inciso sul retro senza costi aggiuntivi"],
      ["Anello & scatola regalo", "Anello a spirale montato, presentata in una scatola di metallo"],
    ],
    stepsTitle: "Come funziona",
    steps: [
      "Scegli un motivo dalla libreria, uno stile di lettering o carica la tua grafica, e aggiungi il nome del tuo animale.",
      "Guarda il nome nell'opera vera prima di ordinare — controlla ogni lettera, accenti inclusi.",
      "Incidiamo la tua medaglietta in profondità in Lettonia in 2–3 giorni lavorativi, la rifiniamo a mano e la spediamo con tracciamento.",
    ],
    sizesTitle: "Misure & prezzi",
    sizeHead: "Misura",
    priceHead: "Prezzo",
    sizeHelp:
      "20–25 mm vanno bene per gatti e cani piccoli, 30 mm è la misura classica per i cani medi, 35–40 mm danno spazio ai cani grandi — e ai nomi lunghi.",
    metalsTitle: "Metalli",
    metals: "Acciaio inox (non si ossida mai), ottone (caldo, invecchia con eleganza) o rame (ricca patina rosso-bruna) — ogni misura in ogni metallo, 2 mm di spessore.",
    faqTitle: "Domande frequenti",
    faq: [
      [
        "Quanto costa una medaglietta personalizzata per animali?",
        "Da €27 a €43 a seconda della misura: 20 mm €27, 25 mm €30, 30 mm €33, 35 mm €41, 40 mm €43. Il prezzo è lo stesso per acciaio inox, ottone e rame.",
      ],
      [
        "Il numero di telefono sul retro è incluso?",
        "Sì. L'incisione del testo e del numero di telefono sul retro è inclusa senza costi aggiuntivi. Un secondo motivo sul retro costa invece +50% del prezzo della medaglietta.",
      ],
      [
        "Quanto tempo ci vuole, e quanto costa la consegna?",
        "Ogni medaglietta è realizzata su ordinazione in 2–3 giorni lavorativi e poi spedita con tracciamento. Consegna: Lettonia €5.90, UE €9.70, Regno Unito & Norvegia €9.90, USA e resto del mondo €20.00.",
      ],
      [
        "Posso caricare il mio motivo?",
        "Sì — il caricamento è gratuito e non usa nessuna delle tue anteprime. Le aree scure della tua grafica vengono incise nel metallo e quelle chiare restano in rilievo; le grafiche semplici e contrastate si incidono meglio.",
      ],
      [
        "Cosa è incluso con la medaglietta?",
        "Una medaglietta in metallo pieno da 2 mm con il tuo motivo inciso in profondità sul davanti e il tuo testo sul retro, un anello a spirale montato e una scatola di presentazione in metallo.",
      ],
    ],
    storyTitle: "Realizzato uno alla volta, in Lettonia",
    story:
      "Ogni medaglietta inizia come un disco grezzo di metallo da 2 mm. Il nome viene inserito nell'opera, e il laser a fibra incide il motivo in profondità nella superficie con fini passaggi a tratteggio incrociato. Dopo l'incisione inizia il lavoro manuale — ogni medaglietta viene levigata e lucidata a mano, finché non ottiene il suo aspetto solido e rifinito. Poi viene dotata di anello a spirale e confezionata in una scatola di presentazione.",
    story2:
      "Abbiamo venduto più di seimila medagliette tramite il nostro negozio Etsy. Questa pagina è lo stesso laboratorio, senza la piattaforma in mezzo.",
    company:
      "LumenForge è gestito da SIA ILA Factory, n. di registrazione 50203161981, Nākotnes iela 1, Ķekava, LV-2123, Lettonia.",
    moreTitle: "Motivi & guide",
    productName: "Medaglietta identificativa personalizzata per animali, incisa in profondità",
    productDescription:
      "Medaglietta per animali incisa in profondità con laser a fibra: il nome nel motivo sul davanti, il numero di telefono sul retro. Acciaio inox, ottone o rame da 2 mm, cinque misure da 20 a 40 mm, anello a spirale e scatola di presentazione inclusi.",
  },
  es: {
    lang: "es",
    path: "/es/",
    title: "LumenForge — Placas para mascotas personalizadas, grabadas en profundidad",
    description:
      "Placas de identificación grabadas en profundidad con láser de fibra en Letonia: el nombre de tu mascota tejido en el diseño por delante, tu número de teléfono por detrás. Desde €27, listo en 2–3 días laborables.",
    h1: "Crea tu propia placa para mascota con grabado profundo",
    slogan: "Un nombre, grabado en profundidad en el metal.",
    lead: "Placas de identificación grabadas en profundidad con láser de fibra en nuestro taller letón — ni impresas ni solo marcadas en la superficie. El nombre de tu mascota va tejido en el diseño por delante y tu número de teléfono por detrás. Seguirá leyéndose dentro de diez años.",
    heroLine:
      "Desde €27 • Texto grabado en el reverso gratis • Hecho en Letonia • Listo en 2–3 días laborables",
    cta: "Crea tu placa",
    etsyLink: "Nuestra tienda de Etsy",
    factsTitle: "Qué recibes",
    facts: [
      ["Metal macizo de 2 mm", "Acero inoxidable, latón o cobre — sin chapado que se desgaste"],
      ["Grabado profundo con láser de fibra", "Cortado en el metal, legible tras años en el collar"],
      ["Número de teléfono incluido", "Texto grabado en el reverso sin coste extra"],
      ["Anilla & caja de regalo", "Anilla partida montada, presentada en una caja de metal"],
    ],
    stepsTitle: "Cómo funciona",
    steps: [
      "Elige un diseño de la biblioteca, un estilo de letras o sube tu propia imagen, y añade el nombre de tu mascota.",
      "Mira el nombre en la obra real antes de pedir — comprueba cada letra, acentos incluidos.",
      "Grabamos tu placa en profundidad en Letonia en 2–3 días laborables, la acabamos a mano y la enviamos con seguimiento.",
    ],
    sizesTitle: "Tamaños & precios",
    sizeHead: "Tamaño",
    priceHead: "Precio",
    sizeHelp:
      "20–25 mm van bien para gatos y perros pequeños, 30 mm es el tamaño clásico para perros medianos, 35–40 mm dan espacio a los perros grandes — y a los nombres largos.",
    metalsTitle: "Metales",
    metals: "Acero inoxidable (nunca se empaña), latón (cálido, envejece con elegancia) o cobre (rica pátina marrón rojiza) — cada tamaño en cada metal, 2 mm de grosor.",
    faqTitle: "Preguntas frecuentes",
    faq: [
      [
        "¿Cuánto cuesta una placa personalizada para mascotas?",
        "De €27 a €43 según el tamaño: 20 mm €27, 25 mm €30, 30 mm €33, 35 mm €41, 40 mm €43. El precio es el mismo para acero inoxidable, latón y cobre.",
      ],
      [
        "¿El número de teléfono en el reverso está incluido?",
        "Sí. El grabado del texto y el número de teléfono en el reverso está incluido sin coste extra. Un segundo diseño en el reverso cuesta en su lugar +50% del precio de la placa.",
      ],
      [
        "¿Cuánto tarda y cuánto cuesta la entrega?",
        "Cada placa se hace por encargo en 2–3 días laborables y después se envía con seguimiento. Entrega: Letonia €5.90, UE €9.70, Reino Unido & Noruega €9.90, EE. UU. y resto del mundo €20.00.",
      ],
      [
        "¿Puedo subir mi propio diseño?",
        "Sí — la subida es gratuita y no usa ninguna de tus vistas previas. Las zonas oscuras de tu imagen se graban en el metal y las claras quedan en relieve; las imágenes simples y contrastadas se graban mejor.",
      ],
      [
        "¿Qué incluye la placa?",
        "Una placa de metal macizo de 2 mm con tu diseño grabado en profundidad por delante y tu texto por detrás, una anilla partida montada y una caja de presentación de metal.",
      ],
    ],
    storyTitle: "Hecho de uno en uno, en Letonia",
    story:
      "Cada placa empieza como un disco virgen de metal de 2 mm. El nombre se coloca en la obra, y el láser de fibra graba el diseño en profundidad en la superficie con finas pasadas de trama cruzada. Tras el grabado empieza el trabajo manual: cada placa se lija y se pule a mano hasta conseguir su aspecto sólido y acabado. Después se le monta una anilla partida y se embala en una caja de presentación.",
    story2:
      "Hemos vendido más de seis mil placas a través de nuestra tienda de Etsy. Esta página es el mismo taller, sin la plataforma en medio.",
    company:
      "LumenForge es operado por SIA ILA Factory, n.º de registro 50203161981, Nākotnes iela 1, Ķekava, LV-2123, Letonia.",
    moreTitle: "Diseños & guías",
    productName: "Placa de identificación personalizada para mascotas, grabada en profundidad",
    productDescription:
      "Placa para mascotas grabada en profundidad con láser de fibra: el nombre en el diseño por delante, el número de teléfono por detrás. Acero inoxidable, latón o cobre de 2 mm, cinco tamaños de 20 a 40 mm, anilla partida y caja de presentación incluidas.",
  },
  pl: {
    lang: "pl",
    path: "/pl/",
    title: "LumenForge — Personalizowane identyfikatory dla zwierząt, grawerowane głęboko",
    description:
      "Identyfikatory dla zwierząt grawerowane głęboko laserem światłowodowym na Łotwie: imię Twojego zwierzaka wplecione w grafikę z przodu, Twój numer telefonu z tyłu. Od €27, gotowe w 2–3 dni robocze.",
    h1: "Stwórz własny, głęboko grawerowany identyfikator dla zwierzaka",
    slogan: "Imię, wycięte głęboko w metalu.",
    lead: "Identyfikatory dla zwierząt grawerowane głęboko laserem światłowodowym w naszym łotewskim warsztacie — nie drukowane, nie tylko znakowane na powierzchni. Imię Twojego zwierzaka jest wplecione w grafikę z przodu, a Twój numer telefonu znajduje się z tyłu. Będzie czytelne jeszcze za dziesięć lat.",
    heroLine:
      "Od €27 • Grawer tekstu na odwrocie gratis • Wyprodukowano na Łotwie • Gotowe w 2–3 dni robocze",
    cta: "Stwórz swój identyfikator",
    etsyLink: "Nasz sklep na Etsy",
    factsTitle: "Co otrzymujesz",
    facts: [
      ["Pełny metal 2 mm", "Stal nierdzewna, mosiądz lub miedź — bez powłoki, która mogłaby się zetrzeć"],
      ["Głęboki grawer laserem światłowodowym", "Wycięty w metalu, czytelny po latach na obroży"],
      ["Numer telefonu w cenie", "Grawer tekstu na odwrocie bez dopłaty"],
      ["Kółko i pudełko prezentowe", "Z zamontowanym kółkiem łączonym, w metalowym pudełku"],
    ],
    stepsTitle: "Jak to działa",
    steps: [
      "Wybierz wzór z biblioteki, styl liter lub prześlij własną grafikę i dodaj imię swojego zwierzaka.",
      "Zobacz imię w prawdziwej grafice, zanim zamówisz — sprawdź każdą literę, ze znakami diakrytycznymi włącznie.",
      "Grawerujemy Twój identyfikator głęboko na Łotwie w 2–3 dni robocze, wykańczamy go ręcznie i wysyłamy z śledzeniem przesyłki.",
    ],
    sizesTitle: "Rozmiary i ceny",
    sizeHead: "Rozmiar",
    priceHead: "Cena",
    sizeHelp:
      "20–25 mm pasują kotom i małym psom, 30 mm to klasyczny rozmiar dla średnich psów, 35–40 mm dają miejsce dużym psom — i długim imionom.",
    metalsTitle: "Metale",
    metals: "Stal nierdzewna (nigdy nie matowieje), mosiądz (ciepły, starzeje się z godnością) lub miedź (bogata czerwonobrązowa patyna) — każdy rozmiar w każdym metalu, grubość 2 mm.",
    faqTitle: "Najczęstsze pytania",
    faq: [
      [
        "Ile kosztuje personalizowany identyfikator dla zwierzaka?",
        "Od €27 do €43 w zależności od rozmiaru: 20 mm €27, 25 mm €30, 30 mm €33, 35 mm €41, 40 mm €43. Cena jest taka sama dla stali nierdzewnej, mosiądzu i miedzi.",
      ],
      [
        "Czy numer telefonu na odwrocie jest w cenie?",
        "Tak. Grawer tekstu i numeru telefonu na odwrocie jest wliczony bez dopłaty. Drugi wzór na odwrocie kosztuje zamiast tego +50% ceny identyfikatora.",
      ],
      [
        "Ile to trwa i ile kosztuje dostawa?",
        "Każdy identyfikator jest wykonywany na zamówienie w 2–3 dni robocze, a potem wysyłany z śledzeniem przesyłki. Dostawa: Łotwa €5.90, UE €9.70, Wielka Brytania i Norwegia €9.90, USA i reszta świata €20.00.",
      ],
      [
        "Czy mogę przesłać własny wzór?",
        "Tak — przesłanie jest bezpłatne i nie zużywa Twoich podglądów. Ciemne obszary Twojej grafiki są grawerowane w metalu, a jasne pozostają wypukłe; najlepiej grawerują się proste, kontrastowe grafiki.",
      ],
      [
        "Co zawiera identyfikator?",
        "Identyfikator z pełnego metalu o grubości 2 mm z Twoim wzorem głęboko wygrawerowanym z przodu i tekstem z tyłu, zamontowane kółko łączone oraz metalowe pudełko prezentowe.",
      ],
    ],
    storyTitle: "Wykonywane po jednym, na Łotwie",
    story:
      "Każdy identyfikator zaczyna się jako surowy krążek metalu o grubości 2 mm. Imię trafia do grafiki, a laser światłowodowy głęboko graweruje wzór w powierzchnię drobnymi przejściami kreskowania krzyżowego. Po grawerowaniu zaczyna się praca ręczna — każdy identyfikator jest ręcznie szlifowany i polerowany, aż uzyska solidny, wykończony wygląd. Potem jest wyposażany w kółko łączone i pakowany do pudełka prezentowego.",
    story2:
      "Sprzedaliśmy ponad sześć tysięcy identyfikatorów przez nasz sklep na Etsy. Ta strona to ten sam warsztat, bez platformy pośredniczącej.",
    company:
      "LumenForge prowadzi SIA ILA Factory, nr rejestracyjny 50203161981, Nākotnes iela 1, Ķekava, LV-2123, Łotwa.",
    moreTitle: "Wzory i poradniki",
    productName: "Personalizowany identyfikator dla zwierząt, grawerowany głęboko",
    productDescription:
      "Identyfikator dla zwierząt grawerowany głęboko laserem światłowodowym: imię w grafice z przodu, numer telefonu z tyłu. Stal nierdzewna, mosiądz lub miedź o grubości 2 mm, pięć rozmiarów od 20 do 40 mm, kółko łączone i pudełko prezentowe w cenie.",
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
      shippingDetails: SHIPPING_DETAILS,
      hasMerchantReturnPolicy: RETURN_POLICY,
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
  ["/designs/", "All 12 pet ID tag designs"],
  ["/guides/tag-size/", "What size dog tag?"],
  ["/guides/metals/", "Brass vs stainless steel dog tag"],
  ["/shipping/", "Shipping & delivery times"],
  ["/returns/", "Returns & refunds"],
  ["/contact/", "Contact"],
  ["/terms/", "Terms & conditions"],
  ["/privacy/", "Privacy policy"],
];

// On the German home page, every link that has a German page points
// at it: the two guides, shipping and returns all exist in German
// (GUIDE_PAGES_DE and INFO_PAGES_DE below), and so do the catalogue
// and the design pages (DESIGN_PAGES_DE below, SEO diagnostics v5),
// so the whole path from the German home page stays in German.
const MORE_LINKS_DE = {
  "/designs/tree-of-life/": ["/de/designs/tree-of-life/", "Lebensbaum Tiermarke"],
  "/designs/raven/": ["/de/designs/raven/", "Raben Tiermarke"],
  "/designs/knotwork/": ["/de/designs/knotwork/", "Keltische Knoten-Namensmarke"],
  "/designs/": ["/de/designs/", "Alle 12 Designs ansehen"],
  "/guides/tag-size/": ["/de/guides/tag-size/", "Größenratgeber für Tiermarken"],
  "/guides/metals/": ["/de/guides/metals/", "Tiermarken-Metalle im Vergleich"],
  "/shipping/": ["/de/shipping/", "Versand & Lieferzeiten"],
  "/returns/": ["/de/returns/", "Rückgabe & Erstattung"],
  "/contact/": ["/de/contact/", "Kontakt"],
  "/terms/": ["/de/terms/", "AGB"],
  "/privacy/": ["/de/privacy/", "Datenschutzerklärung"],
};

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
  const langLinks = Object.values(PAGES)
    .map((p) => `<a href="${p.path}">${p.lang.toUpperCase()}</a>`)
    .join(" ");
  // The guides, shipping and returns exist in German as well (see
  // GUIDE_PAGES_DE and INFO_PAGES_DE): on the German home page those
  // links point at the German pages, not the English ones. Every
  // other home page keeps the English links.
  const moreLinks = MORE_LINKS.map(([href, text]) =>
    page.lang === "de" && MORE_LINKS_DE[href] ? MORE_LINKS_DE[href] : [href, text],
  );
  // The picture below is the shop's hero photo, not the og-tag photo
  // (performance round 2): this prerendered block is what paints first,
  // and its image is the page's LCP candidate. The og-tag <img> was
  // loading="lazy", so Lighthouse flagged the LCP resource as lazily
  // loaded and its paint waited behind the app bundle; the hero image
  // is already preloaded in the head (see the preload in
  // renderSeoPage), so using it here — eager, fetchpriority="high" —
  // makes the LCP paint as soon as the stylesheets arrive, and the
  // app hero that replaces this block shows the same photo.
  //
  // The lead paragraph below carries the app hero's own typography
  // (Public Sans, 17px, max-width 46ch — see .hero p.lead in
  // theme.css). Performance round 3 (audit v9): on mobile the LCP
  // candidate swung between this block and the app's p.lead — the
  // app's paragraph is a shade larger, so when the bundle won the
  // race and replaced this block before its image painted, LCP waited
  // for the whole bundle and landed on the app's lead at 3.6 s. With
  // matching type the static lead paints at first paint with at least
  // the same area, so it (or the hero image) holds LCP instead.
  return `<div id="seo-content" style="font-family:system-ui,sans-serif;max-width:44rem;margin:0 auto;padding:1.5rem 1rem;line-height:1.55;color:#1c1917">
      <p><strong>LumenForge</strong> · <a class="text-link" href="https://www.etsy.com/uk/shop/LumenForgeEU">${esc(page.etsyLink)}</a> · ${langLinks}</p>
      <h1>${esc(page.h1)}</h1>
      <p>${esc(page.slogan)}</p>
      <p style="font-family:'Public Sans',system-ui,sans-serif;font-size:17px;line-height:1.55;max-width:46ch">${esc(page.lead)}</p>
      <p>${esc(page.heroLine)}</p>
      <p><a href="#create">${esc(page.cta)}</a></p>
      <picture><source type="image/avif" srcset="/img/hero-480.avif 480w, /img/hero-768.avif 768w, /img/hero-1200.avif 1200w, /img/hero-1600.avif 1600w" sizes="(max-width: 46rem) 92vw, 44rem" /><source type="image/webp" srcset="/img/hero-480.webp 480w, /img/hero-768.webp 768w, /img/hero-1200.webp 1200w, /img/hero-1600.webp 1600w" sizes="(max-width: 46rem) 92vw, 44rem" /><img src="/img/hero-768.jpg" alt="${esc(page.h1)}" width="1200" height="1200" loading="eager" fetchpriority="high" decoding="async" style="max-width:100%;height:auto;aspect-ratio:1/1" /></picture>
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
${moreLinks.map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`).join("\n")}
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
// The pages started out English only in this phase, as the plan
// schedules the other languages for days 31–60. German followed in
// stages, each time because a German page already linked onwards:
// first the size guide at /de/guides/tag-size/ (GUIDE_PAGES_DE below),
// then the metals guide, shipping and returns, and finally the
// catalogue and all twelve design pages at /de/designs/ and
// /de/designs/<slug>/ (DESIGN_PAGES_DE below), so the whole German
// path — home page, catalogue, design page, generator — stays in
// German. Unlike the home pages these are pure content pages: the
// client bundle deliberately does not mount on them (see main.tsx),
// so what the server sends is what the visitor reads.
// ---------------------------------------------------------------------------

export const DESIGN_SLUG_TO_ID = {
  "tree-of-life": "saga",
  raven: "frode",
  knotwork: "sigrid",
  "sword-runestones": "ragnar",
  snowflake: "skadi",
  longship: "ivar",
  "waves-compass": "milo",
  mjolnir: "thor",
  "odins-ravens": "odin",
  bear: "bjorn",
  falcon: "freya",
  moon: "luna",
};

const METAL_NAMES = {
  steel: "Stainless steel",
  brass: "Brass",
  copper: "Copper",
};

const METAL_NAMES_DE = {
  steel: "Edelstahl",
  brass: "Messing",
  copper: "Kupfer",
};

// Shipping details for the structured data, built from the single
// source in pricing.js: rates from DELIVERY_RATES_EUR, handling time
// from PRODUCTION_DAYS (the made-to-order 2–3 business days) and
// transit times from the TRANSIT tables (Latvijas Pasts business days,
// handover to buyer). EU countries with their own transit line get
// their own entry; the remaining EU countries share the EU fallback
// (up to 10 days). schema.org has no "rest of the world" region, so
// the €20 rest-of-world zone is represented by the USA entry — its
// named market; every listed destination is exact.
const EU_COUNTRIES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI",
  "ES", "SE",
];

function shippingEntry(countries, rateEur, transit) {
  return {
    "@type": "OfferShippingDetails",
    shippingRate: {
      "@type": "MonetaryAmount",
      value: rateEur.toFixed(2),
      currency: "EUR",
    },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: countries },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: {
        "@type": "QuantitativeValue",
        minValue: PRODUCTION_DAYS.min,
        maxValue: PRODUCTION_DAYS.max,
        unitCode: "DAY",
      },
      transitTime: {
        "@type": "QuantitativeValue",
        minValue: transit.min,
        maxValue: transit.max,
        unitCode: "DAY",
      },
    },
  };
}

const EU_NAMED_TRANSIT = ["DE", "FR", "IT", "ES", "PL"];
const EU_REST = EU_COUNTRIES.filter((c) => !EU_NAMED_TRANSIT.includes(c));

const SHIPPING_DETAILS = [
  shippingEntry("LV", DELIVERY_RATES_EUR.latvia, TRANSIT_DAYS_BY_COUNTRY.LV),
  ...EU_NAMED_TRANSIT.map((c) =>
    shippingEntry(c, DELIVERY_RATES_EUR.eu, TRANSIT_DAYS_BY_COUNTRY[c]),
  ),
  shippingEntry(EU_REST, DELIVERY_RATES_EUR.eu, TRANSIT_DAYS_BY_ZONE.eu),
  shippingEntry("GB", DELIVERY_RATES_EUR.uk_norway, TRANSIT_DAYS_BY_COUNTRY.GB),
  shippingEntry("NO", DELIVERY_RATES_EUR.uk_norway, TRANSIT_DAYS_BY_COUNTRY.NO),
  shippingEntry("US", DELIVERY_RATES_EUR.usa, TRANSIT_DAYS_BY_COUNTRY.US),
];

// The shop's stated returns practice (footer text footMadeText in the
// client locales): every tag is personalised and made to order, so it
// cannot be returned or exchanged unless it arrives faulty or different
// from what was ordered — in that case it is remade or refunded when the
// buyer contacts the shop within 14 days of delivery. In schema.org
// terms that is MerchantReturnNotPermitted: there is no general return
// window for change-of-mind returns; the faulty-item remake/refund is a
// defect remedy, not a return programme.
const RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: ["LV", ...EU_COUNTRIES, "GB", "NO", "US"],
  returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
};

const COMPANY_LINE =
  "LumenForge is operated by SIA ILA Factory, reg. no. 50203161981, Nākotnes iela 1, Ķekava, LV-2123, Latvia.";

// Business identity shown on the contact, terms and privacy pages
// (added 2026-12-31 for the Merchant Center Misrepresentation fix:
// the shop had no contact/terms/privacy pages and no visible contact
// details beyond an email on the returns page). One place to update.
const BUSINESS = {
  name: "ILA Factory",
  regNo: "50203161981",
  vatNo: "LV50203161981",
  address: "Nākotnes iela 1, Ķekava, LV-2123, Latvia",
  email: "ilafactorylatvia@gmail.com",
  // TODO(owner): put the shop phone number here when provided — the
  // contact pages render it automatically once this is non-empty.
  // Never display a placeholder number.
  phone: "",
};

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
  {
    slug: "sword-runestones",
    designName: "Sword & Runestones",
    title: "Sword & Runestones Dog ID Tag with Custom Engraving | LumenForge",
    description:
      "Preview your dog's name in the Sword & Runestones design — an upright sword between two rune-carved stones. Stainless steel, brass or copper in five sizes. Back text included. Made in Latvia.",
    h1: "Design your own Sword & Runestones dog tag",
    intro:
      "See how your dog's name fits the Sword & Runestones artwork before ordering. We engrave your chosen design into 2 mm metal and finish each tag by hand in Latvia.",
    image: "/design-photo-ragnar.jpg",
    imageAlt: "Round steel dog tag with the name Ragnar engraved in a Sword & Runestones design",
    cta: "Preview my Sword & Runestones tag",
    about: [
      "An upright sword stands between two standing stones, each carved with a single rune, and knotwork runs like surf around the base — the Sword & Runestones design on the example tag above, which carries the name Ragnar. It is the tag for a dog who stands his ground: the sword and stones take the top of the disc, and your dog's name is set large into the artwork beneath them.",
      "Each tag begins as a blank 2 mm disc of stainless steel, brass or copper. The fibre laser cuts the design deep into the surface in fine cross-hatch passes, then the tag is sanded and polished by hand, fitted with a split ring and packed in a metal presentation tin. Your phone number goes on the back at no extra cost.",
    ],
  },
  {
    slug: "snowflake",
    designName: "Snowflake",
    title: "Snowflake Dog ID Tag with Custom Engraving | LumenForge",
    description:
      "Preview your dog's name in the Snowflake design — a single snowflake over mountain peaks and pine forest. Stainless steel, brass or copper in five sizes. Back text included. Made in Latvia.",
    h1: "Design your own Snowflake dog tag",
    intro:
      "See how your dog's name fits the Snowflake artwork before ordering. We deep-engrave the design into 2 mm metal and finish every tag by hand in our Latvian workshop.",
    image: "/design-photo-skadi.jpg",
    imageAlt: "Round steel dog tag with the name Skaði engraved in a Snowflake design",
    cta: "Preview my Snowflake tag",
    about: [
      "One large snowflake hangs over a ridge of mountain peaks and pine trees, framed by knotwork — the Snowflake design on the example tag above, which carries the name Skaði, after the Norse goddess of winter. The flake's six arms are drawn fine and geometric, so the engraving reads as frost cut into metal; it suits dogs who come alive in cold weather, and white or grey coats wear it especially well.",
      "The tag is cut from a 2 mm disc of solid metal — stainless steel, brass or copper — and the fibre laser engraves the snowflake deep into the surface in fine cross-hatch passes. After engraving it is sanded and polished by hand, fitted with a split ring and packed in a metal presentation tin, with your phone number engraved on the back at no extra cost.",
    ],
  },
  {
    slug: "longship",
    designName: "The Longship",
    title: "Longship Dog ID Tag with Custom Engraving | LumenForge",
    description:
      "Preview your dog's name in The Longship design — a Norse longship under a striped sail, shields along the hull. Stainless steel, brass or copper in five sizes. Back text included. Made in Latvia.",
    h1: "Design your own Longship dog tag",
    intro:
      "See how your dog's name fits The Longship artwork before ordering. We engrave the design deep into 2 mm metal and finish each tag by hand in Latvia.",
    image: "/design-photo-ivar.jpg",
    imageAlt: "Round steel dog tag with the name Ivar engraved in a Longship design",
    cta: "Preview my Longship tag",
    about: [
      "A longship rides the top of the disc — striped sail up, a dragon's head at the prow and a row of round shields along the hull — with stylised waves underneath and knotwork below. The example tag above carries the name Ivar, set in large letters under the ship. It is the design for dogs who are always ready to go somewhere: travellers, swimmers and dogs who treat every walk as a voyage.",
      "From a blank 2 mm disc, the fibre laser cuts the longship deep into the metal in fine cross-hatch passes. The finished tag is then sanded and polished by hand until it gets its solid look, fitted with a split ring and packed in a metal presentation tin — with your phone number engraved on the back at no extra cost.",
    ],
  },
  {
    slug: "waves-compass",
    designName: "Waves & Compass",
    title: "Waves & Compass Dog ID Tag with Custom Engraving | LumenForge",
    description:
      "Preview your dog's name in the Waves & Compass design — curling waves rising around a compass star. Stainless steel, brass or copper in five sizes. Back text included. Made in Latvia.",
    h1: "Design your own Waves & Compass dog tag",
    intro:
      "See how your dog's name fits the Waves & Compass artwork before ordering. We engrave your chosen design into 2 mm metal and finish each tag by hand in Latvia.",
    image: "/design-photo-milo.jpg",
    imageAlt: "Round steel dog tag with the name Milo engraved in a Waves & Compass design",
    cta: "Preview my Waves & Compass tag",
    about: [
      "Two curling waves rise around an eight-pointed compass star, and your dog's name sits in the swell beneath it — the Waves & Compass design on the example tag above, which carries the name Milo. It is the one design in the library that belongs to the sea theme rather than the northern one: made for beach dogs, boat dogs and any dog who heads for the water first and asks questions later.",
      "The tag starts as a 2 mm disc of solid metal. In the workshop the fibre laser engraves the waves deep into the surface in fine cross-hatch passes; the tag is then sanded and polished by hand, fitted with a split ring and packed in a metal presentation tin. Your phone number is engraved on the back at no extra cost.",
    ],
  },
  {
    slug: "mjolnir",
    designName: "Mjölnir & Peaks",
    title: "Mjölnir & Peaks Dog ID Tag with Custom Engraving | LumenForge",
    description:
      "Preview your dog's name in the Mjölnir & Peaks design — Thor's hammer and lightning over mountain peaks. Stainless steel, brass or copper in five sizes. Back text included. Made in Latvia.",
    h1: "Design your own Mjölnir dog tag",
    intro:
      "See how your dog's name fits the Mjölnir & Peaks artwork before ordering. We deep-engrave the design into 2 mm metal and finish every tag by hand in Latvia.",
    image: "/design-photo-thor.jpg",
    imageAlt: "Round steel dog tag with the name Thor engraved in a Mjölnir & Peaks design",
    cta: "Preview my Mjölnir tag",
    about: [
      "Thor's hammer hangs at the top of the disc with a lightning bolt striking down on either side, a range of bare peaks along the bottom and a knotwork ring around the edge — the Mjölnir & Peaks design on the example tag above, which carries the name Thor in heavy knotwork letters across the middle. A big design for a big presence: it suits strong dogs, loud dogs and dogs named after thunder.",
      "Each tag is made one at a time from a blank 2 mm metal disc. The fibre laser cuts Mjölnir and the peaks deep into the surface in fine cross-hatch passes, and after engraving the tag is sanded and polished by hand, fitted with a split ring and packed in a metal presentation tin. Your phone number goes on the back at no extra cost.",
    ],
  },
  {
    slug: "odins-ravens",
    designName: "Odin's Ravens",
    title: "Odin's Ravens Dog ID Tag with Custom Engraving | LumenForge",
    description:
      "Preview your dog's name in the Odin's Ravens design — Odin's two ravens over dense knotwork. Stainless steel, brass or copper in five sizes. Back text included. Made in Latvia.",
    h1: "Design your own Odin's Ravens dog tag",
    intro:
      "See how your dog's name fits the Odin's Ravens artwork before ordering. We engrave the design deep into 2 mm metal and finish each tag by hand in our Latvian workshop.",
    image: "/design-photo-odin.jpg",
    imageAlt: "Round steel dog tag with the name Odin engraved in an Odin's Ravens design",
    cta: "Preview my Odin's Ravens tag",
    about: [
      "Two ravens spread their wings at the top of the disc — Huginn and Muninn, Odin's messengers — over a field of dense knotwork with a spear point below and runes worked into the pattern. The example tag above carries the name Odin, woven into the knotwork itself. Note that this is a different design from The Raven, which shows a single bird; Odin's Ravens is the fuller, more intricate of the two, and it rewards the larger sizes, where the knotwork has room to breathe.",
      "Every tag begins as a blank disc of 2 mm stainless steel, brass or copper. The fibre laser engraves the ravens and knotwork deep into the surface in fine cross-hatch passes; the tag is then finished by hand — sanded and polished — fitted with a split ring and packed in a metal presentation tin, with your phone number engraved on the back at no extra cost.",
    ],
  },
  {
    slug: "bear",
    designName: "The Bear",
    title: "Bear Dog ID Tag with Custom Engraving | LumenForge",
    description:
      "Preview your dog's name in The Bear design — a bear's paw print and crossed axes around bold knotwork letters. Stainless steel, brass or copper in five sizes. Back text included. Made in Latvia.",
    h1: "Design your own Bear dog tag",
    intro:
      "See how your dog's name fits The Bear artwork before ordering. We engrave your chosen design into 2 mm metal and finish each tag by hand in Latvia.",
    image: "/design-photo-bjorn.jpg",
    imageAlt: "Round steel dog tag with the name Björn engraved in a Bear design",
    cta: "Preview my Bear tag",
    about: [
      "The Bear design keeps the metal mostly bare and lets the lettering do the work: your dog's name in large knotwork-filled letters, a bear's paw print above it and two crossed axes below, with single runes spaced around the rim. The example tag above carries the name Björn — Swedish for bear. Because the layout is open and bold, this is one of the clearest-reading designs at the small sizes, and a natural fit for sturdy, big-hearted dogs.",
      "The tag is a 2 mm disc of solid metal, deep-engraved with a fibre laser in fine cross-hatch passes and finished by hand — sanded and polished — in our Latvian workshop. It arrives fitted with a split ring and packed in a metal presentation tin, and your phone number is engraved on the back at no extra cost.",
    ],
  },
  {
    slug: "falcon",
    designName: "The Falcon",
    title: "Falcon Dog ID Tag with Custom Engraving | LumenForge",
    description:
      "Preview your dog's name in The Falcon design — a falcon with spread wings inside a ring of runes. Stainless steel, brass or copper in five sizes. Back text included. Made in Latvia.",
    h1: "Design your own Falcon dog tag",
    intro:
      "See how your dog's name fits The Falcon artwork before ordering. We deep-engrave the design into 2 mm metal and finish every tag by hand in Latvia.",
    image: "/design-photo-freya.jpg",
    imageAlt: "Round steel dog tag with the name Freya engraved in a Falcon design",
    cta: "Preview my Falcon tag",
    about: [
      "A falcon with wings spread wide tops the disc — Freyja's feather cloak, in the old stories — with a crescent moon and star beneath the name and a full ring of runes running around the edge. The example tag above carries the name Freya in knotwork letters. It is the most graceful design in the northern collection: a good match for elegant, quick dogs, and for sighthounds who look like they could fly.",
      "From a blank 2 mm disc, the fibre laser cuts the falcon deep into the metal in fine cross-hatch passes. After engraving, each tag is sanded and polished by hand until it gets its solid, finished look, then fitted with a split ring and packed in a metal presentation tin. Your phone number is engraved on the back at no extra cost.",
    ],
  },
  {
    slug: "moon",
    designName: "The Moon",
    title: "Moon Dog ID Tag with Custom Engraving | LumenForge",
    description:
      "Preview your dog's name in The Moon design — a crescent moon and stars framed by feathered wings. Stainless steel, brass or copper in five sizes. Back text included. Made in Latvia.",
    h1: "Design your own Moon dog tag",
    intro:
      "See how your dog's name fits The Moon artwork before ordering. We engrave the design deep into 2 mm metal and finish each tag by hand in Latvia.",
    image: "/design-photo-luna.jpg",
    imageAlt: "Round steel dog tag with the name Luna engraved in a Moon design",
    cta: "Preview my Moon tag",
    about: [
      "A crescent moon and small stars hang over the name, and two large feathered wings frame the disc on either side, with a knotwork band and a row of runes below — The Moon design on the example tag above, which carries the name Luna. It is the calmest design in the library: made for night owls, gentle dogs and the many dogs actually named Luna, whose name deserves more than plain lettering.",
      "The tag starts as a blank 2 mm disc of stainless steel, brass or copper, and the fibre laser engraves the moon and wings deep into the surface in fine cross-hatch passes. After engraving it is sanded and polished by hand, fitted with a split ring and packed in a metal presentation tin, with your phone number engraved on the back at no extra cost.",
    ],
  },
];

// The twelve design pages in German (SEO diagnostics v5): full
// translations of DESIGN_PAGES above — same facts, same prices, same
// photos — in the shop's German voice (the informal "du" of the
// German home page and guides). The design names are translated too
// (Lebensbaum, Der Rabe, …), because the German pages are written for
// German buyers throughout: title, breadcrumb, FAQ and the "more
// designs" lists all use them. faqName is the name as it reads inside
// a sentence, without its article. The generator deep links on these
// pages point at /de/, so the path stays in German to the end.
const DESIGN_PAGES_DE = [
  {
    slug: "tree-of-life",
    designName: "Lebensbaum",
    faqName: "Lebensbaum",
    title: "Lebensbaum Tiermarke mit individueller Gravur | LumenForge",
    description:
      "Sieh dir den Namen deines Hundes im Lebensbaum-Design in der Vorschau an. Edelstahl, Messing oder Kupfer in fünf Größen. Rückseitentext ist inklusive. Gefertigt in Lettland.",
    h1: "Gestalte deine eigene Lebensbaum-Tiermarke",
    intro:
      "Sieh dir an, wie der Name deines Hundes in das Lebensbaum-Motiv passt, bevor du bestellst. Wir gravieren dein gewähltes Design in 2 mm Metall und vollenden jede Marke von Hand in Lettland.",
    image: "/design-tree-of-life.jpg",
    imageAlt: "Runde Tiermarke aus Stahl mit dem Namen Saga, graviert in einem Lebensbaum-Design",
    cta: "Meine Lebensbaum-Marke in der Vorschau ansehen",
    about: [
      "Der Lebensbaum ist das Design, zu dem unsere eigene Werkstatt zuerst greift: Wurzeln und Äste in einem ununterbrochenen Kreis, und der Name deines Hundes ist in das Motiv selbst gesetzt — nicht darunter gestempelt. Die Beispielmarke oben trägt den Namen Saga, tief graviert, sodass die Schrift ins Metall geschnitten ist und am Halsband jahrelang lesbar bleibt.",
      "Jede Lebensbaum-Marke beginnt als runde Scheibe aus 2 mm Metall. Der Faserlaser graviert das Design in feinen Kreuzschraffur-Durchgängen tief in die Oberfläche; danach wird jede Marke von Hand geschliffen und poliert, mit einem Spaltring versehen und in einer Metall-Geschenkdose verpackt. Deine Telefonnummer wird ohne Aufpreis auf die Rückseite graviert.",
    ],
  },
  {
    slug: "raven",
    designName: "Der Rabe",
    faqName: "Rabe",
    title: "Raben Tiermarke mit individueller Gravur | LumenForge",
    description:
      "Sieh dir den Namen deines Hundes im Design „Der Rabe“ in der Vorschau an — ein einzelner, markanter Rabe, tief graviert. Edelstahl, Messing oder Kupfer in fünf Größen. Rückseitentext ist inklusive. Gefertigt in Lettland.",
    h1: "Gestalte deine eigene Raben-Tiermarke",
    intro:
      "Sieh dir an, wie der Name deines Hundes in das Raben-Motiv passt, bevor du bestellst. Wir gravieren dein gewähltes Design in 2 mm Metall und vollenden jede Marke von Hand in Lettland.",
    image: "/design-raven.jpg",
    imageAlt: "Runde Tiermarke aus Stahl mit dem Namen Frode, graviert im Design „Der Rabe“",
    cta: "Meine Raben-Marke in der Vorschau ansehen",
    about: [
      "Der Rabe ist ein einzelner, markanter Rabe — das Design auf der Beispielmarke oben, die den Namen Frode trägt. Es ist nicht dasselbe Design wie Odins Raben: Dort zeigen sich Odins zwei Botenraben gemeinsam, während Der Rabe einem Vogel die ganze Marke gibt, mit dem Namen deines Hundes in das Motiv um ihn herum gesetzt.",
      "Jede Raben-Marke beginnt als runde Scheibe aus 2 mm Metall. Der Faserlaser graviert das Design in feinen Kreuzschraffur-Durchgängen tief in die Oberfläche; danach wird jede Marke von Hand geschliffen und poliert, mit einem Spaltring versehen und in einer Metall-Geschenkdose verpackt. Deine Telefonnummer wird ohne Aufpreis auf die Rückseite graviert.",
    ],
  },
  {
    slug: "knotwork",
    designName: "Knotenwerk-Name",
    faqName: "Knotenwerk",
    title: "Keltische Knoten-Namensmarke mit individueller Gravur | LumenForge",
    description:
      "Der Name deines Hundes, eingewoben in keltisches Knotenwerk. Kurze und lange Namen im Design „Knotenwerk-Name“ in der Vorschau prüfen. Fünf Größen, drei Metalle, Rückseitentext inklusive. Gefertigt in Lettland.",
    h1: "Gestalte deine eigene keltische Knotenwerk-Tiermarke",
    intro:
      "Sieh dir an, wie der Name deines Hundes in das Knotenwerk-Motiv passt, bevor du bestellst. Wir gravieren dein gewähltes Design in 2 mm Metall und vollenden jede Marke von Hand in Lettland.",
    image: "/design-knotwork.jpg",
    imageAlt: "Runde Tiermarke aus Stahl mit dem Namen Sigrid, graviert in einem keltischen Knotenwerk-Design",
    cta: "Meine Knotenwerk-Marke in der Vorschau ansehen",
    about: [
      "Im Design „Knotenwerk-Name“ ist die Schrift das Motiv: Der Name deines Hundes wird in ein ununterbrochenes keltisches Knotenband eingezogen, wie auf der Beispielmarke oben, die den Namen Sigrid trägt. Ein kurzer Name — Max, Rex, Luna — sitzt groß und markant im Band. Ein längerer Name wird etwas kleiner gesetzt, damit das Knotenwerk ununterbrochen bleibt, und die Vorschau zeigt dir genau, wie dein Name aussehen wird, bevor du bestellst.",
      "Jede Knotenwerk-Marke beginnt als runde Scheibe aus 2 mm Metall. Der Faserlaser graviert das Design in feinen Kreuzschraffur-Durchgängen tief in die Oberfläche; danach wird jede Marke von Hand geschliffen und poliert, mit einem Spaltring versehen und in einer Metall-Geschenkdose verpackt. Deine Telefonnummer wird ohne Aufpreis auf die Rückseite graviert.",
    ],
  },
  {
    slug: "sword-runestones",
    designName: "Schwert & Runensteine",
    faqName: "Schwert & Runensteine",
    title: "Schwert & Runensteine Tiermarke mit individueller Gravur | LumenForge",
    description:
      "Sieh dir den Namen deines Hundes im Design „Schwert & Runensteine“ in der Vorschau an — ein aufrechtes Schwert zwischen zwei runenverzierten Steinen. Edelstahl, Messing oder Kupfer in fünf Größen. Rückseitentext inklusive. Gefertigt in Lettland.",
    h1: "Gestalte deine eigene Tiermarke mit Schwert & Runensteinen",
    intro:
      "Sieh dir an, wie der Name deines Hundes in das Motiv „Schwert & Runensteine“ passt, bevor du bestellst. Wir gravieren dein gewähltes Design in 2 mm Metall und vollenden jede Marke von Hand in Lettland.",
    image: "/design-photo-ragnar.jpg",
    imageAlt: "Runde Tiermarke aus Stahl mit dem Namen Ragnar, graviert im Design „Schwert & Runensteine“",
    cta: "Meine Marke „Schwert & Runensteine“ in der Vorschau ansehen",
    about: [
      "Ein aufrechtes Schwert steht zwischen zwei stehenden Steinen, jeder mit einer einzelnen Rune versehen, und Knotenwerk läuft wie Brandung um den Sockel — das Design „Schwert & Runensteine“ auf der Beispielmarke oben, die den Namen Ragnar trägt. Es ist die Marke für einen Hund, der seinen Platz behauptet: Schwert und Steine nehmen den oberen Teil der Scheibe ein, und der Name deines Hundes wird groß in das Motiv darunter gesetzt.",
      "Jede Marke beginnt als runde Scheibe aus 2 mm Edelstahl, Messing oder Kupfer. Der Faserlaser schneidet das Design in feinen Kreuzschraffur-Durchgängen tief in die Oberfläche, dann wird die Marke von Hand geschliffen und poliert, mit einem Spaltring versehen und in einer Metall-Geschenkdose verpackt. Deine Telefonnummer kommt ohne Aufpreis auf die Rückseite.",
    ],
  },
  {
    slug: "snowflake",
    designName: "Schneeflocke",
    faqName: "Schneeflocke",
    title: "Schneeflocken Tiermarke mit individueller Gravur | LumenForge",
    description:
      "Sieh dir den Namen deines Hundes im Schneeflocken-Design in der Vorschau an — eine einzelne Schneeflocke über Berggipfeln und Kiefernwald. Edelstahl, Messing oder Kupfer in fünf Größen. Rückseitentext inklusive. Gefertigt in Lettland.",
    h1: "Gestalte deine eigene Schneeflocken-Tiermarke",
    intro:
      "Sieh dir an, wie der Name deines Hundes in das Schneeflocken-Motiv passt, bevor du bestellst. Wir gravieren das Design tief in 2 mm Metall und vollenden jede Marke von Hand in unserer lettischen Werkstatt.",
    image: "/design-photo-skadi.jpg",
    imageAlt: "Runde Tiermarke aus Stahl mit dem Namen Skaði, graviert in einem Schneeflocken-Design",
    cta: "Meine Schneeflocken-Marke in der Vorschau ansehen",
    about: [
      "Eine große Schneeflocke hängt über einem Kamm aus Berggipfeln und Kiefern, gerahmt von Knotenwerk — das Schneeflocken-Design auf der Beispielmarke oben, die den Namen Skaði trägt, nach der nordischen Wintergöttin. Die sechs Arme der Flocke sind fein und geometrisch gezeichnet, sodass die Gravur wie in Metall geschnittener Frost wirkt; sie passt zu Hunden, die bei kaltem Wetter aufleben, und steht weißen oder grauen Fellen besonders gut.",
      "Die Marke wird aus einer 2 mm starken Scheibe aus massivem Metall geschnitten — Edelstahl, Messing oder Kupfer — und der Faserlaser graviert die Schneeflocke in feinen Kreuzschraffur-Durchgängen tief in die Oberfläche. Danach wird sie von Hand geschliffen und poliert, mit einem Spaltring versehen und in einer Metall-Geschenkdose verpackt, mit deiner Telefonnummer ohne Aufpreis auf der Rückseite.",
    ],
  },
  {
    slug: "longship",
    designName: "Das Langschiff",
    faqName: "Langschiff",
    title: "Langschiff Tiermarke mit individueller Gravur | LumenForge",
    description:
      "Sieh dir den Namen deines Hundes im Design „Das Langschiff“ in der Vorschau an — ein nordisches Langschiff unter gestreiftem Segel, Schilde entlang des Rumpfes. Edelstahl, Messing oder Kupfer in fünf Größen. Rückseitentext inklusive. Gefertigt in Lettland.",
    h1: "Gestalte deine eigene Langschiff-Tiermarke",
    intro:
      "Sieh dir an, wie der Name deines Hundes in das Langschiff-Motiv passt, bevor du bestellst. Wir gravieren das Design tief in 2 mm Metall und vollenden jede Marke von Hand in Lettland.",
    image: "/design-photo-ivar.jpg",
    imageAlt: "Runde Tiermarke aus Stahl mit dem Namen Ivar, graviert im Design „Das Langschiff“",
    cta: "Meine Langschiff-Marke in der Vorschau ansehen",
    about: [
      "Ein Langschiff reitet oben auf der Scheibe — gestreiftes Segel gesetzt, ein Drachenkopf am Bug und eine Reihe runder Schilde entlang des Rumpfes — mit stilisierten Wellen darunter und Knotenwerk unter dem Schiff. Die Beispielmarke oben trägt den Namen Ivar, in großen Buchstaben unter das Schiff gesetzt. Es ist das Design für Hunde, die immer bereit sind, irgendwohin aufzubrechen: Reisende, Schwimmer und Hunde, die jeden Spaziergang als Seereise behandeln.",
      "Aus einer runden 2-mm-Scheibe schneidet der Faserlaser das Langschiff in feinen Kreuzschraffur-Durchgängen tief ins Metall. Die fertige Marke wird dann von Hand geschliffen und poliert, bis sie ihr massives Aussehen bekommt, mit einem Spaltring versehen und in einer Metall-Geschenkdose verpackt — mit deiner Telefonnummer ohne Aufpreis auf der Rückseite.",
    ],
  },
  {
    slug: "waves-compass",
    designName: "Wellen & Kompass",
    faqName: "Wellen & Kompass",
    title: "Wellen & Kompass Tiermarke mit individueller Gravur | LumenForge",
    description:
      "Sieh dir den Namen deines Hundes im Design „Wellen & Kompass“ in der Vorschau an — geschwungene Wellen, die sich um einen Kompassstern erheben. Edelstahl, Messing oder Kupfer in fünf Größen. Rückseitentext inklusive. Gefertigt in Lettland.",
    h1: "Gestalte deine eigene Tiermarke mit Wellen & Kompass",
    intro:
      "Sieh dir an, wie der Name deines Hundes in das Motiv „Wellen & Kompass“ passt, bevor du bestellst. Wir gravieren dein gewähltes Design in 2 mm Metall und vollenden jede Marke von Hand in Lettland.",
    image: "/design-photo-milo.jpg",
    imageAlt: "Runde Tiermarke aus Stahl mit dem Namen Milo, graviert im Design „Wellen & Kompass“",
    cta: "Meine Marke „Wellen & Kompass“ in der Vorschau ansehen",
    about: [
      "Zwei geschwungene Wellen erheben sich um einen achtzackigen Kompassstern, und der Name deines Hundes sitzt in der Dünung darunter — das Design „Wellen & Kompass“ auf der Beispielmarke oben, die den Namen Milo trägt. Es ist das eine Design in der Bibliothek, das zum Meeresthema gehört statt zum nordischen: gemacht für Strandhunde, Bootshunde und jeden Hund, der zuerst ins Wasser geht und später Fragen stellt.",
      "Die Marke beginnt als 2 mm starke Scheibe aus massivem Metall. In der Werkstatt graviert der Faserlaser die Wellen in feinen Kreuzschraffur-Durchgängen tief in die Oberfläche; die Marke wird dann von Hand geschliffen und poliert, mit einem Spaltring versehen und in einer Metall-Geschenkdose verpackt. Deine Telefonnummer wird ohne Aufpreis auf die Rückseite graviert.",
    ],
  },
  {
    slug: "mjolnir",
    designName: "Mjölnir & Gipfel",
    faqName: "Mjölnir & Gipfel",
    title: "Mjölnir & Gipfel Tiermarke mit individueller Gravur | LumenForge",
    description:
      "Sieh dir den Namen deines Hundes im Design „Mjölnir & Gipfel“ in der Vorschau an — Thors Hammer und Blitze über Berggipfeln. Edelstahl, Messing oder Kupfer in fünf Größen. Rückseitentext inklusive. Gefertigt in Lettland.",
    h1: "Gestalte deine eigene Mjölnir-Tiermarke",
    intro:
      "Sieh dir an, wie der Name deines Hundes in das Motiv „Mjölnir & Gipfel“ passt, bevor du bestellst. Wir gravieren das Design tief in 2 mm Metall und vollenden jede Marke von Hand in Lettland.",
    image: "/design-photo-thor.jpg",
    imageAlt: "Runde Tiermarke aus Stahl mit dem Namen Thor, graviert im Design „Mjölnir & Gipfel“",
    cta: "Meine Mjölnir-Marke in der Vorschau ansehen",
    about: [
      "Thors Hammer hängt oben auf der Scheibe, mit einem Blitz, der auf jeder Seite herabfährt, einer Kette nackter Gipfel am unteren Rand und einem Knotenring um den Rand — das Design „Mjölnir & Gipfel“ auf der Beispielmarke oben, die den Namen Thor in schweren Knotenbuchstaben über die Mitte trägt. Ein großes Design für eine große Präsenz: Es passt zu starken Hunden, lauten Hunden und Hunden, die nach Donner benannt sind.",
      "Jede Marke wird einzeln aus einer runden 2-mm-Metallscheibe gefertigt. Der Faserlaser schneidet Mjölnir und die Gipfel in feinen Kreuzschraffur-Durchgängen tief in die Oberfläche, und nach der Gravur wird die Marke von Hand geschliffen und poliert, mit einem Spaltring versehen und in einer Metall-Geschenkdose verpackt. Deine Telefonnummer kommt ohne Aufpreis auf die Rückseite.",
    ],
  },
  {
    slug: "odins-ravens",
    designName: "Odins Raben",
    faqName: "Odins Raben",
    title: "Odins Raben Tiermarke mit individueller Gravur | LumenForge",
    description:
      "Sieh dir den Namen deines Hundes im Design „Odins Raben“ in der Vorschau an — Odins zwei Raben über dichtem Knotenwerk. Edelstahl, Messing oder Kupfer in fünf Größen. Rückseitentext inklusive. Gefertigt in Lettland.",
    h1: "Gestalte deine eigene Odins-Raben-Tiermarke",
    intro:
      "Sieh dir an, wie der Name deines Hundes in das Motiv „Odins Raben“ passt, bevor du bestellst. Wir gravieren das Design tief in 2 mm Metall und vollenden jede Marke von Hand in unserer lettischen Werkstatt.",
    image: "/design-photo-odin.jpg",
    imageAlt: "Runde Tiermarke aus Stahl mit dem Namen Odin, graviert im Design „Odins Raben“",
    cta: "Meine Odins-Raben-Marke in der Vorschau ansehen",
    about: [
      "Zwei Raben breiten oben auf der Scheibe ihre Flügel aus — Huginn und Muninn, Odins Boten — über einem Feld aus dichtem Knotenwerk mit einer Speerspitze darunter und Runen, die in das Muster eingearbeitet sind. Die Beispielmarke oben trägt den Namen Odin, in das Knotenwerk selbst eingewoben. Beachte: Dies ist ein anderes Design als Der Rabe, der einen einzelnen Vogel zeigt; Odins Raben ist das vollere, kunstvollere der beiden und entfaltet sich am besten in den größeren Größen, wo das Knotenwerk Raum zum Atmen hat.",
      "Jede Marke beginnt als runde Scheibe aus 2 mm Edelstahl, Messing oder Kupfer. Der Faserlaser graviert die Raben und das Knotenwerk in feinen Kreuzschraffur-Durchgängen tief in die Oberfläche; die Marke wird dann von Hand vollendet — geschliffen und poliert —, mit einem Spaltring versehen und in einer Metall-Geschenkdose verpackt, mit deiner Telefonnummer ohne Aufpreis auf der Rückseite.",
    ],
  },
  {
    slug: "bear",
    designName: "Der Bär",
    faqName: "Bär",
    title: "Bären Tiermarke mit individueller Gravur | LumenForge",
    description:
      "Sieh dir den Namen deines Hundes im Design „Der Bär“ in der Vorschau an — ein Bärentatzenabdruck und gekreuzte Äxte um markante Knotenbuchstaben. Edelstahl, Messing oder Kupfer in fünf Größen. Rückseitentext inklusive. Gefertigt in Lettland.",
    h1: "Gestalte deine eigene Bären-Tiermarke",
    intro:
      "Sieh dir an, wie der Name deines Hundes in das Bären-Motiv passt, bevor du bestellst. Wir gravieren dein gewähltes Design in 2 mm Metall und vollenden jede Marke von Hand in Lettland.",
    image: "/design-photo-bjorn.jpg",
    imageAlt: "Runde Tiermarke aus Stahl mit dem Namen Björn, graviert in einem Bären-Design",
    cta: "Meine Bären-Marke in der Vorschau ansehen",
    about: [
      "Das Bären-Design lässt das Metall weitgehend frei und die Schrift die Arbeit machen: der Name deines Hundes in großen, mit Knotenwerk gefüllten Buchstaben, ein Bärentatzenabdruck darüber und zwei gekreuzte Äxte darunter, mit einzelnen Runen um den Rand verteilt. Die Beispielmarke oben trägt den Namen Björn — Schwedisch für Bär. Weil das Layout offen und markant ist, ist dies eines der am klarsten lesbaren Designs in den kleinen Größen und eine natürliche Wahl für kräftige, gutmütige Hunde.",
      "Die Marke ist eine 2 mm starke Scheibe aus massivem Metall, mit einem Faserlaser in feinen Kreuzschraffur-Durchgängen tief graviert und in unserer lettischen Werkstatt von Hand vollendet — geschliffen und poliert. Sie kommt mit einem Spaltring versehen und in einer Metall-Geschenkdose verpackt an, und deine Telefonnummer wird ohne Aufpreis auf die Rückseite graviert.",
    ],
  },
  {
    slug: "falcon",
    designName: "Der Falke",
    faqName: "Falke",
    title: "Falken Tiermarke mit individueller Gravur | LumenForge",
    description:
      "Sieh dir den Namen deines Hundes im Design „Der Falke“ in der Vorschau an — ein Falke mit ausgebreiteten Flügeln in einem Ring aus Runen. Edelstahl, Messing oder Kupfer in fünf Größen. Rückseitentext inklusive. Gefertigt in Lettland.",
    h1: "Gestalte deine eigene Falken-Tiermarke",
    intro:
      "Sieh dir an, wie der Name deines Hundes in das Falken-Motiv passt, bevor du bestellst. Wir gravieren das Design tief in 2 mm Metall und vollenden jede Marke von Hand in Lettland.",
    image: "/design-photo-freya.jpg",
    imageAlt: "Runde Tiermarke aus Stahl mit dem Namen Freya, graviert in einem Falken-Design",
    cta: "Meine Falken-Marke in der Vorschau ansehen",
    about: [
      "Ein Falke mit weit ausgebreiteten Flügeln krönt die Scheibe — Freyjas Federkleid, in den alten Geschichten — mit einem Halbmond und Stern unter dem Namen und einem vollen Ring aus Runen um den Rand. Die Beispielmarke oben trägt den Namen Freya in Knotenbuchstaben. Es ist das anmutigste Design der nordischen Kollektion: eine gute Wahl für elegante, schnelle Hunde und für Windhunde, die aussehen, als könnten sie fliegen.",
      "Aus einer runden 2-mm-Scheibe schneidet der Faserlaser den Falken in feinen Kreuzschraffur-Durchgängen tief ins Metall. Nach der Gravur wird jede Marke von Hand geschliffen und poliert, bis sie ihr massives, fertiges Aussehen bekommt, dann mit einem Spaltring versehen und in einer Metall-Geschenkdose verpackt. Deine Telefonnummer wird ohne Aufpreis auf die Rückseite graviert.",
    ],
  },
  {
    slug: "moon",
    designName: "Der Mond",
    faqName: "Mond",
    title: "Mond Tiermarke mit individueller Gravur | LumenForge",
    description:
      "Sieh dir den Namen deines Hundes im Design „Der Mond“ in der Vorschau an — ein Halbmond und Sterne, gerahmt von gefiederten Flügeln. Edelstahl, Messing oder Kupfer in fünf Größen. Rückseitentext inklusive. Gefertigt in Lettland.",
    h1: "Gestalte deine eigene Mond-Tiermarke",
    intro:
      "Sieh dir an, wie der Name deines Hundes in das Mond-Motiv passt, bevor du bestellst. Wir gravieren dein gewähltes Design in 2 mm Metall und vollenden jede Marke von Hand in Lettland.",
    image: "/design-photo-luna.jpg",
    imageAlt: "Runde Tiermarke aus Stahl mit dem Namen Luna, graviert in einem Mond-Design",
    cta: "Meine Mond-Marke in der Vorschau ansehen",
    about: [
      "Ein Halbmond und kleine Sterne hängen über dem Namen, und zwei große gefiederte Flügel rahmen die Scheibe auf beiden Seiten, mit einem Knotenband und einer Reihe Runen darunter — das Mond-Design auf der Beispielmarke oben, die den Namen Luna trägt. Es ist das ruhigste Design der Bibliothek: gemacht für Nachteulen, sanfte Hunde und die vielen Hunde, die tatsächlich Luna heißen und deren Name mehr verdient als schlichte Schrift.",
      "Die Marke beginnt als runde Scheibe aus 2 mm Edelstahl, Messing oder Kupfer, und der Faserlaser graviert Mond und Flügel in feinen Kreuzschraffur-Durchgängen tief in die Oberfläche. Nach der Gravur wird sie von Hand geschliffen und poliert, mit einem Spaltring versehen und in einer Metall-Geschenkdose verpackt, mit deiner Telefonnummer ohne Aufpreis auf der Rückseite.",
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

// The guides in German (SEO diagnostics v3 and v4): the German home
// page and the German shop footer link to the guides in German, so
// the links must open German pages, not the English ones. Full
// translations of the English guides above — same facts, same sizes
// and prices — in the shop's German voice (the informal "du" of the
// German home page). The size guide came first (v3); the metals
// guide followed with the German shipping and returns pages (v4).
const GUIDE_PAGES_DE = [
  {
    slug: "tag-size",
    lang: "de",
    title: "Größenratgeber für Tiermarken | LumenForge",
    description:
      "Größen für Tiermarken erklärt: 20, 25, 30, 35 und 40 mm im gleichen Maßstab verglichen — welche Größe zu Katzen, kleinen, mittleren und großen Hunden passt und wie die Länge des Namens die Wahl verändert.",
    h1: "Welche Größe sollte die Tiermarke haben?",
    image: "/tag-sizes.jpg",
    imageAlt:
      "Tiermarken in 20, 25, 30, 35 und 40 mm im gleichen Maßstab, daneben ein Lineal",
    sections: [
      [
        "Die fünf Größen in einem Maßstab",
        "Jede LumenForge-Marke ist eine 2 mm starke Scheibe, und die Größe ist ihre Breite: 20, 25, 30, 35 oder 40 mm. Das Foto oben zeigt alle fünf im gleichen Maßstab — der Unterschied, den du siehst, ist genau der Unterschied am Halsband.",
      ],
      [
        "Katzen und kleine Hunde: 20–25 mm",
        "Die beiden kleinsten Größen passen zu Katzen und kleinen Hunden. Sie sind leicht an einem kleinen Halsband, und ein kurzer Name — wie die meisten Katzen- und Kleinhundenamen — wird selbst bei 20 mm groß und deutlich graviert.",
      ],
      [
        "Mittlere Hunde: 30 mm",
        "30 mm ist die klassische Größe für mittlere Hunde und die Wahl der meisten unserer Kunden: groß genug, damit der Name auf einen Blick lesbar ist, und klein genug, um ordentlich am Halsband zu sitzen.",
      ],
      [
        "Große Hunde und lange Namen: 35–40 mm",
        "Die beiden größten Größen geben großen Hunden — und langen Namen — Raum zum Atmen. Der Name wird in das Motiv eingearbeitet, deshalb braucht ein längerer Name eine breitere Scheibe, um genauso markant zu wirken wie ein kurzer. Hat der Name deines Hundes mehr als etwa acht Buchstaben, wähle eine Nummer größer als die Größe, die du zuerst im Sinn hattest.",
      ],
      [
        "Prüfe es in der Vorschau",
        "Für welche Größe du dich auch entscheidest: Die Generator-Vorschau zeigt den echten Namen deines Hundes im echten Motiv in der Größe deiner Wahl — prüfe dort vor der Bestellung jeden Buchstaben, Akzente inklusive.",
      ],
    ],
  },
  {
    slug: "metals",
    lang: "de",
    title: "Edelstahl, Messing oder Kupfer — Tiermarken im Vergleich | LumenForge",
    description:
      "Edelstahl, Messing oder Kupfer für die Tiermarke? Wie die drei Metalle aussehen, wie jedes altert und welche Pflege es braucht — jede LumenForge-Marke ist 2 mm massives Metall zum gleichen Preis.",
    h1: "Messing, Edelstahl oder Kupfer — welches Metall für die Tiermarke?",
    image: "/og-tag.jpg",
    imageAlt: "Tief gravierte Tiermarke aus Metall mit Spaltring",
    sections: [
      [
        "Eine Marke, drei Metalle",
        "Jede LumenForge-Marke wird aus 2 mm massivem Metall geschnitten — keine Beschichtung, die sich abnutzen kann — und mit dem Faserlaser tief graviert, ganz gleich, welches Metall du wählst. Auch der Preis ist derselbe: Die Größe bestimmt den Preis, nie das Metall. Was sich ändert, ist die Optik — und wie das Metall mit deinem Hund lebt.",
      ],
      [
        "Edelstahl — läuft nie an",
        "Edelstahl bleibt hell und silbergrau und läuft nie an, er braucht also überhaupt keine Pflege: Die Gravur, die du erhältst, ist genau die, die Jahre später noch da ist. Er ist die praktische Wahl für Hunde, die schwimmen, graben und draußen leben.",
      ],
      [
        "Messing — warm, altert mit Anmut",
        "Messing hat einen warmen, goldenen Ton, der mit der Zeit sanft nachdunkelt — dieses würdevolle Altern gehört zu seinem Charakter, und viele Besitzer wählen Messing genau wegen dieses belebten Aussehens. Die tiefe Gravur bleibt dunkel und gut lesbar dagegen.",
      ],
      [
        "Kupfer — reiche rotbraune Patina",
        "Kupfer startet hell und rottönig und setzt mit der Zeit eine reiche rotbraune Patina an. Es ist das wärmste der drei Metalle und das, das sich im Lauf des Markenlebens am stärksten verändert, während der gravierte Name tief in das Metall darunter geschnitten bleibt.",
      ],
      [
        "Welches solltest du wählen?",
        "Wähle Edelstahl, wenn du gar keine Pflege willst, Messing, wenn du einen warmen Ton magst, der reift, und Kupfer, wenn du die kräftigste Farbveränderung willst. Sieh dir danach den Größenratgeber an — die Größe ist für die Lesbarkeit wichtiger als das Metall.",
      ],
    ],
  },
];

function variantUrl(slug, sizeMm, metal) {
  return `${BASE_URL}/?design=${slug}&size=${sizeMm}&metal=${metal}`;
}

// The same deep link for a German design page: the generator opens
// at /de/, so the buyer stays in German to the end of the path.
function variantUrlDe(slug, sizeMm, metal) {
  return `${BASE_URL}/de/?design=${slug}&size=${sizeMm}&metal=${metal}`;
}

// The design pages' FAQ, written from the same shop facts as the home
// pages. One array feeds both the visible FAQ section in designBody and
// the FAQPage JSON-LD, so the structured data always matches what the
// visitor reads on the page.
function designFaq(page) {
  const name = page.designName.replace(/^The /, "");
  return [
    [
      `How much does a ${name} dog tag cost?`,
      "The price is set by the size: 20 mm €27, 25 mm €30, 30 mm €33, 35 mm €41, 40 mm €43 — the same for stainless steel, brass and copper.",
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
      "Can I preview my dog's name in this design before ordering?",
      `Yes — the generator preview shows your dog's actual name set into the ${name} artwork at the size and metal you pick, before you order. Check every letter there, accents included.`,
    ],
  ];
}

// The design pages' FAQ in German: the same four facts as designFaq,
// translated. One array feeds both the visible FAQ section in
// designBodyDe and the FAQPage JSON-LD in designJsonLdDe.
function designFaqDe(page) {
  return [
    [
      `Was kostet eine Tiermarke im Design ${page.faqName}?`,
      "Der Preis hängt von der Größe ab: 20 mm €27, 25 mm €30, 30 mm €33, 35 mm €41, 40 mm €43 — gleich für Edelstahl, Messing und Kupfer.",
    ],
    [
      "Ist die Telefonnummer auf der Rückseite inklusive?",
      "Ja. Die Gravur von Text und Telefonnummer auf der Rückseite ist ohne Aufpreis inklusive. Ein zweites Design auf der Rückseite kostet stattdessen +50 % des Markenpreises.",
    ],
    [
      "Wie lange dauert es, und was kostet der Versand?",
      "Jede Marke wird in 2–3 Werktagen auf Bestellung gefertigt und dann mit Sendungsverfolgung verschickt. Versand: Lettland €5.90, EU €9.70, Vereinigtes Königreich & Norwegen €9.90, USA und Rest der Welt €20.00.",
    ],
    [
      "Kann ich den Namen meines Hundes vor der Bestellung in diesem Design sehen?",
      `Ja — die Generator-Vorschau zeigt den echten Namen deines Hundes im Design ${page.faqName} in der Größe und dem Metall deiner Wahl, bevor du bestellst. Prüfe dort jeden Buchstaben, Akzente inklusive.`,
    ],
  ];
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
        // Plain text with the unit spelled out: Google's Rich Results
        // Test rejects QuantitativeValue for a Product's size field
        // ("invalid object type for the size field" — only Text or
        // SizeSpecification are accepted), and "30 mm" cannot be
        // misread as centimetres the way a bare number was.
        size: `${mm} mm`,
        offers: {
          "@type": "Offer",
          url: variantUrl(page.slug, mm, metal),
          priceCurrency: "EUR",
          price: eur.toFixed(2),
          availability: "https://schema.org/InStock",
          shippingDetails: SHIPPING_DETAILS,
          hasMerchantReturnPolicy: RETURN_POLICY,
        },
      })),
    ),
  };
  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: designFaq(page).map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
  // Same trail as the visible breadcrumb above the H1
  // (designBreadcrumb), in Google's BreadcrumbList form.
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: "All Designs",
        item: `${BASE_URL}/designs/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: page.designName,
        item: `${BASE_URL}/designs/${page.slug}/`,
      },
    ],
  };
  return [group, faqPage, breadcrumb]
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`)
    .join("\n    ");
}

// The structured data for a German design page: the same
// ProductGroup (same variants, same prices from pricing.js), the
// German FAQ and the German breadcrumb — every URL the /de/ one, and
// the offers deep-link into the German generator.
function designJsonLdDe(page) {
  const designId = DESIGN_SLUG_TO_ID[page.slug];
  const group = {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    name: `${page.designName} personalisierte Tiermarke`,
    description: page.description,
    url: `${BASE_URL}/de/designs/${page.slug}/`,
    inLanguage: "de",
    productGroupID: designId,
    brand: { "@type": "Brand", name: "LumenForge" },
    variesBy: ["size", "material"],
    hasVariant: SIZES.flatMap(([mm, eur]) =>
      Object.entries(METAL_NAMES_DE).map(([metal, metalName]) => ({
        "@type": "Product",
        name: `${page.designName} Tiermarke — ${mm} mm, ${metalName}`,
        description: page.description,
        image: `${BASE_URL}${page.image}`,
        material: METAL_NAMES[metal],
        size: `${mm} mm`,
        offers: {
          "@type": "Offer",
          url: variantUrlDe(page.slug, mm, metal),
          priceCurrency: "EUR",
          price: eur.toFixed(2),
          availability: "https://schema.org/InStock",
          shippingDetails: SHIPPING_DETAILS,
          hasMerchantReturnPolicy: RETURN_POLICY,
        },
      })),
    ),
  };
  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "de",
    mainEntity: designFaqDe(page).map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
  // Same trail as the visible breadcrumb above the H1
  // (designBreadcrumbDe), in Google's BreadcrumbList form, with the
  // German addresses.
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Start", item: `${BASE_URL}/de/` },
      {
        "@type": "ListItem",
        position: 2,
        name: "Alle Designs",
        item: `${BASE_URL}/de/designs/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: page.designName,
        item: `${BASE_URL}/de/designs/${page.slug}/`,
      },
    ],
  };
  return [group, faqPage, breadcrumb]
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`)
    .join("\n    ");
}

function guideJsonLd(page, pageUrl) {
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.h1,
    description: page.description,
    image: `${BASE_URL}${page.image}`,
    author: { "@type": "Organization", name: "LumenForge", url: `${BASE_URL}/` },
    publisher: { "@type": "Organization", name: "LumenForge", url: `${BASE_URL}/` },
    mainEntityOfPage: pageUrl,
    ...(page.lang === "de" ? { inLanguage: "de" } : {}),
  };
  return `<script type="application/ld+json">${JSON.stringify(article)}</script>`;
}

function contentShell(
  templateHtml,
  { title, description, canonical, ldJson, body, lang = "en", alternates = [] },
) {
  const head = [
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    ...alternates.map(
      ([hreflang, href]) =>
        `<link rel="alternate" hreflang="${hreflang}" href="${href}" />`,
    ),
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
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>\n    ${head}`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

const CONTENT_STYLE =
  'style="font-family:system-ui,sans-serif;max-width:44rem;margin:0 auto;padding:1.5rem 1rem;line-height:1.55;color:#1c1917"';

function otherLinks(
  currentPath,
  home = { href: "/", text: "Design your own pet ID tag" },
) {
  const all = [
    ...DESIGN_PAGES.map((d) => [`/designs/${d.slug}/`, `${d.designName} dog tag`]),
    ...GUIDE_PAGES.map((g) => [`/guides/${g.slug}/`, g.h1]),
    ["/shipping/", "Shipping & delivery"],
    ["/returns/", "Returns & refunds"],
    ["/contact/", "Contact"],
    ["/terms/", "Terms & conditions"],
    ["/privacy/", "Privacy policy"],
    [home.href, home.text],
  ];
  return all.filter(([href]) => href !== currentPath);
}

// The "more designs & guides" list for a German content page: the
// same list the English page gets, but every entry that exists in
// German points at its German address with a German anchor text
// (MORE_LINKS_DE holds the swaps). The current page is filtered out
// by its English path, so a German page never links to itself.
function germanOthers(currentDePath) {
  const enPath = currentDePath.replace(/^\/de/, "");
  return otherLinks(enPath, {
    href: "/de/",
    text: "Gestalte deine eigene Tiermarke",
  }).map(([href, text]) => {
    if (MORE_LINKS_DE[href]) return MORE_LINKS_DE[href];
    // A design page link: point it at the German design page, with
    // the design's German name as the anchor text.
    const designMatch = href.match(/^\/designs\/([a-z0-9-]+)\/$/);
    if (designMatch) {
      const de = DESIGN_PAGES_DE.find((d) => d.slug === designMatch[1]);
      if (de) return [href.replace("/designs/", "/de/designs/"), `${de.designName} Tiermarke`];
    }
    return [href, text];
  });
}

// Breadcrumb trail for a design page (SEO diagnostics v5): the
// design pages linked to each other and to the guides, but none of
// them linked back to the catalogue, so /designs/ was reachable
// only from the home page. The visible trail above the H1 and the
// BreadcrumbList JSON-LD below carry the same three steps.
function designBreadcrumb(page) {
  return `      <nav aria-label="Breadcrumb"><p><a href="/">Home</a> → <a href="/designs/">All Designs</a> → <span aria-current="page">${esc(page.designName)}</span></p></nav>`;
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
  const faq = designFaq(page)
    .map(
      ([q, a]) => `        <dt>${esc(q)}</dt>\n        <dd>${esc(a)}</dd>`,
    )
    .join("\n");
  const others = otherLinks(`/designs/${page.slug}/`)
    .map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`)
    .join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
${designBreadcrumb(page)}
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
      <h2>Frequently asked questions</h2>
      <dl>
${faq}
      </dl>
      <h2>More designs &amp; guides</h2>
      <ul>
${others}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

// The breadcrumb trail for a German design page: the same three
// steps as designBreadcrumb, in German, with the German addresses.
function designBreadcrumbDe(page) {
  return `      <nav aria-label="Brotkrumen"><p><a href="/de/">Start</a> → <a href="/de/designs/">Alle Designs</a> → <span aria-current="page">${esc(page.designName)}</span></p></nav>`;
}

function designBodyDe(page) {
  const rows = SIZES.map(([mm, eur]) => {
    const links = Object.entries(METAL_NAMES_DE)
      .map(
        ([metal, metalName]) =>
          `<a href="/de/?design=${page.slug}&amp;size=${mm}&amp;metal=${metal}#create">${esc(metalName)}</a>`,
      )
      .join(" · ");
    return `        <tr><td>${mm} mm</td><td>€${eur}</td><td>${links}</td></tr>`;
  }).join("\n");
  const about = page.about.map((p) => `      <p>${esc(p)}</p>`).join("\n");
  const faq = designFaqDe(page)
    .map(
      ([q, a]) => `        <dt>${esc(q)}</dt>\n        <dd>${esc(a)}</dd>`,
    )
    .join("\n");
  const others = germanOthers(`/de/designs/${page.slug}/`)
    .map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`)
    .join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
${designBreadcrumbDe(page)}
      <h1>${esc(page.h1)}</h1>
      <p>${esc(page.intro)}</p>
      <img src="${page.image}" alt="${esc(page.imageAlt)}" style="max-width:100%;height:auto" />
      <p><a href="/de/?design=${page.slug}#create">${esc(page.cta)}</a></p>
      <h2>Über dieses Design</h2>
${about}
      <h2>Größen &amp; Preise</h2>
      <p>Der Preis hängt nur von der Größe ab — Edelstahl, Messing und Kupfer kosten gleich viel. Wähle ein Metall, um den Generator mit genau dieser Variante zu öffnen:</p>
      <table>
        <tr><th>Größe</th><th>Preis</th><th>Vorschau in</th></tr>
${rows}
      </table>
      <p>Die Gravur von Rückseitentext und Telefonnummer ist ohne Aufpreis inklusive. Jede Marke wird in 2–3 Werktagen in Lettland auf Bestellung gefertigt und mit Sendungsverfolgung verschickt.</p>
      <h2>Häufige Fragen</h2>
      <dl>
${faq}
      </dl>
      <h2>Weitere Designs &amp; Ratgeber</h2>
      <ul>
${others}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

// The guide page chrome (home link, call to action, "more" heading and
// link list) in the page's own language; the article itself comes from
// the page object.
function guideBody(page, chrome) {
  const sections = page.sections
    .map(([h, p]) => `      <h2>${esc(h)}</h2>\n      <p>${esc(p)}</p>`)
    .join("\n");
  const others = chrome.others
    .map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`)
    .join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="${chrome.homeHref}">${esc(chrome.homeText)}</a></p>
      <h1>${esc(page.h1)}</h1>
      <img src="${page.image}" alt="${esc(page.imageAlt)}" style="max-width:100%;height:auto" />
${sections}
      <p><a href="${chrome.createHref}">${esc(chrome.createText)}</a></p>
      <h2>${esc(chrome.moreTitle)}</h2>
      <ul>
${others}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

// The hreflang pair for a design page: the English page is the
// x-default, the German page its translation.
function designAlternates(slug) {
  return [
    ["en", `${BASE_URL}/designs/${slug}/`],
    ["de", `${BASE_URL}/de/designs/${slug}/`],
    ["x-default", `${BASE_URL}/designs/${slug}/`],
  ];
}

export function renderDesignPage(templateHtml, slug, locale = "en") {
  if (locale === "de") {
    const page = DESIGN_PAGES_DE.find((d) => d.slug === slug);
    if (!page) return null;
    return contentShell(templateHtml, {
      title: page.title,
      description: page.description,
      canonical: `${BASE_URL}/de/designs/${page.slug}/`,
      lang: "de",
      alternates: designAlternates(page.slug),
      ldJson: designJsonLdDe(page),
      body: designBodyDe(page),
    });
  }
  const page = DESIGN_PAGES.find((d) => d.slug === slug);
  if (!page) return null;
  return contentShell(templateHtml, {
    title: page.title,
    description: page.description,
    canonical: `${BASE_URL}/designs/${page.slug}/`,
    alternates: designAlternates(page.slug),
    ldJson: designJsonLd(page),
    body: designBody(page),
  });
}

// ---------------------------------------------------------------------------
// The design catalogue at /designs/ (SEO diagnostics v4): the home
// page cards link to only three design pages, so the catalogue is
// the one page that lists all twelve — photo, name and a link to
// each design's own page. The German catalogue at /de/designs/
// (CATALOGUE_PAGE_DE below) followed with the German design pages
// (SEO diagnostics v5). Note the customer's saved-designs page lives
// at /designs without the trailing slash (a client route); the
// catalogue is /designs/ and the two never collide.
// ---------------------------------------------------------------------------

const CATALOGUE_PAGE = {
  title: "Pet ID Tag Designs | LumenForge",
  description:
    "All twelve LumenForge pet ID tag designs — deep-engraved in stainless steel, brass or copper in five sizes from 20 to 40 mm. Preview your pet's name in any design before you order.",
  h1: "Pet ID Tag Designs",
  intro:
    "Twelve designs, one workshop. Every design is deep-engraved into 2 mm stainless steel, brass or copper, with your pet's name set into the artwork on the front and your phone number on the back. Open a design to see it up close, check its sizes and prices, and preview your pet's name in it.",
};

function catalogueJsonLd() {
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: CATALOGUE_PAGE.h1,
    description: CATALOGUE_PAGE.description,
    itemListElement: DESIGN_PAGES.map((d, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${BASE_URL}/designs/${d.slug}/`,
      name: `${d.designName} dog ID tag`,
    })),
  };
  return `<script type="application/ld+json">${JSON.stringify(list)}</script>`;
}

function catalogueBody() {
  const cards = DESIGN_PAGES.map((d) => {
    const id = DESIGN_SLUG_TO_ID[d.slug];
    return `      <li>
        <a href="/designs/${d.slug}/"><img src="/design-photo-${id}.jpg" alt="${esc(d.imageAlt)}" style="max-width:100%;height:auto" /></a>
        <h2><a href="/designs/${d.slug}/">${esc(d.designName)}</a></h2>
        <p>${esc(d.description)}</p>
      </li>`;
  }).join("\n");
  const more = otherLinks("/designs/")
    .filter(([href]) => !href.startsWith("/designs/"))
    .map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`)
    .join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/">Design your own pet ID tag</a></p>
      <h1>${esc(CATALOGUE_PAGE.h1)}</h1>
      <p>${esc(CATALOGUE_PAGE.intro)}</p>
      <ul style="list-style:none;padding:0">
${cards}
      </ul>
      <h2>Guides &amp; shop information</h2>
      <ul>
${more}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

// The catalogue in German: the same twelve cards, with the German
// design names and descriptions, linking to the German design pages.
const CATALOGUE_PAGE_DE = {
  title: "Tiermarken-Designs | LumenForge",
  description:
    "Alle zwölf LumenForge Tiermarken-Designs — tief graviert in Edelstahl, Messing oder Kupfer in fünf Größen von 20 bis 40 mm. Sieh dir den Namen deines Tieres in jedem Design in der Vorschau an, bevor du bestellst.",
  h1: "Tiermarken-Designs",
  intro:
    "Zwölf Designs, eine Werkstatt. Jedes Design wird tief in 2 mm Edelstahl, Messing oder Kupfer graviert, mit dem Namen deines Tieres in das Motiv auf der Vorderseite gesetzt und deiner Telefonnummer auf der Rückseite. Öffne ein Design, um es aus der Nähe zu sehen, seine Größen und Preise zu prüfen und den Namen deines Tieres darin in der Vorschau zu sehen.",
};

function catalogueJsonLdDe() {
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: CATALOGUE_PAGE_DE.h1,
    description: CATALOGUE_PAGE_DE.description,
    inLanguage: "de",
    itemListElement: DESIGN_PAGES_DE.map((d, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${BASE_URL}/de/designs/${d.slug}/`,
      name: `${d.designName} Tiermarke`,
    })),
  };
  return `<script type="application/ld+json">${JSON.stringify(list)}</script>`;
}

function catalogueBodyDe() {
  const cards = DESIGN_PAGES_DE.map((d) => {
    const id = DESIGN_SLUG_TO_ID[d.slug];
    return `      <li>
        <a href="/de/designs/${d.slug}/"><img src="/design-photo-${id}.jpg" alt="${esc(d.imageAlt)}" style="max-width:100%;height:auto" /></a>
        <h2><a href="/de/designs/${d.slug}/">${esc(d.designName)}</a></h2>
        <p>${esc(d.description)}</p>
      </li>`;
  }).join("\n");
  const more = germanOthers("/de/designs/")
    .filter(([href]) => !href.startsWith("/designs/") && !href.startsWith("/de/designs/"))
    .map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`)
    .join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/de/">Gestalte deine eigene Tiermarke</a></p>
      <h1>${esc(CATALOGUE_PAGE_DE.h1)}</h1>
      <p>${esc(CATALOGUE_PAGE_DE.intro)}</p>
      <ul style="list-style:none;padding:0">
${cards}
      </ul>
      <h2>Ratgeber &amp; Shop-Informationen</h2>
      <ul>
${more}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

// The hreflang pair for the catalogue: the English page is the
// x-default, the German page its translation.
function catalogueAlternates() {
  return [
    ["en", `${BASE_URL}/designs/`],
    ["de", `${BASE_URL}/de/designs/`],
    ["x-default", `${BASE_URL}/designs/`],
  ];
}

export function renderDesignCataloguePage(templateHtml, locale = "en") {
  if (locale === "de") {
    return contentShell(templateHtml, {
      title: CATALOGUE_PAGE_DE.title,
      description: CATALOGUE_PAGE_DE.description,
      canonical: `${BASE_URL}/de/designs/`,
      lang: "de",
      alternates: catalogueAlternates(),
      ldJson: catalogueJsonLdDe(),
      body: catalogueBodyDe(),
    });
  }
  return contentShell(templateHtml, {
    title: CATALOGUE_PAGE.title,
    description: CATALOGUE_PAGE.description,
    canonical: `${BASE_URL}/designs/`,
    alternates: catalogueAlternates(),
    ldJson: catalogueJsonLd(),
    body: catalogueBody(),
  });
}

// The hreflang pair for a guide that exists in two languages: the
// English page is the x-default, the German page its translation.
function guideAlternates(slug) {
  return [
    ["en", `${BASE_URL}/guides/${slug}/`],
    ["de", `${BASE_URL}/de/guides/${slug}/`],
    ["x-default", `${BASE_URL}/guides/${slug}/`],
  ];
}

export function renderGuidePage(templateHtml, slug, locale = "en") {
  if (locale === "de") {
    const page = GUIDE_PAGES_DE.find((g) => g.slug === slug);
    if (!page) return null;
    const canonical = `${BASE_URL}/de/guides/${page.slug}/`;
    return contentShell(templateHtml, {
      title: page.title,
      description: page.description,
      canonical,
      lang: "de",
      alternates: guideAlternates(page.slug),
      ldJson: guideJsonLd(page, canonical),
      body: guideBody(page, {
        homeHref: "/de/",
        homeText: "Gestalte deine eigene Tiermarke",
        createHref: "/de/#create",
        createText: "Gestalte deine Marke",
        moreTitle: "Weitere Designs & Ratgeber",
        others: germanOthers(`/de/guides/${page.slug}/`),
      }),
    });
  }
  const page = GUIDE_PAGES.find((g) => g.slug === slug);
  if (!page) return null;
  const canonical = `${BASE_URL}/guides/${page.slug}/`;
  return contentShell(templateHtml, {
    title: page.title,
    description: page.description,
    canonical,
    alternates: GUIDE_PAGES_DE.some((g) => g.slug === page.slug)
      ? guideAlternates(page.slug)
      : [],
    ldJson: guideJsonLd(page, canonical),
    body: guideBody(page, {
      homeHref: "/",
      homeText: "Design your own pet ID tag",
      createHref: "/#create",
      createText: "Create your tag",
      moreTitle: "More designs & guides",
      others: otherLinks(`/guides/${page.slug}/`),
    }),
  });
}

// ---------------------------------------------------------------------------
// Shop information pages: /shipping/ and /returns/, each in English
// and German (the German versions at /de/shipping/ and /de/returns/
// followed the German guides, SEO diagnostics v4), plus /contact/,
// /terms/ and /privacy/ in both languages (2026-12-31, Merchant
// Center Misrepresentation fix — the shop had no contact, terms or
// privacy pages). Every number on
// the shipping page comes from pricing.js — the same source as the
// checkout and the structured data — and the returns page states the
// same practice the shop footer and the MerchantReturnPolicy
// structured data describe: personalised, made-to-order tags are not
// returnable unless faulty or wrong.
// ---------------------------------------------------------------------------

const INFO_PAGES = {
  shipping: {
    title: "Shipping & Delivery Times | LumenForge",
    description:
      "LumenForge delivery: every tag is made to order in 2–3 business days in Latvia, then posted with Latvijas Pasts. Delivery prices and transit times by country — Latvia €5.90, EU €9.70, UK & Norway €9.90, USA and rest of world €20.00.",
    h1: "Shipping & delivery",
  },
  returns: {
    title: "Returns & Refunds | LumenForge",
    description:
      "LumenForge returns: every tag is personalised and made to order, so it cannot be returned or exchanged unless it arrives faulty or different from what you ordered — then we remake or refund it.",
    h1: "Returns & refunds",
  },
  contact: {
    title: "Contact | LumenForge",
    description:
      "Contact LumenForge: ILA Factory, Nākotnes iela 1, Ķekava, LV-2123, Latvia. Email ilafactorylatvia@gmail.com with questions about your order, design or delivery.",
    h1: "Contact",
  },
  terms: {
    title: "Terms & Conditions | LumenForge",
    description:
      "LumenForge terms and conditions: who the seller is, prices and VAT, ordering and payment, production and delivery times, the personalised-goods withdrawal exception, and faulty items.",
    h1: "Terms & conditions",
  },
  privacy: {
    title: "Privacy Policy | LumenForge",
    description:
      "LumenForge privacy policy: what personal data we collect when you order a personalised pet ID tag, why we use it, payment via Stripe, cookies, and your rights.",
    h1: "Privacy policy",
  },
};

const INFO_PAGES_DE = {
  shipping: {
    title: "Versand & Lieferzeiten | LumenForge",
    description:
      "LumenForge Versand: Jede Marke wird in 2–3 Werktagen auf Bestellung in Lettland gefertigt und dann mit Latvijas Pasts verschickt. Lieferpreise und Laufzeiten nach Land — Lettland €5.90, EU €9.70, Vereinigtes Königreich & Norwegen €9.90, USA und Rest der Welt €20.00.",
    h1: "Versand & Lieferung",
  },
  returns: {
    title: "Rückgabe & Erstattung | LumenForge",
    description:
      "LumenForge Rückgabe: Jede Marke ist personalisiert und wird auf Bestellung gefertigt, deshalb kann sie nicht zurückgegeben oder umgetauscht werden — es sei denn, sie kommt fehlerhaft an oder weicht von deiner Bestellung ab; dann fertigen wir sie neu oder erstatten dir den Kaufpreis.",
    h1: "Rückgabe & Erstattung",
  },
  contact: {
    title: "Kontakt | LumenForge",
    description:
      "Kontakt zu LumenForge: ILA Factory, Nākotnes iela 1, Ķekava, LV-2123, Lettland. Schreib an ilafactorylatvia@gmail.com bei Fragen zu deiner Bestellung, deinem Design oder der Lieferung.",
    h1: "Kontakt",
  },
  terms: {
    title: "AGB | LumenForge",
    description:
      "Allgemeine Geschäftsbedingungen von LumenForge: Verkäufer, Preise und Mehrwertsteuer, Bestellung und Zahlung, Produktions- und Lieferzeiten, Widerrufsausnahme für personalisierte Waren und fehlerhafte Artikel.",
    h1: "Allgemeine Geschäftsbedingungen",
  },
  privacy: {
    title: "Datenschutzerklärung | LumenForge",
    description:
      "Datenschutzerklärung von LumenForge: welche personenbezogenen Daten wir bei der Bestellung einer personalisierten Tiermarke erheben, wofür wir sie verwenden, Zahlung über Stripe, Cookies und deine Rechte.",
    h1: "Datenschutzerklärung",
  },
};

function infoJsonLd(slug, locale = "en") {
  const page = locale === "de" ? INFO_PAGES_DE[slug] : INFO_PAGES[slug];
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.h1,
    description: page.description,
    author: { "@type": "Organization", name: "LumenForge", url: `${BASE_URL}/` },
    publisher: { "@type": "Organization", name: "LumenForge", url: `${BASE_URL}/` },
    mainEntityOfPage:
      locale === "de" ? `${BASE_URL}/de/${slug}/` : `${BASE_URL}/${slug}/`,
    ...(locale === "de" ? { inLanguage: "de" } : {}),
  };
  return `<script type="application/ld+json">${JSON.stringify(article)}</script>`;
}

// The hreflang pair for an information page: the English page is the
// x-default, the German page its translation.
function infoAlternates(slug) {
  return [
    ["en", `${BASE_URL}/${slug}/`],
    ["de", `${BASE_URL}/de/${slug}/`],
    ["x-default", `${BASE_URL}/${slug}/`],
  ];
}

function shippingBody() {
  const named = [
    ["Latvia", "LV"],
    ["Germany", "DE"],
    ["France", "FR"],
    ["Italy", "IT"],
    ["Spain", "ES"],
    ["Poland", "PL"],
    ["United Kingdom", "GB"],
    ["Norway", "NO"],
    ["United States", "US"],
  ];
  const row = (label, rateEur, transit) =>
    `        <tr><td>${esc(label)}</td><td>€${rateEur.toFixed(2)}</td><td>${transit.min}–${transit.max} business days</td></tr>`;
  const rows = [
    ...named.map(([label, code]) =>
      row(label, DELIVERY_RATES_EUR[zoneForCountry(code)], transitForCountry(code)),
    ),
    row("Other EU countries", DELIVERY_RATES_EUR.eu, TRANSIT_DAYS_BY_ZONE.eu),
    row(
      "Rest of the world",
      DELIVERY_RATES_EUR.rest_of_world,
      TRANSIT_DAYS_BY_ZONE.rest_of_world,
    ),
  ].join("\n");
  const others = otherLinks("/shipping/")
    .map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`)
    .join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/">Design your own pet ID tag</a></p>
      <h1>${esc(INFO_PAGES.shipping.h1)}</h1>
      <p>Every tag is made to order: production takes ${PRODUCTION_DAYS.min}–${PRODUCTION_DAYS.max} business days in our Latvian workshop. The finished tag is then handed to Latvijas Pasts and posted with tracking. The transit times below count business days from that handover to delivery at your address, so your estimated delivery window is production plus transit — the checkout shows it as dates for the country you choose.</p>
      <table>
        <tr><th>Destination</th><th>Delivery price</th><th>Transit (Latvijas Pasts)</th></tr>
${rows}
      </table>
      <p>Customs charges outside the EU, if any, are the buyer's. If your tag has not arrived within the window above, write to us and we will trace it with the post.</p>
      <p>For shopping platforms: this shop's catalogue is also published as a <a href="/product-feed.xml">Google Merchant Center product feed</a>, generated from the same prices and delivery table as this page.</p>
      <h2>More designs &amp; guides</h2>
      <ul>
${others}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

function returnsBody() {
  const others = otherLinks("/returns/")
    .map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`)
    .join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/">Design your own pet ID tag</a></p>
      <h1>${esc(INFO_PAGES.returns.h1)}</h1>
      <p>Every LumenForge tag is personalised and made to order to your specification — your pet's name is drawn into the artwork and engraved for you alone. Because each tag is made to your specification, it cannot be returned or exchanged if you simply change your mind.</p>
      <h2>If something is wrong</h2>
      <p>If your tag arrives faulty, or different from what you ordered, contact us within 14 days of delivery at <a href="mailto:ilafactorylatvia@gmail.com">ilafactorylatvia@gmail.com</a> and we will remake it or refund you. A photo of the problem helps us put it right quickly.</p>
      <p>Nothing in this policy affects your statutory consumer rights.</p>
      <h2>More designs &amp; guides</h2>
      <ul>
${others}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

function shippingBodyDe() {
  const named = [
    ["Lettland", "LV"],
    ["Deutschland", "DE"],
    ["Frankreich", "FR"],
    ["Italien", "IT"],
    ["Spanien", "ES"],
    ["Polen", "PL"],
    ["Vereinigtes Königreich", "GB"],
    ["Norwegen", "NO"],
    ["Vereinigte Staaten", "US"],
  ];
  const row = (label, rateEur, transit) =>
    `        <tr><td>${esc(label)}</td><td>€${rateEur.toFixed(2)}</td><td>${transit.min}–${transit.max} Werktage</td></tr>`;
  const rows = [
    ...named.map(([label, code]) =>
      row(label, DELIVERY_RATES_EUR[zoneForCountry(code)], transitForCountry(code)),
    ),
    row("Andere EU-Länder", DELIVERY_RATES_EUR.eu, TRANSIT_DAYS_BY_ZONE.eu),
    row(
      "Rest der Welt",
      DELIVERY_RATES_EUR.rest_of_world,
      TRANSIT_DAYS_BY_ZONE.rest_of_world,
    ),
  ].join("\n");
  const others = germanOthers("/de/shipping/")
    .map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`)
    .join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/de/">Gestalte deine eigene Tiermarke</a></p>
      <h1>${esc(INFO_PAGES_DE.shipping.h1)}</h1>
      <p>Jede Marke wird auf Bestellung gefertigt: Die Produktion dauert ${PRODUCTION_DAYS.min}–${PRODUCTION_DAYS.max} Werktage in unserer lettischen Werkstatt. Die fertige Marke wird dann an Latvijas Pasts übergeben und mit Sendungsverfolgung verschickt. Die Laufzeiten unten zählen in Werktagen ab dieser Übergabe bis zur Zustellung an deine Adresse — dein voraussichtliches Lieferfenster ist also Produktion plus Laufzeit, und die Kasse zeigt es dir als Daten für das Land deiner Wahl.</p>
      <table>
        <tr><th>Ziel</th><th>Lieferpreis</th><th>Laufzeit (Latvijas Pasts)</th></tr>
${rows}
      </table>
      <p>Etwaige Zollgebühren außerhalb der EU trägt der Käufer. Ist deine Marke innerhalb des oben genannten Zeitfensters nicht angekommen, schreib uns, und wir forschen bei der Post nach.</p>
      <p>Für Shopping-Plattformen: Der Katalog dieses Shops wird auch als <a href="/product-feed.xml">Google Merchant Center Produktfeed</a> veröffentlicht, erstellt aus denselben Preisen und derselben Liefertabelle wie diese Seite.</p>
      <h2>Weitere Designs &amp; Ratgeber</h2>
      <ul>
${others}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

function returnsBodyDe() {
  const others = germanOthers("/de/returns/")
    .map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`)
    .join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/de/">Gestalte deine eigene Tiermarke</a></p>
      <h1>${esc(INFO_PAGES_DE.returns.h1)}</h1>
      <p>Jede LumenForge-Marke ist personalisiert und wird nach deinen Vorgaben auf Bestellung gefertigt — der Name deines Tieres wird in das Motiv eingearbeitet und nur für dich graviert. Weil jede Marke nach deinen Vorgaben entsteht, kann sie nicht zurückgegeben oder umgetauscht werden, wenn du es dir einfach anders überlegst.</p>
      <h2>Wenn etwas nicht stimmt</h2>
      <p>Kommt deine Marke fehlerhaft an oder anders, als du sie bestellt hast, melde dich innerhalb von 14 Tagen nach der Zustellung bei uns unter <a href="mailto:ilafactorylatvia@gmail.com">ilafactorylatvia@gmail.com</a>, und wir fertigen sie neu oder erstatten dir den Kaufpreis. Ein Foto des Problems hilft uns, es schnell zu korrigieren.</p>
      <p>Diese Regelung berührt deine gesetzlichen Verbraucherrechte nicht.</p>
      <h2>Weitere Designs &amp; Ratgeber</h2>
      <ul>
${others}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

// The business identity block shared by the contact, terms and
// privacy pages. The phone line renders only once BUSINESS.phone is
// filled in (see the TODO there) — no placeholder number is shown.
function businessBlock(locale = "en") {
  const de = locale === "de";
  const phone = BUSINESS.phone
    ? `<br />${de ? "Telefon" : "Phone"}: <a href="tel:${esc(BUSINESS.phone.replace(/[^+\d]/g, ""))}">${esc(BUSINESS.phone)}</a>`
    : "";
  return `<p><strong>${esc(BUSINESS.name)}</strong><br />
      ${de ? "Registrierungsnummer" : "Registration no."}: ${esc(BUSINESS.regNo)}<br />
      ${de ? "USt-IdNr." : "VAT no."}: ${esc(BUSINESS.vatNo)}<br />
      ${esc(BUSINESS.address)}<br />
      ${de ? "E-Mail" : "Email"}: <a href="mailto:${esc(BUSINESS.email)}">${esc(BUSINESS.email)}</a>${phone}</p>`;
}

function infoOthers(currentPath, locale = "en") {
  const links = locale === "de" ? germanOthers(currentPath) : otherLinks(currentPath);
  return links
    .map(([href, text]) => `        <li><a href="${href}">${esc(text)}</a></li>`)
    .join("\n");
}

function contactBody() {
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/">Design your own pet ID tag</a></p>
      <h1>${esc(INFO_PAGES.contact.h1)}</h1>
      <p>Questions about an order, a design or a delivery? Write to us by email and we will reply as soon as we can. If your message is about an existing order, please include your order number so we can find it quickly.</p>
      <h2>Business details</h2>
      ${businessBlock()}
      <h2>If something is wrong with your tag</h2>
      <p>If your tag arrives faulty, or different from what you ordered, contact us within 14 days of delivery at <a href="mailto:${esc(BUSINESS.email)}">${esc(BUSINESS.email)}</a> and we will remake it or refund you. A photo of the problem helps us put it right quickly. See also our <a href="/returns/">returns &amp; refunds</a> page.</p>
      <h2>More designs &amp; guides</h2>
      <ul>
${infoOthers("/contact/")}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

function contactBodyDe() {
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/de/">Gestalte deine eigene Tiermarke</a></p>
      <h1>${esc(INFO_PAGES_DE.contact.h1)}</h1>
      <p>Fragen zu einer Bestellung, einem Design oder einer Lieferung? Schreib uns eine E-Mail, und wir antworten so schnell wie möglich. Geht es um eine bestehende Bestellung, gib bitte deine Bestellnummer an, damit wir sie schnell finden.</p>
      <h2>Unternehmensdaten</h2>
      ${businessBlock("de")}
      <h2>Wenn mit deiner Marke etwas nicht stimmt</h2>
      <p>Kommt deine Marke fehlerhaft an oder anders, als du sie bestellt hast, melde dich innerhalb von 14 Tagen nach der Zustellung bei uns unter <a href="mailto:${esc(BUSINESS.email)}">${esc(BUSINESS.email)}</a>, und wir fertigen sie neu oder erstatten dir den Kaufpreis. Ein Foto des Problems hilft uns, es schnell zu korrigieren. Siehe auch unsere Seite zu <a href="/de/returns/">Rückgabe &amp; Erstattung</a>.</p>
      <h2>Weitere Designs &amp; Ratgeber</h2>
      <ul>
${infoOthers("/de/contact/", "de")}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

function termsBody() {
  const priceRows = SIZES.map(
    ([mm, eur]) => `        <tr><td>${mm} mm</td><td>€${eur.toFixed(2)}</td></tr>`,
  ).join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/">Design your own pet ID tag</a></p>
      <h1>${esc(INFO_PAGES.terms.h1)}</h1>
      <h2>1. The seller</h2>
      <p>This shop, LumenForge (lumen-forge.store), is operated by:</p>
      ${businessBlock()}
      <h2>2. Products and prices</h2>
      <p>We sell personalised pet ID tags, deep-engraved to order in our Latvian workshop. Each tag is made to your specification — the name and text you choose are engraved for you alone. Tag prices by size:</p>
      <table>
        <tr><th>Size</th><th>Price</th></tr>
${priceRows}
      </table>
      <p>Prices are in euros and include VAT where applicable. Delivery is charged separately: Latvia €${DELIVERY_RATES_EUR.latvia.toFixed(2)}, EU €${DELIVERY_RATES_EUR.eu.toFixed(2)}, UK &amp; Norway €${DELIVERY_RATES_EUR.uk_norway.toFixed(2)}, USA and rest of world €${DELIVERY_RATES_EUR.rest_of_world.toFixed(2)}. The total price, including delivery, is shown before you pay. Customs charges outside the EU, if any, are the buyer's.</p>
      <h2>3. Ordering and payment</h2>
      <p>You design your tag in the shop, check the preview, and place your order at checkout. Payment is by card through Stripe's secure checkout; we never see or store your card details. Once payment is completed, you receive an order confirmation by email. Please check the personalisation text in your confirmation — the tag is engraved exactly as you entered it.</p>
      <h2>4. Production and delivery</h2>
      <p>Every tag is made to order: production takes ${PRODUCTION_DAYS.min}–${PRODUCTION_DAYS.max} business days. The finished tag is then posted with Latvijas Pasts with tracking. Transit times depend on the destination; see our <a href="/shipping/">shipping &amp; delivery</a> page for prices and times by country.</p>
      <h2>5. Personalised goods and the right of withdrawal</h2>
      <p>Because each tag is personalised and made to your specification, the statutory right of withdrawal does not apply to our tags (Article 16(c) of Directive 2011/83/EU: goods made to the consumer's specifications or clearly personalised). A tag therefore cannot be returned or exchanged if you simply change your mind.</p>
      <h2>6. Faulty or wrong items</h2>
      <p>If your tag arrives faulty, or different from what you ordered, contact us within 14 days of delivery at <a href="mailto:${esc(BUSINESS.email)}">${esc(BUSINESS.email)}</a> and we will remake it or refund you. A photo of the problem helps us put it right quickly. Nothing in these terms affects your statutory consumer rights.</p>
      <h2>7. Liability</h2>
      <p>Nothing in these terms limits our liability where the law does not allow it to be limited. We are not liable for delays caused by the postal service or customs after the tag has been handed over for delivery, but if your tag has not arrived within the expected window, write to us and we will trace it with the post.</p>
      <h2>8. Governing law</h2>
      <p>These terms are governed by the laws of Latvia. If you are a consumer, this does not deprive you of the protection of the mandatory consumer law of your country of residence.</p>
      <h2>9. Contact</h2>
      <p>Questions about these terms or your order: <a href="mailto:${esc(BUSINESS.email)}">${esc(BUSINESS.email)}</a>. See also our <a href="/contact/">contact page</a> and <a href="/privacy/">privacy policy</a>.</p>
      <h2>More designs &amp; guides</h2>
      <ul>
${infoOthers("/terms/")}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

function termsBodyDe() {
  const priceRows = SIZES.map(
    ([mm, eur]) => `        <tr><td>${mm} mm</td><td>€${eur.toFixed(2)}</td></tr>`,
  ).join("\n");
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/de/">Gestalte deine eigene Tiermarke</a></p>
      <h1>${esc(INFO_PAGES_DE.terms.h1)}</h1>
      <h2>1. Verkäufer</h2>
      <p>Dieser Shop, LumenForge (lumen-forge.store), wird betrieben von:</p>
      ${businessBlock("de")}
      <h2>2. Produkte und Preise</h2>
      <p>Wir verkaufen personalisierte Tiermarken, die auf Bestellung in unserer lettischen Werkstatt tief graviert werden. Jede Marke entsteht nach deinen Vorgaben — der Name und der Text deiner Wahl werden nur für dich graviert. Preise nach Größe:</p>
      <table>
        <tr><th>Größe</th><th>Preis</th></tr>
${priceRows}
      </table>
      <p>Die Preise sind in Euro angegeben und enthalten die Mehrwertsteuer, soweit anwendbar. Der Versand wird gesondert berechnet: Lettland €${DELIVERY_RATES_EUR.latvia.toFixed(2)}, EU €${DELIVERY_RATES_EUR.eu.toFixed(2)}, Vereinigtes Königreich &amp; Norwegen €${DELIVERY_RATES_EUR.uk_norway.toFixed(2)}, USA und Rest der Welt €${DELIVERY_RATES_EUR.rest_of_world.toFixed(2)}. Der Gesamtpreis einschließlich Versand wird dir vor der Zahlung angezeigt. Etwaige Zollgebühren außerhalb der EU trägt der Käufer.</p>
      <h2>3. Bestellung und Zahlung</h2>
      <p>Du gestaltest deine Marke im Shop, prüfst die Vorschau und gibst deine Bestellung an der Kasse auf. Die Zahlung erfolgt per Karte über die sichere Kasse von Stripe; deine Kartendaten sehen und speichern wir nie. Nach abgeschlossener Zahlung erhältst du eine Bestellbestätigung per E-Mail. Bitte prüfe den Personalisierungstext in deiner Bestätigung — die Marke wird genau so graviert, wie du ihn eingegeben hast.</p>
      <h2>4. Produktion und Lieferung</h2>
      <p>Jede Marke wird auf Bestellung gefertigt: Die Produktion dauert ${PRODUCTION_DAYS.min}–${PRODUCTION_DAYS.max} Werktage. Die fertige Marke wird dann mit Latvijas Pasts und Sendungsverfolgung verschickt. Die Laufzeiten hängen vom Ziel ab; Preise und Zeiten nach Land findest du auf unserer Seite zu <a href="/de/shipping/">Versand &amp; Lieferung</a>.</p>
      <h2>5. Personalisierte Waren und Widerrufsrecht</h2>
      <p>Weil jede Marke personalisiert ist und nach deinen Vorgaben gefertigt wird, gilt für unsere Marken kein gesetzliches Widerrufsrecht (Artikel 16 Buchstabe c der Richtlinie 2011/83/EU: Waren, die nach Kundenspezifikation angefertigt werden oder eindeutig personalisiert sind). Eine Marke kann daher nicht zurückgegeben oder umgetauscht werden, wenn du es dir einfach anders überlegst.</p>
      <h2>6. Fehlerhafte oder falsche Artikel</h2>
      <p>Kommt deine Marke fehlerhaft an oder anders, als du sie bestellt hast, melde dich innerhalb von 14 Tagen nach der Zustellung bei uns unter <a href="mailto:${esc(BUSINESS.email)}">${esc(BUSINESS.email)}</a>, und wir fertigen sie neu oder erstatten dir den Kaufpreis. Ein Foto des Problems hilft uns, es schnell zu korrigieren. Diese Bedingungen berühren deine gesetzlichen Verbraucherrechte nicht.</p>
      <h2>7. Haftung</h2>
      <p>Nichts in diesen Bedingungen beschränkt unsere Haftung, soweit das Gesetz eine Beschränkung nicht zulässt. Für Verzögerungen durch den Postdienst oder den Zoll nach der Übergabe der Marke zum Versand haften wir nicht; ist deine Marke aber innerhalb des erwarteten Zeitfensters nicht angekommen, schreib uns, und wir forschen bei der Post nach.</p>
      <h2>8. Anwendbares Recht</h2>
      <p>Für diese Bedingungen gilt das Recht Lettlands. Bist du Verbraucher, entzieht dir das nicht den Schutz des zwingenden Verbraucherrechts deines Wohnsitzlandes.</p>
      <h2>9. Kontakt</h2>
      <p>Fragen zu diesen Bedingungen oder deiner Bestellung: <a href="mailto:${esc(BUSINESS.email)}">${esc(BUSINESS.email)}</a>. Siehe auch unsere <a href="/de/contact/">Kontaktseite</a> und unsere <a href="/de/privacy/">Datenschutzerklärung</a>.</p>
      <h2>Weitere Designs &amp; Ratgeber</h2>
      <ul>
${infoOthers("/de/terms/", "de")}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

function privacyBody() {
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/">Design your own pet ID tag</a></p>
      <h1>${esc(INFO_PAGES.privacy.h1)}</h1>
      <h2>Who we are</h2>
      <p>LumenForge (lumen-forge.store) is operated by the business below, which is the controller of the personal data described in this policy:</p>
      ${businessBlock()}
      <h2>What data we collect</h2>
      <p>When you order, we collect the details needed to make and deliver your tag: your name, delivery address, email address, phone number if you give one, and the personalisation text you choose for the engraving. If you write to us by email or through the shop's support chat, we keep that correspondence so we can answer you. The shop also stores a random session identifier in your browser (see Cookies below) so the design generator can keep your session.</p>
      <h2>Why we use it</h2>
      <p>We use your data to make your tag, take payment, deliver your order, send your order confirmation, and contact you about your order if needed. We do not sell your personal data, and we do not use it for marketing emails you have not asked for.</p>
      <h2>Payment</h2>
      <p>Card payment is processed by Stripe through its secure checkout. Your card details go to Stripe, not to us: we never see or store them.</p>
      <h2>Cookies and similar technologies</h2>
      <p>The shop sets one functional cookie (mirrored in local and session storage) holding a random session identifier, so the design generator can recognise your session while you create your tag; your language choice is kept in session storage. We also use the Meta (Facebook) pixel to measure our advertising — it records page views and shop events such as starting checkout and completing a purchase, and Meta may set its own cookies for that purpose. We do not use Google Analytics.</p>
      <h2>Who we share data with</h2>
      <p>Only the services needed to run the shop: Stripe (payment), Latvijas Pasts (delivery of your parcel), and Meta (advertising measurement via the pixel described above). Each of them processes data under its own privacy policy.</p>
      <h2>How long we keep it</h2>
      <p>Order records are kept for as long as Latvian accounting and tax law requires. Other data, such as correspondence, is kept only as long as needed to handle your order or enquiry.</p>
      <h2>Your rights</h2>
      <p>You have the right to access your personal data, have it corrected or deleted, restrict or object to its processing, and receive it in a portable format. To exercise any of these rights, write to <a href="mailto:${esc(BUSINESS.email)}">${esc(BUSINESS.email)}</a>. You also have the right to complain to the Latvian Data State Inspectorate (Datu valsts inspekcija).</p>
      <h2>Contact</h2>
      <p>Questions about this policy or your data: <a href="mailto:${esc(BUSINESS.email)}">${esc(BUSINESS.email)}</a>. See also our <a href="/contact/">contact page</a> and <a href="/terms/">terms &amp; conditions</a>.</p>
      <h2>More designs &amp; guides</h2>
      <ul>
${infoOthers("/privacy/")}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

function privacyBodyDe() {
  return `<div id="seo-content" ${CONTENT_STYLE}>
      <p><strong>LumenForge</strong> · <a href="/de/">Gestalte deine eigene Tiermarke</a></p>
      <h1>${esc(INFO_PAGES_DE.privacy.h1)}</h1>
      <h2>Wer wir sind</h2>
      <p>LumenForge (lumen-forge.store) wird von dem unten genannten Unternehmen betrieben, das für die in dieser Erklärung beschriebenen personenbezogenen Daten verantwortlich ist:</p>
      ${businessBlock("de")}
      <h2>Welche Daten wir erheben</h2>
      <p>Bei einer Bestellung erheben wir die Angaben, die wir zum Fertigen und Liefern deiner Marke brauchen: deinen Namen, deine Lieferadresse, deine E-Mail-Adresse, deine Telefonnummer, falls du eine angibst, und den Personalisierungstext, den du für die Gravur wählst. Schreibst du uns per E-Mail oder über den Support-Chat des Shops, bewahren wir diese Korrespondenz auf, um dir antworten zu können. Außerdem speichert der Shop eine zufällige Sitzungskennung in deinem Browser (siehe Cookies unten), damit der Design-Generator deine Sitzung wiedererkennt.</p>
      <h2>Wofür wir sie verwenden</h2>
      <p>Wir verwenden deine Daten, um deine Marke zu fertigen, die Zahlung abzuwickeln, deine Bestellung zu liefern, dir die Bestellbestätigung zu senden und dich bei Bedarf zu deiner Bestellung zu kontaktieren. Wir verkaufen deine personenbezogenen Daten nicht und nutzen sie nicht für Marketing-E-Mails, um die du nicht gebeten hast.</p>
      <h2>Zahlung</h2>
      <p>Die Kartenzahlung wickelt Stripe über seine sichere Kasse ab. Deine Kartendaten gehen an Stripe, nicht an uns: Wir sehen und speichern sie nie.</p>
      <h2>Cookies und ähnliche Technologien</h2>
      <p>Der Shop setzt ein funktionales Cookie (gespiegelt im Local und Session Storage) mit einer zufälligen Sitzungskennung, damit der Design-Generator deine Sitzung erkennt, während du deine Marke gestaltest; deine Sprachwahl wird im Session Storage gespeichert. Außerdem nutzen wir das Meta-(Facebook-)Pixel, um unsere Werbung zu messen — es zeichnet Seitenaufrufe und Shop-Ereignisse wie den Beginn des Bezahlvorgangs und einen abgeschlossenen Kauf auf, und Meta kann dafür eigene Cookies setzen. Google Analytics verwenden wir nicht.</p>
      <h2>An wen wir Daten weitergeben</h2>
      <p>Nur an die Dienste, die für den Betrieb des Shops nötig sind: Stripe (Zahlung), Latvijas Pasts (Zustellung deines Pakets) und Meta (Werbemessung über das oben beschriebene Pixel). Jeder dieser Dienste verarbeitet Daten nach seiner eigenen Datenschutzerklärung.</p>
      <h2>Wie lange wir sie aufbewahren</h2>
      <p>Bestellunterlagen bewahren wir so lange auf, wie es das lettische Buchhaltungs- und Steuerrecht verlangt. Andere Daten, etwa Korrespondenz, bewahren wir nur so lange auf, wie es zur Bearbeitung deiner Bestellung oder Anfrage nötig ist.</p>
      <h2>Deine Rechte</h2>
      <p>Du hast das Recht auf Auskunft über deine personenbezogenen Daten, auf Berichtigung oder Löschung, auf Einschränkung der Verarbeitung oder Widerspruch dagegen sowie auf Datenübertragbarkeit. Um eines dieser Rechte auszuüben, schreib an <a href="mailto:${esc(BUSINESS.email)}">${esc(BUSINESS.email)}</a>. Außerdem hast du das Recht, dich bei der lettischen Datenschutzbehörde (Datu valsts inspekcija) zu beschweren.</p>
      <h2>Kontakt</h2>
      <p>Fragen zu dieser Erklärung oder deinen Daten: <a href="mailto:${esc(BUSINESS.email)}">${esc(BUSINESS.email)}</a>. Siehe auch unsere <a href="/de/contact/">Kontaktseite</a> und unsere <a href="/de/terms/">AGB</a>.</p>
      <h2>Weitere Designs &amp; Ratgeber</h2>
      <ul>
${infoOthers("/de/privacy/", "de")}
      </ul>
      <p>${esc(COMPANY_LINE)}</p>
    </div>`;
}

const INFO_BODIES = {
  shipping: shippingBody,
  returns: returnsBody,
  contact: contactBody,
  terms: termsBody,
  privacy: privacyBody,
};

const INFO_BODIES_DE = {
  shipping: shippingBodyDe,
  returns: returnsBodyDe,
  contact: contactBodyDe,
  terms: termsBodyDe,
  privacy: privacyBodyDe,
};

export function renderInfoPage(templateHtml, slug, locale = "en") {
  if (locale === "de") {
    const page = INFO_PAGES_DE[slug];
    if (!page || !INFO_BODIES_DE[slug]) return null;
    return contentShell(templateHtml, {
      title: page.title,
      description: page.description,
      canonical: `${BASE_URL}/de/${slug}/`,
      lang: "de",
      alternates: infoAlternates(slug),
      ldJson: infoJsonLd(slug, "de"),
      body: INFO_BODIES_DE[slug](),
    });
  }
  const page = INFO_PAGES[slug];
  if (!page || !INFO_BODIES[slug]) return null;
  return contentShell(templateHtml, {
    title: page.title,
    description: page.description,
    canonical: `${BASE_URL}/${slug}/`,
    alternates: infoAlternates(slug),
    ldJson: infoJsonLd(slug),
    body: INFO_BODIES[slug](),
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
    // The hero photograph is the homepage's LCP element, but it only
    // enters the DOM when the app bundle mounts — preload it so the
    // browser fetches it while the bundle is still loading (phase-14
    // performance work). The preload must name the AVIF variants:
    // <picture> prefers AVIF, and a WebP preload made supporting
    // browsers download both copies. Browsers without AVIF skip a
    // typed preload they cannot use and take the WebP source instead.
    `<link rel="preload" as="image" type="image/avif" imagesrcset="/img/hero-480.avif 480w, /img/hero-768.avif 768w, /img/hero-1200.avif 1200w, /img/hero-1600.avif 1600w" imagesizes="(min-width: 900px) 47vw, 100vw" />`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    ...Object.values(PAGES).map(
      (p) =>
        `<link rel="alternate" hreflang="${p.lang}" href="${BASE_URL}${p.path}" />`,
    ),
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
