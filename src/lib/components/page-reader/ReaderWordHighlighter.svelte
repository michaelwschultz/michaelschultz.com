<script lang="ts">
	import { browser } from '$app/environment';
	import { onMount } from 'svelte';
	import { supportsCssHighlight } from '$lib/page-reader/capability';
	import {
		clearWordHighlight,
		buildHighlightMap,
		matchedSentenceCount,
		rangeForSentence,
		scrollWordIntoView,
		setWordHighlight,
		articleScrollContainers,
		type HighlightMap
	} from '$lib/page-reader/word-highlight';
	import {
		pageReader,
		getProgress,
		getSentences,
		isCurrentThought,
		unlockScroll
	} from '$lib/page-reader/page-reader.svelte';

	interface Props {
		readerRoot: HTMLElement;
		slug: string;
	}

	let { readerRoot, slug }: Props = $props();

	const BUILD_RETRY_MS = 300;
	const SCROLL_UNLOCK_KEYS = new Set([
		' ',
		'ArrowDown',
		'ArrowUp',
		'End',
		'Home',
		'PageDown',
		'PageUp'
	]);

	const isCurrent = $derived(isCurrentThought(slug));
	const isPlaying = $derived(isCurrent && pageReader.state.status === 'playing');
	const isIdle = $derived(pageReader.state.status === 'idle');

	let mapRef: HighlightMap | null = null;
	let builtForRef: ReadonlyArray<string> | null = null;
	let lastSentence = -1;
	let pendingSentence = -1;
	let pendingFrames = 0;
	let lastBuild = 0;
	let forceScroll = false;
	let prevScrollLocked = true;

	function resetMap(): void {
		mapRef = null;
		builtForRef = null;
		lastSentence = -1;
		pendingSentence = -1;
		pendingFrames = 0;
		lastBuild = 0;
	}

	function ensureMap(): HighlightMap | null {
		const sentences = getSentences();
		let map = mapRef;
		if (map && sentences !== builtForRef) {
			resetMap();
			map = null;
			clearWordHighlight();
		}

		if (!map) {
			const now = Date.now();
			if (now - lastBuild < BUILD_RETRY_MS) return null;
			lastBuild = now;
			if (sentences.length === 0) return null;
			const built = buildHighlightMap(readerRoot, sentences);
			if (matchedSentenceCount(built) === 0) return null;
			mapRef = built;
			builtForRef = sentences;
			map = built;
		}
		return map;
	}

	function snapToCurrentSentence(): boolean {
		const map = ensureMap();
		const progress = getProgress();
		if (!map || !progress) return false;
		const run = map.sentenceTokens[progress.index];
		if (!run) return false;
		const range = rangeForSentence(map, run);
		if (!range) return false;
		lastSentence = progress.index;
		setWordHighlight(range);
		scrollWordIntoView(range, readerRoot);
		return true;
	}

	$effect(() => {
		if (!browser) return;
		if (!isCurrent || isIdle) {
			clearWordHighlight();
			lastSentence = -1;
			pendingSentence = -1;
			pendingFrames = 0;
			prevScrollLocked = pageReader.scrollLocked;
		}
	});

	$effect(() => {
		if (!browser || !isCurrent || isIdle || !supportsCssHighlight()) return;
		const locked = pageReader.scrollLocked;
		if (locked && !prevScrollLocked) {
			forceScroll = !snapToCurrentSentence();
		}
		prevScrollLocked = locked;
	});

	$effect(() => {
		if (!browser || !isPlaying || !supportsCssHighlight()) return;

		let frame = 0;

		const tick = () => {
			frame = requestAnimationFrame(tick);

			if (!isCurrentThought(slug) || pageReader.state.status !== 'playing') return;

			const map = ensureMap();
			const progress = getProgress();
			if (!progress || !map) return;
			const run = map.sentenceTokens[progress.index];
			if (!run) return;

			let sentenceChanged = false;
			if (progress.index !== lastSentence) {
				if (progress.index === pendingSentence) {
					pendingFrames += 1;
				} else {
					pendingSentence = progress.index;
					pendingFrames = 1;
				}
				if (pendingFrames < 2) return;
				sentenceChanged = true;
			} else {
				pendingSentence = progress.index;
				pendingFrames = 0;
			}

			const shouldFollow = pageReader.scrollLocked && (sentenceChanged || forceScroll);
			if (!sentenceChanged && !forceScroll) return;

			const range = rangeForSentence(map, run);
			if (!range) {
				mapRef = null;
				return;
			}
			lastSentence = progress.index;

			if (sentenceChanged) setWordHighlight(range);
			if (shouldFollow) {
				scrollWordIntoView(range, readerRoot);
				forceScroll = false;
			}
		};

		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});

	onMount(() => {
		if (!browser || !supportsCssHighlight()) return;

		let observer: MutationObserver | null = null;
		let dirtyTimer: ReturnType<typeof setTimeout> | null = null;
		let userPointerScroll = false;

		const Observer = globalThis.MutationObserver;
		if (Observer) {
			observer = new Observer(() => {
				if (dirtyTimer !== null) return;
				dirtyTimer = globalThis.setTimeout(() => {
					dirtyTimer = null;
					resetMap();
				}, 150);
			});
			observer.observe(readerRoot, { childList: true, subtree: true });
		}

		const scrollers = articleScrollContainers(readerRoot);
		const isInsideControls = (event: Event) =>
			event.target instanceof Element && event.target.closest('[data-reader-controls]') !== null;
		const onUserIntent = (event: Event) => {
			if (isInsideControls(event)) return;
			unlockScroll();
		};
		const onPointerDown = (event: PointerEvent) => {
			if (isInsideControls(event)) return;
			userPointerScroll = true;
		};
		const onPointerEnd = () => {
			userPointerScroll = false;
		};
		const onScroll = () => {
			if (userPointerScroll) unlockScroll();
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (isInsideControls(event)) return;
			if (SCROLL_UNLOCK_KEYS.has(event.key)) unlockScroll();
		};

		for (const el of scrollers) {
			el.addEventListener('scroll', onScroll, { passive: true });
			el.addEventListener('wheel', onUserIntent, { passive: true });
			el.addEventListener('touchmove', onUserIntent, { passive: true });
			el.addEventListener('keydown', onKeyDown);
			el.addEventListener('pointerdown', onPointerDown);
			el.addEventListener('pointerup', onPointerEnd);
			el.addEventListener('pointercancel', onPointerEnd);
		}

		return () => {
			observer?.disconnect();
			if (dirtyTimer !== null) globalThis.clearTimeout(dirtyTimer);
			clearWordHighlight();
			for (const el of scrollers) {
				el.removeEventListener('scroll', onScroll);
				el.removeEventListener('wheel', onUserIntent);
				el.removeEventListener('touchmove', onUserIntent);
				el.removeEventListener('keydown', onKeyDown);
				el.removeEventListener('pointerdown', onPointerDown);
				el.removeEventListener('pointerup', onPointerEnd);
				el.removeEventListener('pointercancel', onPointerEnd);
			}
		};
	});
</script>
