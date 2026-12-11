"use client";

import { useEffect, useRef } from "react";
import { ReactLenis, type LenisRef } from "lenis/react";
import { frame, cancelFrame, useReducedMotion } from "framer-motion";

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

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ autoRaf: false, lerp: 0.085, smoothWheel: reduceMotion !== true, anchors: true }}
    >
      {children}
    </ReactLenis>
  );
}
