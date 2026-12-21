import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { paintLineNumber, paintPuddles, paintTrolleybus, rain, trolleybusComing, trolleybusDistance, trolleybusEvery } from '../brno.js';
import { area, outline, paintChimneySmoke, paintDuskCloud, paintOn, paintShaded, paintShadows, shadeOn } from '../view.js';

//Charvatská runs up to Slovanské náměstí, where it vanishes between the trees of the park. The houses on the left run along the street:
//along counts in lengths of the old lady's house, up in heights of it. The wing of the grammar school closes their row.
const far = { x: 288, y: 104 },
	row = (along, up = 0) => {
		const near = 244 / (1 + 1.1 * along);
		return [far.x - near, far.y + near * (0.27 - 0.635 * up)];
	},
	otherRow = (along, up = 0) => {
		const near = 212 / (1 + along);
		return [far.x + near * 0.58, far.y + near * (0.31 - 0.73 * up)];
	},
	//a place on the ground so many pixels under the horizon, across from the middle of the road (the kerbs are at -1 and 0.95)
	ground = (across, down) => [far.x + across * down, far.y + down],
	autumn = ['#8a4a20', '#b0642a', '#c88830', '#d8a840'],
	stopAt = 62, //how far under the horizon the trolleybus stops
	atHome = g => g.actor('oldLady').visible;

const shadow = '#2a2440', //what the shadows of the low sun lean to
	away = { x: 560, y: 107 }, //where the shadows of upright things run to on the ground, the sun being low behind the camera on the left
	//the shadow of an upright thing so wide that stands at x, y, so many pixels long across the screen
	castFrom = (x, y, wide, long) => {
		const rise = (away.y - y) * long / (away.x - x);
		return [x, y, x + wide, y, x + wide + long, y + rise, x + long, y + rise - 2, x, y - 2];
	};

//the house on Charvatská that Shadow names: the wrong house, with an old lady, tea and a grandson who "plays at games"
export default {
	name: 'Charvatská',
	music: 'brno',
	walkArea: [0, 178, 44, 178, 72, 174, 104, 165, 134, 156, 160, 149, 240, 149, 191, 199, 0, 199],
	scaling: { top: 149, topScale: 0.82, bottom: 199, bottomScale: 1.06 },
	background: paintBackground,
	entries: {
		map: { x: 24, y: 188, dir: 'E' }
	},
	onEnter: g => {
		g.actor('oldLady').visible = false;
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'puddles',
			baseline: 3,
			visible: g => g.flag('raining'),
			draw: (context, time) => paintPuddles(context, time, [[120, 184, 20], [176, 170, 13], [58, 193, 16], [262, 182, 18]])
		},
		{
			id: 'trolleybus',
			name: 'Trolleybus',
			polygon: [272, 84, 320, 84, 320, 199, 196, 199, 240, 152, 240, 116],
			baseline: 199,
			visible: g => distanceOf(g.time) !== null,
			draw: drawTrolleybus,
			look: g => g.say('The 132 again. It runs from here straight through the park on Slovanské náměstí.')
		},
		{
			id: 'stop',
			name: 'Trolleybus stop',
			polygon: [199, 92, 224, 92, 227, 127, 227, 142, 223, 142, 223, 166, 219, 166, 219, 142, 215, 142, 215, 116, 199, 116],
			baseline: 166,
			walkTo: { x: 206, y: 170, dir: 'N' },
			draw: paintStop,
			look: g => g.say('A trolleybus stop. The 132 pulls up, waits for nobody in particular and drives on.'),
			interact: g => g.say('No, thanks. The map gets me there faster.')
		},
		{
			id: 'map',
			name: 'Brno',
			polygon: [0, 174, 14, 174, 14, 199, 0, 199],
			walkTo: { x: 10, y: 190, dir: 'W' },
			exit: { room: 'brnoMap' }
		},
		{
			id: 'door',
			name: 'Door',
			...area(row, 0.1, 0.27, 0, 0.42),
			baseline: 1,
			draw: (context, time, g) => atHome(g) ? paintHall(context) : paintDoor(context),
			walkTo: { x: 90, y: 173, dir: 'N' },
			look: g => g.say('The house Shadow named. Lace curtains and geraniums. Very piratical.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. There\'s a bell.');
			}
		},
		{
			id: 'bell',
			name: 'Bell',
			...area(row, 0.31, 0.37, 0.22, 0.34),
			walkTo: { x: 116, y: 167, dir: 'N' },
			look: g => g.say('A bell with a crocheted cover.'),
			interact: ring
		},
		rain
	]
};

