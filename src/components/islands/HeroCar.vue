<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const stage = ref<HTMLElement | null>(null);
const depart = ref<HTMLElement | null>(null);
const enter = ref<HTMLElement | null>(null);
const drift = ref<HTMLElement | null>(null);
const shadow = ref<HTMLElement | null>(null);
const ready = ref(false);

let ctx: gsap.Context | undefined;

onMounted(() => {
  const el = stage.value;
  const d = depart.value;
  const e = enter.value;
  const r = drift.value;
  const sh = shadow.value;
  const hero = el?.closest<HTMLElement>('[data-hero]');
  if (!el || !d || !e || !r || !sh || !hero) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    ready.value = true;
    return;
  }

  const compact = window.matchMedia('(max-width: 47.99rem)').matches;
  const k = compact ? 0.55 : 1;

  gsap.registerPlugin(ScrollTrigger);
  gsap.ticker.lagSmoothing(0);

  ctx = gsap.context(() => {
    const carWidth = d.offsetWidth || 560;
    const heroWidth = hero.clientWidth || window.innerWidth;
    const startX = -(heroWidth * 0.55 + carWidth);
    const exitX = heroWidth * 0.55 + carWidth;

    const smokePuffs = gsap.utils.toArray<HTMLElement>('[data-smoke]', el);
    const skidMarks = gsap.utils.toArray<HTMLElement>('[data-skid]', el);
    const exhaustPuffs = gsap.utils.toArray<HTMLElement>('[data-exhaust]', el);

    // Initial state before entrance
    gsap.set(d, { x: 0, y: 0, rotation: 0 });
    gsap.set(e, { x: startX, y: -30 * k });
    gsap.set(r, {
      rotation: 0,
      skewX: 0,
      scaleY: 1,
      transformOrigin: '45% 82%',
    });
    gsap.set(sh, {
      rotation: -5,
      scaleX: 0.94,
      scaleY: 0.9,
      opacity: 0.55,
      transformOrigin: '50% 50%',
    });
    gsap.set(smokePuffs, { opacity: 0, scale: 0.25, x: 0, y: 0 });
    gsap.set(skidMarks, { opacity: 0, scaleX: 0, transformOrigin: '0% 50%' });
    gsap.set(exhaustPuffs, { opacity: 0, scale: 0.3, x: 0, y: 0 });

    ready.value = true;

    // Coordinated 3.0s entrance timeline with 4 distinct phases (A -> B -> C -> D)
    const entrance = gsap.timeline({
      defaults: { overwrite: 'auto' },
    });

    // Phase A — Approach (0% – 55% | 0.00s -> 1.65s)
    // Enters from off-screen left, accelerates smoothly toward the center on a slightly higher line
    entrance.to(
      e,
      {
        x: -210 * k,
        y: -24 * k,
        duration: 1.65,
        ease: 'power2.in',
      },
      0,
    );
    entrance.to(
      r,
      {
        rotation: -0.8 * k,
        scaleY: 0.985,
        duration: 0.45,
        ease: 'sine.inOut',
      },
      1.2,
    );

    // Phase B — Drift initiation (55% – 70% | 1.65s -> 2.10s)
    // Car brakes hard, arcs downward along a curved trajectory, and pitches tail-out (+7.8 deg)
    entrance.to(
      e,
      {
        x: -75 * k,
        y: 16 * k,
        duration: 0.45,
        ease: 'sine.inOut',
      },
      1.65,
    );
    entrance.to(
      r,
      {
        rotation: 7.8 * k,
        skewX: -3.5 * k,
        scaleY: 0.945,
        duration: 0.42,
        ease: 'power2.out',
      },
      1.65,
    );
    entrance.to(
      sh,
      {
        rotation: 3 * k,
        scaleX: 1.06,
        scaleY: 1.14,
        opacity: 0.78,
        duration: 0.42,
        ease: 'power2.out',
      },
      1.65,
    );

    // Tire scrub marks & initial burst of tire smoke behind rear and front wheels
    entrance.to(
      skidMarks,
      {
        opacity: 0.34,
        scaleX: 1,
        duration: 0.48,
        stagger: 0.05,
        ease: 'power2.out',
      },
      1.66,
    );
    entrance.to(
      smokePuffs,
      {
        opacity: (i: number) => (i < 4 ? 0.65 : 0.48),
        scale: (i: number) => 1.25 + (i % 4) * 0.32,
        x: (i: number) => (-28 - (i % 4) * 20) * k,
        y: (i: number) => (-8 - (i % 3) * 8) * k,
        duration: 0.52,
        stagger: 0.045,
        ease: 'power2.out',
      },
      1.66,
    );

    // Phase C — Sideways drift & countersteer (70% – 90% | 2.10s -> 2.70s)
    // Car slides laterally while scrubbing speed, holds the drift angle briefly, then countersteers
    entrance.to(
      e,
      {
        x: 12 * k,
        y: 4 * k,
        duration: 0.6,
        ease: 'power3.out',
      },
      2.1,
    );
    entrance.to(
      r,
      {
        rotation: 5.2 * k,
        skewX: -2.2 * k,
        scaleY: 0.96,
        duration: 0.26,
        ease: 'none',
      },
      2.1,
    );
    entrance.to(
      r,
      {
        rotation: -2.8 * k,
        skewX: 1.2 * k,
        scaleY: 0.98,
        duration: 0.34,
        ease: 'sine.inOut',
      },
      2.36,
    );
    entrance.to(
      sh,
      {
        rotation: -7 * k,
        scaleX: 1.02,
        scaleY: 1.04,
        opacity: 0.72,
        duration: 0.55,
        ease: 'sine.inOut',
      },
      2.12,
    );

    // Tire smoke billows outward and fades during the sideways slide
    entrance.to(
      smokePuffs,
      {
        opacity: 0,
        scale: (i: number) => 2.25 + (i % 4) * 0.4,
        x: (i: number) => (-74 - (i % 4) * 28) * k,
        y: (i: number) => (-20 - (i % 3) * 11) * k,
        duration: 0.75,
        stagger: 0.04,
        ease: 'power1.out',
      },
      2.16,
    );
    entrance.to(
      skidMarks,
      {
        opacity: 0,
        duration: 0.65,
        ease: 'power1.in',
      },
      2.28,
    );

    // Phase D — Settle into parked position (90% – 100% | 2.70s -> 3.05s)
    // Straightens body to 0 deg, centers at (0, 0), and performs a subtle suspension bounce
    entrance.to(
      e,
      {
        x: 0,
        y: 0,
        duration: 0.35,
        ease: 'power2.out',
      },
      2.7,
    );
    entrance.to(
      r,
      {
        rotation: 0,
        skewX: 0,
        scaleY: 1.028,
        y: -4 * k,
        duration: 0.17,
        ease: 'sine.out',
      },
      2.7,
    );
    entrance.to(
      r,
      {
        scaleY: 1,
        y: 0,
        duration: 0.2,
        ease: 'bounce.out',
      },
      2.87,
    );
    entrance.to(
      sh,
      {
        rotation: -5,
        scaleX: 1,
        scaleY: 1,
        opacity: 0.68,
        duration: 0.3,
        ease: 'sine.out',
      },
      2.7,
    );

    // Scroll-driven departure on outer wrapper `d` (`ref="depart"`)
    // Completely isolated from `e` and `r`, so there is never a jump or transform conflict
    const departure = gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.65,
        invalidateOnRefresh: true,
      },
    });

    departure
      .to(
        d,
        {
          x: exitX,
          ease: 'power2.in',
          duration: 1,
        },
        0,
      )
      .to(
        d,
        {
          rotation: -1.4 * k,
          y: 2 * k,
          ease: 'sine.out',
          duration: 0.35,
        },
        0,
      )
      .to(
        d,
        {
          rotation: 0,
          y: 0,
          ease: 'sine.inOut',
          duration: 0.65,
        },
        0.35,
      )
      .to(
        exhaustPuffs,
        {
          opacity: 0.42,
          scale: 1.35,
          x: -28 * k,
          y: -6 * k,
          duration: 0.35,
          stagger: 0.07,
          ease: 'power1.out',
        },
        0.02,
      )
      .to(
        exhaustPuffs,
        {
          opacity: 0,
          scale: 2.1,
          x: -60 * k,
          duration: 0.45,
          stagger: 0.07,
          ease: 'none',
        },
        0.35,
      );
  }, el);
});

