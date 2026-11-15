<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { HeroSceneHandle } from '../../lib/hero3d';

const host = ref<HTMLElement | null>(null);
const canvasEl = ref<HTMLCanvasElement | null>(null);
const fallback = ref(false);
const ready = ref(false);

let scene: HeroSceneHandle | null = null;
let disposed = false;

const perfMark = (name: string) => {
  try {
    performance.mark(name);
  } catch {
    /* ignore */
  }
};

onMounted(async () => {
  perfMark('hero:vue-mounted');
  const el = host.value;
  const canvas = canvasEl.value;
  const hero = el?.closest<HTMLElement>('[data-hero]');
  if (!el || !canvas || !hero) return;

  try {
    // Three.js is fetched as its own chunk so the page never waits for it.
    perfMark('hero:hero3d-import-start');
    const hero3d = await import('../../lib/hero3d');
    perfMark('hero:hero3d-import-end');
    if (disposed) return;
    const { createHeroScene, getDebugApi } = hero3d;

    scene = await createHeroScene({
      host: el,
      canvas,
      hero,
      onReady: () => {
        perfMark('hero:on-ready-callback');
        ready.value = true;
      },
      onFallback: () => {
        fallback.value = true;
      },
    });

    if (import.meta.env.DEV && scene) {
      (window as unknown as Record<string, unknown>).__heroCar3d = getDebugApi();
    }
  } catch {
    fallback.value = true;
  }
});

onBeforeUnmount(() => {
  disposed = true;
  scene?.dispose();
  scene = null;
});
</script>

<template>
  <div ref="host" class="car3d-stage" :class="{ 'is-ready': ready }" aria-hidden="true">
    <canvas ref="canvasEl" class="car3d-canvas"></canvas>
    <img
      v-if="fallback"
      class="car3d-fallback"
      src="/images/camry-1986.png"
      alt=""
      width="1200"
      height="520"
      decoding="async"
    />
  </div>
</template>

<style scoped>
  .car3d-stage {
    position: absolute;
    top: 0;
    left: 50%;
    z-index: 1;
    width: 100vw;
    height: 100%;
    transform: translateX(-50%);
    pointer-events: none;
    opacity: 0;
    transition: opacity 600ms var(--ease-out);
  }

  .car3d-stage.is-ready {
    opacity: 1;
  }

  .car3d-canvas {
    display: block;
    width: 100%;
    height: 100%;
  }

  .car3d-fallback {
    position: absolute;
    bottom: 4%;
    left: 50%;
    width: min(78vw, 40rem);
    transform: translateX(-50%);
  }
</style>
