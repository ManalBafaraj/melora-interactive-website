"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "./our-story.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function OurStory() {
  const section = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (!section.current) return;
    const motion = gsap.matchMedia();

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const story = gsap.timeline({
        scrollTrigger: {
          trigger: ".os-scene",
          start: "top 78%",
          end: "top 6%",
          scrub: 1.15,
        },
      });

      story
        .fromTo(".os-melt img", { "--drip-reveal": "72%" }, { "--drip-reveal": "100%", duration: 0.36, ease: "none" }, 0)
        .fromTo(".os-heading-line > span", { yPercent: 16 }, { yPercent: 0, duration: 0.46, stagger: 0.1, ease: "power2.out" }, 0.1)
        .fromTo(".os-description", { opacity: 0.65, y: 12 }, { opacity: 1, y: 0, duration: 0.35 }, 0.3)
        .fromTo(".os-art img", { scale: 1.035, clipPath: "inset(0 0 0 12%)" }, { scale: 1, clipPath: "inset(0 0 0 0%)", duration: 0.65, ease: "power2.out" }, 0.06);

      gsap.fromTo(".os-signoff-line > span", { yPercent: 105, opacity: 0 }, {
        yPercent: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.17,
        ease: "power2.out",
        scrollTrigger: { trigger: ".os-finale", start: "top 76%", toggleActions: "play none none reverse" },
      });
    });

    return () => motion.revert();
  }, { scope: section });

  return (
    <section id="our-story" className="our-story" ref={section} aria-labelledby="os-title">
      <div className="os-scene">
        <div className="os-melt" aria-hidden="true">
          {/* The transparent WebP keeps the irregular, photographed chocolate edge. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/story/melt-edge.webp" alt="" width="1672" height="245" decoding="async" />
        </div>
        <div className="os-layout">
          <div className="os-copy">
            <p className="os-label">Our Story</p>
            <h2 id="os-title" className="os-heading">
              <span className="os-heading-line"><span>It started with a</span></span>{" "}
              <span className="os-heading-line"><span>coffee break.</span></span>
            </h2>
            <p className="os-description">
              MELORA began at a small kitchen table, with a cup of coffee and a bar of dark chocolate. One square melted slowly, and the afternoon slowed down with it. We wanted to make chocolate for that kind of pause, so we started with rich cocoa, then added pistachio, hazelnut and salted caramel.
            </p>
          </div>
        </div>
        <div className="os-art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/story/chocolate-pistachio.webp"
            alt="Broken dark chocolate with pistachios and cocoa crumbs"
            width="1672"
            height="941"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
      <div className="os-finale">
        <p className="os-signoff">
          <span className="os-signoff-line"><span>Rich cocoa, pistachio, hazelnut and salted caramel.</span></span>
          <span className="os-signoff-line"><span>Single bars, a tasting box and a gift collection.</span></span>
        </p>
      </div>
    </section>
  );
}
