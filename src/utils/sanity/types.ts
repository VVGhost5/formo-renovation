import type {SanityImageObject} from '@sanity/image-url'
import type {PortfolioCategory} from './categories'

export type SanityImage = (SanityImageObject & {alt?: string | null}) | null | undefined

export type Stat = {value: string; suffix?: string; label: string}

export type HeroContent = {
	isShowed: boolean
	locationLabel: string
	titleLine1: string
	description: string
	primaryCtaLabel: string
	secondaryCtaLabel: string
	formTitle: string
	formSubtext: string
	formNote: string
	nameLabel: string
	namePlaceholder: string
	phoneLabel: string
	phonePlaceholder: string
	emailLabel: string
	emailPlaceholder: string
	propertyAddressLabel: string
	propertyAddressPlaceholder: string
	messageLabel: string
	messagePlaceholder: string
	backgroundImageUrl: string
	backgroundImageAlt: string | null
}

export type TestimonialSlide = {
	name: string
	meta: string
	text: string
	initial: string
	rating: number
}

export type QuickFormCopy = {
	nameLabel: string
	namePlaceholder: string
	emailLabel: string
	emailPlaceholder: string
	phoneLabel: string
	phonePlaceholder: string
	propertyAddressLabel: string
	propertyAddressPlaceholder: string
	messageLabel: string
	messagePlaceholder: string
}

export type SiteSettingsContent = {
	testimonialsIsShowed: boolean
	testimonialsBackgroundUrl: string
	testimonialsBackgroundAlt: string | null
	footerDescription: string
	phone: string
	workingHours: string
	email: string
	emailNote: string
	notificationEmail: string
	whatsapp: string
	whatsappNote: string
	serviceArea: string
	serviceAreaNote: string
	instagramUrl: string
	facebookUrl: string
	houzzUrl: string
	homestarsUrl: string
	formPrivacyNotice: string
	quickForm: QuickFormCopy
}

export type SiteMetadataPageKey =
	| 'home'
	| 'aboutUs'
	| 'services'
	| 'portfolio'
	| 'reviews'
	| 'contacts'

export type PageSeo = {
	title: string
	description: string
	ogImageUrl: string | null
	jsonLd: string
}

export type HomeNumbersContent = {
	isShowed: boolean
	eyebrow: string
	headline: string
	stats: Stat[]
}

export type ServiceCard = {name: string; imageUrl: string; link?: string; imagePosition?: string}

export type HomeServicesContent = {
	isShowed: boolean
	eyebrow: string
	title: string
	titleAccent: string
	cards: ServiceCard[]
}

export type AboutRow = {
	label: string
	headingBefore: string
	headingEmphasis: string
	paragraphs: string[]
	pills: string[]
	imageUrl: string
	imageAlt: string
	reverse: boolean
}

export type HomeAboutContent = {
	isShowed: boolean
	eyebrow: string
	headline: string
	headlineEmphasis: string
	heroDescription: string
	heroCtaLabel: string
	heroCtaLink: string
	heroImageUrl: string
	rows: AboutRow[]
}

export type PortfolioSlide = {
	tag: string
	title: string
	meta: string
	imageUrl: string
}

export type HomePortfolioContent = {
	isShowed: boolean
	eyebrow: string
	headline: string
	headlineEmphasis: string
	description: string
	ctaLabel: string
	ctaLink: string
	heroImageUrl: string
	projects: PortfolioSlide[]
}

export type ProcessStep = {
	title: string
	description: string
}

export type HomeProcessContent = {
	isShowed: boolean
	eyebrow: string
	headline: string
	headlineEmphasis: string
	description: string
	ctaLabel: string
	heroImageUrl: string
	steps: ProcessStep[]
}

export type PricingFactor = {num: string; title: string; description: string}

export type HomePricingContent = {
	isShowed: boolean
	eyebrow: string
	headline: string
	headlineEmphasis: string
	heroDescription: string
	heroCtaLabel: string
	heroImageUrl: string
	introTitle: string
	introText: string
	factors: PricingFactor[]
	ctaLabel: string
	ctaTitle: string
	ctaSubtext: string
	ctaPrimaryLabel: string
	ctaSecondaryLabel: string
}

export type HomeContactContent = {
	isShowed: boolean
	eyebrow: string
	headline: string
	headlineEmphasis: string
	lead: string
	ctaLabel: string
	formTitle: string
	formSubtext: string
	firstNameLabel: string
	firstNamePlaceholder: string
	lastNameLabel: string
	lastNamePlaceholder: string
	emailLabel: string
	emailPlaceholder: string
	phoneLabel: string
	phonePlaceholder: string
	propertyAddressLabel: string
	propertyAddressPlaceholder: string
	serviceLabel: string
	servicePlaceholder: string
	messageLabel: string
	messagePlaceholder: string
	photoUrl: string
	photoAlt: string
}

