import { useRef } from "react";
import {
  PORTFOLIO_PROFILE,
  PROFILE_META,
  STACK_CATEGORIES,
} from "../data/portfolio";
import {
  ScrollTrigger,
  createScrubbedEnterBlock,
  gsap,
  scrollToPortfolioAnchor,
  useGSAP,
} from "../lib/gsap";

const ABOUT_LEAD_WORDS = PORTFOLIO_PROFILE.aboutLead.split(" ");

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const sectionEl = sectionRef.current;
        if (!sectionEl) return;

        const aboutTl = gsap.timeline({
          scrollTrigger: {
            id: "about-stage-pin",
            trigger: sectionEl,
            start: "top top",
            end: "+=860",
            pin: true,
            scrub: 0.55,
            anticipatePin: 1,
          },
        });

        aboutTl
          .fromTo(
            ".js-about-top-rule",
            { scaleX: 0, transformOrigin: "left center" },
            { scaleX: 1, duration: 0.24, ease: "power2.out" },
            0
          )
          .fromTo(
            ".js-about-meta-col",
            { clipPath: "inset(0% 0% 100% 0%)", opacity: 0, y: 20 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              y: 0,
              duration: 0.24,
              ease: "power3.out",
            },
            0
          )
          .fromTo(
            ".js-about-word",
            { opacity: 0.18, y: 8 },
            {
              opacity: 1,
              y: 0,
              duration: 0.14,
              stagger: { amount: 0.36 },
              ease: "none",
            },
            0.12
          )
          .fromTo(
            [".js-about-body", ".js-about-stack-item"],
            { y: 28, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.22,
              stagger: { amount: 0.14 },
              ease: "power3.out",
            },
            0.28
          )
          .fromTo(
            ".js-about-scene",
            { y: 0, scale: 1, opacity: 1, clipPath: "inset(0% 0% 0% 0%)" },
            {
              y: -64,
              scale: 0.94,
              opacity: 0,
              clipPath: "inset(0% 0% 100% 0%)",
              duration: 0.22,
              ease: "power2.in",
              immediateRender: false,
            },
            0.78
          );
      });

      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        const sectionEl = sectionRef.current;
        if (!sectionEl) return;

        gsap.fromTo(
          ".js-about-top-rule",
          { scaleX: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top 86%",
              end: "top 54%",
              scrub: 0.45,
            },
          }
        );

        createScrubbedEnterBlock(".js-about-meta-col", {
          trigger: sectionEl,
          start: "top 84%",
          end: "top 46%",
          y: 26,
          scale: 1,
        });

        gsap.fromTo(
          ".js-about-word",
          { opacity: 0.2, y: 8 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.03,
            ease: "none",
            scrollTrigger: {
              trigger: ".js-about-lead",
              start: "top 84%",
              end: "top 34%",
              scrub: 0.45,
            },
          }
        );

        createScrubbedEnterBlock(".js-about-body", {
          trigger: ".js-about-body",
          start: "top 88%",
          end: "top 52%",
          y: 26,
          scale: 1,
        });

        createScrubbedEnterBlock(".js-about-stack-item", {
          trigger: ".js-about-stack-block",
          start: "top 88%",
          end: "top 50%",
          y: 28,
          scale: 0.97,
          stagger: 0.08,
        });

        gsap.fromTo(
          ".js-about-scene",
          { y: 0, scale: 1, opacity: 1, clipPath: "inset(0% 0% 0% 0%)" },
          {
            y: -44,
            scale: 0.95,
            opacity: 0.14,
            clipPath: "inset(0% 0% 65% 0%)",
            ease: "power2.in",
            immediateRender: false,
            scrollTrigger: {
              trigger: sectionEl,
              start: "bottom 36%",
              end: "bottom 4%",
              scrub: 0.5,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="tentang"
      ref={sectionRef}
      onFocusCapture={() => {
        if (
          typeof window === "undefined" ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
          !sectionRef.current
        ) {
          return;
        }
        const aboutPin = ScrollTrigger.getById("about-stage-pin");
        if (aboutPin) {
          if (aboutPin.progress < 0.5 || aboutPin.progress > 0.8) {
            scrollToPortfolioAnchor("#tentang");
          }
          return;
        }
        const rect = sectionRef.current.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.6 || rect.bottom < window.innerHeight * 0.42) {
          scrollToPortfolioAnchor("#tentang");
        }
      }}
      className="relative z-10 overflow-x-clip bg-[#F7F7F5] text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-[#FAFAFA]"
    >
      <div className="js-about-scene mx-auto flex min-h-svh max-w-[1440px] flex-col justify-center gap-10 px-5 pt-24 pb-16 will-change-transform md:px-10 lg:px-16 lg:py-20">
        <div className="flex items-center gap-4">
          <span className="shrink-0 text-[11px] font-bold tracking-[0.16em] uppercase text-[#525252] dark:text-[#A3A3A3]">
            02 // PROFIL & ARSITEKTUR TEKNIS
          </span>
          <div className="js-about-top-rule h-px flex-1 bg-[#D4D4D4] dark:bg-[#262626]" />
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="js-about-meta-col flex flex-col gap-6 lg:col-span-4">
            <h2 className="font-serif text-3xl font-bold md:text-4xl">
              Tentang
            </h2>

            <dl className="divide-y divide-[#D4D4D4] border-y border-[#D4D4D4] dark:divide-[#262626] dark:border-[#262626]">
              {PROFILE_META.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 py-3.5 text-sm"
                >
                  <dt className="text-[#525252] dark:text-[#A3A3A3]">{row.label}</dt>
                  <dd className="text-right font-semibold text-[#0A0A0A] dark:text-[#FAFAFA]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col gap-7 lg:col-span-8">
            <p className="js-about-lead font-serif text-[1.65rem] leading-[1.32] text-[#0A0A0A] sm:text-3xl lg:text-[2.25rem] dark:text-[#FAFAFA]">
              {ABOUT_LEAD_WORDS.map((word, idx) => (
                <span key={idx} className="js-about-word mr-[0.26em] inline-block">
                  {word}
                </span>
              ))}
            </p>

            <p className="js-about-body max-w-2xl text-[15px] leading-[1.7] text-[#525252] md:text-base dark:text-[#A3A3A3]">
              {PORTFOLIO_PROFILE.aboutBody}
            </p>

            <div className="js-about-stack-block pt-2">
              <div className="grid grid-cols-1 gap-6 border-t border-[#D4D4D4] pt-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[#D4D4D4] dark:border-[#262626] dark:sm:divide-[#262626]">
                {STACK_CATEGORIES.map((group) => (
                  <div
                    key={group.title}
                    className="js-about-stack-item flex flex-col gap-1.5 sm:px-5 sm:first:pl-0 sm:last:pr-0"
                  >
                    <h3 className="text-[13px] font-bold text-[#0A0A0A] dark:text-[#FAFAFA]">
                      {group.title}
                    </h3>
                    <p className="text-sm leading-[1.6] text-[#525252] dark:text-[#A3A3A3]">
                      {group.items}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
