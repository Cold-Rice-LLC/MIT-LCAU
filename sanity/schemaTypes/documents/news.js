import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineField, defineType} from 'sanity'
import {
  dateField,
  excerptField,
  imageField,
  modulesField,
  referencesField,
  seoField,
  slugField,
  titleField,
} from '../fields'

/** A news post. */
export default defineType({
  name: 'news',
  type: 'document',
  title: 'News',
  icon: DocumentTextIcon,
  fields: [
    titleField(),
    slugField(),
    dateField(),
    defineField({
      name: 'type',
      type: 'reference',
      title: 'Type',
      description: 'Shows in news lists. Posts of the same type fill each other’s More News.',
      to: [{type: 'newsType'}],
      validation: (rule) => rule.required(),
    }),
    excerptField({
      description: 'The short description in All News and search results.',
      validation: (rule) => rule.required(),
    }),
    imageField(),
    modulesField(),
    referencesField('people', 'People', 'person', {
      description: 'Under the post, and it’s listed under News on each person’s page.',
    }),
    referencesField('research', 'Research', 'research', {
      description: 'Under the post, and it’s listed under News on each project’s page.',
    }),
    referencesField('events', 'Events', 'event', {
      description: 'Under the post, and it’s listed under News on each event’s page.',
    }),
    referencesField('relatedNews', 'Related News', 'news', {
      description:
        'Up to three posts. Any left empty are filled with the latest of the same type, then the latest of all.',
      validation: (rule) => rule.unique().max(3),
    }),
    seoField(),
  ],
  orderings: [{title: 'Newest', name: 'dateDesc', by: [{field: 'date', direction: 'desc'}]}],
  preview: {
    select: {title: 'title', date: 'date', type: 'type.title', media: 'image'},
    prepare: ({title, date, type, media}) => ({
      title,
      subtitle: [type, date].filter(Boolean).join(', '),
      media,
    }),
  },
})
