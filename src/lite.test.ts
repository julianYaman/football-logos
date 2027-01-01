import { afterEach, expect, it, vi } from "vitest";
import { getCatalog, getFootballLogoUrl } from "./index.js";
import { createResolver, loadCatalog } from "./lite.js";

afterEach(() => vi.unstubAllGlobals());

it("isolates injected catalogs and matches root lookups offline", () => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  const full = getCatalog();
  const de = createResolver({ ...full, countries: { germany: full.countries.germany! } });
  const en = createResolver({ ...full, countries: { england: full.countries.england! } });
  expect(en.hasLogo({ country: "DE" })).toBe(false);
  expect(de.hasLogo({ country: "ENG" })).toBe(false);
  expect(de.listCountries()).toHaveLength(1);
  expect(de.listLogos("DE").length).toBeGreaterThan(0);
  for (const input of [{ country: "DE" }, { country: "GER2" },
    { country: "germany", club: "bayern-munchen" }]) {
    expect(de.getFootballLogoUrl(input)).toBe(getFootballLogoUrl(input));
  }
  expect(request).not.toHaveBeenCalled();
});

it("loads only the requested country and preserves a working instance on failure", async () => {
  const { countries, ...header } = getCatalog();
  const meta = { ...header, countries: [{ slug: "germany", iso2: "DE", name: "Germany" }] };
  const request = vi.fn()
    .mockResolvedValueOnce(Response.json(meta))
    .mockResolvedValueOnce(Response.json({ ...header, country: countries.germany }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }));
  vi.stubGlobal("fetch", request);
  const options = { country: "de", baseUrl: "https://example.org/v1/" };
  const catalog = await loadCatalog(options);
  expect(request.mock.calls.flat()).toEqual([
    "https://example.org/v1/meta.json", "https://example.org/v1/countries/germany.json",
  ]);
  expect(catalog.contentHash).not.toBe(header.contentHash);
  const resolver = createResolver(catalog);
  await expect(loadCatalog(options)).rejects.toThrow("503");
  expect(resolver.hasLogo({ country: "DE" })).toBe(true);
});

it("rejects incompatible catalog versions", async () => {
  vi.stubGlobal("fetch", async () => Response.json({ schemaVersion: 2 }));
  await expect(loadCatalog({ country: "DE" })).rejects.toThrow("schema");
});

it("stops after the directory for an unknown country", async () => {
  const request = vi.fn(async () => Response.json({ ...getCatalog(), countries: [] }));
  vi.stubGlobal("fetch", request);
  await expect(loadCatalog({ country: "GB" })).rejects.toMatchObject({ code: "NOT_FOUND" });
  expect(request).toHaveBeenCalledTimes(1);
});

it("rejects a country file for a different slug", async () => {
  const { countries, ...header } = getCatalog();
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(Response.json({ ...header, countries: [countries.germany] }))
    .mockResolvedValueOnce(Response.json({ ...header, country: countries.england })));
  await expect(loadCatalog({ country: "DE" })).rejects.toThrow("Invalid country");
});
