"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Dices, Radio, Sparkles, Spade, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useOriginals } from "@/hooks/use-originals";
import { useProviderGames } from "@/hooks/use-provider-games";
import { COVERS, ORDER } from "@/components/originals/originals-entry";
import { categoryLabel } from "@/components/games/provider-games-section";
import { SectionHeader } from "./section-header";

const CATEGORY_ICONS: Record<string, LucideIcon> = { slots: Sparkles, live_casino: Radio, sportsbook: Trophy };

/** Shared poster-tile shell: 3:4 art, name plate fading to ink, brand underline on hover. */
const TILE =
  "poster-card group relative block w-[132px] sm:w-[160px] shrink-0 snap-start aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 bg-[#111A33] focus-visible:outline-none focus-visible:ring-2";

function Underline() {
  return (
    <span
      aria-hidden
      className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
    />
  );
}

/**
 * One of the two big entry doors (Casino / Originals). Flat gradient, giant ghost icon,
 * diagonal ribbon, a game-count tag and an explicit "Play Now" call to action.
 */
function EntryCard({
  href,
  title,
  sub,
  count,
  icon: Icon,
  surface,
  iconTone,
  ring,
  thumbs = [],
}: {
  href: string;
  title: string;
  sub: string;
  count: number;
  icon: LucideIcon;
  surface: string;
  iconTone: string;
  ring: string;
  thumbs?: string[];
}) {
  return (
    <Link
      href={href}
      className={`poster-card group relative flex h-40 sm:h-48 flex-col justify-between overflow-hidden rounded-2xl border border-white/10 p-3.5 sm:p-5 focus-visible:outline-none focus-visible:ring-2 ${surface} ${ring}`}
    >
      <div aria-hidden className="arena-grid absolute inset-0" />
      <div aria-hidden className="hero-stripe" />
      <Icon aria-hidden className={`absolute -right-5 -bottom-6 h-36 w-36 sm:h-44 sm:w-44 ${iconTone}`} strokeWidth={1.1} />

      <div className="relative flex items-start justify-between gap-2">
        <span className="tag-slant inline-flex items-center gap-1.5 whitespace-nowrap bg-gold py-1 pl-2.5 pr-4 text-[10px] font-black uppercase tracking-widest text-[#020617]">
          <Icon className="h-3 w-3" /> {count} {count === 1 ? "game" : "games"}
        </span>
        {thumbs.length > 0 && (
          <span aria-hidden className="hidden sm:flex -space-x-2.5">
            {thumbs.slice(0, 3).map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-9 w-9 sm:h-11 sm:w-11 rounded-full border-2 border-[#0B1224] object-cover" />
            ))}
          </span>
        )}
      </div>

      <div className="relative">
        <h3 className="font-display text-2xl sm:text-3xl font-black italic uppercase leading-none tracking-tight text-white">{title}</h3>
        <p className="mt-1 text-[11px] sm:text-xs text-white/65">{sub}</p>
        <span className="mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-full bg-white pl-3.5 pr-1.5 text-xs font-black text-[#020617]">
          Play Now
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold transition-transform group-hover:translate-x-0.5">
            <ArrowRight className="h-3 w-3" />
          </span>
        </span>
      </div>
    </Link>
  );
}

function LobbySkeleton() {
  return (
    <section aria-label="Casino and Originals" aria-busy className="force-dark rounded-3xl bg-[#0B1224] border border-[#1B2440] p-3 sm:p-5 space-y-5">
      <div className="h-6 w-48 rounded bg-white/10 animate-pulse" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-40 sm:h-48 rounded-2xl bg-white/5 animate-pulse" />
        <div className="h-40 sm:h-48 rounded-2xl bg-white/5 animate-pulse" />
      </div>
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-[3/4] w-[132px] sm:w-[160px] shrink-0 rounded-2xl bg-white/5 animate-pulse" />
        ))}
      </div>
    </section>
  );
}

/**
 * Casino lobby between Popular Games and Featured Tournament: two big entry cards
 * (Casino / Originals) and a swipeable row of XArena Originals. Every tile links to
 * something that exists today, and each part hides itself if its games are switched off.
 */
