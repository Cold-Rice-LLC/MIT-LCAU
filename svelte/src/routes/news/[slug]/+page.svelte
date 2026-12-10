<script>
	import EventSection from '#lib/components/EventSection.svelte';
	import NewsCards from '#lib/components/NewsCards.svelte';
	import PeopleSection from '#lib/components/PeopleSection.svelte';
	import ResearchSection from '#lib/components/ResearchSection.svelte';
	import Section from '#lib/components/Section.svelte';
	import Modules from '#lib/components/modules/Modules.svelte';
	import { formatDate } from '#lib/dates.js';

	let { data } = $props();

	let post = $derived(data.post);
</script>

<!-- The title and date, with 12px more than a section's gap below (24px
     from lg) -->
<header class="col-span-full end-gap page-top pb-xs text-center lg:pb-md">
	<h1 class="text-h1 text-trim">{post.title}</h1>
	<time datetime={post.date} class="mt-lg block text-body-lg text-trim lg:mt-xl">
		{formatDate(post.date)}
	</time>
</header>

<Modules modules={post.modules} />

<PeopleSection people={post.people} />
<ResearchSection heading="Related Research" items={post.research} />
<EventSection heading="Related Events" events={post.events} />

{#if data.more.length}
	<Section heading="More News">
		<NewsCards posts={data.more} />
	</Section>
{/if}
