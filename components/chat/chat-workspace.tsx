"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowDown, RotateCcw, SquarePen, TriangleAlert } from "lucide-react";
import Image from "next/image";
import { Composer } from "./composer";
import { RecentWork } from "./recent-work";
import { Tip } from "@/components/ui/tooltip";
import { AssistantMessage, Thinking, UserMessage, messageText } from "./message";
import { faq } from "@/data/faq";
import { profile } from "@/data/profile";
import { CHAT_LIMITS } from "@/lib/schemas";
import { useUI } from "@/store/ui-store";

const STORE_KEY = "saruk-chat-v1";
const subscribeNoop = () => () => {};

export function ChatWorkspace({ active }: { active: boolean }) {
  // false on the server and during hydration, true afterwards: lets us read sessionStorage without a mismatch
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const [offline, setOffline] = useState(false);
  const [input, setInput] = useState("");
  const [showJump, setShowJump] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const area = useRef<HTMLTextAreaElement>(null);
  const fellBack = useRef(false);
  const setComposerFocused = useUI((s) => s.setComposerFocused);

  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/chat" }), []);

  const { messages, sendMessage, status, error, regenerate, stop, setMessages, clearError } = useChat({
    transport,
    onError: (e) => {
      if (/rate_limited|429/.test(e.message)) return;
      // The AI service failed: keep the portfolio useful by answering from the structured data instead (once).
      if (!fellBack.current) {
        fellBack.current = true;
        setOffline(true);
        clearError();
        regenerate({ body: { offline: true } });
      }
    },
  });

  const busy = status === "submitted" || status === "streaming";

  // Tell the UI whether the live model is configured.
  useEffect(() => {
    let alive = true;
    fetch("/api/chat")
      .then((r) => r.json())
      .then((d: { ai?: boolean }) => {
        if (alive && d.ai === false) setOffline(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // restore this session's conversation once hydrated
  useEffect(() => {
    if (!hydrated) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) ?? "null") as UIMessage[] | null;
      if (Array.isArray(saved) && saved.length) setMessages(saved);
    } catch {}
  }, [hydrated, setMessages]);

  useEffect(() => {
    if (!hydrated || busy || messages.length === 0) return;
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {}
  }, [messages, busy, hydrated]);

  const offlineBody = useMemo(() => (offline ? { body: { offline: true } } : undefined), [offline]);

  const sendNow = useCallback(
    (text: string) => {
      const t = text.trim().slice(0, CHAT_LIMITS.maxChars);
      if (!t) return;
      stick.current = true;
      setInput("");
      if (area.current) area.current.style.height = "auto";
      sendMessage({ text: t }, offlineBody);
    },
    [sendMessage, offlineBody],
  );
  const send = useCallback((text: string) => { if (!busy) sendNow(text); }, [busy, sendNow]);

  // Prompts sent from other views ("Ask about this") arrive through the store. A new question replaces a running answer.
  const latest = useRef({ sendNow, stop });
  useEffect(() => {
    latest.current = { sendNow, stop };
  });
  useEffect(() => {
    const take = (s: { pendingPrompt: string | null }) => {
      if (!s.pendingPrompt) return;
      const q = s.pendingPrompt;
      useUI.getState().clearPending();
      latest.current.stop();
      latest.current.sendNow(q);
    };
    take(useUI.getState());
    return useUI.subscribe(take);
  }, []);

  // keep the latest reply in view unless the reader scrolled up
  useEffect(() => {
    const el = scroller.current;
    if (el && messages.length > 0 && stick.current) el.scrollTo({ top: el.scrollHeight, behavior: "auto" });
  }, [messages, status]);

  const empty = messages.length === 0;
  useEffect(() => {
    if (active && window.matchMedia("(pointer: fine)").matches) area.current?.focus({ preventScroll: true });
  }, [active, empty]);

  function onScroll() {
    const el = scroller.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    stick.current = dist < 80;
    setShowJump(dist > 240);
  }

  function clearAll() {
    stop();
    setMessages([]);
    clearError();
    try {
      sessionStorage.removeItem(STORE_KEY);
    } catch {}
    area.current?.focus();
  }

  const asked = messages.filter((m) => m.role === "user").map(messageText);
  const last = messages.at(-1);
  const announce = status === "submitted" ? "The assistant is looking that up." : status === "ready" && last?.role === "assistant" ? "Response ready." : "";
  const rateLimited = !!error && /rate_limited|429/.test(error.message);

  const composer = (variant: "hero" | "docked") => (
    <Composer
      variant={variant}
      value={input}
      onChange={setInput}
      onSend={send}
      onStop={stop}
      busy={busy}
      areaRef={area}
      onFocusChange={setComposerFocused}
    />
  );
  const chips = faq.slice(0, 3);

  return (
    <section id="view-ask" tabIndex={-1} aria-label="Ask Saruk" className="relative flex h-full min-h-0 flex-col outline-none">
      {!empty && (
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-4 sm:px-6 lg:h-16">
          <div className="flex min-w-0 items-center gap-3">
            <div className="min-w-0 leading-tight">
              <h1 className="truncate text-[0.95rem] font-medium text-fg">Ask about Saruk&apos;s work</h1>
              <p className="truncate text-xs text-faint">AI assistant</p>
            </div>
          </div>
          <Tip label="New conversation" side="bottom">
            <button onClick={clearAll} aria-label="Clear conversation" className="inline-flex size-10 items-center justify-center rounded-lg text-faint transition-colors hover:bg-white/5 hover:text-fg">
              <SquarePen className="size-[17px]" />
            </button>
          </Tip>
        </div>
      )}

      {/* conversation */}
      <div className="relative min-h-0 flex-1">
        <div ref={scroller} onScroll={onScroll} role="log" aria-label="Conversation" aria-live="off" className="thin-scroll h-full overflow-y-auto">
          {empty ? (
            <div className="mx-auto w-full max-w-[56rem] px-5 pb-16 pt-10 sm:px-8 lg:pt-20">
              <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:gap-9">
                <Image src="/saruk.webp" alt={`${profile.name}`} width={160} height={178} priority className="h-[148px] w-[133px] shrink-0 rounded-lg object-cover grayscale sm:h-[178px] sm:w-[160px]" />
                <div className="min-w-0">
                  <p className="text-sm text-faint">
                    {profile.name} · {profile.location.split(",")[0]}
                    {profile.availability.status === "open" && <> · <span className="text-ok/90">{profile.availability.note?.toLowerCase()}</span></>}
                  </p>
                  <h1 className="display mt-3 text-[clamp(2rem,4.6vw,3.1rem)] text-fg">
                    I build frontends for Web3 and fintech products.
                  </h1>
                </div>
              </div>
              <p className="mt-7 max-w-2xl text-[1.05rem] leading-relaxed text-muted">{profile.intro}</p>

              <div className="mt-10 max-w-2xl">
                <h2 className="mb-3 text-[0.95rem] font-medium text-fg">Ask about my work</h2>
                {composer("hero")}
                <ul className="mt-3 flex flex-wrap gap-2" aria-label="Suggested questions">
                  {chips.map((f) => (
                    <li key={f.id}>
                      <button onClick={() => send(f.question)} disabled={busy} className="inline-flex min-h-9 items-center rounded-full border border-line px-3.5 text-[0.84rem] text-muted transition-colors hover:border-line-strong hover:text-fg">
                        {f.question}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-faint">Answers come from an AI assistant that has read this site. It can get things wrong.</p>
              </div>

              <div className="mt-16">
                <RecentWork />
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
              <div className="space-y-8">
                {messages.map((m, i) =>
                  m.role === "user" ? (
                    <UserMessage key={m.id} message={m} />
                  ) : (
                    <AssistantMessage key={m.id} message={m} streaming={busy && i === messages.length - 1} isLast={i === messages.length - 1} asked={asked} onFollowup={send} onRetry={() => regenerate(offlineBody)} />
                  ),
                )}
                {status === "submitted" && last?.role === "user" && <Thinking />}

                {error && !busy && (
                  <div role="alert" className="flex gap-3 rounded-2xl border border-danger/30 bg-danger/10 p-4">
                    <TriangleAlert className="mt-0.5 size-5 shrink-0 text-danger" />
                    <div className="min-w-0">
                      <p className="font-medium text-fg">{rateLimited ? "You're sending messages quickly." : "I couldn't get an answer."}</p>
                      <p className="mt-1 text-sm text-muted">{rateLimited ? "Please wait a moment and try again." : "The connection or the AI service failed. The rest of the portfolio still works."}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button onClick={() => { clearError(); regenerate(offlineBody); }} className="inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong px-4 text-sm hover:bg-white/5">
                          <RotateCcw className="size-4" /> Try again
                        </button>
                        {!rateLimited && !offline && (
                          <button onClick={() => { fellBack.current = true; setOffline(true); clearError(); regenerate({ body: { offline: true } }); }} className="inline-flex h-10 items-center rounded-xl px-4 text-sm text-muted hover:bg-white/5 hover:text-fg">
                            Answer from portfolio data
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        {showJump && !empty && (
          <button onClick={() => scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" })} aria-label="Jump to latest message" className="glass absolute bottom-4 left-1/2 z-10 inline-flex size-10 -translate-x-1/2 items-center justify-center rounded-full text-fg">
            <ArrowDown className="size-4" />
          </button>
        )}
      </div>

      {!empty && (
        <div className="shrink-0 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:px-6">
          <div className="mx-auto w-full max-w-3xl">{composer("docked")}</div>
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">{announce}</p>
    </section>
  );
}
