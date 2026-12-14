import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Box, Location, Wifi } from "iconsax-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StarlinkProductSpotlight from "@/components/StarlinkProductSpotlight";
import StarlinkInquiryButton from "@/components/StarlinkInquiryButton";
import { getProductFromFirestore } from "@/lib/getProducts";
import { getReviews, summarize } from "@/lib/reviews";

export const revalidate = 300;

const SITE_URL = "https://www.mercurycomputerslimited.com";
const PRODUCT_ID =
  "starlink-mini-portable-satellite-internet-kit-wi-fi-5-300-mbps-dual-band-router-ip67";
const PRODUCT_URL = `/product/${PRODUCT_ID}`;
const STARLINK_RETAILER_DIRECTORY =
  "https://starlink.com/ug/support/article/8a90222d-7c32-edd7-51f6-f696ece07105";
const STARLINK_RESELLER_EXPLANATION =
  "https://starlink.com/ug/support/article/9b7746f8-e2ee-0fd4-7ffb-3bbe0ab35cbc";
const PAGE_TITLE = "Buy Starlink Mini in Uganda | Mercury Computers";
const PAGE_DESCRIPTION =
  "Buy a Starlink Mini kit in Uganda from Mercury Computers Limited, listed by Starlink as an authorized retailer. Check the current kit price and stock, shop online or visit our Kampala store.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/starlink-uganda` },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: `${SITE_URL}/starlink-uganda`,
    type: "website",
    locale: "en_UG",
    images: [{ url: `${SITE_URL}/starlink-uganda-hero.png`, alt: "Home with a rooftop satellite dish in Uganda" }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [`${SITE_URL}/starlink-uganda-hero.png`],
  },
};

const questions: Array<{ question: string; answer: string; sourceUrl?: string }> = [
  {
    question: "Where can I buy Starlink in Uganda?",
    answer:
      "You can buy the Starlink Mini kit from Mercury Computers Limited, an authorized Starlink retailer in Uganda. Order on Mercury's website or ask about availability at our store on Plot 91, Kira Road, Kamwokya, Kampala.",
  },
  {
    question: "Is Mercury a Starlink reseller or retailer in Uganda?",
    answer:
      "Starlink lists Mercury Computers Limited as an authorized retailer in Uganda. Mercury sells the Starlink Mini kit. Starlink uses 'authorized reseller' for partners that bundle hardware and service and manage the customer's Starlink account and billing. If you need a kit, you can buy it from Mercury and choose a separate Starlink service plan.",
    sourceUrl: STARLINK_RESELLER_EXPLANATION,
  },
  {
    question: "Is Starlink available in Uganda?",
    answer:
      "Yes. Starlink service is available in Uganda. Check service availability and current plans for your exact address on Starlink's website before buying a kit.",
  },
  {
    question: "Does the kit price include a monthly internet plan?",
    answer:
      "No. The kit is the hardware. A separate Starlink service plan is needed to get online, and Starlink sets the plan prices and terms.",
  },
  {
    question: "Is installation included in the kit price?",
    answer:
      "No. Installation costs are separate from the Starlink Mini kit price. Ask Mercury Computers for an installation quote if you need help setting up your kit.",
  },
  {
    question: "Can I use Starlink Mini while travelling?",
    answer:
      "The Mini is designed to be portable. Where and how you can use it depends on the Starlink service plan you activate. Residential plans are for a fixed address; check Roam options with Starlink if you will move between locations.",
  },
  {
    question: "What do I need for setup?",
    answer:
      "You need power, an active Starlink plan and a place with a clear view of the sky. Use the Starlink app to check for obstructions before settling on a location.",
  },
];

