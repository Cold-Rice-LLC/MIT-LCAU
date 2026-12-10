import { error } from '@sveltejs/kit';
import { client } from '#lib/server/sanity.js';
import { imageFields } from '#lib/sanity/images.js';
import { linkFields, portableTextFields } from '#lib/sanity/links.js';
import {
	eventsNaming,
	latestResearch,
	listedResearch,
	newsNaming,
	researchCard
} from '#lib/sanity/modules.js';
import { pageSeo, seoFields } from '#lib/sanity/seo.js';

/**
 * A person, by slug, with the research and courses that name them in
 * their People field, newest first, and the newest four exhibitions,
 * events and news posts that do.
 */
export async function load({ params }) {
	const named = (type) =>
		`*[${listedResearch} && _type == "${type}" && references(^._id)] | ${latestResearch}{ ${researchCard} }`;

	const person = await client.fetch(
		`*[_type == "person" && slug.current == $slug][0]{
			name,
			positions,
			"roles": roles[]->title,
			photo{ ${imageFields} },
			bio[]{ ${portableTextFields} },
			"bioText": pt::text(bio),
			contact[]{ ${portableTextFields} },
			links[]{ _key, ${linkFields} },
			"research": ${named('research')},
			"courses": ${named('course')},
			"exhibitions": *[${listedResearch} && _type == "exhibition" && ^._id in people[]._ref]
				| ${latestResearch}[0...4]{ ${researchCard} },
			"events": ${eventsNaming('people')},
			"news": ${newsNaming('people')},
			${seoFields}
		}`,
		{ slug: params.slug }
	);

	if (!person) error(404, 'Not found');

	return {
		person,
		seo: pageSeo(person.seo, {
			title: person.name,
			description: person.bioText?.slice(0, 160),
			image: person.photo
		})
	};
}
