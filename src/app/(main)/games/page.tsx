"use client";
import Link from "next/link";
import Image from "next/image";
import { useGames } from "@/hooks/use-tournaments";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { posterForGame } from "@/components/home/game-card";
import { ChevronRight, Dices, Gamepad2 } from "lucide-react";
import { motion } from "framer-motion";
import { FREE_FIRE_GAME_SLUG, FREE_FIRE_ROUTE } from "@/lib/free-fire-categories";

export default function GamesPage() {
  const { data: games, isLoading } = useGames();

  return (
    <div>
      <h1 className="text-xl font-black text-white mb-4">All Games</h1>
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
      ) : games && games.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {games.map((g, i) => (
            <motion.div key={g.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Link
                href={g.slug === FREE_FIRE_GAME_SLUG ? FREE_FIRE_ROUTE : `/tournaments?game=${g.slug}`}
                aria-label={`${g.name} tournaments`}
                className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/60 active:scale-[0.98] transition-transform"
              >
                <div className="force-dark relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/10">
                  {posterForGame(g.slug, g.bannerUrl) ? (
                    <Image
                      src={posterForGame(g.slug, g.bannerUrl) as string}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="absolute inset-0 gradient-brand flex items-center justify-center">
                      <Gamepad2 className="h-12 w-12 text-white" />
                    </div>
                  )}
                </div>
                <div className="px-1 pt-2">
                  <p className="font-bold text-white text-sm leading-tight truncate">{g.name}</p>
                  <p className="text-[11px] text-white/50 mt-0.5">{g.supportedModes.length} modes</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState icon={Gamepad2} title="No games available yet" />
      )}

      <Link
        href="/originals"
        className="force-dark mt-8 flex items-center gap-4 rounded-3xl border border-violet/40 bg-gradient-to-br from-[#312E81] via-[#4C1D95] to-[#9A3412] p-5 active:scale-[0.99] transition-transform"
      >
        <span className="h-14 w-14 shrink-0 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center"><Dices className="h-7 w-7 text-white" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold tracking-wide text-white/70">NEW · CASINO</span>
          <span className="block text-xl font-black text-white leading-tight">Slots, Live Casino &amp; Originals</span>
          <span className="block text-xs text-white/75 mt-0.5">Thousands of games, played from your wallet</span>
        </span>
        <ChevronRight className="h-5 w-5 text-white/70 shrink-0" />
      </Link>
    </div>
  );
}
