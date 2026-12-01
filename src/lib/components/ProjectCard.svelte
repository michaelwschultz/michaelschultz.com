<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ArrowRight, ExternalLink } from '@lucide/svelte';

	let {
		title,
		href,
		buttonText,
		buttonColor = 'border border-white/15 bg-white/10 text-gray-100 hover:border-white/30 hover:bg-white/15',
		secondaryHref,
		secondaryText,
		accentColor,
		headingLevel = 'h3',
		logo,
		watermark,
		children
	}: {
		title: string;
		href?: string;
		buttonText: string;
		buttonColor?: string;
		secondaryHref?: string;
		secondaryText?: string;
		/** Border tint; defaults from `buttonColor` when it includes a hex or known Tailwind token. */
		accentColor?: string;
		headingLevel?: 'h2' | 'h3' | 'h4';
		logo?: Snippet;
		watermark?: Snippet;
		children: Snippet;
	} = $props();

	const isExternal = $derived(Boolean(href && /^https?:\/\//.test(href)));

	const borderAccent = $derived(
		accentColor ?? (href ? accentFromButtonColor(buttonColor) : '#6b7280')
	);

	/** Top-weighted tint on the glass border (matches legacy Next project cards). */
	const borderBackground = $derived(
		`linear-gradient(0deg, color-mix(in srgb, ${borderAccent} 30%, transparent) 0%, rgba(255, 255, 255, 0.05) 45%, rgba(255, 255, 255, 0.05) 100%)`
	);

	const cornerGlowBackground = $derived(
		`radial-gradient(circle at 88% 12%, color-mix(in srgb, ${borderAccent} 18%, transparent) 0%, transparent 62%)`
	);

	function accentFromButtonColor(classes: string): string {
		const hex = classes.match(/#([0-9a-fA-F]{3,8})/)?.[0];
		if (hex) return hex;

		if (classes.includes('green-800')) return '#166534';
		if (classes.includes('primary-600') || classes.includes('primary-700')) return '#16a34a';

		return '#6b7280';
	}
</script>

<article
	class="project-card-blur group relative h-full w-full"
	style:--project-card-accent={borderAccent}
	style:--project-card-border-bg={borderBackground}
>
	{#if watermark}
		<div
			class="pointer-events-none absolute inset-[0.3rem] overflow-hidden"
			aria-hidden="true"
		>
			<div
				class="absolute inset-0 opacity-70 transition-opacity duration-500 ease-out group-hover:opacity-100 motion-reduce:transition-none"
				style:background={cornerGlowBackground}
			></div>
			<div
				class="project-card-watermark absolute -right-7 -top-7 text-white opacity-[0.16] transition-all duration-500 ease-out group-hover:-rotate-3 group-hover:scale-105 group-hover:opacity-[0.28] motion-reduce:transform-none motion-reduce:transition-none"
			>
				{@render watermark()}
			</div>
		</div>
	{/if}

	<div class="relative z-10 flex h-full flex-col justify-between p-6">
		<div class="pb-8">
			<div class="mb-3.5 flex items-center gap-3">
				{#if logo}
					<span
						class="inline-flex shrink-0 rounded-[9px] shadow-sm transition-transform duration-300 ease-out group-hover:scale-[1.05] motion-reduce:transform-none motion-reduce:transition-none"
					>
						{@render logo()}
					</span>
				{/if}
				<svelte:element
					this={headingLevel}
					class="text-2xl font-bold leading-8 tracking-tight text-gray-900 dark:text-gray-100"
				>
					{#if href}
						<a
							{href}
							class="rounded-sm transition-colors duration-200 hover:text-primary-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
						>
							{title}
						</a>
					{:else}
						{title}
					{/if}
				</svelte:element>
			</div>
			<div class="prose max-w-none text-gray-500 dark:prose-invert dark:text-gray-400">
				{@render children()}
			</div>
		</div>
		{#if href}
			<div class="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
				<a
					{href}
					class="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded px-4 py-2 text-center text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 active:translate-y-px {buttonColor}"
				>
					<span>{buttonText}</span>
					{#if isExternal}
						<ExternalLink class="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
					{/if}
				</a>
				{#if secondaryHref && secondaryText}
					<a
						href={secondaryHref}
						class="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded border border-transparent px-3.5 py-2 text-sm font-medium text-primary-500 transition-colors duration-200 hover:border-primary-500/25 hover:bg-primary-500/10 hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 active:translate-y-px dark:text-primary-400 dark:hover:text-primary-300"
					>
						<span>{secondaryText}</span>
						<ArrowRight class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
					</a>
				{/if}
			</div>
		{:else}
			<span
				class="inline-flex items-center self-start rounded-full border border-gray-300 bg-gray-100 px-3 py-1 text-xs font-medium uppercase tracking-wider text-gray-600 dark:border-gray-700/80 dark:bg-gray-900/60 dark:text-gray-400"
			>
				{buttonText}
			</span>
		{/if}
	</div>
</article>

<style>
	.project-card-watermark {
		mask-image: radial-gradient(circle at 74% 26%, #000 18%, transparent 76%);
		-webkit-mask-image: radial-gradient(circle at 74% 26%, #000 18%, transparent 76%);
	}
</style>
