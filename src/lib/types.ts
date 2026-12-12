export type Championship = 'wec' | 'imsa';

export type RaceClass =
	| 'HYPERCAR' | 'LMGT3' | 'GTP' | 'LMP2' | 'GTD PRO' | 'GTD'
	| 'GT3' | 'LMP3' | 'GT4' | 'TCR';

export const ALL_CLASSES: RaceClass[] = [
	'HYPERCAR', 'LMGT3', 'GTP', 'LMP2', 'GTD PRO', 'GTD', 'GT3', 'LMP3', 'GT4', 'TCR'
];

export interface CarPreset {
	id: string;
	championship: Championship;
	raceClass: RaceClass;
	number: string;
	team: string;
	carModel: string;
	color: string;
	logo?: string;
	photo?: string;
}