async function ring(g) {
	g.sound('doorbell');
	const lady = g.actor('oldLady');
	lady.visible = true;
	g.pose('pouring', 'oldLady');
	await g.say('oldLady', 'Good afternoon, young man! Computers? No, I don\'t have one of those. Will you have some tea?');
	if (!g.flag('visitedCharvatska')) {
		await g.say('oldLady', 'My grandson has one. He plays at games all day. Pirates, I think, or dragons. He doesn\'t say much.');
		await g.say('oldLady', 'He used to be such a talker. Then he got the computer. Then the other computer. Sugar?');
		await g.say('Thank you, no. I have... the wrong house, I think.');
		await g.say('Shadow lied. Of course he lied. That disk is still waiting for one key.');
		g.setFlag('visitedCharvatska');
	}
	else
		await g.say('Thank you, the tea was lovely. Goodbye.');

	lady.visible = false;
}

//The light: the clear autumn late afternoon of the other Brno streets, with the sun low on the left behind the camera. It lights the gable
//of the old lady's house, the garden wall, the fronts across the street, which face it, and the park far away at the end of the street.
//The fronts on the left are turned from it and stand in shade, and they throw their shadow over the pavement and the near half of
//the road, as far as the line from the corner of the house; nearer the camera the pavement and the stop are in the sun again.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 112, ['#56689a', '#7a8cb8', '#a8b2c8', '#dcc8b0', '#f0d4ac'], 40);
	glow(context, 200, 106, 170, 52, '#f8dcb0', 0.5, 14);
	for (const [x, y, wide] of [[214, 22, 30], [262, 40, 22], [300, 14, 24]])
		paintDuskCloud(context, x - wide, y, wide * 2, -60);

	paintPark(context);
	paintRoad(context, width, height);

	const random = seeded(48);
	for (let leaf = 0; leaf < 70; leaf++) {
		const down = 46 + random() * 50,
			[x, y] = leaf % 3 ? ground(-1.02 - random() * 0.2, down) : ground(-1.1 - random() * 1.8, down);

		if (y > 172 || x > 130)
			rect(context, Math.round(x), Math.round(y), 2, 1, autumn[leaf % 4]);
	}

	paintShadows(context, width, height, castShadows(), shadow, 0.45);
	paintFarHouses(context, width, height);
	paintGarden(context);
	paintHouse(context);
	paintBench(context);
	paintPoles(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.35, colors: 192 });
}

//the shadow of the houses on the left, which ends where the shadow of the corner of the old lady's house crosses the shadow of
//its eaves, and the shadows of the stop and of the poles across the street
function castShadows() {
	const [stopX, stopY] = ground(-1.1, stopAt).map(Math.round);
	return [
		[...row(0), far.x, far.y, ...ground(0.3, 38)],
		castFrom(stopX, stopY, 3, 320 - stopX),
		...[10, 22].map(down => {
			const [x, y] = ground(1.05, down).map(Math.round);
			return castFrom(x, y, 1, 320 - x);
		})
	];
}

//the park on the square, into which the road and its wires disappear, its trees lit on the left and hazy with distance
function paintPark(context) {
	const random = seeded(132);
	for (const [x, y, wide, tall] of [[264, 96, 12, 10], [309, 94, 16, 12], [276, 90, 9, 13], [297, 89, 10, 14], [288, 96, 8, 7]]) {
		ellipse(context, x, y, wide, tall, '#8a7c44');
		ellipse(context, x - Math.round(wide / 4), y - Math.round(tall / 4), Math.round(wide * 0.6), Math.round(tall * 0.6), '#aa9448');
	}

	for (let leaf = 0; leaf < 130; leaf++) {
		const x = 256 + random() * 64;
		rect(context, Math.round(x), Math.round(80 + random() * 22), 2, 1, autumn[leaf % 4]);
	}
	rect(context, 252, 101, 68, 4, '#4a6234');
	rect(context, 252, 101, 68, 1, '#7c9450');
	rect(context, 284, 98, 8, 7, '#6a6858');
	rect(context, 284, 98, 1, 7, '#9a9478');
}

