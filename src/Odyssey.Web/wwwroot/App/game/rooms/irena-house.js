import { dither, ellipse, gradient, polygon, rect, seeded } from '../../engine/paint.js';
import { sideExit } from '../brno.js';
import { dimmed, paintIrena } from '../irena.js';
import { track } from '../maps.js';
import { area, paintOn, plane } from '../view.js';

//the house is seen square on from its gate, beyond the fence and the front garden
const front = plane(92, 140, 106, 250, 140, 106),
	fence = 158, //the foot of the fence
	gate = [158, 194],
	leaves = ['#8a5a28', '#b0742c', '#c8983c'],
	calls = g => g.flag('irenaCalls');

//Irena's family house by Skalka: ring, and she calls down that it's open
export default {
	name: 'Irena\'s house',
	music: 'prague',
	//the pavement, and through the gate the path up to the porch
	walkArea: [0, 163, 162, 163, 162, 150, 156, 143, 208, 143, 206, 149, 190, 150, 190, 163, 320, 163, 320, 192, 0, 192],
	scaling: { top: 143, topScale: 0.85, bottom: 192, bottomScale: 1.02 },
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 176, y: 147, dir: 'S', sound: 'door' }
	},
	objects: [
		{
			id: 'life',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'fence',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: fence + 2,
			draw: paintFence
		},
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'house',
			name: 'Family house',
			x: 88,
			y: 4,
			width: 166,
			height: 80,
			look: g => g.say('An ordinary family house. A garden gnome, a satellite dish, and adventure posters in the upstairs window.')
		},
		{
			id: 'door',
			name: 'Door',
			...area(front, 0.45, 0.59, 0.03, 0.43),
			walkTo: { x: 176, y: 146, dir: 'N' },
			look: g => g.say('The front door.'),
			interact: async g => {
				if (!g.flag('irenaOpen')) {
					g.sound('locked');
					await g.say('Locked. There is a bell.');
					return;
				}

				await g.goTo('irenaRoom', 'door');
			}
		},
		{
			id: 'bell',
			name: 'Bell',
			...area(front, 0.655, 0.715, 0.16, 0.31),
			walkTo: { x: 200, y: 146, dir: 'N' },
			look: g => g.say('A bell. No name on it.'),
			interact: ring
		}
	]
};

async function ring(g) {
	g.sound('doorbell');
	await g.say('(ring)');
	await g.wait(800);
	g.setFlag('irenaCalls', { since: g.time });
	await g.say('irena', 'It\'s open! Upstairs, the door with the posters!');
	g.setFlag('irenaCalls', null);
	g.setFlag('irenaOpen');
	await g.goTo('irenaRoom', 'door');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 110, ['#8ca0bc', '#acb8c8', '#ccd0d0']);
	for (const [x, y, wide] of [[40, 16, 34], [286, 26, 30], [80, 40, 18]])
		ellipse(context, x, y, wide, 3, '#c4ccd8', '#acb8c8', 0.4);

	paintSkalka(context);
	paintGarden(context, width);
	paintHouse(context);
	paintPorch(context);
	paintStreet(context, width, height);
}

