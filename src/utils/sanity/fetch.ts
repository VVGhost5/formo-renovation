/// <reference types="@sanity/astro/module" />
import {sanityClient} from 'sanity:client'
import {defineQuery} from 'groq'
import {urlForImage} from './image'
import {
	categoryLabel,
	normalizeCategories,
	projectMatchesCategory,
	isPortfolioCategory,
	PORTFOLIO_CATEGORY_OPTIONS,
	type PortfolioCategory,
} from './categories'
import {servicePageSlug, DEFAULT_SERVICE_PORTFOLIO_CATEGORIES} from './serviceSlug'
import type {ServiceOrderRef} from './serviceOrder'
import {alignTimingCopy, FORM_RESPONSE_NOTE} from '../responseTimes'
import {
	DEFAULT_ABOUT_PAGE,
	DEFAULT_CONTACTS_PAGE,
	DEFAULT_DOORS_PAGE,
	DEFAULT_REVIEWS_PAGE,
	DEFAULT_HERO,
	DEFAULT_HOME_ABOUT,
	DEFAULT_HOME_BEFORE_AFTER_BANNER,
	DEFAULT_HOME_CONTACT,
	DEFAULT_HOME_NUMBERS,
	DEFAULT_HOME_PORTFOLIO,
	DEFAULT_HOME_PRICING,
	DEFAULT_HOME_PROCESS,
	DEFAULT_HOME_SERVICES,
	DEFAULT_PORTFOLIO_PAGE,
	DEFAULT_SERVICES,
	DEFAULT_SERVICES_PAGE,
	DEFAULT_SERVICE_PAGE_HERO,
	DEFAULT_SITE_SETTINGS,
	DEFAULT_PAGE_SEO,
} from './defaults'
import type {
	AboutPageContent,
	AboutRow,
	BeforeAfterSlide,
	CertBadge,
	ContactsPageContent,
	DoorsCard,
	DoorsHighlight,
	DoorsOverviewItem,
	DoorsPageContent,
	DoorsProofStat,
	DoorsStep,
	FaqItem,
	GuaranteeCard,
	HomeAboutContent,
	Stat,
	HomeBeforeAfterBannerContent,
	HomeContactContent,
	HomeNumbersContent,
	HomePageContent,
	HomePortfolioContent,
	HomePricingContent,
	HomeProcessContent,
	HomeServicesContent,
	HeroContent,
	PageSeo,
	PricingHintCard,
	PortfolioPageContent,
	PortfolioProject,
	PortfolioSlide,
	Review,
	ReviewsPageContent,
	ServiceDetail,
	ServicePageContent,
	ServicePageHeroContent,
	ServiceProcessStep,
	ServicesPageContent,
	SiteMetadataPageKey,
	SiteSettingsContent,
	TeamMember,
	TestimonialSlide,
	TimelineItem,
	ValueCard,
	WhyRow,
} from './types'

const str = (v?: string | null, fallback = '') => (v?.trim() ? v.trim() : fallback)
const shown = (value: unknown, fallback = true) => (typeof value === 'boolean' ? value : fallback)
const HERO_LOCATION_EYEBROW = 'Greater Victoria BC'
const LEGACY_HERO_LOCATIONS = new Set([
	'Victoria & Vancouver Island',
	'Victoria & Vancouver Island, BC',
])

function heroLocationEyebrow(value: string): string {
	return LEGACY_HERO_LOCATIONS.has(value) ? HERO_LOCATION_EYEBROW : value
}
const HIDDEN_SERVICE_META = /starting\s*from/i

// ── Queries ─────────────────────────────────────────────────────────────────

const HERO_Q = defineQuery(`coalesce(*[_id == "hero"][0], *[_type == "hero"][0]){
  "isShowed": coalesce(isShowed, true),
  locationLabel, titleLine1, description,
  primaryCtaLabel, secondaryCtaLabel, formTitle, formSubtext, formNote,
  nameLabel, namePlaceholder, phoneLabel, phonePlaceholder,
  emailLabel, emailPlaceholder, propertyAddressLabel, propertyAddressPlaceholder,
  messageLabel, messagePlaceholder,
  backgroundImage{ asset, alt }
}`)

const SITE_Q = defineQuery(`*[_id == "siteSettings"][0]{
  "testimonialsIsShowed": coalesce(testimonialsIsShowed, true),
  testimonialsBackground{ asset, alt },
  footerDescription, phone, workingHours, email, emailNote, notificationEmail,
  whatsapp, whatsappNote, serviceArea, serviceAreaNote,
  instagramUrl, facebookUrl, houzzUrl, homestarsUrl, formPrivacyNotice,
  quickNameLabel, quickNamePlaceholder, quickEmailLabel, quickEmailPlaceholder,
  quickPhoneLabel, quickPhonePlaceholder, quickPropertyAddressLabel, quickPropertyAddressPlaceholder,
  quickMessageLabel, quickMessagePlaceholder
}`)

const NUMBERS_Q = defineQuery(`*[_id == "homeNumbers"][0]{
  "isShowed": coalesce(isShowed, true), eyebrow, headline, stats
}`)

const SERVICES_HOME_Q = defineQuery(`*[_id == "homeServices"][0]{
  "isShowed": coalesce(isShowed, true),
  eyebrow, title, titleAccent,
  cards[]{ name, link, image{ asset, alt } }
}`)

const ABOUT_HOME_Q = defineQuery(`*[_id == "homeAbout"][0]{
  "isShowed": coalesce(isShowed, true),
  eyebrow, headline, headlineEmphasis, heroDescription, heroCtaLabel, heroCtaLink,
  heroImage{ asset, alt },
  rows[]{
    label, headingBefore, headingEmphasis, paragraphs, pills, reverse, imageAlt,
    image{ asset, alt }
  }
}`)

const PORTFOLIO_HOME_Q = defineQuery(`*[_id == "homePortfolio"][0]{
  "isShowed": coalesce(isShowed, true),
  eyebrow, headline, headlineEmphasis, description, ctaLabel, ctaLink, useFeaturedProjects,
  heroImage{ asset, alt },
  cards[]{ tag, title, meta, image{ asset, alt } }
}`)

const PROCESS_Q = defineQuery(`*[_id == "homeProcess"][0]{
  "isShowed": coalesce(isShowed, true),
  eyebrow, headline, headlineEmphasis, description, ctaLabel,
  heroImage{ asset, alt },
  steps[]{ title, description }
}`)

const PRICING_Q = defineQuery(`*[_id == "homePricing"][0]{
  "isShowed": coalesce(isShowed, true),
  eyebrow, headline, headlineEmphasis, heroDescription, heroCtaLabel,
  heroImage{ asset, alt },
  introTitle, introText,
  factors[]{ num, title, description },
  ctaLabel, ctaTitle, ctaSubtext, ctaPrimaryLabel, ctaSecondaryLabel
}`)

const CONTACT_HOME_Q = defineQuery(`*[_id == "homeContact"][0]{
  "isShowed": coalesce(isShowed, true),
  eyebrow, headline, headlineEmphasis, lead, ctaLabel, formTitle, formSubtext,
  firstNameLabel, firstNamePlaceholder, lastNameLabel, lastNamePlaceholder,
  emailLabel, emailPlaceholder, phoneLabel, phonePlaceholder,
  propertyAddressLabel, propertyAddressPlaceholder,
  serviceLabel, servicePlaceholder, messageLabel, messagePlaceholder,
  photo{ asset, alt }, photoAlt
}`)

const HOME_BEFORE_AFTER_BANNER_Q = defineQuery(`*[_id == "homeBeforeAfter"][0]{
  "isShowed": coalesce(isShowed, true),
  eyebrow, headline, headlineEmphasis, description, ctaLabel,
  heroBackground{ asset, alt }
}`)

const SORT_ORDER = `select(defined(sortOrder) && sortOrder > 0 => sortOrder, 9999)`

const TESTIMONIALS_Q = defineQuery(`*[_type == "testimonial"] | order(${SORT_ORDER} asc, _createdAt asc){
  name, meta, quote, initial, rating
}`)

const BEFORE_AFTER_Q = defineQuery(`*[_type == "beforeAfterProject"] | order(${SORT_ORDER} asc, _createdAt asc){
  name, location, duration, year,
  beforeImage{ asset, alt }, afterImage{ asset, alt }
}`)

const PORTFOLIO_PROJECTS_Q = defineQuery(`*[_type == "portfolioProject"] | order(${SORT_ORDER} asc, _createdAt asc){
  "id": slug.current, "sortOrder": ${SORT_ORDER}, num, category, name, tags, location, duration, year, description,
  specs[]{ key, val },
  gallery[]{ alt, title, asset },
  beforeImage{ asset, alt, title }, afterImage{ asset, alt, title },
  homeMeta, _createdAt
}`)

const SVC_HERO_Q = defineQuery(`*[_id == "servicesHero"][0]{
  "heroIsShowed": coalesce(isShowed, true),
  "listIsShowed": coalesce(listIsShowed, true),
  locationLabel, titleBefore, titleEmphasis, description,
  primaryCtaLabel, primaryCtaLink, secondaryCtaLabel, secondaryCtaLink,
  heroImage{ asset, alt }
}`)

const SVC_PROCESS_Q = defineQuery(`*[_id == "servicesProcess"][0]{
  "processIsShowed": coalesce(isShowed, true),
  "processEyebrow": eyebrow,
  "processHeadline": headline,
  "processHeadlineEmphasis": headlineEmphasis,
  "processDescription": description,
  "processHeroBackground": heroBackground{ asset, alt },
  "processSteps": steps[]{ icon, title, body }
}`)

const SVC_PRICING_Q = defineQuery(`*[_id == "servicesPricing"][0]{
  "pricingIsShowed": coalesce(isShowed, true),
  "pricingEyebrow": eyebrow,
  "pricingHeadline": headline,
  "pricingHeadlineEmphasis": headlineEmphasis,
  "pricingBody": body,
  "pricingCards": cards[]{ icon, title, body }
}`)

const SVC_FAQ_Q = defineQuery(`*[_id == "servicesFaq"][0]{
  "faqIsShowed": coalesce(isShowed, true),
  "faqEyebrow": eyebrow,
  "faqTitle": title,
  "faqTitleEmphasis": titleEmphasis,
  "faqSub": sub,
  "faqItems": items[]{ question, answer }
}`)

const SERVICE_PAGE_HERO_Q = defineQuery(`*[_id == "servicePageHero"][0]{
  "isShowed": coalesce(isShowed, true),
  locationLabel,
  primaryCtaLabel, primaryCtaLink,
  secondaryCtaLabel, secondaryCtaLink
}`)

