<script>
	import { page } from '$app/state';

	/**
	 * Says a page is a draft preview (see #lib/server/sanity.js), pinned to
	 * the bottom over everything, with a link back to the published page.
	 * That link reloads the page in full, as its drafts came from the server.
	 */
	let exitHref = $derived.by(() => {
		const url = new URL(page.url);
		url.searchParams.delete('preview');
		return url.pathname + url.search + url.hash;
	});
</script>

<aside
	class="fixed inset-x-0 bottom-0 z-[60] flex justify-between gap-sm bg-yellow-300 px-xs py-xs text-body text-black"
>
	<p>Preview: showing unpublished changes</p>
	<a href={exitHref} data-sveltekit-reload class="underline">Exit preview</a>
</aside>