//asphalt with its patches between two kerbs, paler where it runs away into the haze, grass with lime trees along it,
//and the cobbled pavement before the houses
function paintRoad(context, width, height) {
	const strip = (from, to, low, high) => [...ground(from, low), ...ground(to, low), ...ground(to, high), ...ground(from, high)],
		random = seeded(26);

	blend(context, 0, far.y, width, height - far.y, ['#aca292', '#928674', '#7e7262'], 16);
	paintShaded(context, strip(0.95, 2.3, 1, 96), ['#bcb09c', '#aea08a', '#9e907c'], 12);
	for (let y = far.y + 4; y < height;) {
		const down = y - far.y,
			size = 2 + down / 22;

		for (let x = random() * -size; x < far.x - down; x += size)
			rect(context, Math.round(x), Math.round(y), Math.max(1, Math.round(size) - 1), Math.max(1, Math.round(size * 0.7) - 1),
				['#c2b298', '#ccbca0', '#b4a48a'][Math.floor(random() * 3)]);

		y += Math.max(1, Math.round(size * 0.7));
	}

	paintShaded(context, strip(-1, 0.95, 0, 96), ['#9a96a0', '#74727a', '#5c5b64', '#4c4b56'], 16);
	for (const [from, to, low, high] of [[-0.8, -0.2, 62, 74], [0.1, 0.7, 40, 47], [-0.5, 0, 28, 32], [0.2, 0.5, 78, 90]])
		polygon(context, strip(from, to, low, high), fade('#2a2838', 0.22));

	for (const [down, long] of [[8, 3], [16, 5], [28, 8], [46, 13], [74, 20]])
		polygon(context, strip(-0.04, 0, down, down + long), '#d0ccc0');

	ellipse(context, 256, 168, 7, 2, '#34343a');
	ellipse(context, 256, 167, 6, 1, '#84828a');
	track(context, [ground(-1, 3), ground(-1, 96)], '#ccc6b8', 2);
	track(context, [ground(-0.97, 3), ground(-0.97, 96)], '#4a484e', 1);
	track(context, [ground(0.95, 3), ground(0.95, 60)], '#d4cebe', 1);

	paintShaded(context, strip(-1.65, -1.12, 6, 36), ['#7c944c', '#5a7a3c'], 8);
	paintShaded(context, strip(1.05, 1.5, 6, 40), ['#8ca450', '#6a8a40'], 8);
}

//a lime tree turning yellow, lit on the left, or all in the shade of the houses
function paintTree(context, across, down, size, shaded) {
	const [x, y] = ground(across, down).map(Math.round),
		random = seeded(size * 7),
		top = y - Math.round(size * 2.6),
		[trunk, body, light, dark] = shaded ? ['#3a3030', '#7c6c44', '#a08c50', '#56563c'] : ['#4a3a2a', '#b08430', '#e8b850', '#6e6a2c'];

	rect(context, x - 1, top, Math.max(1, Math.round(size / 6)), y - top, trunk);
	ellipse(context, x, top, size, Math.round(size * 1.15), body);
	for (let leaf = 0; leaf < size * 4; leaf++) {
		const angle = random() * Math.PI * 2,
			away = Math.sqrt(random()) * size;

		rect(context, Math.round(x + Math.cos(angle) * away), Math.round(top + Math.sin(angle) * away * 1.1), 2, 1,
			Math.cos(angle) * away < size * 0.2 && leaf % 3 ? light : dark);
	}
}

//the rows on both sides up to the square, the farthest first; the school is the long grey one under the red roof.
//The fronts across the street face the sun; those on this side, with their roofs, are in shade
function paintFarHouses(context, width, height) {
	const inShade = [];
	for (const [surface, from, to, tall, wall, shade, roof, floors, columns] of [
		[row, 2.65, 6.4, 1.3, '#a8a8a4', '#9a9a98', '#b0482c', 3, 11],
		[row, 1.7, 2.4, 1.12, '#b89c80', '#a88c70', '#8e4438', 2, 3],
		[row, 1, 1.7, 1.22, '#a4ac94', '#949c86', '#7a5448', 2, 3],
		[otherRow, 4.4, 6.4, 1.1, '#e0cca0', '#d4c09a', '#b8643e', 2, 4],
		[otherRow, 3.3, 4.4, 1.25, '#d8b4a0', '#ccaa98', '#a85040', 3, 3],
		[otherRow, 2.1, 3.3, 1.12, '#ecd09c', '#e0c294', '#bc6040', 2, 4]
	]) {
		const lit = surface === otherRow;
		shadeOn(context, surface, from, to, 0, tall, lit ? [shade, wall] : [wall, shade], 8, true);
		paintOn(context, surface, from, to, tall, tall + 0.24, roof);
		paintOn(context, surface, from, to, tall - 0.04, tall, lit ? '#f8ecd0' : '#d4ccb8');
		paintOn(context, surface, from, to, tall - 0.08, tall - 0.04, fade(shadow, 0.2));
		paintOn(context, surface, from, to, 0, 0.1, '#7c7670');
		paintOn(context, surface, from, from + 0.04, 0, tall, lit ? '#f8e4bc' : shade);
		for (let floor = 0; floor < floors; floor++) {
			for (let index = 0; index < columns; index++) {
				const start = from + (to - from) * (index + 0.3) / columns,
					low = 0.2 + floor * (tall - 0.12) / floors,
					high = low + (tall - 0.3) / floors * 0.6;

				paintOn(context, surface, start, start + (to - from) * 0.42 / columns, low, high, '#48546c');
				if (lit)
					paintOn(context, surface, start, start + (to - from) * 0.42 / columns, (low + high) / 2, high, '#8a9cb8');
			}
		}

		if (!lit)
			inShade.push(outline(surface, from, to, 0, tall + 0.24));
	}

	paintShadows(context, width, height, inShade, '#2a2a58', 0.32);
	paintTree(context, -1.4, 11, 5, true);
	paintTree(context, -1.4, 22, 8, true);
	paintCar(context, 27, '#8a4834');
	paintCar(context, 41, '#4c6080');
	paintTree(context, 1.25, 14, 6);
	paintTree(context, 1.25, 25, 9);
}

