import { dither, polygon, rect } from '../../engine/paint.js';
import { area, paintOn, paintRoom, plane } from '../view.js';

//the hall is seen down the carpet from the door, to the photo on the far wall; the pizza boxes are stacked along the right wall
const back = [112, 44, 208, 132],
	right = plane(320, 199, 199, 208, 132, 88);

//Cpt. Vlada's hall: a carpet, a framed army photo and pizza boxes stacked with military precision
export default {
	name: 'Cpt. Vlada\'s hall',
	music: 'indoors',
	background: paintBackground,
	walkArea: [116, 138, 204, 138, 300, 199, 20, 199],
	scaling: { top: 138, topScale: 0.7, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 160, y: 190, dir: 'N', sound: 'door' }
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
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 160, y: 194, dir: 'S' },
			look: g => g.say('The door out. Three locks on this side too.'),
			exit: { room: 'vladaHouse', entry: 'hall' }
		},
		{
			id: 'photo',
			name: 'Army photo',
			x: 138,
			y: 62,
			width: 44,
			height: 32,
			look: g => g.say('A framed army photo: a young Vlada and his unit, everybody at attention, even the tank.')
		},
		{
			id: 'boxes',
			name: 'Pizza boxes',
			...area(right, 0.2, 0.7, 0, 0.6),
			look: g => g.say('Pizza boxes, stacked with military precision. The corners line up. Every one of them was free, I bet.')
		},
		{
			id: 'carpet',
			name: 'Carpet',
			polygon: [140, 138, 180, 138, 228, 190, 92, 190],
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
		await g.say('vlada', g.has('pepsi') ? 'A Pepsi can. Pepsi is for civilians. Out!' : 'An empty can. Is this a joke, civilian? Out!');

		await g.goTo('vladaHouse', 'hall');
		return;
	}

	g.take('pizza');
	g.take('filledCan');
	await g.cutscene(async () => {
		await g.narrate('Cpt. Vlada eats in military silence. Every slice stands at attention before it goes.');
		g.sound('gulp');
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
		'Markets are warfare, soldier. When the market retreats, you hold your position. Then the enemy breaks.'
	]);
}

function paintBackground(context, width, height) {
	dither(context, back[0], back[1], back[2] - back[0], back[3] - back[1], '#a8a890', '#989880', 0.3);
	paintRoom(context, width, height, back, { ceiling: '#c0c0a8', side: '#9c9c84', sideDither: '#8c8c74', floor: '#7a6a5a', floorDither: '#6a5a4a' });

	//the army photo and a table under it
	rect(context, 138, 62, 44, 32, '#5a4a2a');
	rect(context, 142, 66, 36, 24, '#8a8a7a');
	for (let x = 146; x < 176; x += 6)
		rect(context, x, 74, 3, 12, '#4a4a3a');

	rect(context, 136, 116, 48, 3, '#5a3a1a');
	rect(context, 140, 119, 2, 13, '#4a2a10');
	rect(context, 178, 119, 2, 13, '#4a2a10');

	//the carpet, and the stacked boxes along the wall
	polygon(context, [140, 134, 180, 134, 236, 199, 84, 199], '#7a2a2a');
	polygon(context, [150, 134, 152, 134, 124, 199, 118, 199], '#a04040');
	polygon(context, [168, 134, 170, 134, 202, 199, 196, 199], '#a04040');
	for (let box = 0; box < 9; box++) {
		paintOn(context, right, 0.2, 0.7, box * 0.066, box * 0.066 + 0.055, '#e8e0d0');
		paintOn(context, right, 0.2, 0.7, box * 0.066 + 0.045, box * 0.066 + 0.055, '#c02020');
	}
}
