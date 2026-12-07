const DAY_INDEX: Record<string, number> = {
	sun: 0,
	mon: 1,
	tue: 2,
	wed: 3,
	thu: 4,
	fri: 5,
	sat: 6,
}

const HOURS_PATTERN =
	/^(sun|mon|tue|wed|thu|fri|sat)\s*[–—-]\s*(sun|mon|tue|wed|thu|fri|sat)\s*,\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)\s*[–—-]\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i

const VANCOUVER = 'America/Vancouver'

function toMinutes(hour: number, minute: number, meridiem: string): number {
	let normalized = hour % 12
	if (meridiem.toLowerCase() === 'pm') normalized += 12
	return normalized * 60 + minute
}

function dayInRange(day: number, start: number, end: number): boolean {
	if (start <= end) return day >= start && day <= end
	return day >= start || day <= end
}

function minutesInRange(minutes: number, start: number, end: number): boolean {
	if (start === end) return true
	if (start < end) return minutes >= start && minutes < end
	return minutes >= start || minutes < end
}

export function vancouverNow(date = new Date()): {day: number; minutes: number} | null {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: VANCOUVER,
		weekday: 'short',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23',
	}).formatToParts(date)

	const weekday = parts.find((part) => part.type === 'weekday')?.value.slice(0, 3).toLowerCase() ?? ''
	const day = DAY_INDEX[weekday]
	if (day === undefined) return null

	let hour = Number(parts.find((part) => part.type === 'hour')?.value ?? '')
	const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? '')
	if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null
	if (hour === 24) hour = 0

	return {day, minutes: hour * 60 + minute}
}

/** True when `label` (e.g. "Mon – Sat, 8:00 AM – 6:00 PM") covers the current Victoria time. */
export function isWithinWorkingHours(label: string, date = new Date()): boolean | null {
	const match = label.trim().match(HOURS_PATTERN)
	if (!match) return null

	const startDay = DAY_INDEX[match[1].toLowerCase()]
	const endDay = DAY_INDEX[match[2].toLowerCase()]
	const startMinutes = toMinutes(Number(match[3]), Number(match[4] ?? 0), match[5])
	const endMinutes = toMinutes(Number(match[6]), Number(match[7] ?? 0), match[8])
	const now = vancouverNow(date)
	if (!now) return null
	if (!dayInRange(now.day, startDay, endDay)) return false
	return minutesInRange(now.minutes, startMinutes, endMinutes)
}
