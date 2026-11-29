"use client";

import Link from "next/link";
import { Dices } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "./section-header";
import { GameCard, useGameLauncher } from "@/components/games/provider-launcher";
import { COVERS, ORDER } from "@/components/originals/originals-entry";
import { useOriginals } from "@/hooks/use-originals";
import type { ProviderGamesResponse } from "@/hooks/use-provider-games";

/** Home teaser for the casino: a swipeable row of Originals + partner games, with "View All" to the full lobby. */
export function CasinoRail() {
  const { data: originals } = useOriginals();
  const { data, isLoading } = useQuery<ProviderGamesResponse>({
    queryKey: ["provider-games", "home"],
    queryFn: () => api.get("/api/provider-games?limit=12"),
    staleTime: 5 * 60_000,
  });
  const { launching, play, overlay } = useGameLauncher();

  const enabled = new Set(originals?.games.map((g) => g.gameKey) ?? []);
  const keys = ORDER.filter((k) => enabled.has(k)).slice(0, 4);
  const games = data?.games ?? [];
  if (!isLoading && keys.length === 0 && games.length === 0) return null; // nothing configured: keep Home unchanged

  return (
    <section>
      <SectionHeader title="Casino" icon={Dices} href="/originals" subtitle="Originals, slots & live casino" />
      <div className="-mx-4 px-4 flex gap-3 overflow-x-auto no-scrollbar snap-x scroll-px-4 pb-1">
        {keys.map((k) => {
          const c = COVERS[k];
          const Icon = c.icon;
          return (
            <Link
              key={k}
              href={`/originals?game=${k}`}
              aria-label={`Play ${c.title}`}
              className={`force-dark snap-start shrink-0 w-36 aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-b ${c.gradient} flex flex-col items-center active:scale-[0.98] transition-transform`}
            >
              <div className="mt-6 h-14 w-14 rounded-full bg-white/15 border border-white/25 flex items-center justify-center">
                <Icon className="h-7 w-7 text-white" />
              </div>
              <p className="mt-auto mb-6 px-2 text-center text-lg font-black leading-tight text-white">{c.title}</p>
            </Link>
          );
        })}
        {isLoading && Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="shrink-0 w-40 h-48 rounded-2xl" />)}
        {games.map((g) => (
          <div key={g.id} className="snap-start shrink-0 w-40">
            <GameCard g={g} launching={launching === g.id} disabled={launching !== null} onPlay={() => play(g)} />
          </div>
        ))}
      </div>
      {overlay}
    </section>
  );
}
