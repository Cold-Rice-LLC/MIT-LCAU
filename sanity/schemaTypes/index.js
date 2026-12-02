import siteSettings from './siteSettings'
import caseStudy from './documents/caseStudy'
import course from './documents/course'
import educationPage from './documents/educationPage'
import event from './documents/event'
import eventType from './documents/eventType'
import exhibition from './documents/exhibition'
import grant from './documents/grant'
import news from './documents/news'
import newsType from './documents/newsType'
import opportunity from './documents/opportunity'
import page from './documents/page'
import person from './documents/person'
import research from './documents/research'
import researchField from './documents/researchField'
import researchTheme from './documents/researchTheme'
import role from './documents/role'
import {moduleTypes} from './modules'
import exploreLink from './objects/exploreLink'
import figure from './objects/figure'
import navLink from './objects/navLink'
import navSection from './objects/navSection'
import plainText from './objects/plainText'
import richText from './objects/richText'
import seo from './objects/seo'
import video from './objects/video'

export const schemaTypes = [
  // Documents
  siteSettings,
  page,
  person,
  role,
  event,
  eventType,
  research,
  researchTheme,
  researchField,
  exhibition,
  course,
  educationPage,
  news,
  newsType,
  opportunity,
  caseStudy,
  grant,
  // Objects
  exploreLink,
  figure,
  navLink,
  navSection,
  plainText,
  richText,
  seo,
  video,
  // Modules
  ...moduleTypes,
]
