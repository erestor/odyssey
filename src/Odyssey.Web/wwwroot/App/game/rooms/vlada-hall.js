import { blend, ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { area, outline, paintOn, paintShaded, paintShadows, plane, shadeOn } from '../view.js';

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
	paintWalls(context, width);
	paintFloor(context, width, height);
	paintCastShadows(context, width, height);
	paintBack(context);
	paintLeft(context);
	paintBoxes(context);
	paintLamp(context);
	finish(context, width, height, { light: '#fff0c8', shade: '#1c1820', tone: 0.18, vignette: 0.45, colors: 192 });
}

//The hall has no window: the lamp in its shade hangs in the middle and lights the far wall and the floor under it, while the
//ceiling and the walls by the camera fall into shadow. Striped paper over a dado on every wall, and skirting boards.
function paintWalls(context, width) {
	rect(context, 0, 0, width, 200, '#2c2a22');
	paintShaded(context, [0, 0, width, 0, back[2], back[1], back[0], back[1]], ['#2e2a24', '#4a463a', '#6a6450'], 12);
	blend(context, back[0], back[1], back[2] - back[0], 56, ['#a49e80', '#c8c098', '#bcb48e'], 16);
	glow(context, 160, 62, 60, 34, '#f8e8b8', 0.2, 16);
	for (let x = back[0] + 4; x < back[2]; x += 8)
		rect(context, x, back[1], 2, 56, fade('#6a6a50', 0.25));

	blend(context, back[0], 100, 96, 32, ['#948c6c', '#7a7458', '#625c46'], 12);
	rect(context, back[0], 100, 96, 1, '#c0b48a');
	rect(context, back[0], 101, 96, 1, '#4a4434');
	rect(context, back[0], 128, 96, 4, '#4a3a2a');
	rect(context, back[0], 128, 96, 1, '#7a6040');
	shadeOn(context, left, 0, 1, 0.36, 1, ['#3e3c30', '#6a6650', '#a49c7c'], 16, true);
	shadeOn(context, left, 0, 1, 0, 0.36, ['#2c2a22', '#4e4a3a', '#7a7256'], 16, true);
	shadeOn(context, right, 0, 1, 0.36, 1, ['#a49c7c', '#6a6650', '#3e3c30'], 16, true);
	shadeOn(context, right, 0, 1, 0, 0.36, ['#7a7256', '#4e4a3a', '#2c2a22'], 16, true);
	for (const side of [left, right]) {
		for (let along = 0.04; along < 1; along += 0.06)
			paintOn(context, side, along, along + 0.012, 0.36, 1, fade('#4a4a38', 0.25));

		paintOn(context, side, 0, 1, 0.35, 0.36, fade('#d0c49a', 0.5));
		paintOn(context, side, 0, 1, 0.34, 0.35, '#3a3428');
		paintOn(context, side, 0, 1, 0, 0.04, '#3a2c20');
		paintOn(context, side, 0, 1, 0.035, 0.04, fade('#9a7a50', 0.5));
	}
}

//the floor of boards, lit under the lamp and dark by the door, and the carpet: straight lines and nothing else, with its fringe in step
function paintFloor(context, width, height) {
	paintShaded(context, [back[0], back[3], back[2], back[3], width, height, 0, height], ['#8c7458', '#6a5440', '#46362a', '#2a201a'], 16);
	for (let board = -3; board < 5; board++)
		track(context, [[136 + board * 12, 132], [56 + board * 52, 199]], fade('#1a120c', 0.3), 1);

	paintShaded(context, [140, 134, 180, 134, 236, 199, 84, 199], ['#b4443a', '#8a2e2c', '#5e1e22', '#3e1418'], 16);
	for (const [stripe, color] of [[[150, 134, 152, 134, 124, 199, 118, 199], '#e06050'],
		[[168, 134, 170, 134, 202, 199, 196, 199], '#e06050'], [[159, 134, 161, 134, 163, 199, 157, 199], '#f0c860'],
		[[142, 134, 143, 134, 92, 199, 89, 199], '#f0c860'], [[177, 134, 178, 134, 231, 199, 228, 199], '#f0c860']])
		polygon(context, stripe, fade(color, 0.55));

	for (const y of [146, 160, 178]) {
		const half = 20 + (y - 134) * 0.86;
		rect(context, 160 - half, y, half * 2, 1, fade('#f0c860', 0.4));
	}

	for (let x = 140; x <= 180; x += 3)
		rect(context, x, 132, 1, 2, '#f0e0b0');

	glow(context, 160, 152, 76, 20, '#f8e0a0', 0.22, 16);
}

