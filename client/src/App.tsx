import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import {
  initPixel,
  trackGenerationSuccess,
  trackInitiateCheckout,
  trackPurchase,
} from "./pixel";
import {
  DICTS,
  LOCALES,
  loadLocale,
  saveLocale,
  translate,
  type Locale,
  type TranslateFn,
} from "./i18n";
import type { DictKey } from "./locales/en";
import { SupportChat } from "./support-chat";

// Standalone replacements for two Space-platform helpers: the safe-area
// scrim only matters inside the Muse app shell, and the field-props
// helper only contributed form attributes — every input here is fully
// controlled, so both reduce to nothing.
function SafeAreaTopScrim(_props: { backgroundColor?: string }) {
  return null;
}

// Responsive picture for the shop's own photographs. The variants live
// in client/public/img as <base>-<width>.{avif,webp,jpg}, generated
// from the masters in src/assets (see the phase-14 performance work:
// the 642 KiB hero JPEG alone cost more than every variant a phone
// now downloads). AVIF and WebP sources come first; the JPEG srcset
// and src stay as the fallback for browsers without either.
function Pic({
  base,
  widths,
  sizes,
  alt,
  className,
  loading,
  fetchPriority,
  width,
  height,
}: {
  base: string;
  widths: number[];
  sizes: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
  width?: number;
  height?: number;
}) {
  const srcSet = (ext: string) =>
    widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(", ");
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcSet("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet("webp")} sizes={sizes} />
      <img
        src={`${base}-${widths[widths.length - 1]}.jpg`}
        srcSet={srcSet("jpg")}
        sizes={sizes}
        alt={alt}
        loading={loading}
        fetchPriority={fetchPriority}
        width={width}
        height={height}
        decoding="async"
      />
    </picture>
  );
}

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
import sampleEgyptian from "./assets/style-samples/egyptian.png";
import sampleGreekMythology from "./assets/style-samples/greek-mythology.png";
import sampleRomanLegion from "./assets/style-samples/roman-legion.png";
import sampleMedievalKnight from "./assets/style-samples/medieval-knight.png";
import samplePirate from "./assets/style-samples/pirate.png";
import sampleSteampunk from "./assets/style-samples/steampunk.png";
import sampleSpaceScifi from "./assets/style-samples/space-scifi.png";
import sampleRockMetal from "./assets/style-samples/rock-metal.png";
import sampleArtDeco from "./assets/style-samples/art-deco.png";
import sampleReliefGraffiti from "./assets/style-samples-relief/graffiti.png";
import sampleReliefLuxuryCalligraphy from "./assets/style-samples-relief/luxury-calligraphy.png";
import sampleReliefGothicBlackletter from "./assets/style-samples-relief/gothic-blackletter.png";
import sampleReliefWildWestWestern from "./assets/style-samples-relief/wild-west-western.png";
import sampleReliefNorseViking from "./assets/style-samples-relief/norse-viking.png";
import sampleReliefVintageCartoon from "./assets/style-samples-relief/vintage-cartoon.png";
import sampleReliefJapaneseInk from "./assets/style-samples-relief/japanese-ink.png";
import sampleReliefArtNouveau from "./assets/style-samples-relief/art-nouveau.png";
import sampleReliefCyberpunkTech from "./assets/style-samples-relief/cyberpunk-tech.png";
import sampleReliefLuxuryMonogram from "./assets/style-samples-relief/luxury-monogram.png";
import sampleReliefCelticNordicOrnamental from "./assets/style-samples-relief/celtic-nordic-ornamental.png";
import sampleReliefEgyptian from "./assets/style-samples-relief/egyptian.png";
import sampleReliefGreekMythology from "./assets/style-samples-relief/greek-mythology.png";
import sampleReliefRomanLegion from "./assets/style-samples-relief/roman-legion.png";
import sampleReliefMedievalKnight from "./assets/style-samples-relief/medieval-knight.png";
import sampleReliefPirate from "./assets/style-samples-relief/pirate.png";
import sampleReliefSteampunk from "./assets/style-samples-relief/steampunk.png";
import sampleReliefSpaceScifi from "./assets/style-samples-relief/space-scifi.png";
import sampleReliefRockMetal from "./assets/style-samples-relief/rock-metal.png";
import sampleReliefArtDeco from "./assets/style-samples-relief/art-deco.png";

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
export const DESIGN_THEMES = [
  { id: "norse", name: "Norse", sub: "Gods, runes, knotwork and northern skies" },
  { id: "animals", name: "Animals", sub: "Creatures of forest and sky" },
  { id: "sea", name: "Sea", sub: "Waves, compasses and voyages" },
] as const;
type DesignThemeId = (typeof DESIGN_THEMES)[number]["id"];
const DESIGNS_PER_VIEW = 12;

