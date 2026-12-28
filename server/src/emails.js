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

// The abandoned-checkout reminder: an order exists and its Stripe
// Payment Link was created, but the payment never landed. One email
// only, sent by the sweep in mailer.js a few hours after checkout was
// started. The link in it is the order's own stored Payment Link —
// the same one the customer was given at checkout, still valid.
// Unlike the other server emails it is written in the language the
// customer shopped in: that choice is captured with the order
// (orders.lang, set by createOrder from the shop UI's active locale)
// and the texts below cover all eight shop languages. The design
// description stays as composed by designDescription() — it is order
// data, not UI text — only the labels and sentences around it are
// translated. Metal and shape names in the tag line use the shop's
// own dictionary terms (client/src/locales/*).
const REMINDER_METAL_NAMES = {
  lv: { steel: "Nerūsējošais tērauds", brass: "Misiņš", copper: "Varš" },
  ru: { steel: "Нержавеющая сталь", brass: "Латунь", copper: "Медь" },
  de: { steel: "Edelstahl", brass: "Messing", copper: "Kupfer" },
  fr: { steel: "Acier inoxydable", brass: "Laiton", copper: "Cuivre" },
  it: { steel: "Acciaio inox", brass: "Ottone", copper: "Rame" },
  es: { steel: "Acero inoxidable", brass: "Latón", copper: "Cobre" },
  pl: { steel: "Stal nierdzewna", brass: "Mosiądz", copper: "Miedź" },
};

const REMINDER_SHAPE_NAMES = {
  lv: { round: "Apaļš", octagon: "Astoņstūru", square: "Kvadrātveida" },
  ru: { round: "Круглый", octagon: "Восьмиугольный", square: "Квадратный" },
  de: { round: "Rund", octagon: "Achteckig", square: "Quadratisch" },
  fr: { round: "Ronde", octagon: "Octogonale", square: "Carrée" },
  it: { round: "Rotonda", octagon: "Ottagonale", square: "Quadrata" },
  es: { round: "Redonda", octagon: "Octogonal", square: "Cuadrada" },
  pl: { round: "Okrągły", octagon: "Ośmiokątny", square: "Kwadratowy" },
};

