import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown, ArrowRight, CalendarTick, ClipboardText, DocumentText, Refresh2, Setting2, WalletMoney } from "iconsax-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LeasingInquiryButton from "@/components/LeasingInquiryButton";
import LeasingProductRow from "@/components/LeasingProductRow";
import { getLeasingProducts } from "@/lib/leasingProducts";

export const revalidate = 300;

const SITE_URL = "https://www.mercurycomputerslimited.com";
const PAGE_URL = `${SITE_URL}/leasing`;
const PAGE_TITLE = "Printer Leasing in Uganda | Mercury Computers";
const PAGE_DESCRIPTION =
  "Lease office printers, multifunction devices and high-volume photocopiers from Mercury Computers Limited. Explore flexible rental and leasing terms for organisations in Uganda.";
const EMAIL_URL = "mailto:sales@mercurycomputerslimited.com?subject=Printer%20Leasing%20Enquiry";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    type: "website",
    locale: "en_UG",
    images: [{ url: `${SITE_URL}/leasing-hero.png`, alt: "Multifunction office printer in a modern workplace" }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [`${SITE_URL}/leasing-hero.png`],
  },
};

const benefits = [
  {
    icon: WalletMoney,
    title: "Keep cash available",
    body: "Spread equipment costs over an agreed term instead of making a large upfront purchase.",
    card: "bg-[#FFFCF8] text-ink",
    iconColor: "#24459f",
    copy: "text-muted",
  },
  {
    icon: Refresh2,
    title: "Fit the work ahead",
    body: "Choose a rental or lease duration that matches a short project, a growing team or a long-term fleet.",
    card: "bg-[#FFF0E3] text-ink",
    iconColor: "#ff7100",
    copy: "text-[#6f5543]",
  },
  {
    icon: Setting2,
    title: "Plan for support",
    body: "Ask about managed print options such as toner supply, preventive maintenance and usage monitoring.",
    card: "bg-mercury text-white",
    iconColor: "#9EC1FF",
    copy: "text-white/70",
  },
] as const;

const terms = [
  { number: "01", name: "Short-term rental", duration: "1 day – 3 months", bestFor: "Events, training, temporary offices and emergency replacements." },
  { number: "02", name: "Medium-term lease", duration: "6 – 18 months", bestFor: "Projects, NGOs, seasonal work and new branches." },
  { number: "03", name: "Long-term lease", duration: "24 – 48 months", bestFor: "Corporate fleets, schools and managed print contracts." },
  { number: "04", name: "Lease-to-own", duration: "12 – 36 months", bestFor: "Organisations planning to own the equipment after completing payments." },
] as const;

const audiences = [
  { name: "SMEs & professional firms", detail: "Shared printers and predictable ICT costs." },
  { name: "Schools & training institutions", detail: "Computer labs, staff devices, photocopying and exam printing." },
  { name: "NGOs & project teams", detail: "Project-based equipment with quick deployment and asset tracking." },
  { name: "Government departments", detail: "Equipment fleets with service and uptime requirements." },
  { name: "Events & temporary offices", detail: "Daily, weekly or monthly rentals with setup support." },
] as const;

const questions = [
  {
    question: "Can we rent a printer for just a few days?",
    answer: "Yes. Short-term rental options start from one day and can cover events, training or temporary office needs. Tell us the dates and expected print volume so we can recommend a suitable device.",
  },
  {
    question: "Do you lease multifunction printers and photocopiers?",
    answer: "Yes. The range includes monochrome and colour printers, multifunction devices for printing, scanning and copying, and high-volume photocopiers.",
  },
  {
    question: "Can toner and maintenance be included?",
    answer: "Managed print services can be discussed as part of your quote, including toner supply, preventive maintenance, usage monitoring and cost-per-copy billing. Inclusions depend on the agreed package.",
  },
  {
    question: "Is there a lease-to-own option?",
    answer: "Lease-to-own is one of the available arrangements, typically over 12 to 36 months. We will explain the ownership and payment terms in your proposal.",
  },
  {
    question: "Can we lease laptops too?",
    answer: "Yes. Mercury can discuss laptop and wider ICT equipment leasing alongside printer requirements, especially for teams, schools and project deployments.",
  },
] as const;

