/** Shared Schema.org helpers for Formo Renovations */

export const SITE_URL = 'https://formorenovations.com'
export const ORG_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`
export const BRAND_NAME = 'Formo Renovations'

export type OrganizationJsonLd = {
	'@type': 'GeneralContractor'
	'@id': string
	name: string
	url: string
	logo: Record<string, unknown>
	image: string
	description: string
	telephone: string
	email: string
	areaServed: Record<string, unknown>[]
	openingHoursSpecification: Record<string, unknown>[]
	priceRange: string
	foundingDate: string
	contactPoint: Record<string, unknown>
	sameAs?: string[]
	aggregateRating?: Record<string, unknown>
}

/**
 * Service area only. Formo has no public office, so the business entity
 * has no PostalAddress and no premises coordinates — only areaServed.
 */
const AREA_SERVED = [
	{
		'@type': 'City',
		name: 'Victoria',
		sameAs: 'https://en.wikipedia.org/wiki/Victoria,_British_Columbia',
	},
	{
		'@type': 'AdministrativeArea',
		name: 'Vancouver Island',
	},
]

function isSchemaType(value: unknown, type: string): boolean {
	return Boolean(value && typeof value === 'object' && (value as Record<string, unknown>)['@type'] === type)
}

/**
 * Remove a public premises from JSON-LD before it is rendered.
 * Covers generated schema and the homepage JSON-LD stored in Sanity,
 * which overrides the generator and previously included a street address.
 */
export function stripPremisesFromJsonLd<T>(data: T): T {
	return stripPremises(data) as T
}

function stripPremises(value: unknown): unknown {
	if (Array.isArray(value)) return value.map(stripPremises)
	if (!value || typeof value !== 'object') return value
	const out: Record<string, unknown> = {}
	for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
		if (key === 'streetAddress' || key === 'postalCode') continue
		if (key === 'address' && isSchemaType(child, 'PostalAddress')) continue
		if (key === 'geo' && isSchemaType(child, 'GeoCoordinates')) continue
		out[key] = stripPremises(child)
	}
	return out
}

/** Canonical GeneralContractor entity — defined fully on the homepage, referenced by @id elsewhere. */
export function buildOrganizationJsonLd(opts?: {
	description?: string
	telephone?: string
	email?: string
	sameAs?: string[]
	reviewCount?: number
	ratingValue?: number
}): OrganizationJsonLd {
	const telephone = (opts?.telephone ?? '+16729958850').replace(/\s+/g, '')
	const email = opts?.email ?? 'info@formorenovations.com'
	const description =
		opts?.description ??
		'Premium renovation and interior finishing solutions for homes across Victoria and Vancouver Island, BC, Canada. European standards. Transparent process.'

	return {
		'@type': 'GeneralContractor',
		'@id': ORG_ID,
		name: BRAND_NAME,
		url: `${SITE_URL}/`,
		logo: {
			'@type': 'ImageObject',
			'@id': `${SITE_URL}/#logo`,
			url: `${SITE_URL}/logo.png`,
			contentUrl: `${SITE_URL}/logo.png`,
			caption: BRAND_NAME,
		},
		image: `${SITE_URL}/logo.png`,
		description,
		telephone,
		email,
		areaServed: AREA_SERVED,
		openingHoursSpecification: [
			{
				'@type': 'OpeningHoursSpecification',
				dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
				opens: '08:00',
				closes: '18:00',
			},
		],
		priceRange: '$$',
		foundingDate: '2016',
		contactPoint: {
			'@type': 'ContactPoint',
			telephone,
			email,
			contactType: 'customer service',
			areaServed: 'CA',
			availableLanguage: 'en',
			hoursAvailable: {
				'@type': 'OpeningHoursSpecification',
				dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
				opens: '08:00',
				closes: '18:00',
			},
		},
		...(opts?.sameAs?.length ? {sameAs: opts.sameAs} : {}),
		...(opts?.reviewCount && opts.reviewCount > 0
			? {
					aggregateRating: {
						'@type': 'AggregateRating',
						ratingValue: String(opts.ratingValue ?? 5.0),
						reviewCount: String(opts.reviewCount),
						bestRating: '5',
						worstRating: '1',
					},
				}
			: {}),
	}
}

