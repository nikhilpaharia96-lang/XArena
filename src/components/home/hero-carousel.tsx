"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Trophy,
  ShieldCheck,
  Zap,
  Users,
  Wallet,
  Crown,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useTournaments } from "@/hooks/use-tournaments";
import { useBanners } from "@/hooks/use-banners";
import { HeroSlide } from "./hero-slide";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPaise } from "@/lib/format";
import { posterForGame } from "./game-card";

/** How long each slide stays up before autoplay advances. */
const SLIDE_MS = 5500;

const SLIDE_BOX =
  "force-dark hud-corners relative shrink-0 w-full sm:w-[92%] min-h-[19rem] sm:min-h-[22rem] lg:min-h-[25rem] rounded-3xl snap-center overflow-hidden border border-white/10 flex flex-col justify-end p-5 pb-11 sm:p-7 sm:pb-12";

/**
 * Shared poster frame for every built-in slide: artwork, readability overlays
 * and the diagonal brand ribbon. `overlay="side"` fades the art in from the left
 * (for slides with a copy block on the left), `overlay="bottom"` fades it up from
 * the bottom (for centred real-data slides).
 */
function SlideFrame({
  art,
  position,
  overlay = "side",
  delay = 0,
  children,
}: {
  art: string | null;
  position: string;
  overlay?: "side" | "bottom";
  delay?: number;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, delay }}
      className={SLIDE_BOX}
    >
      <div
        className="absolute inset-0"
        style={
          art
            ? { backgroundImage: `url(${art})`, backgroundSize: "cover", backgroundPosition: position }
            : { background: "linear-gradient(135deg, var(--color-violet-dim), var(--color-void))" }
        }
      />
      {overlay === "side" ? (
        <>
          <div className="absolute inset-0 bg-gradient-to-r from-void via-void/85 to-void/10 sm:via-void/70 sm:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-void via-void/10 to-transparent" />
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-t from-void via-void/60 to-black/10" />
      )}
      <div aria-hidden className="hero-stripe hidden sm:block" />
      {children}
    </motion.div>
  );
}

/** Angled label that sits above a slide headline. */
function SlideTag({ icon: Icon, children, tone = "gold" }: { icon: LucideIcon; children: React.ReactNode; tone?: "gold" | "signal" }) {
  const cls = tone === "gold" ? "bg-gold text-[#020617]" : "bg-signal text-[#020617]";
  return (
    <span className={`tag-slant relative inline-flex w-fit items-center gap-1.5 py-1 pl-2.5 pr-4 text-[11px] font-black uppercase tracking-widest ${cls}`}>
      <Icon className="h-3 w-3" /> {children}
    </span>
  );
}

function Perk({ icon: Icon, tone, children }: { icon: LucideIcon; tone: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <Icon className={`h-3.5 w-3.5 ${tone}`} />
      <span className="text-[11px] text-white/75 font-semibold">{children}</span>
    </span>
  );
}

const PRIMARY_CTA =
  "relative inline-flex items-center gap-1.5 w-fit rounded-xl gradient-cta px-5 h-11 text-sm font-bold text-white shadow-[0_8px_24px_-6px_rgba(249,115,22,0.5)]";
const GHOST_CTA =
  "relative inline-flex items-center gap-1.5 rounded-xl bg-black/25 border border-white/25 text-white px-4 h-11 text-sm font-semibold";

function StatTile({ icon: Icon, tone, label, value }: { icon: LucideIcon; tone: string; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 min-w-0">
      <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white/60">
        <Icon className={`h-3 w-3 shrink-0 ${tone}`} /> {label}
      </p>
      <p className="mt-0.5 truncate font-mono text-sm sm:text-base font-black text-white">{value}</p>
    </div>
  );
}

/**
 * Swipeable hero. Slides come from Admin > Hero Banners (live, scheduled, reorderable).
 * Only if the admin hasn't published any slide do we fall back to the built-in XArena
 * brand intro (3 static poster slides), so the home page is never empty. Real featured
 * tournaments always follow, so the hero never shows fabricated tournament promos.
 */
