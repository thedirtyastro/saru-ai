"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * S-Core: an abstract geometric S built from two stadium turns and a glowing core node.
 * One component, five jobs: logo, favicon source (see app/icon.svg), loader, chat avatar, brand mark.
 */
export const S_CORE_PATH = "M48 14 H24 A9 9 0 0 0 24 32 H40 A9 9 0 0 1 40 50 H16";

type Props = {
  size?: number;
  /** "draw" strokes the S in once, "pulse" breathes the core, "none" is static. */
  mode?: "none" | "draw" | "pulse";
  glow?: boolean;
  className?: string;
  title?: string;
  /** Used by the intro so the draw can be orchestrated from outside. */
  drawDuration?: number;
};

export function SCore({ size = 32, mode = "none", glow = true, className, title, drawDuration = 1.1 }: Props) {
  const uid = useId().replace(/:/g, "");
  const grad = `sc-g-${uid}`;
  const blur = `sc-b-${uid}`;
  const decorative = !title;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={cn("shrink-0 overflow-visible", className)}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={title}
    >
      <defs>
        <linearGradient id={grad} x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9c9c4" />
        </linearGradient>
        <filter id={blur} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>

      {glow && (
        <path d={S_CORE_PATH} stroke={`url(#${grad})`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.38" filter={`url(#${blur})`} />
      )}

      {mode === "draw" ? (
        <motion.path
          d={S_CORE_PATH}
          stroke={`url(#${grad})`}
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: drawDuration, ease: [0.65, 0, 0.35, 1] }}
        />
      ) : (
        <path d={S_CORE_PATH} stroke={`url(#${grad})`} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      )}

      {/* the core: where the two turns meet */}
      <circle cx="32" cy="32" r="2.6" fill="#ffffff" className={mode === "pulse" ? "core-breathe" : undefined} />
    </svg>
  );
}

/** The S-Core inside a glass app tile, used wherever the brand appears as an "app". */
export function AppTile({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <span className={cn("app-tile grid shrink-0 place-items-center", className)} style={{ width: size, height: size, borderRadius: size * 0.3 }}>
      <SCore size={Math.round(size * 0.62)} glow={false} />
    </span>
  );
}

/** Brand lockup used in the sidebar and mobile header. The tile is the intro's landing target. */
export function SCoreMark({ size = 34, label = true }: { size?: number; label?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span data-score-target className="inline-flex">
        <AppTile size={size} />
      </span>
      {label && (
        <span className="leading-none">
          <span className="block whitespace-nowrap text-[0.95rem] font-medium tracking-[-0.01em] text-fg">Saruk</span>
        </span>
      )}
    </span>
  );
}

/** The assistant's presence: a glass orb lit from inside. It turns faster while the assistant works. */
export function Orb({ size = 36, busy = false, className }: { size?: number; busy?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" data-busy={busy} className={cn("orb inline-block shrink-0", size < 48 && "orb-sm", className)} style={{ width: size, height: size }}>
      <span className="orb-body">
        <span className="orb-swirl" />
        <span className="orb-ribbon" />
        <span className="orb-shine" />
      </span>
    </span>
  );
}
