"use client";
import { useState } from "react";
import { profile } from "@/lib/profile";
import { Rise, Roll, Up } from "./motion/Text";
import { useScramble } from "./motion/useScramble";

/** The email address is the call to action. One click opens mail; the button copies it. */
export function Contact() {
  const [copied, setCopied] = useState(false);
  const label = useScramble(copied ? "Copied to clipboard" : "Copy email address");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };
  return (
    <section id="contact" aria-labelledby="contact-title" className="shell pb-[var(--section-y)]">
      <div className="border-t border-line pt-10">
        <Rise as="h2" id="contact-title" text="Have something in mind? Write to me." className="block text-graphite" />
        <a href={`mailto:${profile.email}`} data-cursor="Write"
          className="semi-wide roll-host mt-4 block text-[length:var(--text-mail)] font-semibold leading-[1.05] tracking-[-0.03em]">
          <Up as="span" delay={150} className="block"><Roll text={profile.email} /></Up>
        </a>
        <Up delay={250} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button onClick={copy}
            className="inline-flex min-h-12 items-center rounded-full border border-control px-6 font-medium transition-colors hover:border-ink">
            <span aria-hidden="true" className="tabular-nums">{label}</span>
            <span className="sr-only">Copy email address</span>
          </button>
          <span role="status" className="sr-only">{copied ? "Email address copied" : ""}</span>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer"
            className="roll-host inline-flex min-h-12 items-center rounded-full border border-control px-6 font-medium transition-colors hover:border-ink">
            <Roll text="LinkedIn" /><span className="sr-only"> (opens in a new tab)</span>
          </a>
          <p className="text-graphite">I reply within two working days.</p>
        </Up>
      </div>
    </section>
  );
}
