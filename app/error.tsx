"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { SCore } from "@/components/brand/s-core";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="grid min-h-dvh place-items-center bg-ink-950 p-6 text-center">
      <div className="max-w-md">
        <SCore size={56} className="mx-auto" />
        <h1 className="display mt-8 text-5xl">Something went sideways.</h1>
        <p className="mt-4 text-muted">The page hit an unexpected error. Your data is fine. Try again, and if it keeps happening, reload the tab.</p>
        <Button onClick={reset} className="mt-8" variant="glass">
          <RotateCcw /> Try again
        </Button>
      </div>
    </main>
  );
}
