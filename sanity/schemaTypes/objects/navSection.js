import {defineField, defineType} from 'sanity'
import {linksField} from '../fields'

/**
 * One top-level section of the main menu, like Events: its title, an
 * optional landing page, and the pages listed under it.
 */
export default defineType({
  name: 'navSection',
  type: 'object',
  title: 'Menu Section',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      title: 'Title',
      description: 'The section’s name in the menu, like “Events”.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'landing',
      type: 'reference',
      title: 'Landing Page',
      description:
        'Where the title goes, as About goes to About LCAU. Leave empty to use the first link.',
      to: [{type: 'page'}],
    }),
    linksField({description: 'The pages listed under the section, in this order.'}),
  ],
  preview: {
    select: {title: 'title', links: 'links'},
    prepare: ({title, links}) => ({
      title,
      subtitle: links?.map((link) => link.label).join(', '),
    }),
  },
})
