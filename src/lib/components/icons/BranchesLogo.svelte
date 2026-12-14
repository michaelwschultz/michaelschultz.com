<script lang="ts">
	let {
		class: className = 'h-9 w-9',
		variant = 'badge'
	}: {
		class?: string;
		variant?: 'badge' | 'mark';
	} = $props();

	// Five spokes & double-ring nodes at exact 72° intervals around optical center (64, 65.8).
	const spokes = [
		{ id: 'economy', color: '#e6a842', x1: 64, y1: 47.2, x2: 64, y2: 39.2, nx: 64, ny: 26.8 },
		{ id: 'society', color: '#e37ba9', x1: 81.69, y1: 60.05, x2: 89.3, y2: 57.58, nx: 101.09, ny: 53.75 },
		{ id: 'climate', color: '#72cf82', x1: 74.93, y1: 80.85, x2: 79.64, y2: 87.32, nx: 86.92, ny: 97.35 },
		{ id: 'world', color: '#609fec', x1: 53.07, y1: 80.85, x2: 48.36, y2: 87.32, nx: 41.08, ny: 97.35 },
		{ id: 'rules', color: '#a08eee', x1: 46.31, y1: 60.05, x2: 38.7, y2: 57.58, nx: 26.91, ny: 53.75 }
	] as const;
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	viewBox={variant === 'badge' ? '0 0 128 128' : '12 12 104 104'}
	fill="none"
	class={className}
	aria-hidden="true"
>
	{#if variant === 'badge'}
		<rect width="128" height="128" rx="28" fill="#0c0d0f" />
		<rect
			x="0.75"
			y="0.75"
			width="126.5"
			height="126.5"
			rx="27.4"
			stroke="#ffffff"
			stroke-opacity="0.14"
			stroke-width="1.5"
		/>
	{/if}

	<g>
		{#each spokes as spoke (spoke.id)}
			<line
				x1={spoke.x1}
				y1={spoke.y1}
				x2={spoke.x2}
				y2={spoke.y2}
				stroke={spoke.color}
				stroke-width="3.4"
				stroke-linecap="butt"
			/>
		{/each}

		{#each spokes as spoke (spoke.id)}
			<g>
				<circle cx={spoke.nx} cy={spoke.ny} r="8.6" stroke={spoke.color} stroke-width="2.1" />
				<circle cx={spoke.nx} cy={spoke.ny} r="5.3" fill={spoke.color} />
			</g>
		{/each}

		{#if variant === 'badge'}
			<circle cx="64" cy="65.8" r="15.2" fill="#f3f4f0" stroke="#0c0d0f" stroke-width="3" />
		{:else}
			<circle cx="64" cy="65.8" r="15.2" fill="currentColor" />
		{/if}
	</g>
</svg>
