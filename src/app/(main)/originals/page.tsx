"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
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
import { ProviderGamesSection } from "@/components/games/provider-games-section";
import { FairnessPanel } from "@/components/originals/fairness-panel";
import { HistoryList } from "@/components/originals/history-list";

const TITLES: Record<GameKey, string> = { DICE: "Dice", COINFLIP: "Coin Flip", MINES: "Mines", CRASH: "Crash", SLOT: "Garuda Ascent", COINS: "Lakshmi Coins", COLOR: "Color Prediction", AVIATOR: "Aviator", ROULETTE: "Roulette", GEMS: "Fortune Gems" };

const DEMOS = [
  { href: "/demo/color-prediction", title: "Color Prediction", sub: "Pick a colour or number", tone: "from-purple-700 to-green-700" },
  { href: "/demo/aviator", title: "Aviator", sub: "Cash out before it flies", tone: "from-red-800 to-zinc-900" },
  { href: "/demo/roulette", title: "Roulette", sub: "European wheel, 0-36", tone: "from-emerald-800 to-zinc-900" },
  { href: "/demo/fortune-gems", title: "Fortune Gems", sub: "3x3 gem slot", tone: "from-fuchsia-800 to-indigo-900" },
];

function OriginalsContent() {
  const { data, isLoading } = useOriginals();
  const { data: wallet } = useWallet();
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromUrl = searchParams.get("game");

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
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-white">Casino</h1>
            <p className="text-sm text-white/60">Instant, provably fair games</p>
          </div>
          {BalanceChip}
        </div>
        {games.length > 0 && (
          <section>
            <h2 className="text-lg font-black text-white mb-0.5">XArena Originals</h2>
            <p className="text-xs text-white/60 mb-3 flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-signal" /> Provably fair · played from your wallet</p>
            <OriginalsEntry bare />
          </section>
        )}
        <section>
          <h2 className="text-lg font-black text-white mb-0.5">Free demos</h2>
          <p className="text-xs text-white/60 mb-3">Virtual points — no real money.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            {DEMOS.map((d) => (
              <Link key={d.href} href={d.href} className={`force-dark rounded-2xl border border-white/10 bg-gradient-to-br ${d.tone} p-3.5 min-h-[84px] active:scale-[0.98] transition-transform`}>
                <p className="text-[11px] font-bold tracking-wide text-white/70">FREE DEMO</p>
                <p className="mt-1 text-base font-black text-white leading-tight">{d.title}</p>
                <p className="text-[11px] text-white/70 mt-0.5">{d.sub}</p>
              </Link>
            ))}
          </div>
        </section>
        <ProviderGamesSection />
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