//a car parked with all its wheels on the pavement, as the trolleybus needs the whole lane; it faces the camera, in the shade of the houses
function paintCar(context, down, color) {
	const [middle, foot] = ground(-1.36, down).map(Math.round),
		wide = Math.round(down * 0.46),
		tall = Math.round(down * 0.4),
		half = Math.round(tall / 2),
		left = middle - Math.round(wide / 2),
		light = Math.max(2, Math.round(wide / 6));

	rect(context, left - 1, foot - 1, wide + 2, 2, '#3a3840');
	rect(context, left + 1, foot - 3, light, 3, '#1a1a1a');
	rect(context, left + wide - 1 - light, foot - 3, light, 3, '#1a1a1a');
	rect(context, left + 2, foot - tall, wide - 4, half, color);
	rect(context, left + 3, foot - tall + 1, wide - 6, half - 2, '#3a465a');
	rect(context, left + 3, foot - tall + 1, wide - 6, 1, '#6a7894');
	rect(context, left, foot - tall + half, wide, tall - half - 2, color);
	rect(context, left, foot - tall + half, wide, 1, '#ffffff30');
	rect(context, left + 1, foot - half, light, 2, '#d8d4c0');
	rect(context, left + wide - 1 - light, foot - half, light, 2, '#d8d4c0');
	rect(context, left, foot - 3, wide, 1, '#9498a4');
	rect(context, middle - 2, foot - 4, 4, 1, '#d0d0d8');
}

//beside the house: a wall with a green gate, and the pear tree behind it, both facing the sun
function paintGarden(context) {
	const random = seeded(3);
	rect(context, 7, 96, 3, 50, '#4a3a2a');
	rect(context, 7, 96, 1, 50, '#8a6a48');
	for (const [x, y, wide, tall] of [[5, 84, 18, 22], [0, 100, 12, 16], [13, 104, 10, 12]]) {
		ellipse(context, x, y, wide, tall, '#7a8034');
		ellipse(context, x - Math.round(wide / 4), y - Math.round(tall / 4), Math.round(wide * 0.6), Math.round(tall * 0.6), '#9c9c40');
	}

	for (let leaf = 0; leaf < 60; leaf++)
		rect(context, Math.floor(random() * 20), Math.floor(64 + random() * 50), 2, 1, leaf % 3 ? '#e0c050' : '#586824');

	blend(context, 0, 136, 20, 36, ['#d8c4a0', '#c4b08c', '#a8987c'], 8);
	rect(context, 0, 134, 20, 3, '#a45a44');
	rect(context, 0, 134, 20, 1, '#d08868');
	rect(context, 0, 137, 20, 2, fade(shadow, 0.3));
	rect(context, 1, 136, 14, 36, '#3c5c44');
	for (let x = 2; x < 14; x += 3) {
		rect(context, x, 137, 2, 34, '#5c8460');
		rect(context, x, 137, 1, 34, '#7ca478');
	}

	rect(context, 1, 136, 14, 3, fade(shadow, 0.3));
	rect(context, 1, 144, 14, 2, '#2c4434');
	rect(context, 1, 162, 14, 2, '#2c4434');
	rect(context, 12, 152, 2, 3, '#e8c858');
}

