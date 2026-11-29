"use client";

import Link from "next/link";
import { ChevronRight, Flame } from "lucide-react";
import type { MeResponse } from "@/hooks/use-auth";
import { formatCompactNumber, formatPaise } from "@/lib/format";

/**
 * Returning-player status panel. Replaces the platform stats strip for signed-in
 * players, so the first thing they see is their own record. Every number comes
 * from the same /api/auth/me payload the top bar already loads (no extra request).
 */
export function PlayerHud({ me }: { me: MeResponse }) {
  const { user, stats } = me;
  const name = user.displayName || user.username;

  const cells = [
    { label: "Matches", value: formatCompactNumber(stats.matchesPlayed), tone: "text-white" },
    { label: "Wins", value: formatCompactNumber(stats.wins), tone: "text-gold" },
    { label: "Earnings", value: formatPaise(stats.totalEarnings), tone: "text-signal" },
  ];

  return (
    <Link
      href="/profile"
      aria-label="Open your profile"
      className="arena-grid block rounded-2xl bg-surface border border-white/10 p-3 sm:p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/60"
    >
      <div className="flex items-center gap-3">
        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-2 ring-2 ring-gold">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-base font-black text-white">{name[0]?.toUpperCase()}</span>
          )}
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gold">Welcome back</p>
          <p className="truncate text-base sm:text-lg font-black leading-tight text-white">{name}</p>
        </div>

        {stats.currentStreak > 0 && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold/15 border border-gold/30 px-2.5 py-1 text-[11px] font-black text-gold">
            <Flame className="h-3.5 w-3.5" /> {stats.currentStreak} streak
          </span>
        )}
        <ChevronRight className="h-4 w-4 shrink-0 text-white/40" />
      </div>

      <dl className="mt-3 grid grid-cols-3 divide-x divide-white/10 rounded-xl bg-void border border-white/10 py-2.5">
        {cells.map((c) => (
          <div key={c.label} className="px-2 text-center">
            <dd className={`font-mono text-base sm:text-xl font-black leading-none tabular-nums ${c.tone}`}>{c.value}</dd>
            <dt className="mt-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-white/50">{c.label}</dt>
          </div>
        ))}
      </dl>
    </Link>
  );
}
