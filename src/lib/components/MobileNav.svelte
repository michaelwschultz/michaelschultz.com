<script lang="ts">
	import { Menu, X } from '@lucide/svelte';
	import { page } from '$app/state';
	import { navLinks } from '$lib/config/nav';

	/** Matches nested routes too (e.g. /thoughts/tags/... highlights Thoughts). */
	function isActive(href: string): boolean {
		return page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
	}

	let open = $state(false);

	function toggle() {
		open = !open;
		if (typeof document !== 'undefined') {
			document.body.style.overflow = open ? 'hidden' : '';
		}
	}

	function close() {
		open = false;
		if (typeof document !== 'undefined') {
			document.body.style.overflow = '';
		}
	}
</script>

<svelte:window
	onkeydown={(event) => {
		if (open && event.key === 'Escape') {
			close();
		}
	}}
/>

<button
	type="button"
	aria-label="Toggle Menu"
	aria-expanded={open}
	onclick={toggle}
	class="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-gray-900 transition-colors duration-200 hover:text-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-gray-100 dark:hover:text-primary-400 sm:hidden"
>
	<Menu class="h-7 w-7" aria-hidden="true" />
</button>

<div
	class="fixed left-0 top-0 z-50 h-full w-full transform bg-white opacity-95 duration-300 ease-in-out dark:bg-gray-950 dark:opacity-[0.98] {open
		? 'translate-x-0'
		: 'pointer-events-none translate-x-full'}"
	aria-hidden={!open}
	inert={!open}
>
	<div class="flex justify-end px-6 pt-8">
		<button
			type="button"
			class="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md text-gray-900 transition-colors duration-200 hover:text-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-gray-100 dark:hover:text-primary-400"
			aria-label="Close Menu"
			onclick={close}
		>
			<X class="h-7 w-7" aria-hidden="true" />
		</button>
	</div>
	<nav aria-label="Mobile" class="mt-6 flex flex-col px-6">
		{#each navLinks as link}
			<a
				href={link.href}
				aria-current={isActive(link.href) ? 'page' : undefined}
				class="rounded-md px-6 py-4 text-2xl font-bold tracking-widest transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 {isActive(
					link.href
				)
					? 'text-primary-500 dark:text-primary-400'
					: 'text-gray-900 hover:text-primary-500 dark:text-gray-100 dark:hover:text-primary-400'}"
				onclick={close}
			>
				{link.title}
			</a>
		{/each}
	</nav>
</div>
