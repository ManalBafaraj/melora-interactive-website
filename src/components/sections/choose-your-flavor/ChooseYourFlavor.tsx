"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type KeyboardEvent } from "react";
import { gsap } from "gsap";
import "./choose-your-flavor.css";

const flavors = [
  {
    name: "Dark Chocolate",
    description: "Deep, rich and beautifully intense.",
    image: "/images/hero/dark-open.webp",
    background: "#21110D",
    spotlight: "#613B26",
    dot: "#8B4B2A",
    scale: 1,
  },
  {
    name: "Pistachio",
    description: "Delicate nuttiness with an irresistible richness.",
    image: "/images/hero/pistachio-open.webp",
    background: "#202416",
    spotlight: "#687346",
    dot: "#A4A56D",
    scale: 1.12,
  },
  {
    name: "Hazelnut",
    description: "Smooth chocolate meets a warm, nutty indulgence.",
    image: "/images/hero/hazelnut-open.webp",
    background: "#321B13",
    spotlight: "#925D3D",
    dot: "#BE8550",
    scale: 1.11,
  },
  {
    name: "Salted Caramel",
    description: "A delicate balance of sweetness and salt.",
    image: "/images/hero/caramel-open.webp",
    background: "#392312",
    spotlight: "#BC8545",
    dot: "#D7A464",
    scale: 1.12,
  },
] as const;

type FlavorIndex = 0 | 1 | 2 | 3;

