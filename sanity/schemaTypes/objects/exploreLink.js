import {defineField, defineType} from 'sanity'

/**
 * One of the large links above the footer, like "Our Events". On desktop,
 * hovering it shows the description and image.
 */
export default defineType({
  name: 'exploreLink',
  type: 'object',
  title: 'Explore Link',
  fields: [
    defineField({
      name: 'link',
      type: 'navLink',
      title: 'Link',
      description: 'The large text, and where it goes.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      type: 'text',
      title: 'Description',
      description: 'On desktop, shows on the right while the link is hovered.',
      rows: 3,
    }),
    defineField({
      name: 'image',
      type: 'image',
      title: 'Image',
      description:
        'On desktop, shows beside the link while it’s hovered. Cropped to 3:2 around the hotspot.',
      options: {hotspot: true},
    }),
  ],
  preview: {
    select: {title: 'link.label', subtitle: 'description', media: 'image'},
  },
})