/** Compact provider reference used on service (and other) pages. */
export function organizationRef() {
	return {
		'@type': 'GeneralContractor' as const,
		name: BRAND_NAME,
		'@id': ORG_ID,
	}
}

export function buildServiceJsonLd(opts: {
	serviceType: string
	pageSlug: string
	description?: string
	name?: string
}) {
	const url = `${SITE_URL}/services/${opts.pageSlug}/`
	return {
		'@context': 'https://schema.org',
		'@type': 'Service',
		name: opts.name ?? opts.serviceType,
		serviceType: opts.serviceType,
		...(opts.description ? {description: opts.description} : {}),
		provider: organizationRef(),
		areaServed: {
			'@type': 'City',
			name: 'Victoria',
			containedInPlace: {
				'@type': 'AdministrativeArea',
				name: 'British Columbia',
			},
		},
		url,
	}
}

export function serviceJsonLdString(opts: {
	serviceType: string
	pageSlug: string
	description?: string
	name?: string
}) {
	return JSON.stringify(buildServiceJsonLd(opts), null, 2)
}

// ── Page-level builders ──────────────────────────────────────────────────────

function breadcrumb(items: Array<{ name: string; item?: string }>) {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: [
			{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
			...items.map((it, i) => ({
				'@type': 'ListItem',
				position: i + 2,
				name: it.name,
				...(it.item ? { item: it.item } : {}),
			})),
		],
	}
}

/** AboutPage — used on /about-us/ */
export function buildAboutPageJsonLd(opts?: { description?: string }): object {
	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebSite',
				'@id': WEBSITE_ID,
				url: `${SITE_URL}/`,
				name: BRAND_NAME,
			},
			{
				'@type': 'AboutPage',
				'@id': `${SITE_URL}/about-us/#webpage`,
				name: 'About Formo Renovations — Our Story, Team & Values',
				description:
					opts?.description ??
					'Learn the story behind Formo Renovations — our team, values, and commitment to quality craftsmanship across Victoria and Vancouver Island, BC since 2016.',
				url: `${SITE_URL}/about-us/`,
				isPartOf: { '@id': WEBSITE_ID },
				about: { '@id': ORG_ID },
				breadcrumb: breadcrumb([{ name: 'About Us', item: `${SITE_URL}/about-us/` }]),
			},
		],
	}
}

/** CollectionPage + ItemList — used on /services/ */
export function buildServicesCollectionJsonLd(
	services: Array<{ pageSlug: string; quickName: string; lead?: string | null }>,
): object {
	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'CollectionPage',
				'@id': `${SITE_URL}/services/#webpage`,
				name: 'Our Services — Formo Renovations',
				description:
					'Full-range renovation and interior finishing services for Victoria and Vancouver Island — bathrooms, kitchens, flooring, full home renovations, and more.',
				url: `${SITE_URL}/services/`,
				isPartOf: { '@id': WEBSITE_ID },
				breadcrumb: breadcrumb([{ name: 'Services', item: `${SITE_URL}/services/` }]),
			},
			{
				'@type': 'ItemList',
				'@id': `${SITE_URL}/services/#service-list`,
				name: 'Renovation Services by Formo Renovations',
				itemListElement: services.map((svc, i) => ({
					'@type': 'ListItem',
					position: i + 1,
					name: svc.quickName,
					url: `${SITE_URL}/services/${svc.pageSlug}/`,
					...(svc.lead ? { description: svc.lead } : {}),
				})),
			},
		],
	}
}

export type PortfolioProjectLd = {
	id?: string
	name?: string | null
	description?: string | null
	location?: string | null
	/** Primary display image — used as CreativeWork.image */
	imageUrl?: string | null
	imageAlt?: string | null
	/** Before photo URL — used for ImageObject pair */
	beforeUrl?: string | null
	/** After photo URL — used for ImageObject pair */
	afterUrl?: string | null
}