//the old lady's house: the gable to us and the front along the street, clean, kept and as ordinary as they come.
//The gable faces the sun; the front, with its door, windows and bell, is in shade
function paintHouse(context) {
	const [cornerX, foot] = row(0),
		eaves = Math.round(row(0, 1)[1]);

	//the gable with its attic window
	paintShaded(context, [18, foot, 18, eaves, 31, -6, cornerX, eaves, cornerX, foot], ['#f8e0b0', '#eed4a4', '#dcc094'], 12);
	glow(context, 24, 60, 30, 50, '#f8dcac', 0.3, 12);
	rect(context, 18, foot - 14, 26, 14, '#a89a84');
	for (let y = foot - 13; y < foot - 2; y += 5) {
		for (let x = 19 + y % 2 * 3; x < 42; x += 6) {
			rect(context, x, y, 5, 4, '#c0b29a');
			rect(context, x, y, 5, 1, '#d8cab0');
		}
	}
	rect(context, 26, 18, 11, 17, '#fcf0d8');
	rect(context, 28, 20, 7, 13, '#48546c');
	rect(context, 28, 20, 3, 6, '#8a9cb8');
	rect(context, 31, 20, 1, 13, '#fcf0d8');
	rect(context, 28, 26, 7, 1, '#fcf0d8');
	rect(context, 37, 19, 1, 17, fade(shadow, 0.25));
	track(context, [[15, eaves + 4], [31, -7], [46, eaves]], '#9a4a30', 3);
	track(context, [[14, eaves + 3], [30, -8]], '#d08060', 1);
	track(context, [[17, eaves + 6], [31, -4], [44, eaves + 2]], fade(shadow, 0.3), 1);
	polygon(context, [27, 70, 33, 72, 32, 84, 25, 80], '#b87458');
	for (const y of [73, 77, 81])
		rect(context, 26, y, 6, 1, fade('#5a2814', 0.3));

	//the roof with its tiles and the chimney, whose near side catches the sun
	paintOn(context, row, 0.74, 0.86, 1.1, 1.34, '#7c4a40');
	paintOn(context, row, 0.74, 0.765, 1.1, 1.34, '#c47858');
	paintOn(context, row, 0.72, 0.88, 1.33, 1.37, '#5c3c38');
	paintOn(context, row, 0.72, 0.88, 1.36, 1.37, '#b07058');
	shadeOn(context, row, 0, 1, 1, 1.22, ['#844842', '#96564a'], 8, true);
	for (let up = 1.05; up < 1.22; up += 0.045)
		paintOn(context, row, 0, 1, up, up + 0.012, fade('#3a1418', 0.35));
	paintOn(context, row, 0, 1, 1.205, 1.22, '#c87858');

	//plaster, the stone base, a band between the floors and the gutter, with the sun on the corner
	shadeOn(context, row, 0, 1, 0, 1, ['#a89aa2', '#b4a6a6', '#c0b2aa'], 16, true);
	shadeOn(context, row, 0, 1, 0, 0.11, ['#6c6870', '#7c7678'], 8, true);
	paintOn(context, row, 0, 1, 0.11, 0.125, '#9c94a0');
	paintOn(context, row, 0, 1, 0.5, 0.53, '#ccc2c8');
	paintOn(context, row, 0, 1, 0.49, 0.5, fade(shadow, 0.3));
	paintOn(context, row, 0, 1, 0.94, 0.97, '#ccc2c8');
	paintOn(context, row, 0, 1, 0.9, 0.94, fade(shadow, 0.2));
	paintOn(context, row, 0, 1.01, 0.975, 1.005, '#4c5a5c');
	paintOn(context, row, 0.97, 0.995, 0, 0.98, '#4c5a5c');
	paintOn(context, row, 0.005, 0.02, 0.11, 0.94, '#ccc2c8');
	paintOn(context, row, 0, 0.005, 0, 1, '#f8e0b8');
	paintOn(context, row, 0.7, 0.76, 0.14, 0.2, '#8a5a50');

	for (const [from, low] of [[0.09, 0.62], [0.45, 0.62], [0.76, 0.62], [0.45, 0.2], [0.76, 0.2]])
		paintWindow(context, from, low, from === 0.45 && low > 0.5);

	//the frame of the door, the step, the mat, and a scraper for muddy boots
	paintOn(context, row, 0.075, 0.295, 0, 0.45, '#ccc2c8');
	paintOn(context, row, 0.065, 0.305, 0.45, 0.48, '#a098a0');
	const [x1, y1] = row(0.06),
		[x2, y2] = row(0.31);

	polygon(context, [x1, y1 - 3, x2, y2 - 3, x2 + 2, y2 + 2, x1 + 2, y1 + 3], '#a49ea8');
	polygon(context, [x1 + 2, y1 + 2, x2 + 2, y2 + 1, x2 + 2, y2 + 4, x1 + 2, y1 + 6], '#5c5866');
	polygon(context, [x1 + 6, y1 + 6, x2 - 3, y2 + 5, x2 + 1, y2 + 9, x1 + 10, y1 + 11], '#6c3838');
	track(context, [[x1 + 10, y1 + 8], [x2 - 2, y2 + 7]], '#b08c64', 1);
	track(context, [[x2 + 7, y2 + 1], [x2 + 7, y2 - 4], [x2 + 12, y2 - 5], [x2 + 12, y2]], '#2a2a34', 1);

	//the bell: a brass button in a cover crocheted in the round, with a frill
	const [bellX, bellY] = row(0.34, 0.28).map(Math.round);
	ellipse(context, bellX, bellY, 4, 5, '#b8608e');
	for (const [dx, dy] of [[-4, 0], [-3, -4], [0, -5], [3, -4], [4, 0], [3, 4], [0, 5], [-3, 4]])
		rect(context, bellX + dx, bellY + dy, 1, 1, '#e8dce8');

	ellipse(context, bellX, bellY, 2, 3, '#e0d0e0');
	rect(context, bellX - 1, bellY - 1, 2, 2, '#b08830');
}

