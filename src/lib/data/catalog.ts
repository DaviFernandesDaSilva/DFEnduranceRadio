import { ALL_CLASSES, type CarPreset, type Championship, type RaceClass } from '../types';
import { WEC_2027 } from './wec-2027';
import { IMSA_2027 } from './imsa-2027';
import { photoSlugForModel } from './photos';

export const ALL_CARS: CarPreset[] = [...WEC_2027, ...IMSA_2027].map((car) => ({
	...car,
	photo: photoSlugForModel(car.carModel)
}));

export function validateCatalog(cars: CarPreset[]): string[] {
	const errors: string[] = [];
	const seen = new Set<string>();
	for (const car of cars) {
		if (seen.has(car.id)) errors.push(`id duplicado: ${car.id}`);
		seen.add(car.id);
		if (!/^#[0-9a-fA-F]{6}$/.test(car.color)) errors.push(`cor invalida: ${car.id}`);
		if (!ALL_CLASSES.includes(car.raceClass)) errors.push(`classe invalida: ${car.id}`);
		if (!car.number.trim()) errors.push(`numero vazio: ${car.id}`);
		if (!car.team.trim()) errors.push(`equipe vazia: ${car.id}`);
	}
	return errors;
}

function normalize(text: string): string {
	return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function searchCars(
	cars: CarPreset[],
	query: string,
	championship?: Championship,
	raceClass?: RaceClass
): CarPreset[] {
	const terms = normalize(query).split(/\s+/).filter(Boolean);
	return cars.filter((car) => {
		if (championship && car.championship !== championship) return false;
		if (raceClass && car.raceClass !== raceClass) return false;
		const haystack = normalize(`${car.team} ${car.carModel} ${car.number} ${car.raceClass}`);
		return terms.every((term) => haystack.includes(term));
	});
}
