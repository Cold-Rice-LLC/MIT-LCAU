import {CreditCardIcon} from '@sanity/icons/CreditCard'
import {defineField, defineType} from 'sanity'
import {dateField, excerptField, imageField, titleField} from '../fields'

/**
 * A grant to apply for, until it closes: a blue card on the Grants page
 * and the homepage that opens another site in a new tab. It has no page
 * of its own.
 */
export default defineType({
  name: 'grant',
  type: 'document',
  title: 'Grant',
  icon: CreditCardIcon,
  fields: [
    titleField({description: 'The heading on its card.'}),
    excerptField({title: 'Text', description: 'Under the title on its card.', rows: 4}),
    imageField({description: 'Optional. Cropped to 3:2 around the hotspot.'}),
    defineField({
      name: 'url',
      type: 'url',
      title: 'URL',
      description: 'Where to apply or learn more. Its card opens this in a new tab.',
      validation: (rule) => rule.required(),
    }),
    dateField({
      title: 'Posted On',
      description:
        'For its place in the homepage’s cards, newest first, and the order on the Grants page. Doesn’t show on the site.',
    }),
    defineField({
      name: 'closesOn',
      type: 'date',
      title: 'Closes On',
      description:
        'The last day it shows, on the Grants page, the homepage and in search. Leave empty to show it until it’s deleted.',
    }),
  ],
  orderings: [{title: 'Newest', name: 'dateDesc', by: [{field: 'date', direction: 'desc'}]}],
  preview: {
    select: {title: 'title', closesOn: 'closesOn', media: 'image'},
    prepare: ({title, closesOn, media}) => ({
      title,
      subtitle: closesOn && `Closes ${closesOn}`,
      media,
    }),
  },
})
