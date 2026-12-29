'use client';
import { useEffect, useRef } from 'react';
import { mountHeroMotion } from './hero-motion.js';
import './melora-hero.css';

const BASE = '/images/hero';
const details = [
  ['chocolate-square', 'square-one', 1.5],
  ['chocolate-shard', 'shard-one', 1.2],
  ['pistachio', 'pistachio-one', 1.1],
  ['hazelnuts', 'hazelnuts-one', .9],
  ['chocolate-square', 'square-two', 1.8],
  ['chocolate-crumbs', 'crumbs-one', 1.9],
  ['chocolate-crumbs', 'crumbs-two', 1.3],
] as const;

export default function MeloraHero({ flavorsHref = '#flavors', storyHref = '#our-story' }: {
  flavorsHref?: string; storyHref?: string
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { if (ref.current) return mountHeroMotion(ref.current); }, []);
  return (
    <section ref={ref} className="melora-hero" aria-labelledby="mh-heading">
      <div className="mh-glow" aria-hidden="true" />
      <div className="mh-copy">
        <h1 id="mh-heading">Made to<br/> Melt<span>.</span></h1>
        <p>Every bite, a moment.</p>
        <a className="mh-cta" href={flavorsHref}>Explore Flavors <span aria-hidden="true">⟶</span></a>
      </div>
      <div className="mh-stage">
        <div className="mh-silk-fallback" aria-hidden="true"/>
        <canvas className="mh-silk" aria-hidden="true"/>
        <div className="mh-product-shadow" aria-hidden="true"/>
        {/* Native img is intentional: assets are already optimized, local WebP cutouts. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="mh-product mh-object" src={`${BASE}/dark-open.webp`} alt="MELORA dark chocolate, partly unwrapped" data-depth=".6" fetchPriority="high" decoding="async" width={698} height={1434}/>
        {details.map(([asset, position, depth]) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={position} className={`mh-object mh-detail mh-${position}`} src={`${BASE}/${asset}.webp`} alt="" aria-hidden="true" data-depth={depth} decoding="async"/>
        ))}
      </div>
      <a className="mh-scroll" href={storyHref}><span aria-hidden="true"/>Scroll</a>
    </section>
  );
}
