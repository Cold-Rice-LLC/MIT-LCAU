import {BookIcon} from '@sanity/icons/Book'
import {CalendarIcon} from '@sanity/icons/Calendar'
import {CogIcon} from '@sanity/icons/Cog'
import {CreditCardIcon} from '@sanity/icons/CreditCard'
import {DocumentIcon} from '@sanity/icons/Document'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {EarthGlobeIcon} from '@sanity/icons/EarthGlobe'
import {ProjectsIcon} from '@sanity/icons/Projects'
import {UserIcon} from '@sanity/icons/User'
import {landingPages, sectionLandings} from './landingPages'

const typeItem = (S, [type, title]) => S.documentTypeListItem(type).title(title)

// A landing page's one fixed document
const landingItem = (S, {id, title, icon}) =>
  S.listItem()
    .id(id)
    .title(title)
    .icon(icon)
    .child(S.document().schemaType('page').documentId(id).title(title))

// A section: its landing pages, then the types that go together under it,
// like people and the roles that label them
const typeGroup = (S, id, title, icon, types) => {
  const landings = sectionLandings(id).map((page) => landingItem(S, page))

  return S.listItem()
    .id(`${id}Group`)
    .title(title)
    .icon(icon)
    .child(
      S.list()
        .title(title)
        .items([
          ...landings,
          ...(landings.length ? [S.divider()] : []),
          ...types.map((type) => typeItem(S, type)),
        ]),
    )
}

const landingFilter = landingPages.flatMap(({id}) => [`"${id}"`, `"drafts.${id}"`]).join(', ')

export const myStructure = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Pages')
        .icon(DocumentIcon)
        .child(
          S.list()
            .title('Pages')
            .items([
              ...landingPages.filter(({section}) => !section).map((page) => landingItem(S, page)),
              S.divider(),
              S.documentTypeListItem('page')
                .title('All other pages')
                .child(
                  S.documentTypeList('page')
                    .title('All other pages')
                    .filter(`_type == "page" && !(_id in [${landingFilter}])`),
                ),
            ]),
        ),

      S.divider(),

      // In menu order
      typeGroup(S, 'people', 'People', UserIcon, [
        ['person', 'All People'],
        ['role', 'Roles'],
      ]),
      typeGroup(S, 'events', 'Events', CalendarIcon, [
        ['event', 'All Events'],
        ['eventType', 'Event Types'],
      ]),
      typeGroup(S, 'research', 'Research', ProjectsIcon, [
        ['research', 'All Research'],
        ['exhibition', 'Exhibitions'],
        ['researchTheme', 'Themes'],
        ['researchField', 'Fields'],
      ]),
      typeGroup(S, 'education', 'Education', BookIcon, [
        ['educationPage', 'Education Pages'],
        ['course', 'Courses'],
      ]),
      typeGroup(S, 'news', 'News', DocumentTextIcon, [
        ['news', 'All News'],
        ['newsType', 'News Types'],
      ]),
      typeItem(S, ['opportunity', 'Opportunities']),
      typeGroup(S, 'collaborations', 'Collaborations', EarthGlobeIcon, [
        ['caseStudy', 'Case Studies'],
      ]),
      typeGroup(S, 'grants', 'Grants', CreditCardIcon, [['grant', 'All Grants']]),

      S.divider(),

      S.listItem()
        .title('Site Settings')
        .icon(CogIcon)
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
    ])
