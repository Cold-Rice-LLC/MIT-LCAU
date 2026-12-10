/**
 * Takes the guide's screenshots of the site (sanity/static/guide/*.jpg),
 * outlining what each one is about: a labelled box around a module, or
 * numbered boxes matching the numbered list under the image in guide.md.
 *
 * Run it from sanity/ with the site's dev server up on :5180 and Chrome
 * installed:
 *
 *   node guide/screenshots.mjs                # every shot
 *   node guide/screenshots.mjs cards hero     # only these
 *
 * BASE_URL and CHROME override the site and the Chrome binary. Shots find
 * their parts by what's on the page, so if one reports a missing mark after
 * the content or design changes, point it at an example that still fits.
 */
/* global Buffer, URL, WebSocket, console, fetch, process, setTimeout -- run by Node, not the Studio */
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const BASE = process.env.BASE_URL ?? 'http://localhost:5180'
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const OUT = new URL('../static/guide/', import.meta.url).pathname
const WIDTH = 1440
const PORT = 9335

// A module's section on its page, by its place in the page's Content
const module = (name, path, index, label) => ({
  name,
  path,
  full: true,
  frame: `section(${index})`,
  marks: [[`section(${index})`, label]],
})

// Each mark is [an expression for the element (or elements, numbered in
// turn), a number or a label]. `frame` is what the picture is cropped
// around; `full` keeps the page's whole width, with the module near the top.
const shots = [
  // Things that work the same everywhere
  {
    name: 'intro-note-buttons',
    path: '/research',
    frame: `$('main header')`,
    marks: [
      [`$('main header h1')`, 1],
      [`$('main header .rich-text')`, 2],
      [`$('main header .text-highlight')`, 3],
      [`$('main header .cta').parentElement`, 4],
    ],
  },
  {
    name: 'on-this-page',
    path: '/education/phd-program',
    scrollTo: `$('#information')`,
    frame: `[$('nav[aria-labelledby]'), $('#information h2')]`,
    marks: [
      [`$('nav[aria-labelledby]')`, 1],
      [`$('nav[aria-labelledby] a', 'Information')`, 2],
      [`$('#information h2')`, 3],
    ],
  },
  {
    name: 'card',
    path: '/',
    frame: `$('main a[href="/events/la-pista-workshop"]')`,
    marks: [
      [`$('main a[href="/events/la-pista-workshop"]').children[0]`, 1],
      [`$('main a[href="/events/la-pista-workshop"]').children[1]`, 2],
      [`$('main a[href="/events/la-pista-workshop"] .title')`, 3],
      [`$('main a[href="/events/la-pista-workshop"] .excerpt')`, 4],
    ],
  },
  // Homepage and other pages
  {
    name: 'homepage-hero',
    path: '/',
    full: true,
    height: 900, // the hero fills the window, whatever its height
    frame: `$('section.h-svh')`,
    marks: [
      [`$('section.h-svh .swiper')`, 1],
      [`$('section.h-svh p')`, 2],
    ],
  },
  {
    name: 'headline-subtitle',
    path: '/privacy-policy',
    frame: `$('main header')`,
    marks: [
      [`$('main header h1')`, 1],
      [`$('main header h1').nextElementSibling`, 2],
    ],
  },
  // People
  {
    name: 'person-page',
    path: '/people/andres-sevtsuk',
    frame: `[$('main header'), $('main .contact')]`,
    marks: [
      [`$('main header h1')`, 1],
      [`$('main header p')`, 2],
      [`$('main header ul')`, 3],
      [`$('main .intro figure')`, 4],
      [`$('main .intro .rich-text')`, 5],
      [`$('main .contact section', 'Contact')`, 6],
      [`$('main .contact section', 'Links')`, 7],
    ],
  },
  {
    name: 'person-card',
    path: '/people',
    frame: `$('main ul.card-grid > li a')`,
    marks: [[`[...$('main ul.card-grid > li a').children]`, 1]],
  },
  // Events
  {
    name: 'event-header',
    path: '/events/guide-example-event',
    preview: true,
    frame: `$('main header')`,
    marks: [
      [`$('main header h1')`, 1],
      [`$('main header h1').nextElementSibling`, 2],
      [`[...$('main header dl').children]`, 3],
    ],
  },
  {
    name: 'event-header-past',
    path: '/events/atlas-popular-transport',
    frame: `$('main header')`,
    marks: [[`$('main header dl dd', 'ended')`, 1]],
  },
  module('event-related-exhibition', '/events/atlas-popular-transport', 3, 'Related Exhibition'),
  // Research
  {
    name: 'research-page',
    path: '/research/guide-example-research',
    preview: true,
    frame: `$('main header')`,
    marks: [
      [`$('main header h1')`, 1],
      [`$('main header h1').nextElementSibling`, 2],
      [`$('main header h1').nextElementSibling.nextElementSibling`, 3],
    ],
  },
  {
    name: 'research-card',
    path: '/research/all',
    frame: `$('main ul.card-grid a', 'Energy Intersections')`,
    marks: [[`[...$('main ul.card-grid a', 'Energy Intersections').children]`, 1]],
  },
  {
    name: 'research-index',
    path: '/research/all',
    preview: true, // so the example Fields show as a filter
    frame: `[...document.querySelectorAll('main .row')]`,
    marks: [
      [`$('main .row nav')`, 1],
      [`$('main .row div', 'FILTERS')`, 2],
      [`$('main .row form')`, 3],
    ],
  },
  // Opportunities and Collaborations
  {
    name: 'opportunity-page',
    path: '/about/opportunities/guide-example-opportunity',
    preview: true,
    hide: 'nav .panel', // its breadcrumb reads Grants in preview
    frame: `$('main header')`,
    marks: [
      [`$('main header h1')`, 1],
      [`[...$('main header dl').children]`, 2],
    ],
  },
  {
    name: 'opportunity-body',
    path: '/about/opportunities/guide-example-opportunity',
    preview: true,
    hide: 'nav .panel', // its breadcrumb reads Grants in preview
    frame: `$('main .rich-text').parentElement`,
    marks: [
      [`$('main .rich-text')`, 1],
      [`[...$('main .details').children]`, 2],
    ],
  },
  {
    name: 'case-studies-page',
    path: '/collaborations/case-studies',
    preview: true,
    frame: `$('#city-of-example')`,
    marks: [
      [`$('#city-of-example h2')`, 1],
      [`$('#city-of-example figure')`, 2],
      [`$('#city-of-example .rich-text')`, 3],
    ],
  },
  {
    name: 'case-study-card',
    path: '/guide-examples',
    preview: true,
    frame: `$('#case-studies li a')`,
    marks: [[`[...$('#case-studies li a').children]`, 1]],
  },
  // Site Settings
  {
    name: 'main-menu',
    path: '/people/andres-sevtsuk',
    hover: `$('nav .panel')`,
    hoverCorner: true,
    frame: `$('nav .panel ul')`,
    marks: [
      [`[...$('nav .panel ul').children][0].firstElementChild`, 1],
      [`[...$('nav .panel ul').children][0].lastElementChild`, 2],
    ],
  },
  {
    name: 'menu-current',
    path: '/people/andres-sevtsuk',
    frame: `$('nav .panel')`,
    marks: [[`$('nav .panel a', 'People')`, 1]],
  },
  {
    name: 'explore-links',
    path: '/',
    hover: `explore().children[1]`,
    frame: `[explore(), explore().children[1].querySelector('img')]`,
    marks: [
      [`explore().children[1].querySelector('.text-display')`, 1],
      [`explore().children[1].querySelector('.ml-auto')`, 2],
      [`explore().children[1].querySelector('img')`, 3],
    ],
  },
  {
    name: 'footer',
    path: '/',
    frame: `$('footer > div')`,
    marks: [
      [`$('footer .sections').children[1]`, 1],
      [`$('footer .sections').children[2]`, 2],
      [`$('footer .sections').children[3]`, 3],
    ],
  },
  // Modules
  module('module-text-large', '/about', 2, 'Text, Large'),
  module(
    'module-text-small-heading',
    '/education/courses/fluvial-amazonian-city',
    1,
    'Text, small heading',
  ),
  module('module-text-media', '/about', 1, 'Text and Media'),
  module('module-text-media-cards', '/grants', 1, 'Text and Media, with cards'),
  module('module-video', '/events/future-suburbia', 3, 'Video'),
  module('module-gallery', '/about', 0, 'Gallery, carousel'),
  {...module('module-gallery-grid', '/guide-examples', 1, 'Gallery, grid'), preview: true},
  {
    ...module('module-text-media-above', '/guide-examples', 2, 'Text and Media, above'),
    preview: true,
  },
  {...module('module-case-studies', '/guide-examples', 0, 'Case Studies'), preview: true},
  module('module-images-one', '/education/courses/fluvial-amazonian-city', 0, 'Images, one'),
  module('module-images-two', '/education/courses/fluvial-amazonian-city', 3, 'Images, two'),
  module('module-quote', '/news/how-communities-can-weather-relocation', 2, 'Quote'),
  module('module-details', '/events/arthur-jemison', 2, 'Details'),
  module('module-cards', '/education', 2, 'Cards'),
  module('module-accordion', '/education/phd-program', 4, 'Accordion'),
  module('module-people-tabs', '/about', 3, 'People, role tabs'),
  module('module-people-grid', '/education', 3, 'People, grid'),
  module('module-names', '/education', 4, 'Names'),
  module('module-opportunities', '/about', 4, 'Opportunities'),
  module('module-open-calls', '/grants', 0, 'Open Calls'),
  module('module-columns', '/about', 5, 'Columns'),
]

