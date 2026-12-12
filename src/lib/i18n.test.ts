import { describe, expect, it } from 'vitest';
import { dict } from './i18n';

describe('i18n', () => {
	it('pt-BR and en have exactly the same keys', () => {
		expect(Object.keys(dict.en).sort()).toEqual(Object.keys(dict['pt-BR']).sort());
	});
	it('no empty strings', () => {
		for (const locale of Object.values(dict))
			for (const value of Object.values(locale)) expect(value.trim().length).toBeGreaterThan(0);
	});
});
