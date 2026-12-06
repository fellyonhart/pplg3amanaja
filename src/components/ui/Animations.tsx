"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function PageWrapper({ children, className, delay = 0 }: PageWrapperProps) {
  const prefersReducedMotion = typeof window !== "undefined" 
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches 
    : false;

  useGSAP(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".page-wrapper-content",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", delay }
      );
    });

    return () => ctx.revert();
  }, [prefersReducedMotion, delay]);

  useEffect(() => {
    if (prefersReducedMotion) {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    }
  }, [prefersReducedMotion]);

  return (
    <div className={cn("page-wrapper-content", className)}>
      {children}
    </div>
  );
}

interface StaggerContainerProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  direction?: "up" | "down" | "left" | "right";
}

export function StaggerContainer({ 
  children, 
  className, 
  stagger = 0.1, 
  delay = 0,
  direction = "up"
}: StaggerContainerProps) {
  const prefersReducedMotion = typeof window !== "undefined" 
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches 
    : false;

  const directionMap = {
    up: { y: 30 },
    down: { y: -30 },
    left: { x: 30 },
    right: { x: -30 },
  };

  useGSAP(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".stagger-item",
        { opacity: 0, ...directionMap[direction] },
        { 
          opacity: 1, 
          x: 0, 
          y: 0, 
          duration: 0.5, 
          ease: "power3.out", 
          stagger, 
          delay 
        }
      );
    });

    return () => ctx.revert();
  }, [prefersReducedMotion, stagger, delay, direction]);

  return (
    <div className={cn("stagger-container", className)}>
      {children}
    </div>
  );
}

interface HoverLiftProps {
  children: React.ReactNode;
  className?: string;
  lift?: number;
  scale?: number;
}

interface HoverHandlers {
  handleEnter: () => void;
  handleLeave: () => void;
}

export function HoverLift({ children, className, lift = -4, scale = 1.02 }: HoverLiftProps) {
  const prefersReducedMotion = typeof window !== "undefined" 
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches 
    : false;

  useGSAP(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const elements = document.querySelectorAll(".hover-lift");
      const animations = new Map<Element, gsap.core.Tween>();
      
      elements.forEach((el) => {
        const handleEnter = () => {
          const tween = gsap.to(el, { 
            y: lift, 
            scale, 
            duration: 0.3, 
            ease: "power2.out" 
          });
          animations.set(el, tween);
        };
        
        const handleLeave = () => {
          const tween = gsap.to(el, { 
            y: 0, 
            scale: 1, 
            duration: 0.3, 
            ease: "power2.out" 
          });
          animations.set(el, tween);
        };

        el.addEventListener("mouseenter", handleEnter);
        el.addEventListener("mouseleave", handleLeave);

        // Store handlers for cleanup
        (el as HTMLElement & { __gsapHandlers?: HoverHandlers }).__gsapHandlers = { handleEnter, handleLeave };
      });

      return () => {
        elements.forEach((el) => {
          const handlers = (el as HTMLElement & { __gsapHandlers?: HoverHandlers }).__gsapHandlers;
          if (handlers) {
            el.removeEventListener("mouseenter", handlers.handleEnter);
            el.removeEventListener("mouseleave", handlers.handleLeave);
          }
        });
        animations.forEach((tween) => tween.kill());
        animations.clear();
      };
    });

    return () => ctx.revert();
  }, [prefersReducedMotion, lift, scale]);

  return (
    <div className={cn("hover-lift transition-all duration-300", className)}>
      {children}
    </div>
  );
}

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  trigger?: string;
  start?: string;
  end?: string;
  y?: number;
  opacity?: number;
  duration?: number;
  delay?: number;
}

export function ScrollReveal({ 
  children, 
  className, 
  trigger, 
  start = "top 80%", 
  end = "bottom 20%",
  y = 50,
  opacity = 0,
  duration = 0.8,
  delay = 0
}: ScrollRevealProps) {
  const prefersReducedMotion = typeof window !== "undefined" 
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches 
    : false;

  useGSAP(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".scroll-reveal",
        { opacity, y },
        { 
          opacity: 1, 
          y: 0, 
          duration, 
          ease: "power3.out",
          delay,
          scrollTrigger: {
            trigger: trigger || ".scroll-reveal",
            start,
            end,
            toggleActions: "play none none reverse",
          }
        }
      );
    });

    return () => ctx.revert();
  }, [prefersReducedMotion, trigger, start, end, y, opacity, duration, delay]);

  return (
    <div className={cn("scroll-reveal", className)}>
      {children}
    </div>
  );
}
