import { readFile } from 'node:fs/promises'

const locales = ['en', 'fr']

function flattenKeys(value, prefix = '') {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return [prefix]
  }

  return Object.entries(value).flatMap(([key, child]) =>
    flattenKeys(child, prefix ? `${prefix}.${key}` : key),
  )
}

function countLeaves(value) {
  return flattenKeys(value).length
}

const translations = {}

for (const locale of locales) {
  const url = new URL(`../src/i18n/locales/${locale}.json`, import.meta.url)
  translations[locale] = JSON.parse(await readFile(url, 'utf8'))
}

const keySets = Object.fromEntries(
  locales.map((locale) => [locale, new Set(flattenKeys(translations[locale]))]),
)

const referenceLocale = locales[0]
const referenceKeys = keySets[referenceLocale]
let hasErrors = false

for (const locale of locales.slice(1)) {
  const missing = [...referenceKeys].filter((key) => !keySets[locale].has(key))
  const extra = [...keySets[locale]].filter((key) => !referenceKeys.has(key))

  if (missing.length > 0) {
    hasErrors = true
    console.error(`[${locale}] Missing keys:`)
    missing.forEach((key) => console.error(`  - ${key}`))
  }

  if (extra.length > 0) {
    hasErrors = true
    console.error(`[${locale}] Keys not present in ${referenceLocale}:`)
    extra.forEach((key) => console.error(`  - ${key}`))
  }
}

if (hasErrors) {
  process.exitCode = 1
} else {
  console.log(
    `i18n OK: ${countLeaves(translations[referenceLocale])} keys aligned across ${locales.join(', ')}.`,
  )
}
