<script lang="ts">
	import { Mail, Rss } from '@lucide/svelte';
	import BrandIcon from '$lib/components/icons/BrandIcon.svelte';

	type SocialKind = 'mail' | 'github' | 'bluesky' | 'rss';

	let {
		kind,
		href,
		class: className = 'h-6 w-6'
	}: {
		kind: SocialKind;
		href: string | undefined;
		class?: string;
	} = $props();

	const labels: Record<SocialKind, string> = {
		mail: 'Email',
		github: 'GitHub',
		bluesky: 'Bluesky',
		rss: 'RSS Feed'
	};

	const label = $derived(labels[kind]);
	const isExternal = $derived(kind === 'github' || kind === 'bluesky');
</script>

{#if href}
	<a
		{href}
		aria-label={label}
		title={label}
		class="inline-flex h-11 w-11 items-center justify-center rounded-md text-gray-500 transition-colors duration-200 hover:text-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-gray-400 dark:hover:text-primary-400"
		target={isExternal ? '_blank' : undefined}
		rel={isExternal ? 'noopener noreferrer' : undefined}
	>
		<span class="sr-only">{label}</span>
		{#if kind === 'mail'}
			<Mail class={className} aria-hidden="true" />
		{:else if kind === 'rss'}
			<Rss class={className} aria-hidden="true" />
		{:else}
			<BrandIcon kind={kind} class="{className} fill-current" />
		{/if}
	</a>
{/if}
