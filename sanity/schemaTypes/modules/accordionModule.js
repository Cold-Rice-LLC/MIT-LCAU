import {UlistIcon} from '@sanity/icons/Ulist'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {titleField} from '../fields'
import {headingField} from './headingField'

/** Questions or topics that open to show their text, like the SPURS FAQ. */
export default defineType({
  name: 'accordionModule',
  type: 'object',
  title: 'Accordion',
  icon: UlistIcon,
  fields: [
    headingField(),
    defineField({
      name: 'items',
      type: 'array',
      title: 'Items',
      description: 'Each title opens to show its text. Any number can be open at once.',
      of: [
        defineArrayMember({
          name: 'accordionItem',
          type: 'object',
          title: 'Item',
          fields: [
            titleField({description: 'The question or topic, always showing.'}),
            defineField({
              name: 'text',
              type: 'richText',
              title: 'Text',
              description: 'Shows once the title is clicked.',
            }),
          ],
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {heading: 'heading', items: 'items'},
    prepare: ({heading, items = []}) => ({
      title: heading ?? 'Accordion',
      subtitle: `Accordion, ${items.length} items`,
    }),
  },
})
