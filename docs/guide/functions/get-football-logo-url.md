# getFootballLogoUrl()

Returns the public PNG URL (512×512 by default) for a country and optional club.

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
  variant?: LogoVariant;
}): string;
```

The filename is content-hashed, so a stored `src` stays valid when the catalog moves on.

Throws `LogoResolveError` when the lookup fails. Use [`hasLogo()`](./has-logo) when you only need a boolean. For the crest record instead of a URL, use [`resolveFootballLogo()`](./resolve-football-logo).

## Color variants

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

Pass the same `variant` object to FootballLogo. Available keys can include `black-monochrome`, `white-monochrome`, `gold`, `silver`, `metallic`, `neon` and `rainbow`. An omitted or undefined variant selects the original. A mismatched logo throws `LogoResolveError` with code `NOT_FOUND` and triggers the component's lookup fallback.
