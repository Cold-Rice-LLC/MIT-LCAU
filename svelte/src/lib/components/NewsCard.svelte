<script>
	import Card from '#lib/components/Card.svelte';
	import { formatDate } from '#lib/dates.js';

	/**
	 * A news post's Card, four across like EventCard: "News" as the tag, its
	 * image, title and date, on brown as in the homepage's feed (queried
	 * with newsCard).
	 */
	let { post } = $props();
</script>

<Card
	link={post.link}
	tag="News"
	image={post.image}
	title={post.title}
	meta={formatDate(post.date)}
	class="bg-brown"
/>
