"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, User, X } from "lucide-react";

const links = [
  { href: "/#about", label: "Experience" },
  { href: "/#branches", label: "Resorts" },
  { href: "/#rooms", label: "Rooms" },
  { href: "/#dining", label: "Dining" },
];

export function SiteNav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    const close = () => setOpen(false);
    window.addEventListener("anchor-nav", close);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("anchor-nav", close);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Primary"
        className={`glass mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full pl-3 pr-2 transition-[background-color,box-shadow] duration-500 sm:pl-4 ${
          solid ? "" : "!bg-white/[0.04] !shadow-none"
        }`}
      >
        <Link href="/" className="flex items-center gap-3 rounded-full focus-visible:outline-offset-4" translate="no">
          <span className="relative h-10 w-10 overflow-hidden rounded-full ring-1 ring-gold/60">
            <Image src="/images/logo.webp" alt="" width={40} height={40} className="h-full w-full object-cover" />
          </span>
          <span className="display text-2xl font-medium tracking-wide text-ivory">Crown &amp; Crest</span>
        </Link>
        <div className="hidden items-center gap-1 text-sm md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full px-4 py-2 text-zinc-200 transition-colors hover:bg-white/10 hover:text-gold-soft">
              {l.label}
            </Link>
          ))}
          <Link href="/guest" className="ml-2 flex items-center gap-2 rounded-full border border-gold/50 px-4 py-2 text-gold-soft transition-colors hover:bg-gold/15">
            <User className="h-4 w-4" aria-hidden="true" /> Guest Portal
          </Link>
          <Link href="/book" className="ml-1 rounded-full bg-gradient-to-b from-[#ecd08a] to-[#b98f3e] px-5 py-2 font-semibold text-[#1a1407] transition-[filter] hover:brightness-110">
            Book
          </Link>
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)} className="glass grid h-10 w-10 place-items-center rounded-full text-gold-soft">
            {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
          <Link href="/book" className="rounded-full bg-gradient-to-b from-[#ecd08a] to-[#b98f3e] px-5 py-2.5 text-sm font-semibold text-[#1a1407]">
            Book
          </Link>
        </div>
      </nav>
      {open && (
        <div id="mobile-menu" onClick={() => setOpen(false)} className="glass-strong mx-auto mt-2 max-w-6xl rounded-3xl p-3 md:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="block rounded-2xl px-4 py-3 text-lg text-ivory hover:bg-white/10">{l.label}</Link>
          ))}
          <Link href="/guest" className="block rounded-2xl px-4 py-3 text-lg text-gold-soft hover:bg-white/10">Guest Portal</Link>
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
