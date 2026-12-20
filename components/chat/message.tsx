"use client";

import { memo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy } from "lucide-react";
import { isTextUIPart, type UIMessage } from "ai";
import { SCore } from "@/components/brand/s-core";
import { ProjectMini } from "./project-mini";
import { parseAssistantText } from "./parse";
import { projectBySlug } from "@/data/projects";
import { suggestedQuestions } from "@/data/faq";
import { cn } from "@/lib/utils";

export const messageText = (m: UIMessage) => m.parts.filter(isTextUIPart).map((p) => p.text).join("");

function Avatar({ busy }: { busy?: boolean }) {
  return (
    <span aria-hidden="true" className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-line-strong bg-ink-850", busy && "animate-pulse")}>
      <SCore size={14} glow={false} />
    </span>
  );
}

export function Thinking() {
  return (
    <div className="flex items-center gap-3" role="status" aria-label="Assistant is thinking">
      <Avatar busy />
      <span className="text-[0.95rem] text-faint" aria-hidden="true">Looking that up…</span>
    </div>
  );
}

export function UserMessage({ message }: { message: UIMessage }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[88%] whitespace-pre-wrap break-words rounded-2xl bg-white/[0.07] px-4 py-2.5 text-[0.97rem] sm:max-w-[80%]">{messageText(message)}</p>
    </div>
  );
}

type Props = {
  message: UIMessage;
  streaming: boolean;
  isLast: boolean;
  asked: string[];
  onFollowup: (q: string) => void;
  onRetry?: () => void;
};

function AssistantMessageImpl({ message, streaming, isLast, asked, onFollowup }: Props) {
  const [copied, setCopied] = useState(false);
  const parsed = parseAssistantText(messageText(message));
  const projects = parsed.projects.map(projectBySlug).filter((p): p is NonNullable<typeof p> => !!p).slice(0, 4);
  if (!parsed.markdown && streaming) return <Thinking />;

  const followups = (parsed.followups.length ? parsed.followups : suggestedQuestions.filter((q) => !asked.includes(q))).filter((q) => !asked.includes(q)).slice(0, 2);

  async function copy() {
    try {
      await navigator.clipboard.writeText(parsed.markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  }

  return (
    <div className="group flex gap-3">
      <Avatar busy={streaming} />
      <div className="min-w-0 flex-1">
        <div className={cn("md text-[0.98rem] leading-relaxed", streaming && "stream-caret")}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children }) => {
                const external = !!href && /^https?:/.test(href);
                return <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>;
              },
            }}
          >
            {parsed.markdown}
          </ReactMarkdown>
        </div>

        {!streaming && projects.length > 0 && (
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {projects.map((p) => <li key={p.slug}><ProjectMini project={p} /></li>)}
          </ul>
        )}

        {!streaming && (
          <button onClick={copy} aria-label={copied ? "Copied" : "Copy answer"} className="-ml-2 mt-1 inline-flex size-9 items-center justify-center rounded-lg text-faint transition-[opacity,color] hover:text-fg focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
            {copied ? <Check className="size-3.5 text-ok" /> : <Copy className="size-3.5" />}
          </button>
        )}

        {!streaming && isLast && followups.length > 0 && (
          <div className="mt-2">
            <ul className="flex flex-wrap gap-2" aria-label="Related questions">
              {followups.map((q) => (
                <li key={q}>
                  <button onClick={() => onFollowup(q)} className="min-h-9 rounded-full border border-line px-3.5 py-1.5 text-left text-[0.84rem] text-muted transition-colors hover:border-line-strong hover:text-fg">
                    {q}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export const AssistantMessage = memo(AssistantMessageImpl);
