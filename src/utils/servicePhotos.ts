import doorPhoto from '../assets/images/services/door-service.webp'
import lockoutCard from '../assets/images/services/vehicle-lockout-card.webp'
import lockoutHero from '../assets/images/services/vehicle-lockout-hero.webp'
import type {HomeServicesContent, ServiceCard} from './sanity'

type Asset = {src: string}

function assetSrc(file: Asset | string): string {
	return typeof file === 'string' ? file : file.src
}

export const doorServicePhoto = {
	src: assetSrc(doorPhoto),
	alt: 'Technician adjusting the lock on a white interior door.',
	cardPosition: '72% center',
	listPosition: '64% center',
}

export const vehicleLockoutPhoto = {
	src: assetSrc(lockoutHero),
	cardSrc: assetSrc(lockoutCard),
	heroSrc: assetSrc(lockoutHero),
	alt: 'Technician unlocking a car door in a parking lot.',
	cardPosition: 'center',
	listPosition: '72% center',
	heroPosition: 'center 38%',
}

function cardPath(link: string | undefined): string {
	return (link ?? '').split('#')[0].replace(/\/$/, '')
}

/**
 * Keep Doors on the homepage services row, using the local photo.
 * Vehicle lockout is omitted here: the row is renovation work, and the
 * homepage already has a lockout banner below this section.
 */
export function withStaticServiceCards(content: HomeServicesContent): HomeServicesContent {
	const cards: ServiceCard[] = content.cards
		.filter((card) => cardPath(card.link) !== '/services/vehicle-lockout')
		.map((card) => {
			if (cardPath(card.link) === '/services/doors') {
				return {...card, imageUrl: doorServicePhoto.src, imagePosition: doorServicePhoto.cardPosition}
			}
			return card
		})

	if (!cards.some((card) => cardPath(card.link) === '/services/doors')) {
		cards.push({
			name: 'Doors',
			link: '/services/doors/',
			imageUrl: doorServicePhoto.src,
			imagePosition: doorServicePhoto.cardPosition,
		})
	}

	return {...content, cards}
}
