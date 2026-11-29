"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Gift, Swords, Trophy, Wallet, type LucideIcon } from "lucide-react";

/**
 * The four things a player does most, one tap from the top of the page.
 * Solid brand-coloured tiles on a flat card, no gradients-on-glass, so it matches
 * the rest of the solid system. Tile text colours are explicit (not `text-white`)
 * so they stay readable in light mode, where `white` is remapped to dark ink.
 */
const ACTIONS: { href: string; label: string; icon: LucideIcon; tile: string }[] = [
  { href: "/tournaments", label: "Join Match", icon: Swords, tile: "bg-violet text-[#FFFFFF]" },
  { href: "/wallet/deposit", label: "Add Money", icon: Wallet, tile: "bg-gold text-[#020617]" },
  { href: "/leaderboard", label: "Rankings", icon: Trophy, tile: "bg-signal text-[#020617]" },
  { href: "/referral", label: "Refer & Earn", icon: Gift, tile: "bg-[#7C3AED] text-[#FFFFFF]" },
];

export function QuickActions() {
  return (
    <nav aria-label="Quick actions" className="grid grid-cols-4 gap-2 sm:gap-3">
      {ACTIONS.map((a, i) => (
        <motion.div
          key={a.href}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 * i }}
        >
          <Link
            href={a.href}
            className="poster-card flex flex-col items-center gap-2 rounded-2xl bg-surface border border-white/10 px-1 py-3 sm:py-4 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/60"
          >
            <span className={`flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-xl ${a.tile}`}>
              <a.icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.4} />
            </span>
            <span className="text-[11px] sm:text-[13px] font-extrabold leading-tight text-white">{a.label}</span>
          </Link>
        </motion.div>
      ))}
    </nav>
  );
}
