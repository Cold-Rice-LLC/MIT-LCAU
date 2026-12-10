/**
 * Example content for the guide's screenshots of fields nothing on the site
 * fills in yet (an upcoming event's RSVP, an opportunity's details, case
 * studies, research Fields, a grid Gallery). Every document is an
 * unpublished draft whose id starts drafts.guide-example-, so the live site
 * never shows them; screenshots.mjs shoots them in draft preview.
 *
 * From sanity/, with the dev server's SANITY_API_READ_TOKEN set:
 *
 *   npx sanity exec guide/examples.mjs --with-user-token              # create
 *   node guide/screenshots.mjs                                        # shoot
 *   npx sanity exec guide/examples.mjs --with-user-token -- --delete  # remove
 */
/* global console, process -- run by the Sanity CLI, not the Studio */
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2025-08-15'})
const PREFIX = 'drafts.guide-example-'

if (process.argv.includes('--delete')) {
  const ids = await client.fetch('*[_id match $p]._id', {p: PREFIX + '*'}, {perspective: 'raw'})
  const bad = ids.filter((id) => !id.startsWith(PREFIX))
  if (bad.length) throw new Error('refusing, unexpected ids: ' + bad)
  const tx = client.transaction()
  ids.forEach((id) => tx.delete(id))
  if (ids.length) await tx.commit()
  console.log('deleted', ids)
  process.exit(0)
}

let k = 0
const key = () => `gx${++k}`
const block = (text, style = 'normal') => ({
  _type: 'block',
  _key: key(),
  style,
  markDefs: [],
  children: [{_type: 'span', _key: key(), text, marks: []}],
})
const img = (id) => ({_type: 'reference', _ref: id})
const figure = (id, caption) => ({
  _type: 'figure',
  _key: key(),
  asset: img(id),
  ...(caption && {caption}),
})
const image = (id) => ({_type: 'figure', asset: img(id)})
const ref = (id, weak) => ({
  _type: 'reference',
  _key: key(),
  _ref: id,
  ...(weak && {_weak: true, _strengthenOnPublish: {type: 'researchField'}}),
})

const IMAGES = [
  'image-3ac182273da209cb80a4f1c2223b370f038d433d-2400x1601-jpg',
  'image-d7a0239a85b59d84f3caa6aee9fa926c75d08e85-4109x2935-jpg',
  'image-a7efebed973effbf334b3c186b742d9740924477-2400x1350-jpg',
  'image-bc28c97e5535897811aeed6ebd30d696a89fa16c-4288x2848-jpg',
  'image-68e2d6bdfb9fd0078b3980524fb1562afc81b085-2120x1413-jpg',
  'image-ab58019dc036cc993616b7c36056645a3b1dfe62-2016x1134-png',
]
const lorem =
  'This is example text for the editing guide. It stands in for a few sentences about the work, so the picture shows how real text sits on the page.'

const docs = [
  {_id: PREFIX + 'field-transportation', _type: 'researchField', title: 'Transportation'},
  {_id: PREFIX + 'field-housing', _type: 'researchField', title: 'Housing'},
  {
    _id: PREFIX + 'research',
    _type: 'research',
    title: 'Example Project: Streets for Everyone',
    subtitle: 'A study of shared streets in three cities',
    slug: {_type: 'slug', current: 'guide-example-research'},
    year: 2026,
    themes: [ref('theme-digital-urbanism')],
    fields: [
      ref('guide-example-field-transportation', true),
      ref('guide-example-field-housing', true),
    ],
    excerpt: 'An example project for the editing guide.',
    image: image(IMAGES[0]),
    modules: [{_type: 'textModule', _key: key(), text: [block(lorem)]}],
  },
  {
    _id: PREFIX + 'event',
    _type: 'event',
    title: 'Example Lecture: Designing for Heat',
    subtitle: 'Lecture Series — Example Speaker',
    slug: {_type: 'slug', current: 'guide-example-event'},
    type: {_type: 'reference', _ref: 'event-type-lecture'},
    start: '2027-02-18T22:00:00Z',
    end: '2027-02-18T23:30:00Z',
    location: 'MIT Room 7-429',
    attendance: 'Free, RSVP Required',
    rsvpUrl: 'https://example.com/rsvp',
    excerpt: 'An example event for the editing guide.',
    image: image(IMAGES[1]),
    modules: [],
  },
  {
    _id: PREFIX + 'opportunity',
    _type: 'opportunity',
    title: 'Example Position: Research Assistant',
    slug: {_type: 'slug', current: 'guide-example-opportunity'},
    open: true,
    excerpt: 'An example opportunity for the editing guide.',
    term: '1-Year Appointment',
    salaryRange: '$60,000–$70,000',
    postedOn: '2026-12-01',
    deadline: 'Rolling applications until filled.',
    applyUrl: 'https://example.com/apply',
    body: [block(lorem), block(lorem)],
    details: [block('Example details, like the hours and where the work happens.')],
    howToApply: [
      block('Example instructions: send a CV and a short letter through the Apply button.'),
    ],
  },
  ...['City of Example', 'Example Port Authority', 'Example Housing Trust'].map((partner, i) => ({
    _id: PREFIX + 'case-' + (i + 1),
    _type: 'caseStudy',
    title: ['Rethinking a Waterfront', 'Mapping Port Futures', 'Homes for a Growing City'][i],
    partner,
    slug: {_type: 'slug', current: partner.toLowerCase().replace(/\s+/g, '-')},
    date: `2026-1${i}-01`,
    image: image(IMAGES[i + 2]),
    text: [block(lorem), block(lorem)],
  })),
  {
    _id: PREFIX + 'page',
    _type: 'page',
    title: 'Guide Examples',
    slug: {_type: 'slug', current: 'guide-examples'},
    headline: 'Guide Examples',
    modules: [
      {_type: 'caseStudiesModule', _key: key(), heading: 'Case Studies', source: 'latest'},
      {
        _type: 'galleryModule',
        _key: key(),
        heading: 'Gallery',
        display: 'grid',
        images: IMAGES.map((id, i) => figure(id, `Example caption ${i + 1}`)),
      },
      {
        _type: 'textMediaModule',
        _key: key(),
        heading: 'Text and Media',
        mediaType: 'images',
        layout: 'above',
        images: [figure(IMAGES[3], 'Example caption')],
        text: [block(lorem)],
      },
    ],
  },
]

const bad = docs.filter(({_id}) => !_id.startsWith(PREFIX))
if (bad.length) throw new Error('unexpected ids')
const tx = client.transaction()
docs.forEach((doc) => tx.createOrReplace(doc))
await tx.commit()
console.log(
  'created',
  docs.map(({_id}) => _id),
)
