import {labelType} from '../labelType'

/**
 * A kind of event, like Lecture: the tag on its events' cards, and a
 * filter on All Events.
 */
export default labelType('eventType', 'Event Type', {
  description: 'Like “Lecture”: the tag on its events, and a Type filter on All Events.',
})