const PORTFOLIO_PAGE_Q = defineQuery(`*[_id == "portfolioPage"][0]{
  locationLabel, titleBefore, titleEmphasis, description,
  primaryCtaLabel, primaryCtaLink, secondaryCtaLabel, secondaryCtaLink,
  heroImage{ asset, alt }, stats
}`)

const ABT_HERO_Q = defineQuery(`*[_id == "aboutHero"][0]{
  "heroIsShowed": coalesce(isShowed, true),
  locationLabel, titleBefore, titleEmphasis, description,
  primaryCtaLabel, primaryCtaLink, secondaryCtaLabel, secondaryCtaLink,
  heroImage{ asset, alt }
}`)

const ABT_FOUNDER_Q = defineQuery(`*[_id == "aboutFounder"][0]{
  "founderCardIsShowed": coalesce(isShowed, false),
  "founderInitial": initial,
  "founderName": name,
  "founderRole": role,
  "founderQuote": quote,
  "founderStats": stats
}`)

const ABT_WHO_Q = defineQuery(`*[_id == "aboutWho"][0]{
  "whoIsShowed": coalesce(isShowed, true),
  "whoEyebrow": eyebrow,
  "whoHeadline": headline,
  "whoHeadlineEmphasis": headlineEmphasis,
  "whoLead": lead,
  "whoBody": body,
  "whoPills": pills,
  "whoCtaLabel": ctaLabel,
  "whoCtaLink": ctaLink
}`)

const ABT_STORY_Q = defineQuery(`*[_id == "aboutStory"][0]{
  "storyIsShowed": coalesce(isShowed, false),
  "storyEyebrow": eyebrow,
  "storyHeadline": headline,
  "storyHeadlineEmphasis": headlineEmphasis,
  "storyLead": lead,
  timeline[]{ year, title, text, highlight }
}`)

const ABT_VALUES_Q = defineQuery(`*[_id == "aboutValues"][0]{
  "valuesIsShowed": coalesce(isShowed, true),
  "valuesEyebrow": eyebrow,
  "valuesHeadline": headline,
  "valuesHeadlineEmphasis": headlineEmphasis,
  "valuesDescription": description,
  "valuesHeroBackground": heroBackground{ asset, alt },
  "valueCards": cards[]{ icon, num, title, body }
}`)

const ABT_TEAM_Q = defineQuery(`*[_id == "aboutTeam"][0]{
  "teamIsShowed": coalesce(isShowed, false),
  "teamEyebrow": eyebrow,
  "teamHeadline": headline,
  "teamHeadlineEmphasis": headlineEmphasis,
  "teamDescription": description,
  "teamMembers": members[]{ name, role, bio, photo{ asset, alt } }
}`)

const ABT_WHY_Q = defineQuery(`*[_id == "aboutWhy"][0]{
  "whyIsShowed": coalesce(isShowed, true),
  "whyEyebrow": eyebrow,
  "whyBannerHeadline": bannerHeadline,
  "whyBannerHeadlineEmphasis": bannerHeadlineEmphasis,
  "whyBannerDescription": bannerDescription,
  "whyBannerBackground": bannerBackground{ asset, alt },
  "whyRows": rows[]{ num, label, title, body, pills, imageAlt, image{ asset, alt } }
}`)

const ABT_CERT_Q = defineQuery(`*[_id == "aboutCert"][0]{
  "certIsShowed": coalesce(isShowed, true),
  "certEyebrow": eyebrow,
  "certHeadline": headline,
  "certHeadlineEmphasis": headlineEmphasis,
  "certDescription": description,
  "certBadges": badges[]{ icon, name },
  guaranteeCards[]{ icon, title, text }
}`)

const CONTACTS_PAGE_Q = defineQuery(`*[_id == "contactsPage"][0]{
  eyebrow, titleBefore, titleEmphasis, description, heroImage{ asset, alt },
  formEyebrow, formTitleBefore, formTitleEmphasis, formSubtext,
  firstNameLabel, firstNamePlaceholder, lastNameLabel, lastNamePlaceholder,
  emailLabel, emailPlaceholder, phoneLabel, phonePlaceholder,
  locationLabel, locationPlaceholder, propertyAddressLabel, propertyAddressPlaceholder,
  servicesLabel, budgetLabel,
  startDateLabel, startDatePlaceholder, messageLabel, messagePlaceholder,
  sourceLabel, sourcePlaceholder
}`)

const DOORS_CARD_FIELDS = `title, description, imageKey`
const DOORS_PAGE_Q = defineQuery(`*[_id == "doorsPage"][0]{
  pageSeo{ title, description, ogImage{ asset, alt }, jsonLd },
  heroEyebrow, heroTitleBefore, heroTitleEmphasis, heroSubtitle,
  heroPrimaryCtaLabel, heroSecondaryCtaLabel, heroImageAlt, heroCaption,
  highlightCards[]{ title, description, icon, target, cta },
  overviewEyebrow, overviewTitle,
  overviewItems[]{ id, title, description, imageKey, items },
  areasEyebrow, areasTitle, areasBody, serviceAreas,
  whyEyebrow, whyTitle,
  whyPoints[]{ title, description },
  faqEyebrow, faqTitle, faqTitleEmphasis, faqSub,
  faqItems[]{ question, answer },
  estimateEyebrow, estimateTitle, estimateLead, estimateSubmitLabel,
  estimateNameLabel, estimateNamePlaceholder, estimateEmailLabel, estimateEmailPlaceholder,
  estimatePhoneLabel, estimatePhonePlaceholder, estimateServiceLabel, estimateServicePlaceholder,
  estimateMessageLabel, estimateMessagePlaceholder,
  residentialEyebrow, residentialTitleBefore, residentialTitleEmphasis, residentialLead,
  catalogResidentialLabel, catalogCommercialLabel, catalogRepairsLabel,
  residentialWideAlt, residentialWideCaption,
  residentialCards[]{ ${DOORS_CARD_FIELDS} },
  commercialEyebrow, commercialTitleBefore, commercialTitleEmphasis, commercialLead,
  commercialCtaLabel, commercialCtaService, commercialImageAlt,
  commercialCards[]{ ${DOORS_CARD_FIELDS} },
  repairsEyebrow, repairsTitleBefore, repairsTitleEmphasis, repairsLead,
  repairCards[]{ ${DOORS_CARD_FIELDS} },
  emergencyEyebrow, emergencyTitle, emergencyLead, emergencyCtaLabel, emergencyService,
  processEyebrow, processTitleBefore, processTitleEmphasis, processLead,
  processSteps[]{ title, description },
  proofStats[]{ value, label },
  proofLinkLabel, proofLinkHref
}`)

const REVIEWS_PAGE_Q = defineQuery(`*[_id == "reviewsPage"][0]{
  heroImage{ asset, alt }
}`)

const SERVICE_ORDER_Q = defineQuery(`*[_id == "servicesOrder"][0]{
  "items": items[]->{
    _id,
    _type
  }
}`)

const REVIEWS_Q = defineQuery(`*[_type == "review" && approved == true] | order(_createdAt desc){
  _id, name, location, service, rating, comment, approved, _createdAt
}`)

const SERVICES_LIST_Q = defineQuery(`*[_type == "service"] | order(${SORT_ORDER} asc, _createdAt asc){
  _id,
  "id": slug.current,
  "pageSlug": pageSlug.current,
  num, icon, stripName, quickName, quickSub,
  eyebrow, title, lead,
  includes,
  meta[]{ key, val },
  image{ asset, alt }, imageAlt
}`)

const SERVICE_PAGE_FIELDS = `
  "id": slug.current,
  "pageSlug": pageSlug.current,
  num, icon, stripName, quickName, quickSub,
  eyebrow, title, lead,
  includes,
  meta[]{ key, val },
  image{ asset, alt }, imageAlt,
  "heroIsShowed": coalesce(heroIsShowed, true),
  heroEyebrow, heroTitleBefore, heroTitleEmphasis, heroDescription,
  heroImage{ asset, alt },
  "detailIsShowed": coalesce(detailIsShowed, true),
  "portfolioIsShowed": coalesce(portfolioIsShowed, true),
  portfolioEyebrow, portfolioTitle, portfolioTitleEmphasis, portfolioDescription,
  portfolioCategories,
  "faqIsShowed": coalesce(faqIsShowed, false),
  faqEyebrow, faqTitle, faqTitleEmphasis, faqSub,
  faqItems[]{ question, answer },
  pageSeo{ title, description, ogImage{ asset, alt }, jsonLd }
`

const SERVICE_BY_PAGE_SLUG_Q = defineQuery(`*[_type == "service" && (
  pageSlug.current == $slug ||
  (!defined(pageSlug.current) && slug.current == $fallbackId)
)][0]{ ${SERVICE_PAGE_FIELDS} }`)

const ALL_SERVICE_PAGES_Q = defineQuery(`*[_type == "service"] | order(${SORT_ORDER} asc, _createdAt asc){
  ${SERVICE_PAGE_FIELDS}
}`)

const PAGE_SEO_FIELDS = `title, description, ogImage{ asset, alt }, jsonLd`

const METADATA_Q = defineQuery(`*[_id == "metaData"][0]{
  defaultOgImage{ asset, alt },
  home{ ${PAGE_SEO_FIELDS} },
  aboutUs{ ${PAGE_SEO_FIELDS} },
  services{ ${PAGE_SEO_FIELDS} },
  portfolio{ ${PAGE_SEO_FIELDS} },
  reviews{ ${PAGE_SEO_FIELDS} },
  contacts{ ${PAGE_SEO_FIELDS} }
}`)

// ── Mappers ─────────────────────────────────────────────────────────────────

