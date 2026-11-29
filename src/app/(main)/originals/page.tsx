"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clapperboard, Dices, Gem, Gift, ShieldCheck, Sparkles, Trophy, type LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { formatPaiseExact } from "@/lib/format";
import { useWallet } from "@/hooks/use-wallet";
import { useOriginals, type GameKey } from "@/hooks/use-originals";
import { DiceGame } from "@/components/originals/dice-game";
import { CoinGame } from "@/components/originals/coin-game";
import { MinesGame } from "@/components/originals/mines-game";
import { SlotGame } from "@/components/originals/slot/slot-game";
import { CoinsGame } from "@/components/originals/coins/coins-game";
import { ColorGame } from "@/components/originals/table/color-game";
import { RouletteGame } from "@/components/originals/table/roulette-game";
import { GemsGame } from "@/components/originals/table/gems-game";
import { AviatorGame } from "@/components/originals/table/aviator-game";
import { CrashGame } from "@/components/originals/crash-game";
import { COVERS, ORDER, OriginalsEntry } from "@/components/originals/originals-entry";
import { ProviderGamesSection, categoryLabel } from "@/components/games/provider-games-section";
import { PortraitCard, useGameLauncher } from "@/components/games/provider-launcher";
import { useFeaturedGames } from "@/hooks/use-provider-games";
import { FairnessPanel } from "@/components/originals/fairness-panel";
import { HistoryList } from "@/components/originals/history-list";

const TITLES: Record<GameKey, string> = { DICE: "Dice", COINFLIP: "Coin Flip", MINES: "Mines", CRASH: "Crash", SLOT: "Garuda Ascent", COINS: "Lakshmi Coins", COLOR: "Color Prediction", AVIATOR: "Aviator", ROULETTE: "Roulette", GEMS: "Fortune Gems" };

const DEMOS = [
  { href: "/demo/color-prediction", title: "Color Prediction", sub: "Pick a colour or number", tone: "from-purple-700 to-green-700" },
  { href: "/demo/aviator", title: "Aviator", sub: "Cash out before it flies", tone: "from-red-800 to-zinc-900" },
  { href: "/demo/roulette", title: "Roulette", sub: "European wheel, 0-36", tone: "from-emerald-800 to-zinc-900" },
  { href: "/demo/fortune-gems", title: "Fortune Gems", sub: "3x3 gem slot", tone: "from-fuchsia-800 to-indigo-900" },
];

const CAT_ICONS: Record<string, LucideIcon> = { slots: Gem, live_casino: Clapperboard, other: Sparkles };

/** Small square tile used in the category row. */
const tileCls = "force-dark shrink-0 w-[88px] h-[96px] rounded-2xl border border-white/10 bg-surface flex flex-col items-center justify-center gap-2 text-[11px] font-extrabold tracking-wide text-white uppercase active:scale-95 transition-transform";

