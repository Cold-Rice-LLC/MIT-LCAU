/**
 * Turns the crawled lcau.mit.edu (Drupal) pages into Sanity documents.
 *
 *   node build.js <crawl dir>
 *
 * <crawl dir>/all holds one HTML file per page, named after its path with
 * "/" as "_" (/news/foo → _news_foo.html), and <crawl dir>/people-role-N.html
 * the People listing filtered by each role. Writes out/import.ndjson for
 * `sanity dataset import`, with images as _sanityAsset URLs the import
 * downloads, and out/report.md listing what needs a person's eye.
 *
 * IDs are fixed (news-<slug>, person-<slug>…), so importing again with
 * --replace updates documents rather than duplicating them.
 */
import {mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import * as cheerio from 'cheerio'

const ORIGIN = 'https://lcau.mit.edu'
const crawlDir = process.argv[2]
if (!crawlDir) throw new Error('Usage: node build.js <crawl dir>')

const pages = Object.fromEntries(
  readdirSync(join(crawlDir, 'all'))
    .filter((file) => file.endsWith('.html'))
    .map((file) => [
      file === '_home.html' ? '/' : file.slice(0, -5).replaceAll('_', '/'),
      readFileSync(join(crawlDir, 'all', file), 'utf8'),
    ]),
)
const pathsUnder = (section) =>
  Object.keys(pages)
    .filter((path) => path.startsWith(`/${section}/`))
    .sort()
const slugOf = (path) => path.split('/').pop()

const report = {unmatchedPeople: new Map(), issuu: [], notes: []}

// ---------------------------------------------------------------- helpers

let keyCount = 0
const key = () => (keyCount++).toString(36).padStart(6, 'k')

const clean = (text) => text.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()

/** The full-size original of a Drupal image-style URL. */
const originalImage = (src) => {
  const url = new URL(src, ORIGIN)
  url.pathname = url.pathname.replace(/\/styles\/[^/]+\/public\//, '/')
  url.search = ''
  return url.href
}

const figure = (src, caption) => ({
  _key: key(),
  _type: 'figure',
  _sanityAsset: `image@${originalImage(src)}`,
  ...(caption ? {caption} : {}),
})
// A top-level image field, which takes no _key
const image = (src, type = 'figure') => {
  if (!src) return undefined
  const {_key, ...rest} = figure(src)
  return {...rest, _type: type}
}

const ref = (_ref) => ({_key: key(), _type: 'reference', _ref})
const ref1 = (_ref) => ({_type: 'reference', _ref})

/** The video page a Drupal oEmbed or player iframe shows. */
const videoUrl = (src) => {
  const url = new URL(src.replace(/&amp;/g, '&'), ORIGIN)
  if (url.pathname === '/media/oembed') {
    // Vimeo's tracking query goes; YouTube's ?v= is the video
    const page = url.searchParams.get('url')
    return /youtube\.com\/watch/.test(page ?? '') ? page : page?.split('?')[0]
  }
  const vimeo = src.match(/player\.vimeo\.com\/video\/(\d+)/)
  if (vimeo) return `https://vimeo.com/${vimeo[1]}`
  const youtube = src.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/)
  if (youtube) return `https://www.youtube.com/watch?v=${youtube[1]}`
  return undefined
}

const dateOnly = (iso) => iso?.slice(0, 10)
const parseDate = (text) => {
  const date = new Date(`${clean(text)} 12:00 UTC`)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10)
}

// ---------------------------------------------------------------- IDs and links

const ids = new Map() // live path → Sanity ID
for (const [section, prefix] of [
  ['news', 'news'],
  ['events', 'event'],
  ['research', 'research'],
  ['people', 'person'],
  ['courses', 'course'],
])
  for (const path of pathsUnder(section)) ids.set(path, `${prefix}-${slugOf(path)}`)
// Pages that already exist in Sanity
ids.set('/about', '0955dd37-c408-4692-89e7-8afd24ff1789')
ids.set('/contact', '0955dd37-c408-4692-89e7-8afd24ff1789')
ids.set('/positions', '0955dd37-c408-4692-89e7-8afd24ff1789')
ids.set('/phd-program', 'education-phd-program')
ids.set('/engage-connect', 'page-collaborations')
ids.set('/people', 'page-people')
ids.set('/news', 'page-news')
ids.set('/events', 'page-events')
ids.set('/research', 'page-research')
ids.set('/supportedcourses', 'page-education')
ids.set('/courses', 'page-education')
ids.set('/', 'homepage')

// Pages the import leaves out, which internal links mustn't point at
const skipped = new Set(['/research/about-center-video'])

