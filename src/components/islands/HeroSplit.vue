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
      :class="{ 'is-dragging': dragging, 'is-hover': hoverMode }"
      :style="{ '--px': par.x + 'px', '--py': par.y + 'px' }"
      @pointermove="onParallax"
      @pointerleave="resetParallax"
    >
      <!-- Personal world (base layer, revealed on the right) -->
      <div class="hs-layer">
        <div class="hs-scene">
          <div class="hs-depth" style="--d: 0.25">
            <img src="/images/hero/hero-personal-wall.webp" alt="" draggable="false" />
          </div>
          <div class="hs-depth" style="--d: 1">
            <div class="hs-breathe">
              <img src="/images/hero/hero-personal-fg.webp" alt="" draggable="false" />
              <span
                v-for="n in 3"
                :key="'pp' + n"
                class="hs-stream hs-stream-warm"
                :style="streamStyle(n, 61, 45.2)"
              ></span>
            </div>
          </div>
        </div>
        <div class="hs-copy hs-copy-pers">
          <h1 class="display hs-title">I love <em>building</em> things.</h1>
          <p class="hs-sub">
            Hi, I&rsquo;m Tan. I daily a &rsquo;93 Toyota, flip vintage cars and watches, break
            down numbers and digitalize processes.<br />
            I like bringing old things back to life, including company workflows.
          </p>
          <a class="link-arrow hs-cta" href="/work">See the work</a>
        </div>
      </div>

      <!-- Corporate world (top layer, revealed on the left) -->
      <div class="hs-layer hs-layer-top" ref="topEl" :style="topLayerStyle">
        <div class="hs-scene">
          <div class="hs-depth" style="--d: 0.25">
            <img src="/images/hero/hero-corporate-wall.webp" alt="" draggable="false" />
          </div>
          <div class="hs-depth" style="--d: 1">
            <div class="hs-breathe">
              <img src="/images/hero/hero-corporate-fg.webp" alt="" draggable="false" />
              <span class="hs-eye" style="left: 48.4%; top: 43.1%"></span>
              <span class="hs-eye" style="left: 52.9%; top: 43.1%"></span>
              <span
                v-for="n in 3"
                :key="'cp' + n"
                class="hs-stream hs-stream-cool"
                :style="streamStyle(n, 61, 45.2)"
              ></span>
            </div>
          </div>
        </div>
        <div class="hs-copy hs-copy-corp">
          <h1 class="display hs-title" aria-hidden="true">I love <em>building</em> things.</h1>
          <p class="hs-sub" aria-hidden="true">
            Hi, I&rsquo;m Tan. I daily a &rsquo;93 Toyota, flip vintage cars and watches, break
            down numbers and digitalize processes.<br />
            I like bringing old things back to life, including company workflows.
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
      ></div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const root = ref<HTMLElement | null>(null);
const stage = ref<HTMLElement | null>(null);
const topEl = ref<HTMLElement | null>(null);
const pos = ref(50);
const posTarget = ref(50);
const dragging = ref(false);
const hoverMode = ref(false);
const par = ref({ x: 0, y: 0 });
let reduceMotion = false;
let raf = 0;
let mouseY = 0.5; // 0..1 of stage height
let rowPos: number[] = []; // per-row boundary, % of width
let spreadEma = 0; // smoothed wake width so the dissolve fades out instead of popping
let lastMask = ''; // only touch style.maskImage when the snapped geometry changed

const clip = computed(() => `inset(0 calc(100% - ${pos.value}%) 0 0)`);

/* Desktop: SVG data-URL hex mask (clip-path doubles as Safari fallback), set from rAF. */
const topLayerStyle = computed(() => {
  if (hoverMode.value) {
    return {
      maskRepeat: 'no-repeat',
      maskSize: '100% 100%',
      WebkitMaskRepeat: 'no-repeat',
      WebkitMaskSize: '100% 100%',
      pointerEvents: 'none' as const,
    };
  }
  return { clipPath: clip.value };
});

/* Hex-edge geometry: pointy-top cells, 24.25px wide, 42px vertical period. */
const CELL_W = 24.25;
const BAND_H = 42;

