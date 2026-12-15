import { ALL_CLASSES, type CarPreset, type Championship, type RaceClass } from '../types';
import { ALL_CARS } from '../data/catalog';

export interface PhotoPos { x: number; y: number }

export interface CardState {
	presetId?: string;
	championship?: Championship;
	raceClass: RaceClass;
	number: string;
	team: string;
	color: string;
	logo?: string;
	speaker: 'driver' | 'team';
	speakerName: string;
	quote: string;
	carPhoto?: string;
	presetPhoto?: string;
	driverPhoto?: string;
	carPhotoPos: PhotoPos;
	driverPhotoPos: PhotoPos;
}

export const NAME_MAX = 40;
export const QUOTE_MAX = 180;

export function defaultState(): CardState {
	const car = ALL_CARS.find((c) => c.id === 'wec-hypercar-51') ?? ALL_CARS[0];
	return {
		...stateFromPreset(car),
		speakerName: 'GIOVINAZZI',
		quote: "I'M AFRAID IT'S A POLE POSITION, MATE."
	};
}

export function stateFromPreset(car: CarPreset, prev?: CardState): CardState {
	return {
		presetId: car.id,
		championship: car.championship,
		raceClass: car.raceClass,
		number: car.number,
		team: car.team,
		color: car.color,
		logo: prev?.logo ?? car.logo,
		speaker: prev?.speaker ?? 'driver',
		speakerName: prev?.speakerName ?? '',
		quote: prev?.quote ?? '',
		carPhoto: prev?.carPhoto,
		presetPhoto: car.photo,
		driverPhoto: prev?.driverPhoto,
		carPhotoPos: { x: 50, y: 50 },
		driverPhotoPos: prev?.driverPhotoPos ?? { x: 50, y: 50 }
	};
}

export function stateToQuery(state: CardState): string {
	const p = new URLSearchParams();
	if (state.presetId) p.set('preset', state.presetId);
	p.set('classe', state.raceClass);
	p.set('numero', state.number);
	p.set('equipe', state.team);
	p.set('cor', state.color);
	p.set('quem', state.speaker);
	p.set('nome', state.speakerName.slice(0, NAME_MAX));
	p.set('fala', state.quote.slice(0, QUOTE_MAX));
	return p.toString();
}

export function stateFromQuery(query: string): CardState {
	const p = new URLSearchParams(query);
	const base = defaultState();
	if ([...p.keys()].length === 0) return base;
	const preset = ALL_CARS.find((c) => c.id === p.get('preset'));
	const s: CardState = preset ? { ...stateFromPreset(preset), speakerName: base.speakerName, quote: base.quote } : { ...base, presetId: undefined };
	const classe = p.get('classe');
	if (classe && (ALL_CLASSES as string[]).includes(classe)) s.raceClass = classe as RaceClass;
	const cor = p.get('cor');
	if (cor && /^#[0-9a-fA-F]{6}$/.test(cor)) s.color = cor;
	if (p.get('numero') !== null) s.number = (p.get('numero') ?? '').slice(0, 4);
	if (p.get('equipe') !== null) s.team = (p.get('equipe') ?? '').slice(0, 48);
	if (p.get('quem') === 'team' || p.get('quem') === 'driver') s.speaker = p.get('quem') as 'driver' | 'team';
	if (p.get('nome') !== null) s.speakerName = (p.get('nome') ?? '').slice(0, NAME_MAX);
	if (p.get('fala') !== null) s.quote = (p.get('fala') ?? '').slice(0, QUOTE_MAX);
	return s;
}
