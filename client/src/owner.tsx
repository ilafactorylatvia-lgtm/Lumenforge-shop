// The workshop's private owner view (lumen-forge.store/owner): every
// generation the shop has produced, newest first, with its stored
// engraving files one click away. Guarded by the same token as the
// funnel stats — entered once here, kept in localStorage on this
// origin, and from then on this browser's shop visits and generations
// run in owner mode (no preview attempts consumed, no cooldown, no
// funnel counting). English only: it is a workshop tool, not a shop
// page.
import { useCallback, useEffect, useRef, useState } from "react";
import { api, getOwnerToken, setOwnerToken, type OwnerGeneration } from "./api";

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

// One row's artwork: the customer's composite preview until the row
// scrolls near the viewport, then the stored traced SVG itself,
// rendered inline on white the way the workshop reads it.
function SvgPreview({ token, generation }: { token: string; generation: OwnerGeneration }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !generation.hasSvg) return;
    let cancelled = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        api
          .ownerDownloadGeneration({ token, generationId: generation.id, kind: "raw" })
          .then((res) => {
            if (!cancelled && res.content) setSvg(res.content);
          })
          .catch(() => {
            // the composite preview stays in place
          });
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [token, generation.id, generation.hasSvg]);

  return (
    <div className="owner-art" ref={ref}>
      {svg ? (
        <div className="owner-svg" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <img src={generation.previewUrl} alt="" loading="lazy" />
      )}
    </div>
  );
}

function GenerationRow({ token, generation }: { token: string; generation: OwnerGeneration }) {
  const [busy, setBusy] = useState<"raw" | "production" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const onDownload = (kind: "raw" | "production") => {
    setBusy(kind);
    setError(null);
    downloadSvg(token, generation.id, kind)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "The download failed."))
      .finally(() => setBusy(null));
  };
  return (
    <li className="owner-row">
      <SvgPreview token={token} generation={generation} />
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
          onClick={() => onDownload("production")}
        >
          {busy === "production" ? "Preparing…" : "Production SVG"}
        </button>
        <button
          type="button"
          className="owner-btn owner-btn-quiet"
          disabled={!generation.hasSvg || busy !== null}
          onClick={() => onDownload("raw")}
        >
          {busy === "raw" ? "Preparing…" : "Raw SVG"}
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

  const load = useCallback(async (tok: string, lim: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.ownerListGenerations({ token: tok, limit: lim });
      setGenerations(res.generations);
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
    <main className="owner-wrap">
      <div className="owner-head">
        <div>
          <p className="brand">LumenForge</p>
          <h1>Generations</h1>
          <p className="owner-note">
            Owner mode is on in this browser. Newest first. Production SVG is cut at the ordered
            size, or 30 mm when the generation was never ordered.
          </p>
        </div>
        <button type="button" className="owner-btn owner-btn-quiet" onClick={onForget}>
          Forget token
        </button>
      </div>
      {error ? <p className="owner-error">{error}</p> : null}
      {generations === null ? (
        <p className="owner-note">{loading ? "Loading…" : "Nothing loaded yet."}</p>
      ) : generations.length === 0 ? (
        <p className="owner-note">No generations stored yet.</p>
      ) : (
        <>
          <ul className="owner-list">
            {generations.map((g) => (
              <GenerationRow key={g.id} token={token} generation={g} />
            ))}
          </ul>
          {generations.length >= limit && limit < MAX_LIMIT ? (
            <button type="button" className="owner-btn" onClick={onMore} disabled={loading}>
              {loading ? "Loading…" : `Show more (up to ${MAX_LIMIT})`}
            </button>
          ) : null}
        </>
      )}
    </main>
  );
}
