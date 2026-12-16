"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Add, CloseCircle } from "iconsax-react";
import { getFunctions, httpsCallable } from "firebase/functions";
import { firebaseApp } from "@/lib/firebase";

type SelectedProduct = { id: string; name: string };

export default function LeasingInquiryButton({
  className,
  label = "Ask our specialist",
  product,
  iconOnly = false,
}: {
  className: string;
  label?: string;
  product?: SelectedProduct;
  iconOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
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
      const send = httpsCallable(getFunctions(firebaseApp), "submitLeasingInquiry");
      await send({
        name: data.get("name"),
        organization: data.get("organization"),
        email: data.get("email"),
        phone: data.get("phone"),
        location: data.get("location"),
        quantity: data.get("quantity"),
        term: data.get("term"),
        message: data.get("message"),
        productId: product?.id || "",
        website: data.get("website"),
      });
      setSent(true);
    } catch (cause) {
      const code = (cause as { code?: string })?.code;
      setError(code === "functions/resource-exhausted"
        ? "Please wait a few minutes before sending another request."
        : "We couldn't send your request. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => { setSent(false); setError(""); setOpen(true); }}
        className={className}
        aria-label={iconOnly ? `Request a lease for ${product?.name || "this product"}` : undefined}
        title={iconOnly ? `Request a lease for ${product?.name || "this product"}` : undefined}
      >
        {iconOnly ? <Add size={23} color="currentColor" aria-hidden="true" /> : label}
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#091324]/70 px-4 py-6 backdrop-blur-sm" onMouseDown={event => { if (event.target === event.currentTarget && !pending) setOpen(false); }}>
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="leasing-inquiry-title" className="max-h-full w-full max-w-lg overflow-y-auto rounded-[24px] bg-white p-6 text-ink shadow-2xl sm:p-8">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 bg-white pb-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-mercury">Leasing · Mercury Computers</p>
                <h2 id="leasing-inquiry-title" className="mt-2 text-2xl font-extrabold tracking-tight text-ink">Ask our specialist</h2>
                <p className="mt-1 text-sm leading-6 text-muted">Tell us what you need. Our leasing team will follow up by phone or email.</p>
              </div>
              <button type="button" aria-label="Close leasing form" title="Close" disabled={pending} onClick={() => setOpen(false)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mercury text-white transition hover:bg-mercury-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mercury disabled:opacity-50"><CloseCircle size={23} variant="Bulk" color="currentColor" /></button>
            </div>

            {sent ? (
              <div className="mt-8 rounded-2xl bg-mint p-6">
                <h3 ref={successRef} tabIndex={-1} className="text-lg font-bold text-ink outline-none">Your leasing request has been received.</h3>
                <p className="mt-2 text-sm leading-6 text-muted">A Mercury specialist will follow up using the phone number or email address you provided.</p>
                <button type="button" onClick={() => setOpen(false)} className="mt-5 rounded-full bg-mercury px-6 py-2.5 text-sm font-semibold text-white hover:bg-mercury-dark">Done</button>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-6 space-y-4">
                {product && <div className="rounded-xl border border-[#dce6fa] bg-[#f5f8ff] px-4 py-3"><p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mercury">Selected product</p><p className="mt-1 text-sm font-semibold text-ink">{product.name}</p></div>}
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-ink">Full name
                    <input ref={nameRef} name="name" type="text" autoComplete="name" minLength={2} maxLength={100} required placeholder="Your name" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15" />
                  </label>
                  <label className="block text-xs font-semibold text-ink">Organisation <span className="font-normal text-muted">(optional)</span>
                    <input name="organization" type="text" autoComplete="organization" maxLength={120} placeholder="Company or institution" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15" />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-ink">Email address
                    <input name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15" />
                  </label>
                  <label className="block text-xs font-semibold text-ink">Phone number
                    <input name="phone" type="tel" autoComplete="tel" inputMode="tel" minLength={10} maxLength={30} required placeholder="e.g. 0700 000 000" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15" />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-ink">Town or location
                    <input name="location" type="text" maxLength={120} minLength={2} required placeholder="e.g. Kampala" className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15" />
                  </label>
                  <label className="block text-xs font-semibold text-ink">Quantity
                    <input name="quantity" type="number" min={1} max={1000} defaultValue={1} required className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15" />
                  </label>
                </div>
                <label className="block text-xs font-semibold text-ink">Preferred lease duration
                  <select name="term" defaultValue="" required className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15">
                    <option value="" disabled>Select a duration</option>
                    <option value="short-term">Short-term rental · 1 day to 3 months</option>
                    <option value="medium-term">Medium-term lease · 6 to 18 months</option>
                    <option value="long-term">Long-term lease · 24 to 48 months</option>
                    <option value="lease-to-own">Lease-to-own · 12 to 36 months</option>
                    <option value="not-sure">Not sure yet</option>
                  </select>
                </label>
                <label className="block text-xs font-semibold text-ink">What do you need?
                  <textarea name="message" minLength={10} maxLength={1500} rows={4} required placeholder="Tell us about the equipment, your team and when you need it…" className="mt-1.5 w-full resize-y rounded-xl border border-line bg-white px-3.5 py-3 text-sm font-normal outline-none focus:border-mercury focus:ring-2 focus:ring-mercury/15" />
                </label>
                <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <button type="submit" disabled={pending} className="flex h-12 w-full items-center justify-center rounded-full bg-mercury px-6 text-sm font-semibold text-white transition hover:bg-mercury-dark disabled:cursor-wait disabled:opacity-60">{pending ? "Sending…" : "Send leasing request"}</button>
                <p className="text-center text-[11px] leading-5 text-muted">Your details are used to respond to this leasing request.</p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
