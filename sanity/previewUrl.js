/**
 * Where each document lives on the site, for the Studio's Open preview,
 * as the site's linkHref (svelte/src/lib/sanity/links.js) works it out.
 * SANITY_STUDIO_SITE_URL points it at another deployment, like the live
 * domain or http://localhost:5180.
 */
// import.meta.env only exists in the Studio's build, not when the CLI
// loads the config
const SITE_URL = (import.meta.env?.SANITY_STUDIO_SITE_URL || 'https://mit-lcau.vercel.app').replace(
  /\/$/,
  '',
)

// Site Settings is on every page, so its preview is the homepage. Grants
// have no pages: they show among the Grants page's Open Calls.
const fixedPaths = {
  siteSettings: '/',
  grant: '/grants',
}

const slugPaths = {
  page: (slug) => `/${slug}`,
  person: (slug) => `/people/${slug}`,
  event: (slug) => `/events/${slug}`,
  research: (slug) => `/research/${slug}`,
  exhibition: (slug) => `/research/exhibitions/${slug}`,
  course: (slug) => `/education/courses/${slug}`,
  educationPage: (slug) => `/education/${slug}`,
  news: (slug) => `/news/${slug}`,
  opportunity: (slug) => `/about/opportunities/${slug}`,
  // A section of the Case Studies page
  caseStudy: (slug) => `/collaborations/case-studies#${slug}`,
}

/** The types Open preview is offered on. */
export const previewTypes = [...Object.keys(fixedPaths), ...Object.keys(slugPaths)]

/**
 * A document's path on the site, or null while it has none (no slug yet).
 * `id` is its published id.
 */
export const previewPath = (type, id, doc) => {
  if (id === 'homepage') return '/'
  if (fixedPaths[type]) return fixedPaths[type]
  const slug = doc?.slug?.current
  return slug && slugPaths[type] ? slugPaths[type](slug) : null
}

/** The full preview URL, or null when previewPath has none. Any #section follows the query. */
export const previewUrl = (type, id, doc) => {
  const path = previewPath(type, id, doc)
  if (path === null) return null
  const [pathname, hash] = path.split('#')
  return `${SITE_URL}${pathname}?preview=true${hash ? `#${hash}` : ''}`
}
