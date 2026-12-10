/**
 * After `sanity dataset import` of out/import.ndjson, this:
 *   1. points the landing pages and Site Settings at the imported documents
 *      instead of the sample ones,
 *   2. fills pages that already exist with their live content (out/patches.json),
 *   3. with --delete, deletes the sample documents and any images left unused.
 *
 *   npx sanity exec migrations/lcau-import/apply.js --with-user-token -- [--delete]
 *
 * Run from the studio folder. The dataset is the one in sanity.config.js,
 * unless SANITY_STUDIO_DATASET names another.
 */
import {readFileSync} from 'node:fs'
import {getCliClient} from 'sanity/cli'

const here = new URL('.', import.meta.url).pathname
const dataset = process.env.SANITY_STUDIO_DATASET || 'production'
// Raw, so queries see drafts as well as published documents
const client = getCliClient({apiVersion: '2025-08-15'}).withConfig({dataset, perspective: 'raw'})
const shouldDelete = process.argv.includes('--delete')
console.log(`Dataset: ${dataset}`)

const imported = readFileSync(`${here}out/import.ndjson`, 'utf8')
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line))
const importedIds = new Set(imported.map((doc) => doc._id))

// ---------------------------------------------------------------- images in patches

const uploaded = new Map()
const upload = async (url) => {
  if (!uploaded.has(url)) {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`${response.status} for ${url}`)
    const asset = await client.assets.upload('image', Buffer.from(await response.arrayBuffer()), {
      filename: decodeURIComponent(url.split('/').pop()),
      source: {name: 'lcau.mit.edu', id: url, url},
    })
    uploaded.set(url, asset._id)
  }
  return uploaded.get(url)
}
/** Swaps each _sanityAsset (which only the import tool reads) for an uploaded asset. */
const withAssets = async (value) => {
  if (Array.isArray(value)) return Promise.all(value.map(withAssets))
  if (!value || typeof value !== 'object') return value
  const out = {}
  for (const [k, v] of Object.entries(value)) {
    if (k === '_sanityAsset')
      out.asset = {_type: 'reference', _ref: await upload(v.replace(/^image@/, ''))}
    else out[k] = await withAssets(v)
  }
  return out
}

// ---------------------------------------------------------------- 1. references

const renamed = {
  'test-education-phd': 'education-phd-program',
  ...Object.fromEntries(
    imported
      .filter((doc) => doc._type === 'researchTheme')
      .map((doc) => [`test-${doc._id}`, doc._id]),
  ),
}
const swapRefs = (value) => {
  if (Array.isArray(value)) return value.map(swapRefs)
  if (!value || typeof value !== 'object') return value
  const out = {}
  for (const [k, v] of Object.entries(value))
    out[k] = k === '_ref' && renamed[v] ? renamed[v] : swapRefs(v)
  return out
}

const latest = (type, count, filter = '') =>
  client.fetch(
    `*[_type == $type && !(_id in path("drafts.**")) && !(_id match "test-*") ${filter}] | order(coalesce(date, start, year) desc)[0...$count]._id`,
    {
      type,
      count,
    },
  )
const refs = (ids) =>
  ids.map((_ref) => ({_key: _ref.slice(-12).replace(/\W/g, ''), _type: 'reference', _ref}))

/** A document and its draft, whichever exist. */
const withDraft = async (id) =>
  (await Promise.all([id, `drafts.${id}`].map((each) => client.getDocument(each)))).filter(Boolean)

const tx = client.transaction()
const landings = [
  'siteSettings',
  'page-education',
  'page-grants',
  'page-news',
  'homepage',
  'page-collaborations',
]
for (const doc of (await Promise.all(landings.map(withDraft))).flat()) {
  const id = doc._id.replace(/^drafts\./, '')
  const {_rev, _createdAt, _updatedAt, ...rest} = doc
  const next = swapRefs(rest)

  if (id === 'page-news') next.featuredNews = refs(await latest('news', 3))
  if (id === 'page-grants')
    for (const module of next.modules ?? []) {
      // Hand-picked research cards under the Seed Grants section: research
      // that came out of seed grants, newest first
      if (module.cards?.source === 'picked' || module.cards?.documents)
        module.cards.documents = refs(
          await latest(
            'research',
            4,
            '&& pt::text(modules[_type == "textModule"].text) match "seed grant"',
          ),
        )
    }
  tx.createOrReplace(next)
}

// ---------------------------------------------------------------- 2. live content

const patches = JSON.parse(readFileSync(`${here}out/patches.json`, 'utf8'))
for (const patch of patches) {
  const {id, ...fields} = await withAssets(patch)
  const versions = await withDraft(id)
  if (!versions.length) console.warn(`No ${id}; skipped`)
  for (const current of versions) {
    const set = {}
    // Keep an intro already written for the new site
    if (fields.intro && !current.intro?.length) set.intro = fields.intro
    if (fields.modules) set.modules = fields.modules
    if (fields.heroSlides?.length) set.heroSlides = fields.heroSlides
    if (fields.featured?.length) set.featured = fields.featured
    if (Object.keys(set).length) tx.patch(current._id, (p) => p.set(set))
  }
}
const result = await tx.commit({visibility: 'async'})
console.log(
  `Updated ${result.documentIds.length} pages and settings; uploaded ${uploaded.size} images`,
)

// ---------------------------------------------------------------- 3. samples

if (shouldDelete) {
  const types = [
    'caseStudy',
    'course',
    'educationPage',
    'event',
    'exhibition',
    'grant',
    'news',
    'opportunity',
    'person',
    'research',
    'researchField',
    'researchTheme',
  ]
  // Only the samples: test-… documents and the lorem-ipsum grants. SPURS has
  // no page on the live site, so its sample page stays for now; documents
  // made in the Studio, like a new page's draft, are left alone.
  const keep = new Set(['test-education-spurs'])
  const stale = (await client.fetch(`*[_type in $types]._id`, {types})).filter((id) => {
    const base = id.replace(/^drafts\./, '')
    return /^(test-|grant-seed)/.test(base) && !importedIds.has(base) && !keep.has(base)
  })
  for (let i = 0; i < stale.length; i += 100) {
    const del = client.transaction()
    stale.slice(i, i + 100).forEach((id) => del.delete(id))
    await del.commit({visibility: 'sync'})
  }
  console.log(`Deleted ${stale.length} sample documents`)

  const unused = await client.fetch(
    `*[_type in ["sanity.imageAsset", "sanity.fileAsset"] && count(*[references(^._id)]) == 0]._id`,
  )
  for (let i = 0; i < unused.length; i += 100) {
    const del = client.transaction()
    unused.slice(i, i + 100).forEach((id) => del.delete(id))
    await del.commit({visibility: 'sync'})
  }
  console.log(`Deleted ${unused.length} unused images`)
}
