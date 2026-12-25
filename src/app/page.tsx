"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { Check, Clock, MapPin, Star, Wifi } from "lucide-react";
import RoyalReveal from "@/components/RoyalReveal";
import VideoBackground from "@/components/VideoBackground";
import { SiteFooter, SiteNav } from "@/components/SiteChrome";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Voice stack (LiveKit + gesture tab) is not part of the first load: it arrives on idle / first use.
const PullToVoiceActivator = dynamic(() => import("@/components/PullToVoiceActivator"), { ssr: false });
const OliviaWidget = dynamic(() => import("@/components/OliviaWidget"), { ssr: false });

const rooms = [
  { name: "Standard Twin", desc: "Two generous beds, a rain shower and a quiet desk for friends or colleagues.", price: 95, img: "/images/room-twin.webp" },
  { name: "Deluxe Double", desc: "Our signature double: deep linen, a reading nook and a marble bathroom.", price: 155, img: "/images/room-king.webp" },
  { name: "Executive Suite", desc: "Separate lounge, panoramic city views and a late checkout on request.", price: 290, img: "/images/room-executive.webp" },
];

// Amenities taken from the branch FAQ in src/mcp_server.py
const branches = [
  {
    id: "london", city: "London", tagline: "The wellness crown jewel", video: "/videos/london.mp4", poster: "/images/about-lounge.webp",
    amenities: [
      "Heated glass-domed rooftop thermal pool and sky lounge",
      "Crown Sanctuary Spa, a 3,000 sq ft treatment centre",
      "Complimentary Michelin-star fine dining",
      "Three landmark tickets per guest and a complimentary taxi transfer",
    ],
  },
  {
    id: "manchester", city: "Manchester", tagline: "A haven of cosy relaxation", video: "/videos/manchester.mp4", poster: "/images/room-bathroom.webp",
    amenities: [
      "Private sound-bath relaxation rooms",
      "Full-service Finnish sauna suite",
      "Complimentary wellness pass for five nearby attractions or spas",
      "Private airport drop with Sanctuary Suite stays",
    ],
  },
  {
    id: "edinburgh", city: "Edinburgh", tagline: "Our most immersive winter escape", video: "/videos/edinburgh.mp4", poster: "/images/hero-exterior.webp",
    amenities: [
      "Heated outdoor geothermal lagoon",
      "On-site ice skating rink",
      "Traditional Hammam spa with steam rituals",
      "Scottish Spirits Bar with 200+ single malts and a winter tasting menu",
    ],
  },
];

const perks = [
  { icon: Star, title: "Five-star service", desc: "Award-winning hospitality in every city" },
  { icon: MapPin, title: "Prime locations", desc: "Mayfair, Deansgate and New Town" },
  { icon: Clock, title: "24/7 concierge", desc: "Human reception and Olivia, day or night" },
  { icon: Wifi, title: "Fast Wi-Fi", desc: "Complimentary throughout the resort" },
];

const ease = [0.22, 1, 0.36, 1] as const;

/** One shared reveal: a short rise and unblur, played once. */
function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1, ease, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SectionHead({ title, children, align = "left" }: { title: string; children?: React.ReactNode; align?: "left" | "center" }) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <div className={cn("gold-rule mb-8 w-24", align === "left" && "[background:linear-gradient(90deg,var(--color-gold),transparent)]", align === "center" && "mx-auto")} />
      <h2 className="display text-5xl text-ivory md:text-6xl lg:text-7xl">{title}</h2>
      {children && <p className="mt-6 text-lg leading-relaxed text-zinc-300">{children}</p>}
    </div>
  );
}

const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (iso: string, n: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  return isoDay(new Date(y, m - 1, d + n));
};