//the neighbourhood: blocks of flats in the haze, and nearer family houses with a garage
function paintSkalka(context) {
	for (const [x, y, wide, color, shade] of [[0, 56, 40, '#b4bcc4', '#a4acb8'], [46, 64, 26, '#b8c0c8', '#a8b0bc'],
		[262, 50, 30, '#b4bcc4', '#a4acb8'], [298, 60, 22, '#b8c0c8', '#a8b0bc']]) {
		rect(context, x, y, wide, 110 - y, color);
		for (let row = y + 3; row < 106; row += 5) {
			for (let column = x + 2; column < x + wide - 2; column += 4)
				rect(context, column, row, 2, 2, shade);
		}
	}

	const random = seeded(50);
	dither(context, 0, 110, 320, 20, '#7c7a58', '#6c6c4c', 0.4);
	for (let x = -4; x < 324; x += 9)
		ellipse(context, x, 108 + random() * 4, 8, 7 + random() * 5, '#7c7a58', '#8c8058', 0.4);

	//the neighbours on both sides
	for (const [x, wall, shade, roof] of [[8, '#c8b490', '#b8a480', '#7c4838'], [272, '#b4bcac', '#a4ac9c', '#6c4c44']]) {
		polygon(context, [x - 4, 84, x + 10, 64, x + 46, 64, x + 60, 84], roof);
		rect(context, x + 38, 56, 5, 10, '#8c5c4c');
		dither(context, x, 84, 56, 46, wall, shade, 0.3);
		rect(context, x, 124, 56, 6, '#8c8880');
		rect(context, x, 84, 56, 1, shade);
		for (const [left, top] of [[6, 92], [24, 92], [42, 92], [6, 110], [24, 110]]) {
			rect(context, x + left - 1, top - 1, 11, 11, '#e8e4d8');
			rect(context, x + left, top, 9, 9, '#4c5c74');
			rect(context, x + left, top, 2, 9, '#d8d8d4');
			rect(context, x + left + 7, top, 2, 9, '#d8d8d4');
		}
	}

	rect(context, 62, 104, 26, 26, '#a8a498');
	rect(context, 60, 102, 30, 3, '#6c6860');
	rect(context, 65, 109, 20, 21, '#5c7c68');
	for (let x = 68; x < 85; x += 4)
		rect(context, x, 109, 1, 21, '#4c6858');
}

//the lawn with the last leaves, a bare apple tree, the roses in sacks for the winter, a pond with the gnome, and the path of slabs
function paintGarden(context, width) {
	const random = seeded(7);
	dither(context, 0, 128, width, fence - 126, '#6c8c4c', '#5c7c40', 0.35);
	for (let tuft = 0; tuft < 120; tuft++)
		rect(context, Math.floor(random() * width), Math.floor(130 + random() * 27), 1, 2, tuft % 2 ? '#7c9c58' : '#4c6c34');

	for (let leaf = 0; leaf < 70; leaf++) {
		const x = leaf % 3 ? 256 + random() * 62 : random() * width;
		rect(context, Math.floor(x), Math.floor(134 + random() * 22), 2, 1, leaves[leaf % 3]);
	}

	//the hedges towards the neighbours
	for (const x of [0, 254])
		dither(context, x, 126, 66, 7, '#4c6038', '#5c7044', 0.4);

	const branch = (points, size) => track(context, points, '#54402c', size);
	branch([[286, 150], [287, 130], [284, 112]], 4);
	branch([[287, 130], [298, 114], [306, 96]], 2);
	branch([[285, 122], [272, 108], [264, 92]], 2);
	branch([[284, 112], [288, 96], [285, 80]], 2);
	for (const twig of [[[298, 114], [310, 110]], [[302, 106], [298, 92]], [[272, 108], [262, 108]], [[268, 100], [274, 86]],
		[[287, 98], [296, 86]], [[286, 92], [278, 80]], [[306, 96], [314, 88]], [[264, 92], [258, 84]]])
		branch(twig, 1);

	for (const [x, y, color] of [[309, 111, '#c03828'], [262, 109, '#c03828'], [297, 92, '#c8983c'], [275, 87, '#c8983c'], [313, 89, '#b0742c']])
		rect(context, x, y, color === '#c03828' ? 3 : 2, color === '#c03828' ? 3 : 1, color);

	//the pond, and the gnome who fishes in it by lantern light
	ellipse(context, 34, 149, 18, 5, '#a09c90');
	ellipse(context, 34, 149, 15, 3, '#486888', '#5c7c98', 0.3);
	for (const [x, y] of [[18, 148], [27, 153], [42, 152], [50, 148], [30, 144]])
		rect(context, x, y, 4, 2, '#b8b4a8');

	track(context, [[59, 144], [48, 133], [40, 136]], '#6c4828', 1);
	rect(context, 40, 136, 1, 12, '#d8d8d8');
	rect(context, 39, 147, 3, 2, '#e03030');
	polygon(context, [59, 136, 64, 122, 69, 136], '#d02c24');
	rect(context, 60, 136, 8, 5, '#ecc098');
	rect(context, 61, 137, 1, 1, '#202020');
	rect(context, 60, 139, 8, 4, '#f4f4f0');
	rect(context, 59, 142, 10, 7, '#3460b8');
	rect(context, 59, 146, 10, 1, '#2c2418');
	rect(context, 58, 143, 2, 3, '#ecc098');
	rect(context, 60, 149, 8, 4, '#5c4028');
	rect(context, 71, 143, 4, 1, '#2c2c30');
	rect(context, 70, 144, 6, 7, '#2c2c30');
	rect(context, 71, 145, 4, 5, '#f8d868');

	//the path from the gate and the slabs in front of the porch
	polygon(context, [154, 142, 210, 142, 208, 149, 192, 150, 194, fence + 2, 158, fence + 2, 160, 150, 156, 149], '#a8a498');
	for (const y of [145, 149, 154])
		rect(context, y < 149 ? 155 : 159, y, y < 149 ? 54 : 34, 1, '#888478');

	for (const [x, y, tall] of [[166, 142, 3], [180, 142, 3], [196, 142, 3], [172, 146, 3], [188, 146, 3],
		[167, 150, 4], [184, 150, 4], [176, 155, 5]])
		rect(context, x, y, 1, tall, '#888478');
}

