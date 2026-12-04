import {defineCliConfig} from 'sanity/cli'

// Dev Studio: SANITY_STUDIO_DATASET=dev (see `npm run studio:deploy:dev`).
// Unset = production, exactly as before.
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'

export default defineCliConfig({
  api: {
    projectId: '9g3zb5ng',
    dataset
  },
  // Hosted URL of the dev Studio: https://formo-dev.sanity.studio
  ...(dataset !== 'production' ? {studioHost: 'formo-dev'} : {}),
  deployment: {
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
    // Printed by the first `npm run studio:deploy:dev`. Pins later deploys to that
    // hosted app (formo-dev.sanity.studio). Production deploy leaves this unset.
    ...(dataset !== 'production' ? {appId: 'v474930v78vfa5w97g7f37wl'} : {}),
  }
})
