// LumenForge standalone shop server: serves the built client, the JSON
// action API the client calls, and the generated-artwork blobs — one
// Node process, one port. All state lives under DATA_DIR (see config.js);
// on a managed host that directory must be a persistent disk.
import fs from "node:fs";
import path from "node:path";
import express from "express";
import compression from "compression";
import { config } from "./config.js";
import { blobFilePath } from "./db.js";
import { dispatchAction } from "./actions.js";
import { startPaymentReminderSweep } from "./mailer.js";
import { renderSeoPage, renderDesignPage, renderDesignCataloguePage, renderGuidePage, renderInfoPage } from "./seo.js";
import { renderProductFeed, renderProductFeedDe } from "./feed.js";

const app = express();
app.disable("x-powered-by");
// Gzip the responses (performance round 3): the app bundle is ~480 KB
// raw and the hero text cannot paint until it has downloaded and run,
// so on a slow connection the transfer size is a direct LCP cost.
// compression negotiates gzip/deflate per request and skips responses
// that are already compressed (images, feed files pass through).
app.use(compression());
app.use(express.json({ limit: "20mb" }));

// The action API: POST /api/<actionName> with the arguments as the JSON
// body; the response is the action's result JSON (400 with { error } for
// validation failures, mirroring the client-visible messages).
app.post("/api/:name", async (req, res) => {
  try {
    // The visitor's address, for the one action that rate-limits by
    // it (the support chat). The shop runs behind the host's proxy,
    // so the forwarded header is the real source; req.ip is the
    // fallback for direct/local runs.
    const forwarded = req.headers["x-forwarded-for"];
    const ip =
      (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : "") ||
      req.ip ||
      "";
    const { status, body } = await dispatchAction(req.params.name, req.body, { ip });
    res.status(status).json(body);
  } catch (err) {
    console.error(`action ${req.params.name} failed:`, err);
    res.status(500).json({ error: "Something went wrong on the server. Please try again." });
  }
});

