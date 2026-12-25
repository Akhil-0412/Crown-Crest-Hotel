"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { ConciergeBell, Mic } from "lucide-react";

interface PullToVoiceActivatorProps {
  onActivate: () => void;
  isActive: boolean;
}

export default function PullToVoiceActivator({ onActivate, isActive }: PullToVoiceActivatorProps) {
  const [swipeProgress, setSwipeProgress] = useState(0); // 0 to 1
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);

  // Trackpad wheel accumulation
  const wheelAccumulatorRef = useRef<number>(0);
  const wheelTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const POINTER_THRESHOLD = 70; // Pixels for pointer drag
  const WHEEL_THRESHOLD = 180;   // Accumulated deltaX for trackpad swipe

  const progressPercent = Math.round(swipeProgress * 100);

  const triggerHaptic = useCallback(() => {
    if (typeof window !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate([30, 40, 30]);
      } catch {
        // Ignored if browser permissions restrict haptics
      }
    }
  }, []);

  // ---------------------------------------------------------------------------
  // 1. Laptop Touchpad / Trackpad 2-Finger Horizontal Swipe (Wheel Event)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (isActive) return;

    const handleWheel = (e: WheelEvent) => {
      // Determine horizontal scroll delta from trackpad
      let deltaX = e.deltaX;
      if (e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        deltaX = e.deltaY;
      }

      // Trackpad swipe left emits deltaX > 0
      if (deltaX > 0 && Math.abs(deltaX) > Math.abs(e.deltaY)) {
        wheelAccumulatorRef.current = Math.min(
          Math.max(wheelAccumulatorRef.current + deltaX, 0),
          WHEEL_THRESHOLD
        );

        const progress = Math.min(wheelAccumulatorRef.current / WHEEL_THRESHOLD, 1);
        setSwipeProgress(progress);
        setIsDragging(true);

        // Reset decay timer
        if (wheelTimeoutRef.current) clearTimeout(wheelTimeoutRef.current);
        wheelTimeoutRef.current = setTimeout(() => {
          wheelAccumulatorRef.current = 0;
          setSwipeProgress(0);
          setIsDragging(false);
        }, 250);

        if (progress >= 1) {
          if (wheelTimeoutRef.current) clearTimeout(wheelTimeoutRef.current);
          triggerHaptic();
          wheelAccumulatorRef.current = 0;
          setSwipeProgress(0);
          setIsDragging(false);
          onActivate();
        }
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    return () => {
      window.removeEventListener("wheel", handleWheel);
      if (wheelTimeoutRef.current) clearTimeout(wheelTimeoutRef.current);
    };
  }, [isActive, onActivate, triggerHaptic]);

  // ---------------------------------------------------------------------------
  // 2. Pointer Drag / Touch Swipe Listener
  // ---------------------------------------------------------------------------
  const handlePointerDown = (e: React.PointerEvent) => {
    if (isActive) return;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    setIsDragging(true);
  };

  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (startXRef.current === null || startYRef.current === null || isActive) return;

    const deltaX = startXRef.current - e.clientX; // Positive when dragging left
    const deltaY = Math.abs(e.clientY - startYRef.current);

    if (deltaX > 0 && deltaX > deltaY) {
      const rawProgress = Math.min(Math.max(deltaX / POINTER_THRESHOLD, 0), 1);
      setSwipeProgress(rawProgress);

      if (rawProgress >= 1) {
        triggerHaptic();
        setSwipeProgress(0);
        setIsDragging(false);
        startXRef.current = null;
        startYRef.current = null;
        onActivate();
      }
    } else if (deltaY > deltaX && swipeProgress === 0) {
      setIsDragging(false);
      startXRef.current = null;
      startYRef.current = null;
    }
  }, [isActive, onActivate, triggerHaptic, swipeProgress]);

  const handlePointerUp = useCallback(() => {
    if (startXRef.current !== null && !isActive) {
      setIsDragging(false);
      setSwipeProgress(0);
      startXRef.current = null;
      startYRef.current = null;
    }
  }, [isActive]);

  useEffect(() => {
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  const radius = 24;
  const circumference = 2 * Math.PI * radius;

  // The bell stays mounted while the call is open, so closing the dialog can hand focus back to it.
  return (
    <MotionConfig reducedMotion="user">
      {/* The desk bell: click, or drag it left (trackpad swipe works too) to call Olivia */}
      <motion.button
        type="button"
        aria-label="Ring for Olivia, the voice concierge"
        onClick={onActivate}
        onPointerDown={handlePointerDown}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-4 right-4 z-40 flex h-14 cursor-grab select-none items-center gap-2.5 rounded-full border border-gold/50 bg-ink-2 px-4 font-medium text-ivory shadow-[0_18px_40px_-14px_rgb(0_0_0/0.9)] transition-colors hover:border-gold hover:text-gold-soft active:cursor-grabbing [touch-action:pan-y] sm:bottom-6 sm:right-6 sm:px-5"
      >
        <ConciergeBell className="h-6 w-6 text-gold" strokeWidth={1.5} aria-hidden="true" />
        <span className="hidden sm:inline">
          {isDragging && swipeProgress > 0 ? `Keep going (${progressPercent}%)` : "Ring for Olivia"}
        </span>
      </motion.button>

      {/* Swipe progress ring */}
      <AnimatePresence>
        {(isDragging || swipeProgress > 0) && swipeProgress > 0 && (
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1 + swipeProgress * 0.2, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            className="pointer-events-none fixed bottom-24 right-6 z-50 grid h-20 w-20 place-items-center rounded-full border border-gold/40 bg-ink-2 text-gold"
          >
            <svg aria-hidden="true" className="absolute inset-0 h-20 w-20 -rotate-90">
              <circle cx="40" cy="40" r={radius} stroke="currentColor" strokeWidth="4" fill="transparent" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - swipeProgress)} strokeLinecap="round" />
            </svg>
            <Mic className="h-6 w-6" aria-hidden="true" />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
