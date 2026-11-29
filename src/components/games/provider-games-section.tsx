"use client";

import { useEffect, useState } from "react";
import { Dices, Loader2, Play, Search, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { isStandalone } from "@/lib/pwa";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { toast } from "@/lib/toast-store";
import { ApiClientError } from "@/lib/api-client";
import { useProviderGames, type GameFilters } from "@/hooks/use-provider-games";
import { GameCard, useGameLauncher, categoryLabel } from "./provider-launcher";

export { categoryLabel };

const chip = (on: boolean) =>
  cn(
    "shrink-0 h-10 px-4 rounded-full text-sm font-semibold border transition-colors active:scale-95",
    on ? "bg-violet/15 text-cobalt border-violet/50" : "bg-surface text-white/70 border-white/10"
  );

export function ProviderGamesSection({ category: forced, onCategoryChange }: { category?: string; onCategoryChange?: (c?: string) => void } = {}) {
  const [ownCategory, setOwnCategory] = useState<string | undefined>();
  // Controlled by the lobby's category tiles when given, otherwise self-managed.
  const controlled = onCategoryChange !== undefined;
  const category = controlled ? forced : ownCategory;
  const setCategory = (c?: string) => (controlled ? onCategoryChange(c) : setOwnCategory(c));
  const [provider, setProvider] = useState<string | undefined>();
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const filters: GameFilters = { category, provider, search: search || undefined };
  const { data, isLoading, isFetching, hasNextPage, fetchNextPage, isFetchingNextPage } = useProviderGames(filters);
  const { launching, play, overlay } = useGameLauncher();

  // Debounce typing so every keystroke isn't a request.
  useEffect(() => {
    const t = window.setTimeout(() => setSearch(text.trim()), 300);
    return () => window.clearTimeout(t);
  }, [text]);

  const first = data?.pages[0];
  const games = data?.pages.flatMap((p) => p.games) ?? [];
  const noFilters = !category && !provider && !search;

  // Nothing to show (provider not configured / not synced yet): render nothing so the page is unchanged.
  if (!isLoading && first && first.games.length === 0 && noFilters) return null;

  const pickCategory = (c?: string) => { setCategory(c); setProvider(undefined); };

  return (
    <section id="all-games" className="scroll-mt-16">
      <div className="flex items-end justify-between gap-3 mb-3">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Dices className="h-5 w-5 text-violet" /> All Games
          </h2>
          <p className="text-xs text-white/60 mt-0.5">Slots, live casino and more from our partners</p>
        </div>
        {first && <span className="text-xs font-semibold text-white/55 tabular-nums">{first.total.toLocaleString("en-IN")} games</span>}
      </div>

      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-20 -mx-4 px-4 pb-2 pt-1 bg-void/90 backdrop-blur space-y-2.5">
        <Input
          type="search"
          leading={<Search />}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search games or providers"
          aria-label="Search casino games"
          enterKeyHint="search"
          autoComplete="off"
        />
        {first && first.categories.length > 1 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar" role="tablist" aria-label="Game type">
            {[undefined, ...first.categories].map((c) => (
              <button key={c ?? "all"} role="tab" aria-selected={category === c} onClick={() => pickCategory(c)} className={chip(category === c)}>
                {c ? categoryLabel(c) : "All"}
              </button>
            ))}
          </div>
        )}
        {first && first.providers.length > 1 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar" aria-label="Provider">
            {[undefined, ...first.providers].map((p) => (
              <button key={p ?? "all"} onClick={() => setProvider(p)} aria-pressed={provider === p} className={cn(chip(provider === p), "h-9 text-xs")}>
                {p ?? "All providers"}
              </button>
            ))}
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-2">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
        </div>
      ) : games.length === 0 ? (
        <div className="mt-4">
          <EmptyState icon={Search} title="No games found" description="Try a different search, type or provider." />
        </div>
      ) : (
        <>
          <div className={cn("grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-2 transition-opacity", isFetching && !isFetchingNextPage && "opacity-60")}>
            {games.map((g) => (
              <GameCard key={g.id} g={g} launching={launching === g.id} disabled={launching !== null} onPlay={() => play(g)} />
            ))}
          </div>
          <div className="mt-5 flex flex-col items-center gap-2">
            <p className="text-[11px] text-white/55 tabular-nums">Showing {games.length.toLocaleString("en-IN")} of {first?.total.toLocaleString("en-IN")}</p>
            {hasNextPage && (
              <Button variant="secondary" loading={isFetchingNextPage} onClick={() => fetchNextPage()}>Load more games</Button>
            )}
          </div>
        </>
      )}

      <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-white/50 text-center">
        <ShieldCheck className="h-3.5 w-3.5 text-signal shrink-0" /> Bets use your XArena wallet balance · 18+ only · Play responsibly
      </p>

      {overlay}
    </section>
  );
}
