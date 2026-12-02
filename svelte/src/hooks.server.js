import { NOINDEX } from '$app/env/private';

/**
 * With NOINDEX=true (on staging), every response asks search engines not
 * to index it. robots.txt still lets them crawl, as they have to fetch a
 * page to see that. Draft previews (?preview=true, see
 * #lib/server/sanity.js) are never indexed or cached.
 */
export async function handle({ event, resolve }) {
	const response = await resolve(event);
	const preview = event.url.searchParams.get('preview') === 'true';
	if (NOINDEX || preview) response.headers.set('X-Robots-Tag', 'noindex');
	if (preview) response.headers.set('cache-control', 'private, no-store');
	return response;
}
