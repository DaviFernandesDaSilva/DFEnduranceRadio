import { toBlob, toPng } from 'html-to-image';

function pixelRatio(node: HTMLElement): number {
	return 1080 / node.clientWidth;
}

export async function downloadCardPng(node: HTMLElement, filename: string): Promise<void> {
	const dataUrl = await toPng(node, { pixelRatio: pixelRatio(node), cacheBust: true });
	const a = document.createElement('a');
	a.download = filename;
	a.href = dataUrl;
	a.click();
}

export async function copyCardImage(node: HTMLElement): Promise<void> {
	// Promise dentro do ClipboardItem preserva a ativacao do usuario no Safari/iOS.
	const blobPromise = toBlob(node, { pixelRatio: pixelRatio(node), cacheBust: true }).then((blob) => {
		if (!blob) throw new Error('no blob');
		return blob;
	});
	await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
}