export function HeroCarousel() {
  const { data: featured, isLoading: loadingFeatured } = useTournaments({ featured: true });
  const { data: adminSlides, isLoading: loadingBanners } = useBanners();
  const isLoading = loadingFeatured || loadingBanners;
  const useAdminSlides = (adminSlides?.length ?? 0) > 0;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  /** Bumped on every resume so the progress bar and the autoplay timer restart together. */
  const [cycle, setCycle] = useState(0);
  const brandSlideCount = useAdminSlides ? adminSlides!.length : 3;
  const featuredSlides = featured?.slice(0, 4) ?? [];
  const slideCount = brandSlideCount + featuredSlides.length;

  /** Distance between two neighbouring slides (slide width + gap). */
  function slideStep(el: HTMLElement) {
    const a = el.children[0] as HTMLElement | undefined;
    const b = el.children[1] as HTMLElement | undefined;
    return a && b ? b.offsetLeft - a.offsetLeft : el.clientWidth;
  }

  function onScroll() {
    const el = scrollerRef.current;
    if (!el) return;
    setActive(Math.min(slideCount - 1, Math.max(0, Math.round(el.scrollLeft / slideStep(el)))));
  }

  const goTo = useCallback(
    (i: number) => {
      const el = scrollerRef.current;
      if (!el) return;
      const n = (i + slideCount) % slideCount;
      const a = el.children[0] as HTMLElement | undefined;
      const b = el.children[1] as HTMLElement | undefined;
      const step = a && b ? b.offsetLeft - a.offsetLeft : el.clientWidth;
      el.scrollTo({ left: n * step, behavior: "smooth" });
    },
    [slideCount]
  );

  const pause = () => setPaused(true);
  const resume = () => {
    setPaused(false);
    setCycle((c) => c + 1);
  };

  // Autoplay. One timer per (slide, resume) so it always lines up with the progress bar.
  // Pauses while the person hovers, focuses or touches the carousel, and is skipped
  // entirely for prefers-reduced-motion.
  useEffect(() => {
    if (isLoading || slideCount <= 1 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => goTo(active + 1), SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [active, cycle, paused, slideCount, isLoading, goTo]);

  if (isLoading) {
    return <Skeleton className="h-[19rem] sm:h-[22rem] lg:h-[25rem] rounded-3xl -mx-4 sm:mx-0 sm:rounded-3xl" />;
  }

  return (
    <div className="relative">
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        onPointerEnter={(e) => e.pointerType === "mouse" && pause()}
        onPointerLeave={(e) => e.pointerType === "mouse" && resume()}
        onTouchStart={pause}
        onTouchEnd={resume}
        onFocusCapture={pause}
        onBlurCapture={resume}
        className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4"
      >
        {useAdminSlides && adminSlides!.map((b, i) => <HeroSlide key={b.id} slide={b} priority={i === 0} />)}

        {!useAdminSlides && (
          <>
            {/* Brand slide 1 — the tagline banner. Owns the page's single <h1>. */}
            <SlideFrame art="/images/hero-squad.webp" position="78% 12%">
              <div className="relative flex flex-wrap items-center gap-2 mb-3">
                <SlideTag icon={Trophy}>The Ultimate Gaming Arena</SlideTag>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-signal/40 bg-signal/10 px-3 py-1 text-[11px] font-bold text-signal">
                  <ShieldCheck className="h-3 w-3" /> Fair &amp; Verified
                </span>
              </div>

              <h1 className="relative text-white font-display font-black italic uppercase text-4xl sm:text-6xl leading-[0.95] tracking-tight mb-3">
                Play.
                <br />
                Compete.
                <br />
                <span className="bg-gradient-to-r from-sky-300 to-blue-500 bg-clip-text text-transparent">Win Big.</span>
              </h1>
              <p className="relative text-white/80 text-sm max-w-sm mb-4">
                India&apos;s home for esports. Join tournaments, build your squad and compete with players across the country.
              </p>
              <div className="relative flex flex-wrap items-center gap-2">
                <Link href="/tournaments" className={PRIMARY_CTA}>
                  Explore Tournaments <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/signup" className={GHOST_CTA}>
                  Register Now
                </Link>
              </div>
            </SlideFrame>

            {/* Brand slide 2 — "Play Compete Win" poster. Static marketing copy only (no made-up statistics). */}
            <SlideFrame art="/images/hero-booyah.webp" position="72% center" delay={0.05}>
              <div className="relative mb-2">
                <SlideTag icon={Zap}>Join the Arena</SlideTag>
              </div>

              <h2 className="relative mb-1.5 -ml-1">
                <Image
                  src="/images/play-compete-win.webp"
                  alt="Play. Compete. Win."
                  width={1416}
                  height={1080}
                  priority
                  className="h-24 sm:h-32 w-auto drop-shadow-[0_4px_14px_rgba(0,0,0,0.55)]"
                />
              </h2>

              <p className="relative text-white/75 text-xs sm:text-sm max-w-xs sm:max-w-sm mb-3 line-clamp-2">
                Compete in exciting tournaments and win real rewards.
              </p>

              <div className="relative flex items-center gap-3 sm:gap-5 mb-3">
                <Perk icon={Trophy} tone="text-gold">Cash Prizes</Perk>
                <Perk icon={Users} tone="text-cobalt">Solo, Duo &amp; Squad</Perk>
                <Perk icon={ShieldCheck} tone="text-signal">Verified Results</Perk>
              </div>

              <div className="relative flex flex-wrap items-center gap-2">
                <Link href="/tournaments" className={PRIMARY_CTA}>
                  Play Now <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/leaderboard" className={GHOST_CTA}>
                  <Crown className="h-3.5 w-3.5 text-gold" /> Leaderboard
                </Link>
              </div>
            </SlideFrame>

            {/* Brand slide 3 — "Real Players, Real Rewards" poster. Also static marketing copy. */}
            <SlideFrame art="/images/hero-real-rewards-bg.webp" position="68% center" delay={0.1}>
              <div className="relative mb-2">
                <SlideTag icon={Crown}>Biggest Gaming Tournaments</SlideTag>
              </div>

              <Image
                src="/images/real-players-real-rewards.webp"
                alt="Real Players. Real Rewards."
                width={2436}
                height={662}
                className="relative h-16 sm:h-20 w-auto drop-shadow-[0_4px_14px_rgba(0,0,0,0.55)] mb-2 -ml-1"
              />

              <p className="relative text-white/75 text-xs sm:text-sm max-w-xs sm:max-w-sm mb-3 line-clamp-2">
                Join top tournaments, compete with the best and win exciting cash prizes.
              </p>

              <div className="relative flex items-center gap-3 sm:gap-5 mb-3">
                <Perk icon={Trophy} tone="text-gold">Cash Prizes</Perk>
                <Perk icon={UsersRound} tone="text-cobalt">Fair Matches</Perk>
                <Perk icon={ShieldCheck} tone="text-signal">Secure Platform</Perk>
                <span className="hidden sm:inline-flex">
                  <Perk icon={Zap} tone="text-cobalt">Easy Withdrawals</Perk>
                </span>
              </div>

              <Link href="/tournaments" className={PRIMARY_CTA}>
                Explore Tournaments <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </SlideFrame>
          </>
        )}

        {/* Real featured-tournament slides — same poster treatment as the brand
            slides, but every word is live tournament data. Uses the same
            posterForGame() artwork as the game cards / tournament detail page so
            each game gets its correct branded art (never a generic or mismatched
            character image). */}
        {featuredSlides.map((t, i) => {
          const poster = t.bannerUrl || posterForGame(t.gameSlug, null);
          return (
            <SlideFrame key={t.id} art={poster} position="center 30%" overlay="bottom" delay={0.15 + i * 0.05}>
              <div className="relative mb-3">
                <SlideTag icon={Zap}>Featured Tournament</SlideTag>
              </div>

              <h2 className="relative text-white font-display font-black italic uppercase text-3xl sm:text-4xl leading-[1.02] mb-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)] line-clamp-2">
                {t.title}
              </h2>
              <p className="relative text-white/70 text-sm mb-4">{t.gameName}</p>

              {/* Real stat tiles — every number is this tournament's actual data. */}
              <div className="relative grid grid-cols-3 gap-2 max-w-md mb-4">
                <StatTile icon={Trophy} tone="text-gold" label="Prize Pool" value={formatPaise(t.prizePool)} />
                <StatTile icon={Users} tone="text-cobalt" label="Slots" value={`${t.slotsFilled}/${t.maxSlots}`} />
                <StatTile icon={Wallet} tone="text-signal" label="Entry" value={t.format === "FREE" ? "Free" : formatPaise(t.entryFee)} />
              </div>

              <Link href={`/tournaments/${t.slug}`} className={PRIMARY_CTA}>
                Register Now <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </SlideFrame>
          );
        })}
      </div>

      {slideCount > 1 && (
        <>
          {/* Dots sit on the slide, bottom-left: the current one is a red pill that fills as autoplay runs. */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-4 z-10 px-5 sm:px-7 sm:w-[92%]">
            <div className="pointer-events-auto flex w-fit items-center gap-2" role="tablist" aria-label="Hero slides">
              {Array.from({ length: slideCount }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => goTo(i)}
                  className="flex h-6 items-center"
                >
                  {i === active ? (
                    <span className="relative block h-2 w-10 overflow-hidden rounded-full bg-[#FF1744]/30 shadow-[0_0_10px_rgba(255,23,68,0.6)]">
                      <span
                        key={`${active}-${cycle}`}
                        className="slide-fill absolute inset-0 bg-[#FF1744]"
                        style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: paused ? "paused" : "running" }}
                      />
                    </span>
                  ) : (
                    <span className="block h-2 w-2 rounded-full bg-white/30" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => goTo(active - 1)}
            aria-label="Previous slide"
            className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full bg-black/40 border border-white/15 text-white/85 hover:bg-black/60 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            aria-label="Next slide"
            className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full bg-black/40 border border-white/15 text-white/85 hover:bg-black/60 transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}
    </div>
  );
}
