import type { RefObject } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const WALL = "#2b2b2b";
// Celah cahaya miring yang melebar sampai membuka seluruh bidang
const SLIT = "polygon(56% 0%, 66% 0%, 46% 100%, 36% 100%)";
const OPEN = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";

/** Selesai saat foto dan huruf siap, atau paling lama 2,5 detik. */
function whenHeroReady(root: HTMLElement | null): Promise<unknown> {
  const portrait = root?.querySelector<HTMLImageElement>("[data-hero-portrait] img");
  const assets = Promise.allSettled([
    portrait?.decode(),
    document.fonts.load('1em "Marcellus"'),
    document.fonts.load('1em "Instrument Sans Variable"'),
  ]);
  return Promise.race([assets, new Promise((resolve) => setTimeout(resolve, 2500))]);
}

/**
 * Semua gerak halaman ada di sini. Keadaan akhir sudah ditulis di CSS, jadi
 * pengunjung yang memilih "kurangi gerakan" langsung mendapat halaman utuh.
 */
export function usePageMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, scope.current);

        // Gulir halus
        const lenis = new Lenis({ lerp: 0.085, anchors: true });
        const raf = (time: number) => lenis.raf(time * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(raf);

        // Pembuka: cahaya jatuh ke dinding, foto muncul dari bayangan, lalu nama terbaca.
        // Ditahan dulu sampai foto dan huruf siap supaya tidak ada yang meloncat.
        const intro = gsap
          .timeline({ paused: true, defaults: { ease: "sine.inOut" } })
          .from("[data-sun]", { autoAlpha: 0, duration: 1.8 }, 0)
          .from("[data-sun]", { xPercent: -14, duration: 2.6, ease: "power2.out" }, 0)
          .from("[data-hero-portrait]", { autoAlpha: 0, duration: 1.8 }, 0.25)
          .fromTo("[data-hero-name]", { "--lit": 0 }, { "--lit": 1, duration: 1.8 }, 0.55)
          .from("[data-hero-intro]", { autoAlpha: 0, duration: 1.1 }, 1.5)
          .from("[data-header]", { autoAlpha: 0, duration: 1.1 }, 1.5);

        let active = true;
        void whenHeroReady(scope.current).then(() => {
          if (!active) return;
          // Pengunjung yang masuk di tengah halaman tidak perlu menunggu pembuka
          if (window.scrollY > window.innerHeight * 0.5) intro.progress(1);
          else intro.play();
        });

        // Saat digulir, foto tertinggal pelan dan cahaya bergeser seperti hari yang berjalan
        const heroScroll = { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true };
        gsap.to("[data-hero-portrait] img", { yPercent: 12, ease: "none", scrollTrigger: heroScroll });
        gsap.to("[data-sun] span", { xPercent: 90, ease: "none", scrollTrigger: heroScroll });
        gsap.to("[data-hero-copy]", { yPercent: -14, ease: "none", scrollTrigger: heroScroll });

        // Judul diterangi dari kiri ke kanan
        for (const el of all("[data-lit]")) {
          gsap.fromTo(
            el,
            { "--lit": 0 },
            {
              "--lit": 1,
              duration: 1.8,
              ease: "power2.inOut",
              scrollTrigger: { trigger: el, start: "top 84%", once: true },
            }
          );
        }
        for (const el of all("[data-soft]")) {
          gsap.from(el, {
            opacity: 0,
            duration: 1.4,
            ease: "power1.inOut",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        }

        // Warna dinding mengikuti karya yang sedang dilihat
        const works = all("[data-work]");
        let wall = WALL;
        const paintWall = () => {
          const line = window.innerHeight * 0.6;
          const seen = works.find((work) => {
            const { top, bottom } = work.getBoundingClientRect();
            return top <= line && bottom > line;
          });
          const next = seen?.dataset.tint ?? WALL;
          if (next === wall) return;
          wall = next;
          gsap.to(document.body, {
            backgroundColor: next,
            duration: 1.6,
            ease: "power2.out",
            overwrite: "auto",
          });
        };
        ScrollTrigger.create({ start: 0, end: "max", onUpdate: paintWall, onRefresh: paintWall });

        // Bingkai karya terbuka dari celah cahaya
        for (const frame of all("[data-frame]")) {
          const scrollTrigger = { trigger: frame, start: "top 92%", end: "top 28%", scrub: 0.6 };
          gsap.fromTo(frame, { clipPath: SLIT }, { clipPath: OPEN, ease: "power1.inOut", scrollTrigger });
          gsap.fromTo(
            frame.querySelector("img"),
            { scale: 1.18 },
            { scale: 1, ease: "power1.out", scrollTrigger: { ...scrollTrigger } }
          );
        }

        // Penutup: cahaya yang sama memenuhi layar
        gsap.fromTo(
          "[data-contact-day]",
          { clipPath: SLIT },
          {
            clipPath: OPEN,
            ease: "power1.inOut",
            scrollTrigger: { trigger: "[data-contact]", start: "top 85%", end: "top 20%", scrub: 0.6 },
          }
        );

        // Header menyingkir saat membaca ke bawah, kembali saat menggulir ke atas
        const header = scope.current?.querySelector<HTMLElement>("[data-header]");
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) =>
            header?.classList.toggle("is-away", self.direction === 1 && self.scroll() > 240),
        });

        return () => {
          active = false;
          gsap.ticker.remove(raf);
          lenis.destroy();
          gsap.set(document.body, { clearProps: "backgroundColor" });
        };
      });

      // Link langsung seperti /#qomar: bagian itu baru ada setelah React selesai menggambar
      const target = document.getElementById(window.location.hash.slice(1));
      target?.scrollIntoView();

      // Tinggi halaman berubah sedikit setelah huruf selesai dimuat
      void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    },
    { scope }
  );
}
