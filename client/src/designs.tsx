// The customer's saved-designs page, reached from the link in their
// save-my-design email (/designs?key=…). No password and no account:
// the key in the link is the address's own key, and every design
// listed carries its restore link back into the shop. The texts are
// translated with the shop's dictionaries, in the language the
// visitor's browser last used in the shop (or their browser language).
import { useEffect, useMemo, useState } from "react";
import { api, type SavedDesign } from "./api";
import { loadLocale, translate, DICTS } from "./i18n";

export function DesignsPage() {
  const locale = useMemo(() => loadLocale(), []);
  const t = (key: Parameters<typeof translate>[1], params?: Record<string, string | number>) =>
    translate(DICTS[locale], key, params);
  const [state, setState] = useState<
    | { phase: "loading" }
    | { phase: "bad" }
    | { phase: "ready"; email: string; designs: SavedDesign[] }
  >({ phase: "loading" });

  useEffect(() => {
    let key: string | null = null;
    try {
      key = new URLSearchParams(window.location.search).get("key");
    } catch {
      key = null;
    }
    if (!key || key.length < 16) {
      setState({ phase: "bad" });
      return;
    }
    api
      .myDesigns({ key })
      .then((r) => {
        if (r.ok && r.email) setState({ phase: "ready", email: r.email, designs: r.designs });
        else setState({ phase: "bad" });
      })
      .catch(() => setState({ phase: "bad" }));
  }, []);

  return (
    <div className="owner-wrap">
      <p className="owner-note">LumenForge</p>
      <h1>{t("designsTitle")}</h1>
      {state.phase === "loading" && <p className="owner-note">{t("designsLoading")}</p>}
      {state.phase === "bad" && <p className="owner-error">{t("designsBadLink")}</p>}
      {state.phase === "ready" && (
        <>
          <p className="owner-note">
            {t("designsFor", { email: state.email })} {t("designsIntro")}
          </p>
          {state.designs.length === 0 ? (
            <p className="owner-note">{t("designsEmpty")}</p>
          ) : (
            <ul className="owner-grid">
              {state.designs.map((d) => (
                <li className="owner-card" key={d.saveToken}>
                  <div className="owner-art">
                    <img src={d.url} alt="" style={{ width: "100%", display: "block" }} />
                  </div>
                  <div className="owner-meta">
                    <div className="owner-title">{d.petName}</div>
                    <span className="owner-sub">{d.label}</span>
                  </div>
                  <div className="owner-actions">
                    <a className="owner-btn" href={`/?restore=${encodeURIComponent(d.saveToken)}`}>
                      {t("designsOpen")}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