// Generated artwork previews. Only the composite PNGs are reachable this
// way in practice (generation URLs point here); production SVGs are
// stored under the same tree but are never linked from any API response.
const MIME = {
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
};
app.get("/blobs/*key", (req, res) => {
  const key = Array.isArray(req.params.key) ? req.params.key.join("/") : req.params.key;
  const file = blobFilePath(key);
  if (!file || !fs.existsSync(file)) return res.status(404).send("Not found");
  res.type(MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream");
  res.sendFile(file);
});

// Google Merchant Center product feed: generated from pricing.js on
// every request, so it always matches the live prices and delivery
// table. Registered before the static client so no build artefact can
// shadow it.
app.get("/product-feed.xml", (req, res) => {
  res.type("application/xml").send(renderProductFeed());
});

// German-language variant of the feed, for Merchant Center targeting
// of German-speaking countries.
app.get("/product-feed-de.xml", (req, res) => {
  res.type("application/xml").send(renderProductFeedDe());
});

// The built client. The seven public home pages (/, /lv/, /de/, /fr/,
// /it/, /es/, /pl/) are served prerendered from seo.js so crawlers get
// real content; the SPA fallback covers only the shop's own client
// routes (/, /owner, /designs — the payment return lands on /?order=…
// which is just the index page). Every other unknown public path is a
// plain 404.
if (fs.existsSync(config.clientDist)) {
  const indexPath = path.join(config.clientDist, "index.html");
  let indexTemplate = null;
  const seoHome = (locale) => (req, res) => {
    indexTemplate ??= fs.readFileSync(indexPath, "utf8");
    const html = renderSeoPage(indexTemplate, locale);
    if (!html) return res.status(404).send("Not found");
    res.type("html").send(html);
  };
  app.get("/", seoHome("en"));
  const SEO_LOCALE_PATHS = ["lv", "de", "fr", "it", "es", "pl"];
  for (const loc of SEO_LOCALE_PATHS) {
    app.get(`/${loc}/`, seoHome(loc));
  }
  app.get(SEO_LOCALE_PATHS.map((loc) => `/${loc}`), (req, res) =>
    res.redirect(301, `${req.path}/`),
  );
  // Phase-2 content pages (SEO plan days 11–30): design landings and
  // guides, prerendered the same way. Unknown slugs are a plain 404.
  // Note /designs itself stays the customer's saved-designs page — only
  // /designs/<slug>/ is a landing page.
  const seoContent = (render) => (req, res) => {
    indexTemplate ??= fs.readFileSync(indexPath, "utf8");
    const html = render(indexTemplate, req.params.slug);
    if (!html) return res.status(404).type("text/plain").send("Not found");
    res.type("html").send(html);
  };
  app.get("/designs/:slug/", seoContent(renderDesignPage));
  // The design catalogue at /designs/ (with trailing slash): all
  // twelve design pages in one list. The customer's saved-designs
  // page is /designs without the slash and stays a client route.
  app.get("/designs/", seoContent((t) => renderDesignCataloguePage(t)));
  // The catalogue and the design pages in German (SEO diagnostics
  // v5): /de/designs/ and /de/designs/<slug>/, following the
  // /de/guides/ pattern. Unknown slugs are a plain 404.
  app.get(
    "/de/designs/:slug/",
    seoContent((t, slug) => renderDesignPage(t, slug, "de")),
  );
  app.get("/de/designs/", seoContent((t) => renderDesignCataloguePage(t, "de")));
  app.get("/guides/:slug/", seoContent(renderGuidePage));
  // The size guide in German (SEO diagnostics v3): /de/guides/<slug>/.
  // Only the slugs translated in seo.js resolve; the rest are a 404.
  app.get(
    "/de/guides/:slug/",
    seoContent((t, slug) => renderGuidePage(t, slug, "de")),
  );
  app.get(
    ["/designs/:slug", "/de/designs/:slug", "/guides/:slug", "/de/guides/:slug", "/de/designs"],
    (req, res) => res.redirect(301, `${req.path}/`),
  );
  // Shop information pages: /shipping/, /returns/, /contact/,
  // /terms/ and /privacy/, prerendered the same way (numbers from
  // pricing.js, via seo.js).
  const seoInfo = (slug) => (req, res) => {
    indexTemplate ??= fs.readFileSync(indexPath, "utf8");
    const html = renderInfoPage(indexTemplate, slug);
    if (!html) return res.status(404).type("text/plain").send("Not found");
    res.type("html").send(html);
  };
  app.get("/shipping/", seoInfo("shipping"));
  app.get("/returns/", seoInfo("returns"));
  app.get("/contact/", seoInfo("contact"));
  app.get("/terms/", seoInfo("terms"));
  app.get("/privacy/", seoInfo("privacy"));
  // The same pages in German (SEO diagnostics v4), following the
  // /de/guides/ pattern.
  const seoInfoDe = (slug) => (req, res) => {
    indexTemplate ??= fs.readFileSync(indexPath, "utf8");
    const html = renderInfoPage(indexTemplate, slug, "de");
    if (!html) return res.status(404).type("text/plain").send("Not found");
    res.type("html").send(html);
  };
  app.get("/de/shipping/", seoInfoDe("shipping"));
  app.get("/de/returns/", seoInfoDe("returns"));
  app.get("/de/contact/", seoInfoDe("contact"));
  app.get("/de/terms/", seoInfoDe("terms"));
  app.get("/de/privacy/", seoInfoDe("privacy"));
  app.get(
    [
      "/shipping", "/returns", "/contact", "/terms", "/privacy",
      "/de/shipping", "/de/returns", "/de/contact", "/de/terms", "/de/privacy",
    ],
    (req, res) => res.redirect(301, `${req.path}/`),
  );
  app.use(express.static(config.clientDist, { index: false }));
  const CLIENT_ROUTES = new Set(["/owner", "/designs"]);
  app.get("*splat", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/blobs/")) return next();
    if (CLIENT_ROUTES.has(req.path)) {
      return res.sendFile(indexPath);
    }
    return res.status(404).type("text/plain").send("Not found");
  });
} else {
  console.warn(`Client build not found at ${config.clientDist} — serving API only. Run the client build first.`);
}

app.listen(config.port, () => {
  console.log(`LumenForge shop listening on port ${config.port} (data: ${config.dataDir})`);
});

// The abandoned-checkout reminder sweep (see mailer.js): one reminder
// email for orders left unpaid 3–72 hours after checkout was started.
startPaymentReminderSweep();