export default function ChooseYourFlavor({ onExplore }: { onExplore?: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  const [selected, setSelected] = useState<FlavorIndex>(0);
  const selectedRef = useRef<FlavorIndex>(0);
  const section = useRef<HTMLElement>(null);
  const spotlight = useRef<HTMLDivElement>(null);
  const selector = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const products = useRef<(HTMLDivElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const transition = useRef<gsap.core.Timeline | null>(null);

  const indicatorPosition = useCallback((index: FlavorIndex) => {
    const container = selector.current?.getBoundingClientRect();
    const label = buttons.current[index]?.querySelector(".fl-choice-label")?.getBoundingClientRect();
    if (!container || !label) return null;
    return {
      x: label.left - container.left,
      y: label.bottom - container.top + 4,
      width: label.width,
    };
  }, []);

  useEffect(() => {
    const animatedElements = [section.current, spotlight.current, indicator.current, ...products.current, ...panels.current].filter(Boolean);
    const selectorElement = selector.current;
    const position = () => {
      const target = indicatorPosition(selectedRef.current);
      if (target && indicator.current) gsap.set(indicator.current, target);
    };
    position();
    const observer = new ResizeObserver(position);
    if (selectorElement) observer.observe(selectorElement);
    window.addEventListener("resize", position);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
      transition.current?.kill();
      gsap.killTweensOf(animatedElements);
    };
  }, [indicatorPosition]);

  const choose = (next: FlavorIndex) => {
    if (next === selectedRef.current) return;
    const root = section.current;
    const light = spotlight.current;
    const line = indicator.current;
    const incoming = products.current[next];
    const incomingPanel = panels.current[next];
    if (!root || !light || !line || !incoming || !incomingPanel) return;

    transition.current?.kill();
    selectedRef.current = next;
    setSelected(next);
    const target = indicatorPosition(next);
    const otherProducts = products.current.filter((element, index): element is HTMLDivElement => index !== next && !!element);
    const otherPanels = panels.current.filter((element, index): element is HTMLDivElement => index !== next && !!element);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      gsap.set(otherProducts, { autoAlpha: 0, x: 0, scale: 1 });
      gsap.set(otherPanels, { autoAlpha: 0, y: 0 });
      gsap.set(incoming, { autoAlpha: 1, x: 0, scale: 1 });
      gsap.set(incomingPanel, { autoAlpha: 1, y: 0 });
      gsap.set(root, { backgroundColor: flavors[next].background });
      gsap.set(light, { backgroundColor: flavors[next].spotlight });
      if (target) gsap.set(line, target);
      return;
    }

    if (Number(gsap.getProperty(incoming, "opacity")) < 0.02) gsap.set(incoming, { autoAlpha: 0, x: 26, scale: 1.025 });
    if (Number(gsap.getProperty(incomingPanel, "opacity")) < 0.02) gsap.set(incomingPanel, { autoAlpha: 0, y: 10 });

    const timeline = gsap.timeline({
      onComplete: () => {
        gsap.set(otherProducts, { autoAlpha: 0, x: 0, scale: 1 });
        gsap.set(otherPanels, { autoAlpha: 0, y: 0 });
        transition.current = null;
      },
    });
    transition.current = timeline;
    timeline
      .to(otherProducts, { autoAlpha: 0, x: -22, scale: 0.985, duration: 0.26, ease: "power2.inOut" }, 0)
      .to(otherPanels, { autoAlpha: 0, y: -9, duration: 0.22, ease: "power2.inOut" }, 0)
      .to(root, { backgroundColor: flavors[next].background, duration: 0.72, ease: "power1.inOut" }, 0)
      .to(light, { backgroundColor: flavors[next].spotlight, duration: 0.72, ease: "power1.inOut" }, 0)
      .to(incoming, { autoAlpha: 1, x: 0, scale: 1, duration: 0.46, ease: "power2.out" }, 0.23)
      .to(incomingPanel, { autoAlpha: 1, y: 0, duration: 0.42, ease: "power2.out" }, 0.26);
    if (target) timeline.to(line, { ...target, duration: 0.65, ease: "power2.inOut" }, 0);
  };

  const onSelectorKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: FlavorIndex) => {
    const key = event.key;
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return;
    event.preventDefault();
    const next = key === "Home" ? 0 : key === "End" ? 3 :
      ((index + (key === "ArrowRight" || key === "ArrowDown" ? 1 : -1) + flavors.length) % flavors.length) as FlavorIndex;
    buttons.current[next]?.focus();
    choose(next);
  };

  return (
    <section id="flavors" ref={section} className="flavor-showcase" aria-labelledby="fl-heading">
      <div ref={spotlight} className="fl-spotlight" aria-hidden="true" />
      <div className="fl-inner">
        <header className="fl-heading-block">
          <p className="fl-eyebrow">The Collection</p>
          <h2 id="fl-heading">Choose your flavor.</h2>
        </header>

        <div className="fl-grid">
          <div className="fl-information" aria-live="polite">
            {flavors.map((flavor, index) => (
              <div
                key={flavor.name}
                ref={element => { panels.current[index] = element; }}
                id={`fl-panel-${index}`}
                className="fl-info-panel"
                role="tabpanel"
                aria-labelledby={`fl-tab-${index}`}
                aria-hidden={selected !== index}
              >
                <h3>{flavor.name}</h3>
                <p>{flavor.description}</p>
                <a href="#collection" onClick={onExplore} tabIndex={selected === index ? 0 : -1} className="fl-explore">
                  Explore Collection <span aria-hidden="true">↗</span>
                </a>
              </div>
            ))}
          </div>

          <div className="fl-product-stage">
            <span className="fl-product-floor" aria-hidden="true" />
            {flavors.map((flavor, index) => (
              <div key={flavor.name} ref={element => { products.current[index] = element; }} className="fl-product" aria-hidden={selected !== index}>
                {/* Local transparent WebP cutouts are kept at their original dimensions. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={flavor.image}
                  alt={selected === index ? `MELORA ${flavor.name} chocolate, opened` : ""}
                  width={index === 0 ? 698 : 512}
                  height={index === 0 ? 1434 : 1024}
                  loading="eager"
                  fetchPriority={index === 0 ? "high" : "low"}
                  decoding="async"
                  style={{ "--fl-asset-scale": flavor.scale } as CSSProperties}
                />
              </div>
            ))}
          </div>

          <div ref={selector} className="fl-selector" role="tablist" aria-label="Choose a chocolate flavor">
            {flavors.map((flavor, index) => (
              <button
                key={flavor.name}
                ref={element => { buttons.current[index] = element; }}
                id={`fl-tab-${index}`}
                type="button"
                className="fl-choice"
                role="tab"
                aria-controls={`fl-panel-${index}`}
                aria-selected={selected === index}
                tabIndex={selected === index ? 0 : -1}
                onClick={() => choose(index as FlavorIndex)}
                onKeyDown={event => onSelectorKeyDown(event, index as FlavorIndex)}
              >
                <span className="fl-choice-dot" style={{ backgroundColor: flavor.dot }} aria-hidden="true" />
                <span className="fl-choice-label">{flavor.name}</span>
              </button>
            ))}
            <span ref={indicator} className="fl-indicator" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