const PAYMENT_REMINDER_TEXTS = {
  en: {
    subject: (id) => `Your LumenForge order ${id} is waiting for payment`,
    dear: (name) => `Dear ${name},`,
    intro:
      "A few hours ago you ordered a personalised LumenForge tag, but the payment has not been completed — so we have not started making it yet.",
    labels: { orderId: "Order ID", front: "Front", petName: "Pet name", tag: "Tag", total: "Total" },
    deliveryIncluded: "delivery included",
    linkIntro: "You can complete the payment with the same secure Stripe link as before:",
    notCharged:
      "Nothing has been charged. If you no longer want the tag, simply ignore this email and the order will lapse on its own — we will not write again about it.",
    closing:
      "Once payment lands, your tag is made by hand in our Latvian workshop in 2–3 business days and posted with tracking.",
  },
  lv: {
    subject: (id) => `Jūsu LumenForge pasūtījums ${id} gaida apmaksu`,
    dear: (name) => `Labdien, ${name}!`,
    intro:
      "Pirms dažām stundām jūs pasūtījāt personalizētu LumenForge žetonu, taču maksājums nav pabeigts — tāpēc mēs vēl neesam sākuši to izgatavot.",
    labels: { orderId: "Pasūtījuma nr.", front: "Priekšpuse", petName: "Mājdzīvnieka vārds", tag: "Žetons", total: "Kopā" },
    deliveryIncluded: "piegāde iekļauta",
    linkIntro: "Maksājumu varat pabeigt ar to pašu drošo Stripe saiti, ko iepriekš:",
    notCharged:
      "Nekas nav iekasēts. Ja žetonu vairs nevēlaties, vienkārši ignorējiet šo e-pastu — pasūtījums zaudēs spēku pats no sevis, un mēs par to vairs nerakstīsim.",
    closing:
      "Tiklīdz maksājums būs saņemts, jūsu žetons tiks izgatavots ar rokām mūsu darbnīcā Latvijā 2–3 darba dienu laikā un nosūtīts ar izsekošanu.",
  },
  ru: {
    subject: (id) => `Ваш заказ LumenForge ${id} ожидает оплаты`,
    dear: (name) => `Здравствуйте, ${name}!`,
    intro:
      "Несколько часов назад вы заказали персонализированный жетон LumenForge, но оплата не была завершена — поэтому мы ещё не начали его изготовление.",
    labels: { orderId: "Номер заказа", front: "Лицевая сторона", petName: "Имя питомца", tag: "Жетон", total: "Итого" },
    deliveryIncluded: "доставка включена",
    linkIntro: "Вы можете завершить оплату по той же безопасной ссылке Stripe, что и раньше:",
    notCharged:
      "Ничего не было списано. Если жетон вам больше не нужен, просто проигнорируйте это письмо — заказ аннулируется сам по себе, и мы больше о нём не напишем.",
    closing:
      "Как только оплата поступит, ваш жетон будет изготовлен вручную в нашей мастерской в Латвии за 2–3 рабочих дня и отправлен с отслеживанием.",
  },
  de: {
    subject: (id) => `Deine LumenForge Bestellung ${id} wartet auf die Zahlung`,
    dear: (name) => `Hallo ${name},`,
    intro:
      "Vor ein paar Stunden hast du eine personalisierte LumenForge Tiermarke bestellt, aber die Zahlung wurde nicht abgeschlossen — deshalb haben wir noch nicht mit der Herstellung begonnen.",
    labels: { orderId: "Bestellnummer", front: "Vorderseite", petName: "Haustiername", tag: "Tiermarke", total: "Gesamt" },
    deliveryIncluded: "Versand inklusive",
    linkIntro: "Du kannst die Zahlung über denselben sicheren Stripe-Link wie zuvor abschließen:",
    notCharged:
      "Es wurde nichts abgebucht. Wenn du die Marke nicht mehr möchtest, ignoriere diese E-Mail einfach — die Bestellung verfällt von selbst, und wir schreiben dir dazu nicht noch einmal.",
    closing:
      "Sobald die Zahlung bei uns eingegangen ist, wird deine Marke in unserer Werkstatt in Lettland in 2–3 Werktagen von Hand gefertigt und mit Sendungsverfolgung verschickt.",
  },
  fr: {
    subject: (id) => `Votre commande LumenForge ${id} est en attente de paiement`,
    dear: (name) => `Bonjour ${name},`,
    intro:
      "Il y a quelques heures, vous avez commandé une médaille LumenForge personnalisée, mais le paiement n'a pas été finalisé — nous n'avons donc pas encore commencé à la fabriquer.",
    labels: { orderId: "N° de commande", front: "Recto", petName: "Nom de l'animal", tag: "Médaille", total: "Total" },
    deliveryIncluded: "livraison incluse",
    linkIntro: "Vous pouvez terminer le paiement avec le même lien Stripe sécurisé que précédemment :",
    notCharged:
      "Rien n'a été débité. Si vous ne souhaitez plus la médaille, ignorez simplement cet e-mail : la commande expirera d'elle-même et nous ne vous écrirons plus à ce sujet.",
    closing:
      "Dès que le paiement sera reçu, votre médaille sera fabriquée à la main dans notre atelier en Lettonie sous 2 à 3 jours ouvrés, puis envoyée avec suivi.",
  },
  it: {
    subject: (id) => `Il tuo ordine LumenForge ${id} è in attesa di pagamento`,
    dear: (name) => `Buongiorno ${name},`,
    intro:
      "Qualche ora fa hai ordinato una medaglietta LumenForge personalizzata, ma il pagamento non è stato completato — quindi non abbiamo ancora iniziato a realizzarla.",
    labels: { orderId: "N. ordine", front: "Fronte", petName: "Nome dell'animale", tag: "Medaglietta", total: "Totale" },
    deliveryIncluded: "consegna inclusa",
    linkIntro: "Puoi completare il pagamento con lo stesso link Stripe sicuro di prima:",
    notCharged:
      "Non ti è stato addebitato nulla. Se non desideri più la medaglietta, ignora semplicemente questa e-mail: l'ordine scadrà da solo e non ti scriveremo più al riguardo.",
    closing:
      "Appena il pagamento sarà arrivato, la tua medaglietta verrà realizzata a mano nel nostro laboratorio in Lettonia in 2–3 giorni lavorativi e spedita con tracciamento.",
  },
  es: {
    subject: (id) => `Tu pedido de LumenForge ${id} está pendiente de pago`,
    dear: (name) => `Hola, ${name}:`,
    intro:
      "Hace unas horas pediste una placa LumenForge personalizada, pero el pago no se completó, así que aún no hemos empezado a fabricarla.",
    labels: { orderId: "N.º de pedido", front: "Anverso", petName: "Nombre de la mascota", tag: "Placa", total: "Total" },
    deliveryIncluded: "envío incluido",
    linkIntro: "Puedes completar el pago con el mismo enlace seguro de Stripe de antes:",
    notCharged:
      "No se ha realizado ningún cargo. Si ya no quieres la placa, simplemente ignora este correo: el pedido caducará por sí solo y no volveremos a escribirte sobre él.",
    closing:
      "En cuanto llegue el pago, tu placa se fabricará a mano en nuestro taller de Letonia en 2–3 días laborables y se enviará con seguimiento.",
  },
  pl: {
    subject: (id) => `Twoje zamówienie LumenForge ${id} oczekuje na płatność`,
    dear: (name) => `Witaj, ${name},`,
    intro:
      "Twoje zamówienie na spersonalizowany identyfikator LumenForge sprzed kilku godzin nie zostało jeszcze opłacone — dlatego nie rozpoczęliśmy jego produkcji.",
    labels: { orderId: "Nr zamówienia", front: "Przód", petName: "Imię zwierzaka", tag: "Identyfikator", total: "Razem" },
    deliveryIncluded: "dostawa wliczona",
    linkIntro: "Płatność możesz dokończyć, korzystając z tego samego bezpiecznego linku Stripe, co wcześniej:",
    notCharged:
      "Nic nie zostało pobrane. Jeśli nie chcesz już identyfikatora, po prostu zignoruj tę wiadomość — zamówienie wygaśnie samo, a my nie będziemy więcej w tej sprawie pisać.",
    closing:
      "Gdy tylko płatność do nas dotrze, Twój identyfikator zostanie wykonany ręcznie w naszej pracowni na Łotwie w ciągu 2–3 dni roboczych i wysłany z numerem śledzenia.",
  },
};

