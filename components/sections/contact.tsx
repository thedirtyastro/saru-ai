"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Loader2, Mail, Send, TriangleAlert } from "lucide-react";
import { ViewFrame } from "@/components/shell/view-frame";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import { GithubIcon, LinkedinIcon } from "@/components/icons";
import { contactSchema } from "@/lib/schemas";
import { profile } from "@/data/profile";
import { linkById } from "@/data/social-links";

type Status = "idle" | "sending" | "sent" | "unavailable" | "error" | "limited";
type Errors = Partial<Record<"name" | "email" | "message", string>>;

export function ContactSection() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const li = linkById("linkedin")!, gh = linkById("github")!;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const values = { name: String(fd.get("name") ?? ""), email: String(fd.get("email") ?? ""), message: String(fd.get("message") ?? ""), website: String(fd.get("website") ?? "") };
    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      const next: Errors = {};
      for (const i of parsed.error.issues) {
        const k = i.path[0] as keyof Errors;
        if (k in { name: 1, email: 1, message: 1 }) next[k] ??= i.message;
      }
      setErrors(next);
      const first = (["name", "email", "message"] as const).find((k) => next[k]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (res.ok) {
        setStatus("sent");
        formRef.current?.reset();
      } else if (res.status === 503) {
        // No inbox configured on this deployment: hand the message to the visitor's own mail app instead.
        if (profile.email) {
          const subject = encodeURIComponent(`Hello from ${parsed.data.name}`);
          const body = encodeURIComponent(`${parsed.data.message}\n\n${parsed.data.name}\n${parsed.data.email}`);
          window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
        }
        setStatus("unavailable");
      }
      else if (res.status === 429) setStatus("limited");
      else if (res.status === 422) {
        const data = (await res.json()) as { fields?: Errors };
        setErrors(data.fields ?? {});
        setStatus("idle");
      } else setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  const err = (k: keyof Errors) => (errors[k] ? { "aria-invalid": true as const, "aria-describedby": `${k}-err` } : {});
  const fieldError = (k: keyof Errors) => (errors[k] ? <p id={`${k}-err`} className="mt-1.5 text-sm text-danger">{errors[k]}</p> : null);

  return (
    <ViewFrame id="contact" eyebrow="Contact" title="Get in touch" lead="Email is the fastest way to reach me. I'm open to full-time roles, and happy to hear about freelance work too.">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <ul className="space-y-3">
          {profile.email && (
            <li>
              <a href={`mailto:${profile.email}`} className="flex items-center gap-4 rounded-lg border border-line p-4 hover:border-line-strong">
                <Mail className="size-5 text-muted" />
                <span><span className="block text-sm text-faint">Email</span><span className="text-fg">{profile.email}</span></span>
              </a>
            </li>
          )}
          {[li, gh].map((l) => (
            <li key={l.id}>
              <a href={l.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-lg border border-line p-4 hover:border-line-strong">
                {l.id === "github" ? <GithubIcon className="size-5 text-muted" /> : <LinkedinIcon className="size-5 text-muted" />}
                <span><span className="block text-sm text-faint">{l.label}</span><span className="text-fg">{l.handle}</span></span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>

        <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5 rounded-lg border border-line p-6 sm:p-8" aria-label="Contact form">
          <div>
            <Label htmlFor="c-name">Your name</Label>
            <Input id="c-name" name="name" autoComplete="name" maxLength={80} {...err("name")} />
            {fieldError("name")}
          </div>
          <div>
            <Label htmlFor="c-email">Email</Label>
            <Input id="c-email" name="email" type="email" autoComplete="email" maxLength={120} {...err("email")} />
            {fieldError("email")}
          </div>
          <div>
            <Label htmlFor="c-message">Message</Label>
            <Textarea id="c-message" name="message" maxLength={2000} {...err("message")} />
            {fieldError("message")}
          </div>
          {/* honeypot */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" variant="gradient" size="lg" disabled={status === "sending"}>
              {status === "sending" ? <><Loader2 className="animate-spin" /> Sending</> : <><Send /> Send message</>}
            </Button>
            <p role="status" aria-live="polite" className="text-sm">
              {status === "sent" && <span className="inline-flex items-center gap-2 text-ok"><CheckCircle2 className="size-4" /> Sent. I&apos;ll get back to you soon.</span>}
              {status === "limited" && <span className="text-danger">Too many messages. Please wait a few minutes.</span>}
              {status === "error" && <span className="inline-flex items-center gap-2 text-danger"><TriangleAlert className="size-4" /> Couldn&apos;t send. Please try again, or email me directly.</span>}
            </p>
          </div>
          {status === "unavailable" && (
            <p role="status" className="text-sm text-muted">
              Your email app should have opened with the message ready to send. If it didn&apos;t, write to me at{" "}
              {profile.email ? <a className="text-fg underline underline-offset-4" href={`mailto:${profile.email}`}>{profile.email}</a> : <a className="text-fg underline underline-offset-4" href={li.url} target="_blank" rel="noopener noreferrer">LinkedIn</a>}.
            </p>
          )}
        </form>
      </div>
    </ViewFrame>
  );
}