/** CollectionPage + ItemList of CreativeWork — used on /portfolio/ */
export function buildPortfolioJsonLd(projects: PortfolioProjectLd[]): object {
	const workItems = projects.map((p, i) => {
		const displayName = p.name ?? p.location ?? `Project ${i + 1}`
		const item: Record<string, unknown> = {
			'@type': 'CreativeWork',
			name: displayName,
			provider: { '@id': ORG_ID, '@type': 'GeneralContractor', name: BRAND_NAME },
			...(p.description ? { description: p.description.slice(0, 300) } : {}),
			...(p.location ? { locationCreated: { '@type': 'Place', name: p.location } } : {}),
		}
		if (p.imageUrl) {
			item.image = {
				'@type': 'ImageObject',
				contentUrl: p.imageUrl,
				caption: `${displayName} — renovation by ${BRAND_NAME}`,
				creditText: BRAND_NAME,
				creator: { '@id': ORG_ID },
				...(p.imageAlt ? { name: p.imageAlt } : {}),
			}
		}
		return { '@type': 'ListItem', position: i + 1, item }
	})

	const baImageObjects = projects.flatMap((p) => {
		if (!p.beforeUrl || !p.afterUrl) return []
		const label = p.name ?? p.location ?? 'Renovation project'
		return [
			{
				'@type': 'ImageObject',
				contentUrl: p.beforeUrl,
				caption: `${label} — before renovation`,
				creditText: BRAND_NAME,
				creator: { '@id': ORG_ID },
			},
			{
				'@type': 'ImageObject',
				contentUrl: p.afterUrl,
				caption: `${label} — after renovation`,
				creditText: BRAND_NAME,
				creator: { '@id': ORG_ID },
			},
		]
	})

	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'CollectionPage',
				'@id': `${SITE_URL}/portfolio/#webpage`,
				name: 'Renovation Portfolio — Formo Projects in Victoria, BC',
				description:
					'Browse completed renovation projects across Victoria and Vancouver Island, BC — kitchens, bathrooms, living rooms, and full home transformations by Formo Renovations.',
				url: `${SITE_URL}/portfolio/`,
				isPartOf: { '@id': WEBSITE_ID },
				author: { '@id': ORG_ID },
				breadcrumb: breadcrumb([{ name: 'Portfolio', item: `${SITE_URL}/portfolio/` }]),
			},
			{
				'@type': 'ItemList',
				'@id': `${SITE_URL}/portfolio/#project-list`,
				name: 'Completed Renovation Projects — Formo Renovations',
				numberOfItems: projects.length,
				itemListElement: workItems,
			},
			...baImageObjects,
		],
	}
}

/** WebPage + AggregateRating on org — used on /reviews/ */
export function buildReviewsPageJsonLd(opts: { reviewCount: number }): object {
	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebPage',
				'@id': `${SITE_URL}/reviews/#webpage`,
				name: 'Client Reviews — Formo Renovations',
				description:
					'Read genuine client reviews from homeowners across Victoria and Vancouver Island, BC. Share your own experience with Formo Renovations.',
				url: `${SITE_URL}/reviews/`,
				isPartOf: { '@id': WEBSITE_ID },
				breadcrumb: breadcrumb([{ name: 'Reviews', item: `${SITE_URL}/reviews/` }]),
			},
			{
				'@type': 'GeneralContractor',
				'@id': ORG_ID,
				name: BRAND_NAME,
				aggregateRating: {
					'@type': 'AggregateRating',
					ratingValue: '5.0',
					reviewCount: String(opts.reviewCount > 0 ? opts.reviewCount : 8),
					bestRating: '5',
					worstRating: '1',
				},
			},
		],
	}
}

