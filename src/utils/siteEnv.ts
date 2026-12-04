/**
 * siteEnv.ts — which deployment is this build for?
 *
 * `PUBLIC_SITE_ENV=dev` is set ONLY by the dev deploy workflow. When it is unset
 * (production builds, local `astro dev`) every flag below is `false`, so
 * production behaviour is identical to before this file existed.
 */
export const SITE_ENV: string = import.meta.env.PUBLIC_SITE_ENV ?? 'production'

/** True only for the dev/staging deployment (dev.formorenovations.com). */
export const isDevSite: boolean = SITE_ENV === 'dev'

/** Sanity dataset the site and the public reviews form should use. */
export const SANITY_DATASET: string = import.meta.env.PUBLIC_SANITY_DATASET || 'production'
