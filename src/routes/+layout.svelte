<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}

<style>
	/* Each story brings its own styles (scoped); only the page margin is shared. */
	:global(html),
	:global(body) {
		margin: 0;
	}
</style>