const benefits = [
  {
    icon: Location,
    title: "Go further",
    body: "A practical option for homes, field locations and remote work sites where other connections are limited.",
    card: "bg-[#FFFCF8] text-ink",
    iconColor: "#24459f",
    copy: "text-muted",
  },
  {
    icon: Box,
    title: "Pack light",
    body: "Starlink Mini is compact, with the Wi-Fi router built into the kit.",
    card: "bg-[#FFF0E3] text-ink",
    iconColor: "#ff7100",
    copy: "text-[#6f5543]",
  },
  {
    icon: Wifi,
    title: "Get set up",
    body: "Find a clear view of the sky, connect power and activate a suitable Starlink plan.",
    card: "bg-mercury text-white",
    iconColor: "#9EC1FF",
    copy: "text-white/70",
  },
] as const;

export default async function StarlinkUgandaPage() {
  const [product, reviews] = await Promise.all([
    getProductFromFirestore(PRODUCT_ID).catch(() => null),
    getReviews(PRODUCT_ID).catch(() => []),
  ]);
  const reviewSummary = summarize(reviews);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/starlink-uganda#webpage`,
    name: PAGE_TITLE,
    url: `${SITE_URL}/starlink-uganda`,
    description: PAGE_DESCRIPTION,
    inLanguage: "en-UG",
    about: { "@type": "Product", name: "Starlink Mini Kit", url: `${SITE_URL}${PRODUCT_URL}`, brand: { "@type": "Brand", name: "Starlink" } },
    publisher: { "@type": "Store", name: "Mercury Computers Limited", url: SITE_URL },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Starlink Mini in Uganda", item: `${SITE_URL}/starlink-uganda` },
      ],
    },
    mainEntity: {
      "@type": "FAQPage",
      mainEntity: questions.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main className="flex-1 bg-white">
        <section className="relative isolate min-h-[680px] overflow-hidden bg-[#1b2537] text-white lg:min-h-[760px]">
          <Image
            src="/starlink-uganda-hero.png"
            alt="Ugandan home with a satellite dish mounted on the roof"
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[62%_center] lg:object-center"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#091324]/90 via-[#091324]/67 to-[#091324]/10 lg:from-[#091324]/85 lg:via-[#091324]/52 lg:to-transparent" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#091324]/55 via-transparent to-[#091324]/15" />

          <div className="mx-auto flex min-h-[680px] max-w-6xl flex-col px-4 pb-14 pt-6 lg:min-h-[760px] lg:px-6 lg:pb-20 lg:pt-8">
            <div className="mt-auto max-w-[850px] pt-24">
              <p className="mb-5 text-xs font-bold uppercase tracking-[0.15em] text-white/85">
                Authorized Starlink retailer in Uganda · Mercury Computers
              </p>
              <h1
                className="max-w-[620px] font-bold leading-[1.12] tracking-[-0.025em]"
                style={{ fontFamily: "Arial, Helvetica, sans-serif", fontSize: "clamp(42px, 3.5vw, 60px)" }}
              >
                <span className="sm:block">Buy Starlink Mini </span>
                <span className="sm:block">in Uganda.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-lg">
                Shop the compact Starlink Mini kit from Mercury Computers Limited in Kampala. Check today&apos;s kit price and stock, then choose a Starlink service plan for your location.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="#explore-kit"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-mercury transition hover:bg-sky focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Explore the kit <ArrowRight size={18} />
                </Link>
                <StarlinkInquiryButton className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/60 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" />
              </div>
            </div>
            <a href="#why-starlink" className="mt-14 inline-flex w-fit items-center gap-2 text-sm font-medium text-white/85 hover:text-white">
              Explore more <ArrowDown size={16} />
            </a>
          </div>
        </section>

        <section id="why-starlink" className="mx-auto max-w-6xl px-4 py-16 lg:px-6 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Stay connected</p>
              <h2 className="mt-2 max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-mercury sm:text-4xl">
                Internet for places beyond the usual networks.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-muted lg:pb-2">
              Starlink connects through satellites instead of relying on a nearby fibre line or mobile tower. The Mini puts the dish and Wi-Fi router in one portable kit, ready for a clear-sky location and an active service plan.
            </p>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, body, card, iconColor, copy }) => (
              <div key={title} className={`min-h-[270px] rounded-[22px] p-6 sm:p-7 ${card}`}>
                <Icon size={28} variant="Bulk" color={iconColor} />
                <h3 className="mt-8 text-[17px] font-semibold">{title}</h3>
                <p className={`mt-2 text-[13px] leading-6 ${copy}`}>{body}</p>
              </div>
            ))}
          </div>
        </section>

        <StarlinkProductSpotlight product={product} reviewAverage={reviewSummary.average} reviewCount={reviewSummary.count} />

        <section className="mx-auto max-w-6xl px-4 py-16 lg:px-6 lg:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">How it works</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-mercury sm:text-4xl">From kit to connection.</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { number: "01", title: "Choose your kit", body: "Check the Starlink Mini product page for Mercury's current hardware price and stock." },
              { number: "02", title: "Select a service plan", body: "Check coverage, plan terms and monthly pricing for your location directly with Starlink." },
              { number: "03", title: "Find clear sky", body: "Use the Starlink app to check for obstructions, position the kit and activate your service." },
            ].map(({ number, title, body }) => (
              <div key={number} className="border-t border-slate-300 pt-6">
                <span className="text-sm font-semibold text-mercury">{number}</span>
                <h3 className="mt-6 text-[17px] font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-muted">{body}</p>
              </div>
            ))}
          </div>
          <a href="https://starlink.com/ug" target="_blank" rel="noopener noreferrer" className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-mercury hover:underline">
            Check Starlink plans in Uganda <ArrowRight size={16} />
          </a>
        </section>

        <section className="bg-surface-soft">
          <div className="mx-auto max-w-6xl px-4 py-16 lg:px-6 lg:py-20">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Good to know</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-mercury sm:text-4xl">Starlink questions, answered.</h2>
            <div className="mt-10 grid gap-4 lg:grid-cols-2">
              {questions.map(({ question, answer, sourceUrl }) => (
                <div key={question} className="rounded-2xl bg-white p-7 shadow-sm sm:p-8">
                  <h3 className="text-[17px] font-semibold text-ink">{question}</h3>
                  <p className="mt-2 text-[13px] leading-6 text-muted">{answer}</p>
                  {sourceUrl && <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex text-xs font-semibold text-mercury hover:underline">See Starlink&apos;s reseller definition</a>}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="where-to-buy-starlink" className="border-b border-line bg-white">
          <div className="mx-auto grid max-w-6xl gap-5 px-4 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:px-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Buying Starlink in Uganda</p>
              <h2 id="where-to-buy-starlink" className="mt-2 max-w-md text-2xl font-extrabold leading-tight tracking-tight text-mercury sm:text-3xl">Where can I buy Starlink in Uganda?</h2>
            </div>
            <div className="text-sm leading-7 text-muted">
              <p>You can buy the Starlink Mini kit from <strong className="font-semibold text-ink">Mercury Computers Limited</strong>. Starlink lists Mercury as an authorized retailer in Uganda. Order the kit online or check availability at our store at <strong className="font-semibold text-ink">Plot 91, Kira Road, Kamwokya, Kampala</strong>.</p>
              <p className="mt-3">The kit price above comes from our current product listing. A Starlink service plan and installation are separate costs.</p>
              <a href={STARLINK_RETAILER_DIRECTORY} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#167348] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0f5f39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#167348]">Verify Mercury on Starlink&apos;s retailer list <ArrowRight size={16} /></a>
            </div>
          </div>
        </section>

        <section className="bg-mercury px-4 py-16 text-white lg:px-6 lg:py-20">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">Mercury Computers Limited · Kampala</p>
              <h2 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Ready to explore Starlink Mini?</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href={PRODUCT_URL} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-mercury hover:bg-sky">View the kit <ArrowRight size={18} /></Link>
              <StarlinkInquiryButton className="inline-flex min-h-12 items-center rounded-full border border-white/60 px-6 py-3 text-sm font-semibold hover:bg-white/10" />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
