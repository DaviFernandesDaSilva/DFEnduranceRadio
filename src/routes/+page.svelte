<script lang="ts">
	import { onMount } from 'svelte';
	import RadioCard from '$lib/card/RadioCard.svelte';
	import PhotoUpload from '$lib/editor/PhotoUpload.svelte';
	import { ALL_CARS, searchCars } from '$lib/data/catalog';
	import { loadPresetPhoto } from '$lib/data/photos';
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
	let presetPhotoUrl = $state<string | undefined>(undefined);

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
		const slug = card.presetPhoto;
		presetPhotoUrl = undefined;
		if (!slug) return;
		let live = true;
		loadPresetPhoto(slug).then((url) => { if (live) presetPhotoUrl = url; });
		return () => { live = false; };
	});

	const displayCard = $derived({ ...card, carPhoto: card.carPhoto ?? presetPhotoUrl });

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

<div class="team-stripe" style="background:linear-gradient(90deg, {card.color} 0 55%, var(--accent) 55% 80%, #e22718 80% 100%)"></div>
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

<main style="--team:{card.color}">
	<section class="preview"><span class="ghost-number" aria-hidden="true">{card.number}</span>
		<div class="card-wrap" bind:this={cardNode}><RadioCard state={displayCard} /></div>
		<div class="actions">
			<button type="button" class="primary" onclick={onCopy}>{t.copyImage}</button>
			<button type="button" class="primary" onclick={onDownload}>{t.downloadPng}</button>
		</div>
		{#if status}<p class="status" role="status">{t[status]}</p>{/if}
	</section>

	<section class="editor">
		<h2>{t.step1}</h2>
		<input type="search" class="search" placeholder={t.search} bind:value={query} aria-label={t.search} />
		<div class="tabs" role="group" aria-label="WEC / IMSA">
			<button type="button" class:selected={champFilter === ''} onclick={() => (champFilter = '')}>{t.allChampionships}</button>
			<button type="button" class:selected={champFilter === 'wec'} onclick={() => (champFilter = 'wec')}>WEC</button>
			<button type="button" class:selected={champFilter === 'imsa'} onclick={() => (champFilter = 'imsa')}>IMSA</button>
		</div>
		<div class="chips" role="group" aria-label={t.raceClass}>
			<button type="button" class:selected={classFilter === ''} onclick={() => (classFilter = '')}>{t.allClasses}</button>
			{#each classesHere as c}
				<button type="button" class:selected={classFilter === c} onclick={() => (classFilter = c)}>{c}</button>
			{/each}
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
					style="border-left-color:{car.color}" onclick={() => pickCar(car.id)}>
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
	/* v2 agressiva: marcas (Ferrari/Lamborghini/BMW M via getdesign) + broadcast
	   de competicao. Carbono, cortes diagonais, italico de velocidade, numero
	   fantasma do carro, cor da equipe como energia, vermelho escasso. */
	.team-stripe { height: 6px; transform: skewX(-24deg) scaleX(1.02); }
	header { display: flex; justify-content: space-between; align-items: start; gap: 1rem; max-width: 1240px; margin: 0 auto; padding: 1.6rem 1rem 0.5rem; }
	header h1 { margin: 0; font-size: clamp(1.9rem, 5.5vw, 3.4rem); font-weight: 900; font-style: italic; text-transform: uppercase; letter-spacing: -0.02em; line-height: 0.95; transform: skewX(-6deg); }
	header h1::after { content: ''; display: block; width: 72px; height: 6px; margin-top: 0.5rem; background: #e10600; transform: skewX(-24deg); }
	header p { margin: 0.6rem 0 0; color: var(--muted); text-transform: uppercase; letter-spacing: 0.22em; font-size: 0.7rem; font-weight: 800; }
	.header-actions { display: flex; gap: 0.5rem; }
	.header-actions select, .header-actions button { min-height: 44px; padding: 0 0.9rem; border-radius: 0; cursor: pointer; background: var(--surface); color: var(--text); border: 1px solid var(--border); font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.8rem; clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%); }
	main { max-width: 1240px; margin: 0 auto; padding: 1rem; display: grid; grid-template-columns: minmax(0, 1fr); gap: 2rem; }
	@media (min-width: 900px) {
		main { grid-template-columns: minmax(0, 540px) minmax(0, 1fr); }
		.preview { position: sticky; top: 1rem; align-self: start; }
	}
	.preview { display: flex; flex-direction: column; gap: 0.75rem; position: sticky; top: 0.5rem; z-index: 5; background: var(--bg); padding-bottom: 0.5rem; }
	.ghost-number { position: absolute; top: -0.35em; right: 0; z-index: -1; font-size: clamp(7rem, 22vw, 13rem); font-weight: 900; font-style: italic; line-height: 1; color: transparent; -webkit-text-stroke: 2px var(--team, #e10600); opacity: 0.28; pointer-events: none; }
	.card-wrap { width: min(100%, 42vh); margin: 0 auto; box-shadow: 14px 14px 0 -2px var(--team, #e10600); }
	@media (min-width: 900px) { .card-wrap { width: 100%; } }
	.actions { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; }
	.primary { min-height: 56px; border: 0; border-radius: 0; cursor: pointer; background: #e10600; color: #fff; font-weight: 900; font-style: italic; font-size: 0.95rem; text-transform: uppercase; letter-spacing: 0.1em; clip-path: polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%); transition: filter 0.15s, transform 0.15s; }
	.primary:last-child { background: var(--text); color: var(--bg); }
	.primary:hover { filter: brightness(1.15); transform: translateX(2px); }
	.primary:active { transform: translateX(0) scale(0.99); }
	.status { margin: 0; color: var(--muted); font-weight: 700; font-size: 0.85rem; font-family: ui-monospace, monospace; }
	.editor { display: flex; flex-direction: column; gap: 0.9rem; min-width: 0; }
	.editor h2 { margin: 1.4rem 0 0; font-size: 1.15rem; font-weight: 900; font-style: italic; text-transform: uppercase; letter-spacing: 0.04em; transform: skewX(-6deg); }
	.editor h2::after { content: ''; display: block; height: 3px; margin-top: 0.45rem; background: linear-gradient(90deg, #e10600 0 56px, var(--border) 56px); transform: skewX(-24deg); }
	.editor h2:first-child { margin-top: 0; }
	input, select, textarea { min-height: 50px; padding: 0.65rem 0.85rem; border-radius: 0; width: 100%; background: var(--surface); color: var(--text); border: 1px solid var(--border); border-left: 4px solid var(--border); font: inherit; }
	input:focus, select:focus, textarea:focus { border-color: var(--accent); border-left-color: #e10600; outline: none; }
	input[type='color'] { padding: 0.2rem; height: 50px; }
	.search { font-size: 1rem; font-weight: 600; }
	.tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.4rem; }
	.tabs button { min-height: 48px; border: 1px solid var(--border); background: var(--surface); color: var(--muted); cursor: pointer; font-weight: 900; font-style: italic; text-transform: uppercase; letter-spacing: 0.14em; font-size: 0.85rem; clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%); }
	.tabs button.selected { background: #e10600; border-color: #e10600; color: #fff; }
	.chips { display: flex; gap: 0.4rem; overflow-x: auto; padding-bottom: 0.25rem; scrollbar-width: none; }
	.chips button { flex: none; min-height: 38px; padding: 0 1rem; border: 1px solid var(--border); background: transparent; color: var(--muted); cursor: pointer; font-weight: 800; font-size: 0.78rem; letter-spacing: 0.08em; clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%); }
	.chips button.selected { background: var(--text); border-color: var(--text); color: var(--bg); }
	.cars { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); grid-auto-rows: minmax(96px, auto); align-content: start; gap: 0.5rem; height: 340px; flex: none; overflow-y: auto; padding: 0.25rem; }
	.car { height: 100%; display: flex; flex-direction: column; align-items: start; gap: 0.1rem; text-align: left; padding: 0.65rem 0.85rem; border-radius: 0; cursor: pointer; background: var(--surface); color: var(--text); border: 1px solid var(--border); border-left: 6px solid var(--border); clip-path: polygon(0 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%); transition: transform 0.12s, border-color 0.12s; }
	.car:hover { transform: translateX(3px); }
	.car.selected { border-color: #e10600; box-shadow: inset 0 0 0 1px #e10600; }
	.car .chip { display: none; }
	.car strong { font-size: 1.5rem; font-weight: 900; font-style: italic; line-height: 1; letter-spacing: -0.01em; }
	.car-team { font-weight: 800; line-height: 1.15; text-transform: uppercase; font-size: 0.85rem; }
	.car small { color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; font-size: 0.66rem; font-family: ui-monospace, monospace; }
	.segmented { display: grid; grid-template-columns: 1fr 1fr; gap: 0.4rem; }
	.segmented button { min-height: 50px; border: 1px solid var(--border); background: var(--surface); color: var(--muted); cursor: pointer; font-weight: 900; font-style: italic; text-transform: uppercase; letter-spacing: 0.12em; font-size: 0.85rem; clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%); }
	.segmented button.selected { background: #e10600; border-color: #e10600; color: #fff; }
	.field { display: flex; flex-direction: column; gap: 0.35rem; font-weight: 800; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.16em; color: var(--muted); }
	.field input, .field select, .field textarea { color: var(--text); text-transform: none; letter-spacing: normal; font-size: 1rem; font-weight: 600; }
	.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
	footer { max-width: 1240px; margin: 0 auto; padding: 0.5rem 1rem 2rem; color: var(--muted); font-size: 0.8rem; font-family: ui-monospace, monospace; }
	:focus-visible { outline: 2px solid #e10600; outline-offset: 2px; }
</style>
