import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	NOINDEX: {
		description: 'Set to true on staging to keep every page out of search engines.',
		schema: (value) => value === 'true'
	},
	SANITY_API_READ_TOKEN: {
		description:
			'A Sanity Viewer token, for draft preview (?preview=true). Without it, preview shows published content.',
		schema: (value) => value || undefined
	}
});
