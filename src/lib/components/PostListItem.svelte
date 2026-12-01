<script lang="ts">
	import Tag from '$lib/components/Tag.svelte';
	import { site } from '$lib/config/site';
	import type { PostListItem } from '$lib/content/types';
	import { formatDate } from '$lib/utils/format';

	let {
		post,
		headingLevel = 'h2'
	}: {
		post: PostListItem;
		headingLevel?: 'h2' | 'h3';
	} = $props();
</script>

<li class="py-12">
	<article>
		<div class="space-y-2 xl:grid xl:grid-cols-4 xl:items-baseline xl:space-y-0">
			<dl>
				<dt class="sr-only">Published on</dt>
				<dd class="text-base font-medium leading-6 text-gray-500 dark:text-gray-400">
					<time datetime={post.date}>{formatDate(post.date, site.locale)}</time>
				</dd>
			</dl>
			<div class="space-y-5 xl:col-span-3">
				<div class="space-y-4">
					<div>
						<svelte:element this={headingLevel} class="text-2xl font-bold leading-8 tracking-tight">
							<a
								href="/thoughts/{post.slug}"
								class="rounded-sm text-gray-900 transition-colors duration-200 hover:text-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-gray-100 dark:hover:text-primary-400"
							>
								{post.title}
							</a>
							{#if post.draft}
								<span
									class="ml-2 inline-block rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 align-middle text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300"
								>
									Draft
								</span>
							{/if}
						</svelte:element>
						{#if post.tags.length > 0}
							<div class="mt-2.5 flex flex-wrap gap-2">
								{#each post.tags as tag}
									<Tag text={tag} />
								{/each}
							</div>
						{/if}
					</div>
					{#if post.summary}
						<div class="prose max-w-none text-gray-500 dark:text-gray-400">
							{post.summary}
						</div>
					{/if}
				</div>
				<div class="text-base font-medium leading-6">
					<a
						href="/thoughts/{post.slug}"
						aria-label="Read more: {post.title}"
						class="-my-2 inline-flex min-h-11 items-center rounded-sm text-primary-500 transition-colors duration-200 hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
					>
						Read more →
					</a>
				</div>
			</div>
		</div>
	</article>
</li>