export function mapHero(doc: Record<string, unknown> | null): HeroContent {
	if (!doc) return DEFAULT_HERO
	const d = doc as HeroContent & {backgroundImage?: {alt?: string}}
	const alt = str((d.backgroundImage as {alt?: string})?.alt)
	return {
		isShowed: shown((d as {isShowed?: boolean}).isShowed, DEFAULT_HERO.isShowed),
		locationLabel: heroLocationEyebrow(str(d.locationLabel as string)),
		titleLine1: str(d.titleLine1 as string),
		description: str(d.description as string),
		primaryCtaLabel: str(d.primaryCtaLabel as string),
		secondaryCtaLabel: str(d.secondaryCtaLabel as string),
		formTitle: str(d.formTitle as string),
		formSubtext: alignTimingCopy(str(d.formSubtext as string)),
		formNote: alignTimingCopy(str(d.formNote as string)),
		nameLabel: str(d.nameLabel, DEFAULT_HERO.nameLabel),
		namePlaceholder: str(d.namePlaceholder, DEFAULT_HERO.namePlaceholder),
		phoneLabel: str(d.phoneLabel, DEFAULT_HERO.phoneLabel),
		phonePlaceholder: str(d.phonePlaceholder, DEFAULT_HERO.phonePlaceholder),
		emailLabel: str(d.emailLabel, DEFAULT_HERO.emailLabel),
		emailPlaceholder: str(d.emailPlaceholder, DEFAULT_HERO.emailPlaceholder),
		propertyAddressLabel: str(d.propertyAddressLabel, DEFAULT_HERO.propertyAddressLabel),
		propertyAddressPlaceholder: str(d.propertyAddressPlaceholder, DEFAULT_HERO.propertyAddressPlaceholder),
		messageLabel: str(d.messageLabel, DEFAULT_HERO.messageLabel),
		messagePlaceholder: str(d.messagePlaceholder, DEFAULT_HERO.messagePlaceholder),
		backgroundImageUrl: urlForImage(d.backgroundImage as never) ?? '',
		backgroundImageAlt: alt || null,
	}
}

export function mapSiteSettings(doc: Record<string, unknown> | null): SiteSettingsContent {
	if (!doc) return DEFAULT_SITE_SETTINGS
	const d = doc as SiteSettingsContent & {
		testimonialsBackground?: {alt?: string}
		quickNameLabel?: string
		quickNamePlaceholder?: string
		quickEmailLabel?: string
		quickEmailPlaceholder?: string
		quickPhoneLabel?: string
		quickPhonePlaceholder?: string
		quickPropertyAddressLabel?: string
		quickPropertyAddressPlaceholder?: string
		quickMessageLabel?: string
		quickMessagePlaceholder?: string
	}
	const testiAlt = str((d.testimonialsBackground as {alt?: string} | undefined)?.alt)
	return {
		testimonialsIsShowed: shown((d as {testimonialsIsShowed?: boolean}).testimonialsIsShowed, DEFAULT_SITE_SETTINGS.testimonialsIsShowed),
		testimonialsBackgroundUrl: urlForImage(d.testimonialsBackground as never, 1920) ?? '',
		testimonialsBackgroundAlt: testiAlt || null,
		footerDescription: str(d.footerDescription),
		phone: str(d.phone),
		workingHours: str(d.workingHours, DEFAULT_SITE_SETTINGS.workingHours),
		email: str(d.email),
		emailNote: alignTimingCopy(str(d.emailNote, FORM_RESPONSE_NOTE)),
		notificationEmail: str(d.notificationEmail),
		whatsapp: str(d.whatsapp),
		whatsappNote: str(d.whatsappNote),
		serviceArea: str(d.serviceArea),
		serviceAreaNote: str(d.serviceAreaNote),
		instagramUrl: str(d.instagramUrl),
		facebookUrl: str(d.facebookUrl),
		houzzUrl: str(d.houzzUrl),
		homestarsUrl: str(d.homestarsUrl),
		formPrivacyNotice: str(d.formPrivacyNotice, DEFAULT_SITE_SETTINGS.formPrivacyNotice),
		quickForm: {
			nameLabel: str(d.quickNameLabel, DEFAULT_SITE_SETTINGS.quickForm.nameLabel),
			namePlaceholder: str(d.quickNamePlaceholder, DEFAULT_SITE_SETTINGS.quickForm.namePlaceholder),
			emailLabel: str(d.quickEmailLabel, DEFAULT_SITE_SETTINGS.quickForm.emailLabel),
			emailPlaceholder: str(d.quickEmailPlaceholder, DEFAULT_SITE_SETTINGS.quickForm.emailPlaceholder),
			phoneLabel: str(d.quickPhoneLabel, DEFAULT_SITE_SETTINGS.quickForm.phoneLabel),
			phonePlaceholder: str(d.quickPhonePlaceholder, DEFAULT_SITE_SETTINGS.quickForm.phonePlaceholder),
			propertyAddressLabel: str(d.quickPropertyAddressLabel, DEFAULT_SITE_SETTINGS.quickForm.propertyAddressLabel),
			propertyAddressPlaceholder: str(d.quickPropertyAddressPlaceholder, DEFAULT_SITE_SETTINGS.quickForm.propertyAddressPlaceholder),
			messageLabel: str(d.quickMessageLabel, DEFAULT_SITE_SETTINGS.quickForm.messageLabel),
			messagePlaceholder: str(d.quickMessagePlaceholder, DEFAULT_SITE_SETTINGS.quickForm.messagePlaceholder),
		},
	}
}

function mapStats(raw: {value?: string; suffix?: string; label?: string}[] | undefined): Stat[] {
	return (raw ?? [])
		.filter((s) => s?.value && s?.label)
		.map((s) => ({
			value: str(s.value),
			suffix: str(s.suffix),
			label: str(s.label),
		}))
}

export function mapHomeNumbers(doc: Record<string, unknown> | null): HomeNumbersContent {
	if (!doc) return DEFAULT_HOME_NUMBERS
	const d = doc as HomeNumbersContent
	return {
		isShowed: shown((d as {isShowed?: boolean}).isShowed, DEFAULT_HOME_NUMBERS.isShowed),
		eyebrow: str(d.eyebrow),
		headline: str(d.headline),
		stats: mapStats(d.stats as never),
	}
}

export function mapHomeServices(doc: Record<string, unknown> | null): HomeServicesContent {
	if (!doc) return DEFAULT_HOME_SERVICES
	const d = doc as {eyebrow?: string; title?: string; titleAccent?: string; cards?: {name?: string; link?: string; image?: unknown}[]}
	const cards = (d.cards ?? [])
		.map((c) => ({
			name: str(c.name),
			link: str(c.link),
			imageUrl: urlForImage(c.image as never, 800) ?? '',
		}))
		.filter((c) => c.name && c.imageUrl)
	return {
		isShowed: shown((d as {isShowed?: boolean}).isShowed, DEFAULT_HOME_SERVICES.isShowed),
		eyebrow: str(d.eyebrow),
		title: str(d.title),
		titleAccent: str(d.titleAccent),
		cards,
	}
}

export function mapHomeAbout(doc: Record<string, unknown> | null): HomeAboutContent {
	if (!doc) return DEFAULT_HOME_ABOUT
	const d = doc as HomeAboutContent & {rows?: AboutRow[]; heroImage?: unknown}
	const rows = (d.rows as AboutRow[] | undefined)?.map((r) => {
		const img = (r as AboutRow & {image?: unknown}).image
		return {
			label: str(r.label),
			headingBefore: str(r.headingBefore),
			headingEmphasis: str(r.headingEmphasis),
			paragraphs: (r.paragraphs ?? []).filter(Boolean),
			pills: (r.pills ?? []).filter(Boolean),
			imageUrl: urlForImage(img as never, 1000) ?? '',
			imageAlt: str(r.imageAlt),
			reverse: Boolean(r.reverse),
		}
	})
	return {
		isShowed: shown((d as {isShowed?: boolean}).isShowed, DEFAULT_HOME_ABOUT.isShowed),
		eyebrow: str(d.eyebrow),
		headline: str(d.headline),
		headlineEmphasis: str(d.headlineEmphasis),
		heroDescription: str(d.heroDescription),
		heroCtaLabel: str(d.heroCtaLabel),
		heroCtaLink: str(d.heroCtaLink),
		heroImageUrl: urlForImage(d.heroImage as never) ?? '',
		rows: rows ?? [],
	}
}

export function mapHomePortfolio(
	doc: Record<string, unknown> | null,
	featured: PortfolioSlide[],
): HomePortfolioContent {
	if (!doc) return {...DEFAULT_HOME_PORTFOLIO, projects: featured}
	const d = doc as HomePortfolioContent & {useFeaturedProjects?: boolean; cards?: PortfolioSlide[]; heroImage?: unknown}
	const manual = (d.cards ?? [])
		.map((c) => ({
			tag: str((c as PortfolioSlide).tag),
			title: str((c as PortfolioSlide).title),
			meta: str((c as PortfolioSlide).meta),
			imageUrl: urlForImage((c as {image?: unknown}).image as never, 900) ?? '',
		}))
		.filter((c) => c.title && c.imageUrl)
	const projects =
		d.useFeaturedProjects !== false && featured.length
			? featured
			: manual
	return {
		isShowed: shown((d as {isShowed?: boolean}).isShowed, DEFAULT_HOME_PORTFOLIO.isShowed),
		eyebrow: str(d.eyebrow),
		headline: str(d.headline),
		headlineEmphasis: str(d.headlineEmphasis),
		description: str(d.description),
		ctaLabel: str(d.ctaLabel),
		ctaLink: str(d.ctaLink),
		heroImageUrl: urlForImage(d.heroImage as never) ?? '',
		projects,
	}
}

export function mapHomeProcess(doc: Record<string, unknown> | null): HomeProcessContent {
	if (!doc) return DEFAULT_HOME_PROCESS
	const d = doc as HomeProcessContent & {heroImage?: unknown; steps?: HomeProcessContent['steps']}
	const steps = (d.steps ?? [])
		.filter((s) => s?.title)
		.map((s) => ({
			title: str(s.title),
			description: alignTimingCopy(str(s.description)),
		}))
	return {
		isShowed: shown((d as {isShowed?: boolean}).isShowed, DEFAULT_HOME_PROCESS.isShowed),
		eyebrow: str(d.eyebrow),
		headline: str(d.headline),
		headlineEmphasis: str(d.headlineEmphasis),
		description: str(d.description),
		ctaLabel: str(d.ctaLabel),
		heroImageUrl: urlForImage(d.heroImage as never) ?? '',
		steps,
	}
}

export function mapHomePricing(doc: Record<string, unknown> | null): HomePricingContent {
	if (!doc) return DEFAULT_HOME_PRICING
	const d = doc as HomePricingContent & {heroImage?: unknown; factors?: HomePricingContent['factors']}
	const factors = (d.factors ?? [])
		.filter((f) => f?.title)
		.map((f) => ({
			num: str(f.num),
			title: str(f.title),
			description: str(f.description),
		}))
	return {
		isShowed: shown((d as {isShowed?: boolean}).isShowed, DEFAULT_HOME_PRICING.isShowed),
		eyebrow: str(d.eyebrow),
		headline: str(d.headline),
		headlineEmphasis: str(d.headlineEmphasis),
		heroDescription: str(d.heroDescription),
		heroCtaLabel: str(d.heroCtaLabel),
		heroImageUrl: urlForImage(d.heroImage as never) ?? '',
		introTitle: str(d.introTitle),
		introText: str(d.introText),
		factors,
		ctaLabel: str(d.ctaLabel),
		ctaTitle: str(d.ctaTitle),
		ctaSubtext: alignTimingCopy(str(d.ctaSubtext)),
		ctaPrimaryLabel: str(d.ctaPrimaryLabel),
		ctaSecondaryLabel: str(d.ctaSecondaryLabel),
	}
}

