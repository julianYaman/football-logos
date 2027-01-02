# getFootballLogoUrl()

Returns the SVG URL when the catalog has a vector hash. Otherwise it returns the PNG URL.

This synchronous helper does not test availability. Direct SVG requests can return HTTP 403. Use FootballLogo for automatic retries, or handle the [resolved record’s fallback URL](../usage#without-a-wrapper) yourself.

```ts
import { getFootballLogoUrl } from "football-logos";

getFootballLogoUrl({ country: "germany", club: "bayern-munchen" });
getFootballLogoUrl({ country: "germany", club: "bundesliga" });
getFootballLogoUrl({ country: "tournaments", club: "uefa-champions-league" });
getFootballLogoUrl({ country: "germany" });
```

`country` is the football-logos.cc country slug. `club` is the second path segment: a club, league, or competition. Omit `club` for that country's default top-flight badge.

```ts
function getFootballLogoUrl(input: {
  country: string;
  club?: string | null;
  sourceSize?: SourceSize;
  variant?: LogoVariant;
}): string;
```

Each format has a separate content hash.

Throws `LogoResolveError` when the lookup fails. Use [`hasLogo()`](./has-logo) when you only need a boolean. For the crest record instead of a URL, use [`resolveFootballLogo()`](./resolve-football-logo).

## Source size and color

The resolver and all four FootballLogo components accept a PNG fallback `sourceSize` (64, 128, 256, 512, 700, 1500 or 3000). The component's `size` still controls the rendered width and height.

**Hotlink availability** — Keep the default 512px fallback in production. The upstream CDN returned HTTP 403 for other dimensions during testing. A catalog match only confirms the hash is listed.

For color variants, call `loadLogoVariants` on the server or at build time. It fetches one football-logos.cc detail page and returns serializable metadata. Cache the result for repeated renders. Network failures and missing metadata reject the promise.

```ts
import { getFootballLogoUrl, loadLogoVariants } from "football-logos";

const logo = { country: "DE", club: "bayern-munchen" };
const variants = await loadLogoVariants(logo);
const variant = variants["white-monochrome"];
if (variant) {
  const url = getFootballLogoUrl({ ...logo, variant });
}
```

Pass the same `variant` object to FootballLogo. Available keys can include `black-monochrome`, `white-monochrome`, `gold`, `silver`, `metallic`, `neon` and `rainbow`. An omitted or undefined variant selects the original. An unavailable PNG size falls back to 512px when an SVG is present. A mismatched logo or missing PNG-only size throws `LogoResolveError` with code `NOT_FOUND` and triggers the component's lookup fallback.
