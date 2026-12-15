# Astro Starter Kit: Basics

```sh
npm create astro@latest -- --template basics
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
│   └── favicon.svg
├── src
│   ├── assets
│   │   └── astro.svg
│   ├── components
│   │   └── Welcome.astro
│   ├── layouts
│   │   └── Layout.astro
│   └── pages
│       └── index.astro
└── package.json
```

To learn more about the folder structure of an Astro project, refer to [our guide on project structure](https://docs.astro.build/en/basics/project-structure/).

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 🔐 Environment variables

Contact forms send email through the [Brevo](https://www.brevo.com/) transactional API (`POST /api/contact`).

| Variable             | Description                                                                                  |
| :------------------- | :------------------------------------------------------------------------------------------- |
| `BREVO_API_KEY`      | Brevo **API key** (starts with `xkeysib-...`). Not the SMTP key.                             |
| `BREVO_SENDER_EMAIL` | Sender address verified in Brevo (Senders & IP).                                             |

**Production (Cloudflare Workers):** these are Worker runtime bindings, not build-time values. Set them as secrets/variables on the Worker (the code reads them via `import { env } from 'cloudflare:workers'`):

```sh
npx wrangler secret put BREVO_API_KEY
npx wrangler secret put BREVO_SENDER_EMAIL
```

or in the Cloudflare dashboard: Workers & Pages > formo-renovation > Settings > Variables and Secrets.

**Local dev:** copy `.dev.vars.example` to `.dev.vars` (read by the Cloudflare adapter during `npm run dev` / `preview`) and fill in values. Plain `.env` (see `.env.example`) also works as a fallback in dev. Both files are git-ignored; never commit real values.

## 🧪 Dev site (staging) and release flow

The dev site is a **separate Cloudflare Worker** (`formo-renovation-dev`) on `https://dev.formorenovations.com`, with its own Sanity dataset (`dev`) and its own Studio (`https://formo-dev.sanity.studio`). Production (`formorenovations.com`, Worker `formo-renovation`, dataset `production`) is never touched by it.

What is different on dev (all controlled by `PUBLIC_SITE_ENV=dev`, which only the dev build sets; unset = production):

| Area            | Dev behaviour                                                                                               |
| :-------------- | :---------------------------------------------------------------------------------------------------------- |
| Crawlers        | `robots.txt` is `Disallow: /`, `X-Robots-Tag: noindex...` header on every response, `<meta name="robots">`, no sitemap, no canonical, no `llms.txt`. `scripts/harden-dev-build.mjs` fails the build if any of this is missing. |
| Brevo / email   | `/api/contact` validates and returns `{ok: true, requestId: "DEV-..."}` without calling Brevo or Sanity. No `BREVO_*` secrets exist on the dev Worker. |
| Analytics       | Google tag / Ads conversions and Ahrefs scripts are not rendered. They also stay off on localhost and any host other than `formorenovations.com`, including `astro preview`. Sentry events are tagged `environment=dev`. |
| Content         | Site and reviews form use the Sanity dataset `dev` (`PUBLIC_SANITY_DATASET`).                                |

**Commands**

| Command                    | Action                                                                  |
| :------------------------- | :---------------------------------------------------------------------- |
| `npm run build:dev`        | Build the dev site (needs the `dev` dataset to exist)                   |
| `npm run deploy:dev`       | Build and deploy the dev Worker (needs `CLOUDFLARE_API_TOKEN`)          |
| `npm run studio:dev:dev`   | Run the Studio locally against the `dev` dataset                        |
| `npm run studio:deploy:dev`| Deploy the hosted dev Studio (`formo-dev.sanity.studio`)                |
| `npm run dataset:sync-dev` | Copy Sanity content `production` → `dev` (export/import, prod is read-only). The archive is deleted afterwards. |

**Release flow**

1. Create a feature branch, open a PR into `develop`. Merging to `develop` deploys the dev site automatically (`.github/workflows/deploy-dev.yml`). To preview an unmerged branch, run that workflow manually and pick the branch.
2. The team reviews `dev.formorenovations.com`; content/schema experiments are done in the dev Studio.
3. After approval, open a PR `develop` -> `master` (or merge only the approved feature branches), then run the **Deploy** workflow (production, `master` only).
4. If the change adds Sanity schema/content: release the code first (the site falls back to `DEFAULT_*` values), run `npm run studio:deploy` for the production Studio, then fill in the content in production. Refresh dev content from production with `npm run dataset:sync-dev` (reads `production`, writes `dev`, deletes the temporary export). The dev site shows the new content after the next deploy of `develop`.

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