//rough plaster over a stone base, a tiled roof with a chimney and the dish, and the windows of everybody who lives here
function paintHouse(context) {
	const paint = (from, to, low, high, color, ditherColor, amount) => paintOn(context, front, from, to, low, high, color, ditherColor, amount),
		random = seeded(19);

	//the roof, the chimney on its near slope and the dish on its mast, with a cable down to the gutter
	polygon(context, [84, 37, 108, 10, 234, 10, 258, 37], '#8c4030');
	for (let y = 13; y < 36; y += 4) {
		const part = (y - 10) / 27;
		rect(context, Math.round(108 - 24 * part), y, Math.round(126 + 48 * part), 1, '#6c3024');
		for (let x = 108 - 24 * part + y % 8; x < 234 + 24 * part; x += 8)
			rect(context, Math.round(x), y + 1, 1, 3, '#7c3828');
	}
	rect(context, 107, 8, 128, 3, '#a85440');
	track(context, [[108, 10], [84, 37]], '#a85440', 2);
	track(context, [[234, 10], [258, 37]], '#a85440', 2);

	rect(context, 124, 6, 12, 16, '#9c6450');
	rect(context, 133, 6, 3, 16, '#7c4838');
	for (let y = 10; y < 20; y += 4)
		rect(context, 124, y, 12, 1, '#b88070');

	rect(context, 122, 5, 16, 2, '#b0a898');
	rect(context, 123, 21, 14, 2, '#787c80');

	rect(context, 214, 10, 2, 18, '#6c7078');
	rect(context, 210, 26, 10, 2, '#4c5058');
	track(context, [[215, 24], [219, 31], [219, 37]], '#24242c', 1);
	ellipse(context, 215, 13, 8, 8, '#8c9098');
	ellipse(context, 217, 13, 7, 8, '#e4e8ec');
	ellipse(context, 218, 13, 5, 6, '#b4bac4', '#c8ccd4', 0.4);
	track(context, [[218, 20], [226, 14]], '#4c5058', 1);
	track(context, [[219, 6], [226, 13]], '#6c7078', 1);
	rect(context, 224, 11, 4, 4, '#303438');

	//the plaster with its grains, the base, the gutter and the downpipe
	paint(0, 1, 0, 1, '#c4bca8', '#b8b09c', 0.35);
	for (let grain = 0; grain < 260; grain++)
		rect(context, Math.floor(93 + random() * 156), Math.floor(38 + random() * 92), 1, 1, grain % 2 ? '#d4ccb8' : '#a8a08c');

	paint(0, 1, 0, 0.09, '#8c887c', '#7c786c', 0.4);
	for (let x = 95; x < 248; x += 11)
		rect(context, x, 131 + x % 2 * 4, 8, 1, '#a09c90');

	rect(context, 92, 37, 158, 3, '#9c9484');
	rect(context, 84, 35, 174, 3, '#78888c');
	rect(context, 84, 35, 174, 1, '#a4b4b8');
	rect(context, 245, 38, 2, 101, '#78888c');

	//a window with a white frame, its sill, and between the curtains the colour of the room
	const paintWindow = (x, y, wide, tall, glass, curtain) => {
		rect(context, x - 2, y - 2, wide + 4, tall + 4, '#f0ece0');
		rect(context, x, y, wide, tall, glass);
		if (curtain) {
			rect(context, x, y, wide, 3, curtain);
			rect(context, x, y, Math.round(wide / 5), tall, curtain);
			rect(context, x + wide - Math.round(wide / 5), y, Math.round(wide / 5), tall, curtain);
		}
		rect(context, x - 3, y + tall + 1, wide + 6, 2, '#a09888');
	};

	//the balcony with its door, a deck chair folded for the winter and a clothes horse
	rect(context, 112, 48, 22, 42, '#f0ece0');
	rect(context, 114, 50, 18, 40, '#485870');
	rect(context, 114, 50, 4, 40, '#d8dce0');
	rect(context, 128, 50, 4, 40, '#d8dce0');
	rect(context, 122, 50, 2, 40, '#f0ece0');
	track(context, [[138, 89], [142, 66]], '#a8743c', 2);
	rect(context, 141, 68, 4, 18, '#d87838');
	rect(context, 143, 68, 1, 18, '#f0e8d0');
	rect(context, 100, 89, 52, 4, '#a8a498');
	rect(context, 100, 93, 52, 1, '#787468');
	for (let x = 101; x < 152; x += 4)
		rect(context, x, 74, 1, 15, '#4c5c54');

	rect(context, 100, 73, 52, 2, '#4c5c54');

	//the bathroom between them, the kitchen with its plants and pans, and the parlour with its blue light of a television
	paintWindow(168, 54, 13, 14, '#b8c8cc');
	dither(context, 168, 54, 13, 14, '#b8c8cc', '#d4dce0', 0.5);
	paintWindow(104, 100, 34, 22, '#d8b878');
	rect(context, 104, 100, 34, 4, '#e8e4dc');
	for (let x = 104; x < 138; x += 4)
		rect(context, x, 104, 2, 1, '#e8e4dc');

	for (const [x, color] of [[111, '#8c9098'], [117, '#b06c38'], [124, '#8c9098']]) {
		rect(context, x, 106, 1, 3, '#4c4034');
		rect(context, x - 1, 109, 4, 3, color);
	}

	rect(context, 120, 100, 2, 22, '#f0ece0');
	for (const [x, color] of [[106, '#4c7c3c'], [114, '#588848'], [126, '#4c7c3c'], [132, '#6c9450']]) {
		rect(context, x, 119, 4, 3, '#a85838');
		ellipse(context, x + 2, 117, 3, 3, color);
	}
	paintWindow(217, 100, 26, 22, '#485870', '#c8b89c');
	rect(context, 229, 100, 2, 22, '#f0ece0');

	paintRoom(context, paintWindow);

	//the roses along the wall, wrapped in sacking and tied round
	for (const [x, tall] of [[98, 13], [109, 11], [120, 14], [131, 12], [142, 11], [222, 13], [233, 11]]) {
		polygon(context, [x, 142, x + 8, 142, x + 6, 142 - tall, x + 2, 142 - tall], '#a88c5c', '#947848', 0.4);
		rect(context, x + 1, 142 - Math.round(tall / 2), 6, 1, '#5c4828');
		track(context, [[x + 3, 142 - tall], [x + 1, 138 - tall]], '#4c5c34', 1);
		track(context, [[x + 5, 142 - tall], [x + 7, 139 - tall]], '#4c5c34', 1);
	}
}

