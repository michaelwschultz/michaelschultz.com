<script lang="ts">
	import { ArrowDown, ArrowRight } from '@lucide/svelte';
	import HeroIntro from '$lib/components/HeroIntro.svelte';
	import StatusLine from '$lib/components/StatusLine.svelte';

	let heroEl = $state<HTMLDivElement | null>(null);
	let portraitEl = $state<HTMLImageElement | null>(null);
</script>

<div
	class="relative min-h-[480px] overflow-hidden rounded-md bg-[#6D962A] p-6 md:min-h-[520px] md:p-10"
	bind:this={heroEl}
>
	<h1
		class="relative z-0 font-hero fade-in-down-headline text-5xl font-bold uppercase tracking-tighter text-[#F5FAE1] opacity-0 md:text-[114px] lg:leading-[114px] xl:text-[168px] xl:leading-[168px]"
	>
		Michael Schultz
	</h1>
	<img
		bind:this={portraitEl}
		src="/static/images/michael_fullbody.png"
		alt="Michael Schultz"
		width="305"
		height="606"
		class="image-animate-up-on-load pointer-events-none absolute -bottom-32 left-1/2 z-10 w-[180px] -translate-x-1/8 opacity-0 drop-shadow-2xl sm:w-[240px] md:w-[305px]"
	/>
	<div class="hero-stage relative z-20 max-w-[min(100%,30rem)] pr-20 pt-10 md:max-w-[300px] md:pt-16">
		<HeroIntro class="fade-in-down opacity-0" {heroEl} imageEl={portraitEl} />
		<div class="fade-in-down mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 opacity-0">
			<a
				href="#projects"
				class="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#031D09] px-4 py-2.5 text-sm font-medium text-[#F5FAE1] transition-colors duration-200 hover:bg-[#073312] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5FAE1]"
			>
				Explore projects
				<ArrowDown class="h-4 w-4" aria-hidden="true" />
			</a>
			<a
				href="/contracting"
				class="inline-flex min-h-11 items-center gap-1 rounded-sm text-sm font-semibold text-[#031D09] underline decoration-[#031D09]/50 underline-offset-4 transition-colors duration-200 hover:decoration-[#031D09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#031D09]"
			>
				Contracting
				<ArrowRight class="h-4 w-4" aria-hidden="true" />
			</a>
		</div>
		<StatusLine />
	</div>
</div>