//the shadows the lamp casts: the table and the frames on the far wall, the uniform and the mirror, the boots, the boxes and the calendar
function paintCastShadows(context, width, height) {
	const [nearX, nearY] = right(0.2, 0),
		[farX, farY] = right(0.7, 0);

	paintShadows(context, width, height, [
		[136, 119, 184, 119, 187, 132, 133, 132],
		[133, 132, 187, 132, 190, 136, 130, 136],
		[139, 94, 183, 94, 184, 97, 140, 97],
		[114, 66, 116, 66, 116, 90, 134, 90, 134, 92, 114, 92],
		[196, 62, 197, 62, 199, 132, 198, 132],
		[farX, farY, nearX, nearY, nearX - 14, nearY + 3, farX - 6, farY + 1],
		outline(left, 0.33, 0.49, 0.24, 0.63),
		outline(left, 0.77, 0.92, 0.38, 0.76),
		outline(right, 0.32, 0.47, 0.66, 0.86),
		...[0.34, 0.42, 0.5, 0.58].map(along => {
			const [x, y] = left(along, 0);
			return [x + 3, y + 1, x + 12, y + 1, x + 9, y + 5, x - 2, y + 5];
		})
	], '#140e10', 0.4);

	ellipse(context, ...right(0.6, 0.78), 9, 11, fade('#140e10', 0.3));
}

//the far wall: the army photo under crossed sabres, medals in a case, a flag, and the table with the telephone and a model tank
function paintBack(context) {
	track(context, [[146, 48], [174, 60]], '#d8d8e0', 1);
	track(context, [[174, 48], [146, 60]], '#d8d8e0', 1);
	rect(context, 144, 47, 4, 3, '#e0c050');
	rect(context, 172, 47, 4, 3, '#e0c050');
	rect(context, 138, 62, 44, 32, '#5a4a2a');
	rect(context, 138, 62, 44, 1, '#b0a060');
	rect(context, 138, 93, 44, 1, '#3a2e1a');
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

	rect(context, 142, 66, 36, 3, fade('#ffffff', 0.2));
	rect(context, 116, 64, 18, 26, '#3a2a1a');
	rect(context, 116, 64, 18, 1, '#7a5a30');
	rect(context, 118, 66, 14, 22, '#6a1a2a');
	for (const [x, y, ribbon] of [[120, 68, '#c02020'], [126, 68, '#2a4a9a'], [120, 78, '#e8e0c8'], [126, 78, '#2a7a2a']]) {
		rect(context, x, y, 3, 4, ribbon);
		ellipse(context, x + 1, y + 6, 2, 2, '#d0a830');
		rect(context, x, y + 5, 1, 1, '#fff0a0');
	}

	rect(context, 195, 58, 1, 74, '#a8844a');
	rect(context, 196, 60, 10, 4, '#f0f0f0');
	rect(context, 196, 64, 10, 4, '#d02020');
	polygon(context, [196, 60, 201, 64, 196, 68], '#2a4a9a');
	rect(context, 204, 60, 2, 8, fade('#1c1820', 0.25));
	rect(context, 136, 116, 48, 3, '#6a4422');
	rect(context, 136, 116, 48, 1, '#a07a48');
	rect(context, 140, 119, 2, 13, '#3a2210');
	rect(context, 178, 119, 2, 13, '#3a2210');
	rect(context, 142, 110, 12, 6, '#2a2a2a');
	rect(context, 141, 108, 14, 3, '#1a1a1a');
	rect(context, 141, 108, 14, 1, '#5a5a5a');
	rect(context, 146, 112, 4, 3, '#8a8a8a');
	rect(context, 162, 111, 14, 5, '#5a6a3a');
	rect(context, 165, 108, 7, 3, '#5a6a3a');
	rect(context, 165, 108, 7, 1, '#8a9a5a');
	rect(context, 172, 109, 8, 1, '#3a4a2a');
	rect(context, 162, 115, 14, 1, '#2a2a22');
}

