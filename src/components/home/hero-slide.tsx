import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BATTLE_GHOST_CTA, BATTLE_PRIMARY_CTA, BATTLE_RED_TEXT, BattleBackdrop, splitHeadline } from "./battle-style";
import { cn } from "@/lib/cn";

export interface HeroSlideContent {
  title: string;
  subtitle?: string | null;
  badgeText?: string | null;
  imageUrl: string;
  mobileImageUrl?: string | null;
  linkUrl?: string | null;
  ctaLabel?: string | null;
  secondaryCtaLabel?: string | null;
  secondaryCtaUrl?: string | null;
}

function isExternal(href: string) {
  return /^https?:\/\//i.test(href);
}

function SlideLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  return isExternal(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

/**
 * One admin-managed hero slide. Shared by the homepage carousel and the admin live preview
 * so what the admin sees is exactly what players get. Uses a CSS variable per breakpoint so a
 * dedicated mobile image can be swapped in without JS.
 */
export function HeroSlide({ slide, className, priority }: { slide: HeroSlideContent; className?: string; priority?: boolean }) {
  const mobile = slide.mobileImageUrl || slide.imageUrl;
  const primaryHref = slide.linkUrl || null;
  const showPrimary = Boolean(primaryHref && slide.ctaLabel);
  const showSecondary = Boolean(slide.secondaryCtaUrl && slide.secondaryCtaLabel);
  const Title = priority ? "h1" : "h2";

  return (
    <div
      className={cn(
        "force-dark hud-corners relative shrink-0 w-full sm:w-[92%] h-[19rem] sm:h-[22rem] lg:h-[25rem] rounded-3xl snap-center overflow-hidden border border-white/10 flex flex-col justify-end p-5 pb-11 sm:p-7 sm:pb-12",
        className
      )}
    >
      <div
        className="absolute inset-0 bg-cover bg-center bg-[image:var(--hero-m)] sm:bg-[image:var(--hero-d)]"
        style={{ "--hero-m": `url("${mobile}")`, "--hero-d": `url("${slide.imageUrl}")` } as React.CSSProperties}
        aria-hidden
      />
      <div className="absolute inset-0 bg-gradient-to-r from-void via-void/80 to-void/5 sm:via-void/65 sm:to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-void via-void/10 to-transparent" />
      <BattleBackdrop />
      <div aria-hidden className="hero-stripe hidden sm:block" />

      {slide.badgeText && (
        <p className="relative mb-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.35em] text-white/65">{slide.badgeText}</p>
      )}

      <Title className="relative text-white font-display font-black italic uppercase text-4xl sm:text-6xl lg:text-7xl leading-[0.92] tracking-tight mb-3 max-w-[14ch] sm:max-w-[18ch] drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)] line-clamp-3">
        {(() => {
          const { lead, accent } = splitHeadline(slide.title);
          return (
            <>
              {lead && <>{lead} </>}
              <span className={cn("pr-1", BATTLE_RED_TEXT)}>{accent}</span>
            </>
          );
        })()}
      </Title>

      {slide.subtitle && <p className="relative text-white/80 text-xs sm:text-sm max-w-xs sm:max-w-md mb-4 line-clamp-2">{slide.subtitle}</p>}

      {(showPrimary || showSecondary) && (
        <div className="relative flex flex-wrap items-center gap-2">
          {showPrimary && (
            <SlideLink
              href={primaryHref!}
              className={BATTLE_PRIMARY_CTA}
            >
              {slide.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
            </SlideLink>
          )}
          {showSecondary && (
            <SlideLink
              href={slide.secondaryCtaUrl!}
              className={BATTLE_GHOST_CTA}
            >
              {slide.secondaryCtaLabel}
            </SlideLink>
          )}
        </div>
      )}

      {/* No buttons configured but a link is set: make the whole slide tappable. */}
      {!showPrimary && !showSecondary && primaryHref && (
        <SlideLink href={primaryHref} className="absolute inset-0" >
          <span className="sr-only">{slide.title}</span>
        </SlideLink>
      )}
    </div>
  );
}
