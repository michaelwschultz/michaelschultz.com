<script lang="ts">
	import {
		ArrowDown,
		ArrowUpRight,
		Check,
		Code2,
		Copy,
		Layers,
		LayoutGrid,
		Mail,
		Workflow
	} from '@lucide/svelte';
	import CaseStudyCard from '$lib/components/CaseStudyCard.svelte';
	import ConvergingWorkflowsShader from '$lib/components/shaders/ConvergingWorkflowsShader.svelte';
	import { author } from '$lib/config/author';
	import { site } from '$lib/config/site';
	import {
		audienceTracks,
		capabilities,
		contractingMeta,
		featuredCaseStudies,
		pastSystems,
		processSteps,
		type Capability
	} from '$lib/content/contracting';

	const mailtoHref = `mailto:${site.email}?subject=${encodeURIComponent(contractingMeta.contactSubject)}`;

	let copied = $state(false);
	let copyError = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(site.email);
			copied = true;
			copyError = false;
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				copied = false;
			}, 2500);
		} catch {
			copyError = true;
			copied = false;
		}
	}

	function capabilitySurfaceClasses(surface: Capability['surface']): string {
		switch (surface) {
			case 'tinted':
				return 'border-[#6D962A]/45 bg-gradient-to-br from-[#132C14] via-[#0A1E0D] to-[#061509]';
			case 'glass':
				return 'border-white/15 bg-white/[0.03] backdrop-blur-sm';
			case 'bordered':
				return 'border-primary-500/25 bg-gradient-to-tr from-[#06180B] to-[#0D2815]';
			case 'forest':
			default:
				return 'border-white/10 bg-[#06180B]/75';
		}
	}
</script>

<svelte:head>
	<title>{contractingMeta.title} | {site.title}</title>
	<meta name="description" content={contractingMeta.description} />
</svelte:head>