//a window with lace and a box of geraniums, all in the shade. Behind the drawn curtains of one of them somebody is playing at games
function paintWindow(context, from, low, dark) {
	const paint = (a, b, down, up, color) => paintOn(context, row, from + a, from + b, low + down, low + up, color);

	paint(-0.02, 0.18, -0.02, 0.25, '#ccc2c8');
	shadeOn(context, row, from, from + 0.16, low, low + 0.23, dark ? ['#20283c', '#283048'] : ['#6c7894', '#3c4660', '#2c3448'], 8);
	if (dark) {
		paint(0, 0.07, 0, 0.23, '#4c3858');
		paint(0.09, 0.16, 0, 0.23, '#4c3858');
		for (const fold of [0.02, 0.045, 0.11, 0.135])
			paint(fold, fold + 0.008, 0, 0.23, '#382844');
	}
	else {
		//lace: a valance in points and two sides gathered back
		paint(0, 0.16, 0.16, 0.23, '#d8d8e0');
		for (let point = 0; point < 0.16; point += 0.04)
			paint(point, point + 0.02, 0.14, 0.16, '#d8d8e0');

		paint(0, 0.045, 0, 0.16, '#c4c6d2');
		paint(0.115, 0.16, 0, 0.16, '#c4c6d2');
		for (const fold of [0.015, 0.03, 0.13, 0.145])
			paint(fold, fold + 0.006, 0, 0.16, fade('#5a5c78', 0.3));
	}

	paint(0.075, 0.085, 0, 0.23, '#ccc2c8');
	paint(0, 0.16, 0.21, 0.23, fade(shadow, 0.25));
	paint(-0.02, 0.18, -0.07, -0.015, '#5a3c34');
	paint(-0.02, 0.18, -0.025, -0.015, '#7c5a48');
	const random = seeded(Math.round(from * 100 + low * 10));
	for (let flower = 0; flower < 26; flower++) {
		const [x, y] = row(from - 0.015 + random() * 0.18, low - 0.01 + random() * 0.05).map(Math.round);
		rect(context, x, y, 2, 2, flower % 5 < 2 ? '#3c6434' : flower % 5 < 4 ? '#b82c3c' : '#d85060');
	}
}

//varnished wood, a pane with lace, and a brass handle, in the shade of the front
function paintDoor(context) {
	paintOn(context, row, 0.1, 0.27, 0.02, 0.42, '#5c3c30');
	paintOn(context, row, 0.12, 0.25, 0.2, 0.39, '#42281e');
	paintOn(context, row, 0.13, 0.24, 0.21, 0.38, '#c0c0cc');
	paintOn(context, row, 0.13, 0.24, 0.355, 0.38, '#a4a6b8');
	for (const along of [0.15, 0.185, 0.22])
		paintOn(context, row, along - 0.008, along + 0.008, 0.28, 0.32, '#7c8496');

	for (const along of [0.12, 0.195]) {
		paintOn(context, row, along, along + 0.055, 0.05, 0.16, '#42281e');
		paintOn(context, row, along + 0.01, along + 0.05, 0.06, 0.15, '#74503a');
	}
	paintOn(context, row, 0.25, 0.262, 0.175, 0.205, '#c8a850');
	paintOn(context, row, 0.1, 0.105, 0.02, 0.42, '#8a6450');
}

