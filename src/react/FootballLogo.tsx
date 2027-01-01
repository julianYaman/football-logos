import type {
  ImgHTMLAttributes,
  ReactNode,
} from "react";
import type { SourceSize, LogoVariant } from "../index.js";
import { LogoResolveError, resolveFootballLogo } from "../index.js";

export type FootballLogoProps = {
  country: string;
  club?: string | null;
  sourceSize?: SourceSize;
  variant?: LogoVariant;
  size?: number;
  alt?: string;
  fallback?: ReactNode | null;
} & Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height" | "alt">;

export function FootballLogo({
  country,
  club,
  sourceSize,
  variant,
  size = 48,
  alt,
  className,
  style,
  loading = "lazy",
  decoding = "async",
  fallback,
  ...imgProps
}: FootballLogoProps) {
  try {
    const record = resolveFootballLogo({ country, club, sourceSize, variant });
    return (
      <img
        src={record.url}
        width={size}
        height={size}
        alt={alt ?? record.name}
        className={className}
        style={style}
        loading={loading}
        decoding={decoding}
        {...imgProps}
      />
    );
  } catch (caught) {
    if (!(caught instanceof LogoResolveError)) throw caught;
    if (fallback === null) return null;
    if (fallback) return fallback;
    return (
      <span
        role="img"
        aria-label={alt ?? "Unknown football logo"}
        className={className}
        style={{
          display: "inline-block",
          width: size,
          height: size,
          borderRadius: "999px",
          background: "color-mix(in srgb, currentColor 12%, transparent)",
          ...style,
        }}
      />
    );
  }
}
