import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";

// Standalone replacements for two Space-platform helpers: the safe-area
// scrim only matters inside the Muse app shell, and the field-props
// helper only contributed form attributes — every input here is fully
// controlled, so both reduce to nothing.
function SafeAreaTopScrim(_props: { backgroundColor?: string }) {
  return null;
}

import heroImg from "./assets/hero.jpg";
import sizesImg from "./assets/sizes.jpg";
import collarImg from "./assets/collar.jpg";
import { HAMMER_CONTOUR_D, HAMMER_CONTOUR_VIEWBOX, HAMMER_HOLE_D } from "./hammer-contour";
import dFrode from "./assets/d-frode.jpg";
import dRagnar from "./assets/d-ragnar.jpg";
import dSaga from "./assets/d-saga.jpg";
import dSkadi from "./assets/d-skadi.jpg";
import dIvar from "./assets/d-ivar.jpg";
import dMilo from "./assets/d-milo.jpg";
import dThor from "./assets/d-thor.jpg";
import dOdin from "./assets/d-odin.jpg";
import dBjorn from "./assets/d-bjorn.jpg";
import dFreya from "./assets/d-freya.jpg";
import dLuna from "./assets/d-luna.jpg";
import dSigrid from "./assets/d-sigrid.jpg";
import hFrode from "./assets/h-frode.jpg";
import hRagnar from "./assets/h-ragnar.jpg";
import hSaga from "./assets/h-saga.jpg";
import hSkadi from "./assets/h-skadi.jpg";
import hIvar from "./assets/h-ivar.jpg";
import hMilo from "./assets/h-milo.jpg";
import hThor from "./assets/h-thor.jpg";
import hOdin from "./assets/h-odin.jpg";
import hBjorn from "./assets/h-bjorn.jpg";
import hFreya from "./assets/h-freya.jpg";
import hLuna from "./assets/h-luna.jpg";
import hSigrid from "./assets/h-sigrid.jpg";
import sampleGraffiti from "./assets/style-samples/graffiti.png";
import sampleLuxuryCalligraphy from "./assets/style-samples/luxury-calligraphy.png";
import sampleGothicBlackletter from "./assets/style-samples/gothic-blackletter.png";
import sampleWildWestWestern from "./assets/style-samples/wild-west-western.png";
import sampleNorseViking from "./assets/style-samples/norse-viking.png";
import sampleVintageCartoon from "./assets/style-samples/vintage-cartoon.png";
import sampleJapaneseInk from "./assets/style-samples/japanese-ink.png";
import sampleArtNouveau from "./assets/style-samples/art-nouveau.png";
import sampleCyberpunkTech from "./assets/style-samples/cyberpunk-tech.png";
import sampleLuxuryMonogram from "./assets/style-samples/luxury-monogram.png";
import sampleCelticNordicOrnamental from "./assets/style-samples/celtic-nordic-ornamental.png";

const FIELDS = {
  generateDesign: { petName: {} },
  createOrder: {
    backLine1: {},
    backPhone: {},
    customer: { fullName: {}, email: {}, street: {}, city: {}, postcode: {} },
  },
} as const;

type GenState = ApiResponse<typeof api, "getGenerationState">;
type Generation = GenState["generations"][number];

// The library is browsed one theme at a time. As it grows, each theme also
// reveals its designs in batches, so the customer is never asked to compare
// the whole collection in a single view.
// The workshop's own sorting: the northern collection is one Norse theme —
// gods, beasts, tree and moon alike — with Animals and Sea beside it as
// they grow.
const DESIGN_THEMES = [
  { id: "norse", name: "Norse", sub: "Gods, runes, knotwork and northern skies" },
  { id: "animals", name: "Animals", sub: "Creatures of forest and sky" },
  { id: "sea", name: "Sea", sub: "Waves, compasses and voyages" },
] as const;
type DesignThemeId = (typeof DESIGN_THEMES)[number]["id"];
const DESIGNS_PER_VIEW = 12;

const DESIGNS = [
  { id: "frode", theme: "animals", name: "The Raven", sub: "Frode", svg: "frode-raven-traced.svg", art: dFrode, photo: hFrode },
  { id: "ragnar", theme: "norse", name: "Sword & Runestones", sub: "Ragnar", svg: "ragnar-design.svg", art: dRagnar, photo: hRagnar },
  { id: "saga", theme: "norse", name: "Tree of Life", sub: "Saga", svg: "saga-design.svg", art: dSaga, photo: hSaga },
  { id: "skadi", theme: "norse", name: "Snowflake", sub: "Skaði", svg: "skadi-design.svg", art: dSkadi, photo: hSkadi },
  { id: "ivar", theme: "norse", name: "The Longship", sub: "Ivar", svg: "ivar-design.svg", art: dIvar, photo: hIvar },
  { id: "milo", theme: "sea", name: "Waves & Compass", sub: "Milo", svg: "milo-design.svg", art: dMilo, photo: hMilo },
  { id: "thor", theme: "norse", name: "Mjölnir & Peaks", sub: "Thor", svg: "thor-traced.svg", art: dThor, photo: hThor },
  { id: "odin", theme: "norse", name: "Odin's Ravens", sub: "Odin", svg: "odin-traced.svg", art: dOdin, photo: hOdin },
  { id: "bjorn", theme: "norse", name: "The Bear", sub: "Björn", svg: "bjorn-traced.svg", art: dBjorn, photo: hBjorn },
  { id: "freya", theme: "norse", name: "The Falcon", sub: "Freya", svg: "freya-traced.svg", art: dFreya, photo: hFreya },
  { id: "luna", theme: "norse", name: "The Moon", sub: "Luna", svg: "luna-traced.svg", art: dLuna, photo: hLuna },
  { id: "sigrid", theme: "norse", name: "Knotwork Name", sub: "Sigrid", svg: "sigrid-traced.svg", art: dSigrid, photo: hSigrid },
] as const;
type DesignId = (typeof DESIGNS)[number]["id"];

// Lettering mode: the name itself is the artwork. Gemini draws the whole
// name in one of these styles (the workshop's own PATHFORM pipeline), the
// artwork is cleaned and traced into the production SVG.
// Names are the owner's exact style names.
const LETTERING_STYLES = [
  { id: "graffiti", name: "Graffiti", sub: "Bold flowing street lettering with a swooping underline", sample: sampleGraffiti, tagSample: sampleGraffiti, tagSampleName: "LumenForge" },
  { id: "luxury-calligraphy", name: "Luxury Calligraphy", sub: "Refined connected strokes and elegant swashes", sample: sampleLuxuryCalligraphy, tagSample: sampleLuxuryCalligraphy, tagSampleName: "LumenForge" },
  { id: "gothic-blackletter", name: "Gothic Blackletter", sub: "Angular medieval lettering with pointed terminals", sample: sampleGothicBlackletter, tagSample: sampleGothicBlackletter, tagSampleName: "LumenForge" },
  { id: "wild-west-western", name: "Wild West Western", sub: "Vintage saloon lettering, slab serifs and scrollwork", sample: sampleWildWestWestern, tagSample: sampleWildWestWestern, tagSampleName: "LumenForge" },
  // Norse Viking previously showed the finished LEO tag from the hero
  // photograph as its tag sample. The photograph carries its own ring
  // hole (a second dark hole beside the preview's) and stays
  // steel-coloured whatever metal the buyer picks, so the style's own
  // "LumenForge" knotwork card is used instead, on the chosen metal
  // base like every other style sample (UX audit v5). No transparent
  // LEO artwork asset exists in the project, so the caption names the
  // word the sample graphic actually shows: LumenForge.
  { id: "norse-viking", name: "Norse Viking", sub: "Angular Norse forms woven with Nordic bands", sample: sampleNorseViking, tagSample: sampleNorseViking, tagSampleName: "LumenForge" },
  { id: "vintage-cartoon", name: "Vintage Cartoon", sub: "Playful rounded lettering with lively curves", sample: sampleVintageCartoon, tagSample: sampleVintageCartoon, tagSampleName: "LumenForge" },
  { id: "japanese-ink", name: "Japanese Ink", sub: "Brush-tapered strokes with a restrained wave motif", sample: sampleJapaneseInk, tagSample: sampleJapaneseInk, tagSampleName: "LumenForge" },
  { id: "art-nouveau", name: "Art Nouveau", sub: "Whiplash curves, leaves and botanical tendrils", sample: sampleArtNouveau, tagSample: sampleArtNouveau, tagSampleName: "LumenForge" },
  { id: "cyberpunk-tech", name: "Cyberpunk Tech", sub: "Futuristic geometric cuts and technical linework", sample: sampleCyberpunkTech, tagSample: sampleCyberpunkTech, tagSampleName: "LumenForge" },
  { id: "luxury-monogram", name: "Luxury Monogram", sub: "Interlocking letterforms in an ornamental frame", sample: sampleLuxuryMonogram, tagSample: sampleLuxuryMonogram, tagSampleName: "LumenForge" },
  { id: "celtic-nordic-ornamental", name: "Celtic Nordic Ornamental", sub: "Lettering framed by Celtic and Nordic knotwork", sample: sampleCelticNordicOrnamental, tagSample: sampleCelticNordicOrnamental, tagSampleName: "LumenForge" },
] as const;
type LetteringStyleId = (typeof LETTERING_STYLES)[number]["id"];