/** Reception desk: a warm ivory card, the brightest thing on the dusk photograph. */
function BookingBar() {
  const [minArrival, setMinArrival] = useState("");
  const [arrival, setArrival] = useState("");
  // Same 7-day notice as the booking page. Set after mount so server HTML and client agree.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only date
    setMinArrival(addDays(isoDay(new Date()), 7));
  }, []);

  const field = "h-12 w-full min-w-0 rounded-xl border border-[#8a7a5c] bg-white/70 px-3 text-base text-[#1f1810] [color-scheme:light] transition-colors hover:border-gold-deep";
  const label = "mb-1 block text-sm font-medium text-[#5b4d35]";
  const from = arrival || minArrival;
  return (
    <form action="/book" method="get" className="mx-auto grid w-full max-w-5xl grid-cols-2 gap-3 rounded-3xl border border-gold-soft bg-ivory p-4 text-left shadow-[0_30px_80px_-20px_rgb(201_162_79/0.45)] md:grid-cols-[1.2fr_1fr_1fr_auto] md:items-end md:p-5">
      <label className="col-span-2 block md:col-span-1">
        <span className={label}>Resort</span>
        <select name="branch" defaultValue="" className={field}>
          <option value="">Any resort</option>
          <option value="london">London</option>
          <option value="manchester">Manchester</option>
          <option value="edinburgh">Edinburgh</option>
        </select>
      </label>
      <label className="block min-w-0">
        <span className={label}>Check-in</span>
        <input name="arrival" type="date" min={minArrival || undefined} onChange={(e) => setArrival(e.target.value)} className={field} />
      </label>
      <label className="block min-w-0">
        <span className={label}>Check-out</span>
        <input name="checkout" type="date" min={from ? addDays(from, 1) : undefined} className={field} />
      </label>
      <button type="submit" className={cn(buttonVariants({ variant: "gold", size: "xl" }), "col-span-2 h-12 md:col-span-1")}>
        Continue to booking
      </button>
    </form>
  );
}

