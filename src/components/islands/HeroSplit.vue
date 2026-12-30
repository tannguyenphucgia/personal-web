<template>
  <section
    class="hero-split"
    ref="root"
    :style="{ '--pos': pos + '%' }"
    aria-label="Two worlds of Tan Nguyen: a corporate builder and a vintage enthusiast, split by a draggable divider"
  >
    <div
      class="hs-stage"
      ref="stage"
      :class="{ 'is-dragging': dragging }"
      @pointermove="onParallax"
      @pointerleave="resetParallax"
    >
      <!-- Personal world (base layer, revealed on the right) -->
      <div class="hs-layer">
        <div class="hs-scene">
          <div class="hs-par" :style="parStyle">
            <div class="hs-breathe">
              <img src="/images/hero/hero-personal.webp" alt="" draggable="false" />
              <span
                v-for="n in 6"
                :key="'pp' + n"
                class="hs-puff hs-puff-warm"
                :style="puffStyle(n, 61.1, 44.4)"
              ></span>
            </div>
          </div>
        </div>
        <div class="hs-copy hs-copy-pers">
          <h1 class="display hs-title">I love <em>building</em> things.</h1>
          <p class="hs-sub">
            I daily a &rsquo;93 Toyota, flip vintage cars and watches, break down numbers and
            digitalize processes. I like bringing old things back to life, including company
            workflows.
          </p>
          <a class="link-arrow hs-cta" href="/work">See the work</a>
        </div>
      </div>

      <!-- Corporate world (top layer, revealed on the left) -->
      <div class="hs-layer hs-layer-top" :style="{ clipPath: clip }">
        <div class="hs-scene">
          <div class="hs-par" :style="parStyle">
            <div class="hs-breathe">
              <img src="/images/hero/hero-corporate.webp" alt="" draggable="false" />
              <span class="hs-eye" style="left: 48.7%; top: 46.4%"></span>
              <span class="hs-eye" style="left: 52.9%; top: 46.7%"></span>
              <span
                v-for="n in 6"
                :key="'cp' + n"
                class="hs-puff hs-puff-cool"
                :style="puffStyle(n, 61.2, 44.6)"
              ></span>
              <span
                v-for="n in 3"
                :key="'cv' + n"
                class="hs-wisp"
                :style="puffStyle(n + 1, 50.7, 50.8)"
              ></span>
            </div>
          </div>
        </div>
        <div class="hs-copy hs-copy-corp">
          <h1 class="display hs-title" aria-hidden="true">I love <em>building</em> things.</h1>
          <p class="hs-sub" aria-hidden="true">
            I daily a &rsquo;93 Toyota, flip vintage cars and watches, break down numbers and
            digitalize processes. I like bringing old things back to life, including company
            workflows.
          </p>
          <a class="link-arrow hs-cta" href="/work" tabindex="-1" aria-hidden="true">See the work</a>
        </div>
      </div>

      <!-- Divider -->
      <div
        class="hs-divider"
        role="slider"
        tabindex="0"
        aria-label="Reveal more of either world"
        :aria-valuenow="Math.round(pos)"
        aria-valuemin="6"
        aria-valuemax="94"
        @pointerdown="startDrag"
        @keydown="onKey"
      >
        <span class="hs-knob" aria-hidden="true">
          <svg width="18" height="12" viewBox="0 0 18 12" fill="none">
            <path d="M5 1 1 6l4 5M13 1l4 5-4 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const root = ref<HTMLElement | null>(null);
const stage = ref<HTMLElement | null>(null);
const pos = ref(50);
const dragging = ref(false);
const par = ref({ x: 0, y: 0 });
let reduceMotion = false;

const clip = computed(() => `inset(0 calc(100% - ${pos.value}%) 0 0)`);
const parStyle = computed(() => ({
  transform: `translate3d(${par.value.x}px, ${par.value.y}px, 0)`,
}));

/* Deterministic pseudo-random smoke variation per puff. */
function puffStyle(n: number, x: number, y: number) {
  const drift = [14, -10, 22, -16, 8, 18][n % 6];
  const dur = 5.6 + (n % 4) * 0.9;
  const delay = n * 1.15;
  return {
    left: x + '%',
    top: y + '%',
    '--dx': drift + 'px',
    animationDuration: dur + 's',
    animationDelay: delay + 's',
  };
}

function setPos(clientX: number) {
  const el = stage.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  pos.value = Math.min(94, Math.max(6, ((clientX - r.left) / r.width) * 100));
}

function startDrag(e: PointerEvent) {
  dragging.value = true;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  setPos(e.clientX);
  const move = (ev: PointerEvent) => setPos(ev.clientX);
  const up = (ev: PointerEvent) => {
    dragging.value = false;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft') pos.value = Math.max(6, pos.value - 4);
  else if (e.key === 'ArrowRight') pos.value = Math.min(94, pos.value + 4);
  else if (e.key === 'Home') pos.value = 6;
  else if (e.key === 'End') pos.value = 94;
  else return;
  e.preventDefault();
}

function onParallax(e: PointerEvent) {
  if (reduceMotion || dragging.value) return;
  const el = stage.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  par.value = {
    x: ((e.clientX - r.left) / r.width - 0.5) * -10,
    y: ((e.clientY - r.top) / r.height - 0.5) * -6,
  };
}

function resetParallax() {
  par.value = { x: 0, y: 0 };
}

onMounted(() => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
});
onBeforeUnmount(() => resetParallax());
</script>

<style scoped>
.hero-split {
  --hero-h: calc(100svh - var(--header-height));
  position: relative;
  background: var(--color-navy);
}

.hs-stage {
  position: relative;
  height: var(--hero-h);
  overflow: hidden;
}

