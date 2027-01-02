import { useState } from "react";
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
  let record;
  try {
    record = resolveFootballLogo({ country, club, sourceSize, variant });
  } catch (caught) {
    if (!(caught instanceof LogoResolveError)) throw caught;
  }

  const label = alt ?? record?.name ?? "Unknown football logo";
  const placeholder = fallback === undefined ? (
    <span
      role="img"
      aria-label={label}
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
  ) : fallback;

  if (!record) return placeholder;
  return (
    <LogoImage
      key={record.url + (record.fallbackUrl ?? "")}
      fallbackUrl={record.fallbackUrl}
      src={record.url}
      width={size}
      height={size}
      alt={label}
      className={className}
      style={style}
      loading={loading}
      decoding={decoding}
      fallback={placeholder}
      {...imgProps}
    />
  );
}

// A new URL remounts this child, so a failed request cannot hide the next logo.
function LogoImage({ fallback, fallbackUrl, onError, ...props }: ImgHTMLAttributes<HTMLImageElement> & {
  fallback: ReactNode;
  fallbackUrl?: string;
}) {
  const [retry, setRetry] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed) return fallback;
  const src = retry ? fallbackUrl : props.src;
  return <img {...props} key={src} src={src} onError={(event) => {
    if (!retry && fallbackUrl) {
      setRetry(true);
      return;
    }
    setFailed(true);
    onError?.(event);
  }} />;
}