// In the page: finders the expressions above use, and the outlines
const HELPERS = `
  window.$ = (sel, text) => [...document.querySelectorAll(sel)].find((el) => !text || el.textContent.toLowerCase().includes(text.toLowerCase()));
  window.section = (i) => [...document.querySelectorAll('main section.scroll-mt-3xl')][i];
  window.explore = () => [...document.querySelectorAll('nav ul')].find((ul) => ul.querySelector('li.group') && ul.textContent.includes('Our Events'));
  window.__list = (x) => (Array.isArray(x) ? x : [x]).filter((el) => el && el.getClientRects().length);
  window.__box = (els) => {
    const rs = els.map((el) => el.getBoundingClientRect());
    const left = Math.min(...rs.map((r) => r.left)), top = Math.min(...rs.map((r) => r.top));
    const right = Math.max(...rs.map((r) => r.right)), bottom = Math.max(...rs.map((r) => r.bottom));
    return {left: left + scrollX, top: top + scrollY, width: right - left, height: bottom - top};
  };
`

const draw = (marks, bounds) => `(() => {
  const pink = '#ff2d55';
  const bounds = ${JSON.stringify(bounds)};
  const found = [];
  for (const [els, mark] of ${marks}) {
    const list = __list(els);
    if (!list.length) { found.push(null); continue; }
    for (const [i, el] of list.entries()) {
      const number = typeof mark === 'number' ? mark + i : null;
      const pad = number ? 6 : 20;
      const r = __box([el]);
      // Keep each outline inside the picture
      const left = Math.max(bounds.left + 4, r.left - pad), top = Math.max(bounds.top + 4, r.top - pad);
      const right = Math.min(bounds.left + bounds.width - 4, r.left + r.width + pad);
      const bottom = Math.min(bounds.top + bounds.height - 4, r.top + r.height + pad);
      const box = document.createElement('div');
      box.style.cssText = 'position:absolute;z-index:99999;pointer-events:none;box-sizing:border-box;'
        + 'border:' + (number ? 3 : 5) + 'px solid ' + pink + ';border-radius:' + (number ? 8 : 18) + 'px;box-shadow:0 0 0 3px rgba(255,255,255,.8);'
        + 'left:' + left + 'px;top:' + top + 'px;width:' + (right - left) + 'px;height:' + (bottom - top) + 'px';
      const tag = document.createElement('div');
      tag.textContent = number ?? mark;
      tag.style.cssText = 'position:absolute;background:' + pink + ';color:#fff;font:600 ' + (number ? 16 : 20) + 'px/1 system-ui,sans-serif;white-space:nowrap;box-shadow:0 0 0 3px rgba(255,255,255,.8);'
        + (number
          ? 'width:28px;height:28px;border-radius:50%;display:grid;place-items:center;'
            + 'left:' + (left - 14 < bounds.left + 2 ? 4 : -17) + 'px;top:' + (top - 14 < bounds.top + 2 ? 4 : -17) + 'px'
          : 'padding:10px 16px;border-radius:999px;left:24px;top:' + (top - 22 < bounds.top + 2 ? 6 : -22) + 'px');
      box.append(tag);
      document.body.append(box);
      found.push((number ? number + ' ' : '') + (el.innerText || el.tagName).trim().replace(/\\s+/g, ' ').slice(0, 60));
    }
  }
  return found;
})()`