.hs-layer {
  position: absolute;
  inset: 0;
  z-index: 1;
  isolation: isolate;
}

.hs-layer-top {
  z-index: 2;
}

.hs-stage:not(.is-dragging) .hs-layer-top {
  transition: clip-path 300ms var(--ease-out);
}

/* A 16:9 scene that always covers the stage, so % coordinates stay glued to the artwork. */
.hs-scene {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: max(100%, calc(var(--hero-h) * 1.77778));
  aspect-ratio: 16 / 9;
}

.hs-par {
  position: absolute;
  inset: 0;
  transition: transform 600ms var(--ease-out);
  will-change: transform;
}

.hs-breathe {
  position: absolute;
  inset: 0;
  animation: hs-breathe 5.2s ease-in-out infinite;
}

.hs-breathe img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  user-select: none;
}

@keyframes hs-breathe {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-0.35%);
  }
}

/* Robot eyes: slow red pulse over the visor. */
.hs-eye {
  position: absolute;
  width: 1.1%;
  aspect-ratio: 1;
  margin: -0.55% 0 0 -0.55%;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(255 90 60 / 0.9) 0%, rgb(255 60 40 / 0.35) 45%, transparent 70%);
  filter: blur(1px);
  animation: hs-eye-pulse 4.4s ease-in-out infinite;
}

@keyframes hs-eye-pulse {
  0%,
  100% {
    opacity: 0.25;
    transform: scale(0.9);
  }
  50% {
    opacity: 1;
    transform: scale(1.25);
  }
}

/* Cigarette smoke. */
.hs-puff,
.hs-wisp {
  position: absolute;
  width: 2%;
  aspect-ratio: 1;
  margin: -1% 0 0 -1%;
  border-radius: 50%;
  opacity: 0;
  filter: blur(5px);
  animation-name: hs-smoke;
  animation-timing-function: ease-out;
  animation-iteration-count: infinite;
  will-change: transform, opacity;
}

.hs-puff-cool {
  background: radial-gradient(circle, rgb(233 223 200 / 0.5) 0%, transparent 70%);
}

.hs-puff-warm {
  background: radial-gradient(circle, rgb(255 252 240 / 0.55) 0%, rgb(120 95 50 / 0.12) 45%, transparent 70%);
}

.hs-wisp {
  width: 1.2%;
  margin: -0.6% 0 0 -0.6%;
  background: radial-gradient(circle, rgb(233 223 200 / 0.3) 0%, transparent 70%);
  animation-name: hs-smoke-small;
}

@keyframes hs-smoke {
  0% {
    transform: translate(0, 0) scale(0.35);
    opacity: 0;
  }
  14% {
    opacity: 0.55;
  }
  100% {
    transform: translate(var(--dx, 16px), -1300%) scale(1.6);
    opacity: 0;
  }
}

@keyframes hs-smoke-small {
  0% {
    transform: translate(0, 0) scale(0.3);
    opacity: 0;
  }
  18% {
    opacity: 0.35;
  }
  100% {
    transform: translate(var(--dx, 10px), -700%) scale(1);
    opacity: 0;
  }
}

/* Copy: identical geometry in both layers; only the ink changes, so the divider re-inks the words. */
.hs-copy {
  position: absolute;
  z-index: 3;
  left: clamp(1.25rem, 4vw, 4.5rem);
  top: clamp(1.5rem, 7vh, 5rem);
  max-width: 24rem;
  display: grid;
  gap: 1rem;
  justify-items: start;
}

.hs-copy-corp {
  color: var(--color-on-navy);
}

.hs-copy-corp .hs-title em {
  color: var(--color-accent);
}

.hs-copy-pers {
  color: var(--color-navy);
}

.hs-copy-pers .hs-title em {
  color: var(--color-brown);
}

.hs-title {
  font-size: clamp(2.5rem, 1.6rem + 3.2vw, 4.5rem);
  line-height: 0.95;
}

.hs-title em {
  font-style: italic;
}

.hs-sub {
  font-size: var(--text-md);
  line-height: 1.5;
  max-width: 30ch;
}

.hs-cta {
  font-size: var(--text-sm);
}

/* Divider. */
.hs-divider {
  position: absolute;
  z-index: 4;
  top: 0;
  bottom: 0;
  left: var(--pos);
  width: 2px;
  margin-left: -1px;
  background: rgb(233 223 200 / 0.85);
  box-shadow: 0 0 0 1px rgb(25 58 62 / 0.25);
  cursor: ew-resize;
  touch-action: none;
}

.hs-stage:not(.is-dragging) .hs-divider {
  transition: left 300ms var(--ease-out);
}

.hs-divider::before {
  /* generous invisible grab area */
  content: '';
  position: absolute;
  inset: 0 -22px;
}

.hs-knob {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--color-accent);
  color: var(--color-navy);
  box-shadow:
    0 0 0 2px rgb(25 58 62 / 0.35),
    0 2px 10px rgb(0 0 0 / 0.3);
}

.hs-divider:focus-visible {
  outline: none;
}

.hs-divider:focus-visible .hs-knob {
  outline: 2px solid var(--color-on-navy);
  outline-offset: 3px;
}

/* Mobile: shorter stage, copy is rendered by the page below the hero instead. */
@media (max-width: 47.99rem) {
  .hero-split {
    --hero-h: 56svh;
  }

  .hs-copy {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hs-breathe,
  .hs-eye,
  .hs-puff,
  .hs-wisp {
    animation: none !important;
  }

  .hs-eye {
    opacity: 0.8;
  }

  .hs-puff,
  .hs-wisp {
    display: none;
  }
}
</style>
