<script lang="ts">
	let {
		label, uploadLabel, removeLabel, dragHint, badFileLabel,
		photo = $bindable(), pos = $bindable(), maxSize = 1600, keepPng = false, draggable = true
	}: {
		label: string; uploadLabel: string; removeLabel: string; dragHint: string; badFileLabel: string;
		photo?: string; pos: { x: number; y: number }; maxSize?: number; keepPng?: boolean; draggable?: boolean;
	} = $props();

	let error = $state('');
	let dragStart: { clientX: number; clientY: number; pos: { x: number; y: number } } | null = null;

	async function onFile(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		error = '';
		if (!file.type.startsWith('image/') || file.size > 12 * 1024 * 1024) { error = badFileLabel; return; }
		try {
			const bitmap = await createImageBitmap(file);
			const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
			const canvas = document.createElement('canvas');
			canvas.width = Math.round(bitmap.width * scale);
			canvas.height = Math.round(bitmap.height * scale);
			canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
			photo = canvas.toDataURL(keepPng ? 'image/png' : 'image/jpeg', 0.88);
			pos = { x: 50, y: 50 };
		} catch { error = badFileLabel; }
	}

	function onDragStart(event: PointerEvent) {
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		dragStart = { clientX: event.clientX, clientY: event.clientY, pos: { ...pos } };
	}
	function onDrag(event: PointerEvent) {
		if (!dragStart) return;
		const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
		pos = {
			x: Math.min(100, Math.max(0, dragStart.pos.x - ((event.clientX - dragStart.clientX) / rect.width) * 100)),
			y: Math.min(100, Math.max(0, dragStart.pos.y - ((event.clientY - dragStart.clientY) / rect.height) * 100))
		};
	}
</script>

<div class="field">
	<span class="label">{label}</span>
	<div class="row">
		<label class="btn">
			{uploadLabel}
			<input type="file" accept="image/*" onchange={onFile} class="hidden" />
		</label>
		{#if photo}
			<button type="button" class="btn ghost" onclick={() => (photo = undefined)}>{removeLabel}</button>
		{/if}
	</div>
	{#if error}<p class="error" role="alert">{error}</p>{/if}
	{#if photo && draggable}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="thumb" role="presentation"
			onpointerdown={onDragStart}
			onpointermove={onDrag}
			onpointerup={() => (dragStart = null)}
			onpointercancel={() => (dragStart = null)}>
			<img src={photo} alt="" draggable="false" style="object-position:{pos.x}% {pos.y}%" />
		</div>
		<p class="hint">{dragHint}</p>
	{/if}
</div>

<style>
	.field { display: flex; flex-direction: column; gap: 0.4rem; }
	.label { font-weight: 600; font-size: 0.9rem; }
	.row { display: flex; gap: 0.5rem; }
	.btn { display: inline-flex; align-items: center; min-height: 44px; padding: 0 1rem; border-radius: 6px; cursor: pointer; background: var(--surface-2); color: var(--text); border: 1px solid var(--border); font-weight: 600; }
	.btn.ghost { background: transparent; }
	.hidden { display: none; }
	.error { color: #c0392b; font-size: 0.85rem; margin: 0; }
	.thumb { width: 100%; aspect-ratio: 16/9; overflow: hidden; border-radius: 6px; border: 1px solid var(--border); touch-action: none; cursor: grab; }
	.thumb img { width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
	.hint { color: var(--muted); font-size: 0.8rem; margin: 0; }
</style>
