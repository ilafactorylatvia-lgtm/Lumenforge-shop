// English — the source dictionary. Every other locale must provide
// exactly the same keys (enforced by the Dict type below and by the
// key-parity check). Templates use {param} placeholders, filled by
// the translate() helper in ../i18n. Design and lettering-style names
// (The Raven, Norse Viking, …) are proper names and live in App.tsx —
// they are never translated.
export const en = {
  // Language switcher
  langSwitcherLabel: "Language",
  pageTitle: "LumenForge — Personalised deep-engraved pet ID tags",

  // Top strip + hero
  protoBar: "Real designs, your name drawn into the artwork — made to order in Latvia.",
  heroTitle: "Design Your Own Deep-Engraved Pet ID Tag",
  heroSlogan: "A name, cut deep into metal.",
  heroLead:
    "Pet ID tags deep-engraved with a fibre laser in our Latvian workshop — not printed, not surface-marked. Your pet's name is woven into the artwork on the front, your phone number on the back. It will still be readable in ten years.",
  heroCta: "Create your tag",
  heroLine: "From €27 • Free text engraving on the back • Made in Latvia • Ready in 2–3 business days",
  trustSoldLabel: "tags sold on Etsy",
  trustReviewsLabel: "from 1,560 reviews",
  trustDaysValue: "2–3 days",
  trustMadeLabel: "made to order",
  altHero:
    "Round stainless steel dog tag deep-engraved with the name Leo in Norse knotwork lettering, on dark slate",

  // Facts strip
  factsLabel: "What you get",
  fact1Title: "2 mm solid metal",
  fact1Sub: "Stainless steel, brass or copper — no plating to wear off",
  fact2Title: "Deep fibre-laser engraving",
  fact2Sub: "Cut into the metal, readable after years on a collar",
  fact3Title: "Phone number included",
  fact3Sub: "Back text engraving at no extra cost",
  fact4Title: "Ring & gift tin",
  fact4Sub: "Split ring fitted, presented in a metal tin",

  // Configurator heading + stage
  configTitle: "Create your tag",
  configSub: "Pick a design, add your pet's name, and see it in the real artwork before you order.",
  ariaLivePreview: "Live preview",
  stageExample: "{style} · Example: {name}",
  stagePreviewInStyle: "Preview {name} in this style.",
  stageEnterName: "Enter your pet's name to preview this style.",
  stageModeLettering: "Lettering",
  stageCheck: "Check the name in the preview letter by letter — accents included — before ordering.",
  sideFront: "Front",
  sideBack: "Back",
  stageDesignScale: "design {scale}%",

  // Generation labels
  labelLetteringFallback: "Lettering",
  labelLetteringStyle: "Lettering — {style}",

  // Size & metal — step1* keys, displayed as step 04
  step1Title: "Size & metal",
  step1Hint: "Pick the size that suits your dog. Lettering designs can also be cut on octagonal and square tags — the shape is chosen in step 02.",
  groupSize: "Size",
  sizeHelpSummary: "Which size for my dog?",
  altSizes:
    "Five round tags from 20 to 40 millimetres next to a centimetre ruler, true to scale",
  sizeHelpText:
    "20–25 mm suits cats and small dogs, 30 mm is the classic medium-dog size, 35–40 mm gives large dogs — and long names — room to breathe.",
  groupMetal: "Metal",
  fieldDeliveryCountry: "Delivery country",
  shippingTo: "Shipping to {country}: {price}.",
  estDelivery: "Estimated delivery: {window}.",
  metal_steel_name: "Stainless steel",
  metal_steel_sub: "Never tarnishes",
  metal_brass_name: "Brass",
  metal_brass_sub: "Warm, ages gracefully",
  metal_copper_name: "Copper",
  metal_copper_sub: "Rich red-brown patina",

  // Shapes. The shape_* keys name the step-01 vocabulary of the old
  // multi-shape days; the lshape_* keys name the lettering shapes,
  // which have a picker in step 02 and appear in the order summary.
  shape_round: "Round",
  shape_oct: "Octagonal",
  shape_hammer_full: "Thor's hammer",
  lshape_round: "Round",
  lshape_octagonal: "Octagonal",
  lshape_hammer: "Hammer",
  lshape_square: "Square",

  // Step 02 — design choice
  step2Title: "Choose a design",
  ariaFrontMode: "How the front artwork is made",
  modeLibraryName: "Design library",
  modeLibrarySub: "A drawn motif, your name edited into it",
  modeLetteringName: "Lettering style",
  modeLetteringSub: "The name itself, drawn as the artwork",
  modeUploadName: "Your own design",
  modeUploadSub: "Upload artwork you already have",
  uploadHint: "Upload your own artwork — a logo, a drawing, a favourite photo. We prepare it for engraving: the dark areas are cut into the metal, the light areas stay raised. Simple, high-contrast artwork engraves best.",
  uploadChoose: "Choose a file",
  uploadNoFile: "No file chosen yet",
  uploadButton: "Upload my design",
  uploadFree: "Uploads are free — they use none of your 3 previews.",
  uploadNeedFile: "Choose an image file first.",
  uploadGenStatus: "Preparing your design for engraving…",
  step3TitleUpload: "Name & details",
  genUploadIntro: "Your uploaded artwork becomes the front of the tag, exactly as you provided it. Choose size, metal and the back, then order when you are ready.",
  labelOwnDesign: "Your own design",
  stageUploadHint: "Your uploaded design will appear here.",
  stageModeUpload: "Your own design",
  saveTitle: "Keep this design",
  saveText: "Email it to yourself so you never lose it — we send a link that reopens the shop with {name}'s design in place, ready to order any time.",
  saveEmailLabel: "Your email",
  saveConsent: "Also send me new designs and offers (optional).",
  saveButton: "Email me my design",
  saveSending: "Sending…",
  saveDone: "Saved — the link is on its way to your inbox.",
  saveViewAll: "All your saved designs",
  saveFailed: "The design could not be saved just now. Please try again.",
  noticeRestored: "Welcome back — {name}'s design is loaded and ready.",
  noticeRestoreFailed: "That saved-design link did not work — it may have been copied incompletely.",
  designsTitle: "Your saved designs",
  designsFor: "Designs saved for {email}.",
  designsIntro: "Pick one to reopen it in the shop, ready to order.",
  designsEmpty: "No designs saved with this address yet.",
  designsOpen: "Open in the shop",
  designsBadLink: "This link is not valid. Open the newest save email and use the link in it.",
  designsLoading: "Loading your designs…",
  // Lettering engraving technique (the style names stay English)
  techniqueLabel: "Engraving technique",
  technique_line: "Line",
  technique_line_sub: "Dark engraved lines on polished metal",
  technique_relief: "Relief",
  technique_relief_sub: "Raised polished name on a deep dark field",
  // Lettering tag shape (the three blanks the shop sells)
  groupShape: "Tag shape",
  shapeSub_round: "The classic",
  shapeSub_octagon: "Cut corners, bold edge",
  shapeSub_square: "Corners rounded by 1 mm",
  libraryHint:
    "Browse the workshop library — the names in the photos are examples; yours takes their place.",
  letteringHint:
    "Pick the lettering style, and your pet's name will be created in it. Every name is drawn uniquely — your tag is one of a kind, so the result won't be an exact copy of the sample card.",
  libraryLabelFront: "Front design library",
  libraryLabelBack: "Back design library",
  libraryAllDesigns: "Every design in the library",
  libraryCount: "{from}–{to} of {total}",
  libraryPrev: "Previous {n}",
  libraryNext: "Next {n}",
  libraryPage: "Page {page} of {pages}",
  altDesignPhoto: "{name} design engraved on a steel tag, example name {example}",
  ariaLetteringStyles: "Lettering styles",
  altStyleCard: "“{example}” drawn in {style} lettering style",
  scaleLabel: "Design scale",
  scaleReset: "Reset",
  scaleAria: "Design scale, percent",
  scaleMin: "70% · more metal around it",
  scaleMax: "180% · fills the tag",
  scaleNote:
    "Scales the artwork — name included — inside the tag. The same scale is used if you add a design on the back as well.",

  // Lettering style descriptions (style names themselves stay English)
  styleSub_graffiti: "Bold flowing street lettering with a swooping underline",
  styleSub_luxuryCalligraphy: "Refined connected strokes and elegant swashes",
  styleSub_gothicBlackletter: "Angular medieval lettering with pointed terminals",
  styleSub_wildWestWestern: "Vintage saloon lettering, slab serifs and scrollwork",
  styleSub_norseViking: "Angular Norse forms woven with Nordic bands",
  styleSub_vintageCartoon: "Playful rounded lettering with lively curves",
  styleSub_japaneseInk: "Brush-tapered strokes with a restrained wave motif",
  styleSub_artNouveau: "Whiplash curves, leaves and botanical tendrils",
  styleSub_cyberpunkTech: "Futuristic geometric cuts and technical linework",
  styleSub_luxuryMonogram: "Interlocking letterforms in an ornamental frame",
  styleSub_celticNordicOrnamental: "Lettering framed by Celtic and Nordic knotwork",
  styleSub_egyptian: "Monumental carved-stone lettering with Egyptian accents",
  styleSub_greekMythology: "Chiselled classical lettering with laurel and meander motifs",
  styleSub_romanLegion: "Imperial carved capitals with laurel accents",
  styleSub_medievalKnight: "Heraldic lettering with shield and banner forms",
  styleSub_pirate: "Bold seafaring lettering with rope and anchor accents",
  styleSub_steampunk: "Victorian mechanical lettering with gears and rivets",
  styleSub_spaceScifi: "Clean futuristic lettering with an orbit ring accent",
  styleSub_rockMetal: "Sharp angular lettering with bold heavy-metal energy",
  styleSub_artDeco: "Geometric 1920s lettering with elegant sunburst glamour",

  // Name & preview generation — step3* keys, displayed as step 01
  step3TitleLettering: "Your pet's name, drawn as lettering",
  step3TitleLibrary: "Your pet's name, edited into the design",
  step3Hint:
    "Enter your pet's name and preview your personalised design before ordering. Every design is checked by hand before engraving.",
  altStyleSample: "“LumenForge” drawn in {style} lettering style — sample",
  sampleCaption: "Sample — your name will be drawn in this style",
  fieldNameFront: "Name for the front",
  namePlaceholder: "e.g. Freya",
  genLetteringIntro:
    "Each preview draws the whole name from scratch, exactly as you type it — so check the spelling and capitalization first. Every result stays below for you to pick from.",
  genLibraryIntro:
    "Each preview edits your name into the real design. Every result stays below for you to pick from.",
  diacriticsNote:
    "This name carries Latvian diacritics, so it is generated at a higher quality — accents are the one thing an edit can still get wrong, so check every letter and accent in the preview before ordering.",
  cooldownText:
    "All 3 previews are used. The full batch of 3 returns when the countdown ends — meanwhile you can keep designing, compare your results below, and order with any of them.",
  ariaCooldown: "Next generations in {mm} minutes {ss} seconds",
  confirmLettering: "Preview “{name}” in {style} lettering? · Use 1 preview",
  confirmLibrary: "Preview “{name}” in {design}? · Use 1 preview",
  lastPreviewReset: "Last free preview. All 3 previews return in {mins} min.",
  lastPreviewPlain: "Last free preview. More previews will be available in 30 minutes.",
  useOnePreview: "Use 1 preview",
  editName: "Edit name",
  generatingEllipsis: "Generating…",
  previewMyDesign: "Preview my design",
  counterChecking: "Checking your previews…",
  counterResetOne:
    "1 free preview remaining · All 3 back in {mins} min. A failed preview never uses an attempt.",
  counterResetOther:
    "{count} free previews remaining · All 3 back in {mins} min. A failed preview never uses an attempt.",
  counterFullOne:
    "1 free preview remaining · All 3 return 30 minutes after your first preview. A failed preview never uses an attempt.",
  counterFullOther:
    "{count} free previews remaining · All 3 return 30 minutes after your first preview. A failed preview never uses an attempt.",
  genStatusLettering:
    "AI is drawing “{name}” in {style} lettering{time}. This takes a minute or two; the result will appear below when it is ready.",
  genStatusLibrary:
    "AI is editing “{name}” into {design}{time}. This takes a minute or two; the result will appear below when it is ready.",
  genTimeSuffix: " — {s}s",
  noticeDoneSpelling:
    "Done — “{name}” now stands in {label}. Check the spelling letter by letter before you order.",
  noticeDoneAccents:
    "Done — “{name}” now stands in {label}. Check the name letter by letter — every accent included — before you order.",
  noticeFailedAttempt:
    "The generation did not come through, and it did not use one of your attempts. Please try again.",
  noticeFailedShort:
    "The generation did not come through. A failed generation does not use one of your attempts — please try again.",
  groupYourGenerations: "Your generations",
  ariaUseGeneration: "Use generation {name} in {label}",
  checkHintBottom:
    "Please check every letter and accent before ordering — every design is also checked by hand before engraving.",
  altGenLettering: "{label} artwork generated with the name {name}",
  altGenDesign: "{design} design generated with the name {name}",
  altSampleLettering: "{style} lettering sample on a tag, example name {example}",
  altSampleDesign: "{design} sample design, example name {example}",
  altBackDesign: "{design} design on the back",
  blankBackNote: "blank back",

  // Name / order validation errors
  errNameEmpty: "Add a name first — it is the whole point of the tag.",
  errNameChars: "Letters only, please — spaces, hyphens and apostrophes are fine.",
  errNameChanged:
    "The name changed since the generation — generate again, or pick the matching result below.",
  errGenerateFirst:
    "Generate the design first, so you can see the name in the artwork before ordering.",
  errFullName: "Add your full name.",
  errEmail: "That email address doesn't look right — check it and try again.",
  errStreet: "Add your street address.",
  errCity: "Add your city.",
  errPostcode: "Add your postcode.",
  errPhone:
    "Add the phone number for the back of the tag — it is the tag's whole job, so an order cannot be placed without it.",
  errOrderFailed: "The order could not be placed. Please try again.",

  // The back — step4* keys, displayed as step 03
  step4Title: "The back",
  back_text_name: "Text & phone on the back",
  back_text_sub: "Included",
  back_design_name: "Design on both sides",
  back_design_sub: "Same tag, +50%",
  back_none_name: "Blank back",
  back_none_sub: "Front only",
  backDesignSubPrice: "Same tag · Back design +{price}",
  fieldFirstLine: "First line",
  backLine1Default: "Please call",
  phoneLabel: "Phone number",
  phoneNotAdded: "Not added yet — it is entered once, in the delivery form below.",
  edit: "Edit",
  backDesignHint:
    "Pick the design for the back by theme. It is engraved as the library artwork; a phone number can be added under it in the workshop if you ask.",

  // Summary
  finalTitle: "Your tag",
  sumDesign: "Design",
  sumDesignLettering: "Lettering — {style} · {technique} · {shape}",
  sumScale: "Design scale",
  sumName: "Name",
  sumNameLetteringSuffix: " (lettering)",
  sumNameDesignSuffix: " (design library)",
  sumNameEditedSuffix: " (name edited — generate again)",
  sumNameNotAdded: "— not added yet",
  sumShapeSize: "Shape & size",
  sumMetal: "Metal",
  sumMetalValue: "{metal}, 2 mm",
  sumBack: "Back",
  sumBackText: "Text & phone",
  sumBackDesign: "{design} (+50%)",
  sumBackBlank: "Blank",
  sumTag: "Tag",
  sumBackDesignRow: "Design on the back",
  sumDeliveryTo: "Delivery to {country}",
  sumEstDelivery: "Estimated delivery",
  sumTotal: "Total",

  // Order state panels
  orderWord: "Order",
  paidTitle: "Payment confirmed — thank you",
  paidBody:
    "is paid ({total}, delivery included) and the workshop has it now: {name}, {size} mm, {metal}. A confirmation email is on its way to you — your tag is made in 2–3 business days, then posted with tracking.",
  notCompletedTitle: "Payment not completed",
  notCompletedBody:
    "is saved with the workshop — tag {tag}, delivery {delivery}, total {total} — but Stripe has not confirmed a payment for it, so",
  notChargedBold: "nothing has been charged",
  notCompletedEnd: ". You can finish paying on Stripe's secure page:",
  completePayment: "Complete payment — {total}",
  confirmingTitle: "Confirming your payment…",
  confirmingBody:
    "— we are checking the payment with Stripe now. This page updates itself as soon as Stripe confirms; it can take a moment.",
  pendingErrorTitle: "Your order is saved — the payment link could not be prepared",
  pendingErrorBody:
    "is recorded with the workshop — tag {tag}, delivery {delivery}, total {total} — with the design exactly as you made it, and",
  pendingErrorFallback:
    "We could not prepare the secure payment link this time — please contact us and we will send you a payment link for this order.",
  pendingPrepTitle: "Preparing your secure payment…",
  pendingPrepBody:
    "is saved — tag {tag}, delivery {delivery}, total {total}. In a moment you will be taken to Stripe's secure payment page; nothing is charged until you pay there.",

  // Step 05 — checkout
  step5Title: "Delivery & payment",
  checkoutHintText:
    "Where the tag is going. The phone number below is the one engraved on the back of the tag — it is what brings your pet home.",
  checkoutHintPlain: "Where the tag is going.",
  fieldFullName: "Full name",
  fieldEmail: "Email",
  fieldPhoneBack: "Phone number for the back of the tag (required)",
  fieldCountry: "Country",
  fieldStreet: "Street address",
  fieldCity: "City",
  fieldPostcode: "Postcode",
  breakdownTag: "Tag — {size} mm, {metal}",
  breakdownBothSides: ", design on both sides",
  breakdownDelivery: "Delivery to {country}",
  breakdownTotal: "Total",
  nextStepBold: "One step before payment:",
  nextStepNoName:
    "add your pet's name and preview the design, so you can check the name in the artwork before paying.",
  nextStepChanged:
    "the name changed since the preview was made — preview it again, so what you pay for is exactly what you saw.",
  nextStepPreview: "preview “{name}”, so you can check the name in the artwork before paying.",
  nextStepBtnPreview: "Preview “{name}” before payment",
  nextStepBtnAdd: "Add the name & preview the design",
  payPlacing: "Placing your order…",
  payButton: "Pay {total}",
  fineprint:
    "Payment is taken securely by card when you pay. Made to order in 2–3 business days · split ring and presentation tin included.",

  // Story section
  storyTitle: "Made one at a time, in Latvia",
  storyP1:
    "Every tag starts as a blank disc of 2 mm metal. The name is set into the artwork, and the fibre laser engraves the design deep into the surface in fine cross-hatch passes. After engraving, the hand work begins — every tag is sanded and polished by hand until it gets its solid, finished look. Then it is fitted with a split ring and packed in a presentation tin.",
  storyP2:
    "How the name gets in: for a library design, only the name area of the original artwork is redrawn in the design's own lettering — every pixel outside it stays exactly as drawn — and the result is traced into the vector file the laser engraves from. In lettering mode the whole name is drawn from scratch in the chosen style, then cleaned and traced the same way. That file is attached to your order, so what you previewed is what gets engraved.",
  storyP3:
    "We have sold more than six thousand tags through our Etsy shop. This page is the same workshop, without the marketplace in between.",
  altCollar: "Engraved Leo knotwork tag hanging from a black dog's brown leather collar",

  // Reviews section (the quotes themselves are the buyers' own words
  // from Etsy and stay in English in every locale; only this framing
  // text is translated)
  reviewsTitle: "What buyers say",
  reviewsSubPrefix: "4.9 / 5 from 1,560 reviews on our",
  reviewsEtsyShop: "Etsy shop",
  reviewsSubSuffix: ".",
  reviewsStarsLabel: "5 out of 5 stars",
  reviewsMetaTao: "Tao · via Etsy, September 2026",
  reviewsMetaTiia: "Tiia · via Etsy, November 2026",
  reviewsMetaNina: "Nina · via Etsy, December 2026",

  // Footer
  // Design landing cards, footer page links, copy-link button
  designCardsTitle: "Designs in detail",
  designCardCta: "See the design page",
  footExploreLabel: "Explore",
  linkGuideSize: "Tag size guide",
  linkGuideMetals: "Metals compared",
  linkShipping: "Shipping & delivery",
  linkReturns: "Returns & refunds",
  linkContact: "Contact",
  linkTerms: "Terms & conditions",
  linkPrivacy: "Privacy policy",
  copyLink: "Copy design link",
  copyLinkDone: "Link copied",
  designCardsAll: "View all 12 designs",
  linkAllDesigns: "All designs",
  footerTagline: "Deep-engraved pet tags · Handmade in Latvia · Also on",
  footerAnd: "and",
  footContactLabel: "Contact",
  footContactText: "Questions about an order? Write to",
  footMadeLabel: "Made to order",
  footMadeText:
    "Every tag is personalised and made to order in 2–3 business days. Because each tag is made to your specification, it cannot be returned or exchanged unless it arrives faulty or different from what you ordered. If something is wrong, contact us within 14 days of delivery and we will remake or refund it.",
  footDeliveryLabel: "Delivery",
  footDeliveryText:
    "Latvia €5.90 · EU €9.70 · UK & Norway €9.90 · USA €20.00 · rest of world €20.00. Delivery times depend on the destination and postal service; customs charges outside the EU, if any, are the buyer's.",
  footPrivacyLabel: "Privacy",
  footPrivacyText:
    "We use your name, address, email and phone number only to make and deliver your order and to contact you about it. Payment is processed by Stripe; we never see your card details. We do not sell your data.",
  footCompany:
    "LumenForge is operated by SIA ILA Factory, reg. no. 50203161981, Nākotnes iela 1, Ķekava, LV-2123, Latvia.",
  // Support chat widget
  chatTitle: "LumenForge assistant",
  chatOpenLabel: "Chat with us",
  chatGreeting:
    "Hello! I can help with sizes, prices, metals, delivery and how ordering works. What would you like to know?",
  chatPlaceholder: "Type your message…",
  chatSend: "Send",
  chatError:
    "Something went wrong — please try again, or email us at ilafactorylatvia@gmail.com.",

};

export type Dict = { [K in keyof typeof en]: string };
export type DictKey = keyof typeof en;
