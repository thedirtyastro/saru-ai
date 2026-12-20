import Link from "next/link";
import { SCore } from "@/components/brand/s-core";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-ink-950 p-6 text-center">
      <div className="max-w-md">
        <SCore size={56} className="mx-auto" />
        <p className="eyebrow mt-8">404</p>
        <h1 className="display mt-2 text-6xl">Nothing lives here.</h1>
        <p className="mt-4 text-muted">There&apos;s nothing at this address.</p>
        <Link href="/" className="mt-8 inline-flex h-11 items-center rounded-xl border border-line-strong px-5 text-sm hover:bg-white/5">
          Back to the assistant
        </Link>
      </div>
    </main>
  );
}
