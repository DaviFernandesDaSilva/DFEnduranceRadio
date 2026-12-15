// Fotos preset por modelo (provisorias: imprensa web, ver FONTES no repo de origem).
// Modulos separados para o Vite carregar so a foto do carro escolhido.
export const MODEL_PHOTO: Record<string, string> = {
	"Aston Martin Valkyrie": 'aston-martin-valkyrie',
	"Aston Martin Vantage AMR LMGT3": 'aston-martin-vantage-amr-lmgt3',
	"Aston Martin Vantage GT3 Evo": 'aston-martin-vantage-gt3-evo',
	"BMW M Hybrid V8": 'bmw-m-hybrid-v8',
	"BMW M4 GT3 Evo": 'bmw-m4-gt3-evo',
	"BMW M4 LMGT3 Evo": 'bmw-m4-lmgt3-evo',
	"Cadillac V-Series.R": 'cadillac-v-series-r',
	"Chevrolet Corvette Z06 GT3.R": 'corvette-z06-gt3r',
	"Corvette Z06 LMGT3.R": 'corvette-z06-lmgt3r',
	"Ferrari 296 GT3 Evo": 'ferrari-296-gt3-evo',
	"Ferrari 296 LMGT3 Evo": 'ferrari-296-lmgt3-evo',
	"Ferrari 499 P2": 'ferrari-499p',
	"Ford GT41": 'ford-gt41',
	"Ford Mustang GT3": 'ford-mustang-gt3',
	"Ford Mustang LMGT3": 'ford-mustang-lmgt3',
	"Genesis GMR-001": 'genesis-gmr-001',
	"Lamborghini Temerario GT3": 'lamborghini-temerario-gt3',
	"McLaren 720S GT3 Evo": 'mclaren-720s-gt3-evo',
	"McLaren 720S LMGT3 Evo": 'mclaren-720s-lmgt3-evo',
	"McLaren MCL-HY": 'mclaren-mcl-hy',
	"Mercedes-AMG GT3": 'mercedes-amg-gt3',
	"Mercedes-AMG LMGT3": 'mercedes-amg-lmgt3',
	"ORECA 07-Gibson": 'oreca-07-gibson',
	"Porsche 911 GT3 R (992)": 'porsche-911-gt3-r-992',
	"Porsche 911 GT3 R LMGT3": 'porsche-911-gt3r-lmgt3',
	"Porsche 963": 'porsche-963',
	"Toyota GR GT3 Concept": 'toyota-gr-gt3',
	"Toyota GR LMGT3": 'toyota-gr-gt3',
	"Toyota TR010 Hybrid": 'toyota-gr010-hybrid',
};

const LOADERS: Record<string, () => Promise<string>> = {
	'aston-martin-valkyrie': () => import('./photos/aston-martin-valkyrie').then((m) => m.default),
	'aston-martin-vantage-amr-lmgt3': () => import('./photos/aston-martin-vantage-amr-lmgt3').then((m) => m.default),
	'aston-martin-vantage-gt3-evo': () => import('./photos/aston-martin-vantage-gt3-evo').then((m) => m.default),
	'bmw-m-hybrid-v8': () => import('./photos/bmw-m-hybrid-v8').then((m) => m.default),
	'bmw-m4-gt3-evo': () => import('./photos/bmw-m4-gt3-evo').then((m) => m.default),
	'bmw-m4-lmgt3-evo': () => import('./photos/bmw-m4-lmgt3-evo').then((m) => m.default),
	'cadillac-v-series-r': () => import('./photos/cadillac-v-series-r').then((m) => m.default),
	'corvette-z06-gt3r': () => import('./photos/corvette-z06-gt3r').then((m) => m.default),
	'corvette-z06-lmgt3r': () => import('./photos/corvette-z06-lmgt3r').then((m) => m.default),
	'ferrari-296-gt3-evo': () => import('./photos/ferrari-296-gt3-evo').then((m) => m.default),
	'ferrari-296-lmgt3-evo': () => import('./photos/ferrari-296-lmgt3-evo').then((m) => m.default),
	'ferrari-499p': () => import('./photos/ferrari-499p').then((m) => m.default),
	'ford-gt41': () => import('./photos/ford-gt41').then((m) => m.default),
	'ford-mustang-gt3': () => import('./photos/ford-mustang-gt3').then((m) => m.default),
	'ford-mustang-lmgt3': () => import('./photos/ford-mustang-lmgt3').then((m) => m.default),
	'genesis-gmr-001': () => import('./photos/genesis-gmr-001').then((m) => m.default),
	'lamborghini-temerario-gt3': () => import('./photos/lamborghini-temerario-gt3').then((m) => m.default),
	'mclaren-720s-gt3-evo': () => import('./photos/mclaren-720s-gt3-evo').then((m) => m.default),
	'mclaren-720s-lmgt3-evo': () => import('./photos/mclaren-720s-lmgt3-evo').then((m) => m.default),
	'mclaren-mcl-hy': () => import('./photos/mclaren-mcl-hy').then((m) => m.default),
	'mercedes-amg-gt3': () => import('./photos/mercedes-amg-gt3').then((m) => m.default),
	'mercedes-amg-lmgt3': () => import('./photos/mercedes-amg-lmgt3').then((m) => m.default),
	'oreca-07-gibson': () => import('./photos/oreca-07-gibson').then((m) => m.default),
	'porsche-911-gt3-r-992': () => import('./photos/porsche-911-gt3-r-992').then((m) => m.default),
	'porsche-911-gt3r-lmgt3': () => import('./photos/porsche-911-gt3r-lmgt3').then((m) => m.default),
	'porsche-963': () => import('./photos/porsche-963').then((m) => m.default),
	'toyota-gr-gt3': () => import('./photos/toyota-gr-gt3').then((m) => m.default),
	'toyota-gr010-hybrid': () => import('./photos/toyota-gr010-hybrid').then((m) => m.default),
};

export function photoSlugForModel(model: string): string | undefined {
	return MODEL_PHOTO[model];
}

export async function loadPresetPhoto(slug: string): Promise<string | undefined> {
	return LOADERS[slug]?.();
}