//the hall behind the old lady: warm light, flowered wallpaper, and a picture of the grandson from when he still went out
function paintHall(context) {
	paintOn(context, row, 0.1, 0.27, 0.02, 0.42, '#e8b868');
	paintOn(context, row, 0.1, 0.27, 0.36, 0.42, '#f4d890');
	const random = seeded(5);
	for (let flower = 0; flower < 16; flower++) {
		const [x, y] = row(0.11 + random() * 0.14, 0.15 + random() * 0.24).map(Math.round);
		rect(context, x, y, 1, 1, flower % 2 ? '#c86848' : '#7c8c48');
	}

	paintOn(context, row, 0.1, 0.27, 0.02, 0.07, '#8c5434');
	paintOn(context, row, 0.2, 0.25, 0.29, 0.38, '#6c4020');
	paintOn(context, row, 0.208, 0.242, 0.3, 0.37, '#c8d4d8');
	const [x, y] = row(0.225, 0.33).map(Math.round);
	rect(context, x - 1, y - 1, 2, 2, '#d8a080');
	rect(context, x - 1, y + 1, 3, 2, '#3c64a8');
	paintOn(context, row, 0.1, 0.12, 0.02, 0.42, '#5c3c30');
}

//a bench under the windows, with a cushion like the cover of the bell, in the shade of the front
function paintBench(context) {
	const seat = (along, up, out = 0) => {
		const [x, y] = row(along, up);
		return [x + out * 0.6, y + out];
	};

	for (const along of [0.5, 0.86]) {
		const [x, y] = seat(along, 0, 7);
		rect(context, Math.round(x), Math.round(y) - 9, 2, 9, '#2a3032');
	}
	for (const up of [0.13, 0.17])
		polygon(context, [...seat(0.47, up), ...seat(0.9, up), ...seat(0.9, up + 0.025), ...seat(0.47, up + 0.025)], '#4c6450');

	polygon(context, [...seat(0.47, 0.09), ...seat(0.9, 0.09), ...seat(0.9, 0.09, 7), ...seat(0.47, 0.09, 7)], '#5a7458');
	track(context, [seat(0.47, 0.09, 7), seat(0.9, 0.09, 7)], '#384a38', 1);
	polygon(context, [...seat(0.53, 0.1, 1), ...seat(0.64, 0.1, 1), ...seat(0.64, 0.1, 5), ...seat(0.53, 0.1, 5)], '#a85c88');
	polygon(context, [...seat(0.53, 0.1, 1), ...seat(0.64, 0.1, 1), ...seat(0.64, 0.1, 2), ...seat(0.53, 0.1, 2)], '#c888ac');
}

//the poles along the kerbs and the two pairs of wires of the trolleybus, which meet over the park
function paintPoles(context) {
	for (const [across, down] of [[-1.12, 10], [1.05, 10], [-1.12, 22], [1.05, 22]])
		paintPole(context, across, down);

	for (const across of [-0.54, -0.34, 0.34, 0.54])
		track(context, [[far.x, far.y - 6], [far.x + across * 101, far.y - 101 * 1.03]], '#2a2c30', 1);
}

//a pole with its arm to the wires; returns where it stands and its top
function paintPole(context, across, down) {
	const [x, y] = ground(across, down).map(Math.round),
		top = Math.round(far.y - down * 1.2),
		thick = Math.max(1, Math.round(down / 22)),
		[overX, overY] = [far.x + (across < 0 ? -0.34 : 0.54) * down, far.y - down * 1.03];

	rect(context, x, top, thick, y - top, '#3c5048');
	if (thick > 1)
		rect(context, x, top, 1, y - top, '#7c9484');
	rect(context, x - 1, y - Math.round(down / 5), thick + 2, Math.round(down / 5), '#2c3c36');
	track(context, [[x, top + 1], [overX, overY - 1]], '#3c4044', 1);
	return { x, top };
}

