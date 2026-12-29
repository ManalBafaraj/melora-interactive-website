"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import "./final-sections.css";

type Product = { id: string; name: string; price: number; weight: string; closed: string; open: string; thumb: string };
type CartLine = { id: string; quantity: number };
const products: Product[] = [
  { id: "dark-chocolate", name: "Dark Chocolate", price: 25, weight: "80g", closed: "/images/products/dark-chocolate.webp", open: "/images/hero/dark-open.webp", thumb: "/images/products/dark-chocolate.webp" },
  { id: "pistachio", name: "Pistachio", price: 25, weight: "80g", closed: "/images/products/pistachio.webp", open: "/images/hero/pistachio-open.webp", thumb: "/images/products/pistachio.webp" },
  { id: "hazelnut", name: "Hazelnut", price: 25, weight: "80g", closed: "/images/products/hazelnut.webp", open: "/images/hero/hazelnut-open.webp", thumb: "/images/products/hazelnut.webp" },
  { id: "salted-caramel", name: "Salted Caramel", price: 25, weight: "80g", closed: "/images/products/salted-caramel.webp", open: "/images/hero/caramel-open.webp", thumb: "/images/products/salted-caramel.webp" },
  { id: "gift-collection", name: "MELORA Gift Collection", price: 95, weight: "16 pieces", closed: "/images/gifting/gift-box-closed.webp", open: "/images/gifting/gift-box-sixteen-pieces.webp", thumb: "/images/gifting/gift-box-closed.webp" },
  { id: "tasting-box", name: "MELORA Tasting Box", price: 29, weight: "4 pieces", closed: "/images/gifting/tasting-box-open.webp", open: "/images/gifting/tasting-box-open.webp", thumb: "/images/gifting/tasting-box-open.webp" },
];
type CartApi = { count: number; add: (id: string) => void; open: () => void };
const CartContext = createContext<CartApi | null>(null);
const money = (value: number) => `SAR ${value}`;