/** ContactPage — used on /contacts/ */
export function buildContactPageJsonLd(opts?: { telephone?: string; email?: string }): object {
	const telephone = (opts?.telephone ?? '+16729958850').replace(/\s+/g, '')
	const email = opts?.email ?? 'info@formorenovations.com'
	return {
		'@context': 'https://schema.org',
		'@type': 'ContactPage',
		'@id': `${SITE_URL}/contacts/#webpage`,
		name: 'Contact Us — Formo Renovations',
		description:
			'Get in touch with Formo Renovations. Free on-site consultations across Victoria and Vancouver Island, BC. Call, email, or fill in the form.',
		url: `${SITE_URL}/contacts/`,
		isPartOf: { '@id': WEBSITE_ID },
		mainEntity: {
			'@type': 'GeneralContractor',
			'@id': ORG_ID,
			name: BRAND_NAME,
			telephone,
			email,
			areaServed: AREA_SERVED,
		},
		breadcrumb: breadcrumb([{ name: 'Contact', item: `${SITE_URL}/contacts/` }]),
	}
}

/** WebPage — used on /privacy/ */
export function buildPrivacyPageJsonLd(): object {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebPage',
		'@id': `${SITE_URL}/privacy/#webpage`,
		name: 'Privacy Policy — Formo Renovations',
		description:
			'How Formo Renovations collects, uses, and protects personal information from homeowners across Victoria and Vancouver Island, BC.',
		url: `${SITE_URL}/privacy/`,
		isPartOf: { '@id': WEBSITE_ID },
		dateModified: '2026-08-19',
		breadcrumb: breadcrumb([{ name: 'Privacy Policy', item: `${SITE_URL}/privacy/` }]),
	}
}

export type DoorsServiceLd = {
	name: string
	description?: string
}

export type DoorsWorkTypeLd = {
	name: string
	description?: string
	serviceType: string
}

export type DoorsCatalogLd = {
	name: string
	serviceType: string
	services: DoorsServiceLd[]
}

export type DoorsProcessLd = {
	name: string
	description?: string
	steps: DoorsServiceLd[]
}

export type DoorsFaqLd = {
	question: string
	answer: string
}

function schemaText(value: string | undefined): string {
	return (value ?? '').replace(/\s+/g, ' ').trim()
}

function uniqueServices(services: DoorsServiceLd[]): Array<{name: string; description: string}> {
	const seen = new Set<string>()
	const unique: Array<{name: string; description: string}> = []
	for (const service of services) {
		const name = schemaText(service.name)
		if (!name || seen.has(name)) continue
		seen.add(name)
		unique.push({name, description: schemaText(service.description)})
	}
	return unique
}

function serviceOffer(service: {name: string; description: string}, serviceType: string) {
	const type = schemaText(serviceType)
	return {
		'@type': 'Offer',
		itemOffered: {
			'@type': 'Service',
			name: service.name,
			...(type ? {serviceType: type} : {}),
			...(service.description ? {description: service.description} : {}),
		},
	}
}

