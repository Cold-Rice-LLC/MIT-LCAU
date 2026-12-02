import {BookIcon} from '@sanity/icons/Book'
import {BulbOutlineIcon} from '@sanity/icons/BulbOutline'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {CreditCardIcon} from '@sanity/icons/CreditCard'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {EarthGlobeIcon} from '@sanity/icons/EarthGlobe'
import {HomeIcon} from '@sanity/icons/Home'
import {ProjectsIcon} from '@sanity/icons/Projects'
import {UsersIcon} from '@sanity/icons/Users'

/**
 * Pages that always exist, each with a fixed ID: the homepage, and the
 * landing page above each kind of document (People above every person).
 * Each opens from the top of its section in the Studio (Home, which has no
 * section, from Pages); they can't be deleted, and their slugs are fixed
 * because the documents' URLs sit under them (/people/jane-doe).
 * Events Archive is at /events/all, and Research Index everything under
 * Research, at /research/all; Case Studies Landing is at
 * /collaborations/case-studies. The People, Education and News IDs are the
 * ones the seeded menu already points at.
 */
export const landingPages = [
  {id: 'homepage', title: 'Home', icon: HomeIcon},
  {id: 'page-people', title: 'People Landing', icon: UsersIcon, section: 'people'},
  {id: 'page-events', title: 'Events Landing', icon: CalendarIcon, section: 'events'},
  {id: 'page-events-all', title: 'Events Archive', icon: CalendarIcon, section: 'events'},
  {id: 'page-education', title: 'Education Landing', icon: BookIcon, section: 'education'},
  {id: 'page-research', title: 'Research Landing', icon: ProjectsIcon, section: 'research'},
  {id: 'page-research-all', title: 'Research Index', icon: ProjectsIcon, section: 'research'},
  {
    id: 'page-collaborations',
    title: 'Collaborations Landing',
    icon: EarthGlobeIcon,
    section: 'collaborations',
  },
  {
    id: 'page-case-studies',
    title: 'Case Studies Landing',
    icon: BulbOutlineIcon,
    section: 'collaborations',
  },
  {id: 'page-grants', title: 'Grants Landing', icon: CreditCardIcon, section: 'grants'},
  {id: 'page-news', title: 'News Landing', icon: DocumentTextIcon, section: 'news'},
]

export const sectionLandings = (section) => landingPages.filter((page) => page.section === section)

const landingIds = new Set(landingPages.flatMap(({id}) => [id, `drafts.${id}`]))

export const isLandingPage = (id) => landingIds.has(id)