const SHAPES = [
  { id: "round", name: "Round", sub: "The classic" },
  { id: "oct", name: "Octagonal", sub: "Cut corners, bold edge" },
  { id: "hammer", name: "Thor's hammer", sub: "25 / 30 mm only" },
] as const;
const PRICES: Record<number, number> = { 20: 27, 25: 30, 30: 33, 35: 41, 40: 43 }; // lowered by €15 (owner, 2026-12-19)
const METALS = [
  { id: "steel", name: "Stainless steel", sub: "Never tarnishes", sw: "linear-gradient(135deg,#e8eaec,#98a0a8)" },
  { id: "brass", name: "Brass", sub: "Warm, ages gracefully", sw: "linear-gradient(135deg,#f0d896,#a37f33)" },
  { id: "copper", name: "Copper", sub: "Rich red-brown patina", sw: "linear-gradient(135deg,#f2c3a5,#9c5a3c)" },
] as const;
const BACKS = [
  { id: "text", name: "Text & phone on the back", sub: "Included" },
  { id: "design", name: "Design on both sides", sub: "Same tag, +50%" },
  { id: "none", name: "Blank back", sub: "Front only" },
] as const;

// Delivery: mirrored from the server's pricing.ts for display only — the
// server recomputes every total at order time and its numbers win.
// Owner-approved rates (2026-12-19): Latvia €5.90, EU €9.70,
// UK & Norway €9.90, USA €20, rest of world €20.
const DELIVERY_RATES: Record<"latvia" | "eu" | "uk_norway" | "usa" | "rest_of_world", number> = {
  latvia: 5.9,
  eu: 9.7,
  uk_norway: 9.9,
  usa: 20.0,
  rest_of_world: 20.0,
};
const EU_CODES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE",
]);
type DeliveryZone = keyof typeof DELIVERY_RATES;
const zoneForCountry = (code: string): DeliveryZone => {
  const c = code.trim().toUpperCase();
  if (c === "LV") return "latvia";
  if (c === "US" || c === "USA") return "usa";
  if (c === "GB" || c === "NO") return "uk_norway";
  if (EU_CODES.has(c)) return "eu";
  return "rest_of_world";
};

const COUNTRIES = [
  { code: "LV", name: "Latvia" },
  { code: "LT", name: "Lithuania" },
  { code: "EE", name: "Estonia" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "SE", name: "Sweden" },
  { code: "FI", name: "Finland" },
  { code: "DK", name: "Denmark" },
  { code: "NO", name: "Norway" },
  { code: "PL", name: "Poland" },
  { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" },
  { code: "AT", name: "Austria" },
  { code: "CH", name: "Switzerland" },
  { code: "ES", name: "Spain" },
  { code: "IT", name: "Italy" },
  { code: "PT", name: "Portugal" },
  { code: "IE", name: "Ireland" },
  { code: "GB", name: "United Kingdom" },
  { code: "CZ", name: "Czechia" },
  { code: "SK", name: "Slovakia" },
  { code: "HU", name: "Hungary" },
  { code: "HR", name: "Croatia" },
  { code: "SI", name: "Slovenia" },
  { code: "RO", name: "Romania" },
  { code: "BG", name: "Bulgaria" },
  { code: "GR", name: "Greece" },
  { code: "CY", name: "Cyprus" },
  { code: "MT", name: "Malta" },
  { code: "LU", name: "Luxembourg" },
  { code: "US", name: "United States" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "NZ", name: "New Zealand" },
  { code: "JP", name: "Japan" },
  { code: "UA", name: "Ukraine" },
  { code: "IS", name: "Iceland" },
] as const;
const countryName = (code: string) => COUNTRIES.find((c) => c.code === code)?.name ?? code;

// The shop sells the round tag only for now (owner's decision), so the
// shape is pinned to "round" in App and the lettering calls below always
// send "round". The pipeline's other shape vocabularies stay dormant:
// the lettering pipeline and its generation ids name the eight-sided
// shape "octagonal" where the old step-01 picker called it "oct", and
// these helpers translate between the vocabularies so the dormant shape
// support can be switched back on later.
type LetteringShape = "round" | "octagonal" | "hammer";
const LETTERING_SHAPE_NAMES: Record<LetteringShape, string> = {
  round: "Round",
  octagonal: "Octagonal",
  hammer: "Hammer",
};
const letteringShapeOf = (shape: string): LetteringShape =>
  shape === "oct" ? "octagonal" : shape === "hammer" ? "hammer" : "round";

// The hammer tag preview is masked by the owner's exact blank contour
// (hammer-contour.ts, from HAMMER-Contour.svg) in that file's own tight
// viewBox — the same frame the lettering pipeline fits hammer artwork
// into: the silhouette path filled white, the ring hole punched back out
// with an even-odd subpath, everything else transparent.
const HAMMER_MASK_URL = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${HAMMER_CONTOUR_VIEWBOX}"><path fill="#ffffff" fill-rule="evenodd" d="${HAMMER_CONTOUR_D} ${HAMMER_HOLE_D}"/></svg>`,
)}")`;

const eur = (n: number) => "€" + (n % 1 ? n.toFixed(2) : n);
const eurExact = (n: number) => "€" + n.toFixed(2);
const designOf = (id: string) => DESIGNS.find((d) => d.id === id) ?? DESIGNS[0];
// One label for a generation wherever it is shown: a library design reads
// as its design name, a lettering generation as "Lettering — <Style>".
// Lettering generation ids may still carry a shape suffix
// (lettering:<style>:<shape>) from the multi-shape days; the shop is
// round-only now, so the label never names a shape.
const generationLabel = (designId: string): string => {
  if (designId.startsWith("lettering:")) {
    const [styleId] = designId.slice("lettering:".length).split(":");
    const style = LETTERING_STYLES.find((s) => s.id === styleId);
    if (!style) return "Lettering";
    return `Lettering — ${style.name}`;
  }
  return designOf(designId).name;
};
const labelOf = (list: readonly { id: string; name: string }[], id: string) =>
  list.find((i) => i.id === id)?.name ?? id;
const letteringStyleOf = (id: string) =>
  LETTERING_STYLES.find((s) => s.id === id) ?? LETTERING_STYLES[0];
const themeOf = (id: DesignThemeId) => DESIGN_THEMES.find((t) => t.id === id) ?? DESIGN_THEMES[0];

// The gallery shows the whole library in one grid — no theme tabs.
// With a small library, categories with one or two designs each make
// the shop look unfinished; themes can return as filters once there
// are enough designs to fill them (Igors, 2026-12-21).
function DesignLibrary({
  current,
  onPick,
  label,
}: {
  current: string;
  onPick: (id: DesignId) => void;
  label: string;
}) {
  const [page, setPage] = useState(0);
  // The sync below must only react to a selection changed elsewhere
  // (for example, from a saved AI generation) — not to the first render
  // and not to a pick made inside this library.
  const firstRun = useRef(true);
  const internalPick = useRef(false);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (internalPick.current) {
      internalPick.current = false;
      return;
    }
    const design = designOf(current);
    const index = DESIGNS.findIndex((d) => d.id === design.id);
    setPage(Math.floor(Math.max(0, index) / DESIGNS_PER_VIEW));
  }, [current]);

  function pick(id: DesignId) {
    internalPick.current = true;
    onPick(id);
  }

  const pageCount = Math.max(1, Math.ceil(DESIGNS.length / DESIGNS_PER_VIEW));
  const safePage = Math.min(page, pageCount - 1);
  const firstShown = safePage * DESIGNS_PER_VIEW;
  const visibleDesigns = DESIGNS.slice(firstShown, firstShown + DESIGNS_PER_VIEW);

  return (
    <div className="design-browser">
      <div className="theme-head">
        <div>
          <h4>{label}</h4>
          <p>Every design in the library</p>
        </div>
        <span className="theme-count">
          {`${firstShown + 1}–${firstShown + visibleDesigns.length} of ${DESIGNS.length}`}
        </span>
      </div>

      <div className="library" role="group" aria-label={label}>
        {visibleDesigns.map((d) => (
          <button key={d.id} type="button" aria-pressed={d.id === current} onClick={() => pick(d.id)}>
            <img
              src={d.photo}
              alt={`${d.name} design engraved on a steel tag, example name ${d.sub}`}
              loading="lazy"
            />
            <span>
              {d.name}
              <small>{d.sub}</small>
            </span>
          </button>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="library-pages">
          <button
            className="ghost"
            type="button"
            disabled={safePage === 0}
            onClick={() => setPage(safePage - 1)}
          >
            Previous {DESIGNS_PER_VIEW}
          </button>
          <span>
            Page {safePage + 1} of {pageCount}
          </span>
          <button
            className="ghost"
            type="button"
            disabled={safePage === pageCount - 1}
            onClick={() => setPage(safePage + 1)}
          >
            Next {DESIGNS_PER_VIEW}
          </button>
        </div>
      )}
    </div>
  );
}

