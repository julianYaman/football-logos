import type { LogoVariant, LogoStyle, SourceSize } from "./types.js";
import { LogoResolveError } from "./resolve.js";

const styles: LogoStyle[] = [
  "black-monochrome", "white-monochrome", "gold", "silver", "neon", "rainbow", "metallic",
];

export type LogoVariants = Partial<Record<LogoStyle, LogoVariant>>;

export function parseVariants(html: string, pagePath: string, slug: string): LogoVariants {
  const variants: LogoVariants = {};
  for (const [, raw] of html.matchAll(/\bprops="([^"]*dataJson[^"]*)"/g)) {
    if (!raw) continue;
    const props = JSON.parse(raw.replaceAll("&quot;", '"').replaceAll("&amp;", "&"));
    if (!props.dataJson || props.categoryId?.[1] !== pagePath.split("/")[1]) continue;
    const data = JSON.parse(props.dataJson[1]);
    if (data.o?.id !== slug) continue;
    for (const item of [...(data.c ?? []), ...(data.s ?? [])]) {
      const style = styles.find((key) => item.id === slug + "--" + key);
      if (!style || !Array.isArray(item.png) || typeof item.h !== "string") continue;
      // The detail page packs one eight-character hash per PNG in display order.
      const sizes: Partial<Record<SourceSize, string>> = {};
      item.png.forEach(({ dimension }: { dimension: SourceSize }, index: number) => {
        const hash = item.h.slice(index * 8, index * 8 + 8);
        if (/^[a-f0-9]{8}$/.test(hash)) sizes[dimension] = hash;
      });
      if (sizes[512]) variants[style] = { pagePath, style, hash: sizes[512], sizes };
    }
    return variants;
  }
  throw new LogoResolveError("NOT_FOUND", `No variant metadata for ${pagePath}`);
}

export async function fetchVariants(pagePath: string, slug: string) {
  const response = await fetch("https://football-logos.cc" + pagePath);
  if (!response.ok) throw new Error(`Could not load ${pagePath} (HTTP ${response.status})`);
  return parseVariants(await response.text(), pagePath, slug);
}
