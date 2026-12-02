import { getRequestEvent } from '$app/server';
import { SANITY_API_READ_TOKEN } from '$app/env/private';
import { sanity } from '#lib/sanity/client.js';

/**
 * Draft preview: a request for any page with ?preview=true reads Sanity's
 * drafts, with the Viewer token in SANITY_API_READ_TOKEN, so editors see
 * unpublished changes. The Studio's Open preview links there. The token
 * stays on the server; without it, preview shows published content.
 * Preview responses are never cached or indexed and carry a banner (see
 * hooks.server.js and PreviewBanner). Following a link out of a preview
 * page drops the param, and so leaves preview.
 */
const drafts =
	SANITY_API_READ_TOKEN &&
	sanity.withConfig({ perspective: 'drafts', useCdn: false, token: SANITY_API_READ_TOKEN });

if (!drafts)
	console.warn('[preview] SANITY_API_READ_TOKEN is not set; preview shows published content');

/** Whether a URL asks for preview and the site can give it. */
export const isPreview = (url) => Boolean(drafts) && url.searchParams.get('preview') === 'true';

/** Sanity's client for loads, reading drafts for a preview request. */
export const client = {
	fetch: (...args) => (isPreview(getRequestEvent().url) ? drafts : sanity).fetch(...args)
};
