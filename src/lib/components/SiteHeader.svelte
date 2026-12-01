<script lang="ts">
	import { Search } from '@lucide/svelte';
	import { page } from '$app/state';
	import { navLinks } from '$lib/config/nav';
	import { site } from '$lib/config/site';
	import MsLogo from '$lib/components/icons/MsLogo.svelte';
	import MobileNav from './MobileNav.svelte';

	let { onSearchClick = () => {} }: { onSearchClick?: () => void } = $props();

	const links = navLinks.filter((l) => l.href !== '/');

	/** Matches nested routes too (e.g. /thoughts/tags/... highlights Thoughts). */
	function isActive(href: string): boolean {
		return page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
	}
</script>

<header class="flex items-center justify-between py-8 sm:py-10">
	<a
		href="/"
		aria-label={site.headerTitle}
		class="-ml-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 text-gray-900 transition-colors duration-200 hover:text-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-gray-100 dark:hover:text-primary-400"
	>
		<MsLogo class="h-7 w-7 shrink-0" />
	</a>
	<nav aria-label="Primary" class="flex items-center space-x-2 leading-5 sm:space-x-5">
		{#each links as link}
			<a
				href={link.href}
				aria-current={isActive(link.href) ? 'page' : undefined}
				class="hidden rounded-sm py-2 font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 sm:block {isActive(
					link.href
				)
					? 'text-primary-500 dark:text-primary-400'
					: 'text-gray-900 hover:text-primary-500 dark:text-gray-100 dark:hover:text-primary-400'}"
			>
				{link.title}
			</a>
		{/each}
		<button
			type="button"
			class="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-md text-gray-900 transition-colors duration-200 hover:text-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-gray-100 dark:hover:text-primary-400 sm:min-w-0 sm:px-2"
			aria-label="Search (Ctrl+K)"
			title="Search (⌘K / Ctrl+K)"
			onclick={onSearchClick}
		>
			<Search class="h-5 w-5" aria-hidden="true" />
			<kbd
				class="hidden rounded border border-gray-300 px-1.5 py-0.5 font-sans text-xs font-medium text-gray-500 dark:border-gray-700 dark:text-gray-400 sm:inline-block"
			>
				⌘K
			</kbd>
		</button>
		<MobileNav />
	</nav>
</header>
