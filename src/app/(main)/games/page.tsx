"use client";
import Link from "next/link";
import Image from "next/image";
import { useGames } from "@/hooks/use-tournaments";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { posterForGame } from "@/components/home/game-card";
import { Gamepad2 } from "lucide-react";
import { motion } from "framer-motion";
import { FREE_FIRE_GAME_SLUG, FREE_FIRE_ROUTE } from "@/lib/free-fire-categories";
import { OriginalsEntry } from "@/components/originals/originals-entry";
import { ProviderGamesSection } from "@/components/games/provider-games-section";

const DEMOS = [
  { href: "/demo/color-prediction", title: "Color Prediction", sub: "Pick a colour or number", tone: "from-purple-700 to-green-700" },
  { href: "/demo/aviator", title: "Aviator", sub: "Cash out before it flies", tone: "from-red-800 to-zinc-900" },
  { href: "/demo/roulette", title: "Roulette", sub: "European wheel, 0-36", tone: "from-emerald-800 to-zinc-900" },
  { href: "/demo/fortune-gems", title: "Fortune Gems", sub: "3x3 gem slot", tone: "from-fuchsia-800 to-indigo-900" },
];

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

      <section className="mt-10">
        <h2 className="text-xl font-black text-white">Casino</h2>
        <p className="text-xs text-white/60 mt-1 mb-3">Try the free demos first — virtual points, no real money.</p>
        <div className="grid grid-cols-2 gap-2.5">
          {DEMOS.map((d) => (
            <Link key={d.href} href={d.href} className={`force-dark rounded-2xl border border-white/10 bg-gradient-to-br ${d.tone} p-3.5 min-h-[84px] active:scale-[0.98] transition-transform`}>
              <p className="text-[11px] font-bold tracking-wide text-white/70">FREE DEMO</p>
              <p className="mt-1 text-base font-black text-white leading-tight">{d.title}</p>
              <p className="text-[11px] text-white/70 mt-0.5">{d.sub}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-8"><OriginalsEntry /></div>

      <ProviderGamesSection />
    </div>
  );
}
