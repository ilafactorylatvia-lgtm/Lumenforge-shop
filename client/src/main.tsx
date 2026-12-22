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

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      {isOwnerPage ? <OwnerPage /> : isDesignsPage ? <DesignsPage /> : <App />}
    </QueryClientProvider>
  </StrictMode>,
);