function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Rail({ id, title, sub, children }: { id?: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-white">{title}</h2>
          {sub && <p className="text-xs text-white/60 mt-0.5">{sub}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function OriginalsContent() {
  const { data, isLoading } = useOriginals();
  const { data: wallet } = useWallet();
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromUrl = searchParams.get("game");
  const [cat, setCat] = useState<string | undefined>();
  const featured = useFeaturedGames();
  const launcher = useGameLauncher();

  if (isLoading) return <Skeleton className="h-72 rounded-2xl" />;
  const games = data?.games ?? [];
  const balance = wallet ? wallet.depositBalance + wallet.winningBalance + wallet.bonusBalance : 0; // spendable only (locked excluded)
  const BalanceChip = (
    <Link href="/wallet" className="shrink-0 rounded-full border border-white/10 bg-surface px-3.5 h-10 inline-flex items-center gap-1.5 text-sm font-bold text-white active:bg-white/10">
      <span className="text-[11px] font-semibold text-white/50">Balance</span> {formatPaiseExact(balance)}
    </Link>
  );

  const current = fromUrl && fromUrl in TITLES ? games.find((g) => g.gameKey === fromUrl) : undefined;

  // No game picked: the casino lobby.
  if (!current) {
    return (
      <div className="max-w-5xl mx-auto space-y-7">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-white">Casino</h1>
            <p className="text-sm text-white/60">Originals, slots &amp; live casino</p>
          </div>
          {BalanceChip}
        </div>

        {/* Two big entry tiles */}
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => jump(games.length > 0 ? "originals" : "all-games")} className="force-dark relative h-32 sm:h-40 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#312E81] via-[#6D28D9] to-[#A855F7] p-4 text-left active:scale-[0.98] transition-transform">
            <span className="text-lg font-black tracking-wide text-white">CASINO</span>
            <p className="text-[11px] text-white/75 mt-0.5">Play now</p>
            <Dices className="absolute -right-3 -bottom-3 h-24 w-24 text-white/25 -rotate-12" />
          </button>
          <Link href="/tournaments" className="force-dark relative h-32 sm:h-40 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#7C2D12] via-[#EA580C] to-[#F59E0B] p-4 active:scale-[0.98] transition-transform">
            <span className="text-lg font-black tracking-wide text-white">ESPORTS</span>
            <p className="text-[11px] text-white/80 mt-0.5">Tournaments</p>
            <Trophy className="absolute -right-3 -bottom-3 h-24 w-24 text-white/25 rotate-12" />
          </Link>
        </div>

        {/* Category tiles */}
        <div className="-mx-4 px-4 flex gap-2.5 overflow-x-auto no-scrollbar">
          {games.length > 0 && <button type="button" onClick={() => jump("originals")} className={tileCls}><ShieldCheck className="h-6 w-6 text-signal" />Originals</button>}
          {(featured.data?.categories ?? []).map((c) => {
            const Icon = CAT_ICONS[c] ?? Dices;
            return (
              <button key={c} type="button" onClick={() => { setCat(c); jump("all-games"); }} className={tileCls}>
                <Icon className="h-6 w-6 text-gold" />{categoryLabel(c)}
              </button>
            );
          })}
          <button type="button" onClick={() => jump("demos")} className={tileCls}><Gift className="h-6 w-6 text-cobalt" />Free demos</button>
        </div>

        {games.length > 0 && (
          <Rail id="originals" title="XArena Originals" sub="Provably fair · played from your wallet">
            <OriginalsEntry bare rail />
          </Rail>
        )}

        {(featured.data?.games.length ?? 0) > 0 && (
          <Rail title="Featured Games" sub="From our partners">
            <div className="-mx-4 px-4 flex gap-3 overflow-x-auto no-scrollbar snap-x scroll-px-4 pb-1">
              {featured.data!.games.map((g) => (
                <div key={g.id} className="snap-start shrink-0 w-40 sm:w-44">
                  <PortraitCard g={g} launching={launcher.launching === g.id} disabled={launcher.launching !== null} onPlay={() => launcher.play(g)} />
                </div>
              ))}
            </div>
          </Rail>
        )}
        {launcher.overlay}

        <Rail id="demos" title="Free demos" sub="Virtual points — no real money.">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            {DEMOS.map((d) => (
              <Link key={d.href} href={d.href} className={`force-dark rounded-2xl border border-white/10 bg-gradient-to-br ${d.tone} p-3.5 min-h-[84px] active:scale-[0.98] transition-transform`}>
                <p className="text-[11px] font-bold tracking-wide text-white/70">FREE DEMO</p>
                <p className="mt-1 text-base font-black text-white leading-tight">{d.title}</p>
                <p className="text-[11px] text-white/70 mt-0.5">{d.sub}</p>
              </Link>
            ))}
          </div>
        </Rail>

        <ProviderGamesSection category={cat} onCategoryChange={setCat} />
        <p className="text-[11px] text-white/50 text-center">Play responsibly. 18+ only.</p>
        <HistoryList />
      </div>
    );
  }

  const keys = ORDER.filter((k) => games.some((g) => g.gameKey === k));
  const go = (k: GameKey) => router.replace(`/originals?game=${k}`, { scroll: false });

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Link href="/originals" className="inline-flex h-11 items-center gap-1.5 -ml-1 pr-2 text-sm font-bold text-white/80 active:text-white">
          <ArrowLeft className="h-5 w-5" /> Casino
        </Link>
        {BalanceChip}
      </div>

      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4" role="tablist" aria-label="Games">
        {keys.map((k) => {
          const c = COVERS[k];
          const on = current.gameKey === k;
          return (
            <button
              key={k}
              role="tab"
              aria-selected={on}
              ref={on ? (el) => el?.scrollIntoView({ inline: "center", block: "nearest" }) : undefined}
              type="button"
              onClick={() => go(k)}
              className={cn(
                "shrink-0 h-11 px-3.5 rounded-full text-sm font-bold border inline-flex items-center gap-2 whitespace-nowrap transition-colors active:scale-95",
                on ? "gradient-brand text-white border-transparent shadow-[0_8px_20px_-10px_rgba(37,99,235,0.9)]" : "bg-surface text-white/70 border-white/10"
              )}
            >
              <c.icon className="h-4 w-4" /> {TITLES[k]}
            </button>
          );
        })}
      </div>

      <h1 className="text-xl font-black text-white">{TITLES[current.gameKey]}</h1>

      {/* key forces a clean state when switching games */}
      <div className="force-dark rounded-3xl space-y-4">
      {current.gameKey === "DICE" && <DiceGame key="d" cfg={current} balance={balance} />}
      {current.gameKey === "COINFLIP" && <CoinGame key="c" cfg={current} balance={balance} />}
      {current.gameKey === "MINES" && <MinesGame key="m" cfg={current} balance={balance} />}
      {current.gameKey === "SLOT" && <SlotGame key="s" cfg={current} balance={balance} />}
      {current.gameKey === "COINS" && <CoinsGame key="l" cfg={current} balance={balance} />}
      {current.gameKey === "CRASH" && <CrashGame key="x" cfg={current} balance={balance} />}
      {current.gameKey === "COLOR" && <ColorGame key="co" cfg={current} balance={balance} />}
      {current.gameKey === "ROULETTE" && <RouletteGame key="ro" cfg={current} balance={balance} />}
      {current.gameKey === "GEMS" && <GemsGame key="ge" cfg={current} balance={balance} />}
      {current.gameKey === "AVIATOR" && <AviatorGame key="av" cfg={current} balance={balance} />}
      </div>
      <p className="text-[11px] text-white/50 text-center">
        House edge {(current.houseEdgeBps / 100).toFixed(1)}% · Max payout {formatPaiseExact(current.maxPayout)} · Play responsibly. 18+ only.
      </p>
      <HistoryList />
      <FairnessPanel />
    </div>
  );
}

export default function OriginalsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-72 rounded-2xl" />}>
      <OriginalsContent />
    </Suspense>
  );
}