//Irena's room through her window: the posters of her adventures on the wall, a ship under the moon and a man with a hat and a whip,
//and the lamp over her desk
function paintRoom(context, paintWindow) {
	paintWindow(198, 50, 36, 28, '#d8b890');
	rect(context, 201, 52, 11, 15, '#f4f0e0');
	rect(context, 202, 53, 9, 13, '#1c2c64');
	rect(context, 207, 54, 3, 3, '#f4f0b0');
	rect(context, 202, 63, 9, 3, '#2c5c8c');
	polygon(context, [203, 62, 210, 62, 209, 64, 204, 64], '#100c14');
	rect(context, 206, 56, 1, 6, '#100c14');
	rect(context, 204, 57, 2, 4, '#c8ccd8');
	rect(context, 207, 58, 2, 3, '#c8ccd8');

	rect(context, 219, 52, 11, 15, '#f4f0e0');
	rect(context, 220, 53, 9, 13, '#d87830');
	rect(context, 220, 53, 9, 3, '#f0c048');
	rect(context, 223, 57, 4, 2, '#3c2414');
	rect(context, 222, 59, 6, 1, '#3c2414');
	rect(context, 223, 60, 3, 2, '#e0a878');
	rect(context, 222, 62, 5, 4, '#5c3c20');
	track(context, [[227, 62], [228, 59]], '#24140c', 1);

	rect(context, 231, 60, 1, 12, '#34343c');
	polygon(context, [225, 69, 231, 59, 233, 61, 229, 71], '#c03038');
	rect(context, 215, 50, 2, 28, '#f0ece0');
}

