import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {structure} from './structure'

// Dev Studio: run/deploy with SANITY_STUDIO_DATASET=dev (see `npm run studio:deploy:dev`).
// Unset = production Studio, exactly as before.
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'
const isDevDataset = dataset !== 'production'

export default defineConfig({
  name: 'default',
  title: isDevDataset ? `Formo (${dataset.toUpperCase()} - not production)` : 'Formo',

  projectId: '9g3zb5ng',
  dataset,

  plugins: [structureTool({structure}), visionTool()],
  token: process.env.PUBLIC_SANITY_WRITE_TOKEN,
  schema: {
    types: schemaTypes,
  },
})
