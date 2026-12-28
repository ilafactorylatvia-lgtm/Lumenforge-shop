// The workshop's private owner view (lumen-forge.store/owner): every
// generation the shop has produced, newest first, with its stored
// engraving files one click away. Guarded by the same token as the
// funnel stats — entered once here, kept in localStorage on this
// origin, and from then on this browser's shop visits and generations
// run in owner mode (no preview attempts consumed, no cooldown, no
// funnel counting). English only: it is a workshop tool, not a shop
// page.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, getOwnerToken, setOwnerToken, type OwnerEmail, type OwnerGeneration } from "./api";
import { DESIGNS, DESIGN_THEMES } from "./App";

// Order status buckets for the filter chips. The server's real order
// statuses (server/src/actions.js) are "payment_setup_pending",
// "awaiting_payment" and "paid"; the owner list only ever carries an
// order once it exists, so anything that is not "awaiting_payment"
// counts as Ordered here.
type GenStatus = "ordered" | "awaiting" | "none";
function genStatus(g: OwnerGeneration): GenStatus {
  if (!g.order) return "none";
  return g.order.status === "awaiting_payment" ? "awaiting" : "ordered";
}
const STATUS_FILTERS: { id: GenStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ordered", label: "Ordered" },
  { id: "awaiting", label: "Awaiting payment" },
  { id: "none", label: "Not ordered" },
];

const PAGE = 50;
const MAX_LIMIT = 200;

const rigaFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Riga",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

// Stored traces arrive with fixed pixel width/height on the root and
// sometimes no viewBox, which makes browsers render them cropped or
// not at all inside a small box. Normalise the root so the artwork
// always scales to fit its container, aspect preserved.
function normalizeSvg(svgText: string): string {
  try {
    const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
    const root = doc.querySelector("svg");
    if (!root || doc.querySelector("parsererror")) return svgText;
    const w = parseFloat(root.getAttribute("width") ?? "");
    const h = parseFloat(root.getAttribute("height") ?? "");
    if (!root.getAttribute("viewBox") && w > 0 && h > 0) {
      root.setAttribute("viewBox", `0 0 ${w} ${h}`);
    }
    root.removeAttribute("width");
    root.removeAttribute("height");
    root.setAttribute("width", "100%");
    root.setAttribute("height", "100%");
    root.setAttribute("preserveAspectRatio", "xMidYMid meet");
    return new XMLSerializer().serializeToString(root);
  } catch {
    return svgText;
  }
}

// Fetch one generation's raw SVG once (shared by the card preview,
// the large view and the PNG export).
function useRawSvg(token: string, generation: OwnerGeneration, active: boolean) {
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    if (!active || !generation.hasSvg || svg) return;
    let cancelled = false;
    api
      .ownerDownloadGeneration({ token, generationId: generation.id, kind: "raw" })
      .then((res) => {
        if (!cancelled && res.content) setSvg(normalizeSvg(res.content));
      })
      .catch(() => {
        // the composite preview stays in place
      });
    return () => {
      cancelled = true;
    };
  }, [token, generation.id, generation.hasSvg, active, svg]);
  return svg;
}

