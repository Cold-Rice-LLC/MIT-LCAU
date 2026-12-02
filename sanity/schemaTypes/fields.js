import {defineField} from 'sanity'

/**
 * Fields most document types share, so they read and validate the same
 * everywhere.
 */

// Every type a link can point at, and so every type with its own URL
export const linkableTypes = [
  'page',
  'person',
  'event',
  'research',
  'exhibition',
  'course',
  'educationPage',
  'news',
  'opportunity',
  'caseStudy',
]

// What the homepage's cards can be
export const feedTypes = ['event', 'news', 'research', 'exhibition', 'course', 'grant']

export const titleField = (options = {}) =>
  defineField({
    name: 'title',
    type: 'string',
    title: 'Title',
    description: 'The heading at the top of the page, and its name on cards and in lists.',
    validation: (rule) => rule.required(),
    ...options,
  })

/** `reserved` slugs are taken by other pages, like All Events at /events/all. */
export const slugField = ({reserved = [], ...options} = {}) =>
  defineField({
    name: 'slug',
    type: 'slug',
    title: 'Slug',
    description: 'The last part of the page’s URL.',
    options: {source: 'title'},
    validation: (rule) =>
      rule
        .required()
        .custom((slug) => (reserved.includes(slug?.current) ? `“${slug.current}” is taken` : true)),
    ...options,
  })

export const subtitleField = (options = {}) =>
  defineField({
    name: 'subtitle',
    type: 'string',
    title: 'Subtitle',
    description: 'A line under the title. Optional.',
    ...options,
  })

export const yearField = (options = {}) =>
  defineField({
    name: 'year',
    type: 'number',
    title: 'Year',
    description: 'On its cards, and what it’s sorted by, newest first.',
    validation: (rule) => rule.required().integer().min(1900).max(2100),
    ...options,
  })

/** A day, today to start, that a type's documents are ordered by. */
export const dateField = (options = {}) =>
  defineField({
    name: 'date',
    type: 'date',
    title: 'Date',
    description: 'On its cards and in lists, and what it’s sorted by, newest first.',
    initialValue: () => new Date().toISOString().slice(0, 10),
    validation: (rule) => rule.required(),
    ...options,
  })

export const excerptField = (options = {}) =>
  defineField({
    name: 'excerpt',
    type: 'text',
    title: 'Excerpt',
    description: 'The short description on cards and in lists.',
    rows: 3,
    ...options,
  })

export const imageField = (options = {}) =>
  defineField({
    name: 'image',
    type: 'figure',
    title: 'Image',
    description: 'For cards. Cropped to 3:2 around the hotspot.',
    ...options,
  })

export const modulesField = (options = {}) =>
  defineField({
    name: 'modules',
    type: 'modules',
    title: 'Content',
    description:
      'The page’s sections, top to bottom: text, images, cards and more. “Add item” adds one; drag to reorder.',
    ...options,
  })

/** Whether a page lists its modules under "On this page" (see onThisPageFields). */
export const onThisPageField = (options = {}) =>
  defineField({
    name: 'onThisPage',
    type: 'boolean',
    title: 'Show “On this page”',
    description:
      'Links to the page’s sections, under the logo. Each section can be renamed there or left out.',
    initialValue: false,
    ...options,
  })

export const seoField = (options = {}) =>
  defineField({
    name: 'seo',
    type: 'seo',
    title: 'SEO',
    description:
      'How the page shows in search results and when shared. Optional: what’s left empty is filled in for you.',
    ...options,
  })

/**
 * A choice of a few options as radio buttons in a row, the first chosen to
 * start. `choices` maps each option's title to its value, in order.
 */
export const radioField = (name, title, choices, options = {}) =>
  defineField({
    name,
    type: 'string',
    title,
    options: {
      list: Object.entries(choices).map(([title, value]) => ({title, value})),
      layout: 'radio',
      direction: 'horizontal',
    },
    initialValue: Object.values(choices)[0],
    ...options,
  })

export const referencesField = (name, title, to, options = {}) =>
  defineField({
    name,
    type: 'array',
    title,
    of: [{type: 'reference', to: [].concat(to).map((type) => ({type}))}],
    validation: (rule) => rule.unique(),
    ...options,
  })

export const linksField = (options = {}) =>
  defineField({
    name: 'links',
    type: 'array',
    title: 'Links',
    of: [{type: 'navLink'}],
    ...options,
  })

/** A note in purple over a row of buttons, given the description of each. */
export const buttonsFields = ({note, links, ...options}) => [
  defineField({
    name: 'note',
    type: 'string',
    title: 'Note',
    description: note,
    ...options,
  }),
  linksField({title: 'Buttons', description: links, ...options}),
]

/** The Theme and Field a research, exhibition or course page is filtered by in the Index. */
export const classificationFields = () => [
  referencesField('themes', 'Themes', 'researchTheme', {
    description: 'Filters in the Index. The first shows on cards, as in “2025, Cities Initiative”.',
  }),
  referencesField('fields', 'Fields', 'researchField', {
    description:
      'Filters in the Index, like Transportation. Also tags at the top of research and exhibition pages.',
  }),
]

/**
 * Spread into a field to show it only where `applies`, a test of the
 * field's context (its `parent` and `document`). Given `required`, it's
 * required there, with that message. `rule` starts the validation off,
 * e.g. with the URL schemes it accepts.
 */
export const shownWhere = (applies, {required, rule: base = (rule) => rule} = {}) => ({
  hidden: (context) => !applies(context),
  validation: (rule) =>
    base(rule).custom((value, context) => {
      if (!applies(context)) return true
      return value ? true : (required ?? true)
    }),
})
