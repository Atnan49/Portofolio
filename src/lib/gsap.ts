import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, Flip, SplitText);
}

interface AnchorScrollOptions {
  headerOffset?: number;
}

/** Scrolls accurately to a portfolio section anchor while accounting for active ScrollTrigger pins. */
export function scrollToPortfolioAnchor(
  hash: string,
  { headerOffset = 68 }: AnchorScrollOptions = {}
): boolean {
  if (typeof window === "undefined") return false;
  if (!hash.startsWith("#")) return false;

  const id = hash.slice(1);
  if (id !== "hero" && id !== "tentang" && id !== "karya" && id !== "kontak") {
    return false;
  }

  const reduceMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";
  const maxScroll = ScrollTrigger.maxScroll(window);
  let targetY = 0;

  if (id === "hero") {
    targetY = 0;
  } else if (id === "tentang") {
    const aboutPin = ScrollTrigger.getById("about-stage-pin");
    if (aboutPin && !reduceMotion) {
      targetY = Math.round(aboutPin.start + (aboutPin.end - aboutPin.start) * 0.66);
    } else {
      const el = document.getElementById("tentang");
      if (!el) return false;
      targetY = Math.round(el.getBoundingClientRect().top + window.scrollY - headerOffset);
    }
  } else if (id === "karya") {
    const workPin = ScrollTrigger.getById("work-reel-pin");
    if (workPin && !reduceMotion) {
      targetY = Math.round(workPin.start + 20);
    } else {
      const el = document.getElementById("karya");
      if (!el) return false;
      targetY = Math.round(el.getBoundingClientRect().top + window.scrollY - headerOffset);
    }
  } else {
    const el = document.getElementById("kontak");
    if (!el) return false;
    targetY = Math.round(el.getBoundingClientRect().top + window.scrollY);
  }

  const clampedY = Math.max(0, maxScroll > 0 ? Math.min(targetY, maxScroll) : targetY);
  if (window.location.hash !== hash) {
    window.history.pushState(null, "", hash);
  }
  window.scrollTo({ top: clampedY, behavior });
  return true;
}

interface ScrubbedSplitOptions {
  trigger?: gsap.DOMTarget;
  start?: string;
  end?: string;
  stagger?: number;
  scrub?: number | boolean;
}

/** Creates a masked line-by-line typography reveal scrubbed directly inside useGSAP scope without autoSplit loops. */
export function createScrubbedSplitReveal(
  target: string,
  {
    trigger,
    start = "top 88%",
    end = "top 44%",
    stagger = 0.08,
    scrub = 0.45,
  }: ScrubbedSplitOptions = {}
) {
  const split = SplitText.create(target, {
    type: "lines",
    mask: "lines",
    linesClass: "gsap-split-line",
  });

  const triggerEl = trigger ?? split.elements[0];
  if (!triggerEl || split.lines.length === 0) {
    return { split, tween: null };
  }

  const tween = gsap.fromTo(
    split.lines,
    { yPercent: 115, opacity: 0 },
    {
      yPercent: 0,
      opacity: 1,
      stagger,
      ease: "power2.out",
      scrollTrigger: {
        trigger: triggerEl,
        start,
        end,
        scrub,
      },
    }
  );

  return { split, tween };
}

interface ScrubbedEnterOptions {
  trigger?: gsap.DOMTarget;
  start?: string;
  end?: string;
  y?: number;
  scale?: number;
  clipFrom?: string;
  clipTo?: string;
  stagger?: number;
  scrub?: number | boolean;
}

/** Scrubs block entrance transforms (vertical lift, scale, and optional clip-path). */
export function createScrubbedEnterBlock(
  target: gsap.DOMTarget,
  {
    trigger,
    start = "top 90%",
    end = "top 48%",
    y = 36,
    scale = 0.96,
    clipFrom,
    clipTo = "inset(0% 0% 0% 0% round 4px)",
    stagger = 0,
    scrub = 0.5,
  }: ScrubbedEnterOptions = {}
) {
  const fromVars: gsap.TweenVars = { y, scale, opacity: 0 };
  const toVars: gsap.TweenVars = {
    y: 0,
    scale: 1,
    opacity: 1,
    stagger,
    ease: "power2.out",
    scrollTrigger: {
      trigger: trigger ?? target,
      start,
      end,
      scrub,
    },
  };

  if (clipFrom) {
    fromVars.clipPath = clipFrom;
    toVars.clipPath = clipTo;
  }

  return gsap.fromTo(target, fromVars, toVars);
}

export { Flip, ScrollTrigger, SplitText, gsap, useGSAP };
