"use client";

import Link from "next/link";
import Image from "next/image";
import { Dices, Radio, Sparkles, Spade, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useOriginals } from "@/hooks/use-originals";
import { useProviderGames } from "@/hooks/use-provider-games";
import { COVERS, ORDER } from "@/components/originals/originals-entry";
import { categoryLabel } from "@/components/games/provider-games-section";
import { SectionHeader } from "./section-header";

const CATEGORY_ICONS: Record<string, LucideIcon> = { slots: Sparkles, live_casino: Radio, sportsbook: Trophy };

/**
 * Casino lobby between Popular Games and Featured Tournament: two big entry cards
 * (Casino / Originals) and a swipeable row of XArena Originals. Every tile links to
 * something that exists today, and each part hides itself if its games are switched off.
 */
export function CasinoLobby() {
  const { data: originals } = useOriginals();
  const { data: provider } = useProviderGames();

  const enabled = new Set((originals?.games ?? []).map((g) => g.gameKey));
  const demoOnly = new Set((originals?.games ?? []).filter((g) => g.playMode === "DEMO").map((g) => g.gameKey));
  const keys = ORDER.filter((k) => enabled.has(k));
  const hasCasino = (provider?.games.length ?? 0) > 0;
  const hasOriginals = keys.length > 0;

  if (!hasCasino && !hasOriginals) return null;

  const games = provider?.games ?? [];
  const categories = provider?.categories ?? [];
  const countOf = (c: string) => games.filter((g) => g.category === c).length;
  const featured = games.filter((g) => g.imageUrl).slice(0, 12);

  return (
    <section aria-label="Casino and Originals" className="force-dark rounded-3xl bg-[#0B1224] border border-[#1B2440] p-3 sm:p-5 space-y-4">
      <div className={`grid gap-3 ${hasCasino && hasOriginals ? "grid-cols-2" : "grid-cols-1"}`}>
        {hasCasino && (
          <Link
            href={`/tournaments?tab=${encodeURIComponent(categories[0] ?? "tournaments")}`}
            className="relative h-36 sm:h-44 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#12351F] via-[#0E2A1A] to-[#07140D] p-3.5 active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60"
          >
            <span className="relative z-10 flex items-center gap-1.5 text-sm font-black tracking-wide text-white">
              <Spade className="h-4 w-4 text-signal" /> CASINO
            </span>
            <span className="relative z-10 mt-1 block text-[11px] text-white/60">Slots &amp; live tables</span>
            <Spade aria-hidden className="absolute -right-4 -bottom-5 h-32 w-32 sm:h-40 sm:w-40 text-signal/25" strokeWidth={1.2} />
            <span aria-hidden className="absolute right-3 bottom-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-[#FBBF24] to-[#B45309] text-lg font-black text-[#3B1D00] shadow-lg ring-2 ring-[#FDE68A]/60">₹</span>
          </Link>
        )}
        {hasOriginals && (
          <Link
            href="/originals"
            className="relative h-36 sm:h-44 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#2A1250] via-[#1B0F3A] to-[#0C0722] p-3.5 active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/60"
          >
            <span className="relative z-10 flex items-center gap-1.5 text-sm font-black tracking-wide text-white">
              <Dices className="h-4 w-4 text-gold" /> ORIGINALS
            </span>
            <span className="relative z-10 mt-1 block text-[11px] text-white/60">Instant, provably fair</span>
            <Dices aria-hidden className="absolute -right-3 -bottom-4 h-32 w-32 sm:h-40 sm:w-40 text-violet/30" strokeWidth={1.2} />
            <span aria-hidden className="absolute right-3 bottom-3 rounded-lg bg-gradient-to-b from-[#A855F7] to-[#6D28D9] px-2.5 py-1 text-xs font-black text-white shadow-lg ring-2 ring-white/30">{keys.length} games</span>
          </Link>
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
                className="shrink-0 snap-start w-[116px] rounded-2xl border border-[#26314F] bg-[#111A33] px-2 py-3 text-center active:scale-[0.97] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60"
              >
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-b from-[#FBBF24]/25 to-[#B45309]/20 ring-1 ring-gold/30">
                  <Icon className="h-5 w-5 text-gold" />
                </span>
                <span className="mt-2 block truncate text-[11px] font-extrabold text-white uppercase">{categoryLabel(c)}</span>
                <span className="block text-[10px] text-white/45">{countOf(c)} {countOf(c) === 1 ? "game" : "games"}</span>
              </Link>
            );
          })}
        </div>
      )}

      {featured.length > 0 && (
        <div>
          <SectionHeader title="Casino Games" subtitle="Slots, live tables and more" href={`/tournaments?tab=${encodeURIComponent(categories[0] ?? "tournaments")}`} />
          <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x -mx-3 px-3 scroll-px-3 sm:mx-0 sm:px-0">
            {featured.map((g) => (
              <Link
                key={g.id}
                href={`/tournaments?tab=${encodeURIComponent(g.category)}`}
                aria-label={`Open ${g.title}`}
                className="group relative block w-[132px] sm:w-[160px] shrink-0 snap-start aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 bg-[#111A33] active:scale-[0.97] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.imageUrl as string} alt={g.title} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2 pb-2 pt-6">
                  <span className="block truncate text-xs font-bold text-white">{g.title}</span>
                  <span className="block truncate text-[10px] text-white/55">{g.provider}</span>
                </span>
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
                <Link
                  key={k}
                  href={`/originals?game=${k}`}
                  aria-label={`Play ${c.title}`}
                  className="group relative block w-[132px] sm:w-[160px] shrink-0 snap-start aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 active:scale-[0.97] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/60"
                >
                  {c.art ? (
                    <Image src={c.art} alt={c.title} fill sizes="160px" className="object-cover transition-transform duration-300 group-hover:scale-[1.04]" />
                  ) : (
                    <div className={`absolute inset-0 bg-gradient-to-b ${c.gradient} flex flex-col items-center`}>
                      <div className="mt-[18%] flex h-14 w-14 items-center justify-center rounded-full bg-white/15 border border-white/25">
                        <Icon className="h-7 w-7 text-white" />
                      </div>
                      <p className="mt-auto mb-[24%] px-2 text-center text-[17px] leading-[1.05] font-black text-white">{c.title}</p>
                      <p className="absolute bottom-[8%] text-[9px] font-bold tracking-wide text-white/70">ORIGINAL GAME</p>
                    </div>
                  )}
                  {demoOnly.has(k) && (
                    <span className="absolute top-2 left-2 rounded-full bg-[#0B1224]/90 border border-[#26314F] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white/90">DEMO</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
