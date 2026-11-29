"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Play, X } from "lucide-react";
import { isStandalone } from "@/lib/pwa";
import { cn } from "@/lib/cn";
import { toast } from "@/lib/toast-store";
import { ApiClientError } from "@/lib/api-client";
import { launchProviderGame, type ProviderGame } from "@/hooks/use-provider-games";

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

/** Shared by the casino lobby and the Home rail: launches a game and renders the iframe overlay when needed. */
export function useGameLauncher() {
  const [launching, setLaunching] = useState<string | null>(null);
  const [embedded, setEmbedded] = useState<Embedded | null>(null);
  const qc = useQueryClient();

  const play = async (game: ProviderGame) => {
    if (launching) return;
    setLaunching(game.id);
    // Installed app: stay in this window instead of bouncing to an external browser. In a normal browser, open the
    // tab synchronously inside the click so popup blockers allow it, then point it at the (single-use) URL.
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
        window.location.assign(r.gameUrl);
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

  const overlay = embedded ? (
    <div className="fixed inset-0 z-[80] bg-black flex flex-col" role="dialog" aria-label={embedded.title}>
      <div className="min-h-12 shrink-0 flex items-center justify-between px-4 pt-[env(safe-area-inset-top)] border-b border-white/10">
        <p className="text-sm font-semibold text-white truncate">{embedded.title}</p>
        <button onClick={closeEmbedded} className="h-11 w-11 -mr-2 rounded-xl hover:bg-white/10 flex items-center justify-center" aria-label="Close game">
          <X className="h-5 w-5 text-white" />
        </button>
      </div>
      <iframe src={embedded.url} title={embedded.title} className="flex-1 w-full border-0" allow="autoplay; fullscreen; payment; clipboard-write" allowFullScreen referrerPolicy="origin" />
    </div>
  ) : null;

  return { launching, play, overlay };
}

export function GameCard({ g, launching, disabled, onPlay }: { g: ProviderGame; launching: boolean; disabled: boolean; onPlay: () => void }) {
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


/** Tall poster card for horizontal rails: artwork fills the card, title and provider sit on a scrim. */
export function PortraitCard({ g, launching, disabled, onPlay }: { g: ProviderGame; launching: boolean; disabled: boolean; onPlay: () => void }) {
  const [broken, setBroken] = useState(false);
  return (
    <button
      type="button"
      onClick={onPlay}
      disabled={disabled}
      aria-label={`Play ${g.title}`}
      className="force-dark group relative block w-full aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 bg-surface-2 text-left active:scale-[0.98] transition-transform disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/60"
    >
      {g.imageUrl && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={g.imageUrl} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]" />
      ) : (
        <div className="absolute inset-0 gradient-brand" />
      )}
      <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
      <span className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">{categoryLabel(g.category)}</span>
      {launching && (
        <span className="absolute inset-0 flex items-center justify-center bg-black/40"><Loader2 className="h-7 w-7 animate-spin text-white" /></span>
      )}
      <div className="absolute inset-x-0 bottom-0 p-3">
        <p className="text-[15px] font-black text-white leading-tight line-clamp-2" title={g.title}>{g.title}</p>
        <p className="mt-0.5 text-[11px] font-semibold text-white/70 truncate">{g.provider}</p>
      </div>
    </button>
  );
}
