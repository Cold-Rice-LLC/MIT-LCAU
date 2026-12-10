import { error } from '@sveltejs/kit';
import { client } from '#lib/server/sanity.js';
import {
	listedNews,
	listedResearch,
	modulesFields,
	newsCard,
	pickedEvents,
	pickedPeople,
	researchCard
} from '#lib/sanity/modules.js';
import { pageSeo, seoFields } from '#lib/sanity/seo.js';

/**
 * A news post, by slug, with the people, research and events it picked,
 * and three more posts: those picked in the Studio, then the latest of
 * the same type, then the latest of all.
 */
export async function load({ params }) {
	const post = await client.fetch(
		`*[_type == "news" && slug.current == $slug][0]{
			_id,
			title,
			date,
			excerpt,
			image{ asset },
			modules[]{ ${modulesFields} },
			"people": ${pickedPeople('people')},
			"research": (research[]->)[${listedResearch}]{ ${researchCard} },
			"events": ${pickedEvents('events')},
			"picked": (relatedNews[]->)[defined(slug.current) && _id != ^._id]{ ${newsCard} },
			"latest": *[
				${listedNews} && _id != ^._id && !(_id in coalesce(^.relatedNews[]._ref, []))
			] | order(select(type._ref == ^.type._ref => 0, 1) asc, date desc, _createdAt desc)[0...3]{
				${newsCard}
			},
			${seoFields}
		}`,
		{ slug: params.slug }
	);

	if (!post) error(404, 'Not found');

	return {
		post,
		more: [...(post.picked ?? []), ...post.latest].slice(0, 3),
		seo: pageSeo(post.seo, { title: post.title, description: post.excerpt, image: post.image })
	};
}
