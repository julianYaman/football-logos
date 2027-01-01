import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getFootballLogoUrl, hasLogo, loadLogoVariants,
} from "./index.js";

const input = { country: "DE", club: "bayern-munchen" };

afterEach(() => vi.unstubAllGlobals());

describe("color variants", () => {
  it("selects the 512px hash and scopes variants to the requested logo", async () => {
    const data = {
      o: { id: input.club },
      c: [{ id: input.club + "--white-monochrome", png: [{ dimension: 512 }], h: "abcd1234" }],
      s: [{ id: input.club + "--gold", png: [{ dimension: 128 }, { dimension: 512 }], h: "1111111122222222" }],
    };
    const props = JSON.stringify({ categoryId: [0, "germany"], dataJson: [0, JSON.stringify(data)] });
    const fetch = vi.fn(async () => new Response(`<astro-island props="${props.replaceAll('"', "&quot;")}">`));
    vi.stubGlobal("fetch", fetch);
    const variants = await loadLogoVariants(input);
    expect(fetch).toHaveBeenCalledWith("https://football-logos.cc/germany/bayern-munchen/");
    expect(getFootballLogoUrl({ ...input, variant: variants["white-monochrome"] })).toContain("--white-monochrome.abcd1234.png");
    const variant = variants.gold;
    expect(getFootballLogoUrl({ ...input, variant })).toContain("/512x512/bayern-munchen--gold.22222222.png");
    expect(getFootballLogoUrl(input)).not.toContain("--gold");
    expect(hasLogo({ country: "DE", variant })).toBe(false);
  });

  it("rejects a failed detail page request", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 404 }));
    await expect(loadLogoVariants(input)).rejects.toThrow("404");
  });
});
