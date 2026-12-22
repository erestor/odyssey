import { dither, ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { area, paintOn, paintRoom, plane } from '../view.js';

//the hall is seen down the carpet from the door, to the photo on the far wall; the pizza boxes are stacked along the right wall
const back = [112, 44, 208, 132],
	right = plane(320, 199, 199, 208, 132, 88),
	left = plane(0, 199, 199, 112, 132, 88);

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
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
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
	paintWalls(context);
	paintBack(context);
	paintLeft(context);
	paintFloor(context);
	paintBoxes(context);
	finish(context, width, height, { light: '#fff0c8', shade: '#1a1a20', tone: 0.15, vignette: 0.45, colors: 192 });
}

//striped paper over a dado on every wall, skirting boards, and the lamp in its shade
function paintWalls(context) {
	for (let x = back[0] + 4; x < back[2]; x += 8)
		rect(context, x, back[1], 2, 56, fade('#7a7a60', 0.3));

	rect(context, back[0], 100, 96, 32, '#8a8468');
	rect(context, back[0], 100, 96, 2, '#5a5440');
	rect(context, back[0], 128, 96, 4, '#4a3a2a');
	for (const side of [left, right]) {
		for (let along = 0.04; along < 1; along += 0.06)
			paintOn(context, side, along, along + 0.012, 0.36, 1, fade('#7a7a60', 0.3));

		paintOn(context, side, 0, 1, 0, 0.36, '#847e62', '#787258', 0.3);
		paintOn(context, side, 0, 1, 0.34, 0.36, '#5a5440');
		paintOn(context, side, 0, 1, 0, 0.04, '#4a3a2a');
	}

	rect(context, 159, 0, 2, 16, '#3a3a3a');
	polygon(context, [152, 16, 168, 16, 174, 28, 146, 28], '#6a7a4a');
	rect(context, 146, 28, 28, 2, '#c8a848');
	rect(context, 157, 30, 6, 3, '#f8f0c0');
	glow(context, 160, 32, 60, 40, '#f8f0c0', 0.35);
}

//the far wall: the army photo under crossed sabres, medals in a case, a flag, and the table with the telephone and a model tank
function paintBack(context) {
	track(context, [[146, 48], [174, 60]], '#c8c8d0', 1);
	track(context, [[174, 48], [146, 60]], '#c8c8d0', 1);
	rect(context, 144, 47, 4, 3, '#c8a848');
	rect(context, 172, 47, 4, 3, '#c8a848');
	rect(context, 138, 62, 44, 32, '#5a4a2a');
	rect(context, 138, 62, 44, 1, '#8a7a4a');
	rect(context, 142, 66, 36, 24, '#8a8a7a');
	rect(context, 142, 66, 36, 8, '#a8a898');
	rect(context, 164, 70, 12, 6, '#4a4a3a');
	rect(context, 166, 67, 6, 3, '#4a4a3a');
	rect(context, 172, 68, 6, 1, '#4a4a3a');
	rect(context, 163, 76, 14, 2, '#2a2a22');
	for (let x = 144; x < 164; x += 5) {
		rect(context, x, 78, 3, 10, '#4a4a3a');
		rect(context, x, 75, 3, 3, '#c8c0a8');
		rect(context, x - 1, 74, 5, 1, '#3a3a2a');
	}

	rect(context, 116, 64, 18, 26, '#3a2a1a');
	rect(context, 118, 66, 14, 22, '#6a1a2a');
	for (const [x, y, ribbon] of [[120, 68, '#c02020'], [126, 68, '#2a4a9a'], [120, 78, '#e8e0c8'], [126, 78, '#2a7a2a']]) {
		rect(context, x, y, 3, 4, ribbon);
		ellipse(context, x + 1, y + 6, 2, 2, '#e0c040');
	}

	rect(context, 195, 58, 1, 74, '#8a6a3a');
	rect(context, 196, 60, 10, 4, '#f0f0f0');
	rect(context, 196, 64, 10, 4, '#d02020');
	polygon(context, [196, 60, 201, 64, 196, 68], '#2a4a9a');
	rect(context, 136, 116, 48, 3, '#5a3a1a');
	rect(context, 136, 116, 48, 1, '#7a5a30');
	rect(context, 140, 119, 2, 13, '#4a2a10');
	rect(context, 178, 119, 2, 13, '#4a2a10');
	rect(context, 142, 110, 12, 6, '#2a2a2a');
	rect(context, 141, 108, 14, 3, '#1a1a1a');
	rect(context, 146, 112, 4, 3, '#8a8a8a');
	rect(context, 162, 111, 14, 5, '#5a6a3a');
	rect(context, 165, 108, 7, 3, '#5a6a3a');
	rect(context, 172, 109, 8, 1, '#3a4a2a');
	rect(context, 162, 115, 14, 1, '#2a2a22');
}

