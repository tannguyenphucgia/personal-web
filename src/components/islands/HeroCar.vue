<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Temporary illustration of a 1986 Toyota Camry. Replace the SVG with the final artwork.
const stage = ref<HTMLElement | null>(null);
const depart = ref<HTMLElement | null>(null);
const enter = ref<HTMLElement | null>(null);
const drift = ref<HTMLElement | null>(null);
const ready = ref(false);

let ctx: gsap.Context | undefined;

onMounted(() => {
  const el = stage.value;
  const d = depart.value;
  const e = enter.value;
  const r = drift.value;
  const hero = el?.closest<HTMLElement>('[data-hero]');
  if (!el || !d || !e || !r || !hero) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    ready.value = true;
    return;
  }

  // Softer drift on small screens.
  const compact = window.matchMedia('(max-width: 47.99rem)').matches;
  const k = compact ? 0.4 : 1;

  gsap.registerPlugin(ScrollTrigger);

  ctx = gsap.context(() => {
    const carWidth = d.offsetWidth;
    const heroWidth = hero.clientWidth;
    const startX = -(heroWidth / 2 + carWidth);
    const exitX = heroWidth / 2 + carWidth;
    const smoke = el.querySelectorAll('[data-smoke]');
    const exhaust = el.querySelectorAll('[data-exhaust]');

    gsap.set(e, { x: startX, y: 8 });
    gsap.set([...smoke, ...exhaust], { opacity: 0 });
    ready.value = true;

    const createDeparture = () => {
      ctx?.add(() => {
        const departure = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        });

        departure
          .to(d, { x: exitX, ease: 'power2.in', duration: 1 }, 0)
          .to(d, { rotation: -1.2 * k, ease: 'sine.inOut', duration: 0.5 }, 0)
          .to(exhaust, { opacity: 0.5, x: -10, duration: 0.5, stagger: 0.1, ease: 'none' }, 0)
          .to(exhaust, { opacity: 0, duration: 0.5, ease: 'none' }, 0.5);
      });
    };

    gsap
      .timeline({ onComplete: createDeparture })
      .to(e, { x: -60, y: -6, duration: 1.5, ease: 'power2.in' }, 0)
      .to(r, { rotation: 7 * k, duration: 0.6, ease: 'sine.out' }, 1.1)
      .to(e, { x: 0, y: 0, duration: 0.9, ease: 'power3.out' }, 1.5)
      .to(smoke, { opacity: 0.6, x: -12, duration: 0.5, stagger: 0.08, ease: 'power1.out' }, 1.7)
      .to(r, { rotation: -1.5 * k, duration: 0.35, ease: 'sine.inOut' }, 2.2)
      .to(r, { rotation: 0, duration: 0.45, ease: 'sine.out' }, 2.55)
      .to(e, { y: 3, duration: 0.12, ease: 'power1.out', yoyo: true, repeat: 1 }, 2.4)
      .to(smoke, { opacity: 0, x: -30, duration: 0.9, stagger: 0.08, ease: 'power1.in' }, 2.2);
  });
});

onBeforeUnmount(() => {
  ctx?.revert();
});
</script>

<template>
  <div ref="stage" class="car-stage" :class="{ 'is-ready': ready }" aria-hidden="true">
    <div ref="depart" class="car-depart">
      <div ref="enter" class="car-enter">
        <div ref="drift" class="car-drift">
          <svg class="car-svg" viewBox="0 0 400 140" focusable="false">
            <ellipse class="car-shadow" cx="200" cy="137" rx="170" ry="3" />

            <g class="car-smoke">
              <circle data-smoke cx="80" cy="128" r="9" />
              <circle data-smoke cx="56" cy="126" r="12" />
              <circle data-smoke cx="32" cy="130" r="9" />
            </g>

            <g class="car-exhaust">
              <circle data-exhaust cx="12" cy="116" r="4" />
              <circle data-exhaust cx="4" cy="110" r="3" />
            </g>

            <path
              class="car-body"
              d="M18 112 L18 92 Q18 84 28 82 L86 74 L124 46 Q138 36 160 36 L244 36 Q266 36 280 50 L312 74 L368 80 Q384 82 384 96 L384 112 Q384 120 376 120 L26 120 Q18 120 18 112 Z"
            />
            <path class="car-glass" d="M92 76 L128 50 Q136 44 150 44 L196 44 L196 76 Z" />
            <path class="car-glass" d="M204 44 L246 44 Q258 46 268 56 L290 76 L204 76 Z" />
            <path class="car-line" d="M198 80 L198 116" />
            <rect class="car-light-front" x="370" y="88" width="12" height="8" rx="2" />
            <rect class="car-light-rear" x="18" y="88" width="8" height="10" rx="2" />

            <circle class="car-arch" cx="96" cy="120" r="23" />
            <circle class="car-arch" cx="304" cy="120" r="23" />
            <circle class="car-tyre" cx="96" cy="120" r="18" />
            <circle class="car-tyre" cx="304" cy="120" r="18" />
            <circle class="car-hub" cx="96" cy="120" r="8" />
            <circle class="car-hub" cx="304" cy="120" r="8" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .car-stage {
    --car-w: min(39rem, 65vw);
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    z-index: 0;
    width: 100vw;
    transform: translateX(-50%);
    pointer-events: none;
    visibility: hidden;
  }

  .car-stage.is-ready {
    visibility: visible;
  }

  .car-depart {
    position: absolute;
    bottom: 6%;
    left: calc(50% - var(--car-w) / 2);
    width: var(--car-w);
    transform-origin: 50% 100%;
  }

  .car-enter,
  .car-drift {
    width: 100%;
  }

  .car-drift {
    transform-origin: 50% 92%;
  }

  .car-svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .car-shadow {
    fill: rgb(0 0 0 / 0.35);
  }

  .car-body {
    fill: #1d4d74;
    stroke: rgb(220 230 240 / 0.45);
    stroke-width: 1.5;
  }

  .car-glass {
    fill: #0a1126;
  }

  .car-line {
    fill: none;
    stroke: #0a1126;
    stroke-width: 1.5;
  }

  .car-light-front,
  .car-light-rear {
    fill: #ffe9c7;
  }

  .car-arch {
    fill: #05091a;
  }

  .car-tyre {
    fill: #111;
  }

  .car-hub {
    fill: #c9cedb;
  }

  .car-smoke circle,
  .car-exhaust circle {
    fill: #c7ccd9;
    opacity: 0;
  }
</style>
