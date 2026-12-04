import sanity from "@sanity/astro";
import react from "@astrojs/react";
import vue from "@astrojs/vue";
import cloudflare from "@astrojs/cloudflare";
import sentry from "@sentry/astro/integration";
import { defineConfig } from "astro/config";
import sitemap from '@astrojs/sitemap';

// Dev deployment only (set by .github/workflows/deploy-dev.yml). Unset = production.
const isDevSite = process.env.PUBLIC_SITE_ENV === 'dev';
const sanityDataset = process.env.PUBLIC_SANITY_DATASET || 'production';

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
      dataset: sanityDataset,
      useCdn: false,
    }),
    // No sitemap on the dev site: it must not advertise its URLs to crawlers.
    ...(isDevSite ? [] : [sitemap({
      filter: (page) => !page.includes('/studio'),
    })]),
  ],
});