function sessionId(): string {
  const key = "lumenforge-ai-session";
  const valid = (v: string | null | undefined): v is string =>
    typeof v === "string" && v.length >= 8;
  // The embedded artifact view does not always keep localStorage across
  // reloads, so the id is mirrored in three stores and read from the first
  // one that still has it: localStorage, then a cookie, then sessionStorage.
  try {
    const fromLocal = localStorage.getItem(key);
    if (valid(fromLocal)) return fromLocal;
  } catch {
    // fall through to the next store
  }
  try {
    const pair = document.cookie
      .split("; ")
      .find((c) => c.startsWith(`${key}=`));
    const fromCookie = pair ? decodeURIComponent(pair.slice(key.length + 1)) : null;
    if (valid(fromCookie)) return fromCookie;
  } catch {
    // fall through to the next store
  }
  try {
    const fromSession = sessionStorage.getItem(key);
    if (valid(fromSession)) return fromSession;
  } catch {
    // fall through and mint a fresh id
  }
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `s-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  try {
    localStorage.setItem(key, id);
  } catch {
    // one failed store must not stop the others
  }
  try {
    document.cookie = `${key}=${encodeURIComponent(id)}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
  } catch {
    // one failed store must not stop the others
  }
  try {
    sessionStorage.setItem(key, id);
  } catch {
    // one failed store must not stop the others
  }
  return id;
}

// The buyer's configurator choices — front design or lettering style,
// the typed name, and everything the price depends on (size, metal,
// back, delivery country) — are kept in sessionStorage so a page reload
// reopens the configurator exactly where the buyer left it. Without
// the front choice, a reload after the hero button fell back to the
// default design (The Raven), while the button itself opens Norse
// Viking lettering (UX audit v5); without the rest, the total silently
// changed after a reload (UX audit v6).
const FRONT_CHOICE_KEY = "lumenforge-front-choice";
type FrontChoice = {
  mode?: string;
  design?: string;
  styleId?: string;
  name?: string;
  size?: number;
  metal?: string;
  back?: string;
  backDesign?: string;
  country?: string;
};
function loadFrontChoice(): FrontChoice {
  try {
    const raw = sessionStorage.getItem(FRONT_CHOICE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as FrontChoice) : {};
  } catch {
    return {};
  }
}
function saveFrontChoice(choice: Required<FrontChoice>): void {
  try {
    sessionStorage.setItem(FRONT_CHOICE_KEY, JSON.stringify(choice));
  } catch {
    // storage blocked: the configurator simply starts from the defaults
  }
}

