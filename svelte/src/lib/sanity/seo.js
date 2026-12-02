import { imageFields } from '#lib/sanity/images.js';

/** GROQ projection for a document's SEO overrides, from the Studio. */
export const seoFields = `seo{ description, image{ ${imageFields} } }`;

/**
 * A page's title, description and share image for the layout's head
 * tags: its own title, from `defaults`, and the Studio's description and
 * share image where set, or else `defaults`' from the page itself.
 * Whatever's still empty falls back to Site Settings there.
 */
export const pageSeo = (overrides, defaults = {}) => ({
	title: defaults.title,
	description: overrides?.description || defaults.description,
	image: overrides?.image?.asset ? overrides.image : defaults.image
});
