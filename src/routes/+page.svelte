<script lang="ts">
	import { onMount } from 'svelte';
	import RadioCard from '$lib/card/RadioCard.svelte';
	import PhotoUpload from '$lib/editor/PhotoUpload.svelte';
	import { ALL_CARS, searchCars } from '$lib/data/catalog';
	import {
		NAME_MAX, QUOTE_MAX, defaultState, stateFromPreset, stateFromQuery, stateToQuery,
		type CardState
	} from '$lib/editor/state';
	import { ALL_CLASSES, type Championship, type RaceClass } from '$lib/types';
	import { dict, type Locale } from '$lib/i18n';
	import { applyTheme, initialTheme, type Theme } from '$lib/theme';
	import { copyCardImage, downloadCardPng } from '$lib/export';

	let card = $state<CardState>(defaultState());
	let locale = $state<Locale>('pt-BR');
	let theme = $state<Theme>('dark');
	let query = $state('');
	let champFilter = $state<'' | Championship>('');
	let classFilter = $state<'' | RaceClass>('');
	let custom = $state(false);
	let status = $state<'' | 'copied' | 'downloaded' | 'copyFailed' | 'downloadFailed'>('');
	let cardNode = $state<HTMLElement | null>(null);
	let ready = $state(false);

	const t = $derived(dict[locale]);
	const results = $derived(searchCars(ALL_CARS, query, champFilter || undefined, classFilter || undefined));
	const classesHere = $derived([
		...new Set(ALL_CARS.filter((c) => !champFilter || c.championship === champFilter).map((c) => c.raceClass))
	]);

	onMount(() => {
		card = stateFromQuery(location.search.slice(1));
		custom = !card.presetId;
		const saved = localStorage.getItem('df-locale');
		locale = saved === 'en' || saved === 'pt-BR' ? saved
			: navigator.language.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en';
		theme = initialTheme();
		applyTheme(theme);
		ready = true;
	});

	let urlTimer: ReturnType<typeof setTimeout> | undefined;
	$effect(() => {
		if (!ready) return;
		const query = stateToQuery(card);
		clearTimeout(urlTimer);
		urlTimer = setTimeout(() => {
			try { history.replaceState(null, '', `?${query}`); } catch { /* Safari rate limit */ }
		}, 300);
		document.documentElement.lang = locale;
		localStorage.setItem('df-locale', locale);
	});

	$effect(() => {
		if (classFilter && !classesHere.includes(classFilter)) classFilter = '';
	});

	$effect(() => {
		void card.quote; void card.speakerName; void card.presetId;
		status = '';
	});

	function pickCar(id: string) {
		const car = ALL_CARS.find((c) => c.id === id);
		if (!car) return;
		custom = false;
		card = stateFromPreset(car, card);
	}
	function startCustom() {
		custom = true;
		card = { ...card, presetId: undefined, championship: undefined };
	}
	function setSpeaker(speaker: 'driver' | 'team') {
		card.speaker = speaker;
		if (speaker === 'team' && (!card.speakerName || card.speakerName === 'GIOVINAZZI'))
			card.speakerName = 'PIT WALL';
		if (speaker === 'driver' && card.speakerName === 'PIT WALL') card.speakerName = '';
	}
	async function onCopy() {
		if (!cardNode) return;
		try { await copyCardImage(cardNode); status = 'copied'; }
		catch { status = 'copyFailed'; }
	}
	async function onDownload() {
		if (!cardNode) return;
		try {
			await downloadCardPng(cardNode, `df-endurance-radio-${card.number || 'card'}.png`);
			status = 'downloaded';
		} catch { status = 'downloadFailed'; }
	}
</script>

<svelte:head>
	<title>{t.title}</title>
	<meta name="description" content={t.description} />
	<meta property="og:title" content={t.title} />
	<meta property="og:description" content={t.description} />
	<meta property="og:type" content="website" />
	<meta property="og:image" content="/og.svg" />
</svelte:head>

