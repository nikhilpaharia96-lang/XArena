"use client";

import { useEffect } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { Gamepad2, Trophy, Users, Wallet2, type LucideIcon } from "lucide-react";
import { useGames, useTournaments } from "@/hooks/use-tournaments";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCompactNumber, formatPaise } from "@/lib/format";

/** Counts up from 0 to `value` once, unless the person prefers reduced motion. */
function Counter({ value, format }: { value: number; format: (n: number) => string }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  const text = useTransform(mv, (v) => format(Math.round(v)));

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration: 1.1, ease: "easeOut" });
    return () => controls.stop();
  }, [value, reduce, mv]);

  return <motion.span>{text}</motion.span>;
}

interface Stat {
  icon: LucideIcon;
  value: number;
  format: (n: number) => string;
  label: string;
  tone: string;
}

/**
 * Platform pulse ribbon for visitors who aren't signed in. Every number is derived from
 * the same tournaments/games data the rest of the homepage already fetches — nothing is
 * hardcoded. "Players" is approximated as total slots filled across the tournaments
 * returned, since there's no public "total users" endpoint yet. If there are no
 * tournaments at all the ribbon hides rather than boasting a row of zeros.
 */
export function StatsStrip() {
  const { data: tournaments, isLoading: tLoading } = useTournaments();
  const { data: games, isLoading: gLoading } = useGames();
  const loading = tLoading || gLoading;

  if (loading) return <Skeleton className="h-[88px] sm:h-[104px] rounded-2xl" />;

  const tournamentCount = tournaments?.length ?? 0;
  if (tournamentCount === 0) return null;

  const playersJoined = tournaments?.reduce((sum, t) => sum + t.slotsFilled, 0) ?? 0;
  const totalPrizePool = tournaments?.reduce((sum, t) => sum + t.prizePool, 0) ?? 0;
  const gameCount = games?.length ?? 0;

  const stats: Stat[] = [
    { icon: Trophy, value: tournamentCount, format: formatCompactNumber, label: "Tournaments", tone: "bg-violet text-[#FFFFFF]" },
    { icon: Users, value: playersJoined, format: formatCompactNumber, label: "Players Joined", tone: "bg-signal text-[#020617]" },
    { icon: Wallet2, value: totalPrizePool, format: formatPaise, label: "Prize Pool", tone: "bg-gold text-[#020617]" },
    { icon: Gamepad2, value: gameCount, format: (n) => String(n), label: "Games", tone: "bg-[#7C3AED] text-[#FFFFFF]" },
  ];

  return (
    <div className="arena-grid grid grid-cols-4 divide-x divide-white/10 rounded-2xl bg-surface border border-white/10 py-3 sm:py-4">
      {stats.map((s) => (
        <div key={s.label} className="flex min-w-0 flex-col items-center px-1 text-center">
          <span className={`mb-1.5 flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg ${s.tone}`}>
            <s.icon className="h-3.5 w-3.5 sm:h-4.5 sm:w-4.5" strokeWidth={2.4} />
          </span>
          <p className="max-w-full truncate font-mono text-[13px] sm:text-xl font-black leading-none tabular-nums text-white">
            <Counter value={s.value} format={s.format} />
          </p>
          <p className="mt-1 text-[9px] sm:text-[11px] font-semibold uppercase tracking-wider text-white/50 leading-tight">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
