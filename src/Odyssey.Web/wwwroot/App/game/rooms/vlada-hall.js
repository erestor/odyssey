import { dither, gradient, rect } from '../../engine/paint.js';

//Cpt. Vlada's hall: a carpet, a framed army photo and pizza boxes stacked with military precision
export default {
	name: 'Cpt. Vlada\'s hall',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 40, y: 182, dir: 'E' }
	},
	onEnter: async g => {
		g.actor('vlada').face(g.player);
		if (!g.flag('vladaFed'))
			await g.say('vlada', 'The tasting. Serve it. Then out.');
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			x: 6,
			y: 90,
			width: 28,
			height: 66,
			walkTo: { x: 24, y: 176, dir: 'W' },
			look: g => g.say('The door out. Three locks on this side too.'),
			exit: { room: 'vladaHouse', entry: 'hall' }
		},
		{
			id: 'photo',
			name: 'Army photo',
			x: 120,
			y: 50,
			width: 40,
			height: 30,
			look: g => g.say('A framed army photo: a young Vlada and his unit, everybody at attention, even the tank.')
		},
		{
			id: 'boxes',
			name: 'Pizza boxes',
			x: 250,
			y: 96,
			width: 40,
			height: 60,
			look: g => g.say('Pizza boxes, stacked with military precision. The corners line up. Every one of them was free, I bet.')
		},
		{
			id: 'carpet',
			name: 'Carpet',
			x: 90,
			y: 166,
			width: 140,
			height: 20,
			look: g => g.say('A carpet with a pattern of straight lines. Even the fringes are in step.')
		}
	]
};

//the tasting: pizza and cola; a Pepsi can or anything less gets Marinel thrown out
export async function serve(g) {
	if (g.flag('vladaFed')) {
		await g.dialog('vlada');
		return;
	}

	if (!g.has('filledCan')) {
		if (g.has('pepsi'))
			await g.say('vlada', 'A Pepsi can. Pepsi is for civilians. Out!');
		else if (g.has('colaCan'))
			await g.say('vlada', 'An empty can. Is this a joke, civilian? Out!');
		else
			await g.say('vlada', 'Pizza without cola is a ration, not a tasting. Out!');

		await g.goTo('vladaHouse', 'hall');
		return;
	}

	g.take('pizza');
	g.take('filledCan');
	await g.cutscene(async () => {
		await g.narrate('Cpt. Vlada eats in military silence. Every slice stands at attention before it goes.');
		await g.narrate('He drinks. He pauses. He drinks again.');
		await g.say('vlada', '...Acceptable. At ease, soldier. Ask.');
	});
	g.setFlag('vladaFed');
	await g.dialog('vlada');
}

//Vlada does not know where Olda lives either, but knows that Andrew can only be reached through Ice
export async function vladaReports(g) {
	await g.say('vlada', [
		'Negative. Olda moved without filing a report.',
		'Andrew might know. But Andrew answers nobody. Not the bell, not the phone.',
		'There is only one way to Andrew, soldier, and that is Ice. Ice is the way in.'
	]);
	g.setFlag('vladaDone');
}

//the hint about the other editor of the pair, useful at any time; once the gold is left it is just a joke
export async function vladaOnUvula(g) {
	if (g.flag('goldLeft')) {
		await g.say('vlada', 'Uvula has his gold, I hear. Next he\'ll melt the fillings out of his own teeth.');
		return;
	}

	await g.say('vlada', [
		'Uvula. Melts every honest paycheque into gold.',
		'Markets are warfare, soldier. When the market retreats, you hold your position. Three nights. Then the enemy breaks.'
	]);
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 156, '#a8a890', '#989880', 0.3);
	gradient(context, 0, 156, width, height - 156, ['#7a6a5a', '#6a5a4a']);

	//the door, the photo, the stacked boxes, a table and the carpet
	rect(context, 6, 90, 28, 66, '#3a4a2a');
	rect(context, 120, 50, 40, 30, '#5a4a2a');
	rect(context, 124, 54, 32, 22, '#8a8a7a');
	for (let x = 128; x < 154; x += 6)
		rect(context, x, 62, 3, 10, '#4a4a3a');

	for (let y = 150; y > 96; y -= 6) {
		rect(context, 250, y, 40, 5, '#e8e0d0');
		rect(context, 250, y, 40, 1, '#c02020');
	}

	rect(context, 180, 130, 50, 4, '#5a3a1a');
	rect(context, 184, 134, 3, 22, '#4a2a10');
	rect(context, 223, 134, 3, 22, '#4a2a10');
	rect(context, 90, 166, 140, 20, '#7a2a2a');
	for (let x = 96; x < 226; x += 10)
		rect(context, x, 168, 2, 16, '#a04040');
}
