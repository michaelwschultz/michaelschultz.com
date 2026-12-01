<script lang="ts">
	let {
		class: className = 'h-9 w-9',
		variant = 'badge'
	}: {
		class?: string;
		variant?: 'badge' | 'mark';
	} = $props();

	const uid = $props.id();
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	viewBox="0 0 128 128"
	fill="none"
	class={className}
	aria-hidden="true"
>
	{#if variant === 'badge'}
		<defs>
			<linearGradient id="{uid}-bg" x1="64" y1="0" x2="64" y2="128" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#FF297E" />
				<stop offset="55%" stop-color="#FF1A5A" />
				<stop offset="100%" stop-color="#F50B38" />
			</linearGradient>
			<radialGradient id="{uid}-sheen" cx="35%" cy="18%" r="70%">
				<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.24" />
				<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
			</radialGradient>
			<linearGradient id="{uid}-rim" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.32" />
				<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.06" />
			</linearGradient>
		</defs>
		<rect width="128" height="128" rx="28" fill="url(#{uid}-bg)" />
		<rect width="128" height="128" rx="28" fill="url(#{uid}-sheen)" />
		<rect
			x="0.75"
			y="0.75"
			width="126.5"
			height="126.5"
			rx="27.4"
			stroke="url(#{uid}-rim)"
			stroke-width="1.5"
		/>
		<path
			d="M64 20 C64 20 31.5 60.5 31.5 81.5 C31.5 99.45 46.05 114 64 114 C81.95 114 96.5 99.45 96.5 81.5 C96.5 60.5 64 20 64 20 Z"
			fill="#FFFFFF"
		/>
	{:else}
		<defs>
			<linearGradient id="{uid}-drop" x1="64" y1="14" x2="64" y2="116" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#FF4794" />
				<stop offset="100%" stop-color="#FF124F" />
			</linearGradient>
		</defs>
		<path
			d="M64 14 C64 14 27 59.5 27 83.5 C27 103.93 43.57 120.5 64 120.5 C84.43 120.5 101 103.93 101 83.5 C101 59.5 64 14 64 14 Z"
			fill="url(#{uid}-drop)"
			fill-opacity="0.28"
			stroke="url(#{uid}-drop)"
			stroke-width="2.2"
		/>
		<path
			d="M64 29 C64 29 38 62.5 38 81.5 C38 95.86 49.64 107.5 64 107.5 C78.36 107.5 90 95.86 90 81.5 C90 62.5 64 29 64 29 Z"
			stroke="url(#{uid}-drop)"
			stroke-opacity="0.55"
			stroke-width="1.25"
		/>
	{/if}
</svg>