//the glazed porch: a flat roof on white posts, panes on both sides of the door, a step with a mat, the shoes left outside,
//and the bell over a name plate that nobody has filled in
function paintPorch(context) {
	const glass = (x, wide) => {
		rect(context, x, 98, wide, 36, '#6c8494');
		polygon(context, [x + 1, 112, x + wide - 1, 102, x + wide - 1, 107, x + 1, 117], '#94a8b4');
		rect(context, x, 115, wide, 1, '#f0ece0');
	};

	rect(context, 150, 94, 56, 44, '#f0ece0');
	glass(153, 8);
	glass(190, 6);
	rect(context, 163, 96, 24, 42, '#6c4426');
	rect(context, 165, 98, 20, 24, '#54341c');
	rect(context, 166, 99, 18, 22, '#a8b8bc');
	dither(context, 166, 99, 18, 22, '#a8b8bc', '#8ca0a8', 0.5);
	rect(context, 174, 99, 1, 22, '#54341c');
	rect(context, 166, 109, 18, 1, '#54341c');
	rect(context, 166, 125, 18, 9, '#7c5230');
	rect(context, 184, 119, 2, 4, '#d8b850');

	rect(context, 146, 88, 64, 5, '#8c8c88');
	rect(context, 146, 88, 64, 1, '#b0b0ac');
	rect(context, 146, 93, 64, 2, '#5c5c58');

	rect(context, 158, 137, 34, 5, '#b4b0a4');
	rect(context, 158, 141, 34, 1, '#7c786c');
	rect(context, 166, 138, 18, 2, '#4c5c48');
	for (const [x, color] of [[151, '#8c5c34'], [155, '#8c5c34'], [192, '#c03868'], [196, '#c03868']]) {
		rect(context, x, 139, 3, 3, color);
		rect(context, x, 141, 3, 1, '#f0f0f0');
	}

	rect(context, 197, 108, 7, 13, '#d8d4c8');
	rect(context, 197, 120, 7, 1, '#9c988c');
	rect(context, 199, 110, 3, 3, '#c02c24');
	rect(context, 198, 115, 5, 3, '#fcfcf4');
}

//the pavement of concrete tiles with its kerb, and a strip of the road
function paintStreet(context, width, height) {
	dither(context, 0, fence + 2, width, 34, '#a09c94', '#96928a', 0.3);
	for (const [index, y] of [160, 166, 174, 183].entries()) {
		const size = 15 + index * 3;
		rect(context, 0, y, width, 1, '#848078');
		for (let x = index % 2 * 8; x < width; x += size)
			rect(context, x, y, 1, [6, 8, 9, 9][index], '#848078');
	}

	rect(context, 0, 192, width, 3, '#c0bcb0');
	rect(context, 0, 195, width, 1, '#4c4a48');
	dither(context, 0, 196, width, height - 196, '#5c5c60', '#545458', 0.4);
	const random = seeded(21);
	for (let leaf = 0; leaf < 34; leaf++)
		rect(context, Math.floor(random() * width), Math.floor(leaf % 2 ? 162 + random() * 28 : 190 + random() * 4), 2, 1, leaves[leaf % 3]);
}

