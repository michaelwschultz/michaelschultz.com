<script lang="ts">
	import { ExternalLink } from '@lucide/svelte';
	import type { Game } from '$lib/content/games';

	let { game }: { game: Game } = $props();

	const isExternal = $derived(Boolean(game.href && /^https?:\/\//.test(game.href)));
</script>

<article
	class="flex h-full flex-col overflow-hidden rounded-md border border-gray-200/80 bg-gray-50/40 transition-colors duration-200 hover:border-gray-300 dark:border-gray-700/80 dark:bg-white/[0.02] dark:hover:border-gray-600"
>
	{#if game.imgSrc}
		{#if game.href}
			<a
				href={game.href}
				aria-label="Link to {game.title}"
				class="block aspect-[63/50] w-full overflow-hidden bg-black/20 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-500"
			>
				<img
					src={game.imgSrc}
					alt={game.title}
					width="630"
					height="500"
					class="h-full w-full object-contain"
				/>
			</a>
		{:else}
			<div class="aspect-[63/50] w-full overflow-hidden bg-black/20">
				<img
					src={game.imgSrc}
					alt={game.title}
					width="630"
					height="500"
					class="h-full w-full object-contain"
				/>
			</div>
		{/if}
	{/if}
	<div class="flex flex-1 flex-col justify-between p-6">
		<div>
			<h2 class="mb-3 text-2xl font-bold leading-8 tracking-tight text-gray-900 dark:text-gray-100">
				{#if game.href}
					<a
						href={game.href}
						class="rounded-sm transition-colors duration-200 hover:text-primary-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
					>
						{game.title}
					</a>
				{:else}
					{game.title}
				{/if}
			</h2>
			<p class="prose mb-4 max-w-none whitespace-pre-wrap text-gray-500 dark:prose-invert dark:text-gray-400">
				{game.description}
			</p>
		</div>
		{#if game.href}
			<div class="pt-2">
				<a
					href={game.href}
					class="-my-2 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-base font-medium leading-6 text-primary-500 transition-colors duration-200 hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
				>
					<span>{game.buttonText ?? 'Learn more'}</span>
					{#if isExternal}
						<ExternalLink class="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
					{:else}
						<span aria-hidden="true">→</span>
					{/if}
				</a>
			</div>
		{/if}
	</div>
</article>
