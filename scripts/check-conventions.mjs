import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const roots = ['tests', 'helpers', 'fixtures', 'steps']
const ignored = [join('tests', '_bdd')]
const baselinePath = join(root, 'scripts', 'conventions-baseline.json')

const rules = {
  'no-wait-for-timeout': [/\bwaitForTimeout\s*\(/g],
  'data-testid-only': [
    /\.getBy(?:Text|Role|Label|Placeholder|AltText|Title)\s*\(/g,
    /\.(?:locator|waitForSelector|\$\$?)\s*\(\s*(?!['"`]\[data-testid)/g,
  ],
}

function listFiles(dir) {
  const rel = relative(root, dir)
  if (ignored.includes(rel)) return []
  let entries
  try {
    entries = readdirSync(dir)
  } catch {
    return []
  }
  return entries.flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return listFiles(path)
    return path.endsWith('.ts') ? [path] : []
  })
}

const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'))
const files = roots.flatMap((dir) => listFiles(join(root, dir)))
const failures = []
const stale = []

for (const [rule, patterns] of Object.entries(rules)) {
  const allowed = baseline[rule] ?? {}
  const counts = {}
  const hits = {}
  for (const file of files) {
    const key = relative(root, file).split(sep).join('/')
    readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
      const found = patterns.reduce((sum, pattern) => sum + (line.match(pattern)?.length ?? 0), 0)
      if (!found) return
      counts[key] = (counts[key] ?? 0) + found
      ;(hits[key] ??= []).push(`${key}:${index + 1}: ${line.trim()}`)
    })
  }
  for (const [file, count] of Object.entries(counts)) {
    const limit = allowed[file] ?? 0
    if (count > limit) failures.push(`[${rule}] ${file}: ${count} found, ${limit} allowed\n  ${hits[file].join('\n  ')}`)
  }
  for (const [file, limit] of Object.entries(allowed)) {
    const count = counts[file] ?? 0
    if (count < limit) stale.push(`[${rule}] ${file}: ${count} found, baseline allows ${limit}; lower it`)
  }
}

if (stale.length) console.log(`Baseline can be tightened:\n${stale.join('\n')}\n`)
if (failures.length) {
  console.error(
    'New occurrences break the AGENTS.md conventions (no waitForTimeout, getByTestId/data-testid selectors only):\n' +
      failures.join('\n'),
  )
  process.exit(1)
}
console.log('Conventions check passed.')
