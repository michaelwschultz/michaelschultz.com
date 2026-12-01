<script lang="ts">
	import { slug } from 'github-slugger';

	let { text }: { text: string } = $props();
</script>

<a
	href="/thoughts/tags/{slug(text)}"
	class="inline-flex items-center rounded border border-gray-200 bg-gray-100 px-2.5 py-1 text-xs font-medium uppercase tracking-wide text-gray-600 transition-colors duration-200 hover:border-primary-500/40 hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-400 dark:hover:border-primary-500/50 dark:hover:text-primary-400"
>
	{text}
</a>