//the low wire fence on its concrete base, the open gate between its posts with the letter box, and the dustbins on the pavement
function paintFence(context) {
	const low = fence - 4;
	for (const [from, to] of [[0, gate[0] - 6], [gate[1] + 6, 320]]) {
		context.globalAlpha = 0.6;
		for (let x = from - 16; x < to; x += 4) {
			for (let step = 0; step < 16; step++) {
				if (x + step >= from && x + step < to)
					rect(context, x + step, low - 16 + step, 1, 1, '#4c7058');
				if (x + 15 - step >= from && x + 15 - step < to)
					rect(context, x + 15 - step, low - 16 + step, 1, 1, '#4c7058');
			}
		}

		context.globalAlpha = 1;
		rect(context, from, low - 17, to - from, 1, '#3c5c48');
		rect(context, from, low, to - from, 6, '#a8a498');
		rect(context, from, low, to - from, 1, '#c4c0b4');
		for (let x = from + 22; x < to; x += 44)
			rect(context, x, low - 19, 2, 19, '#3c5c48');
	}

	//the gate stands open, its wing seen edge on
	polygon(context, [gate[0], low - 14, gate[0] + 5, low - 19, gate[0] + 5, low - 4, gate[0], low + 4], '#3c5c48');
	polygon(context, [gate[0] + 1, low - 11, gate[0] + 4, low - 14, gate[0] + 4, low - 6, gate[0] + 1, low], '#6c8c4c');
	for (const x of [gate[0] - 7, gate[1]]) {
		rect(context, x, low - 22, 7, 28, '#b8b4a8');
		rect(context, x + 5, low - 22, 2, 28, '#98948a');
		rect(context, x - 1, low - 24, 9, 3, '#8c887c');
	}

	rect(context, gate[1] + 8, low - 15, 13, 11, '#3c68a0');
	rect(context, gate[1] + 8, low - 15, 13, 2, '#5c88c0');
	rect(context, gate[1] + 10, low - 11, 9, 1, '#182c48');
	rect(context, gate[1] + 12, low - 12, 6, 2, '#f4f4ec');

	for (const x of [240, 255]) {
		rect(context, x - 1, 165, 15, 2, '#00000040');
		rect(context, x, 146, 12, 20, '#8c9094');
		rect(context, x, 146, 3, 20, '#a8acb0');
		rect(context, x - 1, 143, 14, 3, '#74787c');
		rect(context, x + 4, 141, 4, 2, '#54585c');
		for (const y of [151, 158])
			rect(context, x, y, 12, 1, '#6c7074');
	}
}

//smoke, Irena in her window with the light of her screen on the ceiling, a cat on the gate post, and the neighbour with the rake
function paintLife(context, time, g) {
	for (let puff = 0; puff < 4; puff++) {
		const age = (time / 3800 + puff / 4) % 1;
		context.globalAlpha = 0.5 * (1 - age);
		ellipse(context, Math.round(130 - age * 44), Math.round(4 - age * 5), Math.round(2 + age * 5), Math.round(1 + age * 2), '#e8e8e8');
	}

	context.globalAlpha = 1;
	if (calls(g))
		paintCalling(context, time - calls(g).since);
	else
		paintTyping(context, time);

	const screen = ['#88b0e8', '#98c0e0', '#7ca0e0'][Math.floor(time / 430) * 5 % 3];
	for (const [x, y, wide, tall] of [[198, 50, 17, 1], [217, 50, 17, 1]])
		rect(context, x, y, wide, tall, screen);

	paintCat(context, time);
	paintNeighbour(context, time);
}

//she types beside her window, and now and then gets up, comes to it and looks out at the leaves
function paintTyping(context, time) {
	const round = time % 18000,
		stands = round > 13000,
		rising = Math.min(1, Math.max(0, round - 13000) / 500, (18000 - round) / 500),
		top = stands ? Math.round(59 - rising * 6) : 59;

	context.save();
	context.translate(197, top);
	paintIrena(context, stands && rising === 1 ? 'S' : 'E', false, dimmed, 78 - top + 1);
	if (!stands) {
		const key = round % 2600 < 1900 ? Math.floor(time / 130) % 2 : 0;
		rect(context, 8, 15, 8, 2, dimmed.P);
		rect(context, 16, 15 + key, 2, 2, dimmed.S);
	}
	context.restore();
	paintSill(context);
}