function applyEdge() {
  const el = topEl.value;
  const st = stage.value;
  if (!el || !st) return;
  const h = st.clientHeight;
  const w = st.clientWidth;
  const bands = Math.ceil(h / BAND_H) + 1;
  if (rowPos.length !== bands) rowPos = new Array(bands).fill(pos.value);
  const target = posTarget.value;
  let spread = 0;
  for (let j = 0; j < bands; j++) {
    const rowY = (j * BAND_H) / h;
    const dist = Math.abs(rowY - mouseY);
    const rate = 0.1 * Math.max(0, 1 - dist * 3.2) + 0.03;
    rowPos[j] += (target - rowPos[j]) * rate;
    const lead = Math.abs(target - rowPos[j]);
    if (lead > spread) spread = lead;
  }
  spreadEma = Math.max(spread, spreadEma * 0.96);
  if (spreadEma < 0.15) spreadEma = 0;
  const emaPx = (spreadEma / 100) * w;

  /* Solid wall: trace honeycomb cell walls (diag out, wall down, diag in, wall down). */
  const hw = CELL_W / 2;
  const xs: number[] = [];
  let d = 'M0 0';
  let clipPts = '0 0';
  for (let j = 0; j < bands; j++) {
    const y = j * BAND_H;
    const x = Math.round(((rowPos[j] / 100) * w) / CELL_W) * CELL_W;
    xs.push(x);
    d += ` L${x} ${y} L${x + hw} ${y + 7} L${x + hw} ${y + 21} L${x} ${y + 28} L${x} ${y + BAND_H}`;
    const cx = x + 11 * CELL_W; // clip fallback covers the dissolve zone
    clipPts += `,${cx}px ${y}px,${cx}px ${y + BAND_H}px`;
  }
  d += ` L0 ${h} Z`;
  el.style.clipPath = `polygon(${clipPts},0 100%)`;

  /* Dissolve zone: alpha always runs ~1 at the wall -> 0 at the far side, so the blend
     into solid teal is seamless. The motion envelope scales the ZONE WIDTH, never the
     near-wall opacity. Jitter is parabolic (zero at both ends) so randomness varies the
     middle without overriding the progression. Staggered rows start at the interlock
     cell (x+hw) or the wall teeth leave uncovered holes. */
  const ZONE = 10;
  const env = Math.min(1, spreadEma / 2.5);
  const effZonePx = Math.max(1.5, ZONE * env) * CELL_W;
  let cells = '';
  if (emaPx > 2) {
    for (let j = 0; j < bands; j++) {
      const y = j * BAND_H;
      const x = xs[j];
      for (let i = 0; i <= ZONE; i++) {
        for (let rrow = 0; rrow < 2; rrow++) {
          const cxp = rrow ? x + hw + CELL_W * i : x + CELL_W * (i + 1);
          const cyp = y + (rrow ? 35 : 14);
          const t = (cxp - x) / effZonePx;
          if (t > 1.05) continue;
          const base = Math.max(0, 1 - t);
          const col = Math.round(cxp / CELL_W);
          const rowIdx = j * 2 + rrow;
          const jit = Math.abs(Math.sin(col * 127.1 + rowIdx * 311.7) * 43758.5453) % 1;
          const jitAmp = 0.3 * Math.min(1, 4 * base * (1 - base));
          let a = base + (jit - 0.5) * jitAmp;
          a = Math.round(Math.max(0, Math.min(1, a)) / 0.08) * 0.08;
          if (a < 0.08) continue;
          cells += `<use href="#c" x="${cxp.toFixed(1)}" y="${cyp}" opacity="${a.toFixed(2)}"/>`;
        }
      }
    }
  }
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<defs><polygon id="c" points="0,-14.1 12.13,-7.05 12.13,7.05 0,14.1 -12.13,7.05 -12.13,-7.05"/></defs>` +
    `<g fill="#fff"><path d="${d}"/>${cells}</g></svg>`;
  if (svg !== lastMask) {
    lastMask = svg;
    const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    el.style.maskImage = url;
    (el.style as CSSStyleDeclaration & Record<string, string>).webkitMaskImage = url;
  }
}

/* Deterministic pseudo-random smoke variation per stream. */
function streamStyle(n: number, x: number, y: number) {
  const sway = [5, -4, 7][n % 3];
  const dur = 3.8 + (n % 3) * 0.7;
  const delay = (n - 1) * 1.3;
  return {
    left: x + '%',
    top: y - 20 + '%',
    '--sw': sway + 'deg',
    animationDuration: dur + 's, ' + (dur * 0.6).toFixed(2) + 's',
    animationDelay: delay + 's, 0s',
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
    x: ((e.clientX - r.left) / r.width - 0.5) * -22,
    y: ((e.clientY - r.top) / r.height - 0.5) * -12,
  };
  if (hoverMode.value) {
    posTarget.value = Math.min(94, Math.max(6, ((e.clientX - r.left) / r.width) * 100));
    mouseY = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  }
}

function resetParallax() {
  par.value = { x: 0, y: 0 };
  if (hoverMode.value) posTarget.value = 50;
}

onMounted(() => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  hoverMode.value = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hoverMode.value && !reduceMotion) {
    const tick = () => {
      applyEdge();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
});
onBeforeUnmount(() => {
  resetParallax();
  if (raf) cancelAnimationFrame(raf);
});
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

.hs-stage:not(.is-dragging):not(.is-hover) .hs-layer-top {
  transition: clip-path 300ms var(--ease-out);
}

/* A 16:9 scene that always covers the stage, so % coordinates stay glued to the artwork.
   Slightly oversized and nudged left so the character's face center (50.65% of the art)
   sits exactly under the divider's default 50% position. */
.hs-scene {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(calc(-50% - 0.65%), calc(-50% - 2.2%));
  width: max(101.5%, calc(var(--hero-h) * 1.77778));
  aspect-ratio: 16 / 9;
}

.hs-depth {
  position: absolute;
  inset: 0;
  transform: translate3d(calc(var(--px, 0px) * var(--d, 1)), calc(var(--py, 0px) * var(--d, 1)), 0);
  transition: transform 600ms var(--ease-out);
  will-change: transform;
}

.hs-depth > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  user-select: none;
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
  width: 1.3%;
  aspect-ratio: 1;
  margin: -0.65% 0 0 -0.65%;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(255 140 90 / 1) 0%, rgb(255 70 45 / 0.6) 42%, transparent 72%);
  box-shadow: 0 0 14px 2px rgb(255 80 50 / 0.55);
  filter: blur(0.5px);
  animation: hs-eye-pulse 4.4s ease-in-out infinite;
}

@keyframes hs-eye-pulse {
  0%,
  100% {
    opacity: 0.5;
    transform: scale(0.92);
  }
  50% {
    opacity: 1;
    transform: scale(1.3);
  }
}

/* Cigarette smoke: a rising, swaying ribbon. */
.hs-stream {
  position: absolute;
  width: 0.5%;
  height: 20%;
  margin-left: -0.25%;
  border-radius: 999px;
  transform-origin: 50% 100%;
  opacity: 0;
  filter: blur(2.5px);
  animation-name: hs-smoke-rise, hs-smoke-sway;
  animation-timing-function: ease-out, ease-in-out;
  animation-iteration-count: infinite, infinite;
  will-change: transform, opacity;
}

.hs-stream-cool {
  background: linear-gradient(
    to top,
    rgb(233 223 200 / 0.75) 0%,
    rgb(233 223 200 / 0.4) 45%,
    transparent 95%
  );
}

.hs-stream-warm {
  background: linear-gradient(
    to top,
    rgb(255 252 240 / 0.8) 0%,
    rgb(200 180 140 / 0.4) 45%,
    transparent 95%
  );
}

@keyframes hs-smoke-rise {
  0% {
    transform: scaleY(0.1) scaleX(0.7);
    opacity: 0;
  }
  18% {
    opacity: 0.8;
  }
  70% {
    transform: scaleY(0.95) scaleX(1);
    opacity: 0.55;
  }
  100% {
    transform: scaleY(1.1) scaleX(1.25) translateY(-10%);
    opacity: 0;
  }
}

@keyframes hs-smoke-sway {
  0%,
  100% {
    rotate: 0deg;
  }
  50% {
    rotate: var(--sw, 5deg);
  }
}

/* Copy: identical geometry in both layers; only the ink changes, so the divider re-inks the words. */
.hs-copy {
  position: absolute;
  z-index: 3;
  left: clamp(1.25rem, 4vw, 4.5rem);
  top: clamp(1.5rem, 7vh, 5rem);
  display: grid;
  grid-template-columns: max-content;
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
  white-space: nowrap;
}

.hs-title em {
  font-style: italic;
}

.hs-sub {
  font-size: var(--text-md);
  line-height: 1.5;
  /* stretch exactly as wide as the one-line headline above */
  width: 0;
  min-width: 100%;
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

.hs-divider:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}

/* Desktop hover mode: the blend follows the cursor, so the divider UI disappears. */
.hs-stage.is-hover .hs-divider {
  display: none;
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
  .hs-stream {
    animation: none !important;
  }

  .hs-eye {
    opacity: 0.8;
  }

  .hs-stream {
    display: none;
  }
}
</style>
