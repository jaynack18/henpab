"use client";

import React, { useEffect, useRef, useState } from "react";

export type ScrollRevealVariant = "up" | "left" | "right" | "zoom" | "fade";

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: ScrollRevealVariant;
  delay?: number;
  duration?: number;
  once?: boolean;
  className?: string;
}

export function ScrollReveal({
  children,
  variant = "up",
  delay = 0,
  duration = 800,
  once = false,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) {
              observer.unobserve(entry.target);
            }
          } else if (!once) {
            setVisible(false);
          }
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -16px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once]);

  const hiddenClass =
    variant === "fade"
      ? "opacity-0 translate-y-2"
      : variant === "left"
      ? "-translate-x-8 opacity-0"
      : variant === "right"
      ? "translate-x-8 opacity-0"
      : variant === "zoom"
      ? "scale-[0.96] translate-y-4 opacity-0"
      : "translate-y-8 opacity-0";

  return (
    /* Stationary outer element prevents transform offset from triggering observer flicker */
    <div ref={ref} className={className}>
      <div
        style={{
          transitionDelay: visible ? `${delay}ms` : "0ms",
          transitionDuration: `${visible ? duration : 450}ms`,
        }}
        className={`h-full transition-all ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
          visible ? "translate-x-0 translate-y-0 scale-100 opacity-100" : hiddenClass
        }`}
      >
        {children}
      </div>
    </div>
  );
}

interface ScrollParallaxProps {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}

export function ScrollParallax({
  children,
  speed = 24,
  className = "",
}: ScrollParallaxProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const outer = outerRef.current;
      const inner = innerRef.current;
      if (!outer || !inner) return;
      const rect = outer.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const ratio = (rect.top + rect.height / 2 - vh / 2) / vh;
      const clamped = Math.max(-1.2, Math.min(1.2, ratio));
      const offset = clamped * speed;
      inner.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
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
  }, [speed]);

  return (
    <div ref={outerRef} className={className}>
      <div ref={innerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}

export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const bar = barRef.current;
      if (!bar) return;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        maxScroll > 0 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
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
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full origin-left bg-[var(--accent)]"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
