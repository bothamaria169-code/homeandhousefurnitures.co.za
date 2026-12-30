"use client";
import { m } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Countdown } from "@/components/product/bits";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import type { CategorySlug } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface Slide { title: string; sub: string; cta: string; href: string; image: string; category: CategorySlug; bg: string; endsAt: string | null }

export function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (paused || hover || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 5500);
    return () => clearInterval(t);
  }, [paused, hover, slides.length]);
  const go = (n: number) => { setI((n + slides.length) % slides.length); setPaused(true); };
  const arrow = "absolute top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow lg:grid";

  return (
    <section aria-roledescription="carousel" aria-label="Top deals" className="relative overflow-hidden rounded-2xl" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <m.div className="flex" animate={{ x: `-${i * 100}%` }} initial={false} transition={{ type: "spring", stiffness: 210, damping: 30 }}
        drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.12} onDragEnd={(_, d) => { if (Math.abs(d.offset.x) > 50) go(i + (d.offset.x < 0 ? 1 : -1)); }}>
        {slides.map((s, n) => (
          <div key={s.title} role="group" aria-roledescription="slide" aria-label={`${n + 1} of ${slides.length}`} aria-hidden={n !== i} className={cn("grid min-w-full grid-cols-[1.15fr_1fr] sm:grid-cols-2", s.bg)}>
            <div className="flex min-h-[200px] flex-col items-start justify-center gap-2 py-5 pb-9 pl-4 pr-1 lg:min-h-[340px] lg:gap-4 lg:pl-20">
              <p className="font-display text-[22px] font-extrabold leading-[1.1] lg:text-5xl">{s.title}</p>
              <p className="text-xs lg:text-lg">{s.sub}</p>
              {s.endsAt && <p className="flex items-center gap-1.5 text-xs font-semibold lg:text-sm">Ends in <Countdown endsAt={s.endsAt} boxed /></p>}
              <Button asChild variant="dark"><Link href={s.href} tabIndex={n === i ? 0 : -1} draggable={false}>{s.cta}</Link></Button>
            </div>
            <div className="pointer-events-none relative"><ProductImage src={s.image} alt="" category={s.category} sizes="(min-width:640px) 50vw, 45vw" priority={n === 0} /></div>
          </div>
        ))}
      </m.div>
      <button type="button" aria-label="Previous slide" onClick={() => go(i - 1)} className={cn(arrow, "left-4")}><ChevronLeft size={20} /></button>
      <button type="button" aria-label="Next slide" onClick={() => go(i + 1)} className={cn(arrow, "right-4")}><ChevronRight size={20} /></button>
      <div className="absolute bottom-1 left-2 flex items-center lg:left-[72px]">
        {slides.map((s, n) => (
          <button key={s.title} type="button" onClick={() => go(n)} aria-label={`Go to slide ${n + 1}`} aria-current={n === i} className="grid h-7 min-w-6 place-items-center"><span className={cn("h-1.5 rounded-full bg-ink transition-all", n === i ? "w-5" : "w-1.5 opacity-50")} /></button>
        ))}
        <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} className="grid h-7 w-7 place-items-center text-ink">{paused ? <Play size={12} /> : <Pause size={12} />}</button>
      </div>
    </section>
  );
}
