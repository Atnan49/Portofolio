import { useRef } from "react";
import { About } from "./components/About";
import { Contact } from "./components/Contact";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Works } from "./components/Works";
import { usePageMotion } from "./motion/usePageMotion";

export default function App() {
  const pageRef = useRef<HTMLDivElement>(null);
  usePageMotion(pageRef);

  return (
    <div ref={pageRef} className="page">
      <a href="#karya" className="skip-link">
        Lewati ke karya
      </a>
      <Header />
      <main>
        <Hero />
        <Works />
        <About />
        <Contact />
      </main>
    </div>
  );
}
