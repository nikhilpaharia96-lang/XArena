"use client";

import Link from "next/link";
import { Crown, Trophy } from "lucide-react";
import { useLeaderboard, type LeaderboardRow } from "@/hooks/use-leaderboard";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeader } from "./section-header";

/**
 * Podium styling per place. Pedestal text colours are explicit hex (not `text-white`)
 * so they stay readable in light mode, where `white` is remapped to dark ink.
 */
const PODIUM = {
  1: { crown: "#F5B400", ring: "ring-[#F5B400]", block: "bg-[#F5B400] text-[#020617]", height: "h-[72px] sm:h-20", avatar: "h-16 w-16 sm:h-20 sm:w-20" },
  2: { crown: "#D7DEE8", ring: "ring-[#D7DEE8]", block: "bg-[#D7DEE8] text-[#020617]", height: "h-12 sm:h-14", avatar: "h-12 w-12 sm:h-16 sm:w-16" },
  3: { crown: "#F97316", ring: "ring-[#F97316]", block: "bg-[#F97316] text-[#FFFFFF]", height: "h-9 sm:h-11", avatar: "h-12 w-12 sm:h-16 sm:w-16" },
} as const;

function Avatar({ row, className }: { row: LeaderboardRow; className: string }) {
  return (
    <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-2 ${className}`}>
      {row.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={row.avatarUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="text-sm font-black text-white">{row.username[0]?.toUpperCase()}</span>
      )}
    </span>
  );
}

const wins = (r: LeaderboardRow) => (r.wins ?? 0).toLocaleString("en-IN");

function PodiumColumn({ row, place }: { row: LeaderboardRow; place: 1 | 2 | 3 }) {
  const t = PODIUM[place];
  return (
    <Link
      href="/leaderboard"
      aria-label={`Rank ${place}: ${row.username}, ${wins(row)} wins`}
      className="flex min-w-0 flex-1 flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/60 rounded-t-xl"
    >
      <Crown className={place === 1 ? "h-6 w-6" : "h-4 w-4"} style={{ color: t.crown, fill: t.crown }} />
      <Avatar row={row} className={`mt-1 ring-[3px] ${t.ring} ${t.avatar}`} />
      <p className="mt-2 w-full truncate px-1 text-center text-xs sm:text-sm font-extrabold text-white">{row.username}</p>
      <p className="mb-2 mt-0.5 flex items-center gap-1 text-[11px] sm:text-xs font-bold text-gold">
        <Trophy className="h-3 w-3" /> {wins(row)}
      </p>
      <div className={`flex w-full items-center justify-center rounded-t-xl font-mono text-2xl sm:text-3xl font-black italic ${t.block} ${t.height}`}>
        {place}
      </div>
    </Link>
  );
}

/** Ranked by real wins (PlayerStats.wins via /api/leaderboard?type=players),
 * all-time. Not a fabricated "points" system. */
export function LeaderboardPreview() {
  const { data: rows, isLoading } = useLeaderboard("players", "all");
  const top = rows?.slice(0, 5) ?? [];
  const podium = top.slice(0, 3);
  const rest = top.slice(3);
  // Classic podium order: 2nd, 1st, 3rd, so the winner stands tallest in the middle.
  const ordered = ([podium[1] && { row: podium[1], place: 2 }, podium[0] && { row: podium[0], place: 1 }, podium[2] && { row: podium[2], place: 3 }] as const).filter(
    Boolean
  ) as { row: LeaderboardRow; place: 1 | 2 | 3 }[];

  return (
    <section>
      <SectionHeader title="Top Players" subtitle="Ranked by all-time wins" href="/leaderboard" icon={Crown} />

      {isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : top.length > 0 ? (
        <div className={`grid gap-3 ${rest.length > 0 ? "md:grid-cols-[1.5fr_1fr]" : ""}`}>
          <div className="arena-grid flex items-end gap-2 sm:gap-4 overflow-hidden rounded-2xl bg-surface border border-white/10 px-3 sm:px-6 pt-5">
            {ordered.map(({ row, place }) => (
              <PodiumColumn key={row.id} row={row} place={place} />
            ))}
          </div>

          {rest.length > 0 && (
            <ol className="flex flex-col gap-2 md:justify-end">
              {rest.map((r, i) => (
                <li key={r.id}>
                  <Link
                    href="/leaderboard"
                    className="flex items-center gap-3 rounded-xl bg-surface border border-white/10 px-3 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/60"
                  >
                    <span className="w-6 text-center font-mono text-sm font-black text-white/50">{r.rank ?? i + 4}</span>
                    <Avatar row={r} className="h-9 w-9 ring-2 ring-white/15" />
                    <span className="min-w-0 flex-1 truncate text-sm font-bold text-white">{r.username}</span>
                    <span className="flex items-center gap-1 text-xs font-bold text-gold">
                      <Trophy className="h-3 w-3" /> {wins(r)}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
      ) : (
        <EmptyState icon={Trophy} title="No ranked players yet" description="The leaderboard fills up as matches are played." className="py-8" />
      )}
    </section>
  );
}
