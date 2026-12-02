<script>
	import CardRow from '#lib/components/CardRow.svelte';

	/**
	 * Anything else in search results, as a CardRow on grey: a person, with
	 * their role and positions, or a page, opportunity or case study, with
	 * its excerpt (queried with fetchCards). A grant's is blue, as its cards
	 * are, and opens its site in a new tab.
	 */
	let { item } = $props();

	const tags = { opportunity: 'Opportunity', caseStudy: 'Case Study', grant: 'Grant' };

	let row = $derived(
		item._type === 'person'
			? {
					tag: item.roles?.[0]?.title,
					image: item.photo,
					title: item.name,
					excerpt: item.positions?.join('; ')
				}
			: {
					tag: tags[item._type],
					image: item.image,
					title: item.title,
					excerpt: item.excerpt,
					imageless: !item.image
				}
	);
</script>

<CardRow link={item.link} {...row} class={item._type === 'grant' ? 'bg-blue' : 'bg-ui'} />
