<script lang="ts">
	import SocialIcon from "$lib/components/SocialIcon.svelte";
	import { site } from "$lib/config/site";

	const year = new Date().getFullYear();
</script>

<footer class="mt-20 border-t border-gray-200/80 dark:border-gray-800/80">
	<div class="flex flex-col items-center py-10">
		<p class="mb-3 text-sm text-gray-500 dark:text-gray-400">
			Want to say hi or follow along?
		</p>
		<div class="mb-4 flex items-center space-x-2">
			<SocialIcon kind="bluesky" href={site.bluesky} />
			<SocialIcon kind="mail" href={`mailto:${site.email}`} />
			<SocialIcon kind="github" href={site.github} />
			<SocialIcon kind="rss" href="/feed.xml" />
		</div>
		<div
			class="mb-2 flex space-x-2 text-sm text-gray-500 dark:text-gray-400"
		>
			<span>{site.author}</span>
			<span>•</span>
			<span>© {year}</span>
		</div>
		<div class="flex items-center space-x-3 text-sm text-gray-500 dark:text-gray-400">
			<a
				href="/contracting"
				class="inline-flex min-h-11 items-center rounded-sm px-2 transition-colors duration-200 hover:text-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
			>
				Contracting
			</a>
			<span aria-hidden="true">•</span>
			<a
				href={site.siteRepo}
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex min-h-11 items-center rounded-sm px-2 transition-colors duration-200 hover:text-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
			>
				Source
			</a>
		</div>
	</div>
</footer>
