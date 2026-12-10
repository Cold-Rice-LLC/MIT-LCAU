<script>
	import EventCard from '#lib/components/EventCard.svelte';
	import Section from '#lib/components/Section.svelte';

	/** A Section of events four across, two on phones, like Related Events. Nothing without any. */
	let { heading, events } = $props();
</script>

{#if events?.length}
	<Section {heading}>
		<ul class="col-span-full card-grid">
			{#each events as event (event._id)}
				<li><EventCard {event} /></li>
			{/each}
		</ul>
	</Section>
{/if}
