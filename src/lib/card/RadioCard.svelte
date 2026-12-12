<script lang="ts">
	import type { CardState } from '../editor/state';
	import { textOnColor } from './contrast';
	import { nameFontSize, quoteFontSize } from './textfit';

	let { state }: { state: CardState } = $props();
	const ink = $derived(textOnColor(state.color));
	const cqw = (px: number) => `${(px / 10.8).toFixed(2)}cqw`;
</script>

<div class="card" style="--team:{state.color}; --ink:{ink}">
	{#if state.carPhoto}
		<img class="bg" src={state.carPhoto} alt="" style="object-position:{state.carPhotoPos.x}% {state.carPhotoPos.y}%" />
	{:else}
		<div class="bg bg-fallback"></div>
	{/if}
	<div class="panel">
		<div class="top">
			<span class="number">{state.number}</span>
			<span class="team">
				{#if state.logo}<img class="logo" src={state.logo} alt="" />{/if}
				<span>{state.team}</span>
			</span>
			<span class="badge">{state.raceClass}</span>
		</div>
		<div class="who">
			{#if state.driverPhoto}
				<img class="driver" src={state.driverPhoto} alt="" style="object-position:{state.driverPhotoPos.x}% {state.driverPhotoPos.y}%" />
			{/if}
			<h2 style="font-size:{cqw(nameFontSize(state.speakerName))}">{state.speakerName}</h2>
		</div>
		<p class="quote" style="font-size:{cqw(quoteFontSize(state.quote))}">
			{#if state.quote.trim()}<span class="mark">&ldquo;</span>{state.quote}<span class="mark">&rdquo;</span>{/if}
		</p>
		<div class="radio">RADIO</div>
	</div>
</div>

<style>
	.card {
		position: relative;
		aspect-ratio: 1;
		width: 100%;
		overflow: hidden;
		container-type: inline-size;
		font-family: 'Barlow', system-ui, sans-serif;
		background: #0a1620;
	}
	.bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: blur(1.2cqw) brightness(0.75); transform: scale(1.08); }
	.bg-fallback { background: linear-gradient(145deg, color-mix(in srgb, var(--team) 55%, #000), #0a1620 75%); filter: none; transform: none; }
	.panel {
		position: absolute; inset: 6%;
		background: var(--team); color: var(--ink);
		display: flex; flex-direction: column;
		padding: 4.5cqw 5cqw;
	}
	.top { display: flex; align-items: center; gap: 2.5cqw; border-bottom: 0.45cqw solid var(--ink); padding-bottom: 2.2cqw; }
	.number { font-weight: 800; font-size: 5.2cqw; line-height: 1; border: 0.45cqw solid var(--ink); padding: 0.8cqw 1.6cqw; }
	.team { display: flex; align-items: center; gap: 1.6cqw; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; font-size: 3.4cqw; line-height: 1.05; flex: 1; min-width: 0; }
	.logo { height: 5.5cqw; width: auto; max-width: 22cqw; object-fit: contain; }
	.badge { font-weight: 800; font-size: 3.2cqw; letter-spacing: 0.08em; background: var(--ink); color: var(--team); padding: 0.9cqw 1.8cqw; white-space: nowrap; }
	.who { display: flex; align-items: center; gap: 3cqw; margin-top: 4cqw; }
	.driver { width: 16cqw; height: 16cqw; object-fit: cover; flex: none; }
	.who h2 { margin: 0; font-weight: 800; text-transform: uppercase; line-height: 0.98; letter-spacing: 0.01em; text-wrap: balance; overflow-wrap: anywhere; }
	.quote { margin: 3.5cqw 0 0; font-weight: 700; text-transform: uppercase; line-height: 1.12; white-space: pre-line; text-wrap: balance; overflow-wrap: anywhere; overflow: hidden; min-height: 0; flex: 1; }
	.mark { font-size: 1.5em; line-height: 0; vertical-align: -0.18em; opacity: 0.85; }
	.radio { font-weight: 800; font-size: 4.6cqw; letter-spacing: 0.32em; margin-top: 3cqw; }
</style>
