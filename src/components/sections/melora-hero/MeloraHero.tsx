'use client';
import { useEffect, useRef, type MouseEvent } from 'react';
import { mountHeroMotion } from './hero-motion.js';
import './melora-hero.css';

const BASE = '/images/hero';
const details = [
  // [asset, position, depth, floatAmpPx, floatSpeedRadPerSec, floatPhase]
  ['chocolate-square', 'square-one', 1.45, 3.6, 0.56, 0.0],
  ['chocolate-shard', 'shard-one', 1.15, 2.8, 0.68, 1.7],
  ['pistachio', 'pistachio-one', 1.0, 2.6, 0.49, 2.9],
  ['hazelnuts', 'hazelnuts-one', 0.85, 2.3, 0.53, 4.1],
  ['chocolate-square', 'square-two', 1.65, 3.8, 0.46, 5.2],
  ['chocolate-crumbs', 'crumbs-one', 1.75, 2.2, 0.74, 0.9],
  ['chocolate-crumbs', 'crumbs-two', 1.25, 2.0, 0.64, 3.6],
] as const;

export default function MeloraHero({
  flavorsHref = '#flavors',
  storyHref = '#our-story',
  onExplore,
  onStory,
}: {
  flavorsHref?: string;
  storyHref?: string;
  onExplore?: (event: MouseEvent<HTMLAnchorElement>) => void;
  onStory?: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (ref.current) return mountHeroMotion(ref.current);
  }, []);

  return (
    <section id="hero" ref={ref} className="melora-hero" aria-labelledby="mh-heading">
      <div className="mh-backdrop" aria-hidden="true" />
      <div className="mh-glow" aria-hidden="true" />
      <div className="mh-grain" aria-hidden="true" />

      <div className="mh-stage">
        <div className="mh-silk-fallback" aria-hidden="true" />
        <canvas className="mh-silk" aria-hidden="true" />
        <div className="mh-silk-scrim" aria-hidden="true" />
        <div className="mh-product-stage">
          <div className="mh-product-shadow" aria-hidden="true" />
          {/* Native img is intentional: assets are already optimized, local WebP cutouts. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="mh-product mh-object"
            src={`${BASE}/dark-open.webp`}
            alt="MELORA dark chocolate, partly unwrapped"
            data-depth="0.55"
            data-float-amp="0"
            fetchPriority="high"
            decoding="async"
            width={698}
            height={1434}
          />
          {details.map(([asset, position, depth, floatAmp, floatSpeed, floatPhase]) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={position}
              className={`mh-object mh-detail mh-${position}`}
              src={`${BASE}/${asset}.webp`}
              alt=""
              aria-hidden="true"
              data-depth={depth}
              data-float-amp={floatAmp}
              data-float-speed={floatSpeed}
              data-float-phase={floatPhase}
              decoding="async"
            />
          ))}
        </div>
      </div>

      <div className="mh-copy">
        <h1 id="mh-heading">
          Made to
          <br /> <em>Melt<span>.</span></em>
        </h1>
        <p className="mh-tagline">Every bite, a moment.</p>
        <a className="mh-cta" href={flavorsHref} onClick={onExplore}>
          <span className="mh-cta-label">Explore Flavors</span>
        </a>
      </div>

      <a className="mh-scroll" href={storyHref} onClick={onStory} aria-label="Scroll to Our Story">
        <span className="mh-scroll-mouse" aria-hidden="true">
          <i />
        </span>
        <span className="mh-scroll-line" aria-hidden="true" />
        <span className="mh-scroll-text">Scroll</span>
      </a>
    </section>
  );
}
