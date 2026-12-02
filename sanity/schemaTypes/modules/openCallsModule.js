import {BellIcon} from '@sanity/icons/Bell'
import {defineType} from 'sanity'
import {headingField} from './headingField'

/**
 * Every open grant (see the Grant type), newest first, as cards that open
 * another site in a new tab. The whole section hides when none are open.
 */
export default defineType({
  name: 'openCallsModule',
  type: 'object',
  title: 'Open Calls',
  icon: BellIcon,
  fields: [
    headingField({
      initialValue: 'Open Calls',
      description:
        'Over every grant that hasn’t closed, newest first. Add and edit them under Grants.',
    }),
  ],
  preview: {
    select: {heading: 'heading'},
    prepare: ({heading}) => ({
      title: heading ?? 'Open Calls',
      subtitle: 'Open Calls, every open grant',
    }),
  },
})
