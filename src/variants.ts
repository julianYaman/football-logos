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
      // When SVG metadata is present the last packed hash belongs to the vector.
      const svgHash = item.svg && /^[a-f0-9]+$/.test(item.h) && item.h.length === (item.png.length + 2) * 8
        ? item.h.slice(-8) : undefined;
      if (sizes[512]) variants[style] = { pagePath, style, hash: sizes[512], sizes, svgHash };
    }
    return variants;
  }
  throw new LogoResolveError("NOT_FOUND", `No variant metadata for ${pagePath}`);
}
