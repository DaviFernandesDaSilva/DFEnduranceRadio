function luminance(hex: string): number {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const v = parseInt(hex.slice(i, i + 2), 16) / 255;
		return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Preto ou branco, o que tiver maior contraste sobre a cor da equipe. */
export function textOnColor(hex: string): '#000000' | '#ffffff' {
	const l = luminance(hex);
	const withBlack = (l + 0.05) / 0.05;
	const withWhite = 1.05 / (l + 0.05);
	return withBlack >= withWhite ? '#000000' : '#ffffff';
}
