import { dev } from '$app/environment';
import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';

/**
 * Sanity's client, for image URLs here and published content. Loads fetch
 * through #lib/server/sanity.js instead, which reads drafts in preview.
 */
export const sanity = createClient({
	projectId: 'ztsecwdy',
	dataset: 'production',
	apiVersion: '2026-10-20',
	// Live from the API locally, so edits show on reload; cached on the site
	useCdn: !dev
});

const builder = createImageUrlBuilder(sanity);

export const urlFor = (source) => {
	return builder.image(source);
};