export function mapHomeContact(doc: Record<string, unknown> | null): HomeContactContent {
	if (!doc) return DEFAULT_HOME_CONTACT
	const d = doc as HomeContactContent & {photo?: unknown}
	return {
		isShowed: shown((d as {isShowed?: boolean}).isShowed, DEFAULT_HOME_CONTACT.isShowed),
		eyebrow: str(d.eyebrow),
		headline: str(d.headline),
		headlineEmphasis: str(d.headlineEmphasis),
		lead: str(d.lead),
		ctaLabel: str(d.ctaLabel),
		formTitle: str(d.formTitle),
		formSubtext: alignTimingCopy(str(d.formSubtext)),
		firstNameLabel: str(d.firstNameLabel, DEFAULT_HOME_CONTACT.firstNameLabel),
		firstNamePlaceholder: str(d.firstNamePlaceholder, DEFAULT_HOME_CONTACT.firstNamePlaceholder),
		lastNameLabel: str(d.lastNameLabel, DEFAULT_HOME_CONTACT.lastNameLabel),
		lastNamePlaceholder: str(d.lastNamePlaceholder, DEFAULT_HOME_CONTACT.lastNamePlaceholder),
		emailLabel: str(d.emailLabel, DEFAULT_HOME_CONTACT.emailLabel),
		emailPlaceholder: str(d.emailPlaceholder, DEFAULT_HOME_CONTACT.emailPlaceholder),
		phoneLabel: str(d.phoneLabel, DEFAULT_HOME_CONTACT.phoneLabel),
		phonePlaceholder: str(d.phonePlaceholder, DEFAULT_HOME_CONTACT.phonePlaceholder),
		propertyAddressLabel: str(d.propertyAddressLabel, DEFAULT_HOME_CONTACT.propertyAddressLabel),
		propertyAddressPlaceholder: str(d.propertyAddressPlaceholder, DEFAULT_HOME_CONTACT.propertyAddressPlaceholder),
		serviceLabel: str(d.serviceLabel, DEFAULT_HOME_CONTACT.serviceLabel),
		servicePlaceholder: str(d.servicePlaceholder, DEFAULT_HOME_CONTACT.servicePlaceholder),
		messageLabel: str(d.messageLabel, DEFAULT_HOME_CONTACT.messageLabel),
		messagePlaceholder: str(d.messagePlaceholder, DEFAULT_HOME_CONTACT.messagePlaceholder),
		photoUrl: urlForImage(d.photo as never, 1200) ?? '',
		photoAlt: str(d.photoAlt),
	}
}

export function mapTestimonial(doc: {
	name?: string
	meta?: string
	quote?: string
	initial?: string
	rating?: number
}): TestimonialSlide | null {
	if (!doc.name || !doc.quote) return null
	const name = doc.name.trim()
	return {
		name,
		meta: str(doc.meta),
		text: doc.quote.trim(),
		initial: doc.initial?.trim().charAt(0).toUpperCase() || name.charAt(0).toUpperCase(),
		rating: Math.min(5, Math.max(1, Math.round(doc.rating ?? 5))),
	}
}

export function mapReviewToTestimonial(review: Review): TestimonialSlide | null {
	if (!review.name || !review.comment) return null
	const name = review.name.trim()
	const meta = [review.location, review.service].map((v) => v?.trim()).filter(Boolean).join(' · ')
	return {
		name,
		meta,
		text: review.comment.trim(),
		initial: name.charAt(0).toUpperCase(),
		rating: Math.min(5, Math.max(1, Math.round(review.rating ?? 5))),
	}
}

export function mapBeforeAfter(docs: Record<string, unknown>[]): BeforeAfterSlide[] {
	return docs
		.map((doc) => {
			const d = doc as {name?: string; location?: string; duration?: string; year?: string; beforeImage?: unknown; afterImage?: unknown}
			const after = urlForImage(d.afterImage as never, 1400)
			const before = urlForImage(d.beforeImage as never, 1400)
			if (!d.name || !after || !before) return null
			return {
				name: d.name,
				location: str(d.location),
				duration: str(d.duration),
				year: str(d.year),
				before,
				after,
			}
		})
		.filter((x): x is BeforeAfterSlide => Boolean(x))
}

export function mapPortfolioProject(doc: Record<string, unknown>, index: number): PortfolioProject | null {
	const d = doc as {
		id?: string
		num?: string
		category?: string | string[]
		name?: string
		tags?: string[]
		location?: string
		duration?: string
		year?: string
		description?: string
		specs?: {key?: string; val?: string}[]
		gallery?: {alt?: string; title?: string; asset?: unknown}[]
		beforeImage?: {alt?: string; title?: string}
		afterImage?: {alt?: string; title?: string}
	}
	const gallery = (d.gallery ?? [])
		.map((g) => {
			const src = urlForImage(g as never, 1200)
			if (!src) return null
			const title = str(g.title)
			return {src, title, alt: title || str(g.alt, d.name)}
		})
		.filter((g): g is {src: string; alt: string; title: string} => Boolean(g))
	const afterImage = urlForImage(d.afterImage as never, 1400)
	const beforeImage = urlForImage(d.beforeImage as never, 1400)
	const cover = afterImage ?? gallery[0]?.src ?? null
	if (!d.name || !cover) return null
	const imageLabel = (image: {alt?: string; title?: string} | undefined, fallback: string) =>
		str(image?.title) || str(image?.alt, fallback)
	return {
		id: str(d.id, `project-${index + 1}`),
		num: str(d.num, String(index + 1).padStart(2, '0')),
		categories: normalizeCategories(d.category),
		name: d.name,
		tags: (d.tags ?? []).filter(Boolean),
		location: str(d.location),
		duration: str(d.duration),
		year: str(d.year),
		description: str(d.description),
		specs: (d.specs ?? [])
			.filter((s) => s.key && s.val)
			.map((s) => ({key: str(s.key), val: str(s.val)})),
		gallery: gallery.length ? gallery : [{src: cover, alt: d.name, title: ''}],
		baAfter: afterImage && beforeImage ? afterImage : '',
		baBefore: afterImage && beforeImage ? beforeImage : '',
		baAfterAlt: imageLabel(d.afterImage, 'After'),
		baBeforeAlt: imageLabel(d.beforeImage, 'Before'),
	}
}

function projectYear(value: unknown): number {
	const year = parseInt(String(value ?? ''), 10)
	return Number.isFinite(year) && year > 0 ? year : 0
}

/**
 * One homepage card per portfolio category: the latest unused project in that
 * category. Latest is the highest year, then the newest created date.
 * Categories with no remaining project are skipped.
 */
export function latestProjectPerCategory(docs: Record<string, unknown>[]): PortfolioSlide[] {
	const candidates = docs.flatMap((doc, index) => {
		const d = doc as {
			id?: string
			name?: string
			homeMeta?: string
			year?: string
			_createdAt?: string
			afterImage?: unknown
			category?: string | string[]
			gallery?: {asset?: unknown}[]
		}
		const imageUrl =
			urlForImage(d.afterImage as never, 900) ?? urlForImage(d.gallery?.[0] as never, 900)
		const categories = normalizeCategories(d.category)
		if (!d.name || !imageUrl || !categories.length) return []
		return [{
			id: str(d.id, `${d.name}-${index}`),
			name: d.name,
			meta: str(d.homeMeta),
			imageUrl,
			categories,
			year: projectYear(d.year),
			createdAt: str(d._createdAt),
		}]
	})

	const used = new Set<string>()
	const slides: PortfolioSlide[] = []
	for (const option of PORTFOLIO_CATEGORY_OPTIONS) {
		const category: PortfolioCategory = option.value
		const pick = candidates
			.filter((project) => project.categories.includes(category) && !used.has(project.id))
			.sort((a, b) => b.year - a.year || b.createdAt.localeCompare(a.createdAt))[0]
		if (!pick) continue
		used.add(pick.id)
		slides.push({
			tag: categoryLabel(category),
			title: pick.name,
			meta: pick.meta,
			imageUrl: pick.imageUrl,
		})
	}
	return slides
}

function mapPageHero<T extends {heroImageUrl: string}>(
	doc: Record<string, unknown> | null,
	defaults: T,
): T {
	if (!doc) return defaults
	const d = doc as T & {heroImage?: unknown}
	return {
		...defaults,
		locationLabel: heroLocationEyebrow(str((d as {locationLabel?: string}).locationLabel)),
		titleBefore: str((d as {titleBefore?: string}).titleBefore),
		titleEmphasis: str((d as {titleEmphasis?: string}).titleEmphasis),
		description: str((d as {description?: string}).description),
		primaryCtaLabel: str((d as {primaryCtaLabel?: string}).primaryCtaLabel),
		primaryCtaLink: str((d as {primaryCtaLink?: string}).primaryCtaLink),
		secondaryCtaLabel: str((d as {secondaryCtaLabel?: string}).secondaryCtaLabel),
		secondaryCtaLink: str((d as {secondaryCtaLink?: string}).secondaryCtaLink),
		heroImageUrl: urlForImage(d.heroImage as never) ?? '',
	} as T
}

export function mapHomeBeforeAfterBanner(
	doc: Record<string, unknown> | null,
): HomeBeforeAfterBannerContent {
	if (!doc) return DEFAULT_HOME_BEFORE_AFTER_BANNER
	const d = doc as HomeBeforeAfterBannerContent & {heroBackground?: unknown}
	return {
		isShowed: shown((d as {isShowed?: boolean}).isShowed, DEFAULT_HOME_BEFORE_AFTER_BANNER.isShowed),
		eyebrow: str(d.eyebrow),
		headline: str(d.headline),
		headlineEmphasis: str(d.headlineEmphasis),
		description: str(d.description),
		ctaLabel: str(d.ctaLabel),
		heroBackgroundUrl: urlForImage(d.heroBackground as never) ?? '',
	}
}

