import type { APIRoute } from 'astro';
import { isDevSite } from '../utils/siteEnv';

const AI_BOTS = [
	'GPTBot',
	'ClaudeBot',
	'Google-Extended',
	'Applebot-Extended',
	'CCBot',
	'Bytespider',
	'Amazonbot',
	'meta-externalagent',
	'CloudflareBrowserRenderingCrawler',
];

const getRobotsTxt = (sitemapURL: URL) => {
	const aiBotRules = AI_BOTS.map((bot) => `User-agent: ${bot}\nAllow: /`).join('\n\n');

	return `User-agent: *
Content-Signal: search=yes,ai-input=yes,ai-train=no,use=reference
Allow: /

${aiBotRules}

Sitemap: ${sitemapURL.href}
`;
};

// Dev deployment: tell every crawler (including AI bots) to stay away.
const DEV_ROBOTS_TXT = `User-agent: *
Disallow: /
`;

export const GET: APIRoute = ({ site }) => {
	if (isDevSite) {
		return new Response(DEV_ROBOTS_TXT, {
			headers: { 'Content-Type': 'text/plain; charset=utf-8' },
		});
	}
	const sitemapURL = new URL('sitemap-index.xml', site);
	return new Response(getRobotsTxt(sitemapURL), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