export const DESIGNS = [
  { id: "frode", theme: "animals", name: "The Raven", sub: "Frode", svg: "frode-raven-traced.svg", art: "/img/d-frode", photo: "/img/h-frode" },
  { id: "ragnar", theme: "norse", name: "Sword & Runestones", sub: "Ragnar", svg: "ragnar-design.svg", art: "/img/d-ragnar", photo: "/img/h-ragnar" },
  { id: "saga", theme: "norse", name: "Tree of Life", sub: "Saga", svg: "saga-design.svg", art: "/img/d-saga", photo: "/img/h-saga" },
  { id: "skadi", theme: "norse", name: "Snowflake", sub: "Skaði", svg: "skadi-design.svg", art: "/img/d-skadi", photo: "/img/h-skadi" },
  { id: "ivar", theme: "norse", name: "The Longship", sub: "Ivar", svg: "ivar-design.svg", art: "/img/d-ivar", photo: "/img/h-ivar" },
  { id: "milo", theme: "sea", name: "Waves & Compass", sub: "Milo", svg: "milo-design.svg", art: "/img/d-milo", photo: "/img/h-milo" },
  { id: "thor", theme: "norse", name: "Mjölnir & Peaks", sub: "Thor", svg: "thor-traced.svg", art: "/img/d-thor", photo: "/img/h-thor" },
  { id: "odin", theme: "norse", name: "Odin's Ravens", sub: "Odin", svg: "odin-traced.svg", art: "/img/d-odin", photo: "/img/h-odin" },
  { id: "bjorn", theme: "norse", name: "The Bear", sub: "Björn", svg: "bjorn-traced.svg", art: "/img/d-bjorn", photo: "/img/h-bjorn" },
  { id: "freya", theme: "norse", name: "The Falcon", sub: "Freya", svg: "freya-traced.svg", art: "/img/d-freya", photo: "/img/h-freya" },
  { id: "luna", theme: "norse", name: "The Moon", sub: "Luna", svg: "luna-traced.svg", art: "/img/d-luna", photo: "/img/h-luna" },
  { id: "sigrid", theme: "norse", name: "Knotwork Name", sub: "Sigrid", svg: "sigrid-traced.svg", art: "/img/d-sigrid", photo: "/img/h-sigrid" },
  { id: "astrid", theme: "norse", name: "The North Star", sub: "Astrid", svg: "astrid-traced.svg", art: "/img/d-astrid", photo: "/img/h-astrid" },
  { id: "max", theme: "norse", name: "Bear Paw & Swords", sub: "Max", svg: "max-traced.svg", art: "/img/d-max", photo: "/img/h-max" },
  { id: "bella", theme: "animals", name: "Butterfly & Roses", sub: "Bella", svg: "bella-traced.svg", art: "/img/d-bella", photo: "/img/h-bella" },
  { id: "rocky", theme: "norse", name: "Mountains & Compass", sub: "Rocky", svg: "rocky-design.svg", art: "/img/d-rocky", photo: "/img/h-rocky" },
  { id: "helga", theme: "norse", name: "Shield & Spears", sub: "Helga", svg: "helga-design.svg", art: "/img/d-helga", photo: "/img/h-helga" },
  { id: "erik", theme: "norse", name: "The Helmet", sub: "Erik", svg: "erik-design.svg", art: "/img/d-erik", photo: "/img/h-erik" },
  { id: "leif", theme: "norse", name: "The Anchor", sub: "Leif", svg: "leif-design.svg", art: "/img/d-leif", photo: "/img/h-leif" },
  { id: "sven", theme: "norse", name: "The Wayfinder", sub: "Sven", svg: "sven-design.svg", art: "/img/d-sven", photo: "/img/h-sven" },
  { id: "knut", theme: "norse", name: "The Endless Knot", sub: "Knut", svg: "knut-design.svg", art: "/img/d-knut", photo: "/img/h-knut" },
  { id: "baldr", theme: "norse", name: "Sun Wheel", sub: "Baldr", svg: "baldr-design.svg", art: "/img/d-baldr", photo: "/img/h-baldr" },
  { id: "zeus", theme: "norse", name: "The Lightning", sub: "Zeus", svg: "zeus-design.svg", art: "/img/d-zeus", photo: "/img/h-zeus" },
  { id: "astro", theme: "norse", name: "The Comet", sub: "Astro", svg: "astro-design.svg", art: "/img/d-astro", photo: "/img/h-astro" },
  { id: "teddy", theme: "norse", name: "Paw & Knotwork", sub: "Teddy", svg: "teddy-design.svg", art: "/img/d-teddy", photo: "/img/h-teddy" },
  { id: "willow", theme: "norse", name: "The Willow", sub: "Willow", svg: "willow-design.svg", art: "/img/d-willow", photo: "/img/h-willow" },
  { id: "rex", theme: "animals", name: "The Dragon", sub: "Rex", svg: "rex-design.svg", art: "/img/d-rex", photo: "/img/h-rex" },
  { id: "apollo", theme: "norse", name: "Sun & Laurel", sub: "Apollo", svg: "apollo-design.svg", art: "/img/d-apollo", photo: "/img/h-apollo" },
  { id: "archie", theme: "norse", name: "Mountains & Moon", sub: "Archie", svg: "archie-design.svg", art: "/img/d-archie", photo: "/img/h-archie" },
  { id: "bailey", theme: "norse", name: "The Clover", sub: "Bailey", svg: "bailey-design.svg", art: "/img/d-bailey", photo: "/img/h-bailey" },
  { id: "moose", theme: "animals", name: "The Moose", sub: "Moose", svg: "moose.svg", art: "/img/d-moose", photo: "/img/h-moose" },
  { id: "ember", theme: "norse", name: "The Campfire", sub: "Ember", svg: "ember.svg", art: "/img/d-ember", photo: "/img/h-ember" },
  { id: "jasper", theme: "norse", name: "The Tent", sub: "Jasper", svg: "jasper.svg", art: "/img/d-jasper", photo: "/img/h-jasper" },
  { id: "orion", theme: "norse", name: "The Lantern", sub: "Orion", svg: "orion.svg", art: "/img/d-orion", photo: "/img/h-orion" },
  { id: "atlas", theme: "sea", name: "Anchor & Lighthouse", sub: "Atlas", svg: "atlas.svg", art: "/img/d-atlas", photo: "/img/h-atlas" },
  { id: "nimbus", theme: "norse", name: "The Balloon", sub: "Nimbus", svg: "nimbus.svg", art: "/img/d-nimbus", photo: "/img/h-nimbus" },
  { id: "diesel", theme: "norse", name: "The Locomotive", sub: "Diesel", svg: "diesel.svg", art: "/img/d-diesel", photo: "/img/h-diesel" },
  { id: "axel", theme: "norse", name: "The Motorcycle", sub: "Axel", svg: "axel.svg", art: "/img/d-axel", photo: "/img/h-axel" },
  { id: "skipper", theme: "sea", name: "The Tall Ship", sub: "Skipper", svg: "skipper.svg", art: "/img/d-skipper", photo: "/img/h-skipper" },
  { id: "timber", theme: "norse", name: "The Log Cabin", sub: "Timber", svg: "timber.svg", art: "/img/d-timber", photo: "/img/h-timber" },
  { id: "banjo", theme: "norse", name: "The Banjo", sub: "Banjo", svg: "banjo.svg", art: "/img/d-banjo", photo: "/img/h-banjo" },
  { id: "tempo", theme: "norse", name: "The Pocket Watch", sub: "Tempo", svg: "tempo.svg", art: "/img/d-tempo", photo: "/img/h-tempo" },
  { id: "velo", theme: "norse", name: "The Penny-Farthing", sub: "Velo", svg: "velo.svg", art: "/img/d-velo", photo: "/img/h-velo" },
  { id: "focus", theme: "norse", name: "The Camera", sub: "Focus", svg: "focus.svg", art: "/img/d-focus", photo: "/img/h-focus" },
  { id: "ringo", theme: "norse", name: "The Telephone", sub: "Ringo", svg: "ringo.svg", art: "/img/d-ringo", photo: "/img/h-ringo" },
  { id: "vinyl", theme: "norse", name: "The Gramophone", sub: "Vinyl", svg: "vinyl.svg", art: "/img/d-vinyl", photo: "/img/h-vinyl" },
  { id: "hugo", theme: "norse", name: "Scrollwork & Laurel", sub: "Hugo", svg: "hugo.svg", art: "/img/d-hugo", photo: "/img/h-hugo" },
  { id: "mia", theme: "norse", name: "Crown & Ribbon", sub: "Mia", svg: "mia.svg", art: "/img/d-mia", photo: "/img/h-mia" },
  { id: "koda", theme: "norse", name: "Mountains & Paw", sub: "Koda", svg: "koda.svg", art: "/img/d-koda", photo: "/img/h-koda" },
  { id: "zara", theme: "norse", name: "Stars & Wheat", sub: "Zara", svg: "zara.svg", art: "/img/d-zara", photo: "/img/h-zara" },
  { id: "elsa", theme: "norse", name: "Snowflakes & Paw", sub: "Elsa", svg: "elsa.svg", art: "/img/d-elsa", photo: "/img/h-elsa" },
  { id: "duke", theme: "norse", name: "Horseshoe & Star", sub: "Duke", svg: "duke.svg", art: "/img/d-duke", photo: "/img/h-duke" },
  { id: "fionn", theme: "norse", name: "Triquetra & Paw", sub: "Fionn", svg: "fionn.svg", art: "/img/d-fionn", photo: "/img/h-fionn" },
  { id: "coco", theme: "norse", name: "Art Deco Fan", sub: "Coco", svg: "coco.svg", art: "/img/d-coco", photo: "/img/h-coco" },
  { id: "otto", theme: "norse", name: "The Key", sub: "Otto", svg: "otto.svg", art: "/img/d-otto", photo: "/img/h-otto" },
  { id: "raven", theme: "norse", name: "Moon & Knotwork", sub: "Raven", svg: "raven.svg", art: "/img/d-raven", photo: "/img/h-raven" },
  { id: "zelda", theme: "norse", name: "Crescent & Scrollwork", sub: "Zelda", svg: "zelda.svg", art: "/img/d-zelda", photo: "/img/h-zelda" },
  { id: "dexter", theme: "norse", name: "Laurel & Star", sub: "Dexter", svg: "dexter.svg", art: "/img/d-dexter", photo: "/img/h-dexter" },
  { id: "juno", theme: "norse", name: "Crescent & Laurels", sub: "Juno", svg: "juno.svg", art: "/img/d-juno", photo: "/img/h-juno" },
  { id: "percy", theme: "norse", name: "Gear & Wrenches", sub: "Percy", svg: "percy.svg", art: "/img/d-percy", photo: "/img/h-percy" },
  { id: "marlin", theme: "sea", name: "Ship's Wheel", sub: "Marlin", svg: "marlin.svg", art: "/img/d-marlin", photo: "/img/h-marlin" },
  { id: "cosmo", theme: "norse", name: "The Planet", sub: "Cosmo", svg: "cosmo.svg", art: "/img/d-cosmo", photo: "/img/h-cosmo" },
  { id: "tilly", theme: "norse", name: "The Cupcake", sub: "Tilly", svg: "tilly.svg", art: "/img/d-tilly", photo: "/img/h-tilly" },
  { id: "bowie", theme: "norse", name: "Lightning & Paw", sub: "Bowie", svg: "bowie.svg", art: "/img/d-bowie", photo: "/img/h-bowie" },
  { id: "vito", theme: "norse", name: "Fedora & Laurel", sub: "Vito", svg: "vito.svg", art: "/img/d-vito", photo: "/img/h-vito" },
  { id: "enzo", theme: "norse", name: "Racing Flags", sub: "Enzo", svg: "enzo.svg", art: "/img/d-enzo", photo: "/img/h-enzo" },
  { id: "frida", theme: "norse", name: "Flowers & Paw", sub: "Frida", svg: "frida.svg", art: "/img/d-frida", photo: "/img/h-frida" },
  { id: "sophie", theme: "norse", name: "Bow & Hearts", sub: "Sophie", svg: "sophie.svg", art: "/img/d-sophie", photo: "/img/h-sophie" },
  { id: "marco", theme: "norse", name: "Venetian Mask", sub: "Marco", svg: "marco.svg", art: "/img/d-marco", photo: "/img/h-marco" },
  { id: "lotte", theme: "norse", name: "The Balloons", sub: "Lotte", svg: "lotte.svg", art: "/img/d-lotte", photo: "/img/h-lotte" },
  { id: "kasper", theme: "norse", name: "Mountain & Flag", sub: "Kasper", svg: "kasper.svg", art: "/img/d-kasper", photo: "/img/h-kasper" },
  { id: "walter", theme: "norse", name: "The Bow Tie", sub: "Walter", svg: "walter.svg", art: "/img/d-walter", photo: "/img/h-walter" },
  { id: "nellie", theme: "norse", name: "Rainbow & Clouds", sub: "Nellie", svg: "nellie.svg", art: "/img/d-nellie", photo: "/img/h-nellie" },
  { id: "anwen", theme: "norse", name: "Triskele & Triquetra", sub: "Anwen", svg: "anwen.svg", art: "/img/d-anwen", photo: "/img/h-anwen" },
  { id: "mared", theme: "norse", name: "Knotwork Sun Wheel", sub: "Mared", svg: "mared.svg", art: "/img/d-mared", photo: "/img/h-mared" },
  { id: "ffion", theme: "norse", name: "Triskele Ring", sub: "Ffion", svg: "ffion.svg", art: "/img/d-ffion", photo: "/img/h-ffion" },
  { id: "tegan", theme: "norse", name: "The Celtic Tree", sub: "Tegan", svg: "tegan.svg", art: "/img/d-tegan", photo: "/img/h-tegan" },
  { id: "bethan", theme: "norse", name: "The Harp", sub: "Bethan", svg: "bethan.svg", art: "/img/d-bethan", photo: "/img/h-bethan" },
  { id: "gareth", theme: "norse", name: "Anchor & Star", sub: "Gareth", svg: "gareth.svg", art: "/img/d-gareth", photo: "/img/h-gareth" },
  { id: "idris", theme: "norse", name: "Bell & Key", sub: "Idris", svg: "idris.svg", art: "/img/d-idris", photo: "/img/h-idris" },
  { id: "madoc", theme: "sea", name: "Ship & Lighthouse", sub: "Madoc", svg: "madoc.svg", art: "/img/d-madoc", photo: "/img/h-madoc" },
  { id: "wyn", theme: "norse", name: "Moon & Star", sub: "Wyn", svg: "wyn.svg", art: "/img/d-wyn", photo: "/img/h-wyn" },
  { id: "solveig", theme: "norse", name: "Sun Medallion", sub: "Solveig", svg: "SOLVEIG-gravesanas.svg", art: "/img/d-solveig", photo: "/img/h-solveig" },
  { id: "munin", theme: "norse", name: "Raven & Oak", sub: "Munin", svg: "MUNIN-gravesanas.svg", art: "/img/d-munin", photo: "/img/h-munin" },
  { id: "viggo", theme: "norse", name: "Raven & Anchor", sub: "Viggo", svg: "VIGGO-gravesanas.svg", art: "/img/d-viggo", photo: "/img/h-viggo" },
  { id: "skoll", theme: "norse", name: "Wolf Chasing Sun", sub: "Skoll", svg: "skoll.svg", art: "/img/d-skoll", photo: "/img/h-skoll" },
  { id: "runar", theme: "norse", name: "Rune Stones", sub: "Runar", svg: "runar.svg", art: "/img/d-runar", photo: "/img/h-runar" },
  { id: "gerda", theme: "norse", name: "Bear & Paw Print", sub: "Gerda", svg: "gerda.svg", art: "/img/d-gerda", photo: "/img/h-gerda" },
  { id: "hati", theme: "norse", name: "Howling Wolf & Moon", sub: "Hati", svg: "hati.svg", art: "/img/d-hati", photo: "/img/h-hati" },
  { id: "ravn", theme: "norse", name: "Two Ravens", sub: "Ravn", svg: "ravn.svg", art: "/img/d-ravn", photo: "/img/h-ravn" },
  { id: "arvid", theme: "norse", name: "Bear Head & Peaks", sub: "Arvid", svg: "arvid.svg", art: "/img/d-arvid", photo: "/img/h-arvid" },
  { id: "rhys", theme: "norse", name: "Triskele & Paw", sub: "Rhys", svg: "rhys.svg", art: "/img/d-rhys", photo: "/img/h-rhys" },
  { id: "gwen", theme: "norse", name: "Moon, Star & Paw", sub: "Gwen", svg: "gwen.svg", art: "/img/d-gwen", photo: "/img/h-gwen" },
  { id: "ryder", theme: "norse", name: "Cactus & Star", sub: "Ryder", svg: "ryder.svg", art: "/img/d-ryder", photo: "/img/h-ryder" },
  { id: "taran", theme: "norse", name: "Sun Wheel & Paw", sub: "Taran", svg: "taran.svg", art: "/img/d-taran", photo: "/img/h-taran" },
  { id: "bryn", theme: "norse", name: "Triquetra Scrollwork", sub: "Bryn", svg: "bryn.svg", art: "/img/d-bryn", photo: "/img/h-bryn" },
  { id: "seren", theme: "norse", name: "Star & Paw", sub: "Seren", svg: "seren.svg", art: "/img/d-seren", photo: "/img/h-seren" },
  { id: "owain", theme: "norse", name: "Celtic Knot & Paw", sub: "Owain", svg: "owain.svg", art: "/img/d-owain", photo: "/img/h-owain" },
  { id: "alwen", theme: "norse", name: "Knotwork Heart & Paw", sub: "Alwen", svg: "alwen.svg", art: "/img/d-alwen", photo: "/img/h-alwen" },
  { id: "cadoc", theme: "norse", name: "Triquetra Ring & Paw", sub: "Cadoc", svg: "cadoc.svg", art: "/img/d-cadoc", photo: "/img/h-cadoc" },
  { id: "eira", theme: "norse", name: "Star Knot & Paw", sub: "Eira", svg: "eira.svg", art: "/img/d-eira", photo: "/img/h-eira" },
  { id: "ceri", theme: "norse", name: "Heart & Moon", sub: "Ceri", svg: "ceri.svg", art: "/img/d-ceri", photo: "/img/h-ceri" },
  { id: "dakota", theme: "norse", name: "Mesa & Wagon Wheel", sub: "Dakota", svg: "dakota.svg", art: "/img/d-dakota", photo: "/img/h-dakota" },
  { id: "jesse", theme: "norse", name: "Sun, Cactus & Star", sub: "Jesse", svg: "jesse.svg", art: "/img/d-jesse", photo: "/img/h-jesse" },
  { id: "hank", theme: "norse", name: "Windmill & Horseshoe", sub: "Hank", svg: "hank.svg", art: "/img/d-hank", photo: "/img/h-hank" },
  { id: "emil", theme: "norse", name: "Mountains & Viking Ship", sub: "Emil", svg: "emil.svg", art: "/img/d-emil", photo: "/img/h-emil" },
] as const;
type DesignId = (typeof DESIGNS)[number]["id"];

// Public deep-link slugs for the design landing pages (SEO plan
// phase 2): a /designs/<slug>/ page links into the generator as
// /?design=<slug>, optionally with &size=<mm>&metal=<metal>. The
// slugs are the phrases buyers search for; the values are this
// library's own design ids. A raw design id in the parameter works
// too. Mirrored server-side in server/src/seo.js.
const DESIGN_SLUG_TO_ID: Record<string, string> = {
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
  // Feed/share alias: raw id "raven" is shadowed by frode's slug above.
  "moon-knotwork": "raven",
};
const DESIGN_ID_TO_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(DESIGN_SLUG_TO_ID).map(([slug, id]) => [id, slug]),
);

// The three designs with their own landing pages, in the order the
// homepage cards show them. The hrefs are the pages' canonical paths.
const DESIGN_PAGE_CARDS = [
  { id: "saga", href: "/designs/tree-of-life/" },
  { id: "frode", href: "/designs/raven/" },
  { id: "sigrid", href: "/designs/knotwork/" },
] as const;

// The public language addresses: seven of the shop's eight languages
// live at their own URL (English at the root), and switching between
// them is a navigation, so the address, the served page and the tab
// title all agree. Russian has no public address — it stays a
// session-only switch, like before.
const PUBLIC_LOCALES = ["en", "lv", "de", "fr", "it", "es", "pl"] as const;
const isPublicLocale = (l: Locale): boolean =>
  (PUBLIC_LOCALES as readonly string[]).includes(l);
const localePath = (l: Locale): string => (l === "en" ? "/" : `/${l}/`);

