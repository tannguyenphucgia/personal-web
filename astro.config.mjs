// @ts-check
import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Placeholder domain. Replace with the real production URL before deploying.
export default defineConfig({
  site: 'https://things-ive-made.example',
  output: 'static',
  integrations: [vue(), mdx(), sitemap()],
});
