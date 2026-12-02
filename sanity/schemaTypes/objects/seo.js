import {defineField, defineType} from 'sanity'

/**
 * How a page shows in search results and when shared. Its title is always
 * its own, followed by Site Settings' Site Title. Every field is optional:
 * the site fills in what's left empty from the page itself, or else from
 * Site Settings.
 */
export default defineType({
  name: 'seo',
  type: 'object',
  title: 'SEO',
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'description',
      type: 'text',
      title: 'Description',
      description:
        'Under the title in search results and link previews. Leave empty to use the page’s excerpt, if it has one, or else Site Settings’ Meta Description.',
      rows: 3,
      validation: (rule) =>
        rule.max(160).warning('Search results cut descriptions off at about 160 characters.'),
    }),
    defineField({
      name: 'image',
      type: 'image',
      title: 'Share Image',
      description:
        'Shows when the page is shared. Leave empty to use its card image, if it has one, or else Site Settings’. Cropped to 1200 × 630 around the hotspot.',
      options: {hotspot: true},
    }),
  ],
})