//the left wall: the uniform and the cap on their hooks, a mirror, and boots in a row under them
function paintLeft(context) {
	paintOn(context, left, 0.3, 0.74, 0.66, 0.69, '#5a3a1a');
	paintOn(context, left, 0.36, 0.52, 0.28, 0.66, '#5a6a3a');
	paintOn(context, left, 0.36, 0.4, 0.28, 0.66, '#4a5a2e');
	paintOn(context, left, 0.43, 0.45, 0.5, 0.6, '#e0c040');
	paintOn(context, left, 0.36, 0.52, 0.6, 0.66, '#6a7a44');
	paintOn(context, left, 0.58, 0.7, 0.62, 0.68, '#5a6a3a');
	paintOn(context, left, 0.57, 0.71, 0.61, 0.625, '#1a1a1a');
	paintOn(context, left, 0.62, 0.65, 0.64, 0.67, '#e0c040');
	paintOn(context, left, 0.8, 0.95, 0.42, 0.8, '#5a4a2a');
	paintOn(context, left, 0.82, 0.93, 0.45, 0.77, '#b8c8d0');
	paintOn(context, left, 0.82, 0.86, 0.6, 0.77, '#d8e4e8');
	for (const along of [0.34, 0.42, 0.5, 0.58]) {
		const [x, y] = left(along, 0);
		rect(context, x + 3, y - 9, 5, 10, '#1a1a1a');
		rect(context, x + 3, y - 1, 9, 3, '#1a1a1a');
		rect(context, x + 4, y - 8, 1, 6, '#5a5a5a');
	}
}

//the carpet: straight lines and nothing else, with its fringe in step
function paintFloor(context) {
	for (let board = -3; board < 5; board++)
		track(context, [[136 + board * 12, 132], [56 + board * 52, 199]], fade('#3a2a1a', 0.3), 1);

	polygon(context, [140, 134, 180, 134, 236, 199, 84, 199], '#7a2a2a');
	polygon(context, [150, 134, 152, 134, 124, 199, 118, 199], '#a04040');
	polygon(context, [168, 134, 170, 134, 202, 199, 196, 199], '#a04040');
	polygon(context, [159, 134, 161, 134, 163, 199, 157, 199], '#c8a848');
	polygon(context, [142, 134, 143, 134, 92, 199, 89, 199], '#c8a848');
	polygon(context, [177, 134, 178, 134, 231, 199, 228, 199], '#c8a848');
	for (const y of [146, 160, 178]) {
		const half = 20 + (y - 134) * 0.86;
		rect(context, 160 - half, y, half * 2, 1, fade('#c8a848', 0.6));
	}

	for (let x = 140; x <= 180; x += 3)
		rect(context, x, 132, 1, 2, '#e8d8a0');
}

//the boxes along the right wall, corners in line, with the calendar and the clock over them
function paintBoxes(context) {
	for (let box = 0; box < 9; box++) {
		const low = box * 0.066;
		paintOn(context, right, 0.2, 0.7, low, low + 0.055, '#e8e0d0');
		paintOn(context, right, 0.2, 0.7, low + 0.045, low + 0.055, '#c02020');
		paintOn(context, right, 0.2, 0.26, low, low + 0.045, '#c8c0b0');
		paintOn(context, right, 0.42, 0.48, low + 0.01, low + 0.036, '#2a7a2a');
		paintOn(context, right, 0.5, 0.62, low + 0.02, low + 0.028, '#8a8a80');
	}

	paintOn(context, right, 0.3, 0.44, 0.7, 0.9, '#e8e0c8');
	paintOn(context, right, 0.3, 0.44, 0.86, 0.9, '#c02020');
	for (let row = 0; row < 4; row++)
		paintOn(context, right, 0.32, 0.42, 0.72 + row * 0.035, 0.735 + row * 0.035, '#5a5a6a');

	ellipse(context, ...right(0.58, 0.8), 9, 11, '#2a2a2a');
	ellipse(context, ...right(0.58, 0.8), 7, 9, '#f0ece0');
}

//the clock ticks, the top box still steams, a fly circles it and the telephone's lamp blinks
function paintLife(context, time) {
	const [x, y] = right(0.58, 0.8),
		hand = time / 60000 * Math.PI * 2,
		[stackX, stackY] = right(0.45, 0.6);

	track(context, [[x, y], [x + Math.sin(hand) * 5, y - Math.cos(hand) * 7]], '#c02020', 1);
	track(context, [[x, y], [x + 3, y - 4]], '#1a1a1a', 1);
	for (let puff = 0; puff < 3; puff++) {
		const age = (time / 2400 + puff / 3) % 1;
		ellipse(context, stackX + Math.sin(age * 6 + puff) * 3, stackY - 4 - age * 22, 2 + age * 3, 2 + age * 2, fade('#f0f0f0', 0.3 * (1 - age)));
	}

	rect(context, Math.round(stackX + 14 + Math.cos(time / 260) * 10), Math.round(stackY - 12 + Math.sin(time / 190) * 6), 1, 1, '#1a1a1a');
	if (Math.floor(time / 900) % 2)
		rect(context, 151, 113, 1, 1, '#f03030');
}