//the near pole with a lamp, and on it the stop of the 132: its plate and a timetable behind glass
function paintStop(context) {
	const { x, top } = paintPole(context, -1.1, stopAt);
	track(context, [[x, top + 12], [x - 9, top + 8]], '#3c5048', 1);
	polygon(context, [x - 14, top + 8, x - 6, top + 8, x - 7, top + 11, x - 13, top + 11], '#2c3c36');
	rect(context, x - 12, top + 11, 5, 1, '#f0ecd0');

	rect(context, x - 21, 92, 21, 24, '#24282c');
	rect(context, x - 20, 93, 19, 22, '#f0ecdc');
	rect(context, x - 20, 93, 19, 11, '#b02c28');

	//a trolleybus on the plate, with its poles up
	rect(context, x - 16, 97, 11, 5, '#f0ecdc');
	rect(context, x - 15, 98, 9, 2, '#b02c28');
	for (const part of [14, 8])
		rect(context, x - part, 102, 2, 1, '#f0ecdc');

	track(context, [[x - 9, 96], [x - 5, 94]], '#f0ecdc', 1);
	paintLineNumber(context, x - 16, 107, '#181818');

	rect(context, x - 4, 127, 11, 15, '#24282c');
	rect(context, x - 3, 128, 9, 13, '#f4f4ec');
	rect(context, x - 3, 128, 9, 2, '#b02c28');
	for (let line = 0; line < 4; line++)
		rect(context, x - 2, 132 + line * 2, 5 + line % 2 * 2, 1, '#8890a0');
}

//how far away the 132 is, as on the square, except that here the one from the square brakes, waits at the stop and starts again
function distanceOf(time) {
	const brakes = 1200,
		waits = 2600,
		stops = 9000 * (1 - (95 / stopAt - 0.5) / 11),
		since = time % trolleybusEvery - (stops - brakes / 2);

	if (!trolleybusComing(time) || since < 0)
		return trolleybusDistance(time, 0.5);

	let late;
	if (since < brakes)
		late = -brakes / 2 * (1 - since / brakes) ** 2;
	else if (since < brakes + waits)
		late = 0;
	else if (since < brakes * 2 + waits)
		late = brakes / 2 * ((since - brakes - waits) / brakes) ** 2;
	else
		late = since - brakes * 1.5 - waits;

	return trolleybusDistance(trolleybusEvery + stops + late, 0.5);
}

//the 132 on its way between the square and the rest of Brno; near the camera it drives on under the edge of the screen
function drawTrolleybus(context, time) {
	const coming = trolleybusComing(time),
		down = 95 / distanceOf(time),
		size = Math.min(100, down);

	paintTrolleybus(context, far.x + (coming ? -0.44 : 0.44) * size, Math.round(far.y + down),
		Math.max(3, Math.round(size * 0.64)), coming);
}

//smoke, a game behind drawn curtains, a cat asleep among the geraniums, a neighbourly look from behind the lace, and sparrows on the gutter
function paintLife(context, time, g) {
	const [chimneyX, chimneyY] = row(0.8, 1.37);
	paintChimneySmoke(context, time, chimneyX, chimneyY - 1, '#e8e8e4');

	//he has just been shot again
	const flicker = Math.floor(time / 140) * 7 % 11;
	paintOn(context, row, 0.52, 0.54, 0.62, 0.85, ['#60a0f0', '#4070c8', '#70d080', '#f0a050'][flicker % 4]);
	if (flicker > 7)
		paintOn(context, row, 0.505, 0.555, 0.62, 0.85, '#80b0ff50');

	const [catX, catY] = row(0.82, 0.21).map(Math.round),
		breath = time % 3000 < 1500 ? 0 : 1;

	ellipse(context, catX, catY - 1, 5, 2 + breath, '#a8662e');
	rect(context, catX - 6, catY - 3, 4, 4, '#a8662e');
	rect(context, catX - 6, catY - 4, 1, 1, '#a8662e');
	rect(context, catX - 3, catY - 4, 1, 1, '#a8662e');
	rect(context, catX, catY - 3 - breath, 1, 3, '#744020');
	rect(context, catX + 3, catY - 2, 1, 3, '#744020');
	rect(context, catX - 5, catY - 1, 2, 1, '#4c2810');

	if (!atHome(g) && time % 8000 > 6200) {
		paintOn(context, row, 0.49, 0.53, 0.21, 0.35, '#3a4460');
		const [x, y] = row(0.505, 0.31).map(Math.round);
		rect(context, x, y, 3, 4, '#c89c88');
		rect(context, x, y - 2, 4, 2, '#d0d0d8');
		rect(context, x + 1, y + 1, 1, 1, '#202020');
	}

	if (g.flag('raining'))
		return;

	for (const [index, along] of [0.38, 0.44, 0.63, 0.9].entries()) {
		const hop = Math.floor(time / (700 + index * 230)) % 5,
			[x, y] = row(along + (hop === 1 ? 0.012 : 0), 1).map(Math.round);

		rect(context, x, y - 3 - (hop === 1 ? 1 : 0), 3, 2, '#6c5040');
		rect(context, x + (index % 2 ? 2 : -1), y - 4 + (hop === 3 ? 1 : 0), 2, 2, '#4c3428');
		rect(context, x + 1, y - 1, 1, 1, '#2c2420');
	}
}
