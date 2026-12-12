import { describe, expect, it } from 'vitest';
import { ALL_CARS } from '../data/catalog';
import { defaultState, stateFromPreset, stateFromQuery, stateToQuery } from './state';

describe('editor state', () => {
	it('preset fills number/class/color/team and keeps the quote', () => {
		const car = ALL_CARS.find((c) => c.id === 'wec-hypercar-51')!;
		const s = stateFromPreset(car, { ...defaultState(), quote: 'BOX BOX' });
		expect(s.number).toBe('51');
		expect(s.raceClass).toBe('HYPERCAR');
		expect(s.team).toBe('Ferrari AF Corse');
		expect(s.quote).toBe('BOX BOX');
	});
	it('round-trips through the URL without uploads', () => {
		const s = { ...defaultState(), speakerName: 'FERNANDES', quote: 'SEM GRIP', carPhoto: 'data:image/png;base64,x' };
		const back = stateFromQuery(stateToQuery(s));
		expect(back.speakerName).toBe('FERNANDES');
		expect(back.quote).toBe('SEM GRIP');
		expect(back.carPhoto).toBeUndefined();
	});
	it('tampered query or unknown preset falls back safely', () => {
		const s = stateFromQuery('preset=nao-existe&classe=HACK&cor=red');
		expect(s.raceClass).toBe(defaultState().raceClass);
		expect(s.color).toMatch(/^#[0-9a-f]{6}$/i);
	});
	it('enforces name/quote limits', () => {
		const s = stateFromQuery(`nome=${'a'.repeat(80)}&fala=${'b'.repeat(300)}`);
		expect(s.speakerName).toHaveLength(40);
		expect(s.quote).toHaveLength(180);
	});
});

describe('regressoes da revisao', () => {
	it('empty query keeps the default preset (not custom mode)', () => {
		expect(stateFromQuery('').presetId).toBe(defaultState().presetId);
	});
	it('switching car preserves uploaded car photo and logo', () => {
		const car = ALL_CARS.find((c) => c.id === 'imsa-gtp-7')!;
		const prev = { ...defaultState(), carPhoto: 'data:image/jpeg;base64,x', logo: 'data:image/png;base64,y' };
		const s = stateFromPreset(car, prev);
		expect(s.carPhoto).toBe(prev.carPhoto);
		expect(s.logo).toBe(prev.logo);
	});
});