async function downloadSvg(token: string, generationId: number, kind: "raw" | "production") {
  const res = await api.ownerDownloadGeneration({ token, generationId, kind });
  if (res.error || !res.content || !res.filename) {
    throw new Error(res.error ?? "The download failed.");
  }
  const blob = new Blob([res.content], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = res.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

// Rasterise the stored SVG to a PNG on white, in the browser — handy
// for a quick look or for tools that will not open an SVG.
async function downloadPng(token: string, generation: OwnerGeneration) {
  const res = await api.ownerDownloadGeneration({ token, generationId: generation.id, kind: "raw" });
  if (res.error || !res.content) throw new Error(res.error ?? "The download failed.");
  const doc = new DOMParser().parseFromString(res.content, "image/svg+xml");
  const root = doc.querySelector("svg");
  if (!root) throw new Error("The stored file is not an SVG.");
  const vb = (root.getAttribute("viewBox") ?? "").split(/[\s,]+/).map(Number);
  const vw = vb.length === 4 && vb[2] > 0 ? vb[2] : parseFloat(root.getAttribute("width") ?? "1000");
  const vh = vb.length === 4 && vb[3] > 0 ? vb[3] : parseFloat(root.getAttribute("height") ?? "1000");
  const W = 1400;
  const H = Math.max(1, Math.round((W * vh) / vw));
  root.setAttribute("width", String(W));
  root.setAttribute("height", String(H));
  const svgText = new XMLSerializer().serializeToString(root);
  const url = URL.createObjectURL(new Blob([svgText], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("The SVG could not be rendered."));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not available.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(img, 0, 0, W, H);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("The PNG could not be created.");
    const pngUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = `lumenforge-generation-${generation.id}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(pngUrl), 5000);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Card artwork: the customer's composite preview until the card
// scrolls near the viewport, then the stored traced SVG itself,
// rendered inline on white the way the workshop reads it.
function SvgPreview({
  token,
  generation,
  onOpen,
}: {
  token: string;
  generation: OwnerGeneration;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [near, setNear] = useState(false);
  const svg = useRawSvg(token, generation, near);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="owner-art" ref={ref} onClick={onOpen} title="Open large view">
      {svg ? (
        <div className="owner-svg" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <img src={generation.previewUrl} alt="" loading="lazy" />
      )}
      <span className="owner-zoom">⤢</span>
    </div>
  );
}

type BgMode = "white" | "dark" | "checker";

function LargeView({
  token,
  generation,
  onClose,
}: {
  token: string;
  generation: OwnerGeneration;
  onClose: () => void;
}) {
  const svg = useRawSvg(token, generation, true);
  const [bg, setBg] = useState<BgMode>("white");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const run = (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    setError(null);
    fn()
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "The download failed."))
      .finally(() => setBusy(null));
  };

  return (
    <div className="owner-modal-backdrop" onClick={onClose}>
      <div className="owner-modal" onClick={(e) => e.stopPropagation()}>
        <div className="owner-modal-head">
          <strong>
            {generation.petName} <span className="owner-id">#{generation.id}</span>
          </strong>
          <span className="owner-sub">{generation.label}</span>
          <button type="button" className="owner-btn owner-btn-quiet" onClick={onClose}>
            Close ✕
          </button>
        </div>
        <div className={`owner-modal-art owner-bg-${bg}`}>
          {svg ? (
            <div className="owner-svg" dangerouslySetInnerHTML={{ __html: svg }} />
          ) : (
            <img src={generation.previewUrl} alt="" />
          )}
        </div>
        <div className="owner-modal-bar">
          <div className="owner-bg-switch" role="group" aria-label="Preview background">
            {(["white", "dark", "checker"] as BgMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={bg === m ? "owner-chip owner-chip-on" : "owner-chip"}
                onClick={() => setBg(m)}
              >
                {m === "white" ? "White" : m === "dark" ? "Dark" : "Checker"}
              </button>
            ))}
          </div>
          <div className="owner-actions">
            <button
              type="button"
              className="owner-btn"
              disabled={!generation.hasSvg || busy !== null}
              onClick={() => run("production", () => downloadSvg(token, generation.id, "production"))}
            >
              {busy === "production" ? "Preparing…" : "Production SVG"}
            </button>
            <button
              type="button"
              className="owner-btn owner-btn-quiet"
              disabled={!generation.hasSvg || busy !== null}
              onClick={() => run("raw", () => downloadSvg(token, generation.id, "raw"))}
            >
              {busy === "raw" ? "Preparing…" : "Raw SVG"}
            </button>
            <button
              type="button"
              className="owner-btn owner-btn-quiet"
              disabled={!generation.hasSvg || busy !== null}
              onClick={() => run("png", () => downloadPng(token, generation))}
            >
              {busy === "png" ? "Preparing…" : "PNG"}
            </button>
          </div>
        </div>
        {error ? <div className="owner-error">{error}</div> : null}
      </div>
    </div>
  );
}

function GenerationCard({
  token,
  generation,
  onOpen,
}: {
  token: string;
  generation: OwnerGeneration;
  onOpen: () => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    setError(null);
    fn()
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "The download failed."))
      .finally(() => setBusy(null));
  };
  return (
    <li className="owner-card">
      <SvgPreview token={token} generation={generation} onOpen={onOpen} />
      <div className="owner-meta">
        <div className="owner-title">
          <strong>{generation.petName}</strong>
          <span className="owner-id">#{generation.id}</span>
          {generation.order ? (
            <span className="owner-badge">
              Ordered · {generation.order.id} · {generation.order.sizeMm} mm · {generation.order.status}
            </span>
          ) : (
            <span className="owner-badge owner-badge-none">Not ordered</span>
          )}
        </div>
        <div className="owner-sub">{generation.label}</div>
        <div className="owner-sub">{rigaFormat.format(new Date(generation.createdAt))} (Riga)</div>
        {error ? <div className="owner-error">{error}</div> : null}
      </div>
      <div className="owner-actions">
        <button
          type="button"
          className="owner-btn"
          disabled={!generation.hasSvg || busy !== null}
          onClick={() => run("production", () => downloadSvg(token, generation.id, "production"))}
        >
          {busy === "production" ? "Preparing…" : "Production SVG"}
        </button>
        <button
          type="button"
          className="owner-btn owner-btn-quiet"
          disabled={!generation.hasSvg || busy !== null}
          onClick={() => run("raw", () => downloadSvg(token, generation.id, "raw"))}
        >
          {busy === "raw" ? "Preparing…" : "Raw SVG"}
        </button>
        <button
          type="button"
          className="owner-btn owner-btn-quiet"
          disabled={!generation.hasSvg || busy !== null}
          onClick={() => run("png", () => downloadPng(token, generation))}
        >
          {busy === "png" ? "Preparing…" : "PNG"}
        </button>
        {generation.hasSvg ? null : <span className="owner-sub">No SVG stored</span>}
      </div>
    </li>
  );
}

export function OwnerPage() {
  const [token, setToken] = useState<string | null>(() => getOwnerToken());
  const [draft, setDraft] = useState("");
  const [generations, setGenerations] = useState<OwnerGeneration[] | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"generations" | "library">("generations");
  const [statusFilter, setStatusFilter] = useState<GenStatus | "all">("all");
  const [designFilter, setDesignFilter] = useState<string | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);
  const [emails, setEmails] = useState<OwnerEmail[] | null>(null);

  const load = useCallback(async (tok: string, lim: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.ownerListGenerations({ token: tok, limit: lim });
      setGenerations(res.generations);
      // The saved-design email list rides along; an older server
      // without the action simply leaves the section empty.
      try {
        const mail = await api.ownerListEmails({ token: tok });
        setEmails(mail.emails);
      } catch {
        setEmails(null);
      }
      return true;
    } catch (e) {
      setError(
        e instanceof Error && e.message === "Forbidden."
          ? "That token was not accepted."
          : "The list could not be loaded. Try again.",
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  // A token saved on an earlier visit loads the list at once; a stale
  // one (stats token rotated) falls back to the gate.
  useEffect(() => {
    const saved = getOwnerToken();
    if (!saved) return;
    void load(saved, PAGE).then((ok) => {
      if (!ok) {
        setOwnerToken(null);
        setToken(null);
      }
    });
  }, [load]);

  const statusCounts = useMemo(() => {
    const counts: Record<GenStatus | "all", number> = {
      all: generations?.length ?? 0,
      ordered: 0,
      awaiting: 0,
      none: 0,
    };
    for (const g of generations ?? []) counts[genStatus(g)] += 1;
    return counts;
  }, [generations]);

  // Loaded generations per library design, counted by designId.
  // Lettering generations carry no library designId that matches, so
  // they simply never add to a card's count.
  const designCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const g of generations ?? []) {
      counts.set(g.designId, (counts.get(g.designId) ?? 0) + 1);
    }
    return counts;
  }, [generations]);

  const designFilterName = designFilter
    ? (DESIGNS.find((d) => d.id === designFilter)?.name ?? designFilter)
    : null;

  const visible = useMemo(() => {
    if (!generations) return null;
    const q = query.trim().toLowerCase();
    return generations.filter((g) => {
      if (statusFilter !== "all" && genStatus(g) !== statusFilter) return false;
      if (designFilter && g.designId !== designFilter) return false;
      if (!q) return true;
      return (
        g.petName.toLowerCase().includes(q) ||
        String(g.id) === q ||
        g.label.toLowerCase().includes(q) ||
        (g.order ? g.order.id.toLowerCase().includes(q) : false)
      );
    });
  }, [generations, query, statusFilter, designFilter]);

  const openGeneration = useMemo(
    () => generations?.find((g) => g.id === openId) ?? null,
    [generations, openId],
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = draft.trim();
    if (!entered) return;
    void load(entered, PAGE).then((ok) => {
      if (ok) {
        setOwnerToken(entered);
        setToken(entered);
        setLimit(PAGE);
      }
    });
  };

  const onForget = () => {
    setOwnerToken(null);
    setToken(null);
    setGenerations(null);
    setDraft("");
    setLimit(PAGE);
    setTab("generations");
    setStatusFilter("all");
    setDesignFilter(null);
    setQuery("");
  };

  const onMore = () => {
    if (!token) return;
    const next = Math.min(MAX_LIMIT, limit + PAGE);
    setLimit(next);
    void load(token, next);
  };

  if (!token) {
    return (
      <main className="owner-wrap">
        <p className="brand">LumenForge</p>
        <h1>Owner view</h1>
        <p className="owner-note">
          Enter the owner token to see every generation and download its engraving files. The token
          is kept in this browser only — while it is here, your own shop visits and generations run
          in owner mode: no preview attempts used, no cooldown, nothing counted in the funnel.
        </p>
        <form className="owner-gate" onSubmit={onSubmit}>
          <input
            type="password"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Owner token"
            autoComplete="off"
          />
          <button type="submit" className="owner-btn" disabled={loading || draft.trim().length === 0}>
            {loading ? "Checking…" : "Open the list"}
          </button>
        </form>
        {error ? <p className="owner-error">{error}</p> : null}
      </main>
    );
  }

  return (
    <main className="owner-wrap owner-wrap-wide">
      <div className="owner-head">
        <div>
          <p className="brand">LumenForge</p>
          <h1>Owner view</h1>
          <p className="owner-note">
            Owner mode is on in this browser. Generations are newest first; click a preview for the
            large view. Production SVG is cut at the ordered size, or 30 mm when the generation was
            never ordered.
          </p>
        </div>
        <button type="button" className="owner-btn owner-btn-quiet" onClick={onForget}>
          Forget token
        </button>
      </div>
      <div className="owner-tabs" role="tablist" aria-label="Owner sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "generations"}
          className={tab === "generations" ? "owner-tab owner-tab-on" : "owner-tab"}
          onClick={() => setTab("generations")}
        >
          Generations
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "library"}
          className={tab === "library" ? "owner-tab owner-tab-on" : "owner-tab"}
          onClick={() => setTab("library")}
        >
          Design library
        </button>
      </div>
      {tab === "library" ? (
        <>
          <p className="owner-note">
            Every design a customer can pick in the generator. The count is the generations loaded
            below that were made from it — load more generations to widen the count. Click a design
            to see its generations.
          </p>
          <ul className="owner-grid">
            {DESIGNS.map((d) => {
              const theme = DESIGN_THEMES.find((t) => t.id === d.theme);
              const count = designCounts.get(d.id) ?? 0;
              return (
                <li key={d.id}>
                  <button
                    type="button"
                    className="owner-card owner-lib-card"
                    onClick={() => {
                      setDesignFilter(d.id);
                      setTab("generations");
                    }}
                  >
                    <span className="owner-art owner-art-static">
                      <img src={`${d.photo}-520.jpg`} alt="" loading="lazy" />
                    </span>
                    <span className="owner-meta">
                      <span className="owner-title">
                        <strong>{d.name}</strong>
                      </span>
                      <span className="owner-sub">
                        Sample name: {d.sub} · Theme: {theme ? theme.name : d.theme}
                      </span>
                      <span className="owner-sub">
                        {count} generation{count === 1 ? "" : "s"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <>
      <div className="owner-tools">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, #id, design or order…"
          aria-label="Search generations"
        />
        <div className="owner-bg-switch" role="group" aria-label="Filter by order status">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={statusFilter === f.id ? "owner-chip owner-chip-on" : "owner-chip"}
              onClick={() => setStatusFilter(f.id)}
            >
              {f.label} ({statusCounts[f.id]})
            </button>
          ))}
        </div>
        {visible && generations ? (
          <span className="owner-sub">
            Showing {visible.length} of {generations.length}
          </span>
        ) : null}
      </div>
      {designFilter ? (
        <div className="owner-tools">
          <span className="owner-filter-pill">
            Design: {designFilterName}
            <button type="button" onClick={() => setDesignFilter(null)} aria-label="Clear design filter">
              ✕
            </button>
          </span>
        </div>
      ) : null}
      {error ? <p className="owner-error">{error}</p> : null}
      {generations === null ? (
        <p className="owner-note">{loading ? "Loading…" : "Nothing loaded yet."}</p>
      ) : generations.length === 0 ? (
        <p className="owner-note">No generations stored yet.</p>
      ) : visible && visible.length === 0 ? (
        <p className="owner-note">Nothing matches the filters.</p>
      ) : (
        <>
          <ul className="owner-grid">
            {(visible ?? []).map((g) => (
              <GenerationCard key={g.id} token={token} generation={g} onOpen={() => setOpenId(g.id)} />
            ))}
          </ul>
          {generations.length >= limit && limit < MAX_LIMIT ? (
            <button type="button" className="owner-btn" onClick={onMore} disabled={loading}>
              {loading ? "Loading…" : `Show more (up to ${MAX_LIMIT})`}
            </button>
          ) : null}
        </>
      )}
      {emails && emails.length > 0 ? (
        <section style={{ marginTop: 36 }}>
          <h2 style={{ fontSize: 22, margin: "0 0 6px" }}>
            Saved-design emails ({emails.length})
          </h2>
          <p className="owner-note">
            Addresses that saved a design by email. “Marketing” marks the ones who explicitly
            agreed to news and offers — only those may be mailed marketing.
          </p>
          <button
            type="button"
            className="owner-btn owner-btn-quiet"
            onClick={() => {
              const csv = [
                "email,marketing_consent,saved_designs,since",
                ...emails.map((e) =>
                  [
                    e.email,
                    e.marketingConsent ? "yes" : "no",
                    String(e.saves),
                    new Date(e.createdAt).toISOString().slice(0, 10),
                  ].join(","),
                ),
              ].join("\n");
              const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
              const a = document.createElement("a");
              a.href = url;
              a.download = "lumenforge-saved-design-emails.csv";
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Download CSV
          </button>
          <ul style={{ listStyle: "none", margin: "14px 0 0", padding: 0, display: "grid", gap: 6 }}>
            {emails.map((e) => (
              <li key={e.email} style={{ display: "flex", gap: 12, flexWrap: "wrap", fontSize: 14 }}>
                <span>{e.email}</span>
                <span className="owner-sub">
                  {e.saves} saved · marketing: {e.marketingConsent ? "yes" : "no"} · since{" "}
                  {new Date(e.createdAt).toISOString().slice(0, 10)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
        </>
      )}
      {openGeneration ? (
        <LargeView token={token} generation={openGeneration} onClose={() => setOpenId(null)} />
      ) : null}
    </main>
  );
}
