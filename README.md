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

**Production (Cloudflare Workers):** these are Worker runtime bindings, not build-time values. Set them on the Worker that serves formorenovations.com (Pages environment variables are a different project and are not visible to that Worker). The contact route reads `cloudflare:workers` and, with `nodejs_compat`, `process.env`. Pushing to `master` runs the Deploy workflow (`wrangler deploy`). A Pages-only build does not update this Worker.

```sh
npx wrangler secret put BREVO_API_KEY
npx wrangler secret put BREVO_SENDER_EMAIL
```

or in the Cloudflare dashboard: Workers & Pages > the **formo-renovation Worker** (not the Pages project) > Settings > Variables and Secrets.

**Local dev:** copy `.dev.vars.example` to `.dev.vars` (read by the Cloudflare adapter during `npm run dev` / `preview`) and fill in values. Plain `.env` (see `.env.example`) also works as a fallback in dev. Both files are git-ignored; never commit real values.

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
