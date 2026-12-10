<script>
	import PersonCards from '#lib/components/PersonCards.svelte';
	import Section from '#lib/components/Section.svelte';

	/** A Section of people four across, two on phones, like an event's speakers. Nothing without any. */
	let { heading = 'People', people } = $props();
</script>

{#if people?.length}
	<Section {heading}>
		<PersonCards {people} />
	</Section>
{/if}
