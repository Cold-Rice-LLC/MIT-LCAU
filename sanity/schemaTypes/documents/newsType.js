import {labelType} from '../labelType'

/**
 * A kind of news post, like Project Feature: the Type in lists, and what
 * makes a post More News on another's page.
 */
export default labelType('newsType', 'News Type', {
  description:
    'Like “Project Feature”: shows in news lists, and posts of a type fill each other’s More News.',
})
