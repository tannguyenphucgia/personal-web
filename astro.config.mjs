// @ts-check
import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Production domain. The sitemap integration and canonical URLs derive from this.
export default defineConfig({
  site: 'https://tan.vnjcc.com',
  output: 'static',
  integrations: [vue(), mdx(), sitemap()],
  redirects: {
    '/play/apac-hackathon-2026': '/work/apac-hackathon-2026',
  },
});
