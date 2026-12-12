// Tamanhos em px numa base de 1080 (exportacao). O componente converte para cqw.
export function quoteFontSize(text: string): number {
	const lines = text.split('\n').length;
	const longestWord = Math.max(...text.split(/\s+/).map((w) => w.length), 1);
	const len = Math.max(text.trim().length + (lines - 1) * 30, longestWord * 3, 1);
	if (len <= 30) return 92;
	if (len <= 60) return 76;
	if (len <= 100) return 62;
	if (len <= 140) return 50;
	if (len <= 220) return 42;
	return 34;
}

export function nameFontSize(text: string): number {
	const len = Math.max(text.trim().length, 1);
	if (len <= 10) return 104;
	if (len <= 16) return 84;
	if (len <= 24) return 64;
	return 48;
}
