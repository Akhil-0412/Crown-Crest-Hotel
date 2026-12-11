"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

type Props = {
  /** e.g. "/videos/london.mp4" (file may be missing: the poster is shown instead) */
  src: string;
  /** poster image, e.g. "/images/spa-pool.png" */
  poster: string;
  alt?: string;
  /** true for above-the-fold (hero) posters */
  priority?: boolean;
  className?: string;
};

// Network Information API is not in lib.dom yet
type Conn = { saveData?: boolean; effectiveType?: string };

function motionAllowed() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const c = (navigator as Navigator & { connection?: Conn }).connection;
  if (c?.saveData) return false;
  if (c?.effectiveType && /(^|-)2g$/.test(c.effectiveType)) return false;
  return true;
}

export default function VideoBackground({ src, poster, alt = "", priority, className = "" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [load, setLoad] = useState(false); // mount <video> (first time visible + allowed)
  const [ready, setReady] = useState(false); // first frame decoded
  const [failed, setFailed] = useState(false); // missing / unplayable file

  // Visibility for play/pause (near the viewport) and mount/unmount (within ~1.5 screens),
  // so only a few decoders are alive at once on mobile.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const near = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "200px 0px" });
    const far = new IntersectionObserver(
      ([e]) => {
        setLoad(e.isIntersecting && motionAllowed());
        if (!e.isIntersecting) setReady(false);
      },
      { rootMargin: "150% 0px" },
    );
    near.observe(el);
    far.observe(el);
    // Stop and unmount already-loaded videos if reduced motion is switched on
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => {
      if (!motionAllowed()) {
        setLoad(false);
        setReady(false);
      }
    };
    mq.addEventListener("change", onMq);
    return () => {
      near.disconnect();
      far.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, []);

  // Pause off-screen, play on-screen (never when motion is not allowed).
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (inView && motionAllowed()) v.play().catch(() => {});
    else v.pause();
  }, [inView, load, failed]);

  return (
    <div ref={box} className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden={!alt}>
      <Image src={poster} alt={alt} fill sizes="100vw" priority={priority} className="object-cover" />
      {load && !failed && (
        <video
          ref={video}
          src={src}
          muted
          loop
          playsInline
          preload="metadata"
          onCanPlay={() => setReady(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