export function mapPortfolioPage(doc: Record<string, unknown> | null): PortfolioPageContent {
	if (!doc) return DEFAULT_PORTFOLIO_PAGE
	const base = mapPageHero(doc, DEFAULT_PORTFOLIO_PAGE)
	return {...base, stats: mapStats((doc as PortfolioPageContent).stats as never)}
}

export function mapServicesPage(doc: Record<string, unknown> | null): ServicesPageContent {
	if (!doc) return DEFAULT_SERVICES_PAGE
	const d = doc as ServicesPageContent & {heroImage?: unknown; processHeroBackground?: unknown}
	const base = mapPageHero(doc, DEFAULT_SERVICES_PAGE)

	const processSteps = ((d as {processSteps?: ServiceProcessStep[]}).processSteps ?? [])
		.filter((s) => s?.title)
		.map((s) => ({
			icon: str(s.icon),
			title: str(s.title),
			body: alignTimingCopy(str(s.body)),
		}))

	const pricingCards = ((d as {pricingCards?: PricingHintCard[]}).pricingCards ?? [])
		.filter((c) => c?.title)
		.map((c) => ({
			icon: str(c.icon),
			title: str(c.title),
			body: alignTimingCopy(str(c.body)),
		}))

	const faqItems = ((d as {faqItems?: FaqItem[]}).faqItems ?? [])
		.filter((f) => f?.question)
		.map((f) => ({question: str(f.question), answer: alignTimingCopy(str(f.answer))}))

	return {
		...base,
		heroIsShowed: shown((d as {heroIsShowed?: boolean}).heroIsShowed, DEFAULT_SERVICES_PAGE.heroIsShowed),
		listIsShowed: shown((d as {listIsShowed?: boolean}).listIsShowed, DEFAULT_SERVICES_PAGE.listIsShowed),
		processIsShowed: shown((d as {processIsShowed?: boolean}).processIsShowed, DEFAULT_SERVICES_PAGE.processIsShowed),
		pricingIsShowed: shown((d as {pricingIsShowed?: boolean}).pricingIsShowed, DEFAULT_SERVICES_PAGE.pricingIsShowed),
		faqIsShowed: shown((d as {faqIsShowed?: boolean}).faqIsShowed, DEFAULT_SERVICES_PAGE.faqIsShowed),
		processHeroBackgroundUrl: urlForImage(d.processHeroBackground as never) ?? '',
		processEyebrow: str((d as {processEyebrow?: string}).processEyebrow),
		processHeadline: str((d as {processHeadline?: string}).processHeadline),
		processHeadlineEmphasis: str((d as {processHeadlineEmphasis?: string}).processHeadlineEmphasis),
		processDescription: str((d as {processDescription?: string}).processDescription),
		processSteps,
		pricingEyebrow: str((d as {pricingEyebrow?: string}).pricingEyebrow),
		pricingHeadline: str((d as {pricingHeadline?: string}).pricingHeadline),
		pricingHeadlineEmphasis: str((d as {pricingHeadlineEmphasis?: string}).pricingHeadlineEmphasis),
		pricingBody: str((d as {pricingBody?: string}).pricingBody),
		pricingCards,
		faqEyebrow: str((d as {faqEyebrow?: string}).faqEyebrow),
		faqTitle: str((d as {faqTitle?: string}).faqTitle),
		faqTitleEmphasis: str((d as {faqTitleEmphasis?: string}).faqTitleEmphasis),
		faqSub: str((d as {faqSub?: string}).faqSub),
		faqItems,
	}
}

export function mapAboutPage(doc: Record<string, unknown> | null): AboutPageContent {
	if (!doc) return DEFAULT_ABOUT_PAGE
	const base = mapPageHero(doc, DEFAULT_ABOUT_PAGE)
	const d = doc as AboutPageContent & {valuesHeroBackground?: unknown; whyBannerBackground?: unknown}

	const timeline = ((d as {timeline?: TimelineItem[]}).timeline ?? [])
		.filter((t) => t?.year && t?.title)
		.map((t) => ({
			year: str(t.year),
			title: str(t.title),
			text: str(t.text),
			highlight: Boolean(t.highlight),
		}))

	const valueCards = ((d as {valueCards?: ValueCard[]}).valueCards ?? [])
		.filter((v) => v?.title)
		.map((v) => ({
			icon: str(v.icon),
			num: str(v.num),
			title: str(v.title),
			body: str(v.body),
		}))

	const teamMembers = ((d as {teamMembers?: (TeamMember & {photo?: unknown})[]}).teamMembers ?? [])
		.filter((m) => m?.name)
		.map((m) => ({
			name: str(m.name),
			role: str(m.role),
			bio: str(m.bio),
			photoUrl: urlForImage(m.photo as never, 400) ?? '',
		}))

	const whyRows = ((d as {whyRows?: (WhyRow & {image?: unknown})[]}).whyRows ?? [])
		.filter((r) => r?.title)
		.map((r) => ({
			num: str(r.num),
			label: str(r.label),
			title: str(r.title),
			body: str(r.body),
			pills: (r.pills ?? []).filter(Boolean),
			imageUrl: urlForImage(r.image as never, 900) ?? '',
			imageAlt: str(r.imageAlt),
		}))

	const certBadges = ((d as {certBadges?: CertBadge[]}).certBadges ?? [])
		.filter((b) => b?.name)
		.map((b) => ({
			icon: str(b.icon),
			name: str(b.name),
		}))

	const guaranteeCards = ((d as {guaranteeCards?: GuaranteeCard[]}).guaranteeCards ?? [])
		.filter((g) => g?.title)
		.map((g) => ({
			icon: str(g.icon),
			title: str(g.title),
			text: str(g.text),
		}))

	return {
		...base,
		heroIsShowed: shown(d.heroIsShowed, DEFAULT_ABOUT_PAGE.heroIsShowed),
		founderCardIsShowed: shown(d.founderCardIsShowed, DEFAULT_ABOUT_PAGE.founderCardIsShowed),
		whoIsShowed: shown(d.whoIsShowed, DEFAULT_ABOUT_PAGE.whoIsShowed),
		storyIsShowed: shown(d.storyIsShowed, DEFAULT_ABOUT_PAGE.storyIsShowed),
		valuesIsShowed: shown(d.valuesIsShowed, DEFAULT_ABOUT_PAGE.valuesIsShowed),
		teamIsShowed: shown(d.teamIsShowed, DEFAULT_ABOUT_PAGE.teamIsShowed),
		whyIsShowed: shown(d.whyIsShowed, DEFAULT_ABOUT_PAGE.whyIsShowed),
		certIsShowed: shown(d.certIsShowed, DEFAULT_ABOUT_PAGE.certIsShowed),
		valuesHeroBackgroundUrl: urlForImage(d.valuesHeroBackground as never) ?? '',
		whyBannerBackgroundUrl: urlForImage(d.whyBannerBackground as never) ?? '',
		founderInitial: str(d.founderInitial),
		founderName: str(d.founderName),
		founderRole: str(d.founderRole),
		founderQuote: str(d.founderQuote),
		founderStats: mapStats(d.founderStats as never),
		whoEyebrow: str((d as {whoEyebrow?: string}).whoEyebrow),
		whoHeadline: str((d as {whoHeadline?: string}).whoHeadline),
		whoHeadlineEmphasis: str((d as {whoHeadlineEmphasis?: string}).whoHeadlineEmphasis),
		whoLead: str((d as {whoLead?: string}).whoLead),
		whoBody: ((d as {whoBody?: string[]}).whoBody ?? []).filter(Boolean),
		whoPills: ((d as {whoPills?: string[]}).whoPills ?? []).filter(Boolean),
		whoCtaLabel: str((d as {whoCtaLabel?: string}).whoCtaLabel),
		whoCtaLink: str((d as {whoCtaLink?: string}).whoCtaLink),
		storyEyebrow: str((d as {storyEyebrow?: string}).storyEyebrow),
		storyHeadline: str((d as {storyHeadline?: string}).storyHeadline),
		storyHeadlineEmphasis: str((d as {storyHeadlineEmphasis?: string}).storyHeadlineEmphasis),
		storyLead: str((d as {storyLead?: string}).storyLead),
		timeline,
		valuesEyebrow: str((d as {valuesEyebrow?: string}).valuesEyebrow),
		valuesHeadline: str((d as {valuesHeadline?: string}).valuesHeadline),
		valuesHeadlineEmphasis: str((d as {valuesHeadlineEmphasis?: string}).valuesHeadlineEmphasis),
		valuesDescription: str((d as {valuesDescription?: string}).valuesDescription),
		valueCards,
		teamEyebrow: str((d as {teamEyebrow?: string}).teamEyebrow),
		teamHeadline: str((d as {teamHeadline?: string}).teamHeadline),
		teamHeadlineEmphasis: str((d as {teamHeadlineEmphasis?: string}).teamHeadlineEmphasis),
		teamDescription: str((d as {teamDescription?: string}).teamDescription),
		teamMembers,
		whyEyebrow: str((d as {whyEyebrow?: string}).whyEyebrow),
		whyBannerHeadline: str((d as {whyBannerHeadline?: string}).whyBannerHeadline),
		whyBannerHeadlineEmphasis: str((d as {whyBannerHeadlineEmphasis?: string}).whyBannerHeadlineEmphasis),
		whyBannerDescription: str((d as {whyBannerDescription?: string}).whyBannerDescription),
		whyRows,
		certEyebrow: str((d as {certEyebrow?: string}).certEyebrow),
		certHeadline: str((d as {certHeadline?: string}).certHeadline),
		certHeadlineEmphasis: str((d as {certHeadlineEmphasis?: string}).certHeadlineEmphasis),
		certDescription: str((d as {certDescription?: string}).certDescription),
		certBadges,
		guaranteeCards,
	}
}

export function mapReviewsPage(doc: Record<string, unknown> | null): ReviewsPageContent {
	if (!doc) return DEFAULT_REVIEWS_PAGE
	const d = doc as ReviewsPageContent & {heroImage?: unknown}
	return {
		heroImageUrl: urlForImage(d.heroImage as never) ?? '',
	}
}

function mapDoorsCards(raw: unknown, fallback: DoorsCard[]): DoorsCard[] {
	if (!Array.isArray(raw) || raw.length === 0) return fallback
	const cards = raw
		.map((item) => {
			const card = item as Partial<DoorsCard>
			return {
				title: str(card.title),
				description: str(card.description),
				imageKey: str(card.imageKey),
			}
		})
		.filter((card) => card.title)
	return cards.length ? cards : fallback
}

