"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Game } from "@/hooks/use-tournaments";
import { GameTypeIcon } from "./game-icon";
import { FREE_FIRE_GAME_SLUG, FREE_FIRE_ROUTE } from "@/lib/free-fire-categories";
import { cn } from "@/lib/cn";

/** Deterministic accent per game (hash of id) so any game without poster
 * artwork still reads as a varied roster instead of one repeated color. */
const ACCENTS = [
  "from-violet to-cobalt",
  "from-gold to-[#EA580C]",
  "from-[#7C3AED] to-violet",
  "from-crimson to-[#EA580C]",
];

function accentFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) % ACCENTS.length;
  return ACCENTS[hash];
}

/** Static poster artwork per game slug. Falls back to game.bannerUrl (from
 * the DB) and finally to a plain gradient + icon when neither is set.
 * Exported so other homepage cards (Featured/Trending) can show the same
 * real artwork instead of a plain gradient. */
export const GAME_POSTERS: Record<string, string> = {
  "free-fire-max": "/games/free-fire-max.jpg",
  "bgmi": "/games/bgmi.jpg",
  "pubg-mobile": "/games/pubg-mobile.jpg",
  "cod-mobile": "/games/cod-mobile.jpg",
  "valorant": "/games/valorant.jpg",
  "efootball": "/games/efootball.jpg",
  "cricket-league": "/games/cricket-league.jpg",
};

export function posterForGame(gameSlug: string, bannerUrl?: string | null) {
  return GAME_POSTERS[gameSlug] ?? bannerUrl ?? null;
}

export function GameCard({ game, tournamentCount, className }: { game: Game; tournamentCount?: number; className?: string }) {
  const poster = GAME_POSTERS[game.slug] ?? game.bannerUrl ?? null;
  const count = tournamentCount ?? 0;

  return (
    <Link
      href={game.slug === FREE_FIRE_GAME_SLUG ? FREE_FIRE_ROUTE : `/tournaments?game=${game.slug}`}
      className={cn(
        "group shrink-0 w-[136px] sm:w-[152px] snap-start rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/60",
        className
      )}
      aria-label={`${game.name} tournaments`}
    >
      <motion.div
        whileTap={{ scale: 0.97 }}
        className="poster-card force-dark relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/10"
      >
        {poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={poster}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
          />
        ) : (
          <>
            <div className={`absolute inset-0 bg-gradient-to-br ${accentFor(game.id)}`} />
            <div className="absolute inset-x-0 top-[22%] flex justify-center">
              {game.iconUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={game.iconUrl} alt="" className="h-14 w-14 rounded-2xl object-cover shadow-lg" />
              ) : (
                <div className="h-14 w-14 rounded-2xl bg-black/25 border border-white/20 flex items-center justify-center">
                  <GameTypeIcon slugOrName={game.slug || game.name} className="h-6 w-6 text-white" />
                </div>
              )}
            </div>
          </>
        )}

        {/* Name plate: art fades to ink so the title is always legible. */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent px-2.5 pb-3 pt-10">
          <p className="text-[13px] sm:text-sm font-black uppercase italic leading-tight text-white line-clamp-2">
            {game.shortName ?? game.name}
          </p>
          {typeof tournamentCount === "number" && (
            <p className="mt-1 flex items-center gap-1 text-[11px] font-bold text-gold">
              {count > 0 ? `${count} ${count === 1 ? "Tournament" : "Tournaments"}` : "Browse"}
              <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </p>
          )}
        </div>

        {/* Brand underline that wipes in on hover/focus. */}
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
        />
      </motion.div>
    </Link>
  );
}
