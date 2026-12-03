"use client";
import type { CSSProperties, ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export function BreakText({ text, className = "" }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  return <span className={`break-text ${className}`} aria-label={text}>
    {Array.from(text).map((character, index) => character === " "
      ? <span aria-hidden="true" className="break-space" key={`${index}-space`}> </span>
      : <span aria-hidden="true" className="break-char" key={`${character}-${index}`} style={{ "--break-x": `${((index * 17) % 15) - 7}px`, "--break-y": `${((index * 11) % 17) - 8}px`, "--break-r": `${((index * 7) % 26) - 13}deg`, transitionDelay: reduce ? "0ms" : `${(index % 14) * 13}ms` } as CSSProperties}>{character}</span>)}
  </span>;
}

export function Reveal({ children, className = "", delay = 0, amount = 0.16, distance = 20 }: { children: ReactNode; className?: string; delay?: number; amount?: number; distance?: number }) {
  const reduce = useReducedMotion();
  return <motion.div className={className} initial={reduce ? false : { opacity: 0, y: distance }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount }} transition={reduce ? { duration: 0 } : { duration: 0.72, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

export function StaggerItem({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return <Reveal className={className} delay={delay} amount={0.08}>{children}</Reveal>;
}

export function HeroHeadline() {
  const reduce = useReducedMotion();
  const show = { opacity: 1, y: 0, filter: "blur(0px)" };
  const hide = { opacity: 0, y: 26, filter: "blur(8px)" };
  const transition = reduce ? { duration: 0 } : { duration: 0.85, ease: [0.22, 1, 0.36, 1] as const };
  return <h1 className="hero-headline" aria-label="Your vision. Our execution."><span className="headline-line"><motion.span aria-hidden="true" initial={reduce ? false : hide} animate={show} transition={{ ...transition, delay: reduce ? 0 : 0.12 }}><BreakText text="Your" /></motion.span> <motion.span aria-hidden="true" initial={reduce ? false : hide} animate={show} transition={{ ...transition, delay: reduce ? 0 : 0.22 }}><BreakText text="vision." /></motion.span></span><span className="headline-line"><motion.em aria-hidden="true" initial={reduce ? false : hide} animate={show} transition={{ ...transition, delay: reduce ? 0 : 0.34 }}><BreakText text="Our" /></motion.em> <motion.em aria-hidden="true" initial={reduce ? false : hide} animate={show} transition={{ ...transition, delay: reduce ? 0 : 0.44 }}><BreakText text="execution." /></motion.em></span></h1>;
}
