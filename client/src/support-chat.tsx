import { useEffect, useRef, useState } from "react";
import { api } from "./api";
import type { Locale, TranslateFn } from "./i18n";

// The storefront support chat (v1, 2026-12-29): a bubble in the
// bottom corner of the shop that opens a small panel. The server
// (server/src/support-chat.js) answers from the shop's knowledge
// base and keeps the transcript; this component is only the window —
// it holds the visible messages for the page view and a session id
// in sessionStorage so a reload continues the same conversation.
const SESSION_KEY = "lumenforge-chat-session";

function loadSessionId(): string {
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) return saved;
  } catch {
    // storage blocked: a fresh id per page view still works
  }
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `chat-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    sessionStorage.setItem(SESSION_KEY, id);
  } catch {
    // storage blocked: the id simply lasts for this page view
  }
  return id;
}

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export function SupportChat({ locale, t }: { locale: Locale; t: TranslateFn }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionId] = useState(loadSessionId);
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // The greeting is shown once, the first time the panel opens. It is
  // a client-side welcome line only — it is not sent to the server.
  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: "assistant", text: t("chatGreeting") }]);
    }
    if (open) inputRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open ]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  async function send() {
    const text = input.trim();
    if (!text || sending) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setSending(true);
    try {
      const res = await api.supportChat({ sessionId, locale, message: text });
      setMessages((m) => [...m, { role: "assistant", text: res.reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: t("chatError") }]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="sc-root">
      {open && (
        <div className="sc-panel" role="dialog" aria-label={t("chatTitle")}>
          <div className="sc-head">
            <span className="sc-title">{t("chatTitle")}</span>
            <button
              type="button"
              className="sc-close"
              aria-label="Close"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>
          <div className="sc-messages" ref={listRef}>
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "sc-msg sc-user" : "sc-msg sc-bot"}>
                {m.text}
              </div>
            ))}
            {sending && <div className="sc-msg sc-bot sc-typing">…</div>}
          </div>
          <div className="sc-inputrow">
            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={1000}
              placeholder={t("chatPlaceholder")}
              aria-label={t("chatPlaceholder")}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void send();
              }}
            />
            <button type="button" className="sc-send" onClick={() => void send()} disabled={sending}>
              {t("chatSend")}
            </button>
          </div>
        </div>
      )}
      <button
        type="button"
        className="sc-bubble"
        aria-label={t("chatOpenLabel")}
        title={t("chatOpenLabel")}
        onClick={() => setOpen((o) => !o)}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}
