import {CalendarIcon} from '@sanity/icons/Calendar'
import {defineField, defineType} from 'sanity'
import {
  excerptField,
  imageField,
  modulesField,
  referencesField,
  seoField,
  slugField,
  subtitleField,
  titleField,
} from '../fields'

/** A lecture, conference or other event. It's upcoming or past by its dates. */
export default defineType({
  name: 'event',
  type: 'document',
  title: 'Event',
  icon: CalendarIcon,
  fieldsets: [{name: 'when', title: 'When and Where', options: {columns: 2}}],
  fields: [
    titleField(),
    // /events/all is the All Events page
    slugField({reserved: ['all']}),
    subtitleField({
      description: 'Like “Lecture Series — Sara Bronin”. Shows on the event page only.',
    }),
    defineField({
      name: 'type',
      type: 'reference',
      title: 'Type',
      description: 'Its tag, and the Type filter it’s under.',
      to: [{type: 'eventType'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'start',
      type: 'datetime',
      title: 'Starts',
      description: 'What events are sorted by, and what makes it upcoming.',
      fieldset: 'when',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'end',
      type: 'datetime',
      title: 'Ends',
      description: 'Optional. It’s upcoming until then, or else all the day it starts.',
      fieldset: 'when',
      validation: (rule) =>
        rule.custom((end, {document}) =>
          !end || !document?.start || end >= document.start ? true : 'Ends before it starts',
        ),
    }),
    defineField({
      name: 'location',
      type: 'string',
      title: 'Location',
      description: 'Where it’s held, beside the date on its page and cards.',
      fieldset: 'when',
    }),
    defineField({
      name: 'attendance',
      type: 'string',
      title: 'Attendance',
      description: 'Like “Free, RSVP Required”. Past events say “This event has ended.” instead.',
      fieldset: 'when',
    }),
    defineField({
      name: 'rsvpUrl',
      type: 'url',
      title: 'RSVP URL',
      description: 'Where the RSVP button goes. Hidden once the event has ended.',
      fieldset: 'when',
      validation: (rule) => rule.uri({scheme: ['http', 'https', 'mailto']}),
    }),
    excerptField({
      description: 'The short description on the homepage, which shows the date if it’s empty.',
    }),
    imageField(),
    modulesField(),
    referencesField('people', 'People', 'person', {
      description:
        'Speakers and hosts: under the event, and it’s listed under Events on each person’s page.',
    }),
    referencesField('research', 'Related Research', 'research', {
      description: 'Under the event, and it’s listed under Events on each project’s page.',
    }),
    referencesField('relatedEvents', 'Related Events', 'event', {
      description: 'Leave empty to show the next upcoming events.',
    }),
    defineField({
      name: 'exhibition',
      type: 'reference',
      title: 'Related Exhibition',
      description:
        'The exhibition this event is part of, like its opening: a card under the event’s content. Optional.',
      to: [{type: 'exhibition'}],
      options: {disableNew: true},
    }),
    seoField(),
  ],
  orderings: [{title: 'Date', name: 'startDesc', by: [{field: 'start', direction: 'desc'}]}],
  preview: {
    select: {title: 'title', start: 'start', type: 'type.title', media: 'image'},
    prepare: ({title, start, type, media}) => ({
      title,
      subtitle: [type, start?.slice(0, 10)].filter(Boolean).join(', '),
      media,
    }),
  },
})
