"use client";

import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export interface ProviderGame {
  id: string;
  title: string;
  provider: string;
  category: string;
  imageUrl: string | null;
}

export interface ProviderGamesResponse {
  categories: string[];
  providers: string[];
  total: number;
  games: ProviderGame[];
}

export const PAGE_SIZE = 40;

export interface GameFilters { category?: string; provider?: string; search?: string }

export interface LaunchResponse {
  gameUrl: string;
  embeddable: boolean;
  singleUse: boolean;
  expiresIn: number | null;
  mode: string | null;
  category: string | null;
}

/** Paged: BETNEX has thousands of titles, so the list loads PAGE_SIZE at a time. */
export function useProviderGames(f: GameFilters) {
  return useInfiniteQuery<ProviderGamesResponse>({
    queryKey: ["provider-games", f.category ?? "all", f.provider ?? "all", f.search ?? ""],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => {
      const q = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(pageParam) });
      if (f.category) q.set("category", f.category);
      if (f.provider) q.set("provider", f.provider);
      if (f.search) q.set("search", f.search);
      return api.get(`/api/provider-games?${q}`);
    },
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.games.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });
}

/** Always a fresh request: the launch URL is single-use and must never be reused or cached. */
export function launchProviderGame(id: string) {
  return api.post<LaunchResponse>(`/api/provider-games/${encodeURIComponent(id)}/launch`, {});
}

/** First few playable games (plus the category list) for the lobby/home rails. */
export function useFeaturedGames(limit = 12) {
  return useQuery<ProviderGamesResponse>({
    queryKey: ["provider-games", "featured", limit],
    queryFn: () => api.get(`/api/provider-games?limit=${limit}`),
    staleTime: 5 * 60_000,
  });
}
