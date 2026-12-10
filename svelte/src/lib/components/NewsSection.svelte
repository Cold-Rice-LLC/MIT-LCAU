<script>
	import NewsCard from '#lib/components/NewsCard.svelte';
	import Section from '#lib/components/Section.svelte';

	/** A Section of news posts four across, two on phones. Nothing without any. */
	let { heading, posts } = $props();
</script>

{#if posts?.length}
	<Section {heading}>
		<ul class="col-span-full card-grid">
			{#each posts as post (post._id)}
				<li><NewsCard {post} /></li>
			{/each}
		</ul>
	</Section>
{/if}