export function CasinoLobby() {
  const { data: originals, isLoading: loadingO } = useOriginals();
  const { data: provider, isLoading: loadingP } = useProviderGames();

  const enabled = new Set((originals?.games ?? []).map((g) => g.gameKey));
  const demoOnly = new Set((originals?.games ?? []).filter((g) => g.playMode === "DEMO").map((g) => g.gameKey));
  const keys = ORDER.filter((k) => enabled.has(k));
  const hasCasino = (provider?.games.length ?? 0) > 0;
  const hasOriginals = keys.length > 0;

  if (loadingO || loadingP) return <LobbySkeleton />;
  if (!hasCasino && !hasOriginals) return null;

  const games = provider?.games ?? [];
  const categories = provider?.categories ?? [];
  const countOf = (c: string) => games.filter((g) => g.category === c).length;
  const featured = games.filter((g) => g.imageUrl).slice(0, 12);
  const casinoHref = `/tournaments?tab=${encodeURIComponent(categories[0] ?? "tournaments")}`;

  return (
    <section aria-label="Casino and Originals" className="force-dark rounded-3xl bg-[#0B1224] border border-[#1B2440] p-3 sm:p-5 space-y-5">
      <SectionHeader title="Casino & Originals" subtitle="Instant games, played straight from your wallet" icon={Dices} />

      <div className={`grid gap-3 ${hasCasino && hasOriginals ? "grid-cols-2" : "grid-cols-1"}`}>
        {hasCasino && (
          <EntryCard
            href={casinoHref}
            title="Casino"
            sub="Slots & live tables"
            count={games.length}
            icon={Spade}
            surface="bg-gradient-to-br from-[#12351F] via-[#0E2A1A] to-[#07140D]"
            iconTone="text-signal/25"
            thumbs={featured.map((g) => g.imageUrl as string)}
            ring="focus-visible:ring-signal/60"
          />
        )}
        {hasOriginals && (
          <EntryCard
            href="/originals"
            title="Originals"
            sub="Instant, provably fair"
            count={keys.length}
            icon={Dices}
            surface="bg-gradient-to-br from-[#2A1250] via-[#1B0F3A] to-[#0C0722]"
            iconTone="text-violet/30"
            ring="focus-visible:ring-violet/60"
          />
        )}
      </div>

      {hasCasino && categories.length > 0 && (
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar snap-x -mx-3 px-3 scroll-px-3 sm:mx-0 sm:px-0">
          {categories.map((c) => {
            const Icon = CATEGORY_ICONS[c] ?? Dices;
            return (
              <Link
                key={c}
                href={`/tournaments?tab=${encodeURIComponent(c)}`}
                className="group shrink-0 snap-start flex items-center gap-2.5 rounded-full border border-[#26314F] bg-[#111A33] py-1.5 pl-1.5 pr-4 hover:border-gold/60 active:scale-[0.97] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-[#020617]">
                  <Icon className="h-4 w-4" strokeWidth={2.4} />
                </span>
                <span className="text-left leading-tight">
                  <span className="block text-[11px] font-black uppercase tracking-wide text-white">{categoryLabel(c)}</span>
                  <span className="block text-[10px] text-white/50">
                    {countOf(c)} {countOf(c) === 1 ? "game" : "games"}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      )}

      {featured.length > 0 && (
        <div>
          <SectionHeader title="Casino Games" subtitle="Slots, live tables and more" href={casinoHref} />
          <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x -mx-3 px-3 scroll-px-3 sm:mx-0 sm:px-0">
            {featured.map((g) => (
              <Link
                key={g.id}
                href={`/tournaments?tab=${encodeURIComponent(g.category)}`}
                aria-label={`Open ${g.title}`}
                className={`${TILE} focus-visible:ring-signal/60`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.imageUrl as string} alt={g.title} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.05]" />
                <span aria-hidden className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold text-[#020617]"><ArrowRight className="h-5 w-5" /></span>
                </span>
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent px-2.5 pb-3 pt-10">
                  <span className="block truncate text-xs font-black uppercase italic text-white">{g.title}</span>
                  <span className="block truncate text-[10px] font-semibold text-gold">{g.provider}</span>
                </span>
                <Underline />
              </Link>
            ))}
          </div>
        </div>
      )}

      {hasOriginals && (
        <div>
          <SectionHeader title="XArena Originals" subtitle="Play straight from your wallet" href="/originals" />
          <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x -mx-3 px-3 scroll-px-3 sm:mx-0 sm:px-0">
            {keys.map((k) => {
              const c = COVERS[k];
              const Icon = c.icon;
              return (
                <Link key={k} href={`/originals?game=${k}`} aria-label={`Play ${c.title}`} className={`${TILE} focus-visible:ring-violet/60`}>
                  {c.art ? (
                    <Image src={c.art} alt={c.title} fill sizes="160px" className="object-cover transition-transform duration-300 group-hover:scale-[1.05]" />
                  ) : (
                    <div className={`absolute inset-0 bg-gradient-to-b ${c.gradient} flex flex-col items-center`}>
                      <div className="mt-[18%] flex h-14 w-14 items-center justify-center rounded-full bg-white/15 border border-white/25">
                        <Icon className="h-7 w-7 text-white" />
                      </div>
                      <p className="mt-auto mb-[24%] px-2 text-center text-[17px] leading-[1.05] font-black italic uppercase text-white">{c.title}</p>
                      <p className="absolute bottom-[8%] text-[9px] font-bold tracking-wide text-white/70">ORIGINAL GAME</p>
                    </div>
                  )}
                  {c.art && (
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent px-2.5 pb-3 pt-10">
                      <span className="block truncate text-xs font-black uppercase italic text-white">{c.title}</span>
                      <span className="block text-[10px] font-semibold text-violet">Original</span>
                    </span>
                  )}
                  {demoOnly.has(k) && (
                    <span className="tag-slant absolute top-2 left-0 bg-gold py-0.5 pl-2 pr-3.5 text-[10px] font-black tracking-wide text-[#020617]">DEMO</span>
                  )}
                  <Underline />
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
