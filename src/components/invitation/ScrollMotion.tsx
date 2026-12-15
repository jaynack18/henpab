"use client";

import React, { useEffect, useRef, useState } from "react";

interface FadeCycleTextProps {
  phrases: string[];
  className?: string;
  intervalMs?: number;
  style?: React.CSSProperties;
}

export function FadeCycleText({
  phrases,
  className = "",
  intervalMs = 4200,
  style,
}: FadeCycleTextProps) {
  const cleanPhrases = phrases.filter((p) => p.trim().length > 0);
  const [index, setIndex] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (cleanPhrases.length <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let swapTimer: ReturnType<typeof setTimeout> | null = null;
    const intervalId = setInterval(() => {
      setFadingOut(true);
      swapTimer = setTimeout(() => {
        setIndex((prev) => (prev + 1) % cleanPhrases.length);
        setFadingOut(false);
      }, 380);
    }, intervalMs);

    return () => {
      clearInterval(intervalId);
      if (swapTimer) clearTimeout(swapTimer);
    };
  }, [cleanPhrases.length, intervalMs]);

  if (cleanPhrases.length === 0) return null;

  const activeIdx = index % cleanPhrases.length;
  const activePhrase = cleanPhrases[activeIdx];
  const activeContainsThai = /[\u0E00-\u0E7F]/.test(activePhrase);

  return (
    <span
      style={style}
      className={`inline-grid w-full place-items-center text-center ${className}`}
    >
      {/* Static invisible sizers keep container height locked to tallest phrase with zero layout jump */}
      {cleanPhrases.map((phrase, idx) => (
        <span
          key={`sizer-${idx}-${phrase}`}
          aria-hidden="true"
          style={/[\u0E00-\u0E7F]/.test(phrase) ? { letterSpacing: "normal" } : undefined}
          className="invisible pointer-events-none col-start-1 row-start-1 select-none"
        >
          {phrase}
        </span>
      ))}

      {/* Single visible active phrase fades out before swapping so phrases never overlap */}
      <span
        style={activeContainsThai ? { letterSpacing: "normal" } : undefined}
        className={`col-start-1 row-start-1 transition-all duration-500 ease-out ${
          fadingOut ? "translate-y-1 opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        {activePhrase}
      </span>
    </span>
  );
}

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: "up" | "left" | "right" | "zoom" | "fade";
  delay?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  variant = "up",
  delay = 0,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    variant === "fade"
      ? "opacity-0 translate-y-2"
      : variant === "left"
      ? "-translate-x-10 opacity-0"
      : variant === "right"
      ? "translate-x-10 opacity-0"
      : variant === "zoom"
      ? "scale-95 translate-y-6 opacity-0"
      : "translate-y-8 opacity-0";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        visible ? "translate-x-0 translate-y-0 scale-100 opacity-100" : hiddenTransform
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface ScrollDriftTextProps {
  text: string;
  direction?: "left" | "right";
  speed?: number;
  className?: string;
}

export function ScrollDriftText({
  text,
  direction = "left",
  speed = 110,
  className = "",
}: ScrollDriftTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const centerRatio = (rect.top + rect.height / 2 - vh / 2) / vh;
      const clamped = Math.max(-1.2, Math.min(1.2, centerRatio));
      const dir = direction === "left" ? 1 : -1;
      setOffset(clamped * speed * dir);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [direction, speed]);

  return (
    <div ref={containerRef} className="overflow-hidden py-3 select-none">
      <div
        style={{ transform: `translate3d(${offset}px, 0, 0)` }}
        className={`whitespace-nowrap transition-transform duration-150 ease-out will-change-transform ${className}`}
      >
        {text}
      </div>
    </div>
  );
}