export default function Home() {
  const [entered, setEntered] = useState(false); // the opening doors have started to part
  const enter = useCallback(() => setEntered(true), []);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(heroProgress, [0, 1], ["0%", "18%"]);
  const heroFade = useTransform(heroProgress, [0, 0.8], [1, 0]);
  const { scrollYProgress } = useScroll();
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [voiceUsed, setVoiceUsed] = useState(false); // mount the LiveKit widget only after first open
  const [showTab, setShowTab] = useState(false); // gesture tab appears when the browser is idle
  useEffect(() => {
    const t = window.setTimeout(() => setShowTab(true), 2500);
    return () => clearTimeout(t);
  }, []);
  const openVoice = () => {
    setVoiceUsed(true);
    setIsVoiceActive(true);
  };

  return (
    <main id="main" className="min-h-screen overflow-x-clip bg-ink font-sans text-ivory selection:bg-gold/30">
      {/* Scroll progress: a gold thread down the left edge */}
      <motion.div
        aria-hidden="true"
        className="fixed left-0 top-0 z-[100] h-screen w-[3px] origin-top bg-gradient-to-b from-gold-soft to-gold-deep drop-shadow-[0_0_8px_rgba(201,162,79,0.8)]"
        style={{ scaleY }}
      />

      <RoyalReveal onOpen={enter} />
      <SiteNav />

      {/* Hero */}
      <section ref={heroRef} data-hero className="relative flex min-h-svh items-center justify-center overflow-hidden">
        <motion.div className="absolute inset-0 z-0 will-change-transform" style={{ y: heroY }}>
          <motion.div className="absolute inset-0" initial={{ scale: 1.12 }} animate={entered ? { scale: 1 } : undefined} transition={{ duration: 2.6, ease }}>
            <VideoBackground src="/videos/hero-brand.mp4" poster="/images/hero-exterior.webp" alt="Crown & Crest exterior at dusk" priority className="opacity-70" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/40" />
        </motion.div>

        <motion.div style={{ opacity: heroFade }} className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-16 pt-36 text-center">
          <motion.p
            initial={{ opacity: 0, y: 16 }} animate={entered ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 0.3, duration: 0.9, ease }}
            className="display mb-6 text-2xl italic text-gold-soft md:text-3xl"
          >
            Winter wellness, three cities
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }} animate={entered ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 0.5, duration: 1.1, ease }}
            className="display text-[clamp(3.4rem,11vw,9.5rem)] text-ivory"
          >
            The art of <span className="italic">staying</span> well
          </motion.h1>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={entered ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 0.8, duration: 0.9, ease }} className="mt-12">
            <BookingBar />
            <button
              type="button"
              onClick={openVoice}
              className="mt-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-zinc-200 transition-colors hover:text-gold-soft"
            >
              <span aria-hidden="true" className="inline-block h-2 w-2 animate-ping rounded-full bg-gold" />
              Prefer to talk? Speak with Olivia
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* Experience */}
      <section id="about" className="relative bg-ink py-28 md:py-44">
        <div className="mx-auto grid max-w-6xl items-center gap-16 px-6 md:grid-cols-[1fr_1.05fr] md:gap-24">
          <Reveal className="space-y-8">
            <SectionHead title="Heritage, warmed by modern comfort" />
            <p className="max-w-prose text-lg leading-[1.8] text-zinc-300">
              Crown &amp; Crest sits in the heart of each city: a sanctuary of refined rooms, quiet lounges and a concierge who knows your name before you reach the desk.
            </p>
            <p className="max-w-prose text-lg leading-[1.8] text-zinc-300">
              Come for business or for the long winter weekend. The spa, the table and the bed are all held to one standard.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="relative">
            <div aria-hidden="true" className="absolute -inset-4 translate-x-4 translate-y-4 rounded-[2rem] border border-gold/40" />
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)]">
              <Image src="/images/about-lounge.webp" alt="The Crown & Crest lounge, lit for evening" fill sizes="(min-width:768px) 560px, 92vw" loading="lazy" decoding="async" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/50 to-transparent" />
            </div>
          </Reveal>
        </div>

        <div className="mx-auto mt-28 grid max-w-6xl grid-cols-2 gap-4 px-6 md:mt-36 md:grid-cols-4 md:gap-6">
          {perks.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <div className="glass flex h-full flex-col rounded-3xl p-6 transition-transform duration-500 hover:-translate-y-1">
                <f.icon className="mb-5 h-8 w-8 text-gold" strokeWidth={1.25} aria-hidden="true" />
                <h3 className="display text-2xl text-ivory">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Resorts */}
      <section id="branches" className="bg-ink">
        <div className="mx-auto max-w-6xl px-6 pb-16 pt-8 md:pb-24">
          <Reveal>
            <SectionHead title="A signature stay in every city">
              Three resorts, one standard. Jump straight to yours.
            </SectionHead>
            <div className="mt-8 flex flex-wrap gap-3">
              {branches.map((b) => (
                <a key={b.id} href={`#${b.id}`} className="glass rounded-full px-5 py-2 text-ivory transition-colors hover:text-gold-soft">
                  {b.city}
                </a>
              ))}
            </div>
          </Reveal>
        </div>
        {branches.map((b, i) => (
          <div key={b.id} id={b.id} className="relative flex min-h-[85svh] items-center overflow-hidden">
            <VideoBackground src={b.video} poster={b.poster} alt={`${b.city} resort`} />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/35 to-ink/55" />
            <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink to-transparent" />
            <div className={`relative z-10 mx-auto flex w-full max-w-6xl px-6 py-24 ${i % 2 ? "md:justify-end" : ""}`}>
              <Reveal className="w-full max-w-lg">
                <div className="glass-strong rounded-[2rem] p-8 md:p-10">
                  <p className="display text-xl italic text-gold-soft">{b.tagline}</p>
                  <h3 className="display mb-6 mt-2 text-6xl text-ivory">{b.city}</h3>
                  <ul className="space-y-3 text-zinc-200">
                    {b.amenities.map((a) => (
                      <li key={a} className="flex gap-3">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-gold" strokeWidth={2} aria-hidden="true" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/book?branch=${b.id}`} className={cn(buttonVariants({ variant: "gold", size: "xl" }), "mt-8")}>
                    Book {b.city}
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        ))}
      </section>

      {/* Rooms */}
      <section id="rooms" className="relative bg-ink-2 py-28 md:py-44">
        <div className="gold-rule absolute inset-x-0 top-0" />
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <SectionHead title="Rooms made for slow mornings">
              Rates shown are the lowest nightly price across our resorts.
            </SectionHead>
          </Reveal>
          <div className="mt-16 grid gap-6 md:mt-20 md:grid-cols-3 md:gap-8">
            {rooms.map((room, i) => (
              <Reveal key={room.name} delay={i * 0.12}>
                <article className="glass group flex h-full flex-col overflow-hidden rounded-[1.75rem] p-2 transition-transform duration-500 hover:-translate-y-2">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[1.35rem]">
                    <Image src={room.img} alt={`${room.name} bedroom`} fill sizes="(min-width:768px) 380px, 92vw" loading="lazy" decoding="async" className="object-cover transition-transform duration-[1200ms] group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-3 flex items-baseline justify-between gap-4">
                      <h3 className="display text-3xl text-ivory">{room.name}</h3>
                      <p className="shrink-0 text-gold-soft tabular-nums">from £{room.price}<span className="text-sm text-zinc-400"> / night</span></p>
                    </div>
                    <p className="mb-8 flex-1 leading-relaxed text-zinc-300">{room.desc}</p>
                    <Link href={`/book?room=${room.name.toLowerCase().replace(" ", "_")}`} className={cn(buttonVariants({ variant: "glass", size: "xl" }), "w-full border-gold/40 text-gold-soft hover:bg-gold/15")}>
                      Reserve {room.name}
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Sanctuary Suite */}
      <section className="relative flex min-h-[75svh] items-center justify-center overflow-hidden">
        <VideoBackground src="/videos/suite.mp4" poster="/images/room-executive.webp" alt="Crest Sanctuary Suite" />
        <div className="absolute inset-0 bg-ink/55" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink-2 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink to-transparent" />
        <Reveal className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <p className="display mb-4 text-2xl italic text-gold-soft">The Crest Sanctuary Suite</p>
          <h2 className="display text-6xl text-ivory md:text-8xl">Fireside. Snowfall. Stillness.</h2>
          <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-zinc-200">A wood-burning fireplace, a freestanding stone bath and a thermal breakfast basket at your door.</p>
        </Reveal>
      </section>

      {/* Dining & spa */}
      <section id="dining" className="bg-ink py-28 md:py-44">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <SectionHead title="Table and spa, under one roof" />
          </Reveal>
          <div className="mt-16 grid gap-6 md:grid-cols-2 md:gap-8">
            {[
              { video: "/videos/dining.mp4", poster: "/images/dining-restaurant.webp", alt: "Restaurant dining room", title: "Culinary excellence", text: "World-class gastronomy in an intimate, candlelit room." },
              { video: "/videos/spa.mp4", poster: "/images/spa-pool.webp", alt: "Spa pool", title: "Spa & wellness", text: "Rejuvenate in a tranquil indoor pool and private therapy rooms." },
            ].map((t, i) => (
              <Reveal key={t.title} delay={i * 0.12}>
                <div className="group relative h-[28rem] overflow-hidden rounded-[2rem] md:h-[34rem]">
                  <VideoBackground src={t.video} poster={t.poster} alt={t.alt} sizes="(min-width:768px) 560px, 92vw" className="transition-transform duration-[1200ms] group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                  <div className="glass absolute inset-x-4 bottom-4 rounded-3xl p-6">
                    <h3 className="display text-4xl text-gold-soft">{t.title}</h3>
                    <p className="mt-2 text-zinc-200">{t.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Booking CTA */}
      <section aria-labelledby="cta-title" className="relative overflow-hidden bg-ink-2 py-28 md:py-40">
        <Image src="/images/spa-pool.webp" alt="" fill sizes="100vw" loading="lazy" decoding="async" className="object-cover opacity-30" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/60 to-ink" />
        <Reveal className="relative z-10 mx-auto max-w-4xl px-6">
          <div className="glass-strong rounded-[2.5rem] px-6 py-14 text-center md:px-16 md:py-20">
            <h2 id="cta-title" className="display text-5xl text-ivory md:text-7xl">Your winter room is waiting</h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-zinc-200">Book online in a minute, or talk it through with Olivia and she will do it for you.</p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/book" className={buttonVariants({ variant: "gold", size: "xl" })}>Book your stay</Link>
              <button type="button" onClick={openVoice} className={buttonVariants({ variant: "glass", size: "xl" })}>Speak with Olivia</button>
            </div>
          </div>
        </Reveal>
      </section>

      <SiteFooter />

      {showTab && <PullToVoiceActivator onActivate={openVoice} isActive={isVoiceActive} />}
      {voiceUsed && <OliviaWidget isOpen={isVoiceActive} onClose={() => setIsVoiceActive(false)} />}
    </main>
  );
}