/** WebPage + Service — used on /services/vehicle-lockout/ */
export function buildVehicleLockoutPageJsonLd(opts: {
	name: string
	description: string
	serviceDescription?: string
	termsOfService?: string
	telephone?: string
	process: DoorsProcessLd
	faqs: DoorsFaqLd[]
	places?: string[]
}): object {
	const pageUrl = `${SITE_URL}/services/vehicle-lockout/`
	const pageId = `${pageUrl}#webpage`
	const serviceId = `${pageUrl}#service`
	const breadcrumbId = `${pageUrl}#breadcrumb`
	const processId = `${pageUrl}#process`
	const faqId = `${pageUrl}#faq`
	const digits = (opts.telephone ?? '16729958850').replace(/\D/g, '')
	const telephone = `+${digits.length === 10 ? `1${digits}` : digits}`
	const steps = uniqueServices(opts.process.steps ?? []).filter((step) => step.description)
	const faqs = (opts.faqs ?? [])
		.map((item) => ({question: schemaText(item.question), answer: schemaText(item.answer)}))
		.filter((item) => item.question && item.answer)
	const places = (opts.places ?? [])
		.map((place) => schemaText(place))
		.filter((place) => place && !place.startsWith('+'))
		.filter((place, index, all) => all.indexOf(place) === index)
		.map((name) => ({'@type': 'Place', name}))
	const areaServed = [...AREA_SERVED, ...places]
	const serviceDescription = schemaText(opts.serviceDescription) || schemaText(opts.description)
	const termsOfService = schemaText(opts.termsOfService)
	const hasPart = [
		...(steps.length ? [{'@id': processId}] : []),
		...(faqs.length ? [{'@id': faqId}] : []),
	]

	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebPage',
				'@id': pageId,
				url: pageUrl,
				name: opts.name,
				description: opts.description,
				inLanguage: 'en-CA',
				isPartOf: {'@id': WEBSITE_ID},
				about: {'@id': serviceId},
				breadcrumb: {'@id': breadcrumbId},
				mainEntity: {'@id': serviceId},
				...(hasPart.length ? {hasPart} : {}),
			},
			{
				'@type': 'BreadcrumbList',
				'@id': breadcrumbId,
				itemListElement: [
					{'@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/`},
					{'@type': 'ListItem', position: 2, name: 'Services', item: `${SITE_URL}/services/`},
					{'@type': 'ListItem', position: 3, name: 'Vehicle Lockout Assistance', item: pageUrl},
				],
			},
			{
				'@type': 'Service',
				'@id': serviceId,
				name: 'Vehicle Lockout Assistance',
				serviceType: 'Vehicle lockout assistance',
				url: pageUrl,
				description: serviceDescription,
				...(termsOfService ? {termsOfService} : {}),
				provider: organizationRef(),
				mainEntityOfPage: {'@id': pageId},
				areaServed,
				availableChannel: [
					{
						'@type': 'ServiceChannel',
						name: 'Phone',
						servicePhone: {
							'@type': 'ContactPoint',
							telephone,
							contactType: 'customer service',
							areaServed: 'CA',
							availableLanguage: 'en',
						},
						serviceUrl: pageUrl,
					},
					{
						'@type': 'ServiceChannel',
						name: 'Request a callback',
						serviceUrl: `${pageUrl}#vl-form`,
					},
				],
			},
			...(steps.length
				? [
						{
							'@type': 'HowTo',
							'@id': processId,
							name: schemaText(opts.process.name) || 'How a lockout visit works',
							...(schemaText(opts.process.description) ? {description: schemaText(opts.process.description)} : {}),
							about: {'@id': serviceId},
							isPartOf: {'@id': pageId},
							step: steps.map((step, index) => ({
								'@type': 'HowToStep',
								position: index + 1,
								name: step.name,
								text: step.description,
							})),
						},
					]
				: []),
			...(faqs.length
				? [
						{
							'@type': 'FAQPage',
							'@id': faqId,
							url: faqId,
							isPartOf: {'@id': pageId},
							mainEntity: faqs.map((item) => ({
								'@type': 'Question',
								name: item.question,
								acceptedAnswer: {
									'@type': 'Answer',
									text: item.answer,
								},
							})),
						},
					]
				: []),
		],
	}
}

