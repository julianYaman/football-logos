# Other functions

Import these from `football-logos` when you need a URL, a lookup result, or a catalog listing instead of `FootballLogo`.

- [`getFootballLogoUrl`](./get-football-logo-url) — public 512×512 PNG URL
- [`resolveFootballLogo`](./resolve-football-logo) — resolved crest record
- [`hasLogo`](./has-logo) — boolean lookup
- [`listCountries`](./list-countries) — catalogued countries
- [`listLeagues`](./list-leagues) — leagues and competitions
- [`listLogos`](./list-logos) — clubs and leagues in one country
- [`loadCatalog`](./load-catalog) — refresh hashes from the hosted catalog
- [`startCatalogRefresh`](./start-catalog-refresh) — reload that catalog on an interval in a long-lived Node process
- [`getCatalog`](./get-catalog) — current in-memory catalog
- [`setCatalog`](./set-catalog) — replace the in-memory catalog
- [`setCatalogBaseUrl`](./set-catalog-base-url) — hosted catalog base URL for `loadCatalog`

Lookups that cannot resolve throw `LogoResolveError` (`INVALID`, `NOT_FOUND`, or `AMBIGUOUS`).

## Lightweight resolver

The same npm install provides `football-logos/lite`. Importing it makes no network requests and includes no fallback catalog. The package root and framework wrappers still bring in the bundled snapshot. Use a regular image element with the resolved URL to keep a client bundle lightweight.

```ts
import { createResolver, loadCatalog } from "football-logos/lite";

const catalog = await loadCatalog({ country: "DE" });
const logos = createResolver(catalog);
const url = logos.getFootballLogoUrl({ country: "DE", club: "bayern-munchen" });
```

The lightweight `loadCatalog` requires a country slug, code or name. It fetches the directory and one country file. Use a country such as `DE` when loading, then use league codes such as `GER2` for scoped lookups. Pass `baseUrl` to select a different catalog host.

Handle the initial loading state and request errors in your application. Unknown countries, failed requests and incompatible schemas reject the promise. Keep the existing resolver until a replacement loads successfully. Each instance has its own catalog and supports resolution, listings, `hasLogo` and server-side `loadLogoVariants`.

For offline lookups, pass a preloaded `Catalog` directly to `createResolver`. Crest images still load from the upstream CDN.