/** A link annotation's fields for an href on the live site. */
const linkTarget = (href) => {
  href = href.trim()
  if (/^(mailto|tel):/i.test(href))
    return {linkType: 'external', externalUrl: href.replace(/\s/g, '')}
  let url
  try {
    url = new URL(href, ORIGIN)
  } catch {
    return undefined
  }
  if (url.hostname.replace(/^www\./, '') === 'lcau.mit.edu') {
    const path = decodeURI(url.pathname).replace(/\/$/, '') || '/'
    const id = ids.get(path)
    if (id && !skipped.has(path))
      return {
        linkType: 'internal',
        internalLink: ref1(id),
        ...(url.hash.length > 1 ? {suffix: url.hash} : {}),
      }
  }
  if (!/^https?:$/.test(url.protocol)) return undefined
  return {linkType: 'external', externalUrl: url.href}
}

const navLink = (label, href) => {
  const target = linkTarget(href)
  return target && {_key: key(), _type: 'navLink', label: clean(label), ...target}
}

// ---------------------------------------------------------------- rich text

const BLOCK_TAGS = new Set([
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'div',
  'blockquote',
  'section',
  'article',
  'figure',
  'figcaption',
  'table',
  'tbody',
  'thead',
  'tr',
  'td',
  'th',
  'pre',
  'hr',
  'iframe',
  'img',
  'center',
  'dl',
  'dt',
  'dd',
  'address',
])

/**
 * Drupal rich text as a list of pieces in order: Portable Text blocks, and
 * the images and embeds found inside it, which become modules of their own.
 */
