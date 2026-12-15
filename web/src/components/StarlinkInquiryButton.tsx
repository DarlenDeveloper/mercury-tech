"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { getFunctions, httpsCallable } from "firebase/functions";
import { firebaseApp } from "@/lib/firebase";

type Region = "" | "Central" | "Eastern" | "Northern" | "Western" | "Other";

export default function StarlinkInquiryButton({
  className,
  label = "Ask our specialist",
}: {
  className: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState<Region>("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const pendingRef = useRef(false);

  useEffect(() => { pendingRef.current = pending; }, [pending]);
  useEffect(() => { if (sent) successRef.current?.focus(); }, [sent]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pendingRef.current) setOpen(false);
      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled])'
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    nameRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      triggerRef.current?.focus();
    };
  }, [open]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const send = httpsCallable(getFunctions(firebaseApp), "submitStarlinkInquiry");
      await send({
        name: data.get("name"),
        email: data.get("email"),
        phone: data.get("phone"),
        region: data.get("region"),
        location: data.get("location"),
        question: data.get("question"),
        website: data.get("website"),
      });
      setSent(true);
    } catch (cause) {
      const code = (cause as { code?: string })?.code;
      setError(code === "functions/resource-exhausted"
        ? "Please wait a few minutes before sending another question."
        : "We couldn't send your question. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button ref={triggerRef} type="button" onClick={() => { setSent(false); setError(""); setOpen(true); }} className={className}>
        {label}
      </button>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#091324]/70 px-4 py-6 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !pending) setOpen(false); }}>
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="starlink-inquiry-title" className="max-h-full w-full max-w-lg overflow-y-auto rounded-[24px] bg-white p-6 text-ink shadow-2xl sm:p-8">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 bg-white pb-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-mercury">Starlink Mini · Mercury Computers</p>
                <h2 id="starlink-inquiry-title" className="mt-2 text-2xl font-extrabold tracking-tight text-ink">Ask our specialist</h2>
                <p className="mt-1 text-sm leading-6 text-muted">Tell us where you are and what you would like to know. Our team will follow up by phone or email.</p>
              </div>
              <button type="button" aria-label="Close inquiry form" title="Close" disabled={pending} onClick={() => setOpen(false)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mercury text-white transition hover:bg-mercury-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mercury disabled:opacity-50"><X size={22} strokeWidth={2.5} /></button>
            </div>

            {sent ? (
              <div className="mt-8 rounded-2xl bg-mint p-6">
                <h3 ref={successRef} tabIndex={-1} className="text-lg font-bold text-ink outline-none">Your question has been received.</h3>
                <p className="mt-2 text-sm leading-6 text-muted">A Mercury specialist will follow up using the phone number or email address you provided.</p>
                <button type="button" onClick={() => setOpen(false)} className="mt-5 rounded-full bg-mercury px-6 py-2.5 text-sm font-semibold text-white hover:bg-mercury-dark">Done</button>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-ink">Full name
                    <input ref={nameRef} name="name" type="text" autoComplete="name" minLength={2} maxLength={100} required placeholder="Your name" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15" />
                  </label>
                  <label className="block text-xs font-semibold text-ink">Email address
                    <input name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15" />
                  </label>
                </div>
                <label className="block text-xs font-semibold text-ink">Phone or WhatsApp number
                  <input name="phone" type="tel" autoComplete="tel" inputMode="tel" minLength={10} maxLength={22} required placeholder="e.g. +256 755 123 456" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15" />
                </label>
                <label className="block text-xs font-semibold text-ink">Your region
                  <select name="region" value={region} onChange={(event) => setRegion(event.target.value as Region)} required className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15">
                    <option value="" disabled>Select your region</option>
                    <option value="Central">Central Uganda</option>
                    <option value="Eastern">Eastern Uganda</option>
                    <option value="Northern">Northern Uganda</option>
                    <option value="Western">Western Uganda</option>
                    <option value="Other">Other location</option>
                  </select>
                </label>
                {region === "Other" && <label className="block text-xs font-semibold text-ink">Your location
                  <input name="location" type="text" minLength={2} maxLength={100} required placeholder="Town or area" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15" />
                </label>}
                <label className="block text-xs font-semibold text-ink">How can we help?
                  <textarea name="question" minLength={10} maxLength={1500} rows={4} required placeholder="Ask about the kit, setup, or your location..." className="mt-1.5 w-full resize-y rounded-xl border border-line bg-white px-3.5 py-3 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15" />
                </label>
                <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <button type="submit" disabled={pending} className="flex h-12 w-full items-center justify-center rounded-full bg-mercury px-6 text-sm font-semibold text-white transition hover:bg-mercury-dark disabled:cursor-wait disabled:opacity-60">
                  {pending ? "Sending..." : "Send my question"}
                </button>
                <p className="text-center text-[11px] leading-5 text-muted">Your details are used to respond to this Starlink inquiry.</p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