function mapDoorsSteps(raw: unknown, fallback: DoorsStep[]): DoorsStep[] {
	if (!Array.isArray(raw) || raw.length === 0) return fallback
	const steps = raw
		.map((item) => {
			const step = item as Partial<DoorsStep>
			return {title: str(step.title), description: alignTimingCopy(str(step.description))}
		})
		.filter((step) => step.title)
	return steps.length ? steps : fallback
}

function mapDoorsHighlights(raw: unknown, fallback: DoorsHighlight[]): DoorsHighlight[] {
	if (!Array.isArray(raw) || raw.length === 0) return fallback
	const cards = raw
		.map((item) => {
			const card = item as Partial<DoorsHighlight>
			return {
				title: str(card.title),
				description: str(card.description),
				icon: str(card.icon),
				target: str(card.target),
				cta: str(card.cta),
			}
		})
		.filter((card) => card.title)
	return cards.length ? cards : fallback
}

function mapStringList(raw: unknown): string[] {
	if (!Array.isArray(raw)) return []
	return raw.map((item) => str(typeof item === 'string' ? item : '')).filter(Boolean)
}

function mapDoorsOverview(raw: unknown, fallback: DoorsOverviewItem[]): DoorsOverviewItem[] {
	if (!Array.isArray(raw) || raw.length === 0) return fallback
	const items = raw
		.map((item) => {
			const entry = item as Partial<DoorsOverviewItem>
			const title = str(entry.title)
			return {
				id: str(entry.id) || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
				title,
				description: str(entry.description),
				imageKey: str(entry.imageKey),
				items: mapStringList(entry.items),
			}
		})
		.filter((item) => item.title)
	// Published docs still hold the older overview topics, which have no photo.
	if (!items.length || items.some((item) => !item.imageKey)) return fallback
	return items
}

const LEGACY_SERVICE_AREAS = [
	'Colwood',
	'Langford',
	'Victoria',
	'Saanich Core',
	'North Saanich',
	'Central Saanich',
]

function mapDoorsAreas(raw: unknown, fallback: string[]): string[] {
	if (!Array.isArray(raw) || raw.length === 0) return fallback
	const areas = raw.map((item) => str(typeof item === 'string' ? item : '')).filter(Boolean)
	if (!areas.length) return fallback
	const legacy = [...LEGACY_SERVICE_AREAS].sort().join('\0')
	const current = [...areas].sort().join('\0')
	if (current === legacy) return fallback
	return areas
}

function mapDoorsFaqs(raw: unknown, fallback: FaqItem[]): FaqItem[] {
	if (!Array.isArray(raw) || raw.length === 0) return fallback
	const items = raw
		.map((item) => {
			const entry = item as Partial<FaqItem>
			return {question: str(entry.question), answer: str(entry.answer)}
		})
		.filter((item) => item.question && item.answer)
	return items.length ? items : fallback
}

function mapDoorsStats(raw: unknown, fallback: DoorsProofStat[]): DoorsProofStat[] {
	if (!Array.isArray(raw) || raw.length === 0) return fallback
	const stats = raw
		.map((item) => {
			const stat = item as Partial<DoorsProofStat>
			return {value: str(stat.value), label: str(stat.label)}
		})
		.filter((stat) => stat.value || stat.label)
	return stats.length ? stats : fallback
}

const LEGACY_DOORS_COPY: Record<string, string> = {
	'Formo | Door Installation & Repair in Victoria, BC': DEFAULT_DOORS_PAGE.seo.title,
	'Door Repair & Replacement in Victoria | Formo': DEFAULT_DOORS_PAGE.seo.title,
	'Formo door installation and repair in Victoria, BC. Explore entry, patio, interior, garage, commercial and industrial door services and request an estimate.':
		DEFAULT_DOORS_PAGE.seo.description,
	'Door repairs and replacement in Greater Victoria. Adjustment, frames, thresholds, weatherstripping, locks and sliding door rollers. Contact Formo for an estimate.':
		DEFAULT_DOORS_PAGE.seo.description,
	'Door installation & repair · Victoria, BC': DEFAULT_DOORS_PAGE.heroEyebrow,
	'Door services · Greater Victoria, BC': DEFAULT_DOORS_PAGE.heroEyebrow,
	'Victoria & Vancouver Island': DEFAULT_DOORS_PAGE.heroEyebrow,
	'A better door.': DEFAULT_DOORS_PAGE.heroTitleBefore,
	'Door repair & replacement.': DEFAULT_DOORS_PAGE.heroTitleBefore,
	'A better welcome.': DEFAULT_DOORS_PAGE.heroTitleEmphasis,
	'Made to fit.': DEFAULT_DOORS_PAGE.heroTitleEmphasis,
	'Thoughtfully chosen. Carefully installed.': DEFAULT_DOORS_PAGE.heroSubtitle,
	'Doors that stick, scrape or let in drafts? We repair, supply and install doors across Greater Victoria. Call (672) 995-8850 or request an estimate online.':
		DEFAULT_DOORS_PAGE.heroSubtitle,
	'We repair and replace exterior, interior, patio and sliding doors in Victoria, BC, including frames, jambs, locks, rollers and weatherstripping.':
		DEFAULT_DOORS_PAGE.heroSubtitle,
	'Three steps to solve your door issue.': DEFAULT_DOORS_PAGE.processTitleBefore,
	'Door repair across Victoria and Vancouver Island': DEFAULT_DOORS_PAGE.areasTitle,
}

function currentDoorsCopy(value: string, fallback: string) {
	return LEGACY_DOORS_COPY[value] ?? (value || fallback)
}

export function mapDoorsPage(doc: Record<string, unknown> | null): DoorsPageContent {
	if (!doc) return DEFAULT_DOORS_PAGE
	const d = doc as DoorsPageContent & {pageSeo?: RawPageSeo}
	const fallback = DEFAULT_DOORS_PAGE
	const seo = mapPageSeo(d.pageSeo, fallback.seo, null)
	return {
		seo: {
			...seo,
			title: currentDoorsCopy(seo.title, fallback.seo.title),
			description: currentDoorsCopy(seo.description, fallback.seo.description),
		},
		heroEyebrow: currentDoorsCopy(str(d.heroEyebrow, fallback.heroEyebrow), fallback.heroEyebrow),
		heroTitleBefore: currentDoorsCopy(str(d.heroTitleBefore, fallback.heroTitleBefore), fallback.heroTitleBefore),
		heroTitleEmphasis: currentDoorsCopy(str(d.heroTitleEmphasis, fallback.heroTitleEmphasis), fallback.heroTitleEmphasis),
		heroSubtitle: currentDoorsCopy(str(d.heroSubtitle, fallback.heroSubtitle), fallback.heroSubtitle),
		heroPrimaryCtaLabel: str(d.heroPrimaryCtaLabel, fallback.heroPrimaryCtaLabel),
		heroSecondaryCtaLabel: str(d.heroSecondaryCtaLabel, fallback.heroSecondaryCtaLabel),
		heroImageAlt: str(d.heroImageAlt, fallback.heroImageAlt),
		heroCaption: str(d.heroCaption, fallback.heroCaption),
		highlightCards: mapDoorsHighlights(d.highlightCards, fallback.highlightCards),
		overviewEyebrow: str(d.overviewEyebrow, fallback.overviewEyebrow),
		overviewTitle: str(d.overviewTitle, fallback.overviewTitle),
		overviewItems: mapDoorsOverview(d.overviewItems, fallback.overviewItems),
		areasEyebrow: str(d.areasEyebrow, fallback.areasEyebrow),
		areasTitle: currentDoorsCopy(str(d.areasTitle, fallback.areasTitle), fallback.areasTitle),
		areasBody: str(d.areasBody, fallback.areasBody),
		serviceAreas: mapDoorsAreas(d.serviceAreas, fallback.serviceAreas),
		whyEyebrow: str(d.whyEyebrow, fallback.whyEyebrow),
		whyTitle: str(d.whyTitle, fallback.whyTitle),
		whyPoints: mapDoorsSteps(d.whyPoints, fallback.whyPoints),
		faqEyebrow: str(d.faqEyebrow, fallback.faqEyebrow),
		faqTitle: str(d.faqTitle, fallback.faqTitle),
		faqTitleEmphasis: str(d.faqTitleEmphasis, fallback.faqTitleEmphasis),
		faqSub: str(d.faqSub, fallback.faqSub),
		faqItems: mapDoorsFaqs(d.faqItems, fallback.faqItems),
		estimateEyebrow: str(d.estimateEyebrow, fallback.estimateEyebrow),
		estimateTitle: str(d.estimateTitle, fallback.estimateTitle),
		estimateLead: str(d.estimateLead, fallback.estimateLead),
		estimateSubmitLabel: str(d.estimateSubmitLabel, fallback.estimateSubmitLabel),
		estimateNameLabel: str(d.estimateNameLabel, fallback.estimateNameLabel),
		estimateNamePlaceholder: str(d.estimateNamePlaceholder, fallback.estimateNamePlaceholder),
		estimateEmailLabel: str(d.estimateEmailLabel, fallback.estimateEmailLabel),
		estimateEmailPlaceholder: str(d.estimateEmailPlaceholder, fallback.estimateEmailPlaceholder),
		estimatePhoneLabel: str(d.estimatePhoneLabel, fallback.estimatePhoneLabel),
		estimatePhonePlaceholder: str(d.estimatePhonePlaceholder, fallback.estimatePhonePlaceholder),
		estimateServiceLabel: str(d.estimateServiceLabel, fallback.estimateServiceLabel),
		estimateServicePlaceholder: str(d.estimateServicePlaceholder, fallback.estimateServicePlaceholder),
		estimateMessageLabel: str(d.estimateMessageLabel, fallback.estimateMessageLabel),
		estimateMessagePlaceholder: str(d.estimateMessagePlaceholder, fallback.estimateMessagePlaceholder),
		residentialEyebrow: str(d.residentialEyebrow, fallback.residentialEyebrow),
		residentialTitleBefore: str(d.residentialTitleBefore, fallback.residentialTitleBefore),
		residentialTitleEmphasis: str(d.residentialTitleEmphasis, fallback.residentialTitleEmphasis),
		residentialLead: str(d.residentialLead, fallback.residentialLead),
		catalogResidentialLabel: str(d.catalogResidentialLabel, fallback.catalogResidentialLabel),
		catalogCommercialLabel: str(d.catalogCommercialLabel, fallback.catalogCommercialLabel),
		catalogRepairsLabel: str(d.catalogRepairsLabel, fallback.catalogRepairsLabel),
		residentialWideAlt: str(d.residentialWideAlt, fallback.residentialWideAlt),
		residentialWideCaption: str(d.residentialWideCaption, fallback.residentialWideCaption),
		residentialCards: mapDoorsCards(d.residentialCards, fallback.residentialCards),
		commercialEyebrow: str(d.commercialEyebrow, fallback.commercialEyebrow),
		commercialTitleBefore: str(d.commercialTitleBefore, fallback.commercialTitleBefore),
		commercialTitleEmphasis: str(d.commercialTitleEmphasis, fallback.commercialTitleEmphasis),
		commercialLead: str(d.commercialLead, fallback.commercialLead),
		commercialCtaLabel: str(d.commercialCtaLabel, fallback.commercialCtaLabel),
		commercialCtaService: str(d.commercialCtaService, fallback.commercialCtaService),
		commercialImageAlt: str(d.commercialImageAlt, fallback.commercialImageAlt),
		commercialCards: mapDoorsCards(d.commercialCards, fallback.commercialCards),
		repairsEyebrow: str(d.repairsEyebrow, fallback.repairsEyebrow),
		repairsTitleBefore: str(d.repairsTitleBefore, fallback.repairsTitleBefore),
		repairsTitleEmphasis: str(d.repairsTitleEmphasis, fallback.repairsTitleEmphasis),
		repairsLead: str(d.repairsLead, fallback.repairsLead),
		repairCards: mapDoorsCards(d.repairCards, fallback.repairCards),
		emergencyEyebrow: str(d.emergencyEyebrow, fallback.emergencyEyebrow),
		emergencyTitle: str(d.emergencyTitle, fallback.emergencyTitle),
		emergencyLead: str(d.emergencyLead, fallback.emergencyLead),
		emergencyCtaLabel: str(d.emergencyCtaLabel, fallback.emergencyCtaLabel),
		emergencyService: str(d.emergencyService, fallback.emergencyService),
		processEyebrow: str(d.processEyebrow, fallback.processEyebrow),
		processTitleBefore: currentDoorsCopy(str(d.processTitleBefore, fallback.processTitleBefore), fallback.processTitleBefore),
		processTitleEmphasis: str(d.processTitleEmphasis, fallback.processTitleEmphasis),
		processLead: str(d.processLead, fallback.processLead),
		processSteps: mapDoorsSteps(d.processSteps, fallback.processSteps),
		proofStats: mapDoorsStats(d.proofStats, fallback.proofStats),
		proofLinkLabel: str(d.proofLinkLabel, fallback.proofLinkLabel),
		proofLinkHref: str(d.proofLinkHref, fallback.proofLinkHref),
	}
}

