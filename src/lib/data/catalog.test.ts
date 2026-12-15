import { describe, expect, it } from 'vitest';
import { ALL_CARS, searchCars, validateCatalog } from './catalog';
import type { CarPreset } from '../types';

const base: CarPreset = {
	id: 'wec-51',
	championship: 'wec',
	raceClass: 'HYPERCAR',
	number: '51',
	team: 'Ferrari AF Corse',
	carModel: 'Ferrari 499 P2',
	color: '#d40000'
};

describe('validateCatalog', () => {
	it('accepts a valid catalog', () => {
		expect(validateCatalog([base])).toEqual([]);
	});
	it('flags duplicate ids, bad colors and empty numbers', () => {
		const errors = validateCatalog([base, { ...base, color: 'red', number: '' }]);
		expect(errors.length).toBeGreaterThanOrEqual(3);
	});
});

describe('searchCars', () => {
	it('finds by team, model and number, ignoring case and accents', () => {
		expect(searchCars(ALL_CARS, 'ferrari af corse').length).toBeGreaterThan(0);
		expect(searchCars(ALL_CARS, '499').length).toBeGreaterThan(0);
		expect(searchCars(ALL_CARS, '51').some((c) => c.number === '51')).toBe(true);
	});
	it('filters by championship and class without leaking', () => {
		const gtp = searchCars(ALL_CARS, '', 'imsa', 'GTP');
		expect(gtp).toHaveLength(9);
		expect(gtp.every((c) => c.championship === 'imsa' && c.raceClass === 'GTP')).toBe(true);
	});
});

describe('catalogo 2027', () => {
	it('has 35 WEC cars (17 Hypercar, 18 LMGT3)', () => {
		const wec = ALL_CARS.filter((c) => c.championship === 'wec');
		expect(wec).toHaveLength(35);
		expect(wec.filter((c) => c.raceClass === 'HYPERCAR')).toHaveLength(17);
		expect(wec.filter((c) => c.raceClass === 'LMGT3')).toHaveLength(18);
	});
	it('has 61 IMSA cars (9 GTP, 14 LMP2, 15 GTD PRO, 23 GTD)', () => {
		const imsa = ALL_CARS.filter((c) => c.championship === 'imsa');
		expect(imsa).toHaveLength(61);
		expect(imsa.filter((c) => c.raceClass === 'GTP')).toHaveLength(9);
		expect(imsa.filter((c) => c.raceClass === 'LMP2')).toHaveLength(14);
		expect(imsa.filter((c) => c.raceClass === 'GTD PRO')).toHaveLength(15);
		expect(imsa.filter((c) => c.raceClass === 'GTD')).toHaveLength(23);
	});
	it('is fully valid and uses no external assets', () => {
		expect(validateCatalog(ALL_CARS)).toEqual([]);
		for (const car of ALL_CARS) {
			expect(car.logo ?? '').not.toMatch(/^https?:/);
			expect(car.photo ?? '').not.toMatch(/^https?:/);
		}
	});
});


describe('fotos preset', () => {
	it('every car model has a preset photo slug', () => {
		for (const car of ALL_CARS) expect(car.photo, car.carModel).toBeTruthy();
	});
});