// The generator deep link in this page's URL, validated against the
// library, the price table and the metal list — an unknown value is
// simply ignored, exactly like a mistyped restore token.
function readGeneratorLink(): {
  designId: string | null;
  size: number | null;
  metal: string | null;
} {
  const none = { designId: null, size: null, metal: null };
  try {
    const params = new URLSearchParams(window.location.search);
    const rawDesign = params.get("design");
    const designId = rawDesign
      ? (DESIGN_SLUG_TO_ID[rawDesign] ??
        (DESIGNS.some((d) => d.id === rawDesign) ? rawDesign : null))
      : null;
    const rawSize = Number(params.get("size"));
    const size = Number.isInteger(rawSize) && rawSize in PRICES ? rawSize : null;
    const rawMetal = params.get("metal");
    const metal = rawMetal && METALS.some((m) => m.id === rawMetal) ? rawMetal : null;
    return { designId, size, metal };
  } catch {
    return none;
  }
}

// Lettering mode: the name itself is the artwork. Gemini draws the whole
// name in one of these styles (the workshop's own PATHFORM pipeline), the
// artwork is cleaned and traced into the production SVG.
// Names are the owner's exact style names.
const LETTERING_STYLES = [
  { id: "graffiti", name: "Graffiti", sub: "Bold flowing street lettering with a swooping underline", sample: sampleGraffiti, tagSample: sampleGraffiti, sampleRelief: sampleReliefGraffiti, tagSampleRelief: sampleReliefGraffiti, tagSampleName: "BANKSY" },
  { id: "luxury-calligraphy", name: "Luxury Calligraphy", sub: "Refined connected strokes and elegant swashes", sample: sampleLuxuryCalligraphy, tagSample: sampleLuxuryCalligraphy, sampleRelief: sampleReliefLuxuryCalligraphy, tagSampleRelief: sampleReliefLuxuryCalligraphy, tagSampleName: "PARIS" },
  { id: "gothic-blackletter", name: "Gothic Blackletter", sub: "Angular medieval lettering with pointed terminals", sample: sampleGothicBlackletter, tagSample: sampleGothicBlackletter, sampleRelief: sampleReliefGothicBlackletter, tagSampleRelief: sampleReliefGothicBlackletter, tagSampleName: "RAVEN" },
  { id: "wild-west-western", name: "Wild West Western", sub: "Vintage saloon lettering, slab serifs and scrollwork", sample: sampleWildWestWestern, tagSample: sampleWildWestWestern, sampleRelief: sampleReliefWildWestWestern, tagSampleRelief: sampleReliefWildWestWestern, tagSampleName: "WYATT" },
  // Norse Viking previously showed the finished LEO tag from the hero
  // photograph as its tag sample. The photograph carries its own ring
  // hole (a second dark hole beside the preview's) and stays
  // steel-coloured whatever metal the buyer picks, so the style's own
  // sample card is used instead, on the chosen metal base like every
  // other style sample (UX audit v5). The caption names the word the
  // sample graphic actually shows.
  // Sample words (owner, 2026-12-21): every style's sample card shows a
  // word that belongs to its theme instead of the old shared
  // "LumenForge" — THOR for Norse Viking, RONIN for Japanese Ink, and
  // so on. tagSampleName must always match the word drawn in the
  // style's sample artwork.
  { id: "norse-viking", name: "Norse Viking", sub: "Angular Norse forms woven with Nordic bands", sample: sampleNorseViking, tagSample: sampleNorseViking, sampleRelief: sampleReliefNorseViking, tagSampleRelief: sampleReliefNorseViking, tagSampleName: "THOR" },
  { id: "vintage-cartoon", name: "Vintage Cartoon", sub: "Playful rounded lettering with lively curves", sample: sampleVintageCartoon, tagSample: sampleVintageCartoon, sampleRelief: sampleReliefVintageCartoon, tagSampleRelief: sampleReliefVintageCartoon, tagSampleName: "Felix" },
  { id: "japanese-ink", name: "Japanese Ink", sub: "Brush-tapered strokes with a restrained wave motif", sample: sampleJapaneseInk, tagSample: sampleJapaneseInk, sampleRelief: sampleReliefJapaneseInk, tagSampleRelief: sampleReliefJapaneseInk, tagSampleName: "RONIN" },
  { id: "art-nouveau", name: "Art Nouveau", sub: "Whiplash curves, leaves and botanical tendrils", sample: sampleArtNouveau, tagSample: sampleArtNouveau, sampleRelief: sampleReliefArtNouveau, tagSampleRelief: sampleReliefArtNouveau, tagSampleName: "Mucha" },
  { id: "cyberpunk-tech", name: "Cyberpunk Tech", sub: "Futuristic geometric cuts and technical linework", sample: sampleCyberpunkTech, tagSample: sampleCyberpunkTech, sampleRelief: sampleReliefCyberpunkTech, tagSampleRelief: sampleReliefCyberpunkTech, tagSampleName: "NEO" },
  { id: "luxury-monogram", name: "Luxury Monogram", sub: "Interlocking letterforms in an ornamental frame", sample: sampleLuxuryMonogram, tagSample: sampleLuxuryMonogram, sampleRelief: sampleReliefLuxuryMonogram, tagSampleRelief: sampleReliefLuxuryMonogram, tagSampleName: "WINDSOR" },
  { id: "celtic-nordic-ornamental", name: "Celtic Nordic Ornamental", sub: "Lettering framed by Celtic and Nordic knotwork", sample: sampleCelticNordicOrnamental, tagSample: sampleCelticNordicOrnamental, sampleRelief: sampleReliefCelticNordicOrnamental, tagSampleRelief: sampleReliefCelticNordicOrnamental, tagSampleName: "FIONN" },
  { id: "egyptian", name: "Egyptian", sub: "Monumental carved-stone lettering with Egyptian accents", sample: sampleEgyptian, tagSample: sampleEgyptian, sampleRelief: sampleReliefEgyptian, tagSampleRelief: sampleReliefEgyptian, tagSampleName: "ANUBIS" },
  { id: "greek-mythology", name: "Greek Mythology", sub: "Chiselled classical lettering with laurel and meander motifs", sample: sampleGreekMythology, tagSample: sampleGreekMythology, sampleRelief: sampleReliefGreekMythology, tagSampleRelief: sampleReliefGreekMythology, tagSampleName: "ZEUS" },
  { id: "roman-legion", name: "Roman Legion", sub: "Imperial carved capitals with laurel accents", sample: sampleRomanLegion, tagSample: sampleRomanLegion, sampleRelief: sampleReliefRomanLegion, tagSampleRelief: sampleReliefRomanLegion, tagSampleName: "MAXIMUS" },
  { id: "medieval-knight", name: "Medieval Knight", sub: "Heraldic lettering with shield and banner forms", sample: sampleMedievalKnight, tagSample: sampleMedievalKnight, sampleRelief: sampleReliefMedievalKnight, tagSampleRelief: sampleReliefMedievalKnight, tagSampleName: "ARTHUR" },
  { id: "pirate", name: "Pirate", sub: "Bold seafaring lettering with rope and anchor accents", sample: samplePirate, tagSample: samplePirate, sampleRelief: sampleReliefPirate, tagSampleRelief: sampleReliefPirate, tagSampleName: "JACK" },
  { id: "steampunk", name: "Steampunk", sub: "Victorian mechanical lettering with gears and rivets", sample: sampleSteampunk, tagSample: sampleSteampunk, sampleRelief: sampleReliefSteampunk, tagSampleRelief: sampleReliefSteampunk, tagSampleName: "TESLA" },
  { id: "space-scifi", name: "Space Sci-Fi", sub: "Clean futuristic lettering with an orbit ring accent", sample: sampleSpaceScifi, tagSample: sampleSpaceScifi, sampleRelief: sampleReliefSpaceScifi, tagSampleRelief: sampleReliefSpaceScifi, tagSampleName: "NOVA" },
  { id: "rock-metal", name: "Rock Metal", sub: "Sharp angular lettering with bold heavy-metal energy", sample: sampleRockMetal, tagSample: sampleRockMetal, sampleRelief: sampleReliefRockMetal, tagSampleRelief: sampleReliefRockMetal, tagSampleName: "OZZY" },
  { id: "art-deco", name: "Art Deco", sub: "Geometric 1920s lettering with elegant sunburst glamour", sample: sampleArtDeco, tagSample: sampleArtDeco, sampleRelief: sampleReliefArtDeco, tagSampleRelief: sampleReliefArtDeco, tagSampleName: "GATSBY" },
] as const;
type LetteringStyleId = (typeof LETTERING_STYLES)[number]["id"];

// The two engraving techniques a lettering name can be cut in. The
// artwork is an engraving map in both — black marks where the laser
// digs — and the techniques differ in what is black: in "line" the
// letter strokes themselves; in "relief" the whole field, so the name
// stands raised in polished metal out of a deep dark ground (the
// HULDA-style filled relief). Generation ids carry the technique:
// lettering:<style>:<technique>:<shape>; ids from before the choice
// existed (lettering:<style>:<shape>) were all line.
type Technique = "line" | "relief";
const letteringTechniqueOf = (designId: string): Technique => {
  const parts = designId.slice("lettering:".length).split(":");
  return parts[1] === "relief" ? "relief" : "line";
};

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

// Production + transit times in business days, mirrored from the
// server's pricing.js (owner-supplied 2026-12-24; transit is Latvijas
// Pasts, from handover to the buyer). These drive the estimated-
// delivery window shown in the checkout; the server's copy is the
// source of truth, this mirror is display only.
const PRODUCTION_DAYS = { min: 2, max: 3 };
const TRANSIT_DAYS_BY_COUNTRY: Record<string, { min: number; max: number }> = {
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
const TRANSIT_DAYS_BY_ZONE: Record<DeliveryZone, { min: number; max: number }> = {
  latvia: { min: 1, max: 3 },
  eu: { min: 3, max: 10 },
  uk_norway: { min: 5, max: 10 },
  usa: { min: 7, max: 14 },
  rest_of_world: { min: 10, max: 21 },
};
const transitForCountry = (code: string): { min: number; max: number } =>
  TRANSIT_DAYS_BY_COUNTRY[code.trim().toUpperCase()] ??
  TRANSIT_DAYS_BY_ZONE[zoneForCountry(code)];

const addBusinessDays = (from: Date, days: number): Date => {
  const d = new Date(from);
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) added += 1;
  }
  return d;
};

// The estimated delivery window for a country, as dates: production
// plus transit, in business days from today. Formatted "Jan 5–9" when
// the window sits inside one month, "Jan 30 – Feb 3" across months,
// and as a single date when both ends land on the same day.
const deliveryWindow = (country: string, locale: string): string => {
  const t = transitForCountry(country);
  const now = new Date();
  const first = addBusinessDays(now, PRODUCTION_DAYS.min + t.min);
  const last = addBusinessDays(now, PRODUCTION_DAYS.max + t.max);
  const fmt = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
  if (first.toDateString() === last.toDateString()) return fmt.format(first);
  if (first.getFullYear() === last.getFullYear() && first.getMonth() === last.getMonth())
    return `${fmt.format(first)}–${last.getDate()}`;
  return `${fmt.format(first)} – ${fmt.format(last)}`;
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

// The tag shapes the shop sells (owner, 2026-12-21): exactly three —
// round, octagon and square (the square's corners carry a 1 mm
// radius). The shape is a lettering choice: it rides inside the
// generation id (lettering:<style>:<technique>:<shape>) and steers
// both the generation's composition and the preview's blank. The
// design library stays round-only. Ids from the dormant multi-shape
// days may carry "octagonal" or "hammer"; they normalise to octagon /
// round here, the same way the server treats them.
// The shapes' display names live in the locale dictionaries
// (lshape_* keys), since they are shown in the order summary.
type TagShape = "round" | "octagon" | "square";
const TAG_SHAPES: readonly TagShape[] = ["round", "octagon", "square"];
const isTagShape = (v: unknown): v is TagShape =>
  v === "round" || v === "octagon" || v === "square";
const letteringStyleIdOf = (designId: string): string =>
  designId.slice("lettering:".length).split(":")[0] ?? "";
const tagShapeOfDesignId = (designId: string): TagShape => {
  if (designId.startsWith("upload:")) {
    const raw = designId.slice("upload:".length);
    return raw === "octagon" || raw === "octagonal" ? "octagon" : raw === "square" ? "square" : "round";
  }
  if (!designId.startsWith("lettering:")) return "round";
  const parts = designId.slice("lettering:".length).split(":");
  // Current ids: <style>:<technique>:<shape>; legacy: <style>:<shape>.
  const raw = parts[1] === "line" || parts[1] === "relief" ? parts[2] : parts[1];
  return raw === "octagon" || raw === "octagonal" ? "octagon" : raw === "square" ? "square" : "round";
};

// --- Own-design uploads ---------------------------------------------------
// Every upload is normalised in the browser before it travels: raster
// images are drawn to a PNG of at most 2000 px on the long side (the
// server's engraving preparation works from that), and an SVG upload
// also sends its original text so the production file can be the
// customer's own vector rather than a trace.
function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = url;
  });
}

