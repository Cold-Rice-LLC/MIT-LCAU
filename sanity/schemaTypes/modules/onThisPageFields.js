import {defineField} from 'sanity'

// Only where the page shows the list
const hidden = ({document}) => !document?.onThisPage

/** Whether and how a module lists under "On this page", on pages that show it. */
export const onThisPageFields = [
  defineField({
    name: 'listOnThisPage',
    type: 'boolean',
    title: 'List in “On this page”',
    description: 'A link to this section there. It needs a heading or a label below.',
    initialValue: true,
    hidden,
  }),
  defineField({
    name: 'onThisPageLabel',
    type: 'string',
    title: '“On this page” Label',
    description: 'What it’s called there. Leave empty to use its heading.',
    hidden: (context) => hidden(context) || context.parent?.listOnThisPage === false,
  }),
]
