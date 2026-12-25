"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, User, X } from "lucide-react";
import CrestMark from "@/components/CrestMark";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/#about", label: "Experience" },
  { href: "/#branches", label: "Resorts" },
  { href: "/#rooms", label: "Rooms" },
  { href: "/#dining", label: "Dining" },
];

/** Fixed header bar: clear over the hero, solid once the page scrolls. */
export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    const close = () => setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("anchor-nav", close);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("anchor-nav", close);
      window.removeEventListener("keydown", key);
    };
  }, []);
  const link = "rounded-full px-4 py-2 text-ivory transition-colors hover:text-gold-soft";

  return (
    <header className={cn("fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-500", scrolled || open ? "border-gold/25 bg-ink/95" : "border-transparent bg-gradient-to-b from-ink/80 to-transparent bg-origin-border")}>
      <nav aria-label="Primary" className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-3 rounded-lg" translate="no">
          <CrestMark className="h-11 w-11 shrink-0" />
          <span className="display whitespace-nowrap text-[1.4rem] font-medium tracking-wide text-ivory sm:text-[1.7rem]">Crown &amp; Crest</span>
        </Link>
        <div className="hidden items-center gap-1 text-[0.95rem] lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={link}>{l.label}</Link>
          ))}
          <Link href="/guest" className={cn(link, "ml-3 flex items-center gap-2")}>
            <User className="h-4 w-4 text-gold" aria-hidden="true" /> Guest Portal
          </Link>
          <Link href="/book" className={cn(buttonVariants({ variant: "gold" }), "ml-2 h-11 px-6 text-[0.95rem]")}>Book a stay</Link>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <Link href="/book" className={cn(buttonVariants({ variant: "gold" }), "h-11 px-5")}>Book</Link>
          <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)} className="grid h-11 w-11 place-items-center rounded-full border border-gold/50 text-gold-soft">
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>
      {open && (
        <div id="mobile-menu" onClick={() => setOpen(false)} className="border-t border-gold/20 px-4 py-3 lg:hidden">
          {[...links, { href: "/guest", label: "Guest Portal" }].map((l) => (
            <Link key={l.href} href={l.href} className="display block rounded-xl px-3 py-2.5 text-3xl text-ivory hover:text-gold-soft">{l.label}</Link>
          ))}
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative border-t border-white/10 bg-ink px-6 pb-10 pt-20">
      <div className="gold-rule absolute inset-x-0 top-0" />
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <CrestMark className="mb-4 h-14 w-14" />
          <p className="display text-4xl text-ivory" translate="no">Crown &amp; Crest</p>
          <p className="mt-4 max-w-xs text-zinc-400">
            Five-star winter wellness stays in London, Manchester and Edinburgh.
          </p>
          <p className="mt-6 text-sm text-zinc-300">
            Reception <a href="tel:+442079460958" className="whitespace-nowrap text-gold-soft hover:underline">+44&nbsp;20&nbsp;7946&nbsp;0958</a>
          </p>
        </div>
        <FooterCol title="Resorts" items={[["London", "/#london"], ["Manchester", "/#manchester"], ["Edinburgh", "/#edinburgh"]]} />
        <FooterCol title="Stay" items={[["Rooms", "/#rooms"], ["Dining & spa", "/#dining"], ["Book a stay", "/book"]]} />
        <FooterCol title="Guests" items={[["Guest Portal", "/guest"], ["Find your booking", "/guest"]]} />
      </div>
      <div className="mx-auto mt-16 flex max-w-6xl flex-col gap-2 border-t border-white/10 pt-6 text-sm text-zinc-400 sm:flex-row sm:justify-between">
        <p>&copy; {new Date().getFullYear()} Crown &amp; Crest Wellness Resorts. All rights reserved.</p>
        <p>Speak with Olivia, our voice concierge, any hour.</p>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div>
      <p className="display text-xl text-gold-soft">{title}</p>
      <ul className="mt-4 space-y-2.5 text-zinc-300">
        {items.map(([label, href]) => (
          <li key={label}>
            <Link href={href} className="transition-colors hover:text-gold-soft">{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Shared shell for inner pages (/book, /guest): the home page's fixed poster, veil and nav. */
export function PageBackdrop() {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 bg-ink">
      <Image src="/images/hero-exterior.webp" alt="" fill sizes="100vw" className="object-cover opacity-40" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,162,79,0.14),transparent_55%)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/75 to-ink" />
    </div>
  );
}
