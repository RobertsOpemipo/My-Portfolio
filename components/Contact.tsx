"use client";
import { useId, useState } from "react";
import { profile } from "@/lib/profile";
import { SectionHeading } from "./SectionHeading";
import { IconCheck, IconGithub } from "./Icons";

type Field = "name" | "email" | "topic" | "message";
type Errors = Partial<Record<Field, string>>;

function validate(v: Record<Field, string>): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "That email doesn't look right. Check for typos, e.g. name@example.com.";
  if (!v.topic) e.topic = "Choose what this is about.";
  if (v.message.trim().length < 20) e.message = `Tell me a bit more (${Math.max(0, 20 - v.message.trim().length)} more characters).`;
  return e;
}

export function Contact() {
  const uid = useId();
  const [v, setV] = useState<Record<Field, string>>({ name: "", email: "", topic: "", message: "" });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const errors = validate(v);
  const show = (f: Field) => touched[f] && errors[f];

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ name: true, email: true, topic: true, message: true });
    const first = (Object.keys(errors) as Field[])[0];
    if (first) { document.getElementById(`${uid}-${first}`)?.focus(); return; }
    if (!profile.email) return;
    setStatus("sending");
    const body = `${v.message}\n\nFrom: ${v.name} <${v.email}>`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`[Portfolio] ${v.topic}`)}&body=${encodeURIComponent(body)}`;
    setTimeout(() => setStatus("sent"), 600);
  };

  const input = "w-full rounded-control border bg-elev px-4 text-base transition-colors focus:outline-none focus:border-accent";
  const ring = (f: Field) => (show(f) ? "border-red-500" : "border-line");

  const F = ({ f, label, children, hint }: { f: Field; label: string; children: React.ReactNode; hint?: string }) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${uid}-${f}`} className="text-sm font-semibold">{label}</label>
      {children}
      {show(f) ? (
        <p id={`${uid}-${f}-err`} className="text-sm text-red-600 dark:text-red-400" role="alert">{errors[f]}</p>
      ) : hint ? <p id={`${uid}-${f}-hint`} className="text-sm text-muted">{hint}</p> : null}
    </div>
  );
  const aria = (f: Field, hasHint = false) => ({
    id: `${uid}-${f}`,
    "aria-invalid": !!show(f),
    "aria-describedby": show(f) ? `${uid}-${f}-err` : hasHint ? `${uid}-${f}-hint` : undefined,
    onBlur: () => setTouched((t) => ({ ...t, [f]: true })),
  });

  return (
    <section id="contact" aria-labelledby="contact-title" className="section-y cv-auto">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading id="contact-title" kicker="Contact" title="Let's work together"
            intro="Freelance, full-time or a church or community project: tell me what you're working on and I'll reply within two working days." />
          <ul className="flex flex-col gap-2">
            {profile.socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent-ink underline-offset-4 hover:underline">
                  <IconGithub size={18} /> {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          {status === "sent" ? (
            <div role="status" className="grid place-items-center gap-3 rounded-card border border-line bg-elev p-10 text-center shadow-e2">
              <span className="grid size-14 place-items-center rounded-full bg-accent text-accent-fg"><IconCheck size={28} /></span>
              <p className="text-[length:var(--text-step-1)] font-semibold">Your email app should be open</p>
              <p className="text-muted">Press send there and I&apos;ll get your message. Nothing opened? Email me directly at {profile.email}.</p>
              <button onClick={() => setStatus("idle")} className="min-h-11 rounded-control border border-line px-5 font-semibold">Write another message</button>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="grid gap-5 rounded-card border border-line bg-elev p-5 shadow-e2 sm:grid-cols-2 md:p-8 soft:shadow-none">
              {F({ f: "name", label: "Your name", children: (
                <input {...aria("name")} className={`${input} ${ring("name")} h-12`} autoComplete="name" value={v.name}
                  onChange={(e) => setV({ ...v, name: e.target.value })} />) })}
              {F({ f: "email", label: "Email", children: (
                <input {...aria("email")} type="email" inputMode="email" autoComplete="email" autoCapitalize="off" spellCheck={false}
                  className={`${input} ${ring("email")} h-12`} value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />) })}
              <div className="sm:col-span-2">
                {F({ f: "topic", label: "What's it about?", children: (
                  <select {...aria("topic")} className={`${input} ${ring("topic")} h-12`} value={v.topic} onChange={(e) => setV({ ...v, topic: e.target.value })}>
                    <option value="">Choose one</option>
                    <option>Freelance project</option>
                    <option>Full-time role</option>
                    <option>Church or community project</option>
                    <option>Just saying hi</option>
                  </select>) })}
              </div>
              <div className="sm:col-span-2">
                {F({ f: "message", label: "Message", hint: "At least 20 characters. Links welcome.", children: (
                  <textarea {...aria("message", true)} rows={5} className={`${input} ${ring("message")} min-h-32 py-3`} value={v.message}
                    onChange={(e) => setV({ ...v, message: e.target.value })} />) })}
              </div>
              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted">This opens your email app with the message ready to send.</p>
                <button type="submit" disabled={status === "sending"} aria-busy={status === "sending"}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-accent px-7 font-semibold text-accent-fg shadow-e2 transition-transform active:scale-[0.97] disabled:opacity-60">
                  {status === "sending" ? <><span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" /> Opening…</> : "Send message"}
                </button>
              </div>
              {!profile.email && (
                <p className="text-sm text-muted sm:col-span-2" role="note">
                  Email isn&apos;t set up yet. Reach me on{" "}
                  <a className="font-semibold text-accent-ink underline" href={profile.socials[0].href}>GitHub</a> for now.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
