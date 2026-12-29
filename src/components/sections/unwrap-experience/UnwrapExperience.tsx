"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./unwrap-experience.css";

gsap.registerPlugin(ScrollTrigger);
const boxImage = "/images/gifting/tasting-box-open.webp";

export default function UnwrapExperience() {
  const section = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const drawerWindow = useRef<HTMLDivElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  const coffee = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      if (!section.current || !box.current || !drawerWindow.current || !drawer.current || !coffee.current) return;
      const context = gsap.context(() => {
        gsap.timeline({
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        })
          .fromTo(box.current, { y: 30, autoAlpha: 0.75 }, { y: 0, autoAlpha: 1, ease: "power1.out", duration: 0.2 }, 0)
          .fromTo(drawer.current, { xPercent: -30, yPercent: -16 }, { xPercent: 0, yPercent: 0, ease: "none", duration: 0.45 }, 0.2)
          .fromTo(drawerWindow.current,
            { clipPath: "polygon(64.1% 26%, 100% 36%, 100% 83%, 51.2% 83%, 51.2% 83%)" },
            { clipPath: "polygon(64.1% 26%, 100% 36%, 100% 100%, 51.2% 100%, 51.2% 83%)", ease: "none", duration: 0.45 }, 0.2)
          .fromTo(coffee.current, { x: 32, y: 10, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, ease: "power1.out", duration: 0.2 }, 0.65)
          .to({}, { duration: 0.15 });
      }, section);
      return () => context.revert();
    });
    return () => motion.revert();
  }, []);

  return (
    <section id="unwrap" ref={section} className="unwrap-experience" aria-labelledby="ux-heading">
      <div className="ux-scroll-space">
        <div className="ux-inner">
          <div className="ux-copy">
            <span className="ux-kicker">The MELORA Experience</span>
            <h2 id="ux-heading">Some things are better together.</h2>
            <p>Good chocolate. Fine coffee. A moment of your own.</p>
          </div>
          <div className="ux-stage" role="img" aria-label="Ivory MELORA Tasting Box opening to reveal four chocolates beside a cup of coffee">
            <div className="ux-light" aria-hidden="true" />
            <div className="ux-box" ref={box} aria-hidden="true">
              <div className="ux-drawer-window" ref={drawerWindow}>
                <div className="ux-drawer" ref={drawer}>
                  <Image src={boxImage} alt="" fill sizes="(max-width: 767px) 85vw, 550px" unoptimized />
                </div>
              </div>
              <div className="ux-sleeve">
                <Image src={boxImage} alt="" fill sizes="(max-width: 767px) 85vw, 550px" unoptimized />
              </div>
            </div>
            <div className="ux-coffee" ref={coffee} aria-hidden="true">
              <span className="ux-steam ux-steam-one" />
              <span className="ux-steam ux-steam-two" />
              <Image src="/images/experience/espresso-cup.png" alt="" fill sizes="(max-width: 767px) 32vw, 240px" unoptimized />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