export function FinalSections({ children, bagButton }: { children?: ReactNode; bagButton: React.RefObject<HTMLButtonElement | null> }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [drawer, setDrawer] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const add = useCallback((id: string) => setLines(previous => {
    const found = previous.find(line => line.id === id);
    return found ? previous.map(line => line.id === id ? { ...line, quantity: line.quantity + 1 } : line) : [...previous, { id, quantity: 1 }];
  }), []);
  const api = useMemo(() => ({ count, add, open: () => setDrawer(true) }), [count, add]);
  useEffect(() => { const timer = window.setTimeout(() => { let restored: CartLine[] = []; try { const parsed: unknown = JSON.parse(localStorage.getItem("melora-cart") ?? "[]"); restored = Array.isArray(parsed) ? parsed.filter((row): row is CartLine => !!row && typeof row.id === "string" && products.some(product => product.id === row.id) && Number.isInteger(row.quantity) && row.quantity > 0) : []; } catch { localStorage.removeItem("melora-cart"); } setLines(restored); setHydrated(true); }, 0); return () => window.clearTimeout(timer); }, []);
  useEffect(() => { if (hydrated) localStorage.setItem("melora-cart", JSON.stringify(lines)); }, [lines, hydrated]);
  useEffect(() => { const badge = bagButton.current?.querySelector<HTMLElement>("[data-cart-count]"); if (!badge) return; badge.textContent = count > 0 ? String(count) : ""; badge.hidden = count === 0; bagButton.current?.setAttribute("aria-label", `Shopping bag, ${count} items`); }, [count, bagButton]);
  useEffect(() => { const openBag = () => setDrawer(true); document.addEventListener("melora-open-bag", openBag); return () => document.removeEventListener("melora-open-bag", openBag); }, []);
  useEffect(() => {
    if (!drawer && !checkout) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") { setDrawer(false); setCheckout(false); } };
    document.addEventListener("keydown", key);
    return () => { document.body.style.overflow = previous; document.removeEventListener("keydown", key); };
  }, [drawer, checkout]);
  const subtotal = lines.reduce((sum, line) => sum + (products.find(product => product.id === line.id)?.price ?? 0) * line.quantity, 0);
  return <CartContext.Provider value={api}>
    {children}
    <div className={`bag-backdrop${drawer ? " is-open" : ""}`} onClick={() => setDrawer(false)} aria-hidden="true" />
    <aside className={`bag-drawer${drawer ? " is-open" : ""}`} role="dialog" aria-modal="true" aria-label="Shopping Bag" aria-hidden={!drawer}>
      <header className="bag-head"><h2>Shopping Bag <span>({count})</span></h2><button onClick={() => { setDrawer(false); bagButton.current?.focus(); }} aria-label="Close shopping bag">×</button></header>
      <div className="bag-items">{lines.length === 0 ? <div className="bag-empty"><p>Your bag is waiting for something lovely.</p><button onClick={() => { setDrawer(false); document.querySelector("#collection")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); }}>Continue Shopping</button></div> : lines.map(line => { const product = products.find(item => item.id === line.id)!; return <article className="bag-line" key={line.id}><Image src={product.thumb} alt="" width={86} height={100}/><div className="bag-line-info"><h3>{product.name}</h3><p>{money(product.price)} · {product.weight}</p><div className="bag-quantity"><button aria-label={`Decrease ${product.name}`} onClick={() => setLines(value => value.map(item => item.id === line.id ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item))}>−</button><span>{line.quantity}</span><button aria-label={`Increase ${product.name}`} onClick={() => setLines(value => value.map(item => item.id === line.id ? { ...item, quantity: item.quantity + 1 } : item))}>+</button><button className="bag-remove" onClick={() => setLines(value => value.filter(item => item.id !== line.id))}>Remove</button></div></div><b>{money(product.price * line.quantity)}</b></article>; })}</div>
      {lines.length > 0 && <footer className="bag-summary"><p><span>Subtotal</span><strong>{money(subtotal)}</strong></p><button className="bag-checkout" onClick={() => setCheckout(true)}>Continue to checkout</button><small>Demonstration checkout · no orders or payments are processed.</small></footer>}
    </aside>
    {checkout && <div className="checkout-shade" onMouseDown={event => { if (event.target === event.currentTarget) setCheckout(false); }}><section className="checkout-dialog" role="dialog" aria-modal="true" aria-labelledby="checkout-heading"><button className="checkout-close" onClick={() => setCheckout(false)} aria-label="Close checkout">×</button><h2 id="checkout-heading">Your order</h2>{lines.map(line => { const product = products.find(item => item.id === line.id)!; return <p key={line.id}><span>{product.name} × {line.quantity}</span><b>{money(product.price * line.quantity)}</b></p>; })}<p className="checkout-total"><strong>Total</strong><strong>{money(subtotal)}</strong></p><small>This is a portfolio demonstration. Real orders and payments are not enabled.</small></section></div>}
  </CartContext.Provider>;
}

function AddButton({ productId }: { productId: string }) {
  const cart = useContext(CartContext)!;
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return <button className="shop-add" onClick={() => { cart.add(productId); setAdded(true); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setAdded(false), 1500); }}>{added ? "Added" : <>Add to bag <span aria-hidden="true">+</span></>}</button>;
}

