<script lang="ts">
	import { page } from '$app/state';
	import MsLogo from '$lib/components/icons/MsLogo.svelte';
</script>

<div class="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
	<MsLogo class="mb-8 h-10 w-10 text-gray-400 dark:text-gray-600" />
	<p class="font-hero text-7xl font-bold tracking-tighter text-gray-900 dark:text-gray-100">
		{page.status}
	</p>
	<h1 class="mt-4 text-lg font-medium text-gray-900 dark:text-gray-100">
		{#if page.status === 404}
			Page not found
		{:else}
			Something went wrong
		{/if}
	</h1>
	<p class="mt-2 max-w-sm text-gray-500 dark:text-gray-400">
		{#if page.status === 404}
			The page you're looking for doesn't exist or may have moved. Try a search from the
			magnifying glass above.
		{:else}
			{page.error?.message ?? 'The page you were looking for could not be loaded.'}
		{/if}
	</p>
	<a
		href="/"
		class="mt-8 font-medium text-primary-500 transition-colors duration-200 hover:text-primary-600 dark:hover:text-primary-400"
	>
		← Back to home
	</a>
</div>