<header>
	<div>
		<h1>DF Endurance Radio</h1>
		<p>{t.tagline}</p>
	</div>
	<div class="header-actions">
		<select bind:value={locale} aria-label={t.language}>
			<option value="pt-BR">PT-BR</option>
			<option value="en">EN</option>
		</select>
		<button type="button" aria-label={t.theme}
			onclick={() => { theme = theme === 'dark' ? 'light' : 'dark'; applyTheme(theme); }}>
			{theme === 'dark' ? '☀' : '☾'}
		</button>
	</div>
</header>

<main>
	<section class="preview">
		<div class="card-wrap" bind:this={cardNode}><RadioCard state={card} /></div>
		<div class="actions">
			<button type="button" class="primary" onclick={onCopy}>{t.copyImage}</button>
			<button type="button" class="primary" onclick={onDownload}>{t.downloadPng}</button>
		</div>
		{#if status}<p class="status" role="status">{t[status]}</p>{/if}
	</section>

	<section class="editor">
		<h2>{t.step1}</h2>
		<div class="filters">
			<input type="search" placeholder={t.search} bind:value={query} aria-label={t.search} />
			<select bind:value={champFilter} aria-label="WEC / IMSA">
				<option value="">{t.allChampionships}</option>
				<option value="wec">WEC</option>
				<option value="imsa">IMSA</option>
			</select>
			<select bind:value={classFilter} aria-label={t.raceClass}>
				<option value="">{t.allClasses}</option>
				{#each classesHere as c}<option value={c}>{c}</option>{/each}
			</select>
		</div>
		<div class="cars">
			<button type="button" class="car" class:selected={custom} onclick={startCustom}>
				<span class="chip chip-custom"></span>
				<strong>+</strong>
				<span class="car-team">{t.customTeam}</span>
				<small>{t.customHint}</small>
			</button>
			{#each results as car (car.id)}
				<button type="button" class="car" class:selected={!custom && card.presetId === car.id}
					onclick={() => pickCar(car.id)}>
					<span class="chip" style="background:{car.color}"></span>
					<strong>#{car.number}</strong>
					<span class="car-team">{car.team}</span>
					<small>{car.championship.toUpperCase()} · {car.raceClass} · {car.carModel}</small>
				</button>
			{:else}
				<p>{t.noResults}</p>
			{/each}
		</div>

		<h2>{t.step2}</h2>
		<div class="segmented">
			<button type="button" class:selected={card.speaker === 'driver'} onclick={() => setSpeaker('driver')}>{t.driver}</button>
			<button type="button" class:selected={card.speaker === 'team'} onclick={() => setSpeaker('team')}>{t.teamSpeaker}</button>
		</div>
		<label class="field"><span>{t.nameOnCard}</span>
			<input bind:value={card.speakerName} maxlength={NAME_MAX} /></label>
		<label class="field"><span>{t.quote} ({card.quote.length}/{QUOTE_MAX})</span>
			<textarea bind:value={card.quote} maxlength={QUOTE_MAX} rows="3"></textarea></label>

		<h2>{t.step3}</h2>
		<div class="grid2">
			<label class="field"><span>{t.number}</span><input bind:value={card.number} maxlength="4" /></label>
			<label class="field"><span>{t.raceClass}</span>
				<select bind:value={card.raceClass}>
					{#each ALL_CLASSES as c}<option value={c}>{c}</option>{/each}
				</select></label>
			<label class="field"><span>{t.teamName}</span><input bind:value={card.team} maxlength="48" /></label>
			<label class="field"><span>{t.teamColor}</span><input type="color" bind:value={card.color} /></label>
		</div>
		<PhotoUpload label={t.carPhoto} uploadLabel={t.upload} removeLabel={t.remove}
			dragHint={t.dragHint} badFileLabel={t.badFile}
			bind:photo={card.carPhoto} bind:pos={card.carPhotoPos} />
		<PhotoUpload label={t.driverPhoto} uploadLabel={t.upload} removeLabel={t.remove}
			dragHint={t.dragHint} badFileLabel={t.badFile}
			bind:photo={card.driverPhoto} bind:pos={card.driverPhotoPos} maxSize={800} />
		{#if custom}
			<PhotoUpload label={t.teamLogo} uploadLabel={t.upload} removeLabel={t.remove}
				dragHint={t.dragHint} badFileLabel={t.badFile}
				bind:photo={card.logo} pos={{ x: 50, y: 50 }} maxSize={512} keepPng draggable={false} />
		{/if}
	</section>
</main>

<footer>{t.footer}</footer>

<style>
	header { display: flex; justify-content: space-between; align-items: start; gap: 1rem; max-width: 1200px; margin: 0 auto; padding: 1.25rem 1rem 0.5rem; }
	header h1 { margin: 0; font-size: 1.6rem; font-weight: 800; text-transform: uppercase; }
	header p { margin: 0.15rem 0 0; color: var(--muted); }
	.header-actions { display: flex; gap: 0.5rem; }
	.header-actions select, .header-actions button { min-height: 44px; padding: 0 0.8rem; border-radius: 6px; cursor: pointer; background: var(--surface); color: var(--text); border: 1px solid var(--border); font-weight: 700; }
	main { max-width: 1200px; margin: 0 auto; padding: 1rem; display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.5rem; }
	@media (min-width: 900px) {
		main { grid-template-columns: minmax(0, 520px) minmax(0, 1fr); }
		.preview { position: sticky; top: 1rem; align-self: start; }
	}
	.preview { display: flex; flex-direction: column; gap: 0.75rem; position: sticky; top: 0.5rem; z-index: 5; background: var(--bg); padding-bottom: 0.5rem; }
	.card-wrap { width: min(100%, 42vh); margin: 0 auto; border: 1px solid var(--border); box-shadow: 0 12px 32px rgb(0 0 0 / 0.25); }
	.chip-custom { background: repeating-linear-gradient(45deg, var(--accent) 0 8px, transparent 8px 16px); }
	@media (min-width: 900px) { .card-wrap { width: 100%; } }
	.actions { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
	.primary { min-height: 52px; border: 0; border-radius: 6px; cursor: pointer; background: var(--accent); color: var(--on-accent); font-weight: 800; font-size: 1rem; }
	.status { margin: 0; color: var(--muted); font-weight: 600; }
	.editor { display: flex; flex-direction: column; gap: 0.9rem; min-width: 0; }
	.editor h2 { margin: 0.6rem 0 0; font-size: 1.05rem; text-transform: uppercase; letter-spacing: 0.05em; }
	.filters { display: grid; grid-template-columns: 1fr; gap: 0.5rem; }
	@media (min-width: 640px) { .filters { grid-template-columns: minmax(180px, 1fr) auto auto; } .filters select { width: auto; } }
	input, select, textarea { min-height: 44px; padding: 0.55rem 0.75rem; border-radius: 6px; width: 100%; background: var(--surface); color: var(--text); border: 1px solid var(--border); font: inherit; }
	input[type='color'] { padding: 0.2rem; height: 44px; }
	.cars { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); grid-auto-rows: minmax(92px, auto); align-content: start; gap: 0.5rem; height: 340px; flex: none; overflow-y: auto; padding: 0.25rem; }
	.car { height: 100%; display: flex; flex-direction: column; align-items: start; gap: 0.15rem; text-align: left; padding: 0.65rem 0.75rem; border-radius: 6px; cursor: pointer; min-height: 44px; background: var(--surface); color: var(--text); border: 1px solid var(--border); }
	.car.selected { border-color: var(--accent); outline: 2px solid var(--accent); }
	.car .chip { width: 100%; height: 6px; border-radius: 3px; border: 1px solid var(--border); }
	.car-team { font-weight: 700; line-height: 1.15; }
	.car small { color: var(--muted); }
	.segmented { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
	.segmented button { min-height: 44px; border-radius: 6px; cursor: pointer; font-weight: 700; background: var(--surface); color: var(--text); border: 1px solid var(--border); }
	.segmented button.selected { background: var(--accent); color: var(--on-accent); border-color: var(--accent); }
	.field { display: flex; flex-direction: column; gap: 0.35rem; font-weight: 600; font-size: 0.9rem; }
	.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
	footer { max-width: 1200px; margin: 0 auto; padding: 0.5rem 1rem 2rem; color: var(--muted); font-size: 0.85rem; }
	:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
</style>