const richPieces = ($, root) => {
  const pieces = []
  let block = null
  let list = []

  const startBlock = (style = 'normal', listItem) => {
    block = {_key: key(), _type: 'block', style, markDefs: [], children: []}
    if (listItem) Object.assign(block, {listItem, level: list.length})
    pieces.push({kind: 'block', block})
  }
  const endBlock = () => {
    if (!block) return
    // Trim the ends and drop empty blocks
    const {children} = block
    while (children.length && !children[0].text.trim()) children.shift()
    while (children.length && !children.at(-1).text.trim()) children.pop()
    if (children.length) {
      children[0].text = children[0].text.replace(/^\s+/, '')
      children.at(-1).text = children.at(-1).text.replace(/\s+$/, '')
      // Merge neighbours with the same marks
      block.children = children.reduce((merged, span) => {
        const last = merged.at(-1)
        if (last && last.marks.join() === span.marks.join()) last.text += span.text
        else merged.push(span)
        return merged
      }, [])
    } else
      pieces.splice(
        pieces.findIndex((piece) => piece.block === block),
        1,
      )
    block = null
  }
  const addText = (text, marks) => {
    text = text.replace(/ /g, ' ').replace(/[ \t\r\n]+/g, ' ')
    if (!text) return
    if (!block) {
      if (!text.trim()) return
      startBlock()
    }
    block.children.push({_key: key(), _type: 'span', marks: [...marks], text})
  }

  const media = (node) => {
    const $node = $(node)
    if (node.name === 'img') {
      const src = $node.attr('src')
      if (src && !src.startsWith('data:')) pieces.push({kind: 'image', src, alt: $node.attr('alt')})
      return
    }
    const src = $node.attr('src') || ''
    const video = videoUrl(src)
    if (video) pieces.push({kind: 'video', url: video, title: $node.attr('title')})
    else if (/issuu\.com/.test(src)) {
      const doc = src.match(/[?&]d=([^&]+)/)?.[1]
      const user = src.match(/[?&]u=([^&]+)/)?.[1]
      pieces.push({
        kind: 'issuu',
        url:
          doc && user ? `https://issuu.com/${user}/docs/${doc}` : src.replace(/^\/\//, 'https://'),
      })
    } else if (src) report.notes.push(`Dropped an embed: ${src}`)
  }

  const walk = (node, marks) => {
    if (node.type === 'text') return addText(node.data, marks)
    if (node.type !== 'tag') return
    const tag = node.name
    const $node = $(node)

    if (tag === 'img' || tag === 'iframe') {
      endBlock()
      return media(node)
    }
    if (tag === 'article' && $node.hasClass('media')) {
      endBlock()
      return $node.find('iframe, img').each((_, child) => media(child))
    }
    if (tag === 'br') return addText('\n', marks)
    if (['script', 'style', 'svg', 'button', 'form', 'input'].includes(tag)) return

    if (tag === 'ul' || tag === 'ol') {
      endBlock()
      list.push(tag === 'ul' ? 'bullet' : 'number')
      $node.contents().each((_, child) => walk(child, marks))
      endBlock()
      list.pop()
      return
    }
    if (tag === 'li') {
      endBlock()
      startBlock('normal', list.at(-1) ?? 'bullet')
      $node.contents().each((_, child) => walk(child, marks))
      endBlock()
      return
    }
    if (/^h[1-6]$/.test(tag)) {
      endBlock()
      startBlock('h3')
      $node.contents().each((_, child) => walk(child, marks))
      endBlock()
      return
    }
    if (BLOCK_TAGS.has(tag)) {
      endBlock()
      $node.contents().each((_, child) => walk(child, marks))
      endBlock()
      return
    }

    // Inline
    let next = marks
    if (tag === 'strong' || tag === 'b') next = [...marks, 'strong']
    else if (tag === 'em' || tag === 'i') next = [...marks, 'em']
    else if (tag === 'a' && $node.attr('href')) {
      const target = linkTarget($node.attr('href'))
      if (target) {
        if (!block) startBlock()
        const markKey = key()
        block.markDefs.push({_key: markKey, _type: 'link', ...target})
        next = [...marks, markKey]
      }
    }
    $node.contents().each((_, child) => walk(child, next))
  }

  $(root)
    .contents()
    .each((_, child) => walk(child, []))
  endBlock()

  // A heading on its own (bold-only paragraph) stays as text. Drop unused
  // mark definitions left by empty links.
  for (const {block: b} of pieces.filter((piece) => piece.kind === 'block')) {
    const used = new Set(b.children.flatMap((child) => child.marks))
    b.markDefs = b.markDefs.filter((def) => used.has(def._key))
    if (b.style === 'h3')
      b.children.forEach((child) => (child.marks = child.marks.filter((m) => m !== 'strong')))
  }
  return pieces
}

const blocksOf = ($, root) =>
  root && $(root).length
    ? richPieces($, root)
        .filter((piece) => piece.kind === 'block')
        .map((piece) => piece.block)
    : []

const plainOf = (blocks) =>
  blocks.map((b) => b.children.map((child) => child.text).join('')).join('\n\n')

/** About two sentences of text, for an excerpt. */
const excerptOf = (text, max = 240) => {
  text = clean(text)
  if (text.length <= max) return text
  const sentences = text.match(/[^.!?]+[.!?]+["”’)]*\s*/g) ?? []
  let out = ''
  for (const sentence of sentences) {
    if ((out + sentence).length > max) break
    out += sentence
  }
  return out.trim() || `${text.slice(0, max).replace(/\s+\S*$/, '')}…`
}

// ---------------------------------------------------------------- modules

const imagesModule = (figures, heading) =>
  figures.length > 2
    ? {
        _key: key(),
        _type: 'galleryModule',
        display: 'carousel',
        images: figures,
        ...(heading ? {heading} : {}),
      }
    : {_key: key(), _type: 'imagesModule', images: figures}

const videoModule = (url, caption, heading) => ({
  _key: key(),
  _type: 'videoModule',
  ...(heading ? {heading} : {}),
  video: {_type: 'video', url, ...(caption ? {caption} : {})},
})

const textModule = (text, heading, extra = {}) => ({
  _key: key(),
  _type: 'textModule',
  ...(heading ? {heading, headingStyle: 'small'} : {}),
  text,
  size: 'regular',
  ...extra,
})

/** Rich-text pieces as modules: text runs, then each image group or video. */
const piecesToModules = (pieces, heading, path) => {
  const modules = []
  let text = []
  let images = []
  const flushText = () => {
    if (text.length) modules.push(textModule(text, modules.length ? undefined : heading))
    text = []
  }
  const flushImages = () => {
    if (images.length) modules.push(imagesModule(images))
    images = []
  }
  for (const piece of pieces) {
    if (piece.kind === 'block') {
      flushImages()
      text.push(piece.block)
    } else if (piece.kind === 'image') {
      flushText()
      images.push(figure(piece.src))
    } else if (piece.kind === 'video') {
      flushText()
      flushImages()
      modules.push(
        videoModule(
          piece.url,
          piece.title && !/^vimeo|youtube/i.test(piece.title) ? piece.title : undefined,
        ),
      )
    } else if (piece.kind === 'issuu') {
      report.issuu.push(`${path}: ${piece.url}`)
      flushImages()
      const markKey = key()
      text.push({
        _key: key(),
        _type: 'block',
        style: 'normal',
        markDefs: [{_key: markKey, _type: 'link', linkType: 'external', externalUrl: piece.url}],
        children: [
          {_key: key(), _type: 'span', marks: [markKey], text: 'View the publication on Issuu'},
        ],
      })
    }
  }
  flushText()
  flushImages()
  headModules(modules, heading)
  return modules
}

/**
 * Puts a heading on the first of some modules, unless one has it already.
 * Images modules take no heading, so that one becomes a gallery. Returns
 * whether the heading found a place.
 */
const headModules = (modules, heading) => {
  if (!heading) return true
  if (modules.some((m) => m.heading)) return true
  const first = modules[0]
  if (!first || first._type === 'quoteModule') return false
  if (first._type === 'imagesModule') first._type = 'galleryModule'
  if (first._type === 'galleryModule') first.display ??= 'carousel'
  first.heading = heading
  if (first._type === 'textModule') first.headingStyle = 'small'
  return true
}

/** The page's Drupal paragraphs ("Content options") as modules. */
const paragraphModules = ($, container, path) => {
  const modules = []
  // A section header whose paragraph made nothing heads the next one
  let pending
  $(container)
    .children('.field__item')
    .children('.paragraph')
    .each((_, paragraph) => {
      const $p = $(paragraph)
      const type = ($p.attr('class').match(/paragraph--type--([\w-]+)/) || [])[1]
      const heading =
        clean(
          $p
            .find(
              '> .container > .field--name-field-section-header, > .field--name-field-section-header',
            )
            .first()
            .text(),
        ) || pending
      const before = modules.length

      if (type === 'basic-text') {
        const body = $p.find('.field--name-field-basic-text').first()
        const made = piecesToModules(richPieces($, body), heading, path)
        modules.push(...made)
      } else if (type === 'image-with-caption') {
        const figures = $p
          .find('article.media')
          .toArray()
          .map((media) => {
            const $m = $(media)
            const caption = [
              clean($m.find('.field--name-field-image-caption').text()),
              clean($m.find('.field--name-field-additional-text').text()),
            ]
              .filter(Boolean)
              .join(' ')
            return figure($m.find('img').attr('src'), caption || undefined)
          })
        if (figures.length) modules.push(imagesModule(figures, heading))
      } else if (type === 'youtube-video') {
        $p.find('iframe').each((_, iframe) => {
          const url = videoUrl($(iframe).attr('src'))
          // An Issuu booklet in a video's place, as a link like those in text
          if (url && /issuu\.com/.test(url)) {
            modules.push(...piecesToModules([{kind: 'issuu', url}], heading, path))
          } else if (url) modules.push(videoModule(url, undefined, heading))
        })
      } else if (type === 'callout-text') {
        const quote = clean($p.find('.field--name-field-callout-text').text())
        if (quote) modules.push({_key: key(), _type: 'quoteModule', quote})
      } else if (type === 'expand-collapse') {
        const items = $p
          .find('.paragraph--type--expand-collapse-item')
          .toArray()
          .map((item) => ({
            _key: key(),
            _type: 'accordionItem',
            title: clean($(item).find('.field--name-field-expand-collapse-heading').text()),
            text: blocksOf($, $(item).find('.field--name-field-expand-collapse-content')),
          }))
        if (items.length)
          modules.push({
            _key: key(),
            _type: 'accordionModule',
            ...(heading ? {heading} : {}),
            items,
          })
      } else if (type === 'horizontal-cards-projects') {
        // Becomes Related Research on the document
      } else if (type === 'sidebar-text') {
        const text = blocksOf($, $p.find('.field--name-field-sidebar-text'))
        if (text.length)
          modules.push(
            textModule(
              text,
              clean($p.find('.field--name-field-sidebar-header').text()) || undefined,
            ),
          )
      } else {
        report.notes.push(`${path}: left out a “${type}” paragraph`)
      }
      pending = headModules(modules.slice(before), heading) ? undefined : heading
    })
  if (pending) report.notes.push(`${path}: heading “${pending}” with nothing under it`)
  return modules
}

// ---------------------------------------------------------------- reading a page

const load = (path) => {
  const $ = cheerio.load(pages[path])
  const $article = $('article.node--view-mode-full').first()
  return {$, $article}
}
const fieldText = ($, $scope, name) =>
  clean($scope.find(`.field--name-field-${name} .field__item`).first().text())
const fieldItems = ($, $scope, name) =>
  $scope
    .find(`.field--name-field-${name} .field__item`)
    .toArray()
    .map((item) => clean($(item).text()))
const featuredImages = ($, $article) =>
  $article
    .find('.field--name-field-featured-images img')
    .toArray()
    .map((img) => $(img).attr('src'))
const contentModules = ($, $article, path) =>
  paragraphModules($, $article.find('.field--name-field-content-options').first(), path)

/** Featured images, which Drupal shows at the top, then the body. */
const bodyModules = ($, $article, path) => {
  const images = featuredImages($, $article)
  return [
    ...(images.length ? [imagesModule(images.map((src) => figure(src)))] : []),
    ...contentModules($, $article, path),
  ]
}

const firstText = (modules) => {
  const text = modules.find((m) => m._type === 'textModule')?.text
  return text ? plainOf(text.filter((b) => b.style === 'normal')) : ''
}

// ---------------------------------------------------------------- people

const docs = []

const roleIds = {
  7: 'role-affiliated-faculty',
  8: 'role-research-staff',
  9: 'role-phd-student',
  15: 'role-visiting-scholar',
  16: 'role-administrative-staff',
  19: 'role-phd-alumni',
}
const rolesByPath = new Map()
for (const [term, roleId] of Object.entries(roleIds)) {
  const $ = cheerio.load(readFileSync(join(crawlDir, `people-role-${term}.html`), 'utf8'))
  $('article.node--type-staff-people a.card-link').each((_, a) => {
    const path = $(a).attr('href')
    rolesByPath.set(path, [...(rolesByPath.get(path) ?? []), roleId])
  })
}

const peopleByName = new Map()
const normalName = (name) =>
  clean(name)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\b(dr|prof|professor)\.?\s+/gi, '')
    .replace(/[.,]/g, '')
    .toLowerCase()

for (const path of pathsUnder('people')) {
  const {$, $article} = load(path)
  const name = clean($article.find('h1').first().text())
  const titles = clean($article.find('.prof-titles').first().text())
  const photo = $article.find('.field--name-field-person-photo img').first().attr('src')
  const contact = [
    ['Visit Me', fieldText($, $article, 'location')],
    ['Call Me', fieldText($, $article, 'phone')],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => ({
      _key: key(),
      _type: 'block',
      style: 'normal',
      markDefs: [],
      children: [{_key: key(), _type: 'span', marks: [], text: `${label}: ${value}`}],
    }))
  const email = fieldText($, $article, 'email')
  if (email) {
    const markKey = key()
    contact.push({
      _key: key(),
      _type: 'block',
      style: 'normal',
      markDefs: [
        {_key: markKey, _type: 'link', linkType: 'external', externalUrl: `mailto:${email}`},
      ],
      children: [{_key: key(), _type: 'span', marks: [markKey], text: email}],
    })
  }
  const links = $article
    .find('.field--name-field-people-links a')
    .toArray()
    .map((a) => navLink($(a).text(), $(a).attr('href')))
    .filter(Boolean)
  const roles = rolesByPath.get(path) ?? []
  if (!roles.length) report.notes.push(`${path}: no role on the live site`)
  if (!photo) report.notes.push(`${path}: no photo (required in Sanity)`)

  const id = ids.get(path)
  peopleByName.set(normalName(name), id)
  docs.push({
    _id: id,
    _type: 'person',
    name,
    slug: {_type: 'slug', current: slugOf(path)},
    roles: roles.map(ref),
    positions: titles ? titles.split(/\s*;\s*/).filter(Boolean) : undefined,
    photo: image(photo, 'image'),
    bio: blocksOf($, $article.find('.field--name-field-content-options').first()),
    contact: contact.length ? contact : undefined,
    links: links.length ? links : undefined,
  })
}

/** Person references for the names in a free-text list, and the names left over. */
const matchPeople = (text, where) => {
  const names = clean(text)
    .replace(/\([^)]*\)/g, '')
    .split(/\s*(?:,|;|\n|\band\b|&|\|)\s*/)
    .map((name) =>
      name.replace(/^(PIs?|Co-PIs?|Team|Faculty|Instructors?|with)\s*:\s*/i, '').trim(),
    )
    .filter((name) => name && name.split(' ').length <= 5)
  const matched = []
  for (const name of names) {
    const id = peopleByName.get(normalName(name))
    if (id) matched.includes(id) || matched.push(id)
    else report.unmatchedPeople.set(name, [...(report.unmatchedPeople.get(name) ?? []), where])
  }
  return matched
}

// ---------------------------------------------------------------- research

const themeIds = {
  'Cities Initiative': 'theme-cities-initiative',
  'Digital Urbanism': 'theme-digital-urbanism',
  'Energy Intersections': 'theme-energy-intersections',
  'Equitable Resilience': 'theme-equitable-resilience',
  'Future of Suburbia': 'theme-future-of-suburbia',
  'Housing +': 'theme-housing',
  Infrastructure: 'theme-infrastructure',
}
// They replace the sample themes, which had test- IDs
for (const [title, _id] of Object.entries(themeIds)) docs.push({_id, _type: 'researchTheme', title})

for (const path of pathsUnder('research')) {
  if (skipped.has(path)) continue
  const {$, $article} = load(path)
  const title = clean($article.find('h1').first().text())
  const year = Number(fieldText($, $article, 'year')) || undefined
  const themes = fieldItems($, $article, 'strategic-priority')
    .map((name) => {
      if (!themeIds[name]) report.notes.push(`${path}: unknown priority ${name}`)
      return themeIds[name]
    })
    .filter(Boolean)
  const summary = $article.find('.field--name-field-project-summary').first()
  const summaryText = clean(summary.text())
  const people = summaryText ? matchPeople(summaryText, path) : []
  const modules = bodyModules($, $article, path)
  const related = $article
    .find(
      '.field--name-field-referenced-projects a[href^="/research/"], .paragraph--type--horizontal-cards-projects a[href*="/research/"]',
    )
    .toArray()
    .map((a) => ids.get(new URL($(a).attr('href'), ORIGIN).pathname))
    .filter((id, i, all) => id && all.indexOf(id) === i)
  const readMore = $article.find('.field--name-field-read-more-link a').first()
  if (readMore.length) {
    const link = navLink(clean(readMore.text()) || 'Read More', readMore.attr('href'))
    const lastText = modules.findLast((m) => m._type === 'textModule')
    if (link && lastText) lastText.links = [...(lastText.links ?? []), link]
  }
  if (summaryText) {
    const team = blocksOf($, summary)
    // Names that aren't all People pages yet stay as text, under the body
    if (people.length < summaryText.split(',').length) modules.push(textModule(team, 'Team'))
  }
  if (year === 1999) report.notes.push(`${path}: placeholder year 1999 left out`)
  if (!themes.length) report.notes.push(`${path}: no theme`)

  docs.push({
    _id: ids.get(path),
    _type: 'research',
    title,
    slug: {_type: 'slug', current: slugOf(path)},
    year: year === 1999 ? undefined : year,
    themes: themes.map(ref),
    excerpt: excerptOf(firstText(modules)) || undefined,
    image: image(featuredImages($, $article)[0]),
    people: people.length ? people.map(ref) : undefined,
    onThisPage: true,
    modules,
    relatedResearch: related.length
      ? related.filter((id) => id !== ids.get(path)).map(ref)
      : undefined,
  })
}

// ---------------------------------------------------------------- events and exhibitions

const eventTypes = {
  Lecture: 'event-type-lecture',
  Conference: 'event-type-conference',
  Exhibit: 'event-type-exhibition',
  'Misc.': 'event-type-other',
}

for (const path of pathsUnder('events')) {
  const {$, $article} = load(path)
  const title = clean($article.find('h1').first().text())
  const times = $article
    .find('.field--name-field-event-dates time')
    .toArray()
    .map((time) => $(time).attr('datetime'))
  const series = fieldItems($, $article, 'event-series')
  const location = fieldText($, $article, 'event-location') || undefined
  const modules = bodyModules($, $article, path)

  const contactName = fieldText($, $article, 'contact-name')
  const contactEmail = fieldText($, $article, 'contact-email')
  const extraLinks = $article
    .find('.field--name-field-extra-links a')
    .toArray()
    .map((a) => navLink($(a).text(), $(a).attr('href')))
    .filter(Boolean)
  if (contactName || contactEmail || extraLinks.length) {
    const text = []
    if (contactName || contactEmail) {
      const markKey = key()
      text.push({
        _key: key(),
        _type: 'block',
        style: 'normal',
        markDefs: contactEmail
          ? [
              {
                _key: markKey,
                _type: 'link',
                linkType: 'external',
                externalUrl: `mailto:${contactEmail}`,
              },
            ]
          : [],
        children: [
          ...(contactName
            ? [
                {
                  _key: key(),
                  _type: 'span',
                  marks: [],
                  text: `${contactName}${contactEmail ? ', ' : ''}`,
                },
              ]
            : []),
          ...(contactEmail
            ? [{_key: key(), _type: 'span', marks: [markKey], text: contactEmail}]
            : []),
        ],
      })
    }
    modules.push({
      _key: key(),
      _type: 'detailsModule',
      groups: [
        {
          _key: key(),
          _type: 'detailsGroup',
          heading: contactName || contactEmail ? 'Contact' : 'Links',
          ...(text.length ? {text} : {}),
          ...(extraLinks.length ? {links: extraLinks} : {}),
        },
      ],
    })
  }

  if (!times[0]) report.notes.push(`${path}: no date (required in Sanity)`)
  const start = times[0]
  const end = times[1]
  const typeId = eventTypes[series[0]] ?? 'event-type-other'
  if (series.length > 1)
    report.notes.push(`${path}: series ${series.join(' + ')}; typed as ${series[0]}`)
  const id = ids.get(path)
  const isExhibit = series.includes('Exhibit')
  const excerpt = excerptOf(firstText(modules)) || undefined

  docs.push({
    _id: id,
    _type: 'event',
    title,
    slug: {_type: 'slug', current: slugOf(path)},
    type: ref1(typeId),
    start,
    end,
    location,
    excerpt,
    image: image(featuredImages($, $article)[0]),
    modules,
    exhibition: isExhibit ? ref1(`exhibition-${slugOf(path)}`) : undefined,
  })

  // Each Exhibit event also becomes an exhibition, which the event links to
  if (isExhibit)
    docs.push({
      _id: `exhibition-${slugOf(path)}`,
      _type: 'exhibition',
      title,
      slug: {_type: 'slug', current: slugOf(path)},
      startDate: dateOnly(start),
      endDate: dateOnly(end),
      location,
      excerpt,
      image: image(featuredImages($, $article)[0]),
      onThisPage: true,
      modules: structuredClone(modules).filter((m) => m._type !== 'detailsModule'),
    })
}

// ---------------------------------------------------------------- news and grants

/** A guess at a post's type, from its title and text. */
const newsType = (title, text) => {
  if (
    /seed grant|seed fund|call for|proposals|course grant|apply|applications? (are )?(open|due)|fellowship/i.test(
      title,
    )
  )
    return 'news-type-call-for-proposals'
  if (/exhibit/i.test(title) || /\bexhibition\b.{0,40}\b(opens?|opening|on view)/i.test(text))
    return 'news-type-exhibition-opening'
  if (
    /newsletter|welcome|names|announc|award|prize|congratulat|joins|appointed|lecture series|symposium|conference|event/i.test(
      title,
    )
  )
    return 'news-type-announcement'
  return 'news-type-project-feature'
}

/** Posts that are calls for grant or course funding proposals. */
const isGrantCall = (title) =>
  /seed grant|seed fund|course grant|correa fund|call for (proposals|applications)|request for proposals/i.test(
    title,
  ) && !/award|recipients|winners|announc(es|ing) (the )?(winners|recipients)|explore/i.test(title)

for (const path of pathsUnder('news')) {
  const {$, $article} = load(path)
  const title = clean($article.find('h1').first().text())
  const date = parseDate($article.find('.published-date .field__item').first().text())
  const summary = clean($article.find('.field--name-field-short-summary').first().text())
  const modules = bodyModules($, $article, path)
  const text = firstText(modules)
  const excerpt = summary || excerptOf(text) || title
  const typeId = newsType(title, text)
  const img = image(featuredImages($, $article)[0])

  docs.push({
    _id: ids.get(path),
    _type: 'news',
    title,
    slug: {_type: 'slug', current: slugOf(path)},
    date,
    type: ref1(typeId),
    excerpt,
    image: img,
    modules,
  })

  if (isGrantCall(title)) {
    const deadline = text.match(
      /(?:deadline|due|submit(?:ted)?|by)\b[^.]{0,40}?((?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4})/i,
    )?.[1]
    const closesOn = deadline ? parseDate(deadline.replace(/(\d)(st|nd|rd|th)/, '$1')) : undefined
    if (!closesOn)
      report.notes.push(`${path}: grant with no deadline found; it shows until deleted`)
    docs.push({
      _id: `grant-${slugOf(path)}`,
      _type: 'grant',
      title,
      excerpt: excerptOf(summary || text, 300),
      image: img,
      url: `${ORIGIN}${path}`,
      date,
      closesOn,
    })
  }
}

// ---------------------------------------------------------------- courses

for (const path of pathsUnder('courses')) {
  const {$, $article} = load(path)
  const title = clean($article.find('h1').first().text())
  const courseType = fieldText($, $article, 'field-course-type')
  const year = Number(fieldText($, $article, 'course-year')) || undefined
  const instructors = $article.find('.field--name-field-instructors-2').first()
  const modules = bodyModules($, $article, path)
  const people = instructors.length ? matchPeople(instructors.text(), path) : []
  if (instructors.length) modules.push(textModule(blocksOf($, instructors), 'Instructors'))

  docs.push({
    _id: ids.get(path),
    _type: 'course',
    title,
    slug: {_type: 'slug', current: slugOf(path)},
    subtitle: courseType || undefined,
    year,
    excerpt: excerptOf(firstText(modules)) || undefined,
    image: image(featuredImages($, $article)[0]),
    people: people.length ? people.map(ref) : undefined,
    onThisPage: true,
    modules,
  })
}

// ---------------------------------------------------------------- pages

const pageParts = (path) => {
  if (!pages[path]) throw new Error(`Not crawled: ${path}`)
  const $ = cheerio.load(pages[path])
  const $article = $('article.node--view-mode-full').first()
  return {
    $,
    $article,
    intro: $article.find('.field--name-field-intro-content').first(),
    // Drupal's intro and right sidebar hold paragraphs too, like a slider
    // and a contact box: they go before and after the content
    modules: [
      ...paragraphModules($, $article.find('.field--name-field-intro-content').first(), path),
      ...contentModules($, $article, path),
      ...paragraphModules($, $article.find('.field--name-field-right-sidebar-content').first(), path),
    ],
  }
}

// PhD Program, which replaces the sample one
{
  const {modules} = pageParts('/phd-program')
  docs.push({
    _id: 'education-phd-program',
    _type: 'educationPage',
    title: 'PhD Program',
    slug: {_type: 'slug', current: 'phd-program'},
    onThisPage: true,
    modules,
  })
}

// Positions: each accordion item is an opportunity
{
  const {$, $article} = pageParts('/positions')
  $article.find('.paragraph--type--expand-collapse-item').each((_, item) => {
    const title = clean($(item).find('.field--name-field-expand-collapse-heading').text())
    const slug = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_]+/g, '-')
      .slice(0, 80)
    docs.push({
      _id: `opportunity-${slug}`,
      _type: 'opportunity',
      title,
      slug: {_type: 'slug', current: slug},
      open: true,
      body: blocksOf($, $(item).find('.field--name-field-expand-collapse-content')),
    })
  })
}

