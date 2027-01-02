import { DEFAULT_CATALOG_URL } from "./catalog-url.js";
import * as core from "./resolve.js";
import type { Catalog, CountryRecord, LookupInput } from "./types.js";
import { fetchVariants } from "./variants.js";

export { LogoResolveError } from "./resolve.js";
export type { Catalog, LookupInput, ResolvedLogo, SourceSize, LogoVariant, LogoStyle } from "./types.js";
export type { LogoVariants } from "./variants.js";

/** Bind lookups to an explicit snapshot without changing any shared state. */
export function createResolver(catalog: Catalog) {
  return {
    resolveFootballLogo: (input: LookupInput) => core.resolveFootballLogo(input, catalog),
    getFootballLogoUrl: (input: LookupInput) => core.getFootballLogoUrl(input, catalog),
    hasLogo: (input: LookupInput) => core.hasLogo(input, catalog),
    listCountries: () => core.listCountries(catalog),
    listLeagues: () => core.listLeagues(catalog),
    listLogos: (country: string) => core.listLogos(catalog, country),
    async loadLogoVariants({ country, club }: Pick<LookupInput, "country" | "club">) {
      const record = core.resolveFootballLogo({ country, club }, catalog);
      return fetchVariants(record.pagePath, record.slug);
    },
  };
}

async function readFile(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Catalog request failed (HTTP ${response.status})`);
  const data = await response.json();
  if (data?.schemaVersion !== 1) throw new Error("Unsupported catalog schema");
  return data;
}

type DirectoryEntry = Pick<CountryRecord, "slug" | "iso2" | "name">;

/** Fetch the directory and one country. No requests are made on import. */
export async function loadCatalog({
  country,
  baseUrl = DEFAULT_CATALOG_URL,
}: { country: string; baseUrl?: string }): Promise<Catalog> {
  const base = baseUrl.replace(/\/$/, "");
  const meta = await readFile(`${base}/meta.json`);
  if (!Array.isArray(meta.countries) || typeof meta.assetBase !== "string" ||
      meta.defaultSize !== 512 || typeof meta.contentHash !== "string") {
    throw new Error("Invalid catalog metadata");
  }
  const key = country.trim().toLowerCase();
  const entry = meta.countries.find((item: DirectoryEntry) =>
    [item.slug, item.iso2, item.name].some(value => value?.toLowerCase() === key));
  if (!entry || !/^[a-z0-9-]+$/.test(entry.slug)) {
    throw new core.LogoResolveError("NOT_FOUND", `Unknown country "${country}".`);
  }
  const file = await readFile(`${base}/countries/${entry.slug}.json`);
  const record: CountryRecord = file.country;
  if (record?.slug !== entry.slug || !record.leagues?.[record.defaultLeague] ||
      !record.clubs || typeof record.clubs !== "object" || typeof file.generatedAt !== "string") {
    throw new Error("Invalid country catalog");
  }
  return {
    schemaVersion: 1,
    generatedAt: file.generatedAt,
    // A partial snapshot must never suppress a later full-catalog refresh.
    contentHash: `${meta.contentHash}:${record.slug}`,
    defaultSize: meta.defaultSize,
    assetBase: meta.assetBase,
    countries: { [record.slug]: record },
  };
}
