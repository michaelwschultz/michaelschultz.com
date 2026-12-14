<script lang="ts">
	import { ArrowDown, ArrowRight } from '@lucide/svelte';
	import HeroIntro from '$lib/components/HeroIntro.svelte';
	import StatusLine from '$lib/components/StatusLine.svelte';

	let heroEl = $state<HTMLDivElement | null>(null);
	let portraitEl = $state<HTMLImageElement | null>(null);
</script>

<div
	class="flex flex-col gap-5 md:@container md:relative md:flex md:min-h-[480px] md:flex-col md:justify-between md:overflow-hidden md:rounded-md md:bg-[#6D962A] md:p-10"
	bind:this={heroEl}
>
	<div
		class="@container relative overflow-hidden rounded-md bg-[#6D962A] px-5 pt-5 pb-0 md:@container-normal md:contents"
	>
		<h1
			class="relative z-0 font-hero fade-in-down-headline text-[20.5cqw] leading-[0.94] font-black uppercase tracking-tighter text-[#F5FAE1] opacity-0 md:origin-top md:scale-y-[1.22] md:text-[10.1cqw] md:leading-[1] md:whitespace-nowrap"
		>
			Michael Schultz
		</h1>
		<img
			bind:this={portraitEl}
			src="/static/images/michael_fullbody_magazine.webp"
			alt="Michael Schultz"
			width="440"
			height="587"
			class="image-animate-up-on-load pointer-events-none relative z-10 mx-auto -mt-[19cqw] -mb-[10cqw] w-[92cqw] max-w-[460px] opacity-0 drop-shadow-2xl md:absolute md:-bottom-20 md:left-1/2 md:mx-0 md:my-0 md:w-[420px] md:max-w-none md:-translate-x-1/8"
		/>
	</div>

	<div
		class="hero-stage relative z-20 max-w-[min(100%,30rem)] px-1 text-gray-800 dark:text-[#F5FAE1]/90 md:max-w-[300px] md:px-0 md:pt-10 md:pr-20 md:text-[#031D09] dark:md:text-[#031D09]"
	>
		<HeroIntro class="fade-in-down opacity-0" {heroEl} imageEl={portraitEl} />
		<div class="fade-in-down mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 opacity-0 md:mt-6">
			<a
				href="#projects"
				class="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#031D09] px-4 py-2.5 text-sm font-medium text-[#F5FAE1] transition-colors duration-200 hover:bg-[#073312] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D962A] dark:bg-[#6D962A] dark:font-semibold dark:text-[#031D09] dark:hover:bg-[#7CA932] dark:md:bg-[#031D09] dark:md:font-medium dark:md:text-[#F5FAE1] dark:md:hover:bg-[#073312] md:focus-visible:outline-[#F5FAE1]"
			>
				Explore projects
				<ArrowDown class="h-4 w-4" aria-hidden="true" />
			</a>
			<a
				href="/contracting"
				class="inline-flex min-h-11 items-center gap-1 rounded-sm text-sm font-semibold text-[#031D09] underline decoration-[#031D09]/50 underline-offset-4 transition-colors duration-200 hover:decoration-[#031D09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#031D09] dark:text-[#F5FAE1] dark:decoration-[#F5FAE1]/50 dark:hover:decoration-[#F5FAE1] dark:focus-visible:outline-[#F5FAE1] dark:md:text-[#031D09] dark:md:decoration-[#031D09]/50 dark:md:hover:decoration-[#031D09] dark:md:focus-visible:outline-[#031D09]"
			>
				Contracting
				<ArrowRight class="h-4 w-4" aria-hidden="true" />
			</a>
		</div>
		<StatusLine
			class="text-gray-700 dark:text-[#F5FAE1]/80 md:text-[#031D09] dark:md:text-[#031D09]"
		/>
	</div>
</div>