// Chrome over the DevTools protocol
const profile = mkdtempSync(join(tmpdir(), 'guide-chrome-'))
const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--hide-scrollbars',
  '--no-first-run',
  'about:blank',
])
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
let ws
for (let i = 0; i < 40 && !ws; i++) {
  await sleep(250)
  try {
    const tabs = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()
    const page = tabs.find((tab) => tab.type === 'page')
    if (page) ws = new WebSocket(page.webSocketDebuggerUrl)
  } catch {
    // not up yet
  }
}
await new Promise((resolve) => ws.addEventListener('open', resolve))
let lastId = 0
const pending = new Map()
ws.addEventListener('message', ({data}) => {
  const message = JSON.parse(data)
  pending.get(message.id)?.(message)
  pending.delete(message.id)
})
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++lastId
    pending.set(id, resolve)
    ws.send(JSON.stringify({id, method, params}))
  })
const run = async (expression) => {
  const {result} = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  })
  if (result.exceptionDetails)
    throw new Error(result.exceptionDetails.exception?.description ?? 'failed')
  return result.result.value
}
const viewport = (height) =>
  send('Emulation.setDeviceMetricsOverride', {
    width: WIDTH,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  })

mkdirSync(OUT, {recursive: true})
const only = process.argv.slice(2)
let failed = 0
for (const shot of shots.filter(({name}) => !only.length || only.includes(name))) {
  try {
    await viewport(900)
    await send('Page.navigate', {url: BASE + shot.path + (shot.preview ? '?preview=true' : '')})
    await sleep(2500)
    await run(HELPERS)
    // Preview's yellow bar isn't part of the page being shown
    if (shot.preview) await run(`document.querySelector('aside.bg-yellow-300')?.remove()`)
    if (shot.hide)
      await run(
        `document.querySelectorAll(${JSON.stringify(shot.hide)}).forEach((el) => (el.style.visibility = 'hidden'))`,
      )
    // Through the page and back, so lazy images load
    await run(`(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); }
      document.documentElement.style.scrollBehavior = 'auto';
      scrollTo(0, 0);
    })()`)
    await sleep(800)

    // Size the window to the frame, then put the frame (or scrollTo) in view
    const margin = shot.full ? 140 : 56
    const first = await run(`__box(__list(${shot.frame}))`)
    const height =
      shot.height ?? Math.min(Math.max(900, Math.ceil(first.height + margin * 2 + 40)), 2600)
    await viewport(height)
    await sleep(300)
    const target = shot.scrollTo
      ? `__box(__list(${shot.scrollTo}))`
      : `__box(__list(${shot.frame}))`
    await run(`scrollTo(0, Math.max(0, ${target}.top - ${margin}))`)
    await sleep(600)
    if (shot.hover) {
      // Over its middle, or an empty corner so no link lights up
      const r = await run(`(() => {
        const r = __list(${shot.hover})[0].getBoundingClientRect();
        return ${shot.hoverCorner} ? {x: r.right - 8, y: r.top + 8} : {x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 20)};
      })()`)
      await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: r.x, y: r.y})
      await sleep(1200)
    }

    const frame = await run(`__box(__list(${shot.frame}))`)
    const scrollY = await run('scrollY')
    const bounds = shot.full
      ? {left: 0, top: scrollY, width: WIDTH, height}
      : {
          left: Math.max(0, frame.left - margin),
          top: Math.max(scrollY, frame.top - margin),
          width: Math.min(WIDTH, frame.width + margin * 2),
          height: Math.min(height, frame.height + margin * 2),
        }
    const marks = `[${shot.marks.map(([el, mark]) => `[${el}, ${JSON.stringify(mark)}]`).join(',')}]`
    const found = await run(draw(marks, bounds))
    await sleep(200)
    const {result} = await send('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 82,
      clip: {x: bounds.left, y: bounds.top, width: bounds.width, height: bounds.height, scale: 1},
    })
    writeFileSync(join(OUT, `${shot.name}.jpg`), Buffer.from(result.data, 'base64'))
    const missing = found.filter((text) => text === null).length
    if (missing) failed++
    console.log(
      `${missing ? 'MISSING' : 'ok'}\t${shot.name}\t${found.map((text) => text ?? '—').join(' | ')}`,
    )
  } catch (error) {
    failed++
    console.log(`FAILED\t${shot.name}\t${error.message}`)
  }
}

ws.close()
chrome.kill()
await once(chrome, 'exit')
rmSync(profile, {recursive: true, force: true, maxRetries: 5})
process.exitCode = failed ? 1 : 0