export function ShopSection() {
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => { products.forEach(product => [product.closed, product.open].forEach(src => { const image = new window.Image(); image.src = src; })); }, []);
  const tasting = products.find(product => product.id === "tasting-box")!;
  const gift = products.find(product => product.id === "gift-collection")!;
  const previewProps = (id: string) => ({
    onMouseEnter: () => { if (matchMedia("(hover: hover)").matches) setPreview(id); },
    onMouseLeave: () => { if (matchMedia("(hover: hover)").matches) setPreview(current => current === id ? null : current); },
    onClick: () => setPreview(current => current === id ? null : id),
  });
  return <section id="collection" className="shop-section"><div className="shop-inner"><header className="shop-heading"><h2>Shop the collection.</h2><p>Find your moment of indulgence.</p></header><div className="shop-grid">{products.slice(0, 4).map(product => <article className={`shop-product${preview === product.id ? " is-preview" : ""}`} key={product.id} onMouseEnter={() => setPreview(product.id)} onMouseLeave={() => setPreview(null)}><button className="shop-image" onClick={() => setPreview(preview === product.id ? null : product.id)} aria-label={`${preview === product.id ? "Show closed" : "Preview open"} ${product.name}`}><Image className={`shop-closed${preview === product.id ? " is-hidden" : ""}`} src={product.closed} alt={`${product.name} packaging`} fill sizes="(max-width: 1023px) 46vw, 22vw"/><Image className={`shop-open${preview === product.id ? " is-visible" : ""}`} src={product.open} alt="" fill sizes="(max-width: 1023px) 46vw, 22vw"/></button><h3>{product.name}</h3><p className="shop-weight">{product.weight}</p><p className="shop-price">{money(product.price)}</p><AddButton productId={product.id}/></article>)}</div><div className="gift-feature">
    <article className="gift-product"><div className="tasting-stage"><Image src="/images/gifting/tasting-box-open.webp" alt="MELORA Tasting Box open, with four chocolate pieces" fill unoptimized priority sizes="(max-width: 767px) 90vw, 42vw"/></div><div className="gift-copy"><span className="shop-kicker">A little discovery</span><h3>{tasting.name}</h3><p>Four signature flavors. One delightful little discovery.</p><p>{tasting.weight} — one of each flavor.</p><strong>{money(tasting.price)}</strong><AddButton productId={tasting.id}/></div></article>
    <article className="gift-product"><button className={`gift-photo${preview === gift.id ? " is-preview" : ""}`} {...previewProps(gift.id)} aria-label={`${preview === gift.id ? "Show closed" : "Preview open"} gift collection`}><Image className="gift-closed" src={gift.closed} alt="MELORA Gift Collection, closed" fill loading="eager" sizes="(max-width: 767px) 90vw, 42vw"/><Image className="gift-open" src={gift.open} alt="MELORA Gift Collection, open with 16 chocolates" fill loading="eager" sizes="(max-width: 767px) 90vw, 42vw"/></button><div className="gift-copy"><span className="shop-kicker">A thoughtful gesture</span><h3>{gift.name}</h3><p>16 handcrafted chocolate bites. Four signature flavors, beautifully presented.</p><p>{gift.weight} — 4 pieces of each flavor.</p><strong>{money(gift.price)}</strong><AddButton productId={gift.id}/></div></article>
    </div></div></section>;
}

export function ContactFooter() {
  const [status, setStatus] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const data = new FormData(event.currentTarget); const name = String(data.get("name") ?? "").trim(); const email = String(data.get("email") ?? "").trim(); const message = String(data.get("message") ?? "").trim(); const next: Record<string, string> = {}; if (!name) next.name = "Please enter your name."; if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address."; if (!message) next.message = "Please write a message."; setErrors(next); setStatus(Object.keys(next).length ? "" : "Thanks. This demo validated your message locally; it was not sent."); };
  const footerLinks = [["Our Story","our-story"],["Flavors","flavors"],["Experience","unwrap"],["Shop","collection"],["Contact","contact"]];
  return <section id="contact" className="contact-section"><div className="contact-inner"><div className="contact-copy"><h2>Let’s make it sweeter.</h2><p>Have a question about MELORA? We’d love to hear from you.</p></div><form className="contact-form" onSubmit={submit} noValidate><label>Name<input name="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined}/>{errors.name && <small id="name-error">{errors.name}</small>}</label><label>Email<input name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined}/>{errors.email && <small id="email-error">{errors.email}</small>}</label><label>Message<textarea name="message" maxLength={1200} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined}/>{errors.message && <small id="message-error">{errors.message}</small>}</label><button type="submit">Send message</button><p className="form-demo">Demonstration form. Messages are not delivered.</p><p className="form-status" role="status">{status}</p></form></div><footer className="site-footer"><div className="footer-main"><a className="footer-brand" href="#hero" aria-label="MELORA home"><Image src="/images/brand/melora-logo.svg" alt="MELORA" width={330} height={54} unoptimized/></a><nav aria-label="Footer navigation">{footerLinks.map(([label,id])=><a href={`#${id}`} key={id}>{label}</a>)}</nav><a className="back-top" href="#hero" onClick={event=>{event.preventDefault();document.querySelector("#hero")?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});}}>↑ <span>Back to top</span></a></div><p className="developer-credit">Designed &amp; developed by diff by Manal ✦</p></footer></section>;
}


