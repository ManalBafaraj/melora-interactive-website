"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import MeloraHero from "@/components/sections/melora-hero/MeloraHero";
import OurStory from "@/components/sections/our-story/OurStory";
import ChooseYourFlavor from "@/components/sections/choose-your-flavor/ChooseYourFlavor";
import UnwrapExperience from "@/components/sections/unwrap-experience/UnwrapExperience";
import { ContactFooter, FinalSections, ShopSection } from "@/components/sections/final-sections";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const links = [
  ["Our Story", "our-story"], ["Flavors", "flavors"],
  ["Experience", "unwrap"], ["Shop", "collection"], ["Contact", "contact"],
] as const;

export function Landing() {
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const bagButton = useRef<HTMLButtonElement>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const [notice, setNotice] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useGSAP(() => {
    gsap.to(header.current, {
      backgroundColor: "rgba(36, 20, 15, 0.97)",
      borderBottomColor: "rgba(190, 133, 80, 0.18)",
      ease: "none",
      scrollTrigger: { start: 0, end: 120, scrub: true },
    });
  }, { scope: header });

  useEffect(() => {
    const dialog = menu.current;
    if (!dialog) return;
    if (menuOpen) dialog.showModal();
    else if (dialog.open) dialog.close();
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const query = window.matchMedia("(min-width: 960px)");
    const closeOnDesktop = () => { if (query.matches) setMenuOpen(false); };
    query.addEventListener("change", closeOnDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      query.removeEventListener("change", closeOnDesktop);
    };
  }, [menuOpen]);

  useEffect(() => () => { if (noticeTimer.current) clearTimeout(noticeTimer.current); }, []);

  const navigate = useCallback((event: React.MouseEvent<HTMLAnchorElement>, title: string, id: string) => {
    setMenuOpen(false);
    if (!document.getElementById(id)) {
      event.preventDefault();
      setNotice(`${title} — coming soon.`);
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => setNotice(""), 4500);
    }
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <FinalSections bagButton={bagButton}>
      <header ref={header} className="site-header">
        <a className="brand" href="#hero" aria-label="MELORA home">
          <span className="brand-crop">
            <Image src="/images/brand/melora-logo.svg" alt="MELORA" width={660} height={108} unoptimized preload />
          </span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([title, id]) => <a key={id} href={`#${id}`} onClick={event => navigate(event, title, id)}>{title}</a>)}
        </nav>
        <div className="header-actions">
          <button ref={bagButton} className="bag-link cart-trigger" aria-label="Shopping bag" onClick={() => document.dispatchEvent(new CustomEvent("melora-open-bag"))}>
            <svg viewBox="0 0 24 26" fill="none" aria-hidden="true"><path d="M4 8.5h16l1.1 15H2.9L4 8.5Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg>
            <span className="bag-count" aria-live="polite" data-cart-count="true" />
          </button>
          <button ref={menuButton} className="menu-toggle" aria-label="Open menu" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(true)}>
            <span/><span/>
          </button>
        </div>
      </header>

      <dialog id="mobile-menu" className="mobile-menu" ref={menu} aria-label="Navigation menu" onCancel={() => setMenuOpen(false)} onClose={() => { setMenuOpen(false); menuButton.current?.focus(); }} onKeyDown={event => {
        if (event.key !== "Tab") return;
        const controls = event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}>
        <div className="menu-top"><span className="menu-caption">Made to melt.</span><button className="menu-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}><span/><span/></button></div>
        <nav aria-label="Mobile navigation">
          {links.map(([title, id], index) => <a key={id} href={`#${id}`} onClick={event => navigate(event, title, id)}><span className="menu-index">0{index + 1}</span>{title}</a>)}
        </nav>
        <p className="menu-signoff">Every bite, a moment.</p>
      </dialog>

      <main id="main">
        <MeloraHero onExplore={event => navigate(event, "Flavors", "flavors")} onStory={event => navigate(event, "Our Story", "our-story")} />
        <OurStory />
        <ChooseYourFlavor onExplore={event => navigate(event, "The collection", "collection")} />
        <UnwrapExperience />
        <ShopSection />
        <ContactFooter />
      </main>
      <div className={`site-notice${notice ? " is-visible" : ""}`} role="status" aria-live="polite">{notice}</div>
      </FinalSections>
    </>
  );
}