//the window's bar and sill in front of whoever is behind them, and the back of the monitor
function paintSill(context) {
	rect(context, 215, 50, 2, 28, '#f0ece0');
	rect(context, 219, 69, 8, 9, '#b8b0a0');
	rect(context, 219, 69, 8, 1, '#d8d0c0');
	rect(context, 217, 70, 2, 8, '#90a8c0');
	rect(context, 196, 78, 40, 2, '#f0ece0');
	rect(context, 195, 79, 42, 2, '#a09888');
}

//Irena in the open window, a hand on the sill, waving and calling down
function paintCalling(context, elapsed) {
	const wave = Math.floor(elapsed / 220) % 2;
	rect(context, 198, 50, 17, 28, '#b89068');
	polygon(context, [196, 48, 190, 45, 190, 82, 196, 79], '#f0ece0');
	polygon(context, [195, 51, 191, 49, 191, 78, 195, 76], '#7c98b0');

	context.save();
	context.translate(197, 55);
	paintIrena(context, 'S', Math.floor(elapsed / 160) % 2 === 1, undefined, 24);
	context.restore();
	paintSill(context);

	rect(context, 200, 76, 9, 3, '#683088');
	rect(context, 197, 76, 4, 2, '#f8d0ac');
	rect(context, 209, 70, 5, 3, '#8c4cb0');
	rect(context, 212, 63, 2, 8, '#8c4cb0');
	rect(context, 211 + wave, 59, 3, 4, '#f8d0ac');
}

function paintCat(context, time) {
	const x = gate[0] - 8,
		y = fence - 28,
		tail = Math.floor(time / 800) % 3;

	rect(context, x + 1, y - 6, 6, 6, '#34302c');
	rect(context, x + 4, y - 10, 5, 5, '#34302c');
	rect(context, x + 4, y - 11, 1, 1, '#34302c');
	rect(context, x + 8, y - 11, 1, 1, '#34302c');
	rect(context, x + 5, y - 3, 2, 3, '#f0ece4');
	rect(context, x - 1 + tail % 2, y - 1, 1, 5 + tail, '#34302c');
	if (time % 4600 > 250) {
		rect(context, x + 5, y - 8, 1, 1, '#c8d040');
		rect(context, x + 7, y - 8, 1, 1, '#c8d040');
	}
}

//the neighbour drags his leaves together behind the hedge and leans on the rake when his back has had enough
function paintNeighbour(context, time) {
	const rests = time % 11000 > 8200,
		pull = rests ? 0 : [0, 2, 5, 3][Math.floor(time / 350) % 4],
		x = 40;

	rect(context, x - 2, 118, 7, 13, '#34485c');
	rect(context, x - 3, 106, 9, 13, '#5c7048');
	rect(context, x - 1, 99, 6, 7, '#e0a880');
	rect(context, x - 2, 97, 8, 3, '#3c4c68');
	rect(context, x - 3, 100, 3, 1, '#3c4c68');
	if (rests) {
		rect(context, x - 8, 104, 1, 26, '#a87840');
		rect(context, x - 8, 108, 8, 2, '#4c6038');
		rect(context, x - 9, 107, 3, 3, '#e0a880');
	}
	else {
		track(context, [[x + 3, 106], [x - 20 + pull, 129]], '#a87840', 1);
		rect(context, x - 7 + Math.round(pull / 2), 111, 8, 2, '#4c6038');
		rect(context, x - 7 + Math.round(pull / 2), 113, 3, 2, '#e0a880');
		rect(context, x - 23 + pull, 129, 6, 1, '#6c7078');
	}

	ellipse(context, x - 12, 131, 8, 3, '#b0742c', '#c8983c', 0.4);
	dither(context, 0, 130, 66, 4, '#4c6038', '#5c7044', 0.4);
}
