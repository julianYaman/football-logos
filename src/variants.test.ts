import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getFootballLogoUrl, hasLogo, loadLogoVariants, resolveFootballLogo,
} from "./index.js";

const input = { country: "DE", club: "bayern-munchen" };

afterEach(() => vi.unstubAllGlobals());

describe("PNG sources", () => {
  it("selects SVG and keeps the requested PNG size for fallback", () => {
    const record = resolveFootballLogo({ ...input, sourceSize: 128 });
    expect(record.url).toBe(`https://assets.football-logos.cc/logos/germany/bayern-munchen.${record.hash}.svg`);
    expect(record.fallbackUrl).toContain("/128x128/bayern-munchen.");
    expect(resolveFootballLogo({ country: "DE", sourceSize: 256 }).fallbackUrl).toContain("/256x256/bundesliga.");
    expect(getFootballLogoUrl(input)).toBe(record.url);
    expect(resolveFootballLogo(input).fallbackUrl).toContain("/512x512/");
  });

  it("keeps variant hashes scoped to the requested logo and dimension", async () => {
    const data = {
      o: { id: input.club },
      c: [{ id: input.club + "--white-monochrome", png: [{ dimension: 512 }], svg: {}, h: "abcd123400000000feedbeef" }],
      s: [{ id: input.club + "--gold", png: [{ dimension: 512 }, { dimension: 128 }], h: "1111111122222222" }],
    };
    const props = JSON.stringify({ categoryId: [0, "germany"], dataJson: [0, JSON.stringify(data)] });
    const fetch = vi.fn(async () => new Response(`<astro-island props="${props.replaceAll('"', "&quot;")}">`));
    vi.stubGlobal("fetch", fetch);
    const variants = await loadLogoVariants(input);
    expect(fetch).toHaveBeenCalledWith("https://football-logos.cc/germany/bayern-munchen/");
    const white = resolveFootballLogo({ ...input, variant: variants["white-monochrome"] });
    expect(white.url).toContain("--white-monochrome.feedbeef.svg");
    expect(white.fallbackUrl).toContain("--white-monochrome.abcd1234.png");
    const variant = variants.gold;
    expect(getFootballLogoUrl({ ...input, variant, sourceSize: 128 })).toContain("/128x128/bayern-munchen--gold.22222222.png");
    expect(getFootballLogoUrl({ ...input, variant })).toContain("--gold.11111111.png");
    expect(hasLogo({ ...input, variant, sourceSize: 64 })).toBe(false);
    expect(hasLogo({ country: "DE", variant })).toBe(false);
  });

  it("rejects a failed detail page request", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 404 }));
    await expect(loadLogoVariants(input)).rejects.toThrow("404");
  });
});
