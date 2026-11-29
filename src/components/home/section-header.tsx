import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

/** Shared "Title ... View All →" row used across every home section.
 * A skewed brand blade anchors each section so the page reads as one system,
 * and the optional subtitle gives every block a one-line purpose. */
export function SectionHeader({
  title,
  href,
  icon: Icon,
  badge,
  subtitle,
}: {
  title: string;
  href?: string;
  icon?: LucideIcon;
  badge?: React.ReactNode;
  subtitle?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-3 mb-4">
      <div className="min-w-0 flex items-stretch gap-3">
        <span aria-hidden className="section-blade w-1.5 rounded-sm shrink-0" />
        <div className="min-w-0">
          <h2 className="flex items-center gap-1.5 text-[17px] sm:text-2xl font-black italic uppercase tracking-tight text-white leading-none">
            {badge}
            {Icon && <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5 not-italic text-gold shrink-0" />}
            <span className="min-w-0 break-words">{title}</span>
          </h2>
          {subtitle && <p className="text-xs sm:text-[13px] text-white/50 mt-1.5 leading-tight">{subtitle}</p>}
        </div>
      </div>
      {href && (
        <Link
          href={href}
          aria-label={`View all ${title}`}
          className="group shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-white/5 border border-white/10 w-8 sm:w-auto sm:pl-3.5 sm:pr-1.5 h-8 text-xs font-bold text-white hover:border-gold/60 transition-colors"
        >
          <span className="hidden sm:inline">View All</span>
          <span className="flex h-6 w-6 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-gold text-[#020617] transition-transform group-hover:translate-x-0.5">
            <ArrowRight className="h-3 w-3" />
          </span>
        </Link>
      )}
    </div>
  );
}
