// Refresh the Sanity `dev` dataset from `production`.
//
// `sanity dataset copy` is an advanced-plan feature, so this uses export + import.
// Production is only read. The archive is written outside the repo and always deleted.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

const SOURCE = 'production'
const TARGET = 'dev'

const npx = join(dirname(process.execPath), process.platform === 'win32' ? 'npx.cmd' : 'npx')

function sanity(args, { capture = false } = {}) {
	const result = spawnSync(npx, ['sanity', ...args], {
		cwd: process.cwd(),
		stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
		encoding: 'utf8',
	})
	if (result.error) throw result.error
	if (result.status !== 0) {
		const detail = capture ? `\n${result.stderr || result.stdout || ''}` : ''
		throw new Error(`sanity ${args.join(' ')} failed (exit ${result.status})${detail}`)
	}
	return capture ? result.stdout : ''
}

function datasetNames() {
	return sanity(['dataset', 'list'], { capture: true })
		.split('\n')
		.map((line) => line.trim())
		.filter(Boolean)
}

const dir = mkdtempSync(join(tmpdir(), 'formo-dataset-'))
const archive = join(dir, 'production.tar.gz')

try {
	console.log(`[dataset:sync-dev] Exporting "${SOURCE}" (read only)...`)
	sanity(['dataset', 'export', SOURCE, archive, '--overwrite'])

	if (!datasetNames().includes(TARGET)) {
		console.log(`[dataset:sync-dev] Creating public dataset "${TARGET}"...`)
		sanity(['dataset', 'create', TARGET, '--visibility', 'public'])
	}

	console.log(`[dataset:sync-dev] Importing into "${TARGET}"...`)
	sanity(['dataset', 'import', archive, '--dataset', TARGET, '--replace'])
	sanity(['dataset', 'visibility', 'set', TARGET, 'public'])

	console.log(`[dataset:sync-dev] Done. "${SOURCE}" was not modified. Documents that exist only in "${TARGET}" are left in place.`)
} finally {
	rmSync(dir, { recursive: true, force: true })
}