onBeforeUnmount(() => {
  ctx?.revert();
});
</script>

<template>
  <div ref="stage" class="car-stage" :class="{ 'is-ready': ready }" aria-hidden="true">
    <div ref="depart" class="car-depart">
      <div ref="enter" class="car-enter">
        <!-- Soft ground shadow beneath the Camry -->
        <div ref="shadow" class="car-ground-shadow"></div>

        <!-- Subtle dual tire scrub marks during drift initiation -->
        <div class="car-skids">
          <span data-skid class="skid skid-rear"></span>
          <span data-skid class="skid skid-front"></span>
        </div>

        <!-- Tire smoke particles anchored at rear (15%, 18%) & front-left (53%, 2%) contact patches -->
        <div class="car-smoke-layer">
          <span data-smoke class="smoke-puff smoke-1"></span>
          <span data-smoke class="smoke-puff smoke-2"></span>
          <span data-smoke class="smoke-puff smoke-3"></span>
          <span data-smoke class="smoke-puff smoke-4"></span>
          <span data-smoke class="smoke-puff smoke-5"></span>
          <span data-smoke class="smoke-puff smoke-6"></span>
        </div>

        <!-- Subtle exhaust wisps on scroll departure -->
        <div class="car-exhaust-layer">
          <span data-exhaust class="exhaust-puff exhaust-1"></span>
          <span data-exhaust class="exhaust-puff exhaust-2"></span>
          <span data-exhaust class="exhaust-puff exhaust-3"></span>
        </div>

        <!-- Inner body wrapper for drift yaw rotation & suspension bounce -->
        <div ref="drift" class="car-drift">
          <picture class="car-picture">
            <source srcset="/images/camry-1986.webp" type="image/webp" />
            <img
              class="car-img"
              src="/images/camry-1986.png"
              width="1200"
              height="520"
              alt=""
              decoding="async"
              fetchpriority="high"
              draggable="false"
            />
          </picture>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .car-stage {
    --car-w: clamp(19rem, 52vw, 37rem);
    position: absolute;
    inset: 0;
    left: 50%;
    z-index: 1;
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
    bottom: 2%;
    left: calc(50% - var(--car-w) / 2);
    width: var(--car-w);
    will-change: transform;
  }

  .car-enter {
    position: relative;
    width: 100%;
    will-change: transform;
  }

  .car-drift {
    position: relative;
    z-index: 2;
    width: 100%;
    will-change: transform;
  }

  .car-picture,
  .car-img {
    display: block;
    width: 100%;
    height: auto;
    user-select: none;
    -webkit-user-drag: none;
    filter: drop-shadow(0 14px 22px rgb(3 7 18 / 0.55));
  }

  .car-ground-shadow {
    position: absolute;
    left: 7%;
    right: 6%;
    bottom: 4%;
    z-index: 0;
    height: 18%;
    border-radius: 50%;
    background: radial-gradient(
      ellipse at center,
      rgb(2 5 14 / 0.85) 0%,
      rgb(4 9 24 / 0.5) 54%,
      transparent 78%
    );
    filter: blur(6px);
    will-change: transform, opacity;
  }

  .car-skids {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
  }

  .skid {
    position: absolute;
    height: 4px;
    border-radius: 999px;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgb(185 198 222 / 0.28) 45%,
      rgb(224 234 250 / 0.5) 100%
    );
    filter: blur(1px);
  }

  .skid-rear {
    left: 2%;
    bottom: 18%;
    width: 20%;
    transform: rotate(6deg);
  }

  .skid-front {
    left: 38%;
    bottom: 2%;
    width: 22%;
    transform: rotate(5deg);
  }

  .car-smoke-layer,
  .car-exhaust-layer {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
  }

  .smoke-puff,
  .exhaust-puff {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgb(232 238 250 / 0.68) 0%,
      rgb(186 200 226 / 0.36) 48%,
      transparent 74%
    );
    filter: blur(5px);
    will-change: transform, opacity;
  }

  /* Rear wheel contact patch (~15% from left, ~18% from bottom) */
  .smoke-1 {
    left: 11%;
    bottom: 16%;
    width: 42px;
    height: 28px;
  }

  .smoke-2 {
    left: 14%;
    bottom: 18%;
    width: 52px;
    height: 34px;
  }

  .smoke-3 {
    left: 9%;
    bottom: 20%;
    width: 58px;
    height: 38px;
  }

  .smoke-4 {
    left: 17%;
    bottom: 15%;
    width: 44px;
    height: 30px;
  }

  /* Front-left wheel contact patch (~53% from left, ~2% from bottom) */
  .smoke-5 {
    left: 48%;
    bottom: 1%;
    width: 40px;
    height: 24px;
  }

  .smoke-6 {
    left: 44%;
    bottom: 3%;
    width: 48px;
    height: 28px;
  }

  /* Exhaust pipe area near rear bumper (~3% from left, ~38% from bottom) */
  .exhaust-1 {
    left: 3%;
    bottom: 36%;
    width: 24px;
    height: 16px;
  }

  .exhaust-2 {
    left: 1%;
    bottom: 38%;
    width: 30px;
    height: 20px;
  }

  .exhaust-3 {
    left: 0%;
    bottom: 35%;
    width: 36px;
    height: 22px;
  }
</style>
