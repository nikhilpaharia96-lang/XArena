"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Crown, Gift, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useBanners } from "@/hooks/use-banners";
import { formatPaise } from "@/lib/format";
import { FRIEND_REWARD_PAISE, MIN_QUALIFY_DEPOSIT_PAISE, REFERRER_REWARD_PAISE } from "@/lib/referral";

interface Slide {
  id: string;
  title: string;
  subtitle?: string | null;
  badge?: string | null;
  href?: string | null;
  cta?: string | null;
  image?: string | null;
  gradient: string;
  icon: LucideIcon;
}

/** Shown only when no banner is published in Admin > Hero Banners. Every line describes a real XArena feature. */
const FALLBACK: Slide[] = [
  {
    id: "refer", title: `Invite a friend, earn ${formatPaise(REFERRER_REWARD_PAISE)}`, badge: "Refer & Earn",
    subtitle: `Your friend gets ${formatPaise(FRIEND_REWARD_PAISE)} too, once they add ${formatPaise(MIN_QUALIFY_DEPOSIT_PAISE)}.`,
    href: "/referral", cta: "Invite now", gradient: "from-[#4C1D95] via-[#2E1065] to-[#0B1224]", icon: Users,
  },
  {
    id: "rewards", title: "Add money, level up, collect rebates", badge: "Rewards",
    subtitle: "Every level-up and monthly target pays a bonus.",
    href: "/rewards", cta: "See rewards", gradient: "from-[#9A3412] via-[#7C2D12] to-[#0B1224]", icon: Gift,
  },
  {
    id: "vip", title: "Play more, climb VIP 1 to 10", badge: "VIP",
    subtitle: "Earn EXP on every bet, with monthly rewards and rebates.",
    href: "/vip", cta: "View VIP", gradient: "from-[#065F46] via-[#064E3B] to-[#0B1224]", icon: Crown,
  },
];

/** Promo banner strip at the top of the Games page. Uses Admin > Hero Banners when any are live. */
export function GamesBanner() {
  const { data: admin, isLoading } = useBanners();
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const slides: Slide[] =
    admin && admin.length > 0
      ? admin.map((b) => ({
          id: b.id, title: b.title, subtitle: b.subtitle, badge: b.badgeText, href: b.linkUrl, cta: b.ctaLabel,
          image: b.mobileImageUrl || b.imageUrl, gradient: "from-[#1B2440] to-[#0B1224]", icon: Gift,
        }))
      : FALLBACK;

  const step = () => {
    const el = ref.current;
    const a = el?.children[0] as HTMLElement | undefined;
    const b = el?.children[1] as HTMLElement | undefined;
    return el && a && b ? b.offsetLeft - a.offsetLeft : (el?.clientWidth ?? 0);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el || slides.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let paused = false;
    const pause = () => { paused = true; };
    const resume = () => { paused = false; };
    el.addEventListener("pointerdown", pause);
    el.addEventListener("pointerup", resume);
    el.addEventListener("pointercancel", resume);
    const t = setInterval(() => {
      if (paused || document.hidden) return;
      const s = step();
      const next = (Math.round(el.scrollLeft / s) + 1) % slides.length;
      el.scrollTo({ left: next * s, behavior: "smooth" });
    }, 5000);
    return () => {
      clearInterval(t);
      el.removeEventListener("pointerdown", pause);
      el.removeEventListener("pointerup", resume);
      el.removeEventListener("pointercancel", resume);
    };
  }, [slides.length]);

  if (isLoading) return <div className="mb-5 h-36 sm:h-44 rounded-2xl bg-white/5 animate-pulse" />;

  return (
    <section aria-label="Promotions" className="mb-5">
      <div
        ref={ref}
        onScroll={() => {
          const el = ref.current;
          if (el) setActive(Math.min(slides.length - 1, Math.max(0, Math.round(el.scrollLeft / step()))));
        }}
        className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0 sm:scroll-px-0"
      >
        {slides.map((s) => {
          const Icon = s.icon;
          const body = (
            <>
              {s.image ? (
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${s.image}")` }} aria-hidden />
              ) : (
                <Icon aria-hidden className="absolute -right-3 -bottom-4 h-36 w-36 text-white/10" strokeWidth={1.2} />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />
              <div className="relative flex h-full flex-col justify-end p-4">
                {s.badge && <span className="mb-1.5 w-fit rounded-full border border-gold/50 bg-gold/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-gold">{s.badge}</span>}
                <p className="max-w-[22ch] text-lg sm:text-2xl font-black leading-tight text-white line-clamp-2">{s.title}</p>
                {s.subtitle && <p className="mt-1 max-w-[30ch] text-[11px] text-white/75 line-clamp-2">{s.subtitle}</p>}
                {s.href && s.cta && (
                  <span className="mt-2.5 inline-flex w-fit items-center gap-1 rounded-lg gradient-cta px-3 h-8 text-xs font-bold text-white">
                    {s.cta} <ArrowRight className="h-3 w-3" />
                  </span>
                )}
              </div>
            </>
          );
          const cls = `force-dark relative shrink-0 w-full sm:w-[calc(50%-6px)] lg:w-[calc(33.333%-8px)] h-36 sm:h-44 snap-start overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${s.gradient}`;
          if (!s.href) return <div key={s.id} className={cls}>{body}</div>;
          return /^https?:\/\//i.test(s.href) ? (
            <a key={s.id} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.title} className={cls}>{body}</a>
          ) : (
            <Link key={s.id} href={s.href} aria-label={s.title} className={cls}>{body}</Link>
          );
        })}
      </div>
      {slides.length > 1 && (
        <div className="mt-2.5 flex justify-center gap-1.5 sm:hidden" aria-hidden>
          {slides.map((s, i) => (
            <span key={s.id} className={`h-1 rounded-full transition-all ${i === active ? "w-5 bg-gold" : "w-1.5 bg-white/25"}`} />
          ))}
        </div>
      )}
    </section>
  );
}