export type HomeBeforeAfterBannerContent = {
	isShowed: boolean
	eyebrow: string
	headline: string
	headlineEmphasis: string
	description: string
	ctaLabel: string
	heroBackgroundUrl: string
}

export type BeforeAfterSlide = {
	name: string
	location: string
	duration: string
	year: string
	before: string
	after: string
}

export type PageHeroContent = {
	locationLabel: string
	titleBefore: string
	titleEmphasis: string
	description: string
	primaryCtaLabel: string
	primaryCtaLink: string
	secondaryCtaLabel: string
	secondaryCtaLink: string
	heroImageUrl: string
}

// ── About Page ───────────────────────────────────────────────────────────────

export type TimelineItem = {
	year: string
	title: string
	text: string
	highlight?: boolean
}

export type ValueCard = {
	icon: string
	num: string
	title: string
	body: string
}

export type TeamMember = {
	name: string
	role: string
	bio: string
	photoUrl: string
}

export type WhyRow = {
	num: string
	label: string
	title: string
	body: string
	pills: string[]
	imageUrl: string
	imageAlt: string
}

export type CertBadge = {
	icon: string
	name: string
}

export type GuaranteeCard = {
	icon: string
	title: string
	text: string
}

export type AboutPageContent = PageHeroContent & {
	heroIsShowed: boolean
	founderCardIsShowed: boolean
	whoIsShowed: boolean
	storyIsShowed: boolean
	valuesIsShowed: boolean
	teamIsShowed: boolean
	whyIsShowed: boolean
	certIsShowed: boolean
	valuesHeroBackgroundUrl: string
	whyBannerBackgroundUrl: string
	founderInitial: string
	founderName: string
	founderRole: string
	founderQuote: string
	founderStats: Stat[]
	// Who We Are
	whoEyebrow: string
	whoHeadline: string
	whoHeadlineEmphasis: string
	whoLead: string
	whoBody: string[]
	whoPills: string[]
	whoCtaLabel: string
	whoCtaLink: string
	// Our Story
	storyEyebrow: string
	storyHeadline: string
	storyHeadlineEmphasis: string
	storyLead: string
	timeline: TimelineItem[]
	// Values
	valuesEyebrow: string
	valuesHeadline: string
	valuesHeadlineEmphasis: string
	valuesDescription: string
	valueCards: ValueCard[]
	// Team
	teamEyebrow: string
	teamHeadline: string
	teamHeadlineEmphasis: string
	teamDescription: string
	teamMembers: TeamMember[]
	// Why Us
	whyEyebrow: string
	whyBannerHeadline: string
	whyBannerHeadlineEmphasis: string
	whyBannerDescription: string
	whyRows: WhyRow[]
	// Certifications
	certEyebrow: string
	certHeadline: string
	certHeadlineEmphasis: string
	certDescription: string
	certBadges: CertBadge[]
	guaranteeCards: GuaranteeCard[]
}

// ── Services Page ────────────────────────────────────────────────────────────

export type ServiceProcessStep = {
	icon: string
	title: string
	body: string
}

export type PricingHintCard = {
	icon: string
	title: string
	body: string
}

export type FaqItem = {
	question: string
	answer: string
}

export type ServicesPageContent = PageHeroContent & {
	heroIsShowed: boolean
	listIsShowed: boolean
	processIsShowed: boolean
	pricingIsShowed: boolean
	faqIsShowed: boolean
	processHeroBackgroundUrl: string
	// Process section
	processEyebrow: string
	processHeadline: string
	processHeadlineEmphasis: string
	processDescription: string
	processSteps: ServiceProcessStep[]
	// Pricing hint
	pricingEyebrow: string
	pricingHeadline: string
	pricingHeadlineEmphasis: string
	pricingBody: string
	pricingCards: PricingHintCard[]
	// FAQ
	faqEyebrow: string
	faqTitle: string
	faqTitleEmphasis: string
	faqSub: string
	faqItems: FaqItem[]
}

export type Review = {
	_id: string
	name: string
	location: string
	service: string
	rating: number
	comment: string
	approved: boolean
	_createdAt: string
}

export type ServiceDetail = {
	_id: string
	id: string
	pageSlug: string
	num: string
	icon: string
	stripName: string
	quickName: string
	quickSub: string
	eyebrow: string
	title: string
	lead: string
	includes: string[]
	meta: {key: string; val: string}[]
	imageUrl: string
	imageAlt: string
}

export type ServicePageHeroContent = {
	isShowed: boolean
	locationLabel: string
	primaryCtaLabel: string
	primaryCtaLink: string
	secondaryCtaLabel: string
	secondaryCtaLink: string
}

export type ServicePageContent = ServiceDetail & {
	heroIsShowed: boolean
	heroEyebrow: string
	heroTitleBefore: string
	heroTitleEmphasis: string
	heroDescription: string
	heroImageUrl: string
	detailIsShowed: boolean
	portfolioIsShowed: boolean
	portfolioEyebrow: string
	portfolioTitle: string
	portfolioTitleEmphasis: string
	portfolioDescription: string
	portfolioCategories: PortfolioCategory[]
	faqIsShowed: boolean
	faqEyebrow: string
	faqTitle: string
	faqTitleEmphasis: string
	faqSub: string
	faqItems: FaqItem[]
	seo: PageSeo
}