<div class="relative overflow-x-clip pb-8">
	<div
		class="pointer-events-none absolute -left-56 top-10 h-96 w-96 rounded-full bg-[#E2EFB0] opacity-[0.04] blur-3xl"
		aria-hidden="true"
	></div>

	<!-- Section 1: Asymmetric Split Hero -->
	<section class="contracting-enter pb-16 pt-6 md:pb-24 md:pt-10">
		<div class="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
			<div class="space-y-6 lg:col-span-7">
				<p class="text-xs font-semibold uppercase tracking-[0.16em] text-primary-400">
					Independent design &amp; engineering
				</p>
				<h1
					class="text-4xl font-extrabold leading-[1.08] tracking-tight text-gray-900 dark:text-gray-100 sm:text-5xl md:text-6xl"
				>
					Workflows that turn hours of busywork into minutes.
				</h1>
				<p class="max-w-[54ch] text-lg leading-relaxed text-gray-600 dark:text-gray-300">
					I help non-profits and businesses design and build custom software systems so teams can
					focus on real work.
				</p>
				<div class="flex flex-wrap items-center gap-3 pt-2">
					<a
						href={mailtoHref}
						class="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-primary-400 px-5 py-3 text-sm font-semibold text-[#000E04] transition-colors duration-200 hover:bg-primary-300 active:translate-y-px"
					>
						<Mail class="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
						<span>{contractingMeta.primaryCtaLabel}</span>
					</a>
					<a
						href="#featured-work"
						class="inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-white/20 bg-white/[0.03] px-5 py-3 text-sm font-medium text-gray-100 transition-colors duration-200 hover:border-primary-400/60 hover:text-primary-300 active:translate-y-px"
					>
						<span>See past impact</span>
						<ArrowDown class="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
					</a>
				</div>
			</div>

			<aside
				class="rounded-md border border-[#6D962A]/40 bg-gradient-to-b from-[#0E2411] to-[#06150A] p-6 lg:col-span-5"
			>
				<div class="flex items-center gap-4">
					<img
						src={contractingMeta.portrait}
						alt={author.name}
						width="72"
						height="72"
						class="h-18 w-18 shrink-0 rounded-md border border-white/15 object-cover object-center"
					/>
					<div>
						<p class="text-lg font-bold tracking-tight text-gray-100">{author.name}</p>
						<p class="text-sm text-[#DBE8A8]">Programmer &amp; Designer</p>
					</div>
				</div>
				<p class="mt-5 text-sm leading-relaxed text-gray-300">
					I work directly with founders, directors, and operations teams to untangle slow internal
					processes and turn them into clean, dependable web tools.
				</p>
				<dl class="mt-5 space-y-2.5 border-t border-white/10 pt-5 text-sm">
					<div class="flex items-center justify-between gap-4">
						<dt class="text-gray-400">Discipline</dt>
						<dd class="font-medium text-gray-100">UI/UX design + full-stack code</dd>
					</div>
					<div class="flex items-center justify-between gap-4">
						<dt class="text-gray-400">Organizations</dt>
						<dd class="font-medium text-gray-100">Non-profits &amp; businesses</dd>
					</div>
					<div class="flex items-center justify-between gap-4">
						<dt class="text-gray-400">Collaboration</dt>
						<dd class="font-medium text-gray-100">Direct, no agency layers</dd>
					</div>
				</dl>
			</aside>
		</div>
	</section>

	<!-- Section 2: Featured Case Study (Editorial Spread) -->
	<section id="featured-work" class="scroll-mt-8 border-t border-white/10 py-16 md:py-20">
		<div class="max-w-2xl space-y-3 pb-10">
			<h2 class="text-3xl font-extrabold tracking-tight text-gray-100 sm:text-4xl">
				Proven in high-stakes operations
			</h2>
			<p class="text-base leading-relaxed text-gray-400">
				Good internal software compounds every day. Here is one example of building systems that
				scaled with the people using them.
			</p>
		</div>

		<div class="space-y-8">
			{#each featuredCaseStudies as study (study.id)}
				<CaseStudyCard {study} />
			{/each}
		</div>

		<div class="mt-10 rounded-md border border-white/10 bg-white/[0.02] px-6 py-5">
			<div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
				<p class="text-sm font-medium text-gray-300">Also designed and built software for:</p>
				<ul class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2">
					{#each pastSystems as item (item.name)}
						<li class="text-sm text-gray-400">
							{#if item.href}
								<a
									href={item.href}
									target="_blank"
									rel="noopener noreferrer"
									class="inline-flex items-center gap-1 font-medium text-gray-200 transition-colors hover:text-primary-400"
								>
									<span>{item.name}</span>
									<ArrowUpRight class="h-3.5 w-3.5 text-primary-400/80" strokeWidth={1.75} aria-hidden="true" />
								</a>
							{:else}
								<span class="font-medium text-gray-200">{item.name}</span>
							{/if}
							<span class="text-gray-500"> ({item.focus})</span>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</section>

	<!-- Section 3: What I Build (Asymmetric 4-Cell Bento Grid) -->
	<section class="border-t border-white/10 py-16 md:py-20">
		<div class="max-w-2xl space-y-3 pb-10">
			<h2 class="text-3xl font-extrabold tracking-tight text-gray-100 sm:text-4xl">
				Systems built around how your people work
			</h2>
			<p class="text-base leading-relaxed text-gray-400">
				Software should fit the reality of your operations instead of forcing your team to maintain
				workarounds.
			</p>
		</div>

		<div class="grid grid-cols-1 gap-5 md:grid-cols-12">
			{#each capabilities as item (item.id)}
				<div
					class="flex flex-col justify-between rounded-md border p-6 sm:p-8 {item.span === 'wide'
						? 'md:col-span-7'
						: 'md:col-span-5'} {capabilitySurfaceClasses(item.surface)}"
				>
					<div
						class="mb-6 flex h-10 w-10 items-center justify-center rounded-md border border-primary-400/25 bg-primary-500/10 text-primary-400"
					>
						{#if item.icon === 'layers'}
							<Layers class="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
						{:else if item.icon === 'workflow'}
							<Workflow class="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
						{:else if item.icon === 'layout'}
							<LayoutGrid class="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
						{:else}
							<Code2 class="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
						{/if}
					</div>
					<div>
						<h3 class="text-xl font-bold tracking-tight text-gray-100">{item.title}</h3>
						<p class="mt-2.5 text-sm leading-relaxed text-gray-300">{item.description}</p>
					</div>
				</div>
			{/each}
		</div>
	</section>

	<!-- Section 4: Who This Is For (Open Typographic 2-Column Split, No Cards) -->
	<section class="border-t border-white/10 py-16 md:py-20">
		<div class="max-w-2xl space-y-3 pb-12">
			<h2 class="text-3xl font-extrabold tracking-tight text-gray-100 sm:text-4xl">
				Built for organizations with real work to get done
			</h2>
			<p class="text-base leading-relaxed text-gray-400">
				I partner with mission-driven teams and practical businesses where better tools make an
				immediate difference.
			</p>
		</div>

		<div class="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-0 md:divide-x md:divide-white/10">
			{#each audienceTracks as track, index (track.id)}
				<div class={index === 0 ? 'md:pr-10' : 'md:pl-10'}>
					<h3 class="text-2xl font-bold tracking-tight text-[#DBE8A8]">
						{track.title}
					</h3>
					<p class="mt-3 text-base leading-relaxed text-gray-300">
						{track.lead}
					</p>
					<ul class="mt-6 space-y-3.5">
						{#each track.points as point (point)}
							<li class="flex items-start gap-3 text-sm leading-relaxed text-gray-400">
								<Check
									class="mt-0.5 h-4 w-4 shrink-0 text-primary-400"
									strokeWidth={2}
									aria-hidden="true"
								/>
								<span>{point}</span>
							</li>
						{/each}
					</ul>
					<p class="mt-6 border-t border-white/10 pt-4 text-sm text-gray-400">
						{track.note}
					</p>
				</div>
			{/each}
		</div>
	</section>

	<!-- Section 5: Process Rail (Horizontal 4-Step Typographic Track) -->
	<section class="border-t border-white/10 py-16 md:py-20">
		<div class="max-w-2xl space-y-3 pb-12">
			<h2 class="text-3xl font-extrabold tracking-tight text-gray-100 sm:text-4xl">
				A calm, practical way to ship
			</h2>
			<p class="text-base leading-relaxed text-gray-400">
				No bloated discovery decks or months of silence. We stay close to the actual work from week
				one.
			</p>
		</div>

		<ol class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
			{#each processSteps as step (step.number)}
				<li class="border-t border-primary-500/35 pt-5">
					<span class="font-hero text-3xl font-bold tracking-tight text-[#DBE8A8]">
						{step.number}
					</span>
					<h3 class="mt-3 text-lg font-bold tracking-tight text-gray-100">
						{step.title}
					</h3>
					<p class="mt-2 text-sm leading-relaxed text-gray-400">
						{step.description}
					</p>
				</li>
			{/each}
		</ol>
	</section>

	<!-- Section 6: Closing CTA Banner -->
	<section class="pt-6">
		<div
			class="relative overflow-hidden rounded-md border border-[#6D962A]/50 bg-gradient-to-br from-[#122B14] via-[#081C0D] to-[#041007] p-8 sm:p-10 md:p-12"
		>
			<ConvergingWorkflowsShader
				class="pointer-events-none absolute inset-0 h-full w-full opacity-45 sm:opacity-65 md:opacity-95"
			/>
			<div
				class="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041007]/95 via-[#041007]/85 via-55% to-[#041007]/25 md:from-[#041007]/95 md:via-[#041007]/75 md:via-50% md:to-transparent"
				aria-hidden="true"
			></div>
			<div class="relative z-10 max-w-lg space-y-5">
				<p class="text-xs font-semibold uppercase tracking-[0.16em] text-primary-400">
					Available for select projects
				</p>
				<h2 class="text-3xl font-extrabold tracking-tight text-gray-100 sm:text-4xl">
					Have a workflow slowing your team down?
				</h2>
				<p class="text-base leading-relaxed text-gray-300">
					Tell me what your team is wrestling with today. Whether it is a half-day advisory session
					or a full custom platform, we can figure out the simplest path forward.
				</p>
				<div class="flex flex-wrap items-center gap-3 pt-2">
					<a
						href={mailtoHref}
						class="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-primary-400 px-5 py-3 text-sm font-semibold text-[#000E04] transition-colors duration-200 hover:bg-primary-300 active:translate-y-px"
					>
						<Mail class="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
						<span>{contractingMeta.primaryCtaLabel}</span>
					</a>
					<button
						type="button"
						onclick={copyEmail}
						class="inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-white/20 bg-white/[0.04] px-4 py-3 text-sm font-medium text-gray-200 transition-colors duration-200 hover:border-primary-400/60 hover:text-primary-300 active:translate-y-px"
					>
						{#if copied}
							<Check class="h-4 w-4 shrink-0 text-primary-400" strokeWidth={2} aria-hidden="true" />
							<span>Copied {site.email}</span>
						{:else}
							<Copy class="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
							<span>{site.email}</span>
						{/if}
					</button>
				</div>
				{#if copyError}
					<p class="text-xs text-gray-400" role="status">
						Could not copy automatically. Reach me directly at {site.email}.
					</p>
				{/if}
			</div>
		</div>
	</section>
</div>

<style>
	@keyframes contractingEnter {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.contracting-enter {
		animation: contractingEnter 500ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	@media (prefers-reduced-motion: reduce) {
		.contracting-enter {
			animation: none;
		}
	}
</style>
