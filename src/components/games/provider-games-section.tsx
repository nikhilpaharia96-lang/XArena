"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Dices, Loader2, Play, Search, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { isStandalone } from "@/lib/pwa";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { toast } from "@/lib/toast-store";
import { ApiClientError } from "@/lib/api-client";
import { launchProviderGame, useProviderGames, type ProviderGame, type GameFilters } from "@/hooks/use-provider-games";

const CATEGORY_LABELS: Record<string, string> = {
  slots: "Slots",
  live_casino: "Live Casino",
  sportsbook: "Sportsbook",
  other: "Other",
};

export function categoryLabel(c: string): string {
  return CATEGORY_LABELS[c] ?? c.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

interface Embedded {
  url: string;
  title: string;
}

const chip = (on: boolean) =>
  cn(
    "shrink-0 h-10 px-4 rounded-full text-sm font-semibold border transition-colors active:scale-95",
    on ? "bg-violet/15 text-cobalt border-violet/50" : "bg-surface text-white/70 border-white/10"
  );

function GameCard({ g, launching, disabled, onPlay }: { g: ProviderGame; launching: boolean; disabled: boolean; onPlay: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [broken, setBroken] = useState(false);
  return (
    <button
      type="button"
      onClick={onPlay}
      disabled={disabled}
      aria-label={`Play ${g.title}`}
      className="group text-left rounded-2xl border border-white/10 bg-surface overflow-hidden flex flex-col active:scale-[0.98] transition-transform disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/60"
    >
      <div className="relative aspect-[4/3] bg-surface-2 overflow-hidden">
        {g.imageUrl && !broken ? (
          <>
            {!loaded && <div className="absolute inset-0 animate-pulse bg-white/[0.06]" />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={g.imageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={() => setLoaded(true)}
              onError={() => setBroken(true)}
              className={cn("h-full w-full object-cover transition-all duration-300 group-hover:scale-[1.04]", loaded ? "opacity-100" : "opacity-0")}
            />
          </>
        ) : (
          <div className="h-full w-full gradient-brand flex items-center justify-center p-3">
            <span className="text-center text-sm font-black text-white leading-tight line-clamp-3">{g.title}</span>
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur">{categoryLabel(g.category)}</span>
        <span className="absolute right-2 bottom-2 h-9 w-9 rounded-full bg-white/95 text-black flex items-center justify-center shadow-lg">
          {launching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-current" />}
        </span>
      </div>
      <div className="p-3 min-w-0">
        <p className="font-bold text-white text-sm leading-tight line-clamp-2 min-h-[2.5rem]" title={g.title}>{g.title}</p>
        <p className="mt-1 text-[11px] text-white/55 truncate">{g.provider}</p>
      </div>
    </button>
  );
}

export function ProviderGamesSection() {
  const [category, setCategory] = useState<string | undefined>();
  const [provider, setProvider] = useState<string | undefined>();
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const filters: GameFilters = { category, provider, search: search || undefined };
  const { data, isLoading, isFetching, hasNextPage, fetchNextPage, isFetchingNextPage } = useProviderGames(filters);
  const [launching, setLaunching] = useState<string | null>(null);
  const [embedded, setEmbedded] = useState<Embedded | null>(null);
  const qc = useQueryClient();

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

  const play = async (game: ProviderGame) => {
    if (launching) return;
    setLaunching(game.id);
    // Installed app: stay in this window (the provider sends the player back to /games via home_url) instead of
    // bouncing to an external browser. In a normal browser, open the tab synchronously inside the click so popup
    // blockers allow it, then point it at the game once the backend returns the (single-use) URL.
    const sameWindow = isStandalone();
    const tab = sameWindow ? null : window.open("", "_blank");
    if (tab) tab.opener = null;
    try {
      const r = await launchProviderGame(game.id);
      if (r.embeddable) {
        tab?.close();
        setEmbedded({ url: r.gameUrl, title: game.title });
      } else if (tab) {
        tab.location.href = r.gameUrl; // live casino / sportsbook: top-level only, never an iframe
      } else {
        window.location.assign(r.gameUrl); // installed app, or popup blocked: navigate top-level instead
      }
    } catch (e) {
      tab?.close();
      toast({ title: "Couldn't start the game", description: e instanceof ApiClientError ? e.message : "Please try again.", tone: "error" });
    } finally {
      setLaunching(null);
    }
  };

  const closeEmbedded = () => {
    setEmbedded(null); // drop the single-use URL
    qc.invalidateQueries({ queryKey: ["wallet"] });
    qc.invalidateQueries({ queryKey: ["transactions"] });
  };

  const pickCategory = (c?: string) => { setCategory(c); setProvider(undefined); };

  return (
    <section>
      <div className="flex items-end justify-between gap-3 mb-3">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Dices className="h-5 w-5 text-violet" /> Casino Games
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

      {embedded && (
        <div className="fixed inset-0 z-[80] bg-black flex flex-col" role="dialog" aria-label={embedded.title}>
          <div className="min-h-12 shrink-0 flex items-center justify-between px-4 pt-[env(safe-area-inset-top)] border-b border-white/10">
            <p className="text-sm font-semibold text-white truncate">{embedded.title}</p>
            <button onClick={closeEmbedded} className="h-11 w-11 -mr-2 rounded-xl hover:bg-white/10 flex items-center justify-center" aria-label="Close game">
              <X className="h-5 w-5 text-white" />
            </button>
          </div>
          <iframe
            src={embedded.url}
            title={embedded.title}
            className="flex-1 w-full border-0"
            allow="autoplay; fullscreen; payment; clipboard-write"
            allowFullScreen
            referrerPolicy="origin"
          />
        </div>
      )}
    </section>
  );
}
