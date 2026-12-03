import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AssistantWidget } from "@/components/assistant-widget";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { Preloader } from "@/components/preloader";
import { GoldRibbonField } from "@/components/gold-ribbon-field";
import { Inter, JetBrains_Mono, Manrope } from "next/font/google";

const headingFont = Manrope({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-heading-loaded", display: "swap" });
const bodyFont = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body-loaded", display: "swap" });
const codeFont = JetBrains_Mono({ subsets: ["latin"], weight: "400", variable: "--font-mono-loaded", display: "swap", preload: false });
export const metadata: Metadata = { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://ruvonstudio.tech"), title: { default: "RUVON STUDIO — Your vision. Our execution.", template: "%s — RUVON STUDIO" }, description: "A premium, full-service digital studio bringing strategy, design, engineering and growth together. India based, working worldwide.", openGraph: { title: "RUVON STUDIO — Your vision. Our execution.", description: "Strategy, design, engineering and growth for what’s next.", url: "https://ruvonstudio.tech", siteName: "RUVON STUDIO", type: "website" }, robots: { index: true, follow: true } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" className={`${headingFont.variable} ${bodyFont.variable} ${codeFont.variable}`}><head><script type="importmap" dangerouslySetInnerHTML={{ __html: JSON.stringify({ imports: { three: "https://cdn.jsdelivr.net/npm/three@0.181.1/build/three.module.js", "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.181.1/examples/jsm/" } }) }} /></head><body><div className="global-ribbon-background" aria-hidden="true"><GoldRibbonField /></div><Preloader /><a className="skip-link" href="#main">Skip to content</a><Header /><main id="main">{children}</main><Footer /><AssistantWidget /><AnalyticsConsent /></body></html>; }
