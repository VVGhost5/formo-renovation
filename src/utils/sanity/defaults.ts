import {DEFAULT_FORM_PRIVACY_NOTICE} from '../formPrivacyNotice'
import {FORM_RESPONSE_NOTE, WORK_ESTIMATE_WITHIN} from '../responseTimes'
import type {
	DoorsPageContent,
	AboutPageContent,
	BeforeAfterSlide,
	ContactsPageContent,
	HomeAboutContent,
	HomeBeforeAfterBannerContent,
	HomeContactContent,
	HomeNumbersContent,
	HomePortfolioContent,
	HomePricingContent,
	HomeProcessContent,
	HomeServicesContent,
	HeroContent,
	PortfolioPageContent,
	ReviewsPageContent,
	ServiceDetail,
	ServicesPageContent,
	SiteSettingsContent,
	PageSeo,
	SiteMetadataPageKey,
	ServicePageHeroContent,
} from './types'

/** Municipalities we serve. Display names only — no province or country suffix. */
export const SERVICE_AREA_NAMES = [
	'Victoria',
	'Langford',
	'Colwood',
	'Saanich',
	'View Royal',
	'Esquimalt',
	'Oak Bay',
] as const

export const SERVICE_AREA_LABEL = SERVICE_AREA_NAMES.join(', ')