//the left wall: the uniform and the cap on their hooks, a mirror, and boots in a row under them
function paintLeft(context) {
	paintOn(context, left, 0.3, 0.74, 0.66, 0.69, '#5a3a1a');
	paintOn(context, left, 0.3, 0.74, 0.685, 0.69, '#9a7040');
	paintOn(context, left, 0.36, 0.52, 0.28, 0.66, '#5a6a3a');
	paintOn(context, left, 0.36, 0.4, 0.28, 0.66, '#3e4c28');
	paintOn(context, left, 0.48, 0.52, 0.28, 0.66, '#6e7e48');
	paintOn(context, left, 0.43, 0.45, 0.5, 0.6, '#e0c040');
	paintOn(context, left, 0.36, 0.52, 0.6, 0.66, '#6a7a44');
	paintOn(context, left, 0.58, 0.7, 0.62, 0.68, '#5a6a3a');
	paintOn(context, left, 0.57, 0.71, 0.61, 0.625, '#1a1a1a');
	paintOn(context, left, 0.62, 0.65, 0.64, 0.67, '#e0c040');
	paintOn(context, left, 0.8, 0.95, 0.42, 0.8, '#5a4a2a');
	paintOn(context, left, 0.93, 0.95, 0.42, 0.8, '#9a7a48');
	shadeOn(context, left, 0.82, 0.93, 0.45, 0.77, ['#8a98a4', '#c0ccd4', '#e8f0f0'], 8, true);
	paintOn(context, left, 0.82, 0.86, 0.6, 0.77, fade('#ffffff', 0.3));
	for (const along of [0.34, 0.42, 0.5, 0.58]) {
		const [x, y] = left(along, 0);
		rect(context, x + 3, y - 9, 5, 10, '#1a1a1a');
		rect(context, x + 3, y - 1, 9, 3, '#1a1a1a');
		rect(context, x + 6, y - 8, 1, 6, '#6a6a6a');
		rect(context, x + 8, y - 1, 3, 1, '#5a5a5a');
	}
}

//the boxes along the right wall, corners in line, lit at their far ends and dark by the camera, with the calendar and the clock over them
function paintBoxes(context) {
	for (let box = 0; box < 9; box++) {
		const low = box * 0.066;
		shadeOn(context, right, 0.2, 0.7, low, low + 0.045, ['#f0e8d6', '#c4bcac', '#8a8478', '#5e5a56'], 12, true);
		shadeOn(context, right, 0.2, 0.7, low + 0.045, low + 0.055, ['#e03028', '#b02020', '#781818', '#541418'], 12, true);
		paintOn(context, right, 0.2, 0.7, low + 0.054, low + 0.055, fade('#fff0e0', 0.4));
		paintOn(context, right, 0.2, 0.26, low, low + 0.045, fade('#1a1418', 0.25));
		paintOn(context, right, 0.42, 0.48, low + 0.01, low + 0.036, '#2a7a2a');
		paintOn(context, right, 0.5, 0.62, low + 0.02, low + 0.028, '#8a8a80');
	}

	paintOn(context, right, 0.3, 0.44, 0.7, 0.9, '#f0e8d0');
	paintOn(context, right, 0.3, 0.44, 0.86, 0.9, '#c02020');
	for (let row = 0; row < 4; row++)
		paintOn(context, right, 0.32, 0.42, 0.72 + row * 0.035, 0.735 + row * 0.035, '#5a5a6a');

	ellipse(context, ...right(0.58, 0.8), 9, 11, '#2a2a2a');
	ellipse(context, ...right(0.58, 0.8), 7, 9, '#f0ece0');
}

//the lamp in its green enamel shade, its bulb, and the soft cone of its light
function paintLamp(context) {
	polygon(context, [146, 28, 174, 28, 236, 199, 84, 199], fade('#f8e8b0', 0.04));
	polygon(context, [150, 28, 170, 28, 206, 199, 114, 199], fade('#f8e8b0', 0.04));
	rect(context, 159, 0, 2, 16, '#2a2a2a');
	paintShaded(context, [152, 16, 168, 16, 174, 28, 146, 28], ['#4e5a36', '#7a8a50', '#5a6a3e', '#3a4428'], 8, true);
	rect(context, 154, 17, 2, 3, fade('#e8f0c0', 0.5));
	rect(context, 146, 28, 28, 2, '#f0d070');
	glow(context, 160, 32, 44, 26, '#f8f0c0', 0.4, 14);
	rect(context, 156, 30, 8, 3, '#fff8e0');
	rect(context, 157, 30, 6, 2, '#ffffff');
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