/** WebPage + Service catalog — used on /services/doors/ */
export function buildDoorsPageJsonLd(opts: {
	name: string
	description: string
	workTypes?: DoorsWorkTypeLd[]
	catalogs: DoorsCatalogLd[]
	process?: DoorsProcessLd
	faqs?: DoorsFaqLd[]
	places?: string[]
	warrantyScope?: string
}): object {
	const pageUrl = `${SITE_URL}/services/doors/`
	const pageId = `${pageUrl}#webpage`
	const serviceId = `${pageUrl}#service`
	const breadcrumbId = `${pageUrl}#breadcrumb`
	const catalogId = `${pageUrl}#catalog`
	const processId = `${pageUrl}#process`

	const workTypes = uniqueServices(
		(opts.workTypes ?? []).map((work) => ({name: work.name, description: work.description})),
	).map((work) => {
		const source = (opts.workTypes ?? []).find((item) => schemaText(item.name) === work.name)
		return {...work, serviceType: schemaText(source?.serviceType)}
	})
	const serviceTypes = workTypes
		.map((work) => work.serviceType)
		.filter((type, index, all) => type && all.indexOf(type) === index)

	const workCatalog = workTypes.length
		? {
				'@type': 'OfferCatalog',
				name: 'Kinds of door work',
				itemListElement: workTypes.map((work) => serviceOffer(work, work.serviceType)),
			}
		: null

	const doorCatalogs = opts.catalogs
		.map((catalog) => {
			const name = schemaText(catalog.name)
			const services = uniqueServices(catalog.services)
			if (!name || !services.length) return null
			return {
				'@type': 'OfferCatalog',
				name,
				itemListElement: services.map((service) => serviceOffer(service, catalog.serviceType)),
			}
		})
		.filter((catalog) => catalog !== null)

	const catalogs = [...(workCatalog ? [workCatalog] : []), ...doorCatalogs]
	const workDescription = workTypes
		.map((work) => work.description)
		.filter(Boolean)
		.join(' ')
	const steps = uniqueServices(opts.process?.steps ?? []).filter((step) => step.description)
	const processName = schemaText(opts.process?.name)
	const processDescription = schemaText(opts.process?.description)
	const warrantyScope = schemaText(opts.warrantyScope)
	const faqs = (opts.faqs ?? [])
		.map((item) => ({question: schemaText(item.question), answer: schemaText(item.answer)}))
		.filter((item) => item.question && item.answer)
	const places = (opts.places ?? [])
		.map((place) => schemaText(place))
		.filter((place) => place && !place.startsWith('+'))
		.filter((place, index, all) => all.indexOf(place) === index)
		.map((name) => ({'@type': 'Place', name}))
	const areaServed = [...AREA_SERVED, ...places]

	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebPage',
				'@id': pageId,
				url: pageUrl,
				name: opts.name,
				description: opts.description,
				inLanguage: 'en-CA',
				isPartOf: {'@id': WEBSITE_ID},
				about: {'@id': serviceId},
				breadcrumb: {'@id': breadcrumbId},
				mainEntity: {'@id': serviceId},
			},
			{
				'@type': 'BreadcrumbList',
				'@id': breadcrumbId,
				itemListElement: [
					{'@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/`},
					{'@type': 'ListItem', position: 2, name: 'Services', item: `${SITE_URL}/services/`},
					{'@type': 'ListItem', position: 3, name: 'Doors', item: pageUrl},
				],
			},
			{
				'@type': 'Service',
				'@id': serviceId,
				name: 'Door repair and installation in Victoria, BC',
				...(serviceTypes.length === 1
					? {serviceType: serviceTypes[0]}
					: serviceTypes.length > 1
						? {serviceType: serviceTypes}
						: {}),
				url: pageUrl,
				description: schemaText(opts.description) || workDescription,
				...(warrantyScope ? {termsOfService: warrantyScope} : {}),
				provider: organizationRef(),
				areaServed,
				audience: [
					{'@type': 'PeopleAudience', audienceType: 'Homeowners'},
					{
						'@type': 'BusinessAudience',
						audienceType: 'Commercial and industrial property owners',
					},
				],
				...(catalogs.length ? {hasOfferCatalog: {'@id': catalogId}} : {}),
			},
			...(catalogs.length
				? [
						{
							'@type': 'OfferCatalog',
							'@id': catalogId,
							name: 'Door services',
							itemListElement: catalogs,
						},
					]
				: []),
			...(steps.length
				? [
						{
							'@type': 'HowTo',
							'@id': processId,
							name: processName || 'How door repair, installation and replacement works',
							...(processDescription ? {description: processDescription} : {}),
							about: {'@id': serviceId},
							isPartOf: {'@id': pageId},
							step: steps.map((step, index) => ({
								'@type': 'HowToStep',
								position: index + 1,
								name: step.name,
								text: step.description,
							})),
						},
					]
				: []),
			...(faqs.length
				? [
						{
							'@type': 'FAQPage',
							'@id': `${pageUrl}#faq`,
							url: `${pageUrl}#faq`,
							isPartOf: {'@id': pageId},
							mainEntity: faqs.map((item) => ({
								'@type': 'Question',
								name: item.question,
								acceptedAnswer: {
									'@type': 'Answer',
									text: item.answer,
								},
							})),
						},
					]
				: []),
		],
	}
}
