import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { OwnerPage } from "./owner";
import { DesignsPage } from "./designs";
import "./theme.css";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("missing root element");
}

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

if (!isSeoContentPage) {
  createRoot(rootEl).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        {isOwnerPage ? <OwnerPage /> : isDesignsPage ? <DesignsPage /> : <App />}
      </QueryClientProvider>
    </StrictMode>,
  );
}
