<script lang="ts">
	import { ArrowUpRight, Check, Image as ImageIcon } from '@lucide/svelte';
	import type { CaseStudy } from '$lib/content/contracting';

	let { study }: { study: CaseStudy } = $props();
</script>

<article
	class="overflow-hidden rounded-md border border-white/10 bg-[#06180B]/80 shadow-xl shadow-black/30"
>
	<div class="border-b border-white/10 px-6 py-5 sm:px-8">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
				<h3 class="text-2xl font-bold tracking-tight text-gray-100">
					{#if study.href}
						<a
							href={study.href}
							target="_blank"
							rel="noopener noreferrer"
							class="inline-flex items-center gap-1.5 transition-colors hover:text-primary-400"
						>
							<span>{study.organization}</span>
							<ArrowUpRight class="h-4 w-4 text-primary-400" strokeWidth={1.75} aria-hidden="true" />
						</a>
					{:else}
						{study.organization}
					{/if}
				</h3>
				<span class="text-sm text-gray-400">{study.role}</span>
			</div>
		</div>
	</div>

	<div class="grid grid-cols-1 divide-y divide-white/10 border-b border-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
		{#each study.metrics as metric (metric.label)}
			<div class="bg-[#081F0F]/60 px-6 py-5 sm:px-8">
				<p class="font-hero text-3xl font-bold uppercase tracking-tight text-[#DBE8A8] sm:text-4xl">
					{metric.value}
				</p>
				<p class="mt-1.5 text-sm text-gray-400">{metric.label}</p>
			</div>
		{/each}
	</div>

	<div class="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:gap-10">
		<div class="space-y-5 lg:col-span-7">
			<h4 class="text-xl font-bold leading-snug tracking-tight text-gray-100 sm:text-2xl">
				{study.headline}
			</h4>
			<p class="text-base leading-relaxed text-gray-300">
				{study.summary}
			</p>
			<div class="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2">
				<div>
					<h5 class="text-sm font-semibold text-primary-400">The bottleneck</h5>
					<p class="mt-1.5 text-sm leading-relaxed text-gray-400">
						{study.challenge}
					</p>
				</div>
				<div>
					<h5 class="text-sm font-semibold text-primary-400">What we built</h5>
					<p class="mt-1.5 text-sm leading-relaxed text-gray-400">
						{study.solution}
					</p>
				</div>
			</div>
		</div>

		<div class="flex flex-col justify-between gap-6 border-t border-white/10 pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
			<div>
				<h5 class="text-sm font-semibold text-gray-200">What went into it</h5>
				<ul class="mt-4 space-y-3">
					{#each study.highlights as item (item)}
						<li class="flex items-start gap-2.5 text-sm leading-relaxed text-gray-300">
							<Check
								class="mt-0.5 h-4 w-4 shrink-0 text-primary-400"
								strokeWidth={2}
								aria-hidden="true"
							/>
							<span>{item}</span>
						</li>
					{/each}
				</ul>
			</div>

			{#if study.screenshots.length === 0}
				<div
					class="flex items-start gap-3 rounded-md border border-dashed border-white/15 bg-black/20 p-4 text-sm text-gray-400"
				>
					<ImageIcon
						class="mt-0.5 h-4 w-4 shrink-0 text-primary-400/80"
						strokeWidth={1.75}
						aria-hidden="true"
					/>
					<p class="leading-relaxed">
						Interface screenshots are being curated for this page. Happy to walk through live
						examples and past systems on a quick intro call.
					</p>
				</div>
			{/if}
		</div>
	</div>

	{#if study.screenshots.length > 0}
		<div class="border-t border-white/10 bg-black/20 p-6 sm:p-8">
			<div
				class="grid grid-cols-1 gap-6 {study.screenshots.length > 1 ? 'md:grid-cols-2' : ''}"
			>
				{#each study.screenshots as shot (shot.src)}
					<figure class="space-y-2.5">
						<div class="overflow-hidden rounded-md border border-white/10 bg-[#000E04]">
							<img
								src={shot.src}
								alt={shot.alt}
								loading="lazy"
								class="h-auto w-full object-cover"
							/>
						</div>
						{#if shot.caption}
							<figcaption class="text-xs leading-relaxed text-gray-400">
								{shot.caption}
							</figcaption>
						{/if}
					</figure>
				{/each}
			</div>
		</div>
	{/if}
</article>
