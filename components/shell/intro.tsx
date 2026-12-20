"use client";

import { useCallback, useEffect, useRef } from "react";
import { animate } from "motion/react";
import { SCore } from "@/components/brand/s-core";
import { profile } from "@/data/profile";

const KEY = "saruk-intro-v1";
const EASE = [0.65, 0, 0.35, 1] as const;

/**
 * Signature move: the S-Core draws itself on black, the name is wiped in, then the mark
 * physically travels to its place in the sidebar. It is the same mark that becomes the brand
 * and the assistant avatar, so the intro is the first beat of one continuous journey.
 *
 * It only runs when the <head> script flagged it (first visit this session, motion allowed),
 * is skippable instantly, and never gates access to the content underneath.
 */
export function Intro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const line1 = useRef<HTMLSpanElement>(null);
  const line2 = useRef<HTMLSpanElement>(null);
  const sub = useRef<HTMLParagraphElement>(null);
  const skipBtn = useRef<HTMLButtonElement>(null);
  const skipRef = useRef<() => void>(() => {});

  const finish = useCallback(() => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    delete document.documentElement.dataset.intro;
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.intro !== "1") return;
    const stops: { stop: () => void }[] = [];
    const timers: number[] = [];
    let ended = false;

    const teardown = () => {
      stops.forEach((s) => s.stop());
      timers.forEach((t) => clearTimeout(t));
      timers.length = 0;
    };
    const end = () => {
      if (ended) return;
      ended = true;
      teardown();
      finish();
    };

    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(() => !ended && fn(), ms));

    // beat 1: name and subtitle
    at(600, () => {
      if (line1.current) stops.push(animate(line1.current, { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] }, { duration: 0.8, ease: EASE }));
      if (line2.current) stops.push(animate(line2.current, { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] }, { duration: 0.8, delay: 0.14, ease: EASE }));
    });
    at(1250, () => {
      if (sub.current) stops.push(animate(sub.current, { opacity: [0, 1], y: [8, 0], letterSpacing: ["0.4em", "0.28em"] }, { duration: 0.7, ease: [0.22, 1, 0.36, 1] }));
    });

    // beat 2: the mark travels to the sidebar brand (all offsets below are from this beat's start)
    at(2150, () => {
      const logo = logoRef.current;
      const target = Array.from(document.querySelectorAll<HTMLElement>("[data-score-target]")).find((el) => el.getBoundingClientRect().width > 0);
      if (textRef.current) stops.push(animate(textRef.current, { opacity: 0, y: -8 }, { duration: 0.4 }));
      if (skipBtn.current) stops.push(animate(skipBtn.current, { opacity: 0 }, { duration: 0.25 }));
      if (bgRef.current) stops.push(animate(bgRef.current, { opacity: 0 }, { duration: 0.6, delay: 0.35 }));
      if (logo && target) {
        const a = logo.getBoundingClientRect();
        const b = target.getBoundingClientRect();
        const dx = b.left + b.width / 2 - (a.left + a.width / 2);
        const dy = b.top + b.height / 2 - (a.top + a.height / 2);
        stops.push(animate(logo, { x: dx, y: dy, scale: b.width / a.width }, { duration: 0.85, ease: EASE }));
        // the brand mark underneath takes over from the travelling copy
        at(880, () => rootRef.current && stops.push(animate(rootRef.current, { opacity: 0 }, { duration: 0.22 })));
        at(1120, end);
      } else {
        if (rootRef.current) stops.push(animate(rootRef.current, { opacity: 0 }, { duration: 0.5 }));
        at(550, end);
      }
    });

    // hard cap: the intro can never hold the page hostage
    at(4200, end);

    skipRef.current = () => {
      if (ended) return;
      teardown();
      if (rootRef.current) animate(rootRef.current, { opacity: 0 }, { duration: 0.18 });
      window.setTimeout(end, 200);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skipRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      // Strict-mode safe: stop timers and animations without marking the intro as seen.
      ended = true;
      teardown();
    };
  }, [finish]);

  const [first, ...rest] = profile.name.toUpperCase().split(" ");

  return (
    <div ref={rootRef} className="intro-overlay fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label={`Welcome`}>
      <div ref={bgRef} className="light-shaft absolute inset-0 bg-ink-950" />
      <div className="relative grid h-full w-full place-items-center px-6">
        <div className="flex flex-col items-center text-center">
          <div ref={logoRef} className="will-change-transform">
            <span className="app-tile grid place-items-center" style={{ width: 120, height: 120, borderRadius: 36 }}>
              <SCore size={74} mode="draw" drawDuration={1} glow={false} />
            </span>
          </div>
          <div ref={textRef} className="mt-10 flex flex-col items-center">
            <h1 className="display text-[clamp(2.2rem,8vw,5rem)] uppercase leading-[0.95] tracking-[0.02em]">
              <span ref={line1} className="block" style={{ clipPath: "inset(0 100% 0 0)" }}>{first}</span>
              <span ref={line2} className="gradient-text block" style={{ clipPath: "inset(0 100% 0 0)" }}>{rest.join(" ")}</span>
            </h1>
            <p ref={sub} className="mt-6 font-mono text-[0.7rem] uppercase text-muted sm:text-xs" style={{ opacity: 0, letterSpacing: "0.4em" }}>
              {profile.subtitle}
            </p>
          </div>
        </div>
        <button
          ref={skipBtn}
          type="button"
          onClick={() => skipRef.current()}
          className="absolute bottom-8 right-6 rounded-full border border-line-strong px-4 py-2 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted transition-colors hover:text-fg sm:right-10"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
}
