"use client";

import { ArrowUp, FileText, RotateCcw, Square } from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { Disclosure } from "@/components/shared/chapter";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────── types */

interface Source {
  n: number;
  title: string;
  heading?: string;
  url?: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  error?: string;
  pending?: boolean;
}

const MAX_CHARS = 800;

const SUGGESTIONS = [
  "What battery is in the station, and is it live now?",
  "Did the fault model pass its own test?",
  "How fast is TREND-W on the Raspberry Pi?",
  "How were the sensors calibrated?",
  "المحطة شغالة دلوقتي؟ والجهد كام؟",
  "الموديل بيعرف عمر البطارية الباقي إزاي؟",
  "مين عمل المشروع؟",
  "ليه الموديل مش شغال live على الـ Pi؟",
];

const KNOWS = [
  "Our paper (all sections except the reference list)",
  "Every page of this website",
  "The final RUL reports, the Fault-ID v3/v4 criteria and the dataset notes",
  "The Fault-ID v4 result tables",
  "The cloud database layout",
  "The station right now: Live or Offline and the newest reading",
];

/* ──────────────────────────────────────────────────────────────── page */

export function AssistantChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  // keep the newest message in view while an answer streams in
  const last = messages.at(-1);
  useEffect(() => {
    if (!messages.length) return;
    const el = logRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages.length, last?.content]);

  // stop a running answer when leaving the page
  useEffect(() => () => abortRef.current?.abort(), []);

  async function ask(question: string) {
    const q = question.trim().slice(0, MAX_CHARS);
    if (!q || busy) return;
    const history = messages
      .filter((m) => !m.error && m.content)
      .map((m) => ({ role: m.role, content: m.content }));
    setDraft("");
    setBusy(true);
    setMessages((ms) => [
      ...ms,
      { role: "user", content: q },
      { role: "assistant", content: "", pending: true },
    ]);
    const patch = (fn: (m: Message) => Message) =>
      setMessages((ms) => [...ms.slice(0, -1), fn(ms[ms.length - 1])]);

    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: [...history, { role: "user", content: q }] }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? "The assistant is not available right now.");
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const raw = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (!raw.trim()) continue;
          const ev = JSON.parse(raw) as
            | { t: "sources"; sources: Source[] }
            | { t: "text"; v: string }
            | { t: "done" }
            | { t: "error"; message: string };
          if (ev.t === "sources") patch((m) => ({ ...m, sources: ev.sources }));
          else if (ev.t === "text") patch((m) => ({ ...m, content: m.content + ev.v }));
          else if (ev.t === "error") patch((m) => ({ ...m, error: ev.message }));
        }
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        patch((m) => ({ ...m, error: (e as Error).message }));
      }
    } finally {
      patch((m) => ({ ...m, pending: false }));
      setBusy(false);
      abortRef.current = null;
      // back to the input on desktop only: on phones it would pop the keyboard up
      if (window.matchMedia("(pointer: fine)").matches) {
        inputRef.current?.focus({ preventScroll: true });
      }
    }
  }

  function retry() {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    setMessages((ms) => ms.slice(0, -2));
    void ask(lastUser.content);
  }

  return (
    <div className="mx-auto w-full max-w-4xl pt-8 lg:pt-10">
      <div>
        <div className="flex h-[calc(100dvh-15rem)] min-h-[26rem] flex-col overflow-hidden rounded-2xl bg-paper-card ring-1 ring-paper-line md:h-[calc(100dvh-20.5rem)]">
          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label="Conversation"
            className="flex flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6"
          >
            {messages.length === 0 ? (
              <Suggestions onPick={(q) => void ask(q)} />
            ) : (
              messages.map((m, i) =>
                m.role === "user" ? (
                  <UserBubble key={i} text={m.content} />
                ) : (
                  <Answer key={i} m={m} onRetry={i === messages.length - 1 ? retry : undefined} />
                ),
              )
            )}
          </div>

          <Composer
            value={draft}
            onChange={setDraft}
            onSend={() => void ask(draft)}
            onStop={() => abortRef.current?.abort()}
            onClear={messages.length && !busy ? () => setMessages([]) : undefined}
            busy={busy}
            inputRef={inputRef}
          />
        </div>

        <p className="mt-4 max-w-3xl text-xs leading-relaxed text-paper-subtle">
          AI can be wrong: check the source under each answer. Questions are sent to Google Gemini
          to write the answer, so please don&apos;t type personal information.
        </p>

        <Disclosure
          title="What it knows"
          hint="The documents it may answer from"
          className="mt-6 mb-10"
        >
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-paper-ink">
            {KNOWS.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-paper-muted">
            For each question it finds the closest passages in these documents and answers from them
            only, with numbered sources. Anything else gets &ldquo;I don&apos;t know&rdquo;.
          </p>
        </Disclosure>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────── parts */

function Suggestions({ onPick }: { onPick: (q: string) => void }) {
  return (
    <div className="my-auto">
      <p className="text-sm text-paper-muted">Try one of these, or type your own question.</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {SUGGESTIONS.map((q) => (
          <li key={q}>
            <button
              type="button"
              dir="auto"
              onClick={() => onPick(q)}
              className="min-h-11 rounded-pill bg-paper-alt px-4 py-2 text-left text-sm text-paper-ink ring-1 ring-paper-line transition-colors hover:bg-paper focus-visible:ring-2 focus-visible:ring-focus"
            >
              {q}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <p
        dir="auto"
        className="max-w-[85%] rounded-2xl rounded-br-md bg-charcoal px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap text-on-charcoal dark:bg-paper-ink dark:text-paper"
      >
        {text}
      </p>
    </div>
  );
}

function Answer({ m, onRetry }: { m: Message; onRetry?: () => void }) {
  const cited = citedNumbers(m.content);
  const sources = (m.sources ?? []).filter((s) => cited.includes(s.n));
  sources.sort((a, b) => cited.indexOf(a.n) - cited.indexOf(b.n));
  return (
    <div className="max-w-3xl">
      {m.content ? (
        <div dir="auto" className="space-y-3 text-[15px] leading-relaxed text-paper-ink">
          <Markdown text={m.content} />
        </div>
      ) : m.pending ? (
        <p className="text-sm text-paper-muted motion-safe:animate-pulse">
          Searching the project&apos;s documents…
        </p>
      ) : null}

      {m.error && (
        <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-terracotta">
          {m.error}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-pill px-3 text-paper-ink ring-1 ring-paper-line hover:bg-paper-alt focus-visible:ring-2 focus-visible:ring-focus"
            >
              <RotateCcw aria-hidden className="size-4" strokeWidth={1.75} />
              Try again
            </button>
          )}
        </p>
      )}

      {!m.pending && sources.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-medium text-paper-muted">Sources</p>
          <ol className="mt-1.5 flex flex-wrap gap-2">
            {sources.map((s) => (
              <li key={s.n} className="max-w-full min-w-0">
                <SourceChip s={s} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function SourceChip({ s }: { s: Source }) {
  const label = (
    <>
      <span className="num text-olive">[{s.n}]</span>
      <span className="min-w-0 truncate">
        {s.title}
        {s.heading ? ` · ${s.heading}` : ""}
      </span>
    </>
  );
  const cls =
    "inline-flex max-w-full items-center sm:max-w-[26rem] gap-1.5 rounded-pill bg-paper-alt px-3 py-1.5 text-xs text-paper-ink ring-1 ring-paper-line";
  if (!s.url) {
    return (
      <span className={cls} title={s.title}>
        <FileText aria-hidden className="size-3.5 shrink-0 text-paper-muted" strokeWidth={1.75} />
        {label}
      </span>
    );
  }
  const external = s.url.endsWith(".pdf");
  return (
    <Link
      href={s.url}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
      className={cn(cls, "min-h-8 hover:bg-paper focus-visible:ring-2 focus-visible:ring-focus")}
      title={s.title}
    >
      <FileText aria-hidden className="size-3.5 shrink-0 text-paper-muted" strokeWidth={1.75} />
      {label}
    </Link>
  );
}

function Composer({
  value,
  onChange,
  onSend,
  onStop,
  onClear,
  busy,
  inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onStop: () => void;
  onClear?: () => void;
  busy: boolean;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const left = MAX_CHARS - value.length;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
      className="border-t border-paper-line bg-paper-card p-3 sm:p-4"
    >
      <div className="flex items-end gap-2">
        <label className="sr-only" htmlFor="assistant-input">
          Your question
        </label>
        <textarea
          id="assistant-input"
          ref={inputRef}
          dir="auto"
          rows={1}
          maxLength={MAX_CHARS}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              onSend();
            }
          }}
          placeholder="Ask about the station, the models or the results · اسأل عن المشروع"
          className="field-sizing-content max-h-40 min-h-11 flex-1 resize-none rounded-xl bg-paper px-4 py-2.5 text-[15px] leading-relaxed text-paper-ink ring-1 ring-paper-line placeholder:text-paper-subtle focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
        />
        {busy ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop the answer"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-paper-alt text-paper-ink ring-1 ring-paper-line hover:bg-paper focus-visible:ring-2 focus-visible:ring-focus"
          >
            <Square aria-hidden className="size-4" strokeWidth={2} fill="currentColor" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim()}
            aria-label="Send question"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-charcoal text-on-charcoal transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-40 dark:bg-paper-ink dark:text-paper"
          >
            <ArrowUp aria-hidden className="size-5" strokeWidth={2} />
          </button>
        )}
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 px-1 text-xs text-paper-subtle">
        <span>Enter sends · Shift + Enter for a new line</span>
        <span className="flex items-center gap-3">
          {left < 100 && <span className="num">{left} left</span>}
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              className="min-h-8 rounded-pill px-2 text-paper-muted hover:text-paper-ink focus-visible:ring-2 focus-visible:ring-focus"
            >
              Clear chat
            </button>
          )}
        </span>
      </div>
    </form>
  );
}

/* ──────────────────────────────────────────────────────────────── tiny Markdown */

/** Numbers cited as [2] or [2, 5], in order of first use. */
function citedNumbers(text: string) {
  const out: number[] = [];
  for (const m of text.matchAll(/\[(\d+(?:\s*,\s*\d+)*)\]/g)) {
    for (const n of m[1].split(",").map((x) => Number(x.trim()))) if (!out.includes(n)) out.push(n);
  }
  return out;
}

/** Paragraphs, bullet and numbered lists, **bold**, `code` and [n] citations. No HTML. */
function Markdown({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, bi) => {
        const lines = block.split("\n").filter((l) => l.trim());
        if (!lines.length) return null;
        const bullets = lines.every((l) => /^\s*[-*•]\s+/.test(l));
        const numbered = lines.every((l) => /^\s*\d+[.)]\s+/.test(l));
        if (bullets || numbered) {
          const Tag = numbered ? "ol" : "ul";
          return (
            <Tag
              key={bi}
              className={cn("space-y-1.5 ps-5", numbered ? "list-decimal" : "list-disc")}
            >
              {lines.map((l, li) => (
                <li key={li}>
                  <Inline text={l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "")} />
                </li>
              ))}
            </Tag>
          );
        }
        // a paragraph followed by a list in the same block
        const firstList = lines.findIndex((l) => /^\s*[-*•]\s+/.test(l));
        if (firstList > 0 && lines.slice(firstList).every((l) => /^\s*[-*•]\s+/.test(l))) {
          return (
            <Fragment key={bi}>
              <p>
                <Inline text={lines.slice(0, firstList).join(" ")} />
              </p>
              <ul className="list-disc space-y-1.5 ps-5">
                {lines.slice(firstList).map((l, li) => (
                  <li key={li}>
                    <Inline text={l.replace(/^\s*[-*•]\s+/, "")} />
                  </li>
                ))}
              </ul>
            </Fragment>
          );
        }
        return (
          <p key={bi}>
            <Inline text={lines.map((l) => l.replace(/^#+\s+/, "")).join(" ")} />
          </p>
        );
      })}
    </>
  );
}

function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[\d+(?:\s*,\s*\d+)*\])/g);
  return (
    <>
      {parts.map((p, i) => {
        if (/^\*\*[^*]+\*\*$/.test(p)) {
          return (
            <strong key={i} className="font-semibold">
              {p.slice(2, -2)}
            </strong>
          );
        }
        if (/^`[^`]+`$/.test(p)) {
          return (
            <code key={i} className="rounded bg-paper-alt px-1 py-0.5 font-mono text-[0.9em]">
              {p.slice(1, -1)}
            </code>
          );
        }
        if (/^\[\d+(?:\s*,\s*\d+)*\]$/.test(p)) {
          return (
            <sup key={i} className="num ms-0.5 text-[0.7em] text-olive">
              {p}
            </sup>
          );
        }
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}