function imageToPngBase64(img: HTMLImageElement, maxSide: number): string {
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/png").split(",")[1] ?? "";
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

async function prepareUpload(file: File): Promise<{ pngBase64: string; svgBase64?: string }> {
  const isSvg = file.type === "image/svg+xml" || /\.svg$/i.test(file.name);
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImageFromUrl(url);
    const pngBase64 = imageToPngBase64(img, 2000);
    if (isSvg) {
      return { pngBase64, svgBase64: utf8ToBase64(await file.text()) };
    }
    return { pngBase64 };
  } finally {
    URL.revokeObjectURL(url);
  }
}

const eur = (n: number) => "€" + (n % 1 ? n.toFixed(2) : n);
const eurExact = (n: number) => "€" + n.toFixed(2);
const designOf = (id: string) => DESIGNS.find((d) => d.id === id) ?? DESIGNS[0];
// One label for a generation wherever it is shown: a library design reads
// as its design name, a lettering generation as "Lettering — <Style>".
// The label is built inside App, where the translator lives (see
// generationLabel there).

// Each lettering style's card description is translated; the style
// names themselves are the owner's exact names and stay as they are.
const STYLE_SUB_KEYS: Record<string, DictKey> = {
  graffiti: "styleSub_graffiti",
  "luxury-calligraphy": "styleSub_luxuryCalligraphy",
  "gothic-blackletter": "styleSub_gothicBlackletter",
  "wild-west-western": "styleSub_wildWestWestern",
  "norse-viking": "styleSub_norseViking",
  "vintage-cartoon": "styleSub_vintageCartoon",
  "japanese-ink": "styleSub_japaneseInk",
  "art-nouveau": "styleSub_artNouveau",
  "cyberpunk-tech": "styleSub_cyberpunkTech",
  "luxury-monogram": "styleSub_luxuryMonogram",
  "celtic-nordic-ornamental": "styleSub_celticNordicOrnamental",
  egyptian: "styleSub_egyptian",
  "greek-mythology": "styleSub_greekMythology",
  "roman-legion": "styleSub_romanLegion",
  "medieval-knight": "styleSub_medievalKnight",
  pirate: "styleSub_pirate",
  steampunk: "styleSub_steampunk",
  "space-scifi": "styleSub_spaceScifi",
  "rock-metal": "styleSub_rockMetal",
  "art-deco": "styleSub_artDeco",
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
  t,
}: {
  current: string;
  onPick: (id: DesignId) => void;
  label: string;
  t: TranslateFn;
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
          <p>{t("libraryAllDesigns")}</p>
        </div>
        <span className="theme-count">
          {t("libraryCount", {
            from: firstShown + 1,
            to: firstShown + visibleDesigns.length,
            total: DESIGNS.length,
          })}
        </span>
      </div>

      <div className="library" role="group" aria-label={label}>
        {visibleDesigns.map((d) => (
          <button key={d.id} type="button" aria-pressed={d.id === current} onClick={() => pick(d.id)}>
            <Pic
              base={d.photo}
              widths={[260, 520]}
              sizes="(min-width: 980px) 260px, (min-width: 640px) 33vw, 50vw"
              alt={t("altDesignPhoto", { name: d.name, example: d.sub })}
              loading="lazy"
              width={520}
              height={520}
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
            {t("libraryPrev", { n: DESIGNS_PER_VIEW })}
          </button>
          <span>
            {t("libraryPage", { page: safePage + 1, pages: pageCount })}
          </span>
          <button
            className="ghost"
            type="button"
            disabled={safePage === pageCount - 1}
            onClick={() => setPage(safePage + 1)}
          >
            {t("libraryNext", { n: DESIGNS_PER_VIEW })}
          </button>
        </div>
      )}
    </div>
  );
}

