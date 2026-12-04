// Post-build step for the DEV deployment only.
//
// Static pages are served straight from Workers Assets and never reach our code, so
// the only way to send `X-Robots-Tag` on them is the generated `dist/client/_headers`.
// This script runs after `astro build` (CLOUDFLARE_ENV=dev PUBLIC_SITE_ENV=dev).
//
// It refuses to run for anything but the dev build so it can never touch production.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

if (process.env.PUBLIC_SITE_ENV !== 'dev') {
	console.error('[harden-dev-build] PUBLIC_SITE_ENV is not "dev". Refusing to run.')
	process.exit(1)
}

const clientDir = join(process.cwd(), 'dist', 'client')
const headersPath = join(clientDir, '_headers')
const ROBOTS_HEADER = '  X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex'

if (!existsSync(headersPath)) {
	console.error(`[harden-dev-build] ${headersPath} not found. Did the build run?`)
	process.exit(1)
}

// 1. X-Robots-Tag on every response (HTML, images, JS, robots.txt, ...).
const lines = readFileSync(headersPath, 'utf8').split('\n')
const catchAll = lines.findIndex((line) => line.trim() === '/*')
if (catchAll === -1) {
	lines.push('', '/*', ROBOTS_HEADER, '')
} else {
	lines.splice(catchAll + 1, 0, ROBOTS_HEADER)
}
writeFileSync(headersPath, lines.join('\n'))

// 2. Remove files that advertise the site to crawlers or point at production URLs.
for (const file of ['llms.txt', 'sitemap-index.xml', 'sitemap-0.xml']) {
	rmSync(join(clientDir, file), { force: true })
}

// 3. Sanity check: fail the build rather than ship an indexable dev site.
const robotsTxt = readFileSync(join(clientDir, 'robots.txt'), 'utf8')
if (!/Disallow:\s*\/\s*$/m.test(robotsTxt) || /^Allow:/m.test(robotsTxt)) {
	console.error('[harden-dev-build] robots.txt is not "Disallow: /". Aborting.')
	process.exit(1)
}
if (!readFileSync(headersPath, 'utf8').includes('X-Robots-Tag')) {
	console.error('[harden-dev-build] X-Robots-Tag missing from _headers. Aborting.')
	process.exit(1)
}

console.log('[harden-dev-build] dev build hardened: noindex header, Disallow-all robots.txt, no sitemap.')
