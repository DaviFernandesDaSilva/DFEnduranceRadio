import { describe, expect, it } from 'vitest';
import { textOnColor } from './contrast';
import { nameFontSize, quoteFontSize } from './textfit';

describe('textOnColor', () => {
	it('dark text on light team colors', () => {
		expect(textOnColor('#c8e64a')).toBe('#000000'); // verde-limao Peugeot
		expect(textOnColor('#ffffff')).toBe('#000000');
		expect(textOnColor('#f7d117')).toBe('#000000');
	});
	it('light text on dark team colors', () => {
		expect(textOnColor('#d40000')).toBe('#ffffff');
		expect(textOnColor('#00274d')).toBe('#ffffff');
		expect(textOnColor('#111111')).toBe('#ffffff');
	});
});

describe('textfit (base 1080)', () => {
	it('short quote is big, long quote shrinks but stays legible', () => {
		expect(quoteFontSize('BOX BOX')).toBeGreaterThan(quoteFontSize('x'.repeat(120)));
		expect(quoteFontSize('x'.repeat(180))).toBeGreaterThanOrEqual(34);
	});
	it('name of 40 chars fits smaller than a surname', () => {
		expect(nameFontSize('JAKOBSEN')).toBeGreaterThan(nameFontSize('x'.repeat(40)));
		expect(nameFontSize('x'.repeat(40))).toBeGreaterThanOrEqual(36);
	});
});

describe('textfit com quebras manuais', () => {
	it('many manual line breaks shrink the quote font', () => {
		expect(quoteFontSize('BOX\n'.repeat(20))).toBeLessThan(quoteFontSize('BOX '.repeat(20)));
	});
});
