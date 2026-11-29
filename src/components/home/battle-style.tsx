/** "Enter the Battle" look shared by the admin hero slide and the built-in brand slide. */

export const BATTLE_PRIMARY_CTA =
  "relative inline-flex items-center gap-1.5 w-fit rounded-xl bg-gradient-to-r from-[#FF1744] to-[#D50032] border border-[#FF6B88]/60 px-5 h-11 text-sm font-bold text-white shadow-[0_0_24px_-4px_rgba(255,23,68,0.75)] active:scale-[0.98] transition-transform";
export const BATTLE_GHOST_CTA =
  "relative inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-black/25 backdrop-blur-sm px-4 h-11 text-sm font-semibold text-white active:scale-[0.98] transition-transform";
export const BATTLE_RED_TEXT = "bg-gradient-to-r from-[#FF5C7A] to-[#E11D48] bg-clip-text text-transparent";

/** Navy wash plus the big red diagonal slashes behind the art. Decorative only. */
export function BattleBackdrop() {
  return (
    <>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-[#0B1030]/70 via-transparent to-[#2A0614]/60" />
      <div aria-hidden className="pointer-events-none absolute -top-10 right-[8%] h-[120%] w-16 -skew-x-[24deg] bg-gradient-to-b from-[#FF1744]/70 via-[#E11D48]/35 to-transparent blur-[1px]" />
      <div aria-hidden className="pointer-events-none absolute -top-10 right-[-2%] h-[120%] w-10 -skew-x-[24deg] bg-gradient-to-b from-[#FF1744]/55 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-[#FF1744] via-[#E11D48]/40 to-transparent" />
    </>
  );
}

/** Headline helper: everything but the last word in white, the last word in red. Single words go red entirely. */
export function splitHeadline(title: string): { lead: string; accent: string } {
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return { lead: "", accent: title };
  return { lead: words.slice(0, -1).join(" "), accent: words[words.length - 1] };
}
