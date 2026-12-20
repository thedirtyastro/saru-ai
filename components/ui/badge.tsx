import { cn } from "@/lib/utils";

export function Badge({ className, tone = "default", ...props }: React.ComponentProps<"span"> & { tone?: "default" | "accent" | "warn" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[0.7rem] tracking-wide",
        tone === "default" && "border-line bg-white/[0.04] text-muted",
        tone === "accent" && "border-blue-400/35 bg-blue-400/10 text-blue-100",
        tone === "warn" && "border-amber-400/30 bg-amber-400/10 text-amber-200",
        className,
      )}
      {...props}
    />
  );
}
