<script lang="ts">
  import {
    LogoResolveError,
    resolveFootballLogo,
    type ResolvedLogo,
    type LogoVariant,
    type SourceSize,
  } from "football-logos";

  export let country: string;
  export let club: string | undefined = undefined;
  export let sourceSize: SourceSize | undefined = undefined;
  export let variant: LogoVariant | undefined = undefined;
  export let size: number = 48;
  export let alt: string | undefined = undefined;
  export let className: string | undefined = undefined;
  export let loading: "lazy" | "eager" = "lazy";
  export let decoding: "async" | "auto" | "sync" = "async";

  export let onerror: ((event: Event) => void) | undefined = undefined;
  let failedUrl: string | undefined;
  let record: ResolvedLogo | null = null;

  $: {
    try {
      record = resolveFootballLogo({ country, club, sourceSize, variant });
    } catch (error) {
      if (!(error instanceof LogoResolveError)) throw error;
      record = null;
    }
  }
  $: url = record?.url;
  $: if (failedUrl !== url) failedUrl = undefined;
</script>

{#key url}
  {#if record && !failedUrl}
    <img
      src={record.url}
      on:error={(event) => {
        failedUrl = url;
        onerror?.(event);
      }}
      width={size}
      height={size}
      alt={alt ?? record.name}
      class={className}
      {loading}
      {decoding}
    />
  {:else}
    <slot name="fallback">
    <span
      role="img"
      aria-label={alt ?? record?.name ?? "Unknown football logo"}
      class={className}
      style="display:inline-block;width:{size}px;height:{size}px;border-radius:999px;background:color-mix(in srgb, currentColor 12%, transparent);"
    ></span>
    </slot>
  {/if}
{/key}
