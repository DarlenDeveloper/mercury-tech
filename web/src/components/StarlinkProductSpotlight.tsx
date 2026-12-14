"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, Star } from "lucide-react";
import AddToCartButton from "@/components/AddToCartButton";
import RequestQuoteButton from "@/components/RequestQuoteButton";
import ProductGallery from "@/components/product/ProductGallery";
import StarlinkInquiryButton from "@/components/StarlinkInquiryButton";
import { useCurrency } from "@/components/CurrencyProvider";
import { isProductOutOfStock, type Product } from "@/lib/products";

type Tab = "Overview" | "Specifications" | "Getting online";

const PRODUCT_URL =
  "/product/starlink-mini-portable-satellite-internet-kit-wi-fi-5-300-mbps-dual-band-router-ip67";

export default function StarlinkProductSpotlight({
  product,
  reviewAverage,
  reviewCount,
}: {
  product: Product | null;
  reviewAverage: number;
  reviewCount: number;
}) {
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<Tab>("Overview");
  const { format } = useCurrency();
  const outOfStock = product ? isProductOutOfStock(product) : false;
  const images = product
    ? [...new Set([product.image, ...(product.gallery ?? [])])].filter(Boolean)
    : [];
  const whatsappMessage = product
    ? `Hi Mercury, I am interested in the ${product.name}. Is it available?`
    : "Hi Mercury, I would like to ask about the Starlink Mini kit.";
  const whatsappUrl = `https://wa.me/256704823800?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <section id="explore-kit" className="bg-surface-soft">
      <div className="mx-auto max-w-6xl px-4 py-10 lg:px-6 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:items-start lg:gap-12">
          <div className="min-w-0">
            {images.length > 0 && product ? (
              <ProductGallery images={images} alt={product.name} compact />
            ) : (
              <div className="flex aspect-square items-center justify-center rounded-2xl border border-line bg-surface-soft px-8 text-center text-3xl font-bold tracking-[0.15em] text-mercury">
                STARLINK MINI
              </div>
            )}
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Portable satellite internet</p>
            <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Starlink Mini</h2>
              {product && (
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${outOfStock ? "bg-red-50 text-red-600" : "bg-mint text-[#28744e]"}`}>
                  {outOfStock ? "Out of stock" : "Available at Mercury"}
                </span>
              )}
            </div>
            <p className="mt-1 line-clamp-1 text-xs leading-5 text-muted" title={product?.name}>
              {product?.name ?? "Explore the Starlink Mini kit at Mercury Computers."}
            </p>
            {product?.description && (
              <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted">{product.description}</p>
            )}

            <div className="mt-3 flex items-center gap-2 text-xs text-muted">
              {reviewCount > 0 && (
                <span className="flex items-center gap-0.5 text-amber-500" aria-label={`${reviewAverage.toFixed(1)} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star key={index} size={14} fill={index < Math.round(reviewAverage) ? "currentColor" : "none"} />
                  ))}
                </span>
              )}
              <span>{reviewCount > 0 ? `${reviewAverage.toFixed(1)} · ${reviewCount} ${reviewCount === 1 ? "review" : "reviews"}` : "No reviews yet"}</span>
            </div>

            <div className="mt-4 border-t border-line pt-4">
              <p className="text-xs font-medium text-muted">Kit price at Mercury</p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {product && !outOfStock ? format(product.price) : product ? "Contact us for availability" : "View current price"}
              </p>
              <p className="mt-1 text-xs leading-5 text-muted">Hardware only · Starlink service plan sold separately.</p>
              <p className="mt-1 text-xs font-semibold leading-5 text-red-600">Installation costs are separate from the kit price.</p>
            </div>

            {product && !outOfStock && (
              <div className="mt-4 flex items-center gap-3">
                <p className="text-xs font-semibold text-ink">Quantity</p>
                <div className="inline-flex items-center rounded-full border border-line p-1">
                  <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="flex h-8 w-8 items-center justify-center rounded-full text-ink hover:bg-surface-soft disabled:opacity-40"><Minus size={16} /></button>
                  <span className="w-9 text-center text-sm font-bold tabular-nums text-ink">{quantity}</span>
                  <button type="button" aria-label="Increase quantity" disabled={product.stock != null && quantity >= product.stock} onClick={() => setQuantity((value) => Math.min(product.stock ?? 99, value + 1))} className="flex h-8 w-8 items-center justify-center rounded-full text-ink hover:bg-surface-soft disabled:opacity-40"><Plus size={16} /></button>
                </div>
                {product.stock != null && product.stock <= 10 && <span className="ml-3 text-xs font-semibold text-mercury-accent">Only {product.stock} left</span>}
              </div>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {product && !outOfStock && product.priceUsd != null ? (
                <AddToCartButton
                  productId={product.id}
                  name={product.name}
                  category={product.category}
                  priceUsd={product.priceUsd}
                  image={product.image}
                  quantity={quantity}
                />
              ) : (
                <Link href={PRODUCT_URL} className="flex h-12 items-center justify-center gap-2 rounded-full bg-mercury px-5 text-sm font-semibold text-white hover:bg-mercury-dark">
                  View full product <ArrowRight size={17} />
                </Link>
              )}
              {product ? (
                <RequestQuoteButton productId={product.id} productName={product.name} productPrice={product.price} />
              ) : (
                <StarlinkInquiryButton className="flex h-12 items-center justify-center rounded-full border border-line px-5 text-sm font-semibold text-ink hover:border-mercury hover:text-mercury" />
              )}
            </div>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-2.5 flex h-12 items-center justify-center rounded-full bg-[#25D366] px-5 text-sm font-semibold text-white hover:brightness-95">
              Chat on WhatsApp
            </a>

            <div className="mt-5 border-b border-line" role="tablist" aria-label="Starlink Mini details">
              {(["Overview", "Specifications", "Getting online"] as const).map((item) => (
                <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => setTab(item)} className={`mr-5 border-b-2 pb-2 text-xs font-semibold transition sm:mr-7 ${tab === item ? "border-mercury text-mercury" : "border-transparent text-muted hover:text-ink"}`}>{item}</button>
              ))}
            </div>
            <div className="min-h-16 pt-3 text-xs leading-5 text-muted" role="tabpanel">
              {tab === "Overview" && <p>The Mini combines a compact satellite dish with built-in Wi-Fi. See the full listing for its complete specifications and gallery.</p>}
              {tab === "Specifications" && (product?.specs?.length ? (
                <dl className="space-y-2">{product.specs.slice(0, 5).map(({ spec, details }) => <div key={spec} className="flex justify-between gap-5 border-b border-line pb-2"><dt className="font-medium text-ink">{spec}</dt><dd className="text-right">{details}</dd></div>)}</dl>
              ) : <p>See the full product listing for technical specifications and included accessories.</p>)}
              {tab === "Getting online" && <p>Check coverage and choose a suitable service plan with Starlink. The kit needs power and a clear view of the sky for setup.</p>}
            </div>
            <Link href={PRODUCT_URL} className="inline-flex items-center gap-2 text-xs font-semibold text-mercury hover:underline">View full product details <ArrowRight size={15} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
