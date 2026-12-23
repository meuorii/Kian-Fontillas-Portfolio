"use client";

import { useRef, useState, type FormEvent } from "react";
import emailjs from "@emailjs/browser";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import ScrollEntrance from "@/components/site/ScrollEntrance";
import { emailAddress, socialLinks } from "@/data/site-links";

type Feedback = "idle" | "sending" | "success" | "error";

export default function ContactSection() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState<Feedback>("idle");
  const [copyStatus, setCopyStatus] = useState("");
  const [invalid, setInvalid] = useState({ email: false, message: false });
  const sending = useRef(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopyStatus("Email copied.");
    } catch {
      setCopyStatus("Couldn’t copy the email. You can select it above.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    if (!email.trim() || !message.trim()) {
      setInvalid({ email: !email.trim(), message: !message.trim() });
      setFeedback("error");
      return;
    }
    sending.current = true;
    setFeedback("sending");
    const templateParams = {
      user_email: email,
      message,
      first_letter: email.charAt(0).toUpperCase(),
      time: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
    };
    try {
      await emailjs.send(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
        templateParams,
        process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!
      );
      setEmail("");
      setMessage("");
      setFeedback("success");
    } catch {
      setFeedback("error");
    } finally {
      sending.current = false;
    }
  }

  const fieldClass = "motion-control mt-2 w-full rounded-md border border-border bg-surface px-3.5 py-3 text-base text-foreground placeholder:text-muted focus:border-focus aria-invalid:border-red-700 dark:aria-invalid:border-red-400";
  return (
    <section id="contact" aria-labelledby="contact-heading" className="border-t border-border py-14 sm:py-20 lg:py-24">
      <ScrollEntrance grouped initialDelay={160}>
        <div className="public-container grid gap-y-7 md:grid-cols-[2fr_3fr] md:gap-x-12 lg:gap-x-20">
          <div className="min-w-0">
            <div className="scroll-group" data-scroll-group="1">
              <h2 id="contact-heading" className="text-[clamp(1.8rem,3vw,2.5rem)] font-semibold tracking-[-0.035em]">Get in Touch</h2>
              <p className="mt-4 max-w-[42ch] leading-7 text-muted">For project inquiries, development opportunities, or collaborations, send me an email or use the form below.</p>
            </div>
            <div className="scroll-group" data-scroll-group="2">
              <a href={`mailto:${emailAddress}`} className="mt-5 block break-all font-medium underline decoration-border underline-offset-4 hover:decoration-focus">{emailAddress}</a>
              <button type="button" onClick={copyEmail} className="motion-control mt-2 inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-secondary">
                {copyStatus === "Email copied." ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} Copy Email
              </button>
              <p role="status" className="mt-1 text-sm text-muted">{copyStatus}</p>
            </div>
          </div>
          <form onSubmit={handleSubmit} data-scroll-group="3" className="scroll-group min-w-0 space-y-5 md:col-start-2 md:row-span-2 md:row-start-1">
            <div>
              <label htmlFor="contact-email" className="text-sm font-semibold">Email</label>
              <input id="contact-email" name="email" type="email" autoComplete="email" required aria-invalid={invalid.email || undefined} onInvalid={() => setInvalid((previous) => ({ ...previous, email: true }))} value={email} onChange={(event) => { setEmail(event.target.value); setInvalid((previous) => ({ ...previous, email: false })); if (feedback !== "sending") setFeedback("idle"); }} placeholder="you@example.com" className={fieldClass} />
            </div>
            <div>
              <label htmlFor="contact-message" className="text-sm font-semibold">Message</label>
              <textarea id="contact-message" name="message" required rows={5} aria-invalid={invalid.message || undefined} onInvalid={() => setInvalid((previous) => ({ ...previous, message: true }))} value={message} onChange={(event) => { setMessage(event.target.value); setInvalid((previous) => ({ ...previous, message: false })); if (feedback !== "sending") setFeedback("idle"); }} placeholder="Write your message" className={`${fieldClass} resize-y`} />
            </div>
            <button type="submit" disabled={feedback === "sending"} className="group motion-control inline-flex min-h-11 w-44 items-center justify-center gap-2 rounded-md bg-foreground px-5 text-[15px] font-semibold text-background hover:bg-muted active:scale-[.98] disabled:cursor-wait disabled:opacity-60">
              {feedback === "sending" ? "Sending…" : <>Send Message <ArrowUpRight size={17} aria-hidden="true" className="motion-arrow" /></>}
            </button>
            <p role="status" aria-live="polite" className="min-h-6 text-sm text-muted">
              {(feedback === "success" || feedback === "error") && <span key={feedback} className="feedback-appear inline-block">{feedback === "success" ? "Message sent. Thank you!" : "Couldn't send your message. Please try again."}</span>}
            </p>
          </form>
          <div data-scroll-group="4" className="scroll-group flex flex-wrap items-center gap-5 md:col-start-1">
            {socialLinks.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="group motion-control inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground">{label} <ArrowUpRight size={15} aria-hidden="true" className="motion-arrow" /></a>)}
          </div>
        </div>
      </ScrollEntrance>
    </section>
  );
}