export type PortfolioPageContent = PageHeroContent & {stats: Stat[]}

export type ReviewsPageContent = {
	heroImageUrl: string
}

export type ContactsPageContent = {
	eyebrow: string
	titleBefore: string
	titleEmphasis: string
	description: string
	heroImageUrl: string
	formEyebrow: string
	formTitleBefore: string
	formTitleEmphasis: string
	formSubtext: string
	firstNameLabel: string
	firstNamePlaceholder: string
	lastNameLabel: string
	lastNamePlaceholder: string
	emailLabel: string
	emailPlaceholder: string
	phoneLabel: string
	phonePlaceholder: string
	locationLabel: string
	locationPlaceholder: string
	propertyAddressLabel: string
	propertyAddressPlaceholder: string
	servicesLabel: string
	budgetLabel: string
	startDateLabel: string
	startDatePlaceholder: string
	messageLabel: string
	messagePlaceholder: string
	sourceLabel: string
	sourcePlaceholder: string
}

export type DoorsCard = {
	title: string
	description: string
	imageKey: string
}

export type DoorsStep = {
	title: string
	description: string
}

export type DoorsProofStat = {
	value: string
	label: string
}

export type DoorsHighlight = {
	title: string
	description: string
	icon: string
	target: string
	cta: string
}

export type DoorsOverviewItem = {
	id: string
	title: string
	description: string
	imageKey: string
	items: string[]
}

export type DoorsPageContent = {
	seo: PageSeo
	heroEyebrow: string
	heroTitleBefore: string
	heroTitleEmphasis: string
	heroSubtitle: string
	heroPrimaryCtaLabel: string
	heroSecondaryCtaLabel: string
	heroImageAlt: string
	heroCaption: string
	highlightCards: DoorsHighlight[]
	overviewEyebrow: string
	overviewTitle: string
	overviewItems: DoorsOverviewItem[]
	areasEyebrow: string
	areasTitle: string
	areasBody: string
	serviceAreas: string[]
	whyEyebrow: string
	whyTitle: string
	whyPoints: DoorsStep[]
	faqEyebrow: string
	faqTitle: string
	faqTitleEmphasis: string
	faqSub: string
	faqItems: FaqItem[]
	estimateEyebrow: string
	estimateTitle: string
	estimateLead: string
	estimateSubmitLabel: string
	estimateNameLabel: string
	estimateNamePlaceholder: string
	estimateEmailLabel: string
	estimateEmailPlaceholder: string
	estimatePhoneLabel: string
	estimatePhonePlaceholder: string
	estimateServiceLabel: string
	estimateServicePlaceholder: string
	estimateMessageLabel: string
	estimateMessagePlaceholder: string
	residentialEyebrow: string
	residentialTitleBefore: string
	residentialTitleEmphasis: string
	residentialLead: string
	catalogResidentialLabel: string
	catalogCommercialLabel: string
	catalogRepairsLabel: string
	residentialWideAlt: string
	residentialWideCaption: string
	residentialCards: DoorsCard[]
	commercialEyebrow: string
	commercialTitleBefore: string
	commercialTitleEmphasis: string
	commercialLead: string
	commercialCtaLabel: string
	commercialCtaService: string
	commercialImageAlt: string
	commercialCards: DoorsCard[]
	repairsEyebrow: string
	repairsTitleBefore: string
	repairsTitleEmphasis: string
	repairsLead: string
	repairCards: DoorsCard[]
	emergencyEyebrow: string
	emergencyTitle: string
	emergencyLead: string
	emergencyCtaLabel: string
	emergencyService: string
	processEyebrow: string
	processTitleBefore: string
	processTitleEmphasis: string
	processLead: string
	processSteps: DoorsStep[]
	proofStats: DoorsProofStat[]
	proofLinkLabel: string
	proofLinkHref: string
}

export type PortfolioProject = {
	id: string
	num: string
	categories: PortfolioCategory[]
	name: string
	tags: string[]
	location: string
	duration: string
	year: string
	description: string
	specs: {key: string; val: string}[]
	gallery: {src: string; alt: string; title: string}[]
	baAfter: string
	baBefore: string
	baAfterAlt: string
	baBeforeAlt: string
}

export type HomePageContent = {
	hero: HeroContent
	numbers: HomeNumbersContent
	services: HomeServicesContent
	about: HomeAboutContent
	portfolio: HomePortfolioContent
	process: HomeProcessContent
	pricing: HomePricingContent
	contact: HomeContactContent
	testimonials: TestimonialSlide[]
	beforeAfter: BeforeAfterSlide[]
	beforeAfterBanner: HomeBeforeAfterBannerContent
	site: SiteSettingsContent
}