export function mapContactsPage(doc: Record<string, unknown> | null): ContactsPageContent {
	if (!doc) return DEFAULT_CONTACTS_PAGE
	const d = doc as ContactsPageContent & {heroImage?: unknown}
	return {
		eyebrow: str(d.eyebrow),
		titleBefore: str(d.titleBefore),
		titleEmphasis: str(d.titleEmphasis),
		description: str(d.description),
		heroImageUrl: urlForImage(d.heroImage as never) ?? '',
		formEyebrow: str(d.formEyebrow),
		formTitleBefore: str(d.formTitleBefore),
		formTitleEmphasis: str(d.formTitleEmphasis),
		formSubtext: alignTimingCopy(str(d.formSubtext)),
		firstNameLabel: str(d.firstNameLabel, DEFAULT_CONTACTS_PAGE.firstNameLabel),
		firstNamePlaceholder: str(d.firstNamePlaceholder, DEFAULT_CONTACTS_PAGE.firstNamePlaceholder),
		lastNameLabel: str(d.lastNameLabel, DEFAULT_CONTACTS_PAGE.lastNameLabel),
		lastNamePlaceholder: str(d.lastNamePlaceholder, DEFAULT_CONTACTS_PAGE.lastNamePlaceholder),
		emailLabel: str(d.emailLabel, DEFAULT_CONTACTS_PAGE.emailLabel),
		emailPlaceholder: str(d.emailPlaceholder, DEFAULT_CONTACTS_PAGE.emailPlaceholder),
		phoneLabel: str(d.phoneLabel, DEFAULT_CONTACTS_PAGE.phoneLabel),
		phonePlaceholder: str(d.phonePlaceholder, DEFAULT_CONTACTS_PAGE.phonePlaceholder),
		locationLabel: str(d.locationLabel, DEFAULT_CONTACTS_PAGE.locationLabel),
		locationPlaceholder: str(d.locationPlaceholder, DEFAULT_CONTACTS_PAGE.locationPlaceholder),
		propertyAddressLabel: str(d.propertyAddressLabel, DEFAULT_CONTACTS_PAGE.propertyAddressLabel),
		propertyAddressPlaceholder: str(d.propertyAddressPlaceholder, DEFAULT_CONTACTS_PAGE.propertyAddressPlaceholder),
		servicesLabel: str(d.servicesLabel, DEFAULT_CONTACTS_PAGE.servicesLabel),
		budgetLabel: str(d.budgetLabel, DEFAULT_CONTACTS_PAGE.budgetLabel),
		startDateLabel: str(d.startDateLabel, DEFAULT_CONTACTS_PAGE.startDateLabel),
		startDatePlaceholder: str(d.startDatePlaceholder, DEFAULT_CONTACTS_PAGE.startDatePlaceholder),
		messageLabel: str(d.messageLabel, DEFAULT_CONTACTS_PAGE.messageLabel),
		messagePlaceholder: str(d.messagePlaceholder, DEFAULT_CONTACTS_PAGE.messagePlaceholder),
		sourceLabel: str(d.sourceLabel, DEFAULT_CONTACTS_PAGE.sourceLabel),
		sourcePlaceholder: str(d.sourcePlaceholder, DEFAULT_CONTACTS_PAGE.sourcePlaceholder),
	}
}

export function mapServicesList(docs: Record<string, unknown>[]): ServiceDetail[] {
	return docs
		.map((doc) => {
			const d = doc as {
				_id?: string
				id?: string
				pageSlug?: string
				num?: string
				icon?: string
				stripName?: string
				quickName?: string
				quickSub?: string
				eyebrow?: string
				title?: string
				lead?: string
				includes?: string[]
				meta?: {key?: string; val?: string}[]
				image?: unknown
				imageAlt?: string
			}
			if (!d.id || !d.title) return null
			return {
				_id: str(d._id),
				id: str(d.id),
				pageSlug: servicePageSlug(str(d.id), d.pageSlug),
				num: str(d.num),
				icon: str(d.icon),
				stripName: str(d.stripName, d.eyebrow ?? d.title ?? ''),
				quickName: str(d.quickName, d.title ?? ''),
				quickSub: str(d.quickSub),
				eyebrow: str(d.eyebrow, d.title ?? ''),
				title: str(d.title),
				lead: str(d.lead),
				includes: (d.includes ?? []).filter(Boolean),
				meta: (d.meta ?? [])
					.filter((m) => m.key && m.val && !HIDDEN_SERVICE_META.test(m.key))
					.map((m) => ({key: str(m.key), val: str(m.val)})),
				imageUrl: urlForImage(d.image as never, 900) ?? '',
				imageAlt: str(d.imageAlt, d.title ?? ''),
			}
		})
		.filter((s): s is ServiceDetail => Boolean(s))
}

function mapServicePortfolioCategories(
	serviceId: string,
	raw: unknown,
): ServicePageContent['portfolioCategories'] {
	const fromCms = normalizeCategories(raw)
	if (fromCms.length) return fromCms
	const defaults = DEFAULT_SERVICE_PORTFOLIO_CATEGORIES[serviceId] ?? []
	return defaults.filter(isPortfolioCategory)
}

export function mapServicePageHero(doc: Record<string, unknown> | null): ServicePageHeroContent {
	if (!doc) return DEFAULT_SERVICE_PAGE_HERO
	const d = doc as ServicePageHeroContent
	return {
		isShowed: shown((d as {isShowed?: boolean}).isShowed, DEFAULT_SERVICE_PAGE_HERO.isShowed),
		locationLabel: heroLocationEyebrow(str(d.locationLabel)),
		primaryCtaLabel: str(d.primaryCtaLabel),
		primaryCtaLink: str(d.primaryCtaLink, '#contact'),
		secondaryCtaLabel: str(d.secondaryCtaLabel),
		secondaryCtaLink: str(d.secondaryCtaLink, '/services/'),
	}
}

export function mapServicePage(
	doc: Record<string, unknown> | null,
	fallbackSeo: PageSeo,
	defaultOgImageUrl: string | null,
): ServicePageContent | null {
	if (!doc) return null
	const base = mapServicesList([doc])[0]
	if (!base) return null

	const d = doc as {
		heroIsShowed?: boolean
		heroEyebrow?: string
		heroTitleBefore?: string
		heroTitleEmphasis?: string
		heroDescription?: string
		heroImage?: unknown
		detailIsShowed?: boolean
		portfolioIsShowed?: boolean
		portfolioEyebrow?: string
		portfolioTitle?: string
		portfolioTitleEmphasis?: string
		portfolioDescription?: string
		portfolioCategories?: unknown
		faqIsShowed?: boolean
		faqEyebrow?: string
		faqTitle?: string
		faqTitleEmphasis?: string
		faqSub?: string
		faqItems?: FaqItem[]
		pageSeo?: RawPageSeo
	}

	const seoFallback: PageSeo = {
		title: `${base.title} — Formo Renovations`,
		description: base.lead || fallbackSeo.description,
		ogImageUrl: base.imageUrl || fallbackSeo.ogImageUrl,
		jsonLd: '',
	}

	const faqItems = (d.faqItems ?? [])
		.filter((f) => f?.question)
		.map((f) => ({question: str(f.question), answer: alignTimingCopy(str(f.answer))}))

	return {
		...base,
		heroIsShowed: shown(d.heroIsShowed, true),
		heroEyebrow: heroLocationEyebrow(str(d.heroEyebrow)),
		heroTitleBefore: str(d.heroTitleBefore, base.title),
		heroTitleEmphasis: str(d.heroTitleEmphasis),
		heroDescription: str(d.heroDescription, base.lead),
		heroImageUrl: urlForImage(d.heroImage as never) ?? '',
		detailIsShowed: shown(d.detailIsShowed, true),
		portfolioIsShowed: shown(d.portfolioIsShowed, true),
		portfolioEyebrow: str(d.portfolioEyebrow),
		portfolioTitle: str(d.portfolioTitle),
		portfolioTitleEmphasis: str(d.portfolioTitleEmphasis),
		portfolioDescription: str(d.portfolioDescription),
		portfolioCategories: mapServicePortfolioCategories(base.id, d.portfolioCategories),
		faqIsShowed: shown(d.faqIsShowed, false),
		faqEyebrow: str(d.faqEyebrow),
		faqTitle: str(d.faqTitle),
		faqTitleEmphasis: str(d.faqTitleEmphasis),
		faqSub: str(d.faqSub),
		faqItems,
		seo: mapPageSeo(d.pageSeo, seoFallback, defaultOgImageUrl),
	}
}

