<script lang="ts">
	import { onMount } from 'svelte';

	let { class: className = '' }: { class?: string } = $props();

	type ShaderModules = {
		Shader: typeof import('shaders/svelte').Shader;
		CustomShader: typeof import('shaders/svelte').CustomShader;
		Glow: typeof import('shaders/svelte').Glow;
		RadialGradient: typeof import('shaders/svelte').RadialGradient;
		WorkflowStreams: typeof import('./custom/WorkflowStreams').WorkflowStreams;
	};

	let mods = $state<ShaderModules | null>(null);
	let ready = $state(false);
	let prefersReducedMotion = $state(false);

	onMount(() => {
		let cancelled = false;
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		prefersReducedMotion = media.matches;

		const onChange = (event: MediaQueryListEvent) => {
			prefersReducedMotion = event.matches;
		};
		media.addEventListener('change', onChange);

		void Promise.all([import('shaders/svelte'), import('./custom/WorkflowStreams')]).then(
			([svelteShaders, custom]) => {
				if (cancelled) return;
				mods = {
					Shader: svelteShaders.Shader,
					CustomShader: svelteShaders.CustomShader,
					Glow: svelteShaders.Glow,
					RadialGradient: svelteShaders.RadialGradient,
					WorkflowStreams: custom.WorkflowStreams
				};
			}
		);

		return () => {
			cancelled = true;
			media.removeEventListener('change', onChange);
		};
	});
</script>

<div class={className} aria-hidden="true">
	{#if mods}
		{@const { Shader, CustomShader, Glow, RadialGradient, WorkflowStreams } = mods}
		<div
			class="h-full w-full transition-opacity duration-450 ease-out motion-reduce:transition-none {ready
				? 'opacity-100'
				: 'opacity-0'}"
		>
			<Shader
				toneMapping="aces"
				class="block h-full w-full"
				onready={() => {
					ready = true;
				}}
			>
				<RadialGradient
					aspect={0.55}
					center={{ x: 0.78, y: 0.5 }}
					colorA="#163519"
					colorB="#051208"
					colorSpace="oklab"
					radius={0.88}
				/>
				<CustomShader
					src={WorkflowStreams}
					copySafeZone={0.58}
					resolveAt={0.76}
					pulseIntensity={1.0}
					speed={prefersReducedMotion ? 0 : 0.55}
				/>
				<Glow intensity={0.5} size={22} threshold={0.48} />
			</Shader>
		</div>
	{/if}
</div>
