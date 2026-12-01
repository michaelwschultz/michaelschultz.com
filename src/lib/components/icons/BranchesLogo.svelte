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
			<linearGradient id="{uid}-bg" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color="#1F2430" />
				<stop offset="100%" stop-color="#0F1218" />
			</linearGradient>
			<radialGradient id="{uid}-amb" cx="50%" cy="46%" r="54%">
				<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.075" />
				<stop offset="55%" stop-color="#FFFFFF" stop-opacity="0.015" />
				<stop offset="100%" stop-color="#000000" stop-opacity="0" />
			</radialGradient>
			<linearGradient id="{uid}-rim" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22" />
				<stop offset="35%" stop-color="#FFFFFF" stop-opacity="0.06" />
				<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.02" />
			</linearGradient>
			<radialGradient id="{uid}-core" cx="38%" cy="30%" r="72%">
				<stop offset="0%" stop-color="#FFFFFF" />
				<stop offset="65%" stop-color="#E2E8F0" />
				<stop offset="100%" stop-color="#A0ACBC" />
			</radialGradient>
			<linearGradient id="{uid}-g0" x1="64" y1="52" x2="75.91" y2="19.57" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#F0B44C" stop-opacity="0.82" />
				<stop offset="55%" stop-color="#F0B44C" />
				<stop offset="100%" stop-color="#FFE099" />
			</linearGradient>
			<radialGradient id="{uid}-o0" cx="34%" cy="28%" r="72%">
				<stop offset="0%" stop-color="#FFE099" />
				<stop offset="56%" stop-color="#F0B44C" />
				<stop offset="100%" stop-color="#B87419" />
			</radialGradient>
			<linearGradient id="{uid}-g1" x1="75.41" y1="60.29" x2="109.94" y2="61.59" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#EE7CA6" stop-opacity="0.82" />
				<stop offset="55%" stop-color="#EE7CA6" />
				<stop offset="100%" stop-color="#FFC2D9" />
			</linearGradient>
			<radialGradient id="{uid}-o1" cx="34%" cy="28%" r="72%">
				<stop offset="0%" stop-color="#FFC2D9" />
				<stop offset="56%" stop-color="#EE7CA6" />
				<stop offset="100%" stop-color="#A83A69" />
			</radialGradient>
			<linearGradient id="{uid}-g2" x1="71.05" y1="73.71" x2="77.82" y2="88.93" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#6BD083" stop-opacity="0.82" />
				<stop offset="55%" stop-color="#6BD083" />
				<stop offset="100%" stop-color="#B8F2C4" />
			</linearGradient>
			<radialGradient id="{uid}-o2" cx="34%" cy="28%" r="72%">
				<stop offset="0%" stop-color="#B8F2C4" />
				<stop offset="56%" stop-color="#6BD083" />
				<stop offset="100%" stop-color="#2D8846" />
			</radialGradient>
			<linearGradient id="{uid}-g3" x1="56.95" y1="73.71" x2="28.25" y2="92.95" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#5CA8F5" stop-opacity="0.82" />
				<stop offset="55%" stop-color="#5CA8F5" />
				<stop offset="100%" stop-color="#B5DAFF" />
			</linearGradient>
			<radialGradient id="{uid}-o3" cx="34%" cy="28%" r="72%">
				<stop offset="0%" stop-color="#B5DAFF" />
				<stop offset="56%" stop-color="#5CA8F5" />
				<stop offset="100%" stop-color="#2665B5" />
			</radialGradient>
			<linearGradient id="{uid}-g4" x1="52.59" y1="60.29" x2="38.17" y2="51.96" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stop-color="#B08BF2" stop-opacity="0.82" />
				<stop offset="55%" stop-color="#B08BF2" />
				<stop offset="100%" stop-color="#DDD0FF" />
			</linearGradient>
			<radialGradient id="{uid}-o4" cx="34%" cy="28%" r="72%">
				<stop offset="0%" stop-color="#DDD0FF" />
				<stop offset="56%" stop-color="#B08BF2" />
				<stop offset="100%" stop-color="#6E46BA" />
			</radialGradient>
		</defs>
		<rect width="128" height="128" rx="28" fill="url(#{uid}-bg)" />
		<rect width="128" height="128" rx="28" fill="url(#{uid}-amb)" />
		<rect
			x="0.75"
			y="0.75"
			width="126.5"
			height="126.5"
			rx="27.4"
			stroke="url(#{uid}-rim)"
			stroke-width="1.5"
		/>
		<g>
			<circle cx="64" cy="64" r="46" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1.25" />
			<circle cx="64" cy="64" r="28.5" stroke="#FFFFFF" stroke-opacity="0.11" stroke-width="1.25" />
			<path
				d="M64 52 C62.17 37.78 71.58 28.32 75.91 19.57"
				stroke="url(#{uid}-g0)"
				stroke-width="4.8"
				stroke-linecap="round"
			/>
			<path
				d="M75.41 60.29 C88.37 54.16 100.28 60.19 109.94 61.59"
				stroke="url(#{uid}-g1)"
				stroke-width="4.8"
				stroke-linecap="round"
			/>
			<path
				d="M71.05 73.71 C75.65 78.92 75.94 84.68 77.82 88.93"
				stroke="url(#{uid}-g2)"
				stroke-width="4.8"
				stroke-linecap="round"
			/>
			<path
				d="M56.95 73.71 C50.07 86.29 36.89 88.41 28.25 92.95"
				stroke="url(#{uid}-g3)"
				stroke-width="4.8"
				stroke-linecap="round"
			/>
			<path
				d="M52.59 60.29 C45.8 58.78 42.18 54.29 38.17 51.96"
				stroke="url(#{uid}-g4)"
				stroke-width="4.8"
				stroke-linecap="round"
			/>
			<circle cx="66.72" cy="35.65" r="4.6" fill="url(#{uid}-o0)" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="0.9" />
			<circle cx="75.91" cy="19.57" r="7" fill="url(#{uid}-o0)" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="1" />
			<circle cx="91.8" cy="57.83" r="4.6" fill="url(#{uid}-o1)" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="0.9" />
			<circle cx="109.94" cy="61.59" r="7" fill="url(#{uid}-o1)" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="1" />
			<circle cx="77.82" cy="88.93" r="6.2" fill="url(#{uid}-o2)" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="1" />
			<circle cx="45.13" cy="85.34" r="4.6" fill="url(#{uid}-o3)" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="0.9" />
			<circle cx="28.25" cy="92.95" r="7" fill="url(#{uid}-o3)" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="1" />
			<circle cx="38.17" cy="51.96" r="6.2" fill="url(#{uid}-o4)" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="1" />
			<circle cx="64" cy="64" r="13.3" fill="#131720" />
			<circle cx="64" cy="64" r="11.5" fill="#1D222E" stroke="#FFFFFF" stroke-opacity="0.24" stroke-width="1.4" />
			<circle cx="64" cy="64" r="5.3" fill="url(#{uid}-core)" />
		</g>
	{:else}
		<g>
			<circle cx="64" cy="64" r="54" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
			<circle cx="64" cy="64" r="38" stroke="currentColor" stroke-opacity="0.28" stroke-width="1" />
			<circle cx="64" cy="64" r="22" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
			<path
				d="M64 52 C62.17 37.78 71.58 28.32 75.91 19.57"
				stroke="#F0B44C"
				stroke-width="3.6"
				stroke-linecap="round"
			/>
			<path
				d="M75.41 60.29 C88.37 54.16 100.28 60.19 109.94 61.59"
				stroke="#EE7CA6"
				stroke-width="3.6"
				stroke-linecap="round"
			/>
			<path
				d="M71.05 73.71 C75.65 78.92 75.94 84.68 77.82 88.93"
				stroke="#6BD083"
				stroke-width="3.6"
				stroke-linecap="round"
			/>
			<path
				d="M56.95 73.71 C50.07 86.29 36.89 88.41 28.25 92.95"
				stroke="#5CA8F5"
				stroke-width="3.6"
				stroke-linecap="round"
			/>
			<path
				d="M52.59 60.29 C45.8 58.78 42.18 54.29 38.17 51.96"
				stroke="#B08BF2"
				stroke-width="3.6"
				stroke-linecap="round"
			/>
			<circle cx="66.72" cy="35.65" r="4.2" fill="#F0B44C" />
			<circle cx="75.91" cy="19.57" r="6.5" fill="#F0B44C" />
			<circle cx="91.8" cy="57.83" r="4.2" fill="#EE7CA6" />
			<circle cx="109.94" cy="61.59" r="6.5" fill="#EE7CA6" />
			<circle cx="77.82" cy="88.93" r="5.8" fill="#6BD083" />
			<circle cx="45.13" cy="85.34" r="4.2" fill="#5CA8F5" />
			<circle cx="28.25" cy="92.95" r="6.5" fill="#5CA8F5" />
			<circle cx="38.17" cy="51.96" r="5.8" fill="#B08BF2" />
			<circle cx="64" cy="64" r="11.5" stroke="currentColor" stroke-opacity="0.55" stroke-width="2" />
			<circle cx="64" cy="64" r="5" fill="currentColor" />
		</g>
	{/if}
</svg>