export function filterProjectsForService(
	projects: PortfolioProject[],
	service: Pick<ServicePageContent, 'id' | 'title' | 'portfolioCategories'>,
): PortfolioProject[] {
	const categories = service.portfolioCategories
	if (categories.length) {
		return projects.filter((project) =>
			categories.some((cat) => projectMatchesCategory(project, cat)),
		)
	}

	const needle = service.title.trim().toLowerCase()
	if (!needle) return projects

	return projects.filter((project) =>
		project.tags.some((tag) => tag.trim().toLowerCase().includes(needle)) ||
		project.name.trim().toLowerCase().includes(needle),
	)
}

type RawPageSeo = {title?: string; description?: string; ogImage?: unknown; jsonLd?: string}

type RawMetadataDoc = {
	defaultOgImage?: unknown
} & Partial<Record<SiteMetadataPageKey, RawPageSeo | null>>

export function mapPageSeo(
	doc: RawPageSeo | null | undefined,
	fallback: PageSeo,
	defaultOgImageUrl: string | null,
): PageSeo {
	if (!doc) return fallback
	const pageOgImageUrl = urlForImage(doc.ogImage as never, 1200)
	return {
		title: str(doc.title, fallback.title),
		description: str(doc.description, fallback.description),
		ogImageUrl: pageOgImageUrl ?? defaultOgImageUrl ?? null,
		jsonLd: str(doc.jsonLd, fallback.jsonLd),
	}
}

export function mapSiteMetadata(doc: Record<string, unknown> | null): Record<SiteMetadataPageKey, PageSeo> {
	const defaultOgImageUrl = doc
		? urlForImage((doc as RawMetadataDoc).defaultOgImage as never, 1200)
		: null
	const d = doc as RawMetadataDoc | null

	return {
		home: mapPageSeo(d?.home, DEFAULT_PAGE_SEO.home, defaultOgImageUrl),
		aboutUs: mapPageSeo(d?.aboutUs, DEFAULT_PAGE_SEO.aboutUs, defaultOgImageUrl),
		services: mapPageSeo(d?.services, DEFAULT_PAGE_SEO.services, defaultOgImageUrl),
		portfolio: mapPageSeo(d?.portfolio, DEFAULT_PAGE_SEO.portfolio, defaultOgImageUrl),
		reviews: mapPageSeo(d?.reviews, DEFAULT_PAGE_SEO.reviews, defaultOgImageUrl),
		contacts: mapPageSeo(d?.contacts, DEFAULT_PAGE_SEO.contacts, defaultOgImageUrl),
	}
}

// ── Fetchers ────────────────────────────────────────────────────────────────

async function safeFetch<T>(query: string, fallback: T): Promise<T> {
	try {
		const result = await sanityClient.fetch<T>(query)
		return result ?? fallback
	} catch {
		return fallback
	}
}

export async function getHeroContent() {
	return mapHero(await safeFetch(HERO_Q, null))
}

export async function getSiteSettings() {
	return mapSiteSettings(await safeFetch(SITE_Q, null))
}

export async function getHomeNumbers() {
	return mapHomeNumbers(await safeFetch(NUMBERS_Q, null))
}

export async function getHomeServices() {
	return mapHomeServices(await safeFetch(SERVICES_HOME_Q, null))
}

export async function getHomeAbout() {
	return mapHomeAbout(await safeFetch(ABOUT_HOME_Q, null))
}

export async function getHomeProcess() {
	return mapHomeProcess(await safeFetch(PROCESS_Q, null))
}

export async function getHomePricing() {
	return mapHomePricing(await safeFetch(PRICING_Q, null))
}

export async function getHomeContact() {
	return mapHomeContact(await safeFetch(CONTACT_HOME_Q, null))
}

export async function getTestimonialSlides() {
	const docs = await safeFetch(TESTIMONIALS_Q, [] as Record<string, unknown>[])
	return docs.map(mapTestimonial).filter((t): t is TestimonialSlide => Boolean(t))
}

export async function getBeforeAfterSlides() {
	const docs = await safeFetch(BEFORE_AFTER_Q, [] as Record<string, unknown>[])
	return mapBeforeAfter(docs)
}

function bySortOrder(a: Record<string, unknown>, b: Record<string, unknown>) {
	const ao = typeof a.sortOrder === 'number' && a.sortOrder > 0 ? a.sortOrder : 9999
	const bo = typeof b.sortOrder === 'number' && b.sortOrder > 0 ? b.sortOrder : 9999
	return ao - bo
}

export async function getPortfolioProjects() {
	const docs = await safeFetch(PORTFOLIO_PROJECTS_Q, [] as Record<string, unknown>[])
	return docs
		.slice()
		.sort(bySortOrder)
		.map(mapPortfolioProject)
		.filter((p): p is PortfolioProject => Boolean(p))
}

export async function getHomePortfolio() {
	const rawProjects = await safeFetch(PORTFOLIO_PROJECTS_Q, [] as Record<string, unknown>[])
	const featured = latestProjectPerCategory(rawProjects)
	const doc = await safeFetch(PORTFOLIO_HOME_Q, null)
	return mapHomePortfolio(doc, featured)
}

export async function getHomeBeforeAfterBanner() {
	return mapHomeBeforeAfterBanner(await safeFetch(HOME_BEFORE_AFTER_BANNER_Q, null))
}

export async function getServicesPage() {
	const [hero, process, pricing, faq] = await Promise.all([
		safeFetch(SVC_HERO_Q, null),
		safeFetch(SVC_PROCESS_Q, null),
		safeFetch(SVC_PRICING_Q, null),
		safeFetch(SVC_FAQ_Q, null),
	])
	return mapServicesPage(Object.assign({}, hero, process, pricing, faq))
}

export async function getServicesList(): Promise<ServiceDetail[]> {
	const docs = await safeFetch(SERVICES_LIST_Q, [] as Record<string, unknown>[])
	return mapServicesList(docs)
}

export async function getServiceOrder(): Promise<ServiceOrderRef[]> {
	const doc = await safeFetch(SERVICE_ORDER_Q, null as {items?: Array<ServiceOrderRef | null>} | null)
	return (doc?.items ?? []).filter((item): item is ServiceOrderRef => Boolean(item?._id && item?._type))
}

export async function getServicePageHero() {
	return mapServicePageHero(await safeFetch(SERVICE_PAGE_HERO_Q, null))
}

export async function getServiceByPageSlug(slug: string): Promise<ServicePageContent | null> {
	const [doc, metadata] = await Promise.all([
		sanityClient.fetch<Record<string, unknown> | null>(SERVICE_BY_PAGE_SLUG_Q, {
			slug,
			fallbackId: `svc-${slug}`,
		}),
		getSiteMetadata(),
	])
	const defaultOgImageUrl = metadata.services.ogImageUrl
	return mapServicePage(doc, metadata.services, defaultOgImageUrl)
}

export async function getAllServicePages(): Promise<ServicePageContent[]> {
	const [docs, metadata] = await Promise.all([
		safeFetch(ALL_SERVICE_PAGES_Q, [] as Record<string, unknown>[]),
		getSiteMetadata(),
	])
	const defaultOgImageUrl = metadata.services.ogImageUrl
	return docs
		.map((doc) => mapServicePage(doc, metadata.services, defaultOgImageUrl))
		.filter((s): s is ServicePageContent => Boolean(s))
}

export async function getPortfolioPage() {
	return mapPortfolioPage(await safeFetch(PORTFOLIO_PAGE_Q, null))
}

export async function getAboutPage() {
	const [hero, founder, who, story, values, team, why, cert] = await Promise.all([
		safeFetch(ABT_HERO_Q, null),
		safeFetch(ABT_FOUNDER_Q, null),
		safeFetch(ABT_WHO_Q, null),
		safeFetch(ABT_STORY_Q, null),
		safeFetch(ABT_VALUES_Q, null),
		safeFetch(ABT_TEAM_Q, null),
		safeFetch(ABT_WHY_Q, null),
		safeFetch(ABT_CERT_Q, null),
	])
	return mapAboutPage(Object.assign({}, hero, founder, who, story, values, team, why, cert))
}

export async function getContactsPage() {
	return mapContactsPage(await safeFetch(CONTACTS_PAGE_Q, null))
}

export async function getDoorsPage() {
	return mapDoorsPage(await safeFetch(DOORS_PAGE_Q, null))
}

export async function getReviewsPage() {
	return mapReviewsPage(await safeFetch(REVIEWS_PAGE_Q, null))
}

export async function getReviews(): Promise<Review[]> {
	return safeFetch(REVIEWS_Q, [] as Review[])
}

const REVIEWS_COUNT_Q = defineQuery(`count(*[_type == "review" && approved == true])`)
export async function getApprovedReviewsCount(): Promise<number> {
	return safeFetch(REVIEWS_COUNT_Q, 0)
}

export async function getSiteMetadata(): Promise<Record<SiteMetadataPageKey, PageSeo>> {
	return mapSiteMetadata(await safeFetch(METADATA_Q, null))
}

export async function getPageMetadata(page: SiteMetadataPageKey): Promise<PageSeo> {
	const metadata = await getSiteMetadata()
	return metadata[page]
}

export async function getHomePageContent(): Promise<HomePageContent> {
	const [
		hero,
		numbers,
		services,
		about,
		portfolio,
		process,
		pricing,
		contact,
		testimonials,
		beforeAfter,
		beforeAfterBanner,
		site,
	] = await Promise.all([
		getHeroContent(),
		getHomeNumbers(),
		getHomeServices(),
		getHomeAbout(),
		getHomePortfolio(),
		getHomeProcess(),
		getHomePricing(),
		getHomeContact(),
		getReviews().then((reviews) =>
			reviews.map(mapReviewToTestimonial).filter((t): t is TestimonialSlide => Boolean(t)),
		),
		getBeforeAfterSlides(),
		getHomeBeforeAfterBanner(),
		getSiteSettings(),
	])
	return {
		hero,
		numbers,
		services,
		about,
		portfolio,
		process,
		pricing,
		contact,
		testimonials,
		beforeAfter,
		beforeAfterBanner,
		site,
	}
}
