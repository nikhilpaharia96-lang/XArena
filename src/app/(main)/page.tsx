"use client";

import { HeroCarousel } from "@/components/home/hero-carousel";
import { QuickActions } from "@/components/home/quick-actions";
import { PlayerHud } from "@/components/home/player-hud";
import { StatsStrip } from "@/components/home/stats-strip";
import { PopularGames } from "@/components/home/popular-games";
import { CasinoLobby } from "@/components/home/casino-lobby";
import { FeaturedTournament } from "@/components/home/featured-tournament";
import { UpcomingTournaments } from "@/components/home/upcoming-tournaments";
import { HowItWorks } from "@/components/home/how-it-works";
import { TrendingTournaments } from "@/components/home/trending-tournaments";
import { ReferEarnBanner } from "@/components/home/refer-earn-banner";
import { LeaderboardPreview } from "@/components/home/leaderboard-preview";
import { NewsSection } from "@/components/home/news-section";
import { CommunityBanner } from "@/components/home/community-banner";
import { Testimonials } from "@/components/home/testimonials";
import { FaqSection } from "@/components/home/faq-section";
import { AppDownloadBanner } from "@/components/home/app-download-banner";
import { SupportCta } from "@/components/home/support-cta";
import { useCurrentUser } from "@/hooks/use-auth";

export default function HomePage() {
  const { data: me } = useCurrentUser();
  const member = !!me;
  return (
    <div className="space-y-10 sm:space-y-14">
      {/* Spawn point: the hero sets the mood, the four quick actions are the nearest
          exits, and the strip underneath tells you where you stand (your own record
          if you're signed in, the arena's pulse if you're not). */}
      <div className="space-y-3 sm:space-y-4">
        <HeroCarousel />
        <QuickActions />
        {me ? <PlayerHud me={me} /> : <StatsStrip />}
      </div>

      <PopularGames />
      <CasinoLobby />
      <FeaturedTournament />
      <UpcomingTournaments />
      {/* Newcomers get the explainer; returning players get straight to the action. */}
      {!member && <HowItWorks />}
      <TrendingTournaments />
      <ReferEarnBanner />
      <LeaderboardPreview />
      <NewsSection />
      <CommunityBanner />
      {!member && <Testimonials />}
      <FaqSection />
      <AppDownloadBanner />
      <SupportCta />
    </div>
  );
}
