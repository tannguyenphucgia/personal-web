<script setup lang="ts">
import { ref } from 'vue';

const clicks = ref(0);
</script>

<template>
  <section class="embed" aria-labelledby="embed-title">
    <p class="embed-label">Interactive experiment</p>
    <h2 id="embed-title" class="embed-title">Placeholder embed</h2>
    <p class="embed-text">
      This island only loads on pages that embed an experiment. Swap it for the real component when
      one is ready.
    </p>
    <button type="button" class="embed-button" @click="clicks++">
      Pressed {{ clicks }} {{ clicks === 1 ? 'time' : 'times' }}
    </button>
  </section>
</template>

<style scoped>
  .embed {
    display: grid;
    gap: 0.9rem;
    padding: clamp(1.5rem, 1rem + 2vw, 2.5rem);
    border: 1px solid var(--color-line);
    border-radius: var(--radius);
    background: var(--color-surface);
  }

  .embed-label {
    font-size: var(--text-xs);
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-muted);
  }

  .embed-title {
    font-family: var(--font-serif);
    font-size: var(--text-xl);
    font-weight: 400;
    line-height: 1.05;
  }

  .embed-text {
    max-width: 52ch;
    color: var(--color-muted);
  }

  .embed-button {
    justify-self: start;
    min-height: 44px;
    padding: 0.6rem 1.1rem;
    border: 1px solid var(--color-text);
    border-radius: 999px;
    background: transparent;
    cursor: pointer;
  }

  .embed-button:hover {
    background: var(--color-text);
    color: var(--color-bg);
  }
</style>
