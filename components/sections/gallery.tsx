"use client";

import { useState } from "react";
import Image from "next/image";
import { Aperture, PenTool, UserRound } from "lucide-react";
import { ViewFrame } from "@/components/shell/view-frame";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { approvedGallery } from "@/data/gallery";
import type { GalleryItem } from "@/data/schema";

const KINDS = [
  { id: "photography", label: "Photography", icon: Aperture },
  { id: "design", label: "Design experiments", icon: PenTool },
  { id: "personal", label: "Personal", icon: UserRound },
] as const;

export function GallerySection() {
  const [open, setOpen] = useState<GalleryItem | null>(null);
  return (
    <ViewFrame id="gallery" eyebrow="Gallery" title="Photos" lead="Some pictures I've taken.">
      {approvedGallery.length ? (
        <>
          <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4">
            {approvedGallery.map((g) => (
              <li key={g.id} className="break-inside-avoid">
                <button onClick={() => setOpen(g)} className="group relative block w-full overflow-hidden rounded-2xl border border-line">
                  <Image src={g.src} alt={g.alt} width={g.width} height={g.height} sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 100vw" className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]" />
                </button>
              </li>
            ))}
          </ul>
          <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
            <DialogContent className="max-w-4xl" aria-describedby="gallery-desc">
              {open && (
                <figure>
                  <Image src={open.src} alt={open.alt} width={open.width} height={open.height} sizes="90vw" className="h-auto max-h-[70dvh] w-full rounded-xl object-contain" />
                  <DialogTitle className="mt-4 text-fg">{open.caption ?? open.alt}</DialogTitle>
                  <DialogDescription id="gallery-desc" className="sr-only">{open.alt}</DialogDescription>
                </figure>
              )}
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-3">
            {KINDS.map(({ id, label, icon: Icon }) => (
              <li key={id} className="flex aspect-[4/5] flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-white/[0.015] p-6 text-center">
                <Icon className="size-6 text-faint" strokeWidth={1.4} />
                <p className="mt-4 text-fg">{label}</p>
                <p className="mt-1 text-sm text-faint">Nothing published yet</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-muted">Nothing here yet.</p>
        </>
      )}
    </ViewFrame>
  );
}
