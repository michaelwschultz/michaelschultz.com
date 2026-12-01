<script lang="ts">
	import { site } from '$lib/config/site';
	import { workEntries } from '$lib/content/work';
</script>

<svelte:head>
	<title>Work | {site.title}</title>
	<meta name="description" content={site.description} />
</svelte:head>

<div class="divide-y divide-gray-200 dark:divide-gray-700">
	<div class="space-y-2 pb-8 pt-6 md:space-y-5">
		<h1
			class="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14"
		>
			Work
		</h1>
		<p class="text-lg leading-7 text-gray-500 dark:text-gray-400">
			What I used to do, and what comes next
		</p>
	</div>

	<div class="prose prose-lg max-w-none py-10 dark:prose-invert">
		<p>
			I stepped away from the tech industry a while back. I'm still figuring out what my next
			chapter will look like, and I plan on documenting part of that journey here.
		</p>
		<p>
			My view of the industry has shifted over time. Tech has done real harm alongside real
			utility — surveillance, inequality, and extractive business models among them — and I don't
			think we should look away from that. I believe workers should unionize (including in tech),
			and that executive pay should be brought more in line with what workers earn. Not only
			because it's fairer and reduces concentrated power, but because it tends to make better
			businesses.
		</p>
		<p>
			Right now I'm also taking on select independent design and engineering engagements—helping
			non-profits and businesses build custom tools and workflows.
			<a href="/contracting">See contracting details →</a>
		</p>
		<p>
			The roles below are a record of where I spent those years.
		</p>
	</div>

	<div class="py-10">
		<h2 class="mb-6 text-xs font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
			Past roles
		</h2>
		<ul class="space-y-2 border-l border-gray-200 pl-4 dark:border-gray-700">
			{#each workEntries as job}
				<li class="text-sm text-gray-400 dark:text-gray-500">
					{#if job.href}
						<a href={job.href} class="hover:text-gray-600 dark:hover:text-gray-400">
							{job.title}
						</a>
					{:else}
						{job.title}
					{/if}
					{#if job.description}
						<span class="text-xs text-gray-400 dark:text-gray-500">
							— {job.description}
						</span>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</div>
