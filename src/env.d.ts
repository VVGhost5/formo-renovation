/// <reference types="astro/client" />
/// <reference types="@sanity/astro/module" />

// Extend Astro's locals so middleware can mark an API error as already reported.
declare namespace App {
	interface Locals {
		sentryErrorReported?: boolean
	}
}

interface ImportMetaEnv {
	readonly MAINTENANCE_MODE: string
	readonly MAINTENANCE_SECRET: string
	readonly BREVO_API_KEY?: string
	readonly BREVO_SENDER_EMAIL?: string
	readonly PUBLIC_SENTRY_DSN?: string
	readonly PUBLIC_SENTRY_ENVIRONMENT?: string
	/** 'dev' on the dev deployment only; unset in production. */
	readonly PUBLIC_SITE_ENV?: string
	/** Sanity dataset; unset = 'production'. */
	readonly PUBLIC_SANITY_DATASET?: string
}

interface ImportMeta {
	readonly env: ImportMetaEnv
}

// Cloudflare Workers runtime env bindings (set in CF dashboard / .dev.vars locally)
declare module 'cloudflare:workers' {
	const env: {
		MAINTENANCE_MODE?: string
		MAINTENANCE_SECRET?: string
		BREVO_API_KEY?: string
		BREVO_SENDER_EMAIL?: string
		SENTRY_DSN?: string
		SENTRY_ENVIRONMENT?: string
		/** 'dev' on the dev Worker only; unset in production. */
		SITE_ENV?: string
		[key: string]: string | undefined
	}
	export { env }
}

declare module "*.vue" {
	import type {DefineComponent} from "vue";
	const component: DefineComponent<object, object, unknown>;
	export default component;
}