// The lettering preview's engraving rendering. The artwork file is
// an engraving map, not a picture — black marks where the laser digs
// — so it is never pasted raw onto the tag (a relief design is mostly
// black and would swallow the disc; a line design would sit on top of
// it like print). Instead the map is drawn onto a canvas as shading:
// recessed (black) areas become a dark warm tone laid over the metal
// gradient beneath, with a faint light rim just under each cut where
// light catches the groove's lower edge, and raised (white) areas
// leave the polished metal untouched. One code path serves both
// techniques and all three metals: a line design reads as dark
// engraved strokes, a relief design as a deep dark field with bright
// raised letters.
function EngravedArt({ src, alt }: { src: string; alt: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (cancelled || !canvas) return;
      const maxSide = 1024;
      const side = Math.max(
        1,
        Math.min(maxSide, img.naturalWidth || maxSide, img.naturalHeight || maxSide),
      );
      canvas.width = side;
      canvas.height = side;
      // Read the map's luminance at canvas resolution.
      const probe = document.createElement("canvas");
      probe.width = side;
      probe.height = side;
      const pctx = probe.getContext("2d");
      if (!pctx) return;
      pctx.drawImage(img, 0, 0, side, side);
      let data: ImageData;
      try {
        data = pctx.getImageData(0, 0, side, side);
      } catch {
        return; // unreadable source: leave the bare metal
      }
      const px = data.data;
      const recess = new Float32Array(side * side);
      for (let i = 0; i < side * side; i++) {
        const lum = (px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) / 3;
        recess[i] = Math.min(1, Math.max(0, (235 - lum) / 235));
      }
      // Two layers built from the same mask: the light rim (mask
      // shifted down, minus the mask itself) and the recess shading.
      const rim = new ImageData(side, side);
      const shade = new ImageData(side, side);
      for (let y = 0; y < side; y++) {
        for (let x = 0; x < side; x++) {
          const i = y * side + x;
          const a = recess[i];
          // Deterministic faint grain, so the recess reads as cut
          // metal rather than flat ink; identical on every render.
          const grain = 0.94 + 0.06 * (((x * 73856093) ^ (y * 19349663)) % 100) / 100;
          shade.data[i * 4] = 24;
          shade.data[i * 4 + 1] = 20;
          shade.data[i * 4 + 2] = 16;
          shade.data[i * 4 + 3] = Math.round(255 * a * 0.92 * grain);
          const above = y >= 2 ? recess[i - 2 * side] : 0;
          const rimA = Math.max(0, above - a) * 0.3;
          rim.data[i * 4] = 255;
          rim.data[i * 4 + 1] = 255;
          rim.data[i * 4 + 2] = 255;
          rim.data[i * 4 + 3] = Math.round(255 * rimA);
        }
      }
      const layer = document.createElement("canvas");
      layer.width = side;
      layer.height = side;
      const lctx = layer.getContext("2d");
      const ctx = canvas.getContext("2d");
      if (!lctx || !ctx) return;
      ctx.clearRect(0, 0, side, side);
      lctx.putImageData(rim, 0, 0);
      ctx.drawImage(layer, 0, 0);
      lctx.putImageData(shade, 0, 0);
      ctx.drawImage(layer, 0, 0);
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);
  return <canvas ref={canvasRef} className="art engraved" role="img" aria-label={alt} />;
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
// the typed name, everything the price depends on (size, metal,
// back, delivery country), plus the design scale, the buyer's own
// back text and the selected generation — are kept in sessionStorage
// so a page reload reopens the configurator exactly where the buyer
// left it. Checkout personal data is deliberately NOT stored. Without
// the front choice, a reload after the hero button fell back to the
// default design (The Raven), while the button itself opens Norse
// Viking lettering (UX audit v5); without the rest, the total silently
// changed after a reload (UX audit v6).
const FRONT_CHOICE_KEY = "lumenforge-front-choice";
type FrontChoice = {
  mode?: string;
  design?: string;
  styleId?: string;
  // The lettering engraving technique (line | relief), restored with
  // the rest of the lettering choice.
  technique?: string;
  // The lettering tag shape (round | octagon | square), likewise.
  shape?: string;
  name?: string;
  size?: number;
  metal?: string;
  back?: string;
  backDesign?: string;
  country?: string;
  // Design scale, kept together with the front design/style it was
  // set for (scaleFor). A scale restored for a different front, or
  // outside 70–180, falls back to 100% (Design Scale note, 2026-12-21).
  scale?: number;
  scaleFor?: string;
  // The buyer's own back text. null/absent means "never edited": the
  // field then shows the current language's default suggestion, so a
  // stored default in one language is never mistaken for the buyer's
  // text after a language switch. A string (even empty) is the
  // buyer's text, restored as typed.
  backText?: string | null;
  // The selected finished generation, restored after a reload when
  // the server still has it for this session.
  genId?: number | null;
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
  // Ad conversion measurement (Meta pixel): PageView on load, then the
  // funnel events at their steps below. Silent in owner mode.
  useEffect(() => {
    initPixel();
  }, []);
  // Language: restored from the session (or the browser language on a
  // first visit), persisted on every change, and mirrored onto the
  // html lang attribute and the tab title — the title follows the
  // language even where no server page set it (the Russian switch and
  // any in-app change). All buyer-visible copy goes through t().
  const [locale, setLocale] = useState<Locale>(loadLocale);
  const dict = DICTS[locale];
  const t: TranslateFn = (key, params) => translate(dict, key, params);
  useEffect(() => {
    saveLocale(locale);
    document.documentElement.lang = locale;
    document.title = dict.pageTitle;
  }, [locale]);
  // Country names in the delivery pickers follow the chosen language.
  const regionNames = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      return null;
    }
  }, [locale]);
  const countryLabel = (code: string): string => {
    try {
      return regionNames?.of(code) ?? countryName(code);
    } catch {
      return countryName(code);
    }
  };
  // Localised option lists. The ids (and the metal swatches) stay as
  // they are; only the names and descriptions are translated.
  const metalItems = METALS.map((m) => ({
    id: m.id as string,
    sw: m.sw,
    name: t(`metal_${m.id}_name` as DictKey),
    sub: t(`metal_${m.id}_sub` as DictKey),
  }));
  const metalName = (id: string) => metalItems.find((m) => m.id === id)?.name ?? id;
  const backItems = BACKS.map((b) => ({
    id: b.id as string,
    name: t(`back_${b.id}_name` as DictKey),
    sub: t(`back_${b.id}_sub` as DictKey),
  }));
  const tagShapeName = (s: TagShape) =>
    t(s === "octagon" ? "lshape_octagonal" : s === "square" ? "lshape_square" : "lshape_round");
  const styleSub = (id: string) => t(STYLE_SUB_KEYS[id] ?? "styleSub_graffiti");
  const techniqueName = (tech: Technique) =>
    t(tech === "relief" ? "technique_relief" : "technique_line");
  const generationLabel = (designId: string): string => {
    if (designId.startsWith("upload:")) {
      return `${t("labelOwnDesign")} · ${tagShapeName(tagShapeOfDesignId(designId))}`;
    }
    if (designId.startsWith("lettering:")) {
      const [styleId] = designId.slice("lettering:".length).split(":");
      const style = LETTERING_STYLES.find((s) => s.id === styleId);
      if (!style) return t("labelLetteringFallback");
      return `${t("labelLetteringStyle", { style: style.name })} · ${techniqueName(letteringTechniqueOf(designId))}`;
    }
    return designOf(designId).name;
  };
  // A generator deep link (from a design landing page) outranks the
  // session restore: the visitor clicked through for exactly this
  // design and variant, so the configurator opens on it.
  const [urlLink] = useState(readGeneratorLink);
  const [savedFront] = useState(loadFrontChoice);
  const [size, setSize] = useState(
    () =>
      urlLink.size ??
      (typeof savedFront.size === "number" && savedFront.size in PRICES ? savedFront.size : 30),
  );
  const [metal, setMetal] = useState<string>(
    () =>
      urlLink.metal ??
      (METALS.some((m) => m.id === savedFront.metal) ? (savedFront.metal as string) : "steel"),
  );
  const [design, setDesign] = useState<DesignId>(() =>
    urlLink.designId
      ? (urlLink.designId as DesignId)
      : DESIGNS.some((d) => d.id === savedFront.design)
        ? (savedFront.design as DesignId)
        : "frode",
  );
  const [mode, setMode] = useState<"library" | "lettering" | "upload">(() =>
    urlLink.designId
      ? "library"
      : savedFront.mode === "lettering"
        ? "lettering"
        : savedFront.mode === "upload"
          ? "upload"
          : "library",
  );
  const [styleId, setStyleId] = useState<LetteringStyleId>(() =>
    LETTERING_STYLES.some((s) => s.id === savedFront.styleId)
      ? (savedFront.styleId as LetteringStyleId)
      : "norse-viking",
  );
  const [technique, setTechnique] = useState<Technique>(() =>
    savedFront.technique === "relief" ? "relief" : "line",
  );
  // The lettering tag shape. It is a lettering-only choice — the
  // library's tags are always round — so the effective shape used by
  // the preview and the summary is derived from the mode further
  // below; this state is what the shape picker edits and what the
  // lettering generation sends.
  const [tagShape, setTagShape] = useState<TagShape>(() =>
    isTagShape(savedFront.shape) ? savedFront.shape : "round",
  );
  // The scale belongs to the front it was set on: it is restored
  // only when the stored front key matches the restored mode +
  // design/style, and only inside the slider's 70–180 range.
  const [scale, setScale] = useState(() => {
    const restoredDesign = DESIGNS.some((d) => d.id === savedFront.design)
      ? savedFront.design
      : "frode";
    const restoredStyle = LETTERING_STYLES.some((s) => s.id === savedFront.styleId)
      ? savedFront.styleId
      : "norse-viking";
    const restoredTechnique = savedFront.technique === "relief" ? "relief" : "line";
    const restoredShape = isTagShape(savedFront.shape) ? savedFront.shape : "round";
    const restoredKey =
      savedFront.mode === "lettering"
        ? `lettering:${restoredStyle}:${restoredTechnique}:${restoredShape}`
        : restoredDesign;
    return savedFront.scaleFor === restoredKey &&
      typeof savedFront.scale === "number" &&
      savedFront.scale >= 70 &&
      savedFront.scale <= 180
      ? savedFront.scale
      : 100;
  });
  const [name, setName] = useState(() =>
    typeof savedFront.name === "string" ? savedFront.name : "",
  );
  const [back, setBack] = useState<string>(() =>
    BACKS.some((b) => b.id === savedFront.back) ? (savedFront.back as string) : "text",
  );
  // The back's first line starts with a suggestion in the shop's
  // language; it is the buyer's text to edit, engraved as typed.
  // Only text the buyer actually typed is stored (see FrontChoice):
  // an untouched line follows the current language's default.
  const [line1Edited, setLine1Edited] = useState(
    () => typeof savedFront.backText === "string",
  );
  const [line1, setLine1] = useState(() =>
    typeof savedFront.backText === "string" ? savedFront.backText : t("backLine1Default"),
  );
  const [backDesign, setBackDesign] = useState<string>(() =>
    DESIGNS.some((d) => d.id === savedFront.backDesign) ? (savedFront.backDesign as string) : "saga",
  );
  const [side, setSide] = useState<"front" | "back">("front");
  // Restored from the session; validated against the server's
  // generation list once it loads (below) and dropped if it is gone.
  const [activeGenId, setActiveGenId] = useState<number | null>(() =>
    typeof savedFront.genId === "number" ? savedFront.genId : null,
  );
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState("");
  // Whether the notice is a "done" message. This used to be read off
  // the English text ("Done — …"), which breaks in translation, so it
  // is tracked on its own now.
  const [noticeDone, setNoticeDone] = useState(false);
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
  // The key of the front the scale belongs to: the library design,
  // or the lettering style + technique + shape in lettering mode.
  const frontKey =
    mode === "lettering"
      ? `lettering:${styleId}:${technique}:${tagShape}`
      : mode === "upload"
        ? `upload:${tagShape}`
        : design;
  useEffect(() => {
    saveFrontChoice({
      mode,
      design,
      styleId,
      technique,
      shape: tagShape,
      name,
      size,
      metal,
      back,
      backDesign,
      country: custCountry,
      scale,
      scaleFor: frontKey,
      backText: line1Edited ? line1 : null,
      genId: activeGenId,
    });
  }, [
    mode, design, styleId, technique, tagShape, name, size, metal, back, backDesign, custCountry,
    scale, frontKey, line1, line1Edited, activeGenId,
  ]);
  // The one and only engraving-phone value. It is edited in exactly one
  // place — the checkout form's phone field — and every other place
  // (step 03, the back preview, the summary) only displays it.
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
  // Own-design upload (step 02, third mode): the chosen file, held
  // until the upload button sends it.
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  // Save-my-design by email: the panel under the generation history.
  const [saveEmail, setSaveEmail] = useState("");
  const [saveConsent, setSaveConsent] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveErr, setSaveErr] = useState("");
  const [saveDoneFor, setSaveDoneFor] = useState<number | null>(null);
  const [saveDesignsUrl, setSaveDesignsUrl] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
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
      setNoticeDone(false);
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
        trackGenerationSuccess(r.generation.designId);
        setNotice(
          t("noticeDoneSpelling", {
            name: r.generation.petName,
            label: generationLabel(r.generation.designId),
          }),
        );
        setNoticeDone(true);
      } else {
        setNotice(r.error ?? t("noticeFailedAttempt"));
        setNoticeDone(false);
      }
    },
    onError: (e) => {
      setNotice(e instanceof Error ? e.message : t("noticeFailedShort"));
      setNoticeDone(false);
    },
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
        technique,
        // The shape picker in step 02 is the generation trigger's
        // shape: the pipeline composes the artwork inside the chosen
        // blank (round, octagon or square).
        shape: tagShape,
        petName: name.trim(),
      }),
    onMutate: () => {
      setGenStarted(Date.now());
      setNotice("");
      setNoticeDone(false);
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
        trackGenerationSuccess(r.generation.designId);
        setNotice(
          t("noticeDoneSpelling", {
            name: r.generation.petName,
            label: generationLabel(r.generation.designId),
          }),
        );
        setNoticeDone(true);
      } else {
        setNotice(r.error ?? t("noticeFailedAttempt"));
        setNoticeDone(false);
      }
    },
    onError: (e) => {
      setNotice(e instanceof Error ? e.message : t("noticeFailedShort"));
      setNoticeDone(false);
    },
    onSettled: (r) => {
      if (!r?.pending) setGenStarted(null);
      queryClient.invalidateQueries({ queryKey: ["generation-state", sid] });
    },
  });

  const uploadDesign = useMutation({
    mutationFn: async () => {
      if (!uploadFile) throw new Error(t("uploadNeedFile"));
      const prepared = await prepareUpload(uploadFile);
      return api.uploadDesign({
        sessionId: sid,
        shape: tagShape,
        petName: name.trim() || undefined,
        fileName: uploadFile.name,
        pngBase64: prepared.pngBase64,
        svgBase64: prepared.svgBase64,
      });
    },
    onMutate: () => {
      setGenStarted(Date.now());
      setNotice("");
      setNoticeDone(false);
      setConfirming(false);
      setSide("front");
    },
    onSuccess: (r) => {
      if (r.state) queryClient.setQueryData(["generation-state", sid], r.state);
      if (r.ok && r.pending && r.jobId) {
        setActiveJobId(r.jobId);
      } else {
        setNotice(r.error ?? t("noticeFailedShort"));
        setNoticeDone(false);
      }
    },
    onError: (e) => {
      setNotice(e instanceof Error ? e.message : t("noticeFailedShort"));
      setNoticeDone(false);
    },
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
      trackGenerationSuccess(d.generation.designId);
      setNotice(
        t("noticeDoneAccents", {
          name: d.generation.petName,
          label: generationLabel(d.generation.designId),
        }),
      );
      setNoticeDone(true);
    } else {
      setNotice(d.error ?? t("noticeFailedAttempt"));
      setNoticeDone(false);
    }
    setActiveJobId(null);
    setGenStarted(null);
  }, [jobQuery.data, activeJobId, queryClient, sid]);

  const generating = generate.isPending || generateLettering.isPending || uploadDesign.isPending || !!activeJobId;

  // Arriving on a generator deep link counts as the funnel's design
  // selection — the landing page already chose the design for this
  // visitor — and the #create anchor the landing pages link to gets
  // its scroll once the configurator has rendered (React replaces the
  // prerendered home content, so the browser's own anchor jump can
  // fire before the section exists).
  const deepLinkCountedRef = useRef(false);
  useEffect(() => {
    if (!deepLinkCountedRef.current && urlLink.designId) {
      deepLinkCountedRef.current = true;
      void api.recordEvent({ event: "design_select" }).catch(() => {});
    }
    if (window.location.hash !== "#create") return;
    const timer = setTimeout(() => {
      document.getElementById("create")?.scrollIntoView();
    }, 80);
    return () => clearTimeout(timer);
  }, [urlLink.designId]);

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

  // Arriving from a saved-design email link (?restore=…): the server
  // joins the saved generation to this session and hands it back, and
  // the configurator loads it like a fresh result. Runs once; the
  // parameter is scrubbed from the address bar either way.
  const restoreTriedRef = useRef(false);
  useEffect(() => {
    if (restoreTriedRef.current) return;
    let token: string | null = null;
    try {
      token = new URLSearchParams(window.location.search).get("restore");
    } catch {
      token = null;
    }
    if (!token || token.length < 16) return;
    restoreTriedRef.current = true;
    api
      .restoreDesign({ sessionId: sid, token })
      .then((r) => {
        if (r.ok && r.generation) {
          queryClient.setQueryData(["generation-state", sid], r.state);
          applyGeneration(r.generation);
          setNotice(t("noticeRestored", { name: r.generation.petName }));
          setNoticeDone(true);
        } else {
          setNotice(t("noticeRestoreFailed"));
          setNoticeDone(false);
        }
      })
      .catch(() => {
        setNotice(t("noticeRestoreFailed"));
        setNoticeDone(false);
      })
      .finally(() => {
        try {
          const u = new URL(window.location.href);
          u.searchParams.delete("restore");
          window.history.replaceState(null, "", u);
        } catch {
          // the link stays in the bar; harmless
        }
      });
    // applyGeneration is a plain function of this render's state
    // setters; the once-guard makes the missing deps intentional.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sid]);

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
        setCheckoutErr(r.error ?? t("errOrderFailed"));
        return;
      }
      setCheckoutErr("");
      // The order exists now; the buyer leaves for the payment page
      // next (directly, or once the background task adds its link).
      trackInitiateCheckout({
        orderId: r.orderId,
        totalEur: r.breakdown?.totalEur,
        currency: r.breakdown?.currency,
      });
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
      setCheckoutErr(e instanceof Error ? e.message : t("errOrderFailed")),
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
  // Ad conversion: the moment the returned order first reads as paid,
  // report the Purchase once — value and currency come from the order
  // itself, so the return view always knows the real total.
  const purchaseTrackedRef = useRef<string | null>(null);
  useEffect(() => {
    if (returnOrder?.status === "paid" && purchaseTrackedRef.current !== returnOrder.id) {
      purchaseTrackedRef.current = returnOrder.id;
      trackPurchase(returnOrder);
    }
  }, [returnOrder]);

  const generations = gs?.generations ?? [];
  const activeGen: Generation | undefined = generations.find((g) => g.id === activeGenId);
  // A generation id restored from the session is dropped silently
  // once the server state has loaded without it (session expired,
  // list pruned): the buyer just sees no selection, as before.
  useEffect(() => {
    if (gs && activeGenId !== null && !gs.generations.some((g) => g.id === activeGenId)) {
      setActiveGenId(null);
    }
  }, [gs, activeGenId]);
  // The front shows the active generation only when it belongs to what is
  // currently chosen: the picked library design, or the picked lettering
  // style + technique + shape in lettering mode. The match is parsed
  // from the generation id rather than compared as a string, so legacy
  // ids (with the dormant shape words) still match their shape.
  const frontGen =
    mode === "lettering"
      ? activeGen &&
        activeGen.designId.startsWith("lettering:") &&
        letteringStyleIdOf(activeGen.designId) === styleId &&
        letteringTechniqueOf(activeGen.designId) === technique &&
        tagShapeOfDesignId(activeGen.designId) === tagShape
        ? activeGen
        : undefined
      : mode === "upload"
        ? activeGen && activeGen.designId === `upload:${tagShape}`
          ? activeGen
          : undefined
        : activeGen && activeGen.designId === design
          ? activeGen
          : undefined;
  // An uploaded design's label is just a label — the artwork is the
  // file itself — so the name field never gates it the way it gates a
  // generated name.
  const nameMatches =
    !!frontGen &&
    (mode === "upload" || frontGen.petName.trim().toLowerCase() === name.trim().toLowerCase());

  // The shape the preview and the summary describe: the lettering
  // pick in lettering mode, round for the library (its tags are only
  // ever round). Every size is sold in every shape — the size is the
  // width across the blank.
  const shape: TagShape = mode === "library" ? "round" : tagShape;
  const effectiveSize = size;
  const base = PRICES[effectiveSize] ?? 48;
  const total = back === "design" ? base * 1.5 : base;

  function pickDesign(id: DesignId) {
    // A different front starts at 100% scale; the stored scale only
    // ever comes back for the front it was set on.
    if (id !== design) {
      setScale(100);
      // Funnel: a genuine design selection (counts only, fire-and-
      // forget — a failed count must never bother a visitor).
      void api.recordEvent({ event: "design_select" }).catch(() => {});
    }
    setDesign(id);
    setSide("front");
    setConfirming(false);
    if (activeGen && activeGen.designId !== id) setActiveGenId(null);
  }

  function pickStyle(id: string) {
    const next = id as LetteringStyleId;
    if (next !== styleId) setScale(100);
    setStyleId(next);
    setSide("front");
    setConfirming(false);
    if (activeGen && activeGen.designId !== `lettering:${next}:${technique}:${tagShape}`) setActiveGenId(null);
  }

  function pickTechnique(next: Technique) {
    if (next !== technique) setScale(100);
    setTechnique(next);
    setSide("front");
    setConfirming(false);
    if (activeGen && activeGen.designId !== `lettering:${styleId}:${next}:${tagShape}`) setActiveGenId(null);
  }

  function pickShape(next: TagShape) {
    if (next !== tagShape) setScale(100);
    setTagShape(next);
    setSide("front");
    setConfirming(false);
    if (!activeGen) return;
    if (mode === "upload") {
      if (activeGen.designId !== `upload:${next}`) setActiveGenId(null);
    } else if (activeGen.designId !== `lettering:${styleId}:${technique}:${next}`) {
      setActiveGenId(null);
    }
  }

  function pickMode(next: "library" | "lettering" | "upload") {
    if (next !== mode) setScale(100);
    setMode(next);
    setSide("front");
    setConfirming(false);
  }

  // Bring one generation into the configurator as the current front:
  // the mode, style/shape and name all follow the generation, so the
  // preview shows exactly what was made. Used by the history list and
  // by a restored saved design alike.
  function applyGeneration(g: Generation) {
    if (g.designId.startsWith("lettering:")) {
      const [genStyleId] = g.designId.slice("lettering:".length).split(":");
      const style = LETTERING_STYLES.find((s) => s.id === genStyleId);
      if (style) setStyleId(style.id);
      setTechnique(letteringTechniqueOf(g.designId));
      setTagShape(tagShapeOfDesignId(g.designId));
      setMode("lettering");
    } else if (g.designId.startsWith("upload:")) {
      setTagShape(tagShapeOfDesignId(g.designId));
      setMode("upload");
    } else {
      setDesign(g.designId as DesignId);
      setMode("library");
    }
    setName(g.petName);
    setActiveGenId(g.id);
    setSide("front");
    setNameErr("");
    setConfirming(false);
  }

  function askGenerate() {
    if (!name.trim()) {
      setNameErr(t("errNameEmpty"));
      nameRef.current?.focus();
      return;
    }
    if (!/^[\p{L}][\p{L} '-]*$/u.test(name.trim())) {
      setNameErr(t("errNameChars"));
      nameRef.current?.focus();
      return;
    }
    setNameErr("");
    setNotice("");
    setConfirming(true);
  }

  // "Edit" links beside the displayed phone number (step 03, summary)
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
    // Lettering artwork (a generation, or a style's sample) goes
    // through the engraving rendering: the artwork is a map of where
    // the laser digs, drawn as shading over the metal — never the raw
    // black-and-white file pasted on top. Library artwork keeps the
    // multiply rendering it has always used.
    const art = (src: string, alt: string, engraved = false) => (
      <div
        className={engraved ? "artwrap engraved" : "artwrap"}
        style={{ transform: `scale(${scale / 100})` }}
      >
        {engraved ? (
          <EngravedArt src={src} alt={alt} />
        ) : src.startsWith("/img/") ? (
          // Library artwork: a responsive variant set (Pic), not the
          // master JPEG. Generated artwork (a blob/API URL) keeps the
          // plain <img> below.
          <Pic
            base={src}
            widths={[380, 760]}
            sizes="(min-width: 900px) 480px, 92vw"
            alt={alt}
            className="art"
            width={760}
            height={760}
          />
        ) : (
          <img className="art" src={src} alt={alt} />
        )}
      </div>
    );
    let inner;
    if (which === "front") {
      if (frontGen) {
        inner = art(
          frontGen.url,
          mode === "lettering"
            ? t("altGenLettering", { label: generationLabel(frontGen.designId), name: frontGen.petName })
            : t("altGenDesign", { design: designOf(design).name, name: frontGen.petName }),
          mode === "lettering",
        );
      } else if (mode === "lettering") {
        // Before the customer's own generation exists, the tag carries
        // the selected style's ready-made sample artwork — in the
        // chosen technique — on the chosen metal base, so the metal
        // colour follows the buyer's pick and the preview's own ring
        // hole is the only one drawn. It is a static asset, so
        // looking at it never calls the generator or uses an attempt.
        const style = letteringStyleOf(styleId);
        inner = art(
          technique === "relief" ? style.tagSampleRelief : style.tagSample,
          t("altSampleLettering", { style: style.name, example: style.tagSampleName }),
          true,
        );
      } else {
        inner = art(
          designOf(design).art,
          t("altSampleDesign", { design: designOf(design).name, example: designOf(design).sub }),
        );
      }
    } else if (back === "design") {
      inner = art(designOf(backDesign).art, t("altBackDesign", { design: designOf(backDesign).name }));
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
      inner = <div className="blanknote">{t("blankBackNote")}</div>;
    }
    // The blank's silhouette comes from the .tag.<shape> CSS (round:
    // border-radius 50%, octagon: the regular-octagon clip-path). The
    // square's corner radius is exactly 1 mm at the chosen size, so it
    // is set inline as a percentage of the blank's width — 100/size %
    // — rather than as one fixed CSS radius for every size.
    const metalStyle =
      shape === "square"
        ? { borderRadius: `${100 / effectiveSize}%` }
        : undefined;
    return (
      <div className={`tag ${shape} ${metal}`}>
        <div className="metal" style={metalStyle}>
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
          ? t("errNameEmpty")
          : frontGen
            ? t("errNameChanged")
            : t("errGenerateFirst"),
      );
      nameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    // Client-side mirror of the server's rules; the server re-checks
    // everything and its error is shown verbatim if it disagrees.
    const phoneTrimmed = checkoutPhone.trim();
    if (!custName.trim()) return setCheckoutErr(t("errFullName"));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(custEmail.trim()))
      return setCheckoutErr(t("errEmail"));
    if (!custStreet.trim()) return setCheckoutErr(t("errStreet"));
    if (!custCity.trim()) return setCheckoutErr(t("errCity"));
    if (!custPostcode.trim()) return setCheckoutErr(t("errPostcode"));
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
      return setCheckoutErr(t("errPhone"));
    setCheckoutErr("");
    createOrder.mutate({
      sessionId: sid,
      lang: locale,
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
      ? t("sumBackText") + (checkoutPhone.trim() ? ` — ${checkoutPhone.trim()}` : "")
      : back === "design"
        ? t("sumBackDesign", { design: designOf(backDesign).name })
        : t("sumBackBlank");
  // The summary shows the name plainly; whether a preview still has to
  // be made is said once, as a clear next step above the Pay button —
  // not as a confusing "(not generated yet)" beside it.
  const nameDesc = frontGen
    ? frontGen.petName +
      (nameMatches
        ? frontGen.designId.startsWith("lettering:")
          ? t("sumNameLetteringSuffix")
          : t("sumNameDesignSuffix")
        : t("sumNameEditedSuffix"))
    : name.trim()
      ? name.trim()
      : t("sumNameNotAdded");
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
  // Estimated delivery dates for the chosen country (production +
  // transit business days from today), from the same mirrored table.
  const estWindow = deliveryWindow(custCountry, locale);

  // The current library variant as a generator deep link — the same
  // ?design=&size=&metal= format the design landing pages link in
  // with and readGeneratorLink reads back. Only the design, size and
  // metal ever travel in a URL: never the pet's name, the phone
  // number or the delivery address. Lettering and upload fronts have
  // no deep-link form, so outside the library there is nothing to
  // carry and the links stay bare.
  const variantQuery =
    mode === "library"
      ? `?design=${DESIGN_ID_TO_SLUG[design] ?? design}&size=${size}&metal=${metal}`
      : "";
  // Switching between the public languages is a navigation to that
  // language's own address, carrying the variant along; the server
  // answers with that language's page, so a reload — or the link
  // opened in another tab — stays in the chosen language.
  const languageHref = (l: Locale): string =>
    `${localePath(l)}${variantQuery}${variantQuery ? "#create" : ""}`;
  // "Copy design link": the absolute deep link for this exact variant,
  // on the current language's address (the root while Russian, which
  // has no public address, is active).
  const copyDesignLink = async () => {
    const url = `${window.location.origin}${isPublicLocale(locale) ? localePath(locale) : "/"}?design=${DESIGN_ID_TO_SLUG[design] ?? design}&size=${size}&metal=${metal}#create`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard API refused (permissions, non-secure context): fall
      // back to selecting a temporary field and copying from it.
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        // Nothing more to try — the button simply shows no tick.
      }
      ta.remove();
    }
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 2500);
  };

  const designScaleControl = (
    <div className="scalebox">
      <div className="row">
        <label htmlFor="designScale">{t("scaleLabel")}</label>
        <button className="reset" type="button" onClick={() => setScale(100)}>{t("scaleReset")}</button>
        <span className="val">{scale}%</span>
      </div>
      <input
        id="designScale"
        type="range"
        min={70}
        max={180}
        step={5}
        value={scale}
        aria-label={t("scaleAria")}
        onChange={(e) => setScale(Number(e.target.value))}
      />
      <div className="ends"><span>{t("scaleMin")}</span><span>{t("scaleMax")}</span></div>
      <p>{t("scaleNote")}</p>
    </div>
  );

  return (
    <div>
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <div className="langbar" role="group" aria-label={t("langSwitcherLabel")}>
        {LOCALES.map((l) =>
          isPublicLocale(l) ? (
            <a
              key={l}
              href={languageHref(l)}
              hrefLang={l}
              aria-current={l === locale ? "true" : undefined}
              onClick={() => saveLocale(l)}
            >
              {l.toUpperCase()}
            </a>
          ) : (
            <button
              key={l}
              type="button"
              aria-pressed={l === locale}
              onClick={() => setLocale(l)}
            >
              {l.toUpperCase()}
            </button>
          ),
        )}
      </div>
      <div className="proto">{t("protoBar")}</div>

      <header className="hero">
        <div className="hero-copy">
          <span className="brand">LumenForge</span>
          <h1>{t("heroTitle")}</h1>
          <p className="slogan">{t("heroSlogan")}</p>
          <p className="lead">{t("heroLead")}</p>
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
            {t("heroCta")}
          </a>
          <p className="heroline">{t("heroLine")}</p>
          <div className="trust">
            <div><b>6,378</b><span>{t("trustSoldLabel")}</span></div>
            <div><b>4.9 / 5</b><span>{t("trustReviewsLabel")}</span></div>
            <div><b>{t("trustDaysValue")}</b><span>{t("trustMadeLabel")}</span></div>
          </div>
        </div>
        <Pic
          base="/img/hero"
          widths={[480, 768, 1200, 1600]}
          sizes="(min-width: 900px) 47vw, 100vw"
          alt={t("altHero")}
          className="hero-img"
          fetchPriority="high"
          width={1686}
          height={1686}
        />
      </header>

      <section className="facts" aria-label={t("factsLabel")}>
        <div><b>{t("fact1Title")}</b><span>{t("fact1Sub")}</span></div>
        <div><b>{t("fact2Title")}</b><span>{t("fact2Sub")}</span></div>
        <div><b>{t("fact3Title")}</b><span>{t("fact3Sub")}</span></div>
        <div><b>{t("fact4Title")}</b><span>{t("fact4Sub")}</span></div>
      </section>

      <main className="config" id="create">
        <div className="wrap">
          <h2>{t("configTitle")}</h2>
          <p className="sub">{t("configSub")}</p>

          <div className="layout">
            <div className="stage" aria-label={t("ariaLivePreview")}>
              <div className={`stage-tag${generating ? " generating" : ""}`}>{tagView(side)}</div>
              {side === "front" && mode === "lettering" && !frontGen && (
                <>
                  <p className="stage-ai">
                    {t("stageExample", {
                      style: letteringStyleOf(styleId).name,
                      name: letteringStyleOf(styleId).tagSampleName,
                    })}
                  </p>
                  <p className="stage-sample-note">
                    {name.trim()
                      ? t("stagePreviewInStyle", { name: name.trim() })
                      : t("stageEnterName")}
                  </p>
                </>
              )}
              {side === "front" && mode === "upload" && !frontGen && (
                <p className="stage-sample-note">{t("stageUploadHint")}</p>
              )}
              {side === "front" && frontGen && (
                <p className="stage-ai">
                  {mode === "lettering"
                    ? t("stageModeLettering")
                    : mode === "upload"
                      ? t("stageModeUpload")
                      : t("modeLibraryName")} · {frontGen.petName}
                </p>
              )}
              {side === "front" && frontGen && (
                <p className="stage-check">{t("stageCheck")}</p>
              )}
              <div className="side-tabs">
                <button type="button" aria-pressed={side === "front"} onClick={() => setSide("front")}>{t("sideFront")}</button>
                <button type="button" aria-pressed={side === "back"} onClick={() => setSide("back")}>{t("sideBack")}</button>
              </div>
              <div className="stage-meta">
                <span className="what">
                  {tagShapeName(shape)} · {effectiveSize} mm · {metalName(metal)}
                  {scale !== 100 ? ` · ${t("stageDesignScale", { scale })}` : ""}
                </span>
                <span className="price">{eur(total)}</span>
              </div>
            </div>

            <div>
              <section className="step">
                <h3>
                  <span className="n">01</span>{" "}
                  {mode === "lettering" ? t("step3TitleLettering") : mode === "upload" ? t("step3TitleUpload") : t("step3TitleLibrary")}
                </h3>
                <p className="hint">{t("step3Hint")}</p>
                {mode === "lettering" && (
                  <figure className="style-sample">
                    <img
                      src={
                        technique === "relief"
                          ? letteringStyleOf(styleId).sampleRelief
                          : letteringStyleOf(styleId).sample
                      }
                      alt={t("altStyleSample", { style: letteringStyleOf(styleId).name })}
                    />
                    <figcaption>{t("sampleCaption")}</figcaption>
                  </figure>
                )}
                <label className="field">
                  {t("fieldNameFront")}
                  <input
                    {...FIELDS.generateDesign.petName}
                    ref={nameRef}
                    type="text"
                    placeholder={t("namePlaceholder")}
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
                  {mode === "upload" ? (
                    <p>{t("genUploadIntro")}</p>
                  ) : mode === "lettering" ? (
                    <p>{t("genLetteringIntro")}</p>
                  ) : (
                    <p>{t("genLibraryIntro")}</p>
                  )}
                  {mode === "library" && /[āčēģīķļņšūž]/i.test(name) && (
                    <p style={{ marginTop: 10 }}>{t("diacriticsNote")}</p>
                  )}

                  {mode !== "upload" && (exhausted ? (
                    <div className="cooldown">
                      <div className="clock" aria-label={t("ariaCooldown", { mm, ss })}>
                        {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
                      </div>
                      <p>{t("cooldownText")}</p>
                    </div>
                  ) : confirming ? (
                    <div className="confirmbox">
                      {mode === "lettering" ? (
                        <p>
                          {t("confirmLettering", {
                            name: name.trim(),
                            style: labelOf(LETTERING_STYLES, styleId),
                          })}
                        </p>
                      ) : (
                        <p>
                          {t("confirmLibrary", { name: name.trim(), design: designOf(design).name })}
                        </p>
                      )}
                      {remaining === 1 && (
                        <p>
                          <b>
                            {resetting
                              ? t("lastPreviewReset", { mins: resetMins })
                              : t("lastPreviewPlain")}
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
                          {t("useOnePreview")}
                        </button>
                        <button className="ghost" type="button" onClick={() => setConfirming(false)}>
                          {t("editName")}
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
                          {generating ? t("generatingEllipsis") : t("previewMyDesign")}
                        </button>
                      </div>
                      <p className="preview-counter" aria-live="polite">
                        {stateQuery.isPending
                          ? t("counterChecking")
                          : resetting
                            ? remaining === 1
                              ? t("counterResetOne", { mins: resetMins })
                              : t("counterResetOther", { count: remaining, mins: resetMins })
                            : remaining === 1
                              ? t("counterFullOne")
                              : t("counterFullOther", { count: remaining })}
                      </p>
                    </>
                  ))}

                  {generating && (
                    <p className="genstatus" aria-live="polite">
                      {mode === "upload"
                        ? t("uploadGenStatus")
                        : mode === "lettering"
                        ? t("genStatusLettering", {
                            name: name.trim(),
                            style: labelOf(LETTERING_STYLES, styleId),
                            time: genStarted
                              ? t("genTimeSuffix", {
                                  s: Math.max(0, Math.floor((now - genStarted) / 1000)),
                                })
                              : "",
                          })
                        : t("genStatusLibrary", {
                            name: name.trim(),
                            design: designOf(design).name,
                            time: genStarted
                              ? t("genTimeSuffix", {
                                  s: Math.max(0, Math.floor((now - genStarted) / 1000)),
                                })
                              : "",
                          })}
                    </p>
                  )}
                  {!generating && notice && (
                    <p className={`genstatus${noticeDone ? " done" : ""}`} aria-live="polite">
                      {notice}
                    </p>
                  )}
                </div>

                {generations.length > 0 && (
                  <>
                    <p className="group-label">{t("groupYourGenerations")}</p>
                    <div className="history">
                      {generations.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          aria-pressed={g.id === activeGenId}
                          aria-label={t("ariaUseGeneration", {
                            name: g.petName,
                            label: generationLabel(g.designId),
                          })}
                          onClick={() => applyGeneration(g)}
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

                {activeGen && (
                  <div className="savebox">
                    <p className="group-label">{t("saveTitle")}</p>
                    <p className="hint">{t("saveText", { name: activeGen.petName })}</p>
                    {saveDoneFor === activeGen.id ? (
                      <p className="genstatus done">
                        {t("saveDone")}{" "}
                        {saveDesignsUrl && (
                          <a href={saveDesignsUrl} target="_blank" rel="noreferrer">
                            {t("saveViewAll")}
                          </a>
                        )}
                      </p>
                    ) : (
                      <>
                        <label className="field">
                          {t("saveEmailLabel")}
                          <input
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={saveEmail}
                            onChange={(e) => {
                              setSaveEmail(e.target.value);
                              setSaveErr("");
                            }}
                          />
                        </label>
                        <label className="checkline">
                          <input
                            type="checkbox"
                            checked={saveConsent}
                            onChange={(e) => setSaveConsent(e.target.checked)}
                          />
                          <span>{t("saveConsent")}</span>
                        </label>
                        {saveErr && (
                          <p className="err" role="alert">
                            {saveErr}
                          </p>
                        )}
                        <div className="genrow">
                          <button
                            className="ghost"
                            type="button"
                            disabled={saveBusy || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(saveEmail.trim())}
                            onClick={async () => {
                              setSaveBusy(true);
                              setSaveErr("");
                              try {
                                const r = await api.saveDesignByEmail({
                                  sessionId: sid,
                                  generationId: activeGen.id,
                                  email: saveEmail.trim(),
                                  marketingConsent: saveConsent,
                                });
                                if (r.ok) {
                                  setSaveDoneFor(activeGen.id);
                                  setSaveDesignsUrl(r.designsUrl ?? null);
                                } else {
                                  setSaveErr(r.error ?? t("saveFailed"));
                                }
                              } catch {
                                setSaveErr(t("saveFailed"));
                              } finally {
                                setSaveBusy(false);
                              }
                            }}
                          >
                            {saveBusy ? t("saveSending") : t("saveButton")}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}

                <p className="hint" style={{ marginTop: 14 }}>
                  {t("checkHintBottom")}
                </p>
              </section>

              <section className="step">
                <h3><span className="n">02</span> {t("step2Title")}</h3>
                <div className="opts" role="group" aria-label={t("ariaFrontMode")}>
                  <button
                    type="button"
                    className="opt"
                    aria-pressed={mode === "library"}
                    onClick={() => pickMode("library")}
                  >
                    {t("modeLibraryName")}
                    <small>{t("modeLibrarySub")}</small>
                  </button>
                  <button
                    type="button"
                    className="opt"
                    aria-pressed={mode === "lettering"}
                    onClick={() => pickMode("lettering")}
                  >
                    {t("modeLetteringName")}
                    <small>{t("modeLetteringSub")}</small>
                  </button>
                  <button
                    type="button"
                    className="opt"
                    aria-pressed={mode === "upload"}
                    onClick={() => pickMode("upload")}
                  >
                    {t("modeUploadName")}
                    <small>{t("modeUploadSub")}</small>
                  </button>
                </div>
                {mode === "library" ? (
                  <>
                    <p className="hint">{t("libraryHint")}</p>
                    {designScaleControl}
                    <DesignLibrary current={design} onPick={pickDesign} label={t("libraryLabelFront")} t={t} />
                  </>
                ) : mode === "lettering" ? (
                  <>
                    <p className="hint">{t("letteringHint")}</p>
                    <p className="group-label">{t("techniqueLabel")}</p>
                    {opts(
                      [
                        { id: "line", name: t("technique_line"), sub: t("technique_line_sub") },
                        { id: "relief", name: t("technique_relief"), sub: t("technique_relief_sub") },
                      ],
                      technique,
                      (id) => pickTechnique(id as Technique),
                    )}
                    <p className="group-label">{t("groupShape")}</p>
                    {opts(
                      TAG_SHAPES.map((s) => ({
                        id: s,
                        name: tagShapeName(s),
                        sub: t(`shapeSub_${s}` as DictKey),
                      })),
                      tagShape,
                      (id) => pickShape(id as TagShape),
                    )}
                    {designScaleControl}
                    <div className="style-cards" role="group" aria-label={t("ariaLetteringStyles")}>
                      {LETTERING_STYLES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          className="style-card"
                          aria-pressed={s.id === styleId}
                          onClick={() => pickStyle(s.id)}
                        >
                          <img
                            src={technique === "relief" ? s.sampleRelief : s.sample}
                            alt={t("altStyleCard", { style: s.name, example: s.tagSampleName })}
                            loading="lazy"
                          />
                          <span>
                            {s.name}
                            <small>{styleSub(s.id)}</small>
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="hint">{t("uploadHint")}</p>
                    <p className="group-label">{t("groupShape")}</p>
                    {opts(
                      TAG_SHAPES.map((s) => ({
                        id: s,
                        name: tagShapeName(s),
                        sub: t(`shapeSub_${s}` as DictKey),
                      })),
                      tagShape,
                      (id) => pickShape(id as TagShape),
                    )}
                    {designScaleControl}
                    <div className="filepick">
                      <label className="filepick-btn">
                        {t("uploadChoose")}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                          onChange={(e) => {
                            setUploadFile(e.target.files?.[0] ?? null);
                            setNotice("");
                            setNoticeDone(false);
                          }}
                        />
                      </label>
                      <span className="filepick-name">
                        {uploadFile ? uploadFile.name : t("uploadNoFile")}
                      </span>
                    </div>
                    <div className="genrow">
                      <button
                        className="cta"
                        type="button"
                        disabled={generating || !uploadFile}
                        onClick={() => uploadDesign.mutate()}
                      >
                        {generating ? t("generatingEllipsis") : t("uploadButton")}
                      </button>
                    </div>
                    <p className="preview-counter">{t("uploadFree")}</p>
                  </>
                )}
              </section>

              <section className="step">
                <h3><span className="n">03</span> {t("step4Title")}</h3>
                {opts(
                  backItems.map((option) =>
                    option.id === "design"
                      ? { ...option, sub: t("backDesignSubPrice", { price: eurExact(base * 0.5) }) }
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
                      {t("fieldFirstLine")}
                      <input {...FIELDS.createOrder.backLine1} type="text" value={line1} autoComplete="off"
                        onChange={(e) => { setLine1(e.target.value); setLine1Edited(true); setSide("back"); }} />
                    </label>
                    <div className="phone-display">
                      {t("phoneLabel")}
                      <p className="phone-value">
                        {checkoutPhone.trim() ? (
                          <b>{checkoutPhone.trim()}</b>
                        ) : (
                          <span>{t("phoneNotAdded")}</span>
                        )}
                        {checkoutFormVisible && (
                          <button type="button" className="edit-link" onClick={editPhone}>
                            {t("edit")}
                          </button>
                        )}
                      </p>
                    </div>
                  </>
                )}
                {back === "design" && (
                  <>
                    <p className="hint" style={{ marginTop: 14 }}>
                      {t("backDesignHint")}
                    </p>
                    <DesignLibrary
                      current={backDesign}
                      onPick={(id) => { setBackDesign(id); setSide("back"); }}
                      label={t("libraryLabelBack")}
                      t={t}
                    />
                  </>
                )}
              </section>

              <section className="step">
                <h3><span className="n">04</span> {t("step1Title")}</h3>
                <p className="hint">{t("step1Hint")}</p>
                <p className="group-label">{t("groupSize")}</p>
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
                  <summary>{t("sizeHelpSummary")}</summary>
                  <Pic
                    base="/img/sizes"
                    widths={[480, 768, 1200]}
                    sizes="(min-width: 700px) 560px, 92vw"
                    alt={t("altSizes")}
                    loading="lazy"
                    width={1400}
                    height={784}
                  />
                  <p>{t("sizeHelpText")}</p>
                </details>
                <p className="group-label">{t("groupMetal")}</p>
                {opts(metalItems, metal, setMetal)}
                <label className="field" style={{ maxWidth: 420 }}>
                  {t("fieldDeliveryCountry")}
                  <select
                    value={custCountry}
                    onChange={(e) => setCustCountry(e.target.value)}
                    aria-label={t("fieldDeliveryCountry")}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>{countryLabel(c.code)}</option>
                    ))}
                  </select>
                </label>
                <p className="hint">
                  {t("shippingTo", { country: countryLabel(custCountry), price: eurExact(delivery) })}
                </p>
                <p className="hint">
                  {t("estDelivery", { window: estWindow })}
                </p>
              </section>
            </div>
          </div>
        </div>

        <section className="final">
          <div className="wrap">
            <h2 style={{ textAlign: "center" }}>{t("finalTitle")}</h2>
            <div className="pair">
              <figure>{tagView("front")}<figcaption>{t("sideFront")}</figcaption></figure>
              <figure>{tagView("back")}<figcaption>{t("sideBack")}</figcaption></figure>
            </div>
            <div className="summary">
              <table>
                <tbody>
                  <tr>
                    <td>{t("sumDesign")}</td>
                    <td>
                      {mode === "lettering"
                        ? t("sumDesignLettering", {
                            style: labelOf(LETTERING_STYLES, styleId),
                            technique: techniqueName(technique),
                            shape: tagShapeName(tagShape),
                          })
                        : designOf(design).name}
                    </td>
                  </tr>
                  <tr><td>{t("sumScale")}</td><td>{scale}%</td></tr>
                  <tr><td>{t("sumName")}</td><td>{nameDesc}</td></tr>
                  <tr><td>{t("sumShapeSize")}</td><td>{tagShapeName(shape)}, {effectiveSize} mm</td></tr>
                  <tr><td>{t("sumMetal")}</td><td>{t("sumMetalValue", { metal: metalName(metal) })}</td></tr>
                  <tr>
                    <td>{t("sumBack")}</td>
                    <td>
                      {backDesc}
                      {back === "text" && checkoutFormVisible && (
                        <button type="button" className="edit-link" onClick={editPhone}>
                          {t("edit")}
                        </button>
                      )}
                    </td>
                  </tr>
                  <tr><td>{t("sumTag")}</td><td className="r">{eur(base)}</td></tr>
                  {back === "design" && <tr><td>{t("sumBackDesignRow")}</td><td className="r">{eur(base * 0.5)}</td></tr>}
                  <tr><td>{t("sumDeliveryTo", { country: countryLabel(custCountry) })}</td><td className="r">{eur(delivery)}</td></tr>
                  <tr><td>{t("sumEstDelivery")}</td><td className="r">{estWindow}</td></tr>
                  <tr className="total"><td>{t("sumTotal")}</td><td className="r">{eur(grandTotal)}</td></tr>
                </tbody>
              </table>
              {mode === "library" && (
                <p className="copy-link-row">
                  <button type="button" className="copy-link" onClick={copyDesignLink}>
                    {linkCopied ? t("copyLinkDone") : t("copyLink")}
                  </button>
                </p>
              )}
            </div>

            {returnOrder?.status === "paid" ? (
              <div className="order-note" role="status">
                <h3>{t("paidTitle")}</h3>
                <p>
                  {t("orderWord")} <b>{returnOrder.id}</b>{" "}
                  {t("paidBody", {
                    total: eur(returnOrder.totalEur),
                    name: returnOrder.petName,
                    size: returnOrder.sizeMm,
                    metal: metalName(returnOrder.metal),
                  })}
                </p>
              </div>
            ) : showNotCompleted ? (
              <div className="order-note" role="status">
                <h3>{t("notCompletedTitle")}</h3>
                <p>
                  {t("orderWord")} <b>{returnOrder.id}</b>{" "}
                  {t("notCompletedBody", {
                    tag: eur(returnOrder.productPriceEur),
                    delivery: eur(returnOrder.deliveryPriceEur),
                    total: eur(returnOrder.totalEur),
                  })}{" "}
                  <b>{t("notChargedBold")}</b>
                  {t("notCompletedEnd")}
                </p>
                <p>
                  <a className="cta checkout" href={returnOrder.checkoutUrl ?? undefined}>
                    {t("completePayment", { total: eur(returnOrder.totalEur) })}
                  </a>
                </p>
              </div>
            ) : returnOrder?.status === "awaiting_payment" ? (
              <div className="order-note" role="status">
                <h3>{t("confirmingTitle")}</h3>
                <p>
                  {t("orderWord")} <b>{returnOrder.id}</b> {t("confirmingBody")}
                </p>
              </div>
            ) : placed?.status === "payment_setup_pending" ? (
              placedOrder?.checkoutError || placedGiveUp ? (
                <div className="order-note" role="status">
                  <h3>{t("pendingErrorTitle")}</h3>
                  <p>
                    {t("orderWord")} <b>{placed.orderId}</b>{" "}
                    {t("pendingErrorBody", {
                      tag: eur(placed.productPriceEur),
                      delivery: eur(placed.deliveryPriceEur),
                      total: eur(placed.totalEur),
                    })}{" "}
                    <b>{t("notChargedBold")}</b>.{" "}
                    {placedOrder?.checkoutError ?? t("pendingErrorFallback")}
                  </p>
                </div>
              ) : (
                <div className="order-note" role="status">
                  <h3>{t("pendingPrepTitle")}</h3>
                  <p>
                    {t("orderWord")} <b>{placed.orderId}</b>{" "}
                    {t("pendingPrepBody", {
                      tag: eur(placed.productPriceEur),
                      delivery: eur(placed.deliveryPriceEur),
                      total: eur(placed.totalEur),
                    })}
                  </p>
                </div>
              )
            ) : (
              <div className="checkout-panel">
                <h3><span className="n">05</span> {t("step5Title")}</h3>
                <p className="hint">
                  {back === "text" ? t("checkoutHintText") : t("checkoutHintPlain")}
                </p>
                <div className="checkout-grid">
                  <label className="field">
                    {t("fieldFullName")}
                    <input
                      {...FIELDS.createOrder.customer.fullName}
                      type="text"
                      autoComplete="name"
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    {t("fieldEmail")}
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
                      {t("fieldPhoneBack")}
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
                    {t("fieldCountry")}
                    <select
                      value={custCountry}
                      onChange={(e) => setCustCountry(e.target.value)}
                      aria-label={t("fieldDeliveryCountry")}
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>{countryLabel(c.code)}</option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    {t("fieldStreet")}
                    <input
                      {...FIELDS.createOrder.customer.street}
                      type="text"
                      autoComplete="street-address"
                      value={custStreet}
                      onChange={(e) => setCustStreet(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    {t("fieldCity")}
                    <input
                      {...FIELDS.createOrder.customer.city}
                      type="text"
                      autoComplete="address-level2"
                      value={custCity}
                      onChange={(e) => setCustCity(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    {t("fieldPostcode")}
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
                  <div><span>{t("breakdownTag", { size: effectiveSize, metal: metalName(metal) })}{back === "design" ? t("breakdownBothSides") : ""}</span><b>{eur(total)}</b></div>
                  <div><span>{t("breakdownDelivery", { country: countryLabel(custCountry) })}</span><b>{eur(delivery)}</b></div>
                  <div><span>{t("sumEstDelivery")}</span><b>{estWindow}</b></div>
                  <div className="grand"><span>{t("breakdownTotal")}</span><b>{eur(grandTotal)}</b></div>
                </div>
                {!previewReady && (
                  <div className="next-step" role="note">
                    <p>
                      <b>{t("nextStepBold")}</b>{" "}
                      {!name.trim()
                        ? t("nextStepNoName")
                        : frontGen
                          ? t("nextStepChanged")
                          : t("nextStepPreview", { name: name.trim() })}
                    </p>
                    <button type="button" className="ghost" onClick={goToPreview}>
                      {name.trim()
                        ? t("nextStepBtnPreview", { name: name.trim() })
                        : t("nextStepBtnAdd")}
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
                  {createOrder.isPending ? t("payPlacing") : t("payButton", { total: eur(grandTotal) })}
                </button>
                <p className="fineprint">{t("fineprint")}</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <section className="design-pages">
        <div className="wrap">
          <h2>{t("designCardsTitle")}</h2>
          <div className="design-cards">
            {DESIGN_PAGE_CARDS.map((card) => {
              const d = designOf(card.id);
              return (
                <a
                  key={card.id}
                  className="design-card"
                  href={locale === "de" ? card.href.replace("/designs/", "/de/designs/") : card.href}
                >
                  <Pic
                    base={d.photo}
                    widths={[260, 520]}
                    sizes="(min-width: 900px) 380px, 92vw"
                    alt={t("altDesignPhoto", { name: d.name, example: d.sub })}
                    loading="lazy"
                    width={520}
                    height={520}
                  />
                  <span className="design-card-name">{d.name}</span>
                  <span className="design-card-cta">{t("designCardCta")}</span>
                </a>
              );
            })}
          </div>
          <p className="design-cards-all">
            <a href={locale === "de" ? "/de/designs/" : "/designs/"}>{t("designCardsAll")}</a>
          </p>
        </div>
      </section>

      <section className="story">
        <Pic
          base="/img/collar"
          widths={[480, 768, 1200, 1600]}
          sizes="(min-width: 900px) 50vw, 100vw"
          alt={t("altCollar")}
          className="story-img"
          loading="lazy"
          width={2048}
          height={2048}
        />
        <div className="txt">
          <h2>{t("storyTitle")}</h2>
          <p>{t("storyP1")}</p>
          <p>{t("storyP2")}</p>
          <p>{t("storyP3")}</p>
        </div>
      </section>

      <section className="reviews" aria-label={t("reviewsTitle")}>
        <div className="wrap">
          <h2>{t("reviewsTitle")}</h2>
          <p className="reviews-sub">
            {t("reviewsSubPrefix")}{" "}
            <a className="text-link" href="https://www.etsy.com/uk/shop/LumenForgeEU" target="_blank" rel="noopener">
              {t("reviewsEtsyShop")}
            </a>
            {t("reviewsSubSuffix")}
          </p>
          <div className="reviews-grid">
            <figure>
              <div className="stars" aria-label={t("reviewsStarsLabel")}>★★★★★</div>
              <blockquote>
                Hands down the most gorgeous tag I’ve gotten for my dog. The solid and thick metal
                feels incredibly sturdy and the fine details in the design and name are crisp and elegant.
              </blockquote>
              <figcaption>{t("reviewsMetaTao")}</figcaption>
            </figure>
            <figure>
              <div className="stars" aria-label={t("reviewsStarsLabel")}>★★★★★</div>
              <blockquote>
                This was my second time buying from this seller. Again, I’m very happy with the
                quality of the dog tag… The carving is beautifully done and very clear and easy to read.
              </blockquote>
              <figcaption>{t("reviewsMetaTiia")}</figcaption>
            </figure>
            <figure>
              <div className="stars" aria-label={t("reviewsStarsLabel")}>★★★★★</div>
              <blockquote>Great detail, good quality!</blockquote>
              <figcaption>{t("reviewsMetaNina")}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <footer>
        <span className="brand">LumenForge</span>
        {t("footerTagline")}{" "}
        <a className="text-link" href="https://www.etsy.com/uk/shop/LumenForgeEU" target="_blank" rel="noopener">Etsy</a>{" "}
        {t("footerAnd")} Instagram @lumen_forgeeu
        <div className="foot-info">
          <p>
            <b>{t("footExploreLabel")}</b> —{" "}
            <a href={locale === "de" ? "/de/designs/" : "/designs/"}>{t("linkAllDesigns")}</a> ·{" "}
            <a href={locale === "de" ? "/de/guides/tag-size/" : "/guides/tag-size/"}>
              {t("linkGuideSize")}
            </a>{" "}
            ·{" "}
            <a href={locale === "de" ? "/de/guides/metals/" : "/guides/metals/"}>
              {t("linkGuideMetals")}
            </a>{" "}
            ·{" "}
            <a href={locale === "de" ? "/de/shipping/" : "/shipping/"}>
              {t("linkShipping")}
            </a>{" "}
            ·{" "}
            <a href={locale === "de" ? "/de/returns/" : "/returns/"}>
              {t("linkReturns")}
            </a>{" "}
            ·{" "}
            <a href={locale === "de" ? "/de/contact/" : "/contact/"}>
              {t("linkContact")}
            </a>{" "}
            ·{" "}
            <a href={locale === "de" ? "/de/terms/" : "/terms/"}>
              {t("linkTerms")}
            </a>{" "}
            ·{" "}
            <a href={locale === "de" ? "/de/privacy/" : "/privacy/"}>
              {t("linkPrivacy")}
            </a>
          </p>
          <p>
            <b>{t("footContactLabel")}</b> — {t("footContactText")}{" "}
            <a className="text-link" href="mailto:ilafactorylatvia@gmail.com">ilafactorylatvia@gmail.com</a>.
          </p>
          <p>
            <b>{t("footMadeLabel")}</b> — {t("footMadeText")}
          </p>
          <p>
            <b>{t("footDeliveryLabel")}</b> — {t("footDeliveryText")}
          </p>
          <p>
            <b>{t("footPrivacyLabel")}</b> — {t("footPrivacyText")}
          </p>
          <p>{t("footCompany")}</p>
        </div>
      </footer>
      <SupportChat locale={locale} t={t} />
    </div>
  );
}