export function App() {
  const queryClient = useQueryClient();
  const [sid] = useState(sessionId);
  // Count this visit once per browser session (the funnel's first
  // step). Fire-and-forget: a failed count must never bother a visitor.
  useEffect(() => {
    try {
      if (sessionStorage.getItem("lumenforge-visit-counted")) return;
      sessionStorage.setItem("lumenforge-visit-counted", "1");
    } catch {
      // storage blocked: still count the visit below
    }
    void api.recordVisit().catch(() => {});
  }, []);
  // Round-only shop: there is no shape picker anywhere in the flow, and
  // this never changes. The dormant octagonal/hammer support stays in
  // the server pipeline and in tagView's mask branch for later.
  const shape: string = "round";
  const [savedFront] = useState(loadFrontChoice);
  const [size, setSize] = useState(() =>
    typeof savedFront.size === "number" && savedFront.size in PRICES ? savedFront.size : 30,
  );
  const [metal, setMetal] = useState<string>(() =>
    METALS.some((m) => m.id === savedFront.metal) ? (savedFront.metal as string) : "steel",
  );
  const [design, setDesign] = useState<DesignId>(() =>
    DESIGNS.some((d) => d.id === savedFront.design) ? (savedFront.design as DesignId) : "frode",
  );
  const [mode, setMode] = useState<"library" | "lettering">(() =>
    savedFront.mode === "lettering" ? "lettering" : "library",
  );
  const [styleId, setStyleId] = useState<LetteringStyleId>(() =>
    LETTERING_STYLES.some((s) => s.id === savedFront.styleId)
      ? (savedFront.styleId as LetteringStyleId)
      : "norse-viking",
  );
  const [scale, setScale] = useState(100);
  const [name, setName] = useState(() =>
    typeof savedFront.name === "string" ? savedFront.name : "",
  );
  const [back, setBack] = useState<string>(() =>
    BACKS.some((b) => b.id === savedFront.back) ? (savedFront.back as string) : "text",
  );
  const [line1, setLine1] = useState("Please call");
  const [backDesign, setBackDesign] = useState<string>(() =>
    DESIGNS.some((d) => d.id === savedFront.backDesign) ? (savedFront.backDesign as string) : "saga",
  );
  const [side, setSide] = useState<"front" | "back">("front");
  const [activeGenId, setActiveGenId] = useState<number | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState("");
  const [nameErr, setNameErr] = useState("");
  // Checkout: customer + delivery details, the placed order's server
  // answer, and the order id when returning from the payment page.
  const [custName, setCustName] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custStreet, setCustStreet] = useState("");
  const [custCity, setCustCity] = useState("");
  const [custPostcode, setCustPostcode] = useState("");
  const [custCountry, setCustCountry] = useState<string>(() =>
    COUNTRIES.some((c) => c.code === savedFront.country) ? (savedFront.country as string) : "LV",
  );
  // Keep the stored choice in step with the configurator, so a reload
  // restores everything the price depends on — mode, design/style, name,
  // size, metal, back and delivery country — exactly as left. Restoring
  // only the design silently changed the total after a reload (UX
  // audit v6: €52.70 became €38.90).
  useEffect(() => {
    saveFrontChoice({ mode, design, styleId, name, size, metal, back, backDesign, country: custCountry });
  }, [mode, design, styleId, name, size, metal, back, backDesign, custCountry]);
  // The one and only engraving-phone value. It is edited in exactly one
  // place — the checkout form's phone field — and every other place
  // (step 04, the back preview, the summary) only displays it.
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [checkoutErr, setCheckoutErr] = useState("");
  const [placed, setPlaced] = useState<{
    orderId: string;
    status: string;
    productPriceEur: number;
    deliveryPriceEur: number;
    totalEur: number;
  } | null>(null);
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnCheckout, setReturnCheckout] = useState<string | null>(null);
  const [returnGiveUp, setReturnGiveUp] = useState(false);
  const [placedGiveUp, setPlacedGiveUp] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [genStarted, setGenStarted] = useState<number | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const stateQuery = useQuery({
    queryKey: ["generation-state", sid],
    queryFn: () => api.getGenerationState({ sessionId: sid }),
  });
  const gs = stateQuery.data;
  // Server clock offset, so the countdown is the server's, not the phone's.
  const offset = useMemo(() => (gs ? gs.serverNow - Date.now() : 0), [gs]);
  // The batch reset timer: it starts with the batch's first preview
  // and, when it ends, all 3 previews are back. It never blocks the
  // attempts that are still left — only an empty pool waits for it.
  const resetAt = gs?.resetAt ?? null;
  const resetLeft = resetAt ? resetAt - (now + offset) : 0;
  const resetting = resetLeft > 0;
  const remaining = gs ? gs.remaining : 3;
  const exhausted = gs !== undefined && remaining <= 0;
  const resetMins = Math.max(1, Math.ceil(Math.max(0, resetLeft) / 60000));

  useEffect(() => {
    if (!resetting && genStarted === null) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [resetting, genStarted]);

  useEffect(() => {
    if (resetAt && resetLeft <= 0) {
      queryClient.invalidateQueries({ queryKey: ["generation-state", sid] });
    }
  }, [resetAt, resetLeft, queryClient, sid]);

  const generate = useMutation({
    mutationFn: () => api.generateDesign({ sessionId: sid, designId: design, petName: name.trim() }),
    onMutate: () => {
      setGenStarted(Date.now());
      setNotice("");
      setConfirming(false);
      setSide("front");
    },
    onSuccess: (r) => {
      queryClient.setQueryData(["generation-state", sid], r.state);
      if (r.ok && r.pending && r.jobId) {
        // The Ideogram edit runs in the background; the poll below picks up
        // the finished composite + SVG.
        setActiveJobId(r.jobId);
      } else if (r.ok && r.generation) {
        setActiveGenId(r.generation.id);
        setNotice(
          `Done — “${r.generation.petName}” now stands in ${generationLabel(r.generation.designId)}. Check the spelling letter by letter before you order.`,
        );
      } else {
        setNotice(r.error ?? "The generation did not come through, and it did not use one of your attempts. Please try again.");
      }
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "The generation did not come through. A failed generation does not use one of your attempts — please try again."),
    onSettled: (r) => {
      if (!r?.pending) setGenStarted(null);
      queryClient.invalidateQueries({ queryKey: ["generation-state", sid] });
    },
  });

  const generateLettering = useMutation({
    mutationFn: () =>
      api.generateLettering({
        sessionId: sid,
        styleId,
        // Round-only shop: always "round". The server still accepts the
        // other shapes; they are simply never sent from this UI.
        shape: "round",
        petName: name.trim(),
      }),
    onMutate: () => {
      setGenStarted(Date.now());
      setNotice("");
      setConfirming(false);
      setSide("front");
    },
    onSuccess: (r) => {
      queryClient.setQueryData(["generation-state", sid], r.state);
      if (r.ok && r.pending && r.jobId) {
        // The lettering job runs in the background; the poll below picks up
        // the finished artwork + SVG.
        setActiveJobId(r.jobId);
      } else if (r.ok && r.generation) {
        setActiveGenId(r.generation.id);
        setNotice(
          `Done — “${r.generation.petName}” now stands in ${generationLabel(r.generation.designId)}. Check the spelling letter by letter before you order.`,
        );
      } else {
        setNotice(r.error ?? "The generation did not come through, and it did not use one of your attempts. Please try again.");
      }
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : "The generation did not come through. A failed generation does not use one of your attempts — please try again."),
    onSettled: (r) => {
      if (!r?.pending) setGenStarted(null);
      queryClient.invalidateQueries({ queryKey: ["generation-state", sid] });
    },
  });

  const jobQuery = useQuery({
    queryKey: ["generation-job", sid, activeJobId],
    queryFn: () => api.getGenerationJob({ sessionId: sid, jobId: activeJobId ?? "" }),
    enabled: !!activeJobId,
    refetchInterval: (q) => (q.state.data && q.state.data.status !== "running" ? false : 4000),
  });

  useEffect(() => {
    const d = jobQuery.data;
    if (!d || !activeJobId || d.status === "running") return;
    queryClient.setQueryData(["generation-state", sid], d.state);
    if (d.status === "done" && d.generation) {
      setActiveGenId(d.generation.id);
      setNotice(
        `Done — “${d.generation.petName}” now stands in ${generationLabel(d.generation.designId)}. Check the name letter by letter — every accent included — before you order.`,
      );
    } else {
      setNotice(d.error ?? "The generation did not come through, and it did not use one of your attempts. Please try again.");
    }
    setActiveJobId(null);
    setGenStarted(null);
  }, [jobQuery.data, activeJobId, queryClient, sid]);

  const generating = generate.isPending || generateLettering.isPending || !!activeJobId;

  // Returning from the payment page: the order id arrives in the URL,
  // along with the checkout outcome Stripe redirected with.
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const oid = params.get("order") ?? params.get("order_id");
      if (oid && oid.length >= 8) setReturnOrderId(oid);
      setReturnCheckout(params.get("checkout"));
    } catch {
      // no query string to read — nothing to confirm
    }
  }, []);

  // Verification polling after a success return gives up after ~3
  // minutes; the order then offers its payment link again below.
  useEffect(() => {
    if (!returnOrderId) return;
    setReturnGiveUp(false);
    const t = setTimeout(() => setReturnGiveUp(true), 180000);
    return () => clearTimeout(t);
  }, [returnOrderId]);

  // Waiting for a fresh order's payment link gives up after ~2 minutes.
  useEffect(() => {
    if (!placed || placed.status !== "payment_setup_pending") return;
    setPlacedGiveUp(false);
    const t = setTimeout(() => setPlacedGiveUp(true), 120000);
    return () => clearTimeout(t);
  }, [placed]);

  type CreateOrderArgs = Parameters<typeof api.createOrder>[0];
  const createOrder = useMutation({
    mutationFn: async (args: CreateOrderArgs) => api.createOrder(args),
    onSuccess: (r) => {
      if (!r.ok) {
        setCheckoutErr(r.error ?? "The order could not be placed. Please try again.");
        return;
      }
      setCheckoutErr("");
      if (r.checkoutUrl) {
        // Off to Stripe's hosted payment page; we come back with ?order=…
        window.location.href = r.checkoutUrl;
        return;
      }
      if (r.orderId && r.breakdown) {
        setPlaced({
          orderId: r.orderId,
          status: r.status ?? "payment_setup_pending",
          productPriceEur: r.breakdown.productPriceEur,
          deliveryPriceEur: r.breakdown.deliveryPriceEur,
          totalEur: r.breakdown.totalEur,
        });
      }
    },
    onError: (e) =>
      setCheckoutErr(e instanceof Error ? e.message : "The order could not be placed. Please try again."),
  });

  // A fresh order's payment link is created by a background task: poll
  // the order until the link appears, then go to Stripe's hosted page.
  const placedOrderQuery = useQuery({
    queryKey: ["placed-order", sid, placed?.orderId],
    queryFn: () => api.getOrder({ sessionId: sid, orderId: placed?.orderId ?? "" }),
    enabled: !!placed && placed.status === "payment_setup_pending",
    refetchInterval: (q) => {
      const o = q.state.data?.order;
      if (o?.checkoutUrl || o?.checkoutError || placedGiveUp) return false;
      return 2500;
    },
  });
  const placedOrder = placedOrderQuery.data?.order ?? null;

  useEffect(() => {
    if (placedOrder?.checkoutUrl) {
      // Off to Stripe's hosted payment page; we come back with ?order=…
      window.location.href = placedOrder.checkoutUrl;
    }
  }, [placedOrder?.checkoutUrl]);

  // On return from payment: confirm with the server (which re-triggers
  // Stripe verification in the background) and keep confirming every
  // ~5 s while the order is awaiting_payment, until it reads paid or
  // the ~3-minute window runs out.
  const confirmQuery = useQuery({
    queryKey: ["confirm-order", sid, returnOrderId],
    queryFn: () => api.confirmOrderPayment({ sessionId: sid, orderId: returnOrderId ?? "" }),
    enabled: !!returnOrderId,
    refetchInterval: (q) =>
      q.state.data?.order?.status === "awaiting_payment" && !returnGiveUp ? 5000 : false,
  });
  const returnOrderQuery = useQuery({
    queryKey: ["order", sid, returnOrderId],
    queryFn: () => api.getOrder({ sessionId: sid, orderId: returnOrderId ?? "" }),
    enabled: !!returnOrderId && !!confirmQuery.data,
    refetchInterval: (q) => (q.state.data?.order?.status === "awaiting_payment" ? 5000 : false),
  });
  const returnOrder = returnOrderQuery.data?.order ?? confirmQuery.data?.order ?? null;
  // Verification is "in flight" only on a success return that is still
  // inside its polling window; a cancelled return, a plain revisit, or
  // a timed-out window offers the payment link again instead.
  const verificationInFlight = returnCheckout === "success" && !returnGiveUp;
  const showNotCompleted =
    returnOrder?.status === "awaiting_payment" && !!returnOrder.checkoutUrl && !verificationInFlight;

  const generations = gs?.generations ?? [];
  const activeGen: Generation | undefined = generations.find((g) => g.id === activeGenId);
  // The front shows the active generation only when it belongs to what is
  // currently chosen: the picked library design, or the picked lettering
  // style in lettering mode.
  const letteringShape = letteringShapeOf(shape);
  const frontGen =
    mode === "lettering"
      ? activeGen && activeGen.designId === `lettering:${styleId}:${letteringShape}`
        ? activeGen
        : undefined
      : activeGen && activeGen.designId === design
        ? activeGen
        : undefined;
  const nameMatches =
    !!frontGen && frontGen.petName.trim().toLowerCase() === name.trim().toLowerCase();

  // The round tag comes in every size; the old hammer 25/30 mm clamp is
  // dormant with the shape pinned to "round".
  const effectiveSize = size;
  const base = PRICES[effectiveSize] ?? 48;
  const total = back === "design" ? base * 1.5 : base;

  function pickDesign(id: DesignId) {
    setDesign(id);
    setSide("front");
    setConfirming(false);
    if (activeGen && activeGen.designId !== id) setActiveGenId(null);
  }

  function pickStyle(id: string) {
    const next = id as LetteringStyleId;
    setStyleId(next);
    setSide("front");
    setConfirming(false);
    if (activeGen && activeGen.designId !== `lettering:${next}:${letteringShape}`) setActiveGenId(null);
  }

  function pickMode(next: "library" | "lettering") {
    setMode(next);
    setSide("front");
    setConfirming(false);
  }

  function askGenerate() {
    if (!name.trim()) {
      setNameErr("Add a name first — it is the whole point of the tag.");
      nameRef.current?.focus();
      return;
    }
    if (!/^[\p{L}][\p{L} '-]*$/u.test(name.trim())) {
      setNameErr("Letters only, please — spaces, hyphens and apostrophes are fine.");
      nameRef.current?.focus();
      return;
    }
    setNameErr("");
    setNotice("");
    setConfirming(true);
  }

  // "Edit" links beside the displayed phone number (step 04, summary)
  // lead to the one editable field: the checkout form's phone input.
  function editPhone() {
    const el = phoneRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => el.focus({ preventScroll: true }), 400);
  }

  // The checkout's "preview before payment" step leads back up to the
  // name field and the preview button beside it.
  function goToPreview() {
    setSide("front");
    const el = nameRef.current;
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => el.focus({ preventScroll: true }), 400);
  }

  function tagView(which: "front" | "back") {
    const art = (src: string, alt: string) => (
      <div className="artwrap" style={{ transform: `scale(${scale / 100})` }}>
        <img className="art" src={src} alt={alt} />
      </div>
    );
    let inner;
    if (which === "front") {
      if (frontGen) {
        inner = art(
          frontGen.url,
          mode === "lettering"
            ? `${generationLabel(frontGen.designId)} artwork generated with the name ${frontGen.petName}`
            : `${designOf(design).name} design generated with the name ${frontGen.petName}`,
        );
      } else if (mode === "lettering") {
        // Before the customer's own generation exists, the tag carries
        // the selected style's ready-made sample artwork on the chosen
        // metal base — the same rendering the design library uses, so
        // the metal colour follows the buyer's pick and the preview's
        // own ring hole is the only one drawn. It is a static asset, so
        // looking at it never calls the generator or uses an attempt.
        const style = letteringStyleOf(styleId);
        inner = art(
          style.tagSample,
          `${style.name} lettering sample on a tag, example name ${style.tagSampleName}`,
        );
      } else {
        inner = art(designOf(design).art, `${designOf(design).name} sample design, example name ${designOf(design).sub}`);
      }
    } else if (back === "design") {
      inner = art(designOf(backDesign).art, `${designOf(backDesign).name} design on the back`);
    } else if (back === "text") {
      const ph = checkoutPhone.trim();
      inner = (
        <div className="backtext">
          {line1.trim() && <div className="l1">{line1.trim()}</div>}
          <div className="rune">ᚱ ᚨ ᚾ</div>
          <div className={`l2${ph.length > 14 ? " long" : ""}`}>{ph || "+371 20 000 000"}</div>
        </div>
      );
    } else {
      inner = <div className="blanknote">blank back</div>;
    }
    const mask =
      shape === "hammer"
        ? {
            WebkitMaskImage: HAMMER_MASK_URL,
            maskImage: HAMMER_MASK_URL,
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskPosition: "center",
            maskPosition: "center",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
          }
        : undefined;
    return (
      <div className={`tag ${shape} ${metal}`}>
        <div className="metal" style={mask}>
          {inner}
          <div className="hole" />
        </div>
      </div>
    );
  }

  function opts(
    items: { id: string; name: string; sub?: string; sw?: string; disabled?: boolean }[],
    current: string,
    onPick: (id: string) => void,
  ) {
    return (
      <div className="opts">
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            className="opt"
            aria-pressed={it.id === current}
            disabled={it.disabled}
            onClick={() => onPick(it.id)}
          >
            {it.sw && <span className="sw" style={{ background: it.sw }} />}
            {it.name}
            {it.sub && <small>{it.sub}</small>}
          </button>
        ))}
      </div>
    );
  }

  function placeOrder() {
    if (!frontGen || !nameMatches) {
      setNameErr(
        !name.trim()
          ? "Add a name first — it is the whole point of the tag."
          : frontGen
            ? "The name changed since the generation — generate again, or pick the matching result below."
            : "Generate the design first, so you can see the name in the artwork before ordering.",
      );
      nameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    // Client-side mirror of the server's rules; the server re-checks
    // everything and its error is shown verbatim if it disagrees.
    const phoneTrimmed = checkoutPhone.trim();
    if (!custName.trim()) return setCheckoutErr("Add your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(custEmail.trim()))
      return setCheckoutErr("That email address doesn't look right — check it and try again.");
    if (!custStreet.trim()) return setCheckoutErr("Add your street address.");
    if (!custCity.trim()) return setCheckoutErr("Add your city.");
    if (!custPostcode.trim()) return setCheckoutErr("Add your postcode.");
    // The phone is engraved only on the "text" back, so only that back
    // requires it. For the other backs no number is sent at all — and
    // the server ignores one if it ever arrives — so a number typed
    // earlier can never end up engraved on a design or blank back.
    if (
      back === "text" &&
      (phoneTrimmed.length < 5 ||
        !/^[+\d][\d\s\-()]*$/.test(phoneTrimmed) ||
        (phoneTrimmed.match(/\d/g) ?? []).length < 5)
    )
      return setCheckoutErr(
        "Add the phone number for the back of the tag — it is the tag's whole job, so an order cannot be placed without it.",
      );
    setCheckoutErr("");
    createOrder.mutate({
      sessionId: sid,
      generationId: frontGen.id,
      sizeMm: effectiveSize,
      metal: metal as "steel" | "brass" | "copper",
      designScale: scale,
      backOption: back as "text" | "design" | "none",
      backDesignId: back === "design" ? backDesign : null,
      backLine1: back === "text" ? line1.trim() || null : null,
      backPhone: back === "text" ? phoneTrimmed : "",
      returnUrlBase: window.location.origin + window.location.pathname,
      customer: {
        fullName: custName.trim(),
        email: custEmail.trim(),
        street: custStreet.trim(),
        city: custCity.trim(),
        postcode: custPostcode.trim(),
        country: custCountry,
      },
    });
  }

  const mm = Math.floor(Math.max(0, resetLeft) / 60000);
  const ss = Math.floor((Math.max(0, resetLeft) % 60000) / 1000);
  const backDesc =
    back === "text"
      ? "Text & phone" + (checkoutPhone.trim() ? ` — ${checkoutPhone.trim()}` : "")
      : back === "design"
        ? `${designOf(backDesign).name} (+50%)`
        : "Blank";
  // The summary shows the name plainly; whether a preview still has to
  // be made is said once, as a clear next step above the Pay button —
  // not as a confusing "(not generated yet)" beside it.
  const nameDesc = frontGen
    ? frontGen.petName +
      (nameMatches
        ? frontGen.designId.startsWith("lettering:")
          ? " (lettering)"
          : " (design library)"
        : " (name edited — generate again)")
    : name.trim()
      ? name.trim()
      : "— not added yet";
  // Payment opens only with a preview that matches the current name —
  // the server requires a finished generation for every order anyway.
  const previewReady = !!frontGen && nameMatches;
  // The checkout form (with the one editable phone field) is on the page
  // only while none of the order-state panels replaces it; the phone
  // "Edit" links show only then.
  const checkoutFormVisible = !(
    returnOrder?.status === "paid" ||
    showNotCompleted ||
    returnOrder?.status === "awaiting_payment" ||
    placed?.status === "payment_setup_pending"
  );
  // Display-only delivery mirror; the server recomputes at order time.
  const deliveryZone = zoneForCountry(custCountry);
  const delivery = DELIVERY_RATES[deliveryZone];
  const grandTotal = total + delivery;

  return (
    <div>
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <div className="proto">Real designs, your name drawn into the artwork — made to order in Latvia.</div>

      <header className="hero">
        <div className="hero-copy">
          <span className="brand">LumenForge</span>
          <h1>A name, cut deep into metal.</h1>
          <p className="lead">
            Pet ID tags deep-engraved with a fibre laser in our Latvian workshop — not printed, not
            surface-marked. Your pet&rsquo;s name is woven into the artwork on the front, your phone number
            on the back. It will still be readable in ten years.
          </p>
          <a
            className="cta"
            href="#create"
            onClick={() => {
              // The hero photo is the LEO tag: the name drawn in Norse
              // Viking lettering, woven with knotwork. Open the
              // configurator on exactly that, not the default design.
              pickMode("lettering");
              pickStyle("norse-viking");
            }}
          >
            Create your tag
          </a>
          <p className="heroline">
            From €27 • Free text engraving on the back • Made in Latvia • Ready in 2–3 business days
          </p>
          <div className="trust">
            <div><b>6,371</b><span>tags sold on Etsy</span></div>
            <div><b>4.9 / 5</b><span>from 1,560 reviews</span></div>
            <div><b>2–3 days</b><span>made to order</span></div>
          </div>
        </div>
        <img className="hero-img" src={heroImg} alt="Round stainless steel dog tag deep-engraved with the name Leo in Norse knotwork lettering, on dark slate" />
      </header>

      <section className="facts" aria-label="What you get">
        <div><b>2 mm solid metal</b><span>Stainless steel, brass or copper — no plating to wear off</span></div>
        <div><b>Deep fibre-laser engraving</b><span>Cut into the metal, readable after years on a collar</span></div>
        <div><b>Phone number included</b><span>Back text engraving at no extra cost</span></div>
        <div><b>Ring &amp; gift tin</b><span>Split ring fitted, presented in a metal tin</span></div>
      </section>

      <main className="config" id="create">
        <div className="wrap">
          <h2>Create your tag</h2>
          <p className="sub">
            Pick a design, add your pet&rsquo;s name, and see it in the real artwork before you order.
          </p>

          <div className="layout">
            <div className="stage" aria-label="Live preview">
              <div className={`stage-tag${generating ? " generating" : ""}`}>{tagView(side)}</div>
              {side === "front" && mode === "lettering" && !frontGen && (
                <>
                  <p className="stage-ai">
                    {letteringStyleOf(styleId).name} · Example: {letteringStyleOf(styleId).tagSampleName}
                  </p>
                  <p className="stage-sample-note">
                    {name.trim()
                      ? `Preview ${name.trim()} in this style.`
                      : "Enter your pet’s name to preview this style."}
                  </p>
                </>
              )}
              {side === "front" && frontGen && (
                <p className="stage-ai">
                  {mode === "lettering" ? "Lettering" : "Design library"} · {frontGen.petName}
                </p>
              )}
              {side === "front" && frontGen && (
                <p className="stage-check">
                  Check the name in the preview letter by letter — accents included — before ordering.
                </p>
              )}
              <div className="side-tabs">
                <button type="button" aria-pressed={side === "front"} onClick={() => setSide("front")}>Front</button>
                <button type="button" aria-pressed={side === "back"} onClick={() => setSide("back")}>Back</button>
              </div>
              <div className="stage-meta">
                <span className="what">
                  {labelOf(SHAPES, shape)} · {effectiveSize} mm · {labelOf(METALS, metal)}
                  {scale !== 100 ? ` · design ${scale}%` : ""}
                </span>
                <span className="price">{eur(total)}</span>
              </div>
            </div>

            <div>
              <section className="step">
                <h3><span className="n">01</span> Size &amp; metal</h3>
                <p className="hint">
                  Every tag is the classic round disc — pick the diameter that suits your dog.
                </p>
                <p className="group-label">Size</p>
                {opts(
                  [20, 25, 30, 35, 40].map((s) => ({
                    id: String(s),
                    name: `${s} mm`,
                    sub: eur(PRICES[s] ?? 0),
                  })),
                  String(effectiveSize),
                  (id) => setSize(Number(id)),
                )}
                <details className="sizehelp">
                  <summary>Which size for my dog?</summary>
                  <img src={sizesImg} alt="Five round tags from 20 to 40 millimetres next to a centimetre ruler, true to scale" />
                  <p>
                    20–25 mm suits cats and small dogs, 30 mm is the classic medium-dog size, 35–40 mm gives
                    large dogs — and long names — room to breathe.
                  </p>
                </details>
                <p className="group-label">Metal</p>
                {opts([...METALS], metal, setMetal)}
                <label className="field" style={{ maxWidth: 420 }}>
                  Delivery country
                  <select
                    value={custCountry}
                    onChange={(e) => setCustCountry(e.target.value)}
                    aria-label="Delivery country"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </select>
                </label>
                <p className="hint">
                  Shipping to {countryName(custCountry)}: {eurExact(delivery)}.
                </p>
              </section>

              <section className="step">
                <h3><span className="n">02</span> Choose a design</h3>
                <div className="opts" role="group" aria-label="How the front artwork is made">
                  <button
                    type="button"
                    className="opt"
                    aria-pressed={mode === "library"}
                    onClick={() => pickMode("library")}
                  >
                    Design library
                    <small>A drawn motif, your name edited into it</small>
                  </button>
                  <button
                    type="button"
                    className="opt"
                    aria-pressed={mode === "lettering"}
                    onClick={() => pickMode("lettering")}
                  >
                    Lettering style
                    <small>The name itself, drawn as the artwork</small>
                  </button>
                </div>
                {mode === "library" ? (
                  <>
                    <p className="hint">
                      Browse the workshop library — the names in the photos are examples; yours takes
                      their place.
                    </p>
                    <DesignLibrary current={design} onPick={pickDesign} label="Front design library" />
                  </>
                ) : (
                  <>
                    <p className="hint">
                      Pick the lettering style your pet&rsquo;s name will be drawn in. Each card shows
                      the name &ldquo;LumenForge&rdquo; drawn in that style.
                    </p>
                    <div className="style-cards" role="group" aria-label="Lettering styles">
                      {LETTERING_STYLES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          className="style-card"
                          aria-pressed={s.id === styleId}
                          onClick={() => pickStyle(s.id)}
                        >
                          <img
                            src={s.sample}
                            alt={`“LumenForge” drawn in ${s.name} lettering style`}
                            loading="lazy"
                          />
                          <span>
                            {s.name}
                            <small>{s.sub}</small>
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <div className="scalebox">
                  <div className="row">
                    <label htmlFor="designScale">Design scale</label>
                    <button className="reset" type="button" onClick={() => setScale(100)}>Reset</button>
                    <span className="val">{scale}%</span>
                  </div>
                  <input
                    id="designScale"
                    type="range"
                    min={70}
                    max={130}
                    step={5}
                    value={scale}
                    aria-label="Design scale, percent"
                    onChange={(e) => setScale(Number(e.target.value))}
                  />
                  <div className="ends"><span>70% · more metal around it</span><span>130% · fills the tag</span></div>
                  <p>Scales the artwork — name included — inside the tag. The same scale is used if you add a design on the back as well.</p>
                </div>
              </section>

              <section className="step">
                <h3>
                  <span className="n">03</span>{" "}
                  {mode === "lettering"
                    ? "Your pet's name, drawn as lettering"
                    : "Your pet's name, edited into the design"}
                </h3>
                <p className="hint">
                  Enter your pet&rsquo;s name and preview your personalised design before ordering.
                  Every design is checked by hand before engraving.
                </p>
                {mode === "lettering" && (
                  <figure className="style-sample">
                    <img
                      src={letteringStyleOf(styleId).sample}
                      alt={`“LumenForge” drawn in ${letteringStyleOf(styleId).name} lettering style — sample`}
                    />
                    <figcaption>Sample — your name will be drawn in this style</figcaption>
                  </figure>
                )}
                <label className="field">
                  Name for the front
                  <input
                    {...FIELDS.generateDesign.petName}
                    ref={nameRef}
                    type="text"
                    placeholder="e.g. Freya"
                    autoComplete="off"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSide("front");
                      setNameErr("");
                      setConfirming(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (!exhausted && !generating) askGenerate();
                      }
                    }}
                  />
                </label>
                {nameErr && <p className="err" role="alert">{nameErr}</p>}

                <div className="genbox">
                  {mode === "lettering" ? (
                    <p>
                      Each preview draws the whole name from scratch, exactly as you type it — so check
                      the spelling and capitalization first. Every result stays below for you to pick
                      from.
                    </p>
                  ) : (
                    <p>
                      Each preview edits your name into the real design. Every result stays below for
                      you to pick from.
                    </p>
                  )}
                  {mode === "library" && /[āčēģīķļņšūž]/i.test(name) && (
                    <p style={{ marginTop: 10 }}>
                      This name carries Latvian diacritics, so it is generated at a higher
                      quality — accents are the one thing an edit can still get wrong, so check every
                      letter and accent in the preview before ordering.
                    </p>
                  )}

                  {exhausted ? (
                    <div className="cooldown">
                      <div className="clock" aria-label={`Next generations in ${mm} minutes ${ss} seconds`}>
                        {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
                      </div>
                      <p>
                        All 3 previews are used. The full batch of 3 returns when the countdown ends —
                        meanwhile you can keep designing, compare your results below, and order with any
                        of them.
                      </p>
                    </div>
                  ) : confirming ? (
                    <div className="confirmbox">
                      {mode === "lettering" ? (
                        <p>
                          Preview <b>“{name.trim()}”</b> in <b>{labelOf(LETTERING_STYLES, styleId)}</b>{" "}
                          lettering? · Use 1 preview
                        </p>
                      ) : (
                        <p>
                          Preview <b>“{name.trim()}”</b> in <b>{designOf(design).name}</b>? · Use 1 preview
                        </p>
                      )}
                      {remaining === 1 && (
                        <p>
                          <b>
                            {resetting
                              ? `Last free preview. All 3 previews return in ${resetMins} min.`
                              : "Last free preview. More previews will be available in 30 minutes."}
                          </b>
                        </p>
                      )}
                      <div className="genrow">
                        <button
                          className="cta"
                          type="button"
                          disabled={generating}
                          onClick={() => (mode === "lettering" ? generateLettering : generate).mutate()}
                        >
                          Use 1 preview
                        </button>
                        <button className="ghost" type="button" onClick={() => setConfirming(false)}>
                          Edit name
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="genrow">
                        <button
                          className="cta"
                          type="button"
                          disabled={generating || stateQuery.isPending}
                          onClick={askGenerate}
                        >
                          {generating ? "Generating…" : "Preview my design"}
                        </button>
                      </div>
                      <p className="preview-counter" aria-live="polite">
                        {stateQuery.isPending
                          ? "Checking your previews…"
                          : resetting
                            ? `${remaining} free preview${remaining === 1 ? "" : "s"} remaining · All 3 back in ${resetMins} min. A failed preview never uses an attempt.`
                            : `${remaining} free preview${remaining === 1 ? "" : "s"} remaining · All 3 return 30 minutes after your first preview. A failed preview never uses an attempt.`}
                      </p>
                    </>
                  )}

                  {generating && (
                    <p className="genstatus" aria-live="polite">
                      {mode === "lettering" ? (
                        <>
                          AI is drawing “{name.trim()}” in {labelOf(LETTERING_STYLES, styleId)} lettering
                          {genStarted ? ` — ${Math.max(0, Math.floor((now - genStarted) / 1000))}s` : ""}. This
                          takes a minute or two; the result will appear below when it is ready.
                        </>
                      ) : (
                        <>
                          AI is editing “{name.trim()}” into {designOf(design).name}
                          {genStarted ? ` — ${Math.max(0, Math.floor((now - genStarted) / 1000))}s` : ""}. This
                          takes a minute or two; the result will appear below when it is ready.
                        </>
                      )}
                    </p>
                  )}
                  {!generating && notice && (
                    <p className={`genstatus${notice.startsWith("Done") ? " done" : ""}`} aria-live="polite">
                      {notice}
                    </p>
                  )}
                </div>

                {generations.length > 0 && (
                  <>
                    <p className="group-label">Your generations</p>
                    <div className="history">
                      {generations.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          aria-pressed={g.id === activeGenId}
                          aria-label={`Use generation ${g.petName} in ${generationLabel(g.designId)}`}
                          onClick={() => {
                            if (g.designId.startsWith("lettering:")) {
                              const [genStyleId] = g.designId
                                .slice("lettering:".length)
                                .split(":");
                              const style = LETTERING_STYLES.find((s) => s.id === genStyleId);
                              if (style) setStyleId(style.id);
                              // Generations may carry a shape suffix from
                              // the multi-shape days; the shop is round-only
                              // now, so picking one never changes the shape.
                              setMode("lettering");
                            } else {
                              setDesign(g.designId as DesignId);
                              setMode("library");
                            }
                            setName(g.petName);
                            setActiveGenId(g.id);
                            setSide("front");
                            setNameErr("");
                            setConfirming(false);
                          }}
                        >
                          <img src={g.url} alt="" loading="lazy" />
                          <span>
                            {g.petName}
                            <small>{generationLabel(g.designId)}</small>
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                <p className="hint" style={{ marginTop: 14 }}>
                  Please check every letter and accent before ordering — every design is also checked
                  by hand before engraving.
                </p>
              </section>

              <section className="step">
                <h3><span className="n">04</span> The back</h3>
                {opts(
                  BACKS.map((option) =>
                    option.id === "design"
                      ? { ...option, sub: `Same tag · Back design +${eurExact(base * 0.5)}` }
                      : option,
                  ),
                  back,
                  (id) => {
                    setBack(id);
                    setSide("back");
                  },
                )}
                {back === "text" && (
                  <>
                    <label className="field">
                      First line
                      <input {...FIELDS.createOrder.backLine1} type="text" value={line1} autoComplete="off"
                        onChange={(e) => { setLine1(e.target.value); setSide("back"); }} />
                    </label>
                    <div className="phone-display">
                      Phone number
                      <p className="phone-value">
                        {checkoutPhone.trim() ? (
                          <b>{checkoutPhone.trim()}</b>
                        ) : (
                          <span>Not added yet — it is entered once, in the delivery form below.</span>
                        )}
                        {checkoutFormVisible && (
                          <button type="button" className="edit-link" onClick={editPhone}>
                            Edit
                          </button>
                        )}
                      </p>
                    </div>
                  </>
                )}
                {back === "design" && (
                  <>
                    <p className="hint" style={{ marginTop: 14 }}>
                      Pick the design for the back by theme. It is engraved as the library artwork; a phone number
                      can be added under it in the workshop if you ask.
                    </p>
                    <DesignLibrary
                      current={backDesign}
                      onPick={(id) => { setBackDesign(id); setSide("back"); }}
                      label="Back design library"
                    />
                  </>
                )}
              </section>
            </div>
          </div>
        </div>

        <section className="final">
          <div className="wrap">
            <h2 style={{ textAlign: "center" }}>Your tag</h2>
            <div className="pair">
              <figure>{tagView("front")}<figcaption>Front</figcaption></figure>
              <figure>{tagView("back")}<figcaption>Back</figcaption></figure>
            </div>
            <div className="summary">
              <table>
                <tbody>
                  <tr>
                    <td>Design</td>
                    <td>
                      {mode === "lettering"
                        ? `Lettering — ${labelOf(LETTERING_STYLES, styleId)} · ${LETTERING_SHAPE_NAMES[letteringShape]}`
                        : designOf(design).name}
                    </td>
                  </tr>
                  <tr><td>Design scale</td><td>{scale}%</td></tr>
                  <tr><td>Name</td><td>{nameDesc}</td></tr>
                  <tr><td>Shape &amp; size</td><td>{labelOf(SHAPES, shape)}, {effectiveSize} mm</td></tr>
                  <tr><td>Metal</td><td>{labelOf(METALS, metal)}, 2 mm</td></tr>
                  <tr>
                    <td>Back</td>
                    <td>
                      {backDesc}
                      {back === "text" && checkoutFormVisible && (
                        <button type="button" className="edit-link" onClick={editPhone}>
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                  <tr><td>Tag</td><td className="r">{eur(base)}</td></tr>
                  {back === "design" && <tr><td>Design on the back</td><td className="r">{eur(base * 0.5)}</td></tr>}
                  <tr><td>Delivery to {countryName(custCountry)}</td><td className="r">{eur(delivery)}</td></tr>
                  <tr className="total"><td>Total</td><td className="r">{eur(grandTotal)}</td></tr>
                </tbody>
              </table>
            </div>

            {returnOrder?.status === "paid" ? (
              <div className="order-note" role="status">
                <h3>Payment confirmed — thank you</h3>
                <p>
                  Order <b>{returnOrder.id}</b> is paid ({eur(returnOrder.totalEur)}, delivery included) and
                  the workshop has it now: {returnOrder.petName}, {returnOrder.sizeMm} mm,{" "}
                  {labelOf(METALS, returnOrder.metal)}. A confirmation email is on its way to you — your tag
                  is made in 2–3 business days, then posted with tracking.
                </p>
              </div>
            ) : showNotCompleted ? (
              <div className="order-note" role="status">
                <h3>Payment not completed</h3>
                <p>
                  Order <b>{returnOrder.id}</b> is saved with the workshop — tag{" "}
                  {eur(returnOrder.productPriceEur)}, delivery {eur(returnOrder.deliveryPriceEur)}, total{" "}
                  {eur(returnOrder.totalEur)} — but Stripe has not confirmed a payment for it, so{" "}
                  <b>nothing has been charged</b>. You can finish paying on Stripe&rsquo;s secure page:
                </p>
                <p>
                  <a className="cta checkout" href={returnOrder.checkoutUrl ?? undefined}>
                    Complete payment — {eur(returnOrder.totalEur)}
                  </a>
                </p>
              </div>
            ) : returnOrder?.status === "awaiting_payment" ? (
              <div className="order-note" role="status">
                <h3>Confirming your payment…</h3>
                <p>
                  Order <b>{returnOrder.id}</b> — we are checking the payment with Stripe now. This page
                  updates itself as soon as Stripe confirms; it can take a moment.
                </p>
              </div>
            ) : placed?.status === "payment_setup_pending" ? (
              placedOrder?.checkoutError || placedGiveUp ? (
                <div className="order-note" role="status">
                  <h3>Your order is saved — the payment link could not be prepared</h3>
                  <p>
                    Your order <b>{placed.orderId}</b> is recorded with the workshop — tag{" "}
                    {eur(placed.productPriceEur)}, delivery {eur(placed.deliveryPriceEur)}, total{" "}
                    {eur(placed.totalEur)} — with the design exactly as
                    you made it, and <b>nothing has been charged</b>.{" "}
                    {placedOrder?.checkoutError ??
                      "We could not prepare the secure payment link this time — please contact us and we will send you a payment link for this order."}
                  </p>
                </div>
              ) : (
                <div className="order-note" role="status">
                  <h3>Preparing your secure payment…</h3>
                  <p>
                    Your order <b>{placed.orderId}</b> is saved — tag {eur(placed.productPriceEur)},
                    delivery {eur(placed.deliveryPriceEur)}, total {eur(placed.totalEur)}. In a moment
                    you will be taken to Stripe&rsquo;s secure payment page; nothing is charged until you
                    pay there.
                  </p>
                </div>
              )
            ) : (
              <div className="checkout-panel">
                <h3><span className="n">05</span> Delivery &amp; payment</h3>
                <p className="hint">
                  {back === "text"
                    ? "Where the tag is going. The phone number below is the one engraved on the back of the tag — it is what brings your pet home."
                    : "Where the tag is going."}
                </p>
                <div className="checkout-grid">
                  <label className="field">
                    Full name
                    <input
                      {...FIELDS.createOrder.customer.fullName}
                      type="text"
                      autoComplete="name"
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    Email
                    <input
                      {...FIELDS.createOrder.customer.email}
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={custEmail}
                      onChange={(e) => setCustEmail(e.target.value)}
                    />
                  </label>
                  {back === "text" && (
                    <label className="field">
                      Phone number for the back of the tag (required)
                      <input
                        {...FIELDS.createOrder.backPhone}
                        ref={phoneRef}
                        type="tel"
                        autoComplete="tel"
                        placeholder="+371 20 000 000"
                        value={checkoutPhone}
                        onChange={(e) => setCheckoutPhone(e.target.value)}
                      />
                    </label>
                  )}
                  <label className="field">
                    Country
                    <select
                      value={custCountry}
                      onChange={(e) => setCustCountry(e.target.value)}
                      aria-label="Delivery country"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>{c.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    Street address
                    <input
                      {...FIELDS.createOrder.customer.street}
                      type="text"
                      autoComplete="street-address"
                      value={custStreet}
                      onChange={(e) => setCustStreet(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    City
                    <input
                      {...FIELDS.createOrder.customer.city}
                      type="text"
                      autoComplete="address-level2"
                      value={custCity}
                      onChange={(e) => setCustCity(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    Postcode
                    <input
                      {...FIELDS.createOrder.customer.postcode}
                      type="text"
                      autoComplete="postal-code"
                      value={custPostcode}
                      onChange={(e) => setCustPostcode(e.target.value)}
                    />
                  </label>
                </div>
                <div className="checkout-breakdown" aria-live="polite">
                  <div><span>Tag — {effectiveSize} mm, {labelOf(METALS, metal)}{back === "design" ? ", design on both sides" : ""}</span><b>{eur(total)}</b></div>
                  <div><span>Delivery to {countryName(custCountry)}</span><b>{eur(delivery)}</b></div>
                  <div className="grand"><span>Total</span><b>{eur(grandTotal)}</b></div>
                </div>
                {!previewReady && (
                  <div className="next-step" role="note">
                    <p>
                      <b>One step before payment:</b>{" "}
                      {!name.trim()
                        ? "add your pet's name and preview the design, so you can check the name in the artwork before paying."
                        : frontGen
                          ? "the name changed since the preview was made — preview it again, so what you pay for is exactly what you saw."
                          : `preview “${name.trim()}”, so you can check the name in the artwork before paying.`}
                    </p>
                    <button type="button" className="ghost" onClick={goToPreview}>
                      {name.trim()
                        ? `Preview “${name.trim()}” before payment`
                        : "Add the name & preview the design"}
                    </button>
                  </div>
                )}
                {checkoutErr && <p className="err" role="alert">{checkoutErr}</p>}
                <button
                  className="cta checkout"
                  type="button"
                  disabled={createOrder.isPending || !previewReady}
                  onClick={placeOrder}
                >
                  {createOrder.isPending ? "Placing your order…" : `Pay ${eur(grandTotal)}`}
                </button>
                <p className="fineprint">
                  Payment is taken securely by card when you pay. Made to order in 2–3 business days ·
                  split ring and presentation tin included.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      <section className="story">
        <img src={collarImg} alt="Engraved Leo knotwork tag hanging from a black dog's brown leather collar" />
        <div className="txt">
          <h2>Made one at a time, in Latvia</h2>
          <p>
            Every tag starts as a blank disc of 2 mm metal. The name is set into the artwork, the fibre laser
            cuts the design deep into the surface in fine cross-hatch passes, and the tag is finished, fitted
            with a split ring and packed in a presentation tin.
          </p>
          <p>
            How the name gets in: for a library design, only the name area of the original artwork is
            redrawn in the design&rsquo;s own lettering — every pixel outside it stays exactly as drawn —
            and the result is traced into the vector file the laser engraves from. In lettering mode the
            whole name is drawn from scratch in the chosen style, then cleaned and traced the same way.
            That file is attached to your order, so what you previewed is what gets engraved.
          </p>
          <p>
            We have sold more than six thousand tags through our Etsy shop. This page is the same workshop,
            without the marketplace in between.
          </p>
        </div>
      </section>

      <footer>
        <span className="brand">LumenForge</span>
        Deep-engraved pet tags · Handmade in Latvia · Also on{" "}
        <a href="https://www.etsy.com/uk/shop/LumenForgeEU" target="_blank" rel="noopener">Etsy</a> and
        Instagram @lumen_forgeeu
        <div className="foot-info">
          <p>
            <b>Contact</b> — Questions about an order? Write to{" "}
            <a href="mailto:ilafactorylatvia@gmail.com">ilafactorylatvia@gmail.com</a>.
          </p>
          <p>
            <b>Made to order</b> — Every tag is personalised and made to order in 2–3 business
            days. Because each tag is made to your specification, it cannot be returned or
            exchanged unless it arrives faulty or different from what you ordered. If something
            is wrong, contact us within 14 days of delivery and we will remake or refund it.
          </p>
          <p>
            <b>Delivery</b> — Latvia €5.90 · EU €9.70 · UK &amp; Norway €9.90 · USA €20.00 ·
            rest of world €20.00. Delivery times depend on the destination and postal service;
            customs charges outside the EU, if any, are the buyer&rsquo;s.
          </p>
          <p>
            <b>Privacy</b> — We use your name, address, email and phone number only to make and
            deliver your order and to contact you about it. Payment is processed by Stripe; we
            never see your card details. We do not sell your data.
          </p>
          <p>
            LumenForge is operated by SIA ILA Factory, reg. no. 50203161981, Nākotnes iela 1,
            Ķekava, LV-2123, Latvia.
          </p>
        </div>
      </footer>
    </div>
  );
}
