"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { ArrowUp, Mic, Square } from "lucide-react";
import { Tip } from "@/components/ui/tooltip";
import { CHAT_LIMITS } from "@/lib/schemas";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

/* ───────── Voice input (Web Speech API), offered only where the browser has it ───────── */
type SpeechResultList = { length: number; [i: number]: { 0: { transcript: string } } };
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { resultIndex: number; results: SpeechResultList }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionCtor = new () => Recognition;
const getCtor = (): RecognitionCtor | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
const noopSubscribe = () => () => {};

function useVoice(onText: (t: string) => void) {
  const supported = useSyncExternalStore(noopSubscribe, () => !!getCtor(), () => false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Recognition | null>(null);
  const cb = useRef(onText);
  useEffect(() => {
    cb.current = onText;
  });
  useEffect(() => () => rec.current?.abort(), []);

  function start() {
    const Ctor = getCtor();
    if (!Ctor) return;
    setError(null);
    const r = new Ctor();
    r.lang = navigator.language || "en-IN";
    r.interimResults = true;
    r.continuous = false;
    r.onresult = (e) => {
      let t = "";
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      cb.current(t);
    };
    r.onerror = (e) => {
      if (e.error === "aborted" || e.error === "no-speech") return;
      setError(e.error === "not-allowed" || e.error === "service-not-allowed" ? "Microphone access is blocked for this site." : "Voice input didn't work here. You can type instead.");
    };
    r.onend = () => setListening(false);
    rec.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }
  const stop = () => rec.current?.stop();
  return { supported, listening, error, start, stop };
}

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSend: (v: string) => void;
  onStop: () => void;
  busy: boolean;
  areaRef: RefObject<HTMLTextAreaElement | null>;
  onFocusChange: (focused: boolean) => void;
  variant: "hero" | "docked";
};

export function Composer({ value, onChange, onSend, onStop, busy, areaRef, onFocusChange, variant }: Props) {
  const base = useRef("");
  const voice = useVoice((t) => {
    onChange(`${base.current}${base.current && !/\s$/.test(base.current) ? " " : ""}${t}`.slice(0, CHAT_LIMITS.maxChars));
    requestAnimationFrame(resize);
  });

  function resize() {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }

  function toggleVoice() {
    if (voice.listening) return voice.stop();
    base.current = value;
    voice.start();
    areaRef.current?.focus();
  }

  return (
    <div className="relative">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (voice.listening) voice.stop();
          onSend(value);
        }}
        className="rounded-xl border border-line-strong bg-ink-900 transition-colors duration-200 focus-within:border-white/30"
      >
        <div className="flex items-end gap-1 p-1.5">
          <label htmlFor="chat-input" className="sr-only">Ask a question about {profile.preferredName}</label>
          <textarea
            id="chat-input"
            ref={areaRef}
            rows={1}
            value={value}
            maxLength={CHAT_LIMITS.maxChars}
            placeholder={voice.listening ? "Listening…" : variant === "hero" ? "Type a question…" : "Ask a follow-up…"}
            onChange={(e) => { onChange(e.target.value); resize(); }}
            onFocus={() => onFocusChange(true)}
            onBlur={() => onFocusChange(false)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                if (voice.listening) voice.stop();
                onSend(value);
              }
            }}
            className="max-h-[168px] min-h-11 flex-1 resize-none bg-transparent px-2.5 py-2.5 text-[1rem] text-fg placeholder:text-faint focus:outline-none focus-visible:outline-none"
          />

          {voice.listening && (
            <span className="pixel-eq mb-3.5 mr-1" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} style={{ animationDelay: `${i * 110}ms` }} />)}
            </span>
          )}

          {voice.supported && (
            <Tip label={voice.listening ? "Stop listening" : "Speak your question"}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={toggleVoice}
                aria-pressed={voice.listening}
                aria-label={voice.listening ? "Stop voice input" : "Voice input"}
                className={cn("inline-flex size-10 shrink-0 items-center justify-center self-center rounded-lg transition-colors", voice.listening ? "bg-white/10 text-fg" : "text-faint hover:bg-white/5 hover:text-fg")}
              >
                <Mic className="size-[18px]" />
              </button>
            </Tip>
          )}

          {busy ? (
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onStop} aria-label="Stop generating" className="inline-flex size-10 shrink-0 items-center justify-center self-center rounded-lg border border-line-strong text-fg hover:bg-white/10">
              <Square className="size-3.5 fill-current" />
            </button>
          ) : (
            <button type="submit" onMouseDown={(e) => e.preventDefault()} disabled={!value.trim()} aria-label="Send message" className="btn-lit inline-flex size-10 shrink-0 items-center justify-center self-center rounded-lg transition-opacity disabled:opacity-25">
              <ArrowUp className="size-5" />
            </button>
          )}
        </div>
      </form>
      {voice.error && <p role="alert" className="mt-2 px-2 text-xs text-amber-200">{voice.error}</p>}
    </div>
  );
}
