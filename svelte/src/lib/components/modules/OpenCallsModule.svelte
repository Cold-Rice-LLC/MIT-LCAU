<script>
	import Card from '#lib/components/Card.svelte';
	import CardColumns from '#lib/components/CardColumns.svelte';

	/** Open grants, as large cards that open another site, with or without an image. */
	let { grants } = $props();
</script>

<CardColumns items={grants} class="items-start">
	{#snippet card({ title, excerpt, image, link })}
		<Card {link} tag="Grant" {image} {title} {excerpt} large uncut class="bg-blue" />
	{/snippet}
</CardColumns>