export function composePaymentReminderEmail(o) {
  const lang = PAYMENT_REMINDER_TEXTS[o.lang] ? o.lang : "en";
  const t = PAYMENT_REMINDER_TEXTS[lang];
  // The English original aligns its labels at column 11; a language
  // with longer labels widens the column to its own longest label.
  const width = Math.max(11, ...Object.values(t.labels).map((l) => l.length));
  const line = (label, value) => `${label.padEnd(width)}: ${value}`;
  const shapeName =
    lang === "en"
      ? shapeNameForDesign(o.design_id)
      : (REMINDER_SHAPE_NAMES[lang]?.[shapeOfDesignId(o.design_id)] ?? shapeNameForDesign(o.design_id));
  const metalName =
    lang === "en"
      ? (METAL_NAMES[o.metal] ?? o.metal)
      : (REMINDER_METAL_NAMES[lang]?.[o.metal] ?? METAL_NAMES[o.metal] ?? o.metal);
  const body = [
    t.dear(o.customer_name),
    "",
    t.intro,
    "",
    line(t.labels.orderId, o.id),
    line(t.labels.front, designDescription(o.design_id)),
    line(t.labels.petName, o.pet_name),
    line(t.labels.tag, `${shapeName}, ${o.size_mm} mm, ${metalName}, 2 mm`),
    line(t.labels.total, `${eurText(o.total_cents)} EUR (${t.deliveryIncluded})`),
    "",
    t.linkIntro,
    o.checkout_url,
    "",
    t.notCharged,
    "",
    t.closing,
    "",
    "— LumenForge",
  ].join("\n");
  return {
    to: o.customer_email,
    subject: t.subject(o.id),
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
