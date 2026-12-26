"use client";

import { useState } from "react";
import { mailtoLink, type Inquiry } from "@/lib/ask/draft";

interface Props {
  initial: Inquiry;
  museumName: string;
  shortName: string;
  contactSource: string;
}

const BUTTON = "inline-flex items-center rounded-full px-5 py-3 font-medium";

export function AskMuseumDraft({ initial, museumName, shortName, contactSource }: Props) {
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState(initial.body);
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const current: Inquiry = { ...initial, body };
  const href = mailtoLink(current);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${initial.subject}\n\n${body}`);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <section aria-labelledby="ask-museum" className="rounded-xl bg-card px-5 py-5 shadow-soft max-w-3xl">
      <h2 id="ask-museum" className="font-serif text-2xl">Ask the museum</h2>
      <p className="mt-1 text-ink-soft text-sm">
        I wrote a short, polite question for you. It quotes the museum&apos;s own lines. Read it, change it, then send it
        yourself. This site sends nothing.
      </p>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className={`${BUTTON} mt-4 bg-accent text-white hover:bg-[#55231f]`}>
          Ask the museum
        </button>
      ) : (
        <div className="mt-4 space-y-3">
          <p className="text-sm">
            To:{" "}
            {initial.to ? (
              <strong className="font-semibold">{initial.to}</strong>
            ) : (
              <span>
                {museumName} does not publish a provenance email address that I could find. Use the contact page:{" "}
                <a className="underline" href={contactSource}>{shortName} website</a>. You can still copy the question below.
              </span>
            )}
          </p>
          <label className="block text-sm font-medium" htmlFor="ask-body">Your message (you can edit it)</label>
          <textarea
            id="ask-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={14}
            className="w-full rounded-lg bg-paper-deep p-3 text-base"
          />
          <div className="flex flex-wrap gap-3">
            {initial.to && !href && (
              <p className="text-sm">This message is too long for an email link. Copy it and paste it into your email.</p>
            )}
            {href && (
              <a href={href} className={`${BUTTON} bg-accent text-white hover:bg-[#55231f]`}>Open in my email app</a>
            )}
            <button type="button" onClick={copy} className={`${BUTTON} bg-paper-deep`}>Copy the message</button>
          </div>
          <p role="status" className="text-sm">
            {copied === "yes" && "Copied."}
            {copied === "failed" && "Could not copy. Select the text above and copy it yourself."}
          </p>
          {initial.to && (
            <p className="text-sm text-ink-soft">
              Address from <a className="underline" href={contactSource}>where {shortName} publishes it</a>.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