// Pages whose live text goes into existing Sanity pages by hand-checked patch
const patches = []
{
  const {modules} = pageParts('/engage-connect')
  patches.push({
    id: 'page-collaborations',
    modules,
  })
}
for (const [path, id] of [
  ['/research', 'page-research'],
  ['/supportedcourses', 'page-education'],
  ['/people', 'page-people'],
  ['/news', 'page-news'],
  ['/events', 'page-events'],
]) {
  const {$, intro} = pageParts(path)
  const text = blocksOf($, intro)
  if (text.length) patches.push({id, intro: text})
}

// Homepage hero slides
{
  const $ = cheerio.load(pages['/'])
  const slides = $('.views-field-field-home-slider article.media')
    .toArray()
    .map((slide) => {
      const $s = $(slide)
      const src = $s.find('img').attr('src')
      const caption = clean(
        $s.find('.field--name-field-image-caption, .caption-wrap').first().text(),
      )
      return src && figure(src, caption || undefined)
    })
    .filter(Boolean)
  const unique = slides.filter(
    (s, i) => slides.findIndex((t) => t._sanityAsset === s._sanityAsset) === i,
  )
  // The live homepage's Strategic Initiatives lead the cards under the hero
  const featured = [
    'energy-intersections',
    'digital-urbanism',
    'equitable-resilience',
    'cities-initiative',
  ]
    .map((slug) => `research-${slug}`)
    .filter((id) => docs.some((doc) => doc._id === id))
    .map(ref)
  patches.push({id: 'homepage', heroSlides: unique, featured})
}

