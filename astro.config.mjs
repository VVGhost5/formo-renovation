import sanity from "@sanity/astro";
import react from "@astrojs/react";
import vue from "@astrojs/vue";
import cloudflare from "@astrojs/cloudflare";
import sentry from "@sentry/astro/integration";
import { defineConfig } from "astro/config";
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  adapter: cloudflare({
    imageService: 'passthrough',
    platformProxy: { enabled: true },
  }),
  site: 'https://formorenovations.com/',
  build: {
    inlineStylesheets: 'auto',
  },
  integrations: [
    sentry({
      org: "formo-renovations",
      project: "formo-renovation",
      authToken: process.env.SENTRY_AUTH_TOKEN,
    }),
    vue(),
    react(),
    sanity({
      projectId: "9g3zb5ng",
      dataset: "production",
      useCdn: false,
    }),
    sitemap({
      filter: (page) => !page.includes('/studio'),
    })  
  ],
});