export default async function LeasingPage() {
  const leasingProducts = await getLeasingProducts().catch(() => []);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${PAGE_URL}#webpage`,
    name: PAGE_TITLE,
    url: PAGE_URL,
    description: PAGE_DESCRIPTION,
    inLanguage: "en-UG",
    about: { "@type": "Service", name: "Printer and ICT equipment leasing", serviceType: "Printer leasing", areaServed: { "@type": "Country", name: "Uganda" } },
    publisher: { "@type": "Organization", name: "Mercury Computers Limited", url: SITE_URL },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Leasing", item: PAGE_URL },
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
        <section className="relative isolate min-h-[680px] overflow-hidden bg-[#102344] text-white lg:min-h-[760px]">
          <Image
            src="/leasing-hero.png"
            alt="Multifunction printer in a modern office"
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[66%_center] lg:object-center"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#091324]/90 via-[#091324]/68 to-[#091324]/10 lg:from-[#091324]/70 lg:via-[#091324]/25 lg:to-transparent" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#091324]/50 via-transparent to-[#091324]/10" />

          <div className="mx-auto flex min-h-[680px] max-w-6xl flex-col px-4 pb-14 pt-6 lg:min-h-[760px] lg:px-6 lg:pb-20 lg:pt-8">
            <div className="mt-auto max-w-[850px] pt-24">
              <p className="mb-5 text-xs font-bold uppercase tracking-[0.15em] text-white/85">
                Printer leasing in Uganda · Mercury Computers
              </p>
              <h1
                className="max-w-[650px] font-bold leading-[1.12] tracking-[-0.025em]"
                style={{ fontFamily: "Arial, Helvetica, sans-serif", fontSize: "clamp(42px, 3.5vw, 60px)" }}
              >
                <span className="sm:block">The equipment you need.</span>
                <span className="sm:block">Terms that fit.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-lg">
                Lease printers and multifunction devices for your office, school or project. From a one-day rental to a longer-term arrangement, we&apos;ll help you find the right fit.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href={EMAIL_URL} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-mercury transition hover:bg-sky focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  Email us <ArrowRight size={18} color="currentColor" aria-hidden="true" />
                </a>
                <LeasingInquiryButton className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/60 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" />
              </div>
            </div>
            <a href="#why-lease" className="mt-14 inline-flex w-fit items-center gap-2 text-sm font-medium text-white/85 hover:text-white">
              Explore more <ArrowDown size={16} color="currentColor" aria-hidden="true" />
            </a>
          </div>
        </section>

        <section id="why-lease" className="mx-auto max-w-6xl px-4 py-16 lg:px-6 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Built around your budget</p>
              <h2 className="mt-2 max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-mercury sm:text-4xl">
                Keep work moving without a large upfront purchase.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-muted lg:pb-2">
              Leasing turns a major equipment purchase into planned payments. It gives organisations room to equip teams, respond to changing needs and discuss support as part of the arrangement.
            </p>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, body, card, iconColor, copy }) => (
              <div key={title} className={`min-h-[270px] rounded-[22px] p-6 sm:p-7 ${card}`}>
                <Icon size={28} variant="Bulk" color={iconColor} aria-hidden="true" />
                <h3 className="mt-8 text-[17px] font-semibold">{title}</h3>
                <p className={`mt-2 text-[13px] leading-6 ${copy}`}>{body}</p>
              </div>
            ))}
          </div>
        </section>

        <LeasingProductRow products={leasingProducts} />

        <section id="lease-options" className="mx-auto max-w-6xl px-4 py-16 lg:px-6 lg:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Lease duration options</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-mercury sm:text-4xl">A term for every kind of work.</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {terms.map(({ number, name, duration, bestFor }) => (
              <div key={number} className="border-t border-slate-300 pt-6">
                <span className="text-sm font-semibold text-mercury">{number}</span>
                <h3 className="mt-6 text-[17px] font-semibold text-ink">{name}</h3>
                <p className="mt-2 text-lg font-bold text-mercury">{duration}</p>
                <p className="mt-3 text-[13px] leading-6 text-muted">{bestFor}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-xs leading-5 text-muted">Duration and availability are confirmed in your tailored proposal.</p>
        </section>

        <section className="bg-surface-soft">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:px-6 lg:py-20">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Who we work with</p>
              <h2 className="mt-2 max-w-md text-3xl font-extrabold leading-tight tracking-tight text-mercury sm:text-4xl">From one busy office to an entire fleet.</h2>
              <p className="mt-5 max-w-md text-sm leading-7 text-muted">We can also discuss laptops and other ICT equipment for teams that need more than printing.</p>
            </div>
            <div className="overflow-hidden rounded-[22px] bg-white shadow-sm">
              {audiences.map(({ name, detail }) => (
                <div key={name} className="border-b border-line px-6 py-5 last:border-b-0 sm:px-8">
                  <h3 className="text-sm font-semibold text-ink">{name}</h3>
                  <p className="mt-1 text-[13px] leading-6 text-muted">{detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 lg:px-6 lg:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">How it works</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-mercury sm:text-4xl">From requirement to ready-to-use.</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { number: "01", icon: ClipboardText, title: "Tell us what you need", body: "Share your location, number of users, print volume and how long you need the equipment." },
              { number: "02", icon: DocumentText, title: "Review your proposal", body: "We'll recommend the equipment, duration and support options, then set out the terms for review." },
              { number: "03", icon: CalendarTick, title: "Plan the setup", body: "Once agreed, we'll coordinate the equipment and setup details for your organisation." },
            ].map(({ number, icon: Icon, title, body }) => (
              <div key={number} className="border-t border-slate-300 pt-6">
                <div className="flex items-center justify-between text-mercury"><span className="text-sm font-semibold">{number}</span><Icon size={23} variant="Bulk" color="#24459f" aria-hidden="true" /></div>
                <h3 className="mt-6 text-[17px] font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-muted">{body}</p>
              </div>
            ))}
          </div>
          <a href={EMAIL_URL} className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-mercury hover:underline">Talk to our team <ArrowRight size={16} color="currentColor" aria-hidden="true" /></a>
        </section>

        <section className="bg-surface-soft">
          <div className="mx-auto max-w-6xl px-4 py-16 lg:px-6 lg:py-20">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Good to know</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-mercury sm:text-4xl">Leasing questions, answered.</h2>
            <div className="mt-10 grid gap-4 lg:grid-cols-2">
              {questions.map(({ question, answer }) => (
                <div key={question} className="rounded-2xl bg-white p-7 shadow-sm sm:p-8">
                  <h3 className="text-[17px] font-semibold text-ink">{question}</h3>
                  <p className="mt-2 text-[13px] leading-6 text-muted">{answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-mercury text-white">
          <div className="mx-auto grid max-w-6xl lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
            <div className="min-w-0 px-4 py-14 lg:px-6 lg:py-20">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">Mercury Computers Limited · Kampala</p>
              <h2 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Let&apos;s find the right lease for your team.</h2>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={EMAIL_URL} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-mercury hover:bg-sky">Email us <ArrowRight size={18} color="currentColor" aria-hidden="true" /></a>
                <LeasingInquiryButton className="inline-flex min-h-12 items-center rounded-full border border-white/60 px-6 py-3 text-sm font-semibold hover:bg-white/10" />
              </div>
            </div>
            <div className="relative min-h-64 overflow-hidden sm:min-h-80 lg:min-h-full">
              <Image
                src="/leasing-buy-or-lease.png"
                alt="A hand holding a wooden cube marked Buy and Lease"
                fill
                sizes="(max-width: 1023px) 100vw, 45vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