export const DEFAULT_HERO: HeroContent = {
	isShowed: true,
	locationLabel: '',
	titleLine1: '',
	description: '',
	primaryCtaLabel: '',
	secondaryCtaLabel: '',
	formTitle: 'Request a Free Estimate',
	formSubtext: "We'll get back to you within 24 hours",
	formNote: '',
	nameLabel: 'Name',
	namePlaceholder: 'Your name',
	phoneLabel: 'Phone number',
	phonePlaceholder: '+1 (250) 000-0000',
	emailLabel: 'Email',
	emailPlaceholder: 'mymail@example.com',
	propertyAddressLabel: 'Property address',
	propertyAddressPlaceholder: 'Street address, unit number, city',
	messageLabel: 'Message',
	messagePlaceholder: 'Describe your issue...',
	backgroundImageUrl: '',
	backgroundImageAlt: null,
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsContent = {
	testimonialsIsShowed: true,
	testimonialsBackgroundUrl: '',
	testimonialsBackgroundAlt: null,
	footerDescription: '',
	phone: '',
	workingHours: 'Mon – Sat, 8:00 AM – 6:00 PM',
	email: '',
	emailNote: FORM_RESPONSE_NOTE,
	notificationEmail: '',
	whatsapp: '',
	whatsappNote: '',
	serviceArea: SERVICE_AREA_LABEL,
	serviceAreaNote: '',
	instagramUrl: '',
	facebookUrl: '',
	houzzUrl: '',
	homestarsUrl: '',
	formPrivacyNotice: DEFAULT_FORM_PRIVACY_NOTICE,
	quickForm: {
		nameLabel: 'Name',
		namePlaceholder: 'Your name',
		emailLabel: 'Email',
		emailPlaceholder: 'mymail@example.com',
		phoneLabel: 'Phone number',
		phonePlaceholder: '+1 (250) 000-0000',
		propertyAddressLabel: 'Property address',
		propertyAddressPlaceholder: 'Street address, unit number, city',
		messageLabel: 'Tell us about your project',
		messagePlaceholder: 'Describe your issue...',
	},
}

export const DEFAULT_PAGE_SEO: Record<SiteMetadataPageKey, PageSeo> = {
	home: {
		title: 'Formo Renovations — Design & Renovation Solutions',
		description:
			'Premium renovation and interior finishing solutions for homes across Victoria and Vancouver Island, BC.',
		ogImageUrl: null,
		jsonLd: '',
	},
	aboutUs: {
		title: 'About Formo Renovations — Our Story, Team & Values',
		description:
			'Learn the story behind Formo Renovations — our team, values, and commitment to quality craftsmanship across Victoria and Vancouver Island, BC since 2016.',
		ogImageUrl: null,
		jsonLd: '',
	},
	services: {
		title: 'Our Services — Formo Renovations',
		description:
			'Full-range renovation and interior finishing services for Victoria and Vancouver Island — bathrooms, kitchens, flooring, full home renovations, and more.',
		ogImageUrl: null,
		jsonLd: '',
	},
	portfolio: {
		title: 'Renovation Portfolio — Formo Projects in Victoria, BC',
		description:
			'Browse our completed renovation projects across Victoria and Vancouver Island, BC — kitchens, bathrooms, living rooms, and full apartment transformations.',
		ogImageUrl: null,
		jsonLd: '',
	},
	reviews: {
		title: 'Client Reviews — Formo Renovations',
		description:
			'Read genuine client reviews from homeowners across Victoria and Vancouver Island, BC. Share your own experience with Formo Renovations.',
		ogImageUrl: null,
		jsonLd: '',
	},
	contacts: {
		title: 'Contact Us — Formo Renovations',
		description:
			'Get in touch with Formo Renovations. Free on-site consultations across Victoria and Vancouver Island, BC. Call, email, or fill in the form.',
		ogImageUrl: null,
		jsonLd: '',
	},
}

export const DEFAULT_HOME_NUMBERS: HomeNumbersContent = {
	isShowed: true,
	eyebrow: '',
	headline: '',
	stats: [],
}

export const DEFAULT_HOME_SERVICES: HomeServicesContent = {
	isShowed: true,
	eyebrow: '',
	title: '',
	titleAccent: '',
	cards: [],
}

export const DEFAULT_HOME_ABOUT: HomeAboutContent = {
	isShowed: true,
	eyebrow: '',
	headline: '',
	headlineEmphasis: '',
	heroDescription: '',
	heroCtaLabel: '',
	heroCtaLink: '',
	heroImageUrl: '',
	rows: [],
}

export const DEFAULT_HOME_PORTFOLIO: HomePortfolioContent = {
	isShowed: true,
	eyebrow: '',
	headline: '',
	headlineEmphasis: '',
	description: '',
	ctaLabel: '',
	ctaLink: '',
	heroImageUrl: '',
	projects: [],
}

export const DEFAULT_HOME_PROCESS: HomeProcessContent = {
	isShowed: true,
	eyebrow: '',
	headline: '',
	headlineEmphasis: '',
	description: '',
	ctaLabel: '',
	heroImageUrl: '',
	steps: [],
}

export const DEFAULT_HOME_PRICING: HomePricingContent = {
	isShowed: true,
	eyebrow: '',
	headline: '',
	headlineEmphasis: '',
	heroDescription: '',
	heroCtaLabel: '',
	heroImageUrl: '',
	introTitle: '',
	introText: '',
	factors: [],
	ctaLabel: '',
	ctaTitle: '',
	ctaSubtext: '',
	ctaPrimaryLabel: '',
	ctaSecondaryLabel: '',
}

export const DEFAULT_HOME_CONTACT: HomeContactContent = {
	isShowed: true,
	eyebrow: '',
	headline: '',
	headlineEmphasis: '',
	lead: '',
	ctaLabel: '',
	formTitle: '',
	formSubtext: '',
	firstNameLabel: 'First Name',
	firstNamePlaceholder: 'John',
	lastNameLabel: 'Last Name',
	lastNamePlaceholder: 'Smith',
	emailLabel: 'Email',
	emailPlaceholder: 'mymail@example.com',
	phoneLabel: 'Phone number',
	phonePlaceholder: '+1 (250) 000-0000',
	propertyAddressLabel: 'Property address',
	propertyAddressPlaceholder: 'Street address, unit number, city',
	serviceLabel: 'Service Interested In',
	servicePlaceholder: 'Select a service…',
	messageLabel: 'Tell Us About Your Project',
	messagePlaceholder: 'Describe your issue...',
	photoUrl: '',
	photoAlt: '',
}

export const DEFAULT_HOME_BEFORE_AFTER_BANNER: HomeBeforeAfterBannerContent = {
	isShowed: true,
	eyebrow: '',
	headline: '',
	headlineEmphasis: '',
	description: '',
	ctaLabel: '',
	heroBackgroundUrl: '',
}

export const DEFAULT_BEFORE_AFTER: BeforeAfterSlide[] = []

export const DEFAULT_PORTFOLIO_PAGE: PortfolioPageContent = {
	locationLabel: '',
	titleBefore: '',
	titleEmphasis: '',
	description: '',
	primaryCtaLabel: '',
	primaryCtaLink: '',
	secondaryCtaLabel: '',
	secondaryCtaLink: '',
	heroImageUrl: '',
	stats: [],
}

export const DEFAULT_SERVICES_PAGE: ServicesPageContent = {
	heroIsShowed: true,
	listIsShowed: true,
	processIsShowed: true,
	pricingIsShowed: true,
	faqIsShowed: true,
	locationLabel: '',
	titleBefore: '',
	titleEmphasis: '',
	description: '',
	primaryCtaLabel: '',
	primaryCtaLink: '',
	secondaryCtaLabel: '',
	secondaryCtaLink: '',
	heroImageUrl: '',
	processHeroBackgroundUrl: '',
	processEyebrow: '',
	processHeadline: '',
	processHeadlineEmphasis: '',
	processDescription: '',
	processSteps: [],
	pricingEyebrow: '',
	pricingHeadline: '',
	pricingHeadlineEmphasis: '',
	pricingBody: '',
	pricingCards: [],
	faqEyebrow: '',
	faqTitle: '',
	faqTitleEmphasis: '',
	faqSub: '',
	faqItems: [],
}

export const DEFAULT_ABOUT_PAGE: AboutPageContent = {
	heroIsShowed: true,
	founderCardIsShowed: false,
	whoIsShowed: true,
	storyIsShowed: false,
	valuesIsShowed: true,
	teamIsShowed: false,
	whyIsShowed: true,
	certIsShowed: true,
	locationLabel: '',
	titleBefore: '',
	titleEmphasis: '',
	description: '',
	primaryCtaLabel: '',
	primaryCtaLink: '',
	secondaryCtaLabel: '',
	secondaryCtaLink: '',
	heroImageUrl: '',
	valuesHeroBackgroundUrl: '',
	whyBannerBackgroundUrl: '',
	founderInitial: '',
	founderName: '',
	founderRole: '',
	founderQuote: '',
	founderStats: [],
	whoEyebrow: '',
	whoHeadline: '',
	whoHeadlineEmphasis: '',
	whoLead: '',
	whoBody: [],
	whoPills: [],
	whoCtaLabel: '',
	whoCtaLink: '',
	storyEyebrow: '',
	storyHeadline: '',
	storyHeadlineEmphasis: '',
	storyLead: '',
	timeline: [],
	valuesEyebrow: '',
	valuesHeadline: '',
	valuesHeadlineEmphasis: '',
	valuesDescription: '',
	valueCards: [],
	teamEyebrow: '',
	teamHeadline: '',
	teamHeadlineEmphasis: '',
	teamDescription: '',
	teamMembers: [],
	whyEyebrow: '',
	whyBannerHeadline: '',
	whyBannerHeadlineEmphasis: '',
	whyBannerDescription: '',
	whyRows: [],
	certEyebrow: '',
	certHeadline: '',
	certHeadlineEmphasis: '',
	certDescription: '',
	certBadges: [],
	guaranteeCards: [],
}

export const DEFAULT_REVIEWS_PAGE: ReviewsPageContent = {
	heroImageUrl: '',
}

export const DEFAULT_CONTACTS_PAGE: ContactsPageContent = {
	eyebrow: '',
	titleBefore: '',
	titleEmphasis: '',
	description: '',
	heroImageUrl: '',
	formEyebrow: '',
	formTitleBefore: '',
	formTitleEmphasis: '',
	formSubtext: '',
	firstNameLabel: 'First Name',
	firstNamePlaceholder: 'John',
	lastNameLabel: 'Last Name',
	lastNamePlaceholder: 'Smith',
	emailLabel: 'Email',
	emailPlaceholder: 'mymail@example.com',
	phoneLabel: 'Phone number',
	phonePlaceholder: '+1 (250) 000-0000',
	locationLabel: 'Project Location',
	locationPlaceholder: 'e.g. Fairfield, Victoria, BC',
	propertyAddressLabel: 'Property address',
	propertyAddressPlaceholder: 'Street address, unit number, city',
	servicesLabel: "Services You're Interested In",
	budgetLabel: 'Approximate Budget',
	startDateLabel: 'Ideal Start Date',
	startDatePlaceholder: 'e.g. September 2025, ASAP, or flexible',
	messageLabel: 'Tell Us About Your Project',
	messagePlaceholder: 'Describe your issue...',
	sourceLabel: 'How Did You Hear About Us?',
	sourcePlaceholder: 'Select an option…',
}

export const DEFAULT_DOORS_PAGE: DoorsPageContent = {
	seo: {
		title: 'Door Repair & Installation in Victoria, BC | Formo',
		description:
			'Door repair in Victoria, BC for exterior, interior, patio and sliding doors. Frame, jamb and hardware repairs, plus installation and replacement. Free estimate.',
		ogImageUrl: null,
		jsonLd: '',
	},
	heroEyebrow: 'Victoria & Vancouver Island',
	heroTitleBefore: 'Door Repair & Installation',
	heroTitleEmphasis: 'in Victoria, BC',
	heroSubtitle:
		'We repair and replace exterior, interior, patio and sliding doors in Victoria, BC, including frames, jambs, locks, rollers and weatherstripping.',
	heroPrimaryCtaLabel: 'Get a free estimate',
	heroSecondaryCtaLabel: 'Explore doors',
	heroImageAlt: 'Patio doors on a Victoria home',
	heroCaption: 'Door repair and installation in Victoria, BC',
	highlightCards: [
		{
			title: 'Door Repair',
			description:
				'Door adjustments, alignment and repairs for doors that stick, scrape or will not close, including locks, handles and weatherstripping.',
			icon: 'fa-solid fa-wrench',
			target: 'door-services',
			cta: 'See door repairs',
		},
		{
			title: 'Door Installation & Replacement',
			description:
				'Supply and installation of front, exterior and interior doors, including replacement of the door and frame together.',
			icon: 'fa-solid fa-door-open',
			target: 'front-and-exterior-doors',
			cta: 'See installation',
		},
		{
			title: 'Patio & Sliding Doors',
			description:
				'Repairs for patio and sliding doors that stick or will not glide, including rollers, tracks and locks, plus new installation.',
			icon: 'fa-solid fa-arrows-left-right',
			target: 'patio-sliding-doors',
			cta: 'See patio doors',
		},
		{
			title: 'Door Frame & Threshold Repair',
			description:
				'Repair or replace rotten, broken or loose door frames, jambs and thresholds on exterior and interior openings.',
			icon: 'fa-solid fa-hammer',
			target: 'door-frames',
			cta: 'See frame repair',
		},
	],
	overviewEyebrow: 'Services overview',
	overviewTitle: 'Door services in Victoria',
	overviewItems: [
		{
			id: 'door-services',
			title: 'Door Repair',
			description:
				'A door that sticks, scrapes, or will not latch can often be put right without replacing the slab. We realign the door, adjust the hinges, and repair locks, handles, and weatherstripping so it opens easily and seals again.',
			imageKey: 'front-entry',
			items: [
				'Entry door repair',
				'Exterior door repair',
				'Interior door repair',
				'Patio door repair',
				'Commercial and storefront door repair',
			],
		},
		{
			id: 'front-and-exterior-doors',
			title: 'Door Installation & Replacement',
			description:
				'When the slab is warped, damaged, or the wrong fit for the opening, we supply and install a new door. Front, exterior, and interior doors can be replaced on their own, or together with the frame when the opening needs it.',
			imageKey: 'glass-insert',
			items: [
				'Front entry door installation',
				'Exterior door replacement',
				'Interior door installation',
				'Door and frame replacement',
				'Glass insert replacement',
			],
		},
		{
			id: 'patio-sliding-doors',
			title: 'Patio & Sliding Doors',
			description:
				'A patio or sliding door that drags, jumps the track, or will not lock is usually a roller, track, or alignment problem. We repair those parts, and install a new sliding, French, or bi-fold door when the old one is worn out.',
			imageKey: 'patio-door',
			items: [
				'Sliding door roller replacement',
				'Track repair and realignment',
				'Patio door lock repair',
				'Weather seal replacement',
				'French and bi-fold door installation',
				'Sliding door replacement',
			],
		},
		{
			id: 'door-frames',
			title: 'Door Frame & Threshold Repair',
			description:
				'Rot, impact, or a loose jamb will keep a sound door from closing. We repair or replace door frames, jambs, and thresholds on exterior and interior openings, and replace only the part that will not hold.',
			imageKey: 'interior-door',
			items: [
				'Rotten door frame repair',
				'Door jamb repair and replacement',
				'Loose or broken frame repair',
				'Threshold replacement',
				'Exterior opening repair',
				'Interior frame repair',
			],
		},
	],
	areasEyebrow: 'Service area',
	areasTitle: 'Greater Victoria, BC',
	areasBody:
		'Formo is based in Victoria, BC. Free on-site assessments are available within 60 km of Victoria, with no travel charge. For the right project, the team also travels farther on Vancouver Island.',
	serviceAreas: [...SERVICE_AREA_NAMES],
	whyEyebrow: 'Why Formo',
	whyTitle: 'Why homeowners call Formo for door repair',
	whyPoints: [
		{
			title: 'Renovation experience',
			description: '10+ years of renovation experience and 150+ completed projects on Vancouver Island.',
		},
		{
			title: 'A written estimate',
			description: `A written estimate within ${WORK_ESTIMATE_WITHIN}, after the opening and the scope are clear.`,
		},
		{
			title: '6-month workmanship warranty',
			description:
				'A 6-month workmanship warranty on door repair and installation. Manufacturer warranties on doors and hardware are separate.',
		},
	],
	faqEyebrow: 'FAQ',
	faqTitle: 'Frequently asked questions',
	faqTitleEmphasis: '',
	faqSub: '',
	faqItems: [
		{
			question: 'Should I repair or replace my door?',
			answer:
				'Many door problems can be fixed without a new door. We look at the slab, frame, and hardware and recommend the option that will hold up.',
		},
		{
			question: 'Why does my door stick or not close?',
			answer:
				'Worn hinges, misalignment, swollen wood, and a shifted frame are the usual causes. An adjustment fixes many of them. A damaged frame or jamb may need repair or replacement.',
		},
		{
			question: 'Can you repair a rotten door frame?',
			answer:
				'Often, yes, when the rot is local. If the frame, jamb, or threshold is too far gone, we replace that part instead of the whole door.',
		},
		{
			question: 'Do you offer free estimates?',
			answer:
				'Yes. Send a short description and photos, and we will reply. If the door needs a look on site, we arrange that at no cost within our Victoria service area.',
		},
		{
			question: 'Is the work covered by a warranty?',
			answer:
				'Yes. Door repair and installation include a 6-month workmanship warranty. If something we did fails in that period, we come back and fix it. Warranties from the door or hardware manufacturer are separate and depend on the product.',
		},
		{
			question: 'Do you offer emergency opening for building doors?',
			answer:
				'No. We do not provide emergency opening for building doors. For that, look for another service. If your keys are locked inside a vehicle, see Vehicle Lockout Assistance.',
		},
	],
	estimateEyebrow: 'Your project starts here',
	estimateTitle: 'Let’s talk doors.',
	estimateLead: 'A few details. A clear next step.',
	estimateSubmitLabel: 'Request a free estimate',
	estimateNameLabel: 'Name',
	estimateNamePlaceholder: 'Your name',
	estimateEmailLabel: 'Email',
	estimateEmailPlaceholder: 'mymail@example.com',
	estimatePhoneLabel: 'Phone number',
	estimatePhonePlaceholder: '+1 (250) 000-0000',
	estimateServiceLabel: 'Service',
	estimateServicePlaceholder: 'Select a service',
	estimateMessageLabel: 'Project details',
	estimateMessagePlaceholder: 'Describe your issue...',
	residentialEyebrow: 'For your home',
	residentialTitleBefore: 'Make yourself',
	residentialTitleEmphasis: 'at home.',
	residentialLead: 'New installations and replacements.\nFrom the front step to the back garden.',
	catalogResidentialLabel: 'Residential',
	catalogCommercialLabel: 'Commercial & industrial',
	catalogRepairsLabel: 'Door repairs',
	residentialWideAlt: 'Sliding glass patio doors connecting a living room to a leafy garden',
	residentialWideCaption: 'Open up\nthe possibilities.',
	residentialCards: [
		{title: 'Front Entry Door', description: 'Make a welcoming first impression with a front entrance that suits your home.', imageKey: 'front-entry'},
		{title: 'Patio Door', description: 'Connect your living space and garden with sliding, French or bi-fold door options.', imageKey: 'patio-door'},
		{title: 'Sliding Closet Door', description: 'Make everyday storage easier with doors chosen to fit your room and opening.', imageKey: 'closet-door'},
		{title: 'Interior Door', description: 'Bring a consistent look to bedrooms, hallways and the spaces in between.', imageKey: 'interior-door'},
		{title: 'Door Glass Insert', description: 'Refresh the look of an existing entrance with a decorative or privacy glass insert.', imageKey: 'glass-insert'},
		{title: 'Garage Door', description: 'Explore replacement and new installation options for your garage entrance.', imageKey: 'garage-door'},
	],
	commercialEyebrow: 'For your business',
	commercialTitleBefore: 'A better entrance.',
	commercialTitleEmphasis: 'For every business.',
	commercialLead:
		'Entrances that welcome customers. Doors that work with your space. Explore installation options for commercial and industrial properties in Victoria.',
	commercialCtaLabel: 'Discuss your project',
	commercialCtaService: 'Commercial Door',
	commercialImageAlt: 'Contemporary commercial glass entry doors in dark aluminum frames',
	commercialCards: [
		{title: 'Commercial Door', description: 'Door installation and replacement for offices, shops and other commercial spaces.', imageKey: 'commercial-door'},
		{title: 'Commercial Glass Entry Door', description: 'Create a bright, welcoming entrance with commercial glass and aluminum doors.', imageKey: 'storefront-door'},
		{title: 'Commercial Fire-Rated Door', description: 'Discuss the specified fire rating, hardware and requirements for your project.', imageKey: 'fire-rated-door'},
		{title: 'Industrial Door', description: 'Explore door options suited to your building, access needs and day-to-day use.', imageKey: 'industrial-door'},
	],
	repairsEyebrow: 'Door repairs',
	repairsTitleBefore: 'Not quite right?',
	repairsTitleEmphasis: 'Let’s fix that.',
	repairsLead: 'Sticking, scraping, damaged or difficult to close?\nChoose your door type to start a repair enquiry.',
	repairCards: [
		{title: 'Entry Door Repair', description: 'Help with sticking doors, worn hinges, handles and everyday opening problems.', imageKey: 'front-entry'},
		{title: 'Exterior Door Repair', description: 'Discuss drafts, weather seals, alignment and damage around your outside entrance.', imageKey: 'glass-insert'},
		{title: 'Interior Door Repair', description: 'Get bedroom, hallway and other interior doors moving and closing smoothly again.', imageKey: 'interior-door'},
		{title: 'Patio Door Repair', description: 'Ask about difficult sliding, damaged tracks, rollers, locks and weather sealing.', imageKey: 'patio-door'},
		{title: 'Commercial Door Repair', description: 'Help with closers, hinges, hardware and daily access to your business.', imageKey: 'commercial-door'},
		{title: 'Storefront Door Repair', description: 'Discuss alignment, handles and closing problems with your glass storefront entrance.', imageKey: 'storefront-door'},
		{title: 'Residential Garage Door Repair', description: 'Tell us about noise, movement, hardware or opening issues with your garage door.', imageKey: 'garage-door'},
		{title: 'Commercial Garage Door Repair', description: 'Explore repair options for overhead doors serving a workshop or commercial property.', imageKey: 'industrial-door'},
	],
	emergencyEyebrow: 'Need a hand?',
	emergencyTitle: 'Ask about emergency garage door repair.',
	emergencyLead: 'Tell us what happened and confirm the next available appointment.',
	emergencyCtaLabel: 'Request assistance',
	emergencyService: 'Emergency Garage Door Repair',
	processEyebrow: 'Our process',
	processTitleBefore: 'Three steps to solve your door issue',
	processTitleEmphasis: '',
	processLead: '',
	processSteps: [
		{title: 'Consultation & assessment', description: 'Talk through your project, then assess the opening, measurements and scope on site.'},
		{title: 'A clear, written estimate', description: `Review materials, labour and timing before agreeing on the work and signing a contract. The written estimate is ready within ${WORK_ESTIMATE_WITHIN}.`},
		{title: 'Installation & quality checks', description: 'Coordinate the work, check the details and finish with a walkthrough of the completed project.'},
	],
	proofStats: [
		{value: '10+', label: 'Years of renovation experience'},
		{value: '150+', label: 'Renovation projects completed'},
		{value: 'Victoria &\nVancouver Island', label: 'Our home. Our service area.'},
	],
	proofLinkLabel: 'Meet our renovation clients',
	proofLinkHref: '/reviews/',
}

export const DEFAULT_SERVICE_PAGE_HERO: ServicePageHeroContent = {
	isShowed: true,
	locationLabel: '',
	primaryCtaLabel: '',
	primaryCtaLink: '#contact',
	secondaryCtaLabel: '',
	secondaryCtaLink: '/services/',
}

export const DEFAULT_SERVICES: ServiceDetail[] = []
