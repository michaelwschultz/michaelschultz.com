<script lang="ts">
	import { ExternalLink } from '@lucide/svelte';
	import Hero from '$lib/components/Hero.svelte';
	import BranchesLogo from '$lib/components/icons/BranchesLogo.svelte';
	import HemologLogo from '$lib/components/icons/HemologLogo.svelte';
	import PostListItem from '$lib/components/PostListItem.svelte';
	import ProjectCard from '$lib/components/ProjectCard.svelte';
	import { site } from '$lib/config/site';
	import { getPublishedPosts } from '$lib/content/posts';

	const posts = getPublishedPosts();
	const branchesPost = posts.find((post) => post.slug === 'building-branches');
	const MAX_DISPLAY = 2;
	const latest = posts.slice(0, MAX_DISPLAY);
</script>

<svelte:head>
	<title>{site.homeTitle}</title>
	<meta name="description" content={site.description} />
</svelte:head>

<div class="relative overflow-x-clip">
	<div
		class="absolute -left-60 top-20 h-95 w-95 animate-blob rounded-full bg-[#E2EFB0] opacity-5 blur-3xl"
	></div>
	<div
		class="absolute -right-20 top-60 h-95 w-95 animate-blob rounded-full bg-[#B9FF46] opacity-5 blur-3xl"
	></div>

	<Hero />

	<section id="projects" class="scroll-mt-8 pt-20">
		<div class="pb-8 pt-6">
			<h2
				class="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:leading-14"
			>
				Projects
			</h2>
		</div>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<ProjectCard
				title="Branches"
				href="https://branches.build"
				buttonText="Try Now"
				secondaryHref={branchesPost ? `/${branchesPost.path}` : undefined}
				secondaryText={branchesPost ? 'Read the post' : undefined}
				accentColor="#22C55E"
			>
				{#snippet logo()}
					<BranchesLogo class="h-9 w-9" />
				{/snippet}
				{#snippet watermark()}
					<BranchesLogo variant="mark" class="h-44 w-44" />
				{/snippet}
				<p>
					An interactive political skill tree where you spend 100 points across real policy
					trade-offs, uncover your political archetype, and see which U.S. Congress members
					actually vote like you—backed by real roll-call receipts.
				</p>
			</ProjectCard>
			<ProjectCard
				title="Hemolog 2.0"
				href="https://hemolog.com"
				buttonText="Try Now"
				accentColor="#FF1E68"
			>
				{#snippet logo()}
					<HemologLogo class="h-9 w-9" />
				{/snippet}
				{#snippet watermark()}
					<HemologLogo variant="mark" class="h-44 w-44" />
				{/snippet}
				<p>
					A free health tracking tool for people with Hemophilia, rebuilt from the ground up to be
					simple and more insightful than ever.
				</p>
			</ProjectCard>
		</div>

		<div class="mt-12">
			<div class="mb-4 flex items-baseline justify-between gap-4">
				<h3 class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
					Games
				</h3>
				<a
					href="/games"
					class="inline-flex min-h-11 items-center text-sm font-medium text-primary-500 transition-colors duration-200 hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
				>
					All games →
				</a>
			</div>
			<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
				<article
					class="flex h-full flex-col justify-between rounded-md border border-gray-200/80 bg-gray-50/40 p-5 transition-colors duration-200 hover:border-gray-300 dark:border-gray-800/90 dark:bg-white/[0.025] dark:hover:border-gray-700"
				>
					<div>
						<h4 class="text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100">
							<a
								href="https://ratracestudio.itch.io/light-the-night"
								class="rounded-sm transition-colors duration-200 hover:text-primary-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
							>
								Light The Night ✨
							</a>
						</h4>
						<p class="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
							A modern one-button infinite runner across a lively pond—collect light to hold back
							the encroaching night.
						</p>
					</div>
					<div class="mt-4">
						<a
							href="https://ratracestudio.itch.io/light-the-night"
							class="-my-2 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-medium text-primary-500 transition-colors duration-200 hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
						>
							Play game
							<ExternalLink class="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
						</a>
					</div>
				</article>
				<article
					class="flex h-full flex-col justify-between rounded-md border border-gray-200/80 bg-gray-50/40 p-5 transition-colors duration-200 hover:border-gray-300 dark:border-gray-800/90 dark:bg-white/[0.025] dark:hover:border-gray-700"
				>
					<div>
						<h4 class="text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100">
							<a
								href="https://ratracestudio.itch.io/prism-quest"
								class="rounded-sm transition-colors duration-200 hover:text-primary-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
							>
								Prism Quest 🔮
							</a>
						</h4>
						<p class="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
							A kaizo-inspired platformer built for the 2024 1-Bit Game Jam, placing 20th out of
							108 entries.
						</p>
					</div>
					<div class="mt-4">
						<a
							href="https://ratracestudio.itch.io/prism-quest"
							class="-my-2 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-medium text-primary-500 transition-colors duration-200 hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
						>
							Play game
							<ExternalLink class="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
						</a>
					</div>
				</article>
				<article
					class="flex h-full flex-col justify-between rounded-md border border-gray-200/80 bg-gray-50/40 p-5 transition-colors duration-200 hover:border-gray-300 dark:border-gray-800/90 dark:bg-white/[0.025] dark:hover:border-gray-700"
				>
					<div>
						<h4 class="text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100">
							<a
								href="https://ratracestudio.itch.io/pack-rat"
								class="rounded-sm transition-colors duration-200 hover:text-primary-500 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
							>
								Pack Rat 🐭
							</a>
						</h4>
						<p class="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
							Point-and-click adventure built in 8 days for the Cozy Autumn Game Jam 2023—the first
							game published by
							<a
								href="https://ratrace.studio"
								class="text-primary-500 underline hover:text-primary-600 dark:hover:text-primary-400"
							>
								RatRace.studio
							</a>.
						</p>
					</div>
					<div class="mt-4">
						<a
							href="https://ratracestudio.itch.io/pack-rat"
							class="-my-2 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-medium text-primary-500 transition-colors duration-200 hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
						>
							Play game
							<ExternalLink class="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
						</a>
					</div>
				</article>
			</div>
		</div>

		<div class="mt-10">
			<h3 class="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
				In the works
			</h3>
			<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
				<article
					class="flex h-full flex-col justify-between rounded-md border border-dashed border-gray-200/80 p-4 dark:border-gray-800/70"
				>
					<div>
						<div class="flex flex-wrap items-center justify-between gap-2">
							<h4 class="text-base font-semibold tracking-tight text-gray-900 dark:text-gray-200">
								Novela
							</h4>
							<span
								class="inline-flex items-center rounded-full border border-gray-300 bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-gray-600 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-400"
							>
								In progress
							</span>
						</div>
						<p class="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
							Local-first book writing app that keeps manuscripts on your device—built for
							organizing chapters, drafting sections, and optional AI editorial feedback.
						</p>
					</div>
				</article>
				<article
					class="flex h-full flex-col justify-between rounded-md border border-dashed border-gray-200/80 p-4 dark:border-gray-800/70"
				>
					<div>
						<div class="flex flex-wrap items-center justify-between gap-2">
							<h4 class="text-base font-semibold tracking-tight text-gray-900 dark:text-gray-200">
								Eink Frame
							</h4>
							<span
								class="inline-flex items-center rounded-full border border-gray-300 bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-gray-600 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-400"
							>
								In progress
							</span>
						</div>
						<p class="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
							DIY status board built with a Raspberry Pi Zero W and a Waveshare e-ink display in a
							3D-printed frame—rotating news, weather, and NASA photos from a web backend, with
							<a
								href="https://github.com/michaelwschultz/eink-frame"
								class="text-primary-500 underline hover:text-primary-600 dark:hover:text-primary-400"
							>
								setup instructions on GitHub
							</a>.
						</p>
					</div>
				</article>
				<article
					class="flex h-full flex-col justify-between rounded-md border border-dashed border-gray-200/80 p-4 dark:border-gray-800/70"
				>
					<div>
						<div class="flex flex-wrap items-center justify-between gap-2">
							<h4 class="text-base font-semibold tracking-tight text-gray-900 dark:text-gray-200">
								Toko Roko
							</h4>
							<span
								class="inline-flex items-center rounded-full border border-gray-300 bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-gray-600 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-400"
							>
								Coming soon
							</span>
						</div>
						<p class="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
							Hand-drawn parkour platformer for PC and consoles—the first full-length game from
							<a
								href="https://ratrace.studio"
								class="text-primary-500 underline hover:text-primary-600 dark:hover:text-primary-400"
							>
								RatRace.studio
							</a>, with
							<a
								href="https://luketns.com"
								class="text-primary-500 underline hover:text-primary-600 dark:hover:text-primary-400"
							>
								Luke Schultz
							</a>.
						</p>
					</div>
				</article>
			</div>
		</div>
	</section>

	<section class="divide-y divide-gray-200 pt-20 dark:divide-gray-700">
		<div class="space-y-2 pb-8 pt-6 md:space-y-5">
			<h2
				class="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:leading-14"
			>
				Latest thoughts
			</h2>
		</div>
		<ul class="divide-y divide-gray-200 dark:divide-gray-700">
			{#if posts.length === 0}
				<li class="py-12">No posts found.</li>
			{:else}
				{#each latest as post (post.slug)}
					<PostListItem {post} headingLevel="h3" />
				{/each}
			{/if}
		</ul>
	</section>
	{#if posts.length > MAX_DISPLAY}
		<div class="flex justify-end text-base font-medium leading-6">
			<a
				href="/thoughts"
				class="inline-flex min-h-11 items-center text-primary-500 transition-colors duration-200 hover:text-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:hover:text-primary-400"
			>
				All posts →
			</a>
		</div>
	{/if}
</div>
