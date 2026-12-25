"use client";

import { useEffect, useRef } from "react";
import { ReactLenis, type LenisRef } from "lenis/react";
import { frame, cancelFrame, useReducedMotion } from "framer-motion";

// Sticky nav height + breathing room: anchor targets stop just below it.
const HEADER_OFFSET = 0; // header clearance comes from scroll-margin-top on [id] (globals.css), which Lenis honours

// One shared rAF loop: Lenis is driven by framer-motion's frame scheduler
// (instead of running its own loop), so scroll easing and scroll-linked
// animations are computed in the same frame and never fight each other.
export default function LenisProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const update = ({ timestamp }: { timestamp: number }) => {
      lenisRef.current?.lenis?.raf(timestamp);
    };
    frame.update(update, true);
    return () => cancelFrame(update);
  }, []);

  useEffect(() => {
    const goTo = (hash: string, instant = false) => {
      const lenis = lenisRef.current?.lenis;
      const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      if (!lenis || !el) return false;
      lenis.resize(); // measure against the layout as it is now, not as it was at mount
      lenis.scrollTo(el, {
        offset: HEADER_OFFSET,
        duration: 1.5,
        immediate: instant || reduceMotion === true,
        force: true, // also works while a previous scroll is still easing or the page is "stopped"
      });
      return true;
    };

    // Every in-page anchor goes through Lenis (never a native jump that fights its smoothing).
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      if (!goTo(url.hash)) return;
      e.preventDefault();
      e.stopPropagation(); // keep next/link from also doing its own (native) hash scroll
      history.pushState(null, "", url.hash);
      window.dispatchEvent(new Event("anchor-nav")); // lets the mobile menu close
    };
    // Typed hashes, back/forward and location.hash = "…"
    const onHash = () => goTo(location.hash);
    document.addEventListener("click", onClick, true);
    window.addEventListener("hashchange", onHash);

    // Deep link on load: wait a tick for Lenis + layout.
    const t = location.hash ? window.setTimeout(() => goTo(location.hash, true), 350) : 0;

    // Layout height changes after Lenis measured it (images/videos mounting, fonts, resize):
    // re-measure so the scroll limit is never stale and the bottom/anchors never get "stuck".
    let raf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => lenisRef.current?.lenis?.resize());
    });
    ro.observe(document.body);
    ro.observe(document.documentElement);

    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("hashchange", onHash);
      window.clearTimeout(t);
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [reduceMotion]);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ autoRaf: false, lerp: 0.085, smoothWheel: reduceMotion !== true, anchors: false }}
    >
      {children}
    </ReactLenis>
  );
}
