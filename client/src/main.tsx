import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { OwnerPage } from "./owner";
import "./theme.css";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("missing root element");
}

const queryClient = new QueryClient();

// /owner is the workshop's private generation list (token-guarded on
// the server); every other path is the shop itself.
const isOwnerPage = window.location.pathname === "/owner";

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      {isOwnerPage ? <OwnerPage /> : <App />}
    </QueryClientProvider>
  </StrictMode>,
);
