<script lang="ts">
	import { browser } from '$app/environment';
	import { ArrowRight } from '@lucide/svelte';
	import { site } from '$lib/config/site';
	import { getPublishedPosts } from '$lib/content/posts';
	import {
		attachCloseOnResultNavigate,
		loadPagefindComponentUi,
		type PagefindModal
	} from '$lib/search/pagefind';
	import { formatDate } from '$lib/utils/format';
	import { onMount } from 'svelte';

	let {
		registerOpen
	}: {
		registerOpen: (open: () => void) => void;
	} = $props();

	const recentPosts = getPublishedPosts().slice(0, 3);

	let modal = $state<PagefindModal | null>(null);
	let ready = $state(false);

	onMount(() => {
		if (!browser) return;

		loadPagefindComponentUi()
			.then(() => {
				ready = true;
				registerOpen(() => modal?.open());
			})
			.catch(() => {
				registerOpen(() => {
					console.warn(
						'Pagefind search is not available. Run `pnpm build` once, then use `pnpm dev` or `pnpm preview`.'
					);
				});
			});
	});

	$effect(() => {
		if (ready && modal) {
			registerOpen(() => modal?.open());
		}
	});

	$effect(() => {
		if (!modal) return;
		return attachCloseOnResultNavigate(modal);
	});

	$effect(() => {
		if (!browser) return;

		const onKeydown = (event: KeyboardEvent) => {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
				event.preventDefault();
				if (ready && modal) {
					modal.open();
				}
			}
		};

		window.addEventListener('keydown', onKeydown);
		return () => window.removeEventListener('keydown', onKeydown);
	});
</script>

{#if ready}
	<pagefind-config base-url="/"></pagefind-config>
	<pagefind-modal bind:this={modal} reset-on-close>
		<pagefind-modal-header>
			<pagefind-input></pagefind-input>
		</pagefind-modal-header>
		<pagefind-modal-body>
			<pagefind-summary></pagefind-summary>
			<pagefind-results></pagefind-results>
			{#if recentPosts.length > 0}
				<div class="search-default-results pt-1 pb-2">
					<p
						class="pb-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
					>
						Recent thoughts
					</p>
					<ul class="space-y-1">
						{#each recentPosts as post (post.slug)}
							<li>
								<a
									href="/thoughts/{post.slug}/"
									data-search-default-link
									class="group -mx-2 flex min-h-11 items-center justify-between gap-3 rounded-md px-2 py-2.5 no-underline transition-colors duration-150 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:bg-[#0a1a10]"
								>
									<div class="min-w-0">
										<div
											class="truncate text-sm font-medium text-gray-900 group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400"
										>
											{post.title}
										</div>
										<div class="mt-0.5 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
											<time datetime={post.date} class="shrink-0">
												{formatDate(post.date, site.locale)}
											</time>
											{#if post.summary}
												<span aria-hidden="true">·</span>
												<span class="truncate">{post.summary}</span>
											{/if}
										</div>
									</div>
									<ArrowRight
										class="h-4 w-4 shrink-0 text-gray-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary-500 dark:text-gray-500 dark:group-hover:text-primary-400"
										aria-hidden="true"
									/>
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</pagefind-modal-body>
		<pagefind-modal-footer>
			<pagefind-keyboard-hints></pagefind-keyboard-hints>
		</pagefind-modal-footer>
	</pagefind-modal>
{/if}
