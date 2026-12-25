"use client";

import { useEffect, useState } from "react";
import CrestMark from "@/components/CrestMark";

const MAX_MS = 5000; // never hold a guest at the door longer than this
const OPEN_MS = 1700; // matches the door transition in globals.css

/**
 * Opening screen for the home page: closed doors while the first picture and fonts load, then they part.
 * It is in the server HTML, so it is the first thing painted. Shown once per visit: the script in layout.tsx sets
 * html[data-seen] before paint for returning guests, and CSS then hides it. Any click, key or scroll opens it early.
 */
export default function RoyalReveal({ onOpen }: { onOpen: () => void }) {
  const [phase, setPhase] = useState<"closed" | "open" | "gone">("closed");

  useEffect(() => {
    const root = document.documentElement;
    const timers: number[] = [];
    const events = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    let opened = false;
    let cancelled = false;
    const open = () => {
      if (opened) return;
      opened = true;
      events.forEach((e) => window.removeEventListener(e, open));
      try { sessionStorage.setItem("cc-seen", "1"); } catch { /* private mode: it simply plays again */ }
      const skip = "seen" in root.dataset || matchMedia("(prefers-reduced-motion: reduce)").matches;
      root.dataset.seen = skip ? "" : "opening";
      setPhase(skip ? "gone" : "open");
      timers.push(window.setTimeout(onOpen, skip ? 0 : 350));
      if (!skip) timers.push(window.setTimeout(() => { root.dataset.seen = ""; setPhase("gone"); }, OPEN_MS));
    };
    if ("seen" in root.dataset || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      open();
    } else {
      const wait = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)));
      const hero = document.querySelector<HTMLImageElement>("[data-hero] img");
      const drawn = document.querySelector(".reveal-line")?.getAnimations()[0]?.finished.catch(() => {}); // the gold line has filled
      const ready = Promise.all([document.fonts.ready, hero?.decode().catch(() => {}), drawn]);
      Promise.race([ready, wait(MAX_MS)]).then(() => { if (!cancelled) open(); });
      events.forEach((e) => window.addEventListener(e, open, { passive: true }));
    }
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      events.forEach((e) => window.removeEventListener(e, open));
    };
  }, [onOpen]);

  if (phase === "gone") return null;
  return (
    <div className="reveal" data-open={phase === "open" || undefined} aria-hidden="true" translate="no">
      <div className="reveal-door left-0 justify-end"><span className="reveal-word">Crown</span></div>
      <div className="reveal-door right-0 justify-start"><span className="reveal-word">Crest</span></div>
      <div className="reveal-seam" />
      <div className="reveal-centre">
        <CrestMark className="reveal-crest" />
        <span className="reveal-amp">&amp;</span>
        <div className="reveal-foot">
          <span className="reveal-line" />
          <span className="display text-xl italic text-gold-soft md:text-2xl">Welcome</span>
        </div>
      </div>
    </div>
  );
}
