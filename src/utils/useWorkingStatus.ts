import {onMounted, onUnmounted, ref, toValue, watch, type MaybeRefOrGetter} from 'vue'
import {isWithinWorkingHours} from './workingHours'

const FALLBACK_HOURS = 'Mon – Sat, 8:00 AM – 6:00 PM'

export function useWorkingStatus(hours: MaybeRefOrGetter<string | undefined>) {
	const online = ref<boolean | null>(null)

	function refresh() {
		const label = toValue(hours)?.trim() || FALLBACK_HOURS
		online.value = isWithinWorkingHours(label)
	}

	refresh()

	let timer = 0
	onMounted(() => {
		refresh()
		timer = window.setInterval(refresh, 30_000)
	})
	onUnmounted(() => window.clearInterval(timer))
	watch(() => toValue(hours), refresh)

	return online
}
