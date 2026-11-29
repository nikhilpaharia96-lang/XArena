import { db } from "@/server/db/client";
import { fail, ok } from "@/server/lib/api-response";
import { refreshCatalogueIfStale } from "@/server/providers/astech/astech.refresh";
import { PROVIDER_ID, WALLET_CURRENCY } from "@/server/providers/astech/astech.config";
import { PROVIDER_ID as BETNEX_ID, isBetnexConfigured } from "@/server/providers/betnex/betnex.config";
import { refreshBetnexCatalogueIfStale } from "@/server/providers/betnex/betnex.refresh";

export const dynamic = "force-dynamic";

interface Row {
  id: string;
  title: string;
  providerName: string;
  category: string;
  imageUrl: string | null;
  currencies: string;
}

/**
 * Locally cached provider catalogue — enabled, still offered by the provider,
 * and playable in INR. Provider game ids and URLs are not exposed; the client
 * launches by XArena's own id.
 */
export async function GET(req: Request) {
  try {
    refreshCatalogueIfStale();
    refreshBetnexCatalogueIfStale();
    // Games of every provider that is set up. BETNEX rows exist only once synced AND enabled by an admin.
    const providers = isBetnexConfigured() ? [PROVIDER_ID, BETNEX_ID] : [PROVIDER_ID];
    const url = new URL(req.url);
    const category = url.searchParams.get("category");
    const search = url.searchParams.get("search")?.trim().slice(0, 60);
    const provider = url.searchParams.get("provider")?.trim().slice(0, 60);
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 40, 1), 100);
    const offset = Math.max(Number(url.searchParams.get("offset")) || 0, 0);

    const rows = db
      .prepare(
        `SELECT id, title, providerName, category, imageUrl, currencies FROM ProviderGame
         WHERE provider IN (${providers.map(() => "?").join(",")}) AND isEnabled = 1 AND isAvailable = 1
         ORDER BY providerName ASC, title ASC`
      )
      .all(...providers) as Row[];

    let games = rows.filter((r) => {
      try {
        return (JSON.parse(r.currencies) as string[]).includes(WALLET_CURRENCY);
      } catch {
        return false;
      }
    });
    // Filter chips are built from everything that is playable, not from the current filter.
    const playable = games;
    if (category) games = games.filter((g) => g.category === category);
    if (provider) games = games.filter((g) => g.providerName === provider);
    if (search) games = games.filter((g) => `${g.title} ${g.providerName}`.toLowerCase().includes(search.toLowerCase()));

    const categories = Array.from(new Set(playable.map((r) => r.category))).sort();
    const providerNames = Array.from(new Set(playable.filter((g) => !category || g.category === category).map((r) => r.providerName))).sort();
    return ok({
      categories,
      providers: providerNames,
      total: games.length,
      games: games.slice(offset, offset + limit).map((g) => ({
        id: g.id,
        title: g.title,
        provider: g.providerName,
        category: g.category,
        imageUrl: g.imageUrl,
      })),
    });
  } catch (error) {
    return fail(error);
  }
}
