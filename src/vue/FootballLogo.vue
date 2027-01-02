<script setup lang="ts">
import { computed, ref, useAttrs, watch } from "vue";
import type { SourceSize, LogoVariant } from "football-logos";
import { LogoResolveError, resolveFootballLogo } from "football-logos";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    country: string;
    club?: string | null;
    sourceSize?: SourceSize;
    variant?: LogoVariant;
    size?: number;
    alt?: string;
    loading?: "lazy" | "eager";
    decoding?: "async" | "auto" | "sync";
  }>(),
  {
    size: 48,
    loading: "lazy",
    decoding: "async",
  },
);

const attrs = useAttrs();

const resolved = computed(() => {
  try {
    return resolveFootballLogo({
      country: props.country,
      club: props.club,
      sourceSize: props.sourceSize,
      variant: props.variant,
    });
  } catch (error) {
    if (error instanceof LogoResolveError) return null;
    throw error;
  }
});

const emit = defineEmits<{ (event: "error", error: Event): void }>();
const src = ref<string>();
watch(resolved, (logo) => { src.value = logo?.url; }, { immediate: true });

function onError(event: Event) {
  if (resolved.value?.fallbackUrl && src.value === resolved.value.url) {
    src.value = resolved.value.fallbackUrl;
    return;
  }
  src.value = undefined;
  emit("error", event);
}
</script>

<template>
  <img
    v-if="resolved && src"
    :key="src"
    @error="onError"
    v-bind="attrs"
    :src="src"
    :width="size"
    :height="size"
    :alt="alt ?? resolved.name"
    :loading="loading"
    :decoding="decoding"
  />
  <slot v-else name="fallback">
    <span
      v-bind="attrs"
      role="img"
      :aria-label="alt ?? resolved?.name ?? 'Unknown football logo'"
      :style="{
        display: 'inline-block',
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '999px',
        background: 'color-mix(in srgb, currentColor 12%, transparent)',
      }"
    />
  </slot>
</template>
