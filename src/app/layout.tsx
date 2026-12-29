import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const cormorant = localFont({
  src: [
    { path: "../../public/fonts/cormorant-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/cormorant-garamond-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});
const manrope = localFont({
  src: "../../public/fonts/manrope-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MELORA | Made to Melt",
  description: "MELORA chocolate. Made to melt.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${cormorant.variable} ${manrope.variable}`}><body>{children}</body></html>;
}
