/**
 * siteEnv.ts — which deployment is this build for?
 *
 * `PUBLIC_SITE_ENV=dev` is set ONLY by the dev deploy workflow. When it is unset
 * (production builds, local `astro dev`) `isDevSite` is false.
 *
 * Analytics is separate from that flag. Tags are omitted during `astro dev` and
 * on the dev deployment. The loader still runs only on `ANALYTICS_HOST`, so
 * `astro preview` and any other hostname never write into the production property.
 */
export const SITE_ENV: string = import.meta.env.PUBLIC_SITE_ENV ?? 'production'

/** True only for the dev/staging deployment (dev.formorenovations.com). */
export const isDevSite: boolean = SITE_ENV === 'dev'

/** Only this host may send Google Analytics, Ads, and Ahrefs hits. */
export const ANALYTICS_HOST = 'formorenovations.com'

/** Production builds include the analytics loader. Local dev and the dev site do not. */
export const collectAnalytics: boolean = import.meta.env.PROD && !isDevSite

/** Sanity dataset the site and the public reviews form should use. */
export const SANITY_DATASET: string = import.meta.env.PUBLIC_SANITY_DATASET || 'production'
