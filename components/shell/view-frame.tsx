import { cn } from "@/lib/utils";

/** Consistent page frame for every non-chat view. */
export function ViewFrame({ id, eyebrow, title, lead, children, className }: { id: string; eyebrow: string; title: string; lead?: string; children: React.ReactNode; className?: string }) {
  return (
    <div id={`view-${id}`} role="region" aria-label={title} tabIndex={0} className="thin-scroll h-full overflow-y-auto focus-visible:outline-offset-[-3px]">
      <div className={cn("mx-auto w-full max-w-5xl px-5 pb-24 pt-8 sm:px-8 lg:px-12 lg:pt-14", className)}>
        <header className="mb-10 max-w-2xl lg:mb-14">
          <p className="text-sm text-faint">{eyebrow}</p>
          <h1 tabIndex={-1} className="display mt-2 text-[clamp(2.2rem,5vw,3.4rem)] focus:outline-none">{title}</h1>
          {lead && <p className="mt-5 text-[1.02rem] leading-relaxed text-muted">{lead}</p>}
        </header>
        {children}
      </div>
    </div>
  );
}

/** Designed empty state for content that has not been published yet. */
export function Pending({ title = "Not shared yet", children, className, bare = false }: { title?: string; children?: React.ReactNode; className?: string; bare?: boolean }) {
  if (bare) return <p className={cn("text-sm leading-relaxed text-faint", className)}>{children ?? title}</p>;
  return (
    <div className={cn("rounded-2xl border border-dashed border-line-strong bg-white/[0.02] p-5", className)}>
      <p className="font-mono text-[0.72rem] uppercase tracking-[0.14em] text-faint">{title}</p>
      {children && <p className="mt-2 text-sm leading-relaxed text-muted">{children}</p>}
    </div>
  );
}
