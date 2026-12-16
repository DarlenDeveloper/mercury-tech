"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowLeft2, ArrowRight2 } from "iconsax-react";
import LeasingInquiryButton from "@/components/LeasingInquiryButton";
import type { LeasingProduct } from "@/lib/leasingProducts";

export default function LeasingProductRow({ products }: { products: LeasingProduct[] }) {
  const scroller = useRef<HTMLDivElement>(null);

  function nudge(direction: -1 | 1) {
    const element = scroller.current;
    if (!element) return;
    element.scrollBy({ left: direction * Math.round(element.clientWidth * 0.85), behavior: "smooth" });
  }

  return (
    <section id="leasable-products" className="bg-white px-4 py-16 lg:px-6 lg:py-20">
      <div className="mx-auto mb-9 flex max-w-6xl flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Selected for leasing</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-mercury sm:text-4xl">Leasable products.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">Explore the equipment available for a tailored lease quote. Use the plus button to ask about a particular product.</p>
        </div>
        {products.length > 1 && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => nudge(-1)} aria-label="Scroll products left" className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-mercury transition hover:border-mercury"><ArrowLeft2 size={18} color="currentColor" /></button>
            <button type="button" onClick={() => nudge(1)} aria-label="Scroll products right" className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-mercury transition hover:border-mercury"><ArrowRight2 size={18} color="currentColor" /></button>
          </div>
        )}
      </div>

      {products.length === 0 ? (
        <div className="mx-auto max-w-6xl rounded-[22px] bg-surface-soft p-7 sm:p-9">
          <p className="text-base font-semibold text-ink">Looking for equipment to lease?</p>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">Our team is preparing the featured selection. Tell us what your organisation needs and we&apos;ll help you find an option.</p>
          <LeasingInquiryButton className="mt-5 inline-flex min-h-11 items-center rounded-full bg-mercury px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-mercury-dark" />
        </div>
      ) : (
        <div ref={scroller} className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-1 pb-2">
          {products.map(product => (
            <article key={product.id} className="w-[46%] shrink-0 snap-start sm:w-[220px] lg:w-[240px]">
              <div className="relative">
                <div className="relative aspect-square overflow-hidden rounded-[18px] border border-[#E3E5EA] bg-[#F0F1F4]">
                  <Image src={product.image} alt={product.name} fill sizes="(max-width: 768px) 50vw, 240px" className="object-contain" />
                </div>
                <div className="absolute bottom-2 right-2 z-10">
                  <LeasingInquiryButton product={{ id: product.id, name: product.name }} iconOnly className="flex h-10 w-10 items-center justify-center rounded-full border border-white bg-white text-mercury shadow-sm transition hover:bg-mercury hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mercury" />
                </div>
              </div>
              <h3 className="mt-3 truncate text-[13px] font-semibold text-mercury" title={product.name}>{product.name}</h3>
              <p className="mt-0.5 truncate text-[11px] leading-snug text-muted" title={product.description}>{product.description || product.category}</p>
              <p className="mt-2 text-[12px] font-semibold text-ink">Lease quote on request</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
