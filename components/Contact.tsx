"use client";
import { useState } from "react";
import { profile } from "@/lib/profile";

/** The email address is the call to action. One click opens mail; the button copies it. */
export function Contact() {
  const [copied, setCopied] = useState(false);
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
    <section id="contact" aria-labelledby="contact-title" className="cv-auto shell pb-[var(--section-y)]">
      <div className="border-t border-line pt-10">
        <h2 id="contact-title" className="text-graphite">Have something in mind? Write to me.</h2>
        <a href={`mailto:${profile.email}`}
          className="semi-wide mt-4 block break-words text-[length:var(--text-mail)] font-semibold leading-[1.05] tracking-[-0.03em]">
          <span className="link [background-size:0%_0.06em] hover:[background-size:100%_0.06em]">{profile.email}</span>
        </a>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button onClick={copy}
            className="inline-flex min-h-12 items-center rounded-full border border-control px-6 font-medium transition-colors hover:border-ink">
            {copied ? "Copied to clipboard" : "Copy email address"}
          </button>
          <span role="status" className="sr-only">{copied ? "Email address copied" : ""}</span>
          <p className="text-graphite">I reply within two working days.</p>
        </div>
      </div>
    </section>
  );
}