// ---------------------------------------------------------------- write

const prune = (value) => {
  if (Array.isArray(value)) return value.map(prune).filter((v) => v !== undefined)
  if (value && typeof value === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(value)) {
      const pruned = prune(v)
      if (
        pruned !== undefined &&
        !(Array.isArray(pruned) && !pruned.length && !['children', 'marks', 'markDefs'].includes(k))
      )
        out[k] = pruned
    }
    return out
  }
  return value
}

mkdirSync('out', {recursive: true})
const pruned = docs.map(prune)
writeFileSync('out/import.ndjson', pruned.map((doc) => JSON.stringify(doc)).join('\n') + '\n')
writeFileSync('out/patches.json', JSON.stringify(prune(patches), null, 2))

const counts = pruned.reduce((all, doc) => ({...all, [doc._type]: (all[doc._type] ?? 0) + 1}), {})
const newsTypes = pruned
  .filter((doc) => doc._type === 'news')
  .reduce((all, doc) => ({...all, [doc.type._ref]: (all[doc.type._ref] ?? 0) + 1}), {})
writeFileSync(
  'out/report.md',
  [
    '# lcau.mit.edu import report',
    '',
    '## Documents',
    ...Object.entries(counts).map(([type, n]) => `- ${type}: ${n}`),
    '',
    '## News types (guessed)',
    ...Object.entries(newsTypes).map(([type, n]) => `- ${type}: ${n}`),
    '',
    '## Grants',
    ...pruned
      .filter((d) => d._type === 'grant')
      .map((d) => `- ${d.title} (posted ${d.date}, closes ${d.closesOn ?? 'never'})`),
    '',
    `## Names not matched to a person (${report.unmatchedPeople.size})`,
    ...[...report.unmatchedPeople].sort().map(([name, where]) => `- ${name}: ${where.join(', ')}`),
    '',
    '## Issuu embeds turned into links',
    ...report.issuu.map((line) => `- ${line}`),
    '',
    '## Notes',
    ...report.notes.map((line) => `- ${line}`),
    '',
  ].join('\n'),
)
console.log(counts)
