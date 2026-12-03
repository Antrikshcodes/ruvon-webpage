"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { BreakText } from "@/components/animated";
const links = [["About", "/about"], ["Services", "/services"], ["Work", "/work"], ["Contact", "/contact"]];
export function Header() {
  const [open, setOpen] = useState(false);
  return <header className="site-header"><Link className="brand" href="/" aria-label="RUVON STUDIO home"><span className="brand-mark">R</span><span className="brand-name">RUVON<span>STUDIO</span></span></Link><nav className={open ? "nav open" : "nav"} aria-label="Main navigation">{links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}><BreakText text={label} /></Link>)}<Link className="nav-cta" href="/contact" onClick={() => setOpen(false)}><BreakText text="Let’s talk" /> <span>↗</span></Link></nav><button className="menu-button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button></header>;
}
