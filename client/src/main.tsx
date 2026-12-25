import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./theme.css";

// The owner view and the saved-designs page are route-exclusive: each
// is visited on its own path and never alongside the shop. Loading
// them as separate chunks keeps their code out of the shop bundle the
// home page has to download and evaluate before first render
// (performance round 3 — the bundle gates the hero's LCP paint).
const OwnerPage = lazy(() =>
  import("./owner").then((m) => ({ default: m.OwnerPage })),
);
const DesignsPage = lazy(() =>
  import("./designs").then((m) => ({ default: m.DesignsPage })),
);

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("missing root element");
}
// Narrowed copy for use inside the render closure below.
const root: HTMLElement = rootEl;

const queryClient = new QueryClient();

// /owner is the workshop's private generation list (token-guarded on
// the server); /designs is the customer's saved-designs page behind
// their email link; every other path is the shop itself.
const isOwnerPage = window.location.pathname === "/owner";
const isDesignsPage = window.location.pathname === "/designs";

// The SEO content pages (design landings, guides and the shop
// information pages /shipping/ and /returns/, served prerendered by
// the server) are complete documents on their own: the app must not
// mount over them, or the article a visitor came to read would be
// replaced by the configurator. Their calls to action link back to /,
// where the shop runs as usual.
const isSeoContentPage =
  window.location.pathname === "/designs/" ||
  window.location.pathname === "/de/designs/" ||
  /^\/designs\/[a-z0-9-]+\/$/.test(window.location.pathname) ||
  /^\/de\/designs\/[a-z0-9-]+\/$/.test(window.location.pathname) ||
  /^\/guides\/[a-z0-9-]+\/$/.test(window.location.pathname) ||
  /^\/de\/guides\/[a-z0-9-]+\/$/.test(window.location.pathname) ||
  /^\/(de\/)?(shipping|returns)\/?$/.test(window.location.pathname);

function renderApp() {
  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        {isOwnerPage ? (
          <Suspense fallback={null}>
            <OwnerPage />
          </Suspense>
        ) : isDesignsPage ? (
          <Suspense fallback={null}>
            <DesignsPage />
          </Suspense>
        ) : (
          <App />
        )}
      </QueryClientProvider>
    </StrictMode>,
  );
}

if (!isSeoContentPage) {
  if (root.childElementCount > 0) {
    // A prerendered home page (see renderSeoPage in server/src/seo.js):
    // let the static block reach its first paint before the app
    // replaces it. Its hero image and lead paragraph are the page's
    // LCP candidates, and a candidate that has painted keeps its LCP
    // entry when the node is later replaced — but if the bundle wins
    // the race and wipes the block before that first paint, LCP falls
    // to the app's own lead paragraph and waits for the whole bundle
    // (performance round 3, audit v9: LCP swung between 0.9 s and
    // 3.6 s on exactly this race). Two animation frames guarantee the
    // static paint; the app follows immediately after.
    requestAnimationFrame(() => requestAnimationFrame(renderApp));
  } else {
    renderApp();
  }
}
