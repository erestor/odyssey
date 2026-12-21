import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { sideExit } from '../brno.js';
import { dimmed, paintIrena } from '../irena.js';
import { area, paintChimneySmoke, paintShaded, paintShadows, plane, shadeOn } from '../view.js';

//the house is seen square on from its gate, beyond the fence and the front garden
const front = plane(92, 140, 106, 250, 140, 106),
	fence = 158, //the foot of the fence
	gate = [158, 194],
	stretches = [[0, gate[0] - 6], [gate[1] + 6, 320]], //of the fence on both sides of the gate
	leaves = ['#8a5a28', '#b0742c', '#c8983c'],
	frame = '#f4f0e4', //the white of the window frames in the sun
	shadow = '#263050', //what the shadows of the low morning sun lean to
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
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'fence',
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

//The light: the clear autumn afternoon going to evening of the other streets, with the sun low on the left behind the camera. It warms
//the front of the house, more on its left, and throws the shadows of the porch, the balcony, the chimney, the dish, the roses, the fence
//and the dustbins to the right. The blocks of Skalka stand in the haze; the kitchen, the television and Irena's lamp are lit inside.
//A clear autumn morning, the morning after the arrest: the sun is still low on the right, over the roofs of Skalka, its light pale and
//cool except where it falls straight; a mist lies over the neighbourhood and the lawn, and the long blue shadows fall to the left
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 112, ['#6c8cc0', '#94b0d4', '#bccce0', '#e0e0dc', '#f4e8cc'], 40);
	glow(context, width, 100, 160, 56, '#fff4d8', 0.75, 14);
	for (const [x, y, length] of [[14, 14, 56], [262, 24, 50], [64, 40, 32], [286, 44, 30]])
		paintWisp(context, x, y, length);

	paintSkalka(context, width);
	paintGarden(context, width);
	paintMist(context, width, 128, 158, 0.25);
	paintHouse(context, width, height);
	paintPorch(context);
	paintStreet(context, width, height);
	finish(context, width, height, { light: '#f8f0dc', shade: '#22304c', tone: 0.18, vignette: 0.3, colors: 192 });
}

//a thin morning cloud, grey-blue, with its belly lit by the sun low on the right
function paintWisp(context, x, y, length) {
	const half = Math.round(length / 2);
	ellipse(context, x + half, y + 1, half, 3, '#fff0dc');
	ellipse(context, x + half - 3, y - 1, half - 4, 3, '#c4cce0');
	ellipse(context, x + Math.round(length * 0.35), y - 2, Math.round(half / 2), 2, '#d4dae8');
}

//the morning mist between two heights, thickest in the middle
function paintMist(context, width, top, bottom, strength) {
	for (let y = top; y < bottom; y++)
		rect(context, 0, y, width, 1, fade('#e8ecf0', strength * Math.sin((y - top) / (bottom - top) * Math.PI)));
}

//the neighbourhood: blocks of flats in the mist, and nearer family houses with a garage, their fronts in the sun
function paintSkalka(context, width) {
	for (const [x, y, wide, side] of [[0, 56, 40, 3], [46, 64, 26, 2], [262, 50, 30, -3], [298, 60, 22, -2]]) {
		blend(context, x, y, wide, 110 - y, ['#d0d4dc', '#bcc4d0', '#b0b8c8'], 10);
		rect(context, x, y, wide, 1, fade('#fff0d8', 0.5));
		for (let row = y + 3; row < 106; row += 5) {
			for (let column = x + 2; column < x + wide - 2; column += 4)
				rect(context, column, row, 2, 2, fade('#4a5878', 0.3));
		}

		//the side the camera sees: in the sun on the blocks left of it, in shadow on the others
		if (side > 0)
			rect(context, x + wide, y + 1, side, 109 - y, '#e0dcd4');
		else
			rect(context, x + side, y + 1, -side, 109 - y, '#a0a8bc');
	}

	const random = seeded(50);
	blend(context, 0, 110, 320, 20, ['#8c9078', '#747c5c', '#5c6c48'], 10);
	for (let x = -4; x < 324; x += 9) {
		const y = Math.round(108 + random() * 4),
			tall = Math.round(7 + random() * 5);

		ellipse(context, x, y, 8, tall, ['#8c8458', '#a08048', '#7c7c58'][(x + 4) / 9 % 3]);
		ellipse(context, x + 2, y - Math.round(tall / 3), 5, Math.round(tall / 2), fade('#f8e8c0', 0.22));
	}

	paintMist(context, width, 84, 130, 0.55);

	//the neighbours on both sides, with the shadow of the eaves on their fronts
	for (const [x, wall, roof] of [[8, ['#ecdcbc', '#d4c4a4'], ['#a8604c', '#80483c']],
		[272, ['#e0e0d0', '#c4c8b8'], ['#9c6454', '#6c4a44']]]) {
		paintShaded(context, [x - 4, 84, x + 10, 64, x + 46, 64, x + 60, 84], roof, 8);
		for (let y = 68; y < 84; y += 4)
			rect(context, x - 4 + Math.round((84 - y) * 0.7), y, 64 - Math.round((84 - y) * 1.4), 1, fade('#3a1410', 0.3));

		track(context, [[x + 60, 84], [x + 46, 64]], fade('#f8d8b0', 0.5), 1);
		rect(context, x + 38, 56, 5, 10, '#a86c54');
		rect(context, x + 38, 56, 2, 10, '#6c4038');
		rect(context, x + 35, 62, 3, 4, fade(shadow, 0.3));
		blend(context, x, 84, 56, 46, wall, 8);
		rect(context, x, 84, 56, 3, fade(shadow, 0.3));
		rect(context, x, 124, 56, 6, '#a09888');
		rect(context, x, 124, 56, 1, '#c8bca4');
		for (const [left, top] of [[6, 92], [24, 92], [42, 92], [6, 110], [24, 110]]) {
			rect(context, x + left - 1, top - 1, 11, 11, frame);
			blend(context, x + left, top, 9, 9, ['#4c5c80', '#8494b4'], 6);
			rect(context, x + left, top, 2, 9, fade('#f8f4ec', 0.7));
			rect(context, x + left + 7, top, 2, 9, fade('#f8f4ec', 0.7));
			rect(context, x + left - 2, top, 1, 11, fade(shadow, 0.2));
		}
	}

	blend(context, 62, 104, 26, 26, ['#d0c4ac', '#b8ae9a'], 6);
	rect(context, 60, 102, 30, 3, '#7c766c');
	rect(context, 60, 102, 30, 1, '#c8bca4');
	rect(context, 62, 105, 26, 2, fade(shadow, 0.3));
	blend(context, 65, 109, 20, 21, ['#4c6c5c', '#6c8c74'], 6);
	for (let x = 68; x < 85; x += 4)
		rect(context, x, 109, 1, 21, fade('#1c2c24', 0.35));
}

//the lawn with the last leaves, a bare apple tree, the roses in sacks for the winter, a pond with the gnome, and the path of slabs
function paintGarden(context, width) {
	const random = seeded(7);
	blend(context, 0, 128, width, fence - 126, ['#80987c', '#6c8a5c', '#587a48'], 10);
	for (let tuft = 0; tuft < 120; tuft++)
		rect(context, Math.floor(random() * width), Math.floor(130 + random() * 27), 1, 2, fade(tuft % 2 ? '#c8d8c4' : '#3c5c3c', 0.6));

	for (let leaf = 0; leaf < 70; leaf++) {
		const x = leaf % 3 ? 256 + random() * 62 : random() * width;
		rect(context, Math.floor(x), Math.floor(134 + random() * 22), 2, 1, leaves[leaf % 3]);
	}

	//the hedges towards the neighbours, the sun on their tops
	for (const x of [0, 254]) {
		blend(context, x, 126, 66, 7, ['#6c7c48', '#4c6038', '#3c5030'], 6);
		for (let leaf = 0; leaf < 30; leaf++)
			rect(context, x + Math.floor(random() * 66), 126 + Math.floor(random() * 3), 1, 1, fade('#e0e4b8', 0.5));
	}

	//the apple tree, lit along its right
	const branch = (points, size) => {
		track(context, points, '#54402c', size);
		if (size > 1)
			track(context, points.map(([x, y]) => [x + Math.floor(size / 2), y]), fade('#f0d0a0', 0.55), 1);
	};

	branch([[286, 150], [287, 130], [284, 112]], 4);
	branch([[287, 130], [298, 114], [306, 96]], 2);
	branch([[285, 122], [272, 108], [264, 92]], 2);
	branch([[284, 112], [288, 96], [285, 80]], 2);
	for (const twig of [[[298, 114], [310, 110]], [[302, 106], [298, 92]], [[272, 108], [262, 108]], [[268, 100], [274, 86]],
		[[287, 98], [296, 86]], [[286, 92], [278, 80]], [[306, 96], [314, 88]], [[264, 92], [258, 84]]])
		branch(twig, 1);

	for (const [x, y, color] of [[309, 111, '#c03828'], [262, 109, '#c03828'], [297, 92, '#c8983c'], [275, 87, '#c8983c'],
		[313, 89, '#b0742c']]) {
		rect(context, x, y, color === '#c03828' ? 3 : 2, color === '#c03828' ? 3 : 1, color);
		rect(context, x + (color === '#c03828' ? 2 : 1), y, 1, 1, fade('#fff0d0', 0.5));
	}

	//the pond with the sky in it, and the gnome who fishes in it by lantern light, with his shadow to the left
	ellipse(context, 34, 149, 18, 5, '#b8b0a4');
	ellipse(context, 34, 149, 15, 3, '#7c98b8');
	ellipse(context, 32, 148, 11, 2, '#b0c4d8');
	for (const [x, y, wide] of [[24, 148, 7], [36, 150, 4]])
		rect(context, x, y, wide, 1, fade('#e8ecf0', 0.5));

	for (const [x, y] of [[18, 148], [27, 153], [42, 152], [50, 148], [30, 144]]) {
		rect(context, x, y, 4, 2, '#c8bca8');
		rect(context, x, y, 4, 1, '#ece0c8');
	}

	ellipse(context, 56, 152, 9, 2, fade(shadow, 0.3));
	glow(context, 73, 147, 8, 6, '#f8e080', 0.3, 10);
	track(context, [[59, 144], [48, 133], [40, 136]], '#6c4828', 1);
	rect(context, 40, 136, 1, 12, '#d8d8d8');
	rect(context, 39, 147, 3, 2, '#e03030');
	polygon(context, [59, 136, 64, 122, 69, 136], '#d02c24');
	track(context, [[68, 135], [64, 123]], fade('#f8b090', 0.6), 1);
	rect(context, 60, 136, 8, 5, '#ecc098');
	rect(context, 61, 137, 1, 1, '#202020');
	rect(context, 60, 139, 8, 4, '#f4f4f0');
	rect(context, 59, 142, 10, 7, '#3460b8');
	rect(context, 59, 146, 10, 1, '#2c2418');
	rect(context, 58, 143, 2, 3, '#ecc098');
	rect(context, 60, 149, 8, 4, '#5c4028');
	rect(context, 59, 136, 3, 17, fade(shadow, 0.25));
	rect(context, 71, 143, 4, 1, '#2c2c30');
	rect(context, 70, 144, 6, 7, '#2c2c30');
	rect(context, 71, 145, 4, 5, '#f8d868');
	rect(context, 72, 146, 2, 2, '#fff8d0');

	//the path from the gate and the slabs in front of the porch
	paintShaded(context, [154, 142, 210, 142, 208, 149, 192, 150, 194, fence + 2, 158, fence + 2, 160, 150, 156, 149],
		['#c8c0b0', '#b4ac9c'], 8);

	for (const y of [145, 149, 154]) {
		rect(context, y < 149 ? 155 : 159, y, y < 149 ? 54 : 34, 1, fade('#4a4038', 0.4));
		rect(context, y < 149 ? 155 : 159, y + 1, y < 149 ? 54 : 34, 1, fade('#f8e8c8', 0.25));
	}

	for (const [x, y, tall] of [[166, 142, 3], [180, 142, 3], [196, 142, 3], [172, 146, 3], [188, 146, 3],
		[167, 150, 4], [184, 150, 4], [176, 155, 5]])
		rect(context, x, y, 1, tall, fade('#4a4038', 0.4));
}

//rough plaster over a stone base, a tiled roof with a chimney and the dish, and the windows of everybody who lives here
function paintHouse(context, width, height) {
	const random = seeded(19);

	//the roof, lit along its right verge, the chimney on its near slope and the dish on its mast with a cable down to the gutter,
	//and the shadows they throw to the left
	paintShaded(context, [84, 37, 108, 10, 234, 10, 258, 37], ['#9c4c40', '#b45a44', '#cc6c50'], 12, true);
	for (let y = 13; y < 36; y += 4) {
		const part = (y - 10) / 27;
		rect(context, Math.round(108 - 24 * part), y, Math.round(126 + 48 * part), 1, fade('#3a1410', 0.45));
		rect(context, Math.round(108 - 24 * part), y + 1, Math.round(126 + 48 * part), 1, fade('#f8b080', 0.18));
		for (let x = 108 - 24 * part + y % 8; x < 234 + 24 * part; x += 8)
			rect(context, Math.round(x), y + 1, 1, 3, fade('#3a1410', 0.25));
	}

	rect(context, 107, 8, 128, 3, '#b85c44');
	rect(context, 107, 8, 128, 1, '#f0a070');
	track(context, [[108, 10], [84, 37]], '#7c3a2e', 2);
	track(context, [[234, 10], [258, 37]], '#f0a47c', 2);
	paintShadows(context, width, height, [[124, 10, 114, 10, 110, 22, 123, 22], [214, 28, 212, 28, 204, 18, 206, 18],
		[206, 8, 198, 10, 194, 20, 202, 24]], shadow, 0.3);

	rect(context, 124, 6, 12, 16, '#b47058');
	rect(context, 134, 6, 2, 16, '#e0a080');
	rect(context, 124, 6, 3, 16, '#6c3c30');
	for (let y = 10; y < 20; y += 4)
		rect(context, 124, y, 12, 1, fade('#3a1410', 0.3));

	rect(context, 122, 5, 16, 2, '#d0c4b0');
	rect(context, 122, 5, 16, 1, '#f0e4cc');
	rect(context, 123, 7, 13, 1, fade(shadow, 0.4));
	rect(context, 123, 21, 14, 2, '#787c80');

	rect(context, 214, 10, 2, 18, '#7c8088');
	rect(context, 214, 10, 1, 18, '#c8ccd0');
	rect(context, 210, 26, 10, 2, '#4c5058');
	track(context, [[215, 24], [219, 31], [219, 37]], '#24242c', 1);
	ellipse(context, 215, 13, 8, 8, '#8c9098');
	ellipse(context, 217, 13, 7, 8, '#f0f0ec');
	ellipse(context, 218, 13, 5, 6, '#c4c8cc');
	ellipse(context, 219, 14, 3, 4, '#acb0b8');
	track(context, [[218, 20], [226, 14]], '#4c5058', 1);
	track(context, [[219, 6], [226, 13]], '#6c7078', 1);
	rect(context, 224, 11, 4, 4, '#303438');
	rect(context, 224, 11, 4, 1, '#8c9098');

	//the plaster in the sun, cooler on the left and warmer towards the sun on the right, with its grains, the base, the gutter with
	//the shadow of the eaves under it, and the downpipe
	shadeOn(context, front, 0, 1, 0, 1, ['#dcd4c0', '#e8dcc0', '#f4e0b8'], 16, true);
	clipped(context, [[92, 34, 158, 106]], () => glow(context, 232, 60, 90, 60, '#fff0d0', 0.2, 12));
	for (let grain = 0; grain < 260; grain++)
		rect(context, Math.floor(93 + random() * 156), Math.floor(38 + random() * 92), 1, 1, grain % 2 ? '#fff4dc80' : '#6a544040');

	shadeOn(context, front, 0, 1, 0, 0.09, ['#aca08a', '#948a7a'], 6);
	rect(context, 92, 130, 158, 1, '#d8c8a8');
	for (let x = 95; x < 248; x += 11) {
		rect(context, x, 131 + x % 2 * 4, 8, 1, fade('#f0e0c0', 0.3));
		rect(context, x, 132 + x % 2 * 4, 8, 1, fade('#3a3028', 0.25));
	}

	rect(context, 92, 37, 158, 3, '#b0a088');
	rect(context, 84, 35, 174, 3, '#8c9c9c');
	rect(context, 84, 35, 174, 1, '#e0e4d8');
	rect(context, 92, 40, 158, 6, fade(shadow, 0.16));
	rect(context, 92, 40, 158, 2, fade(shadow, 0.16));
	rect(context, 243, 39, 2, 100, fade(shadow, 0.25));
	rect(context, 245, 38, 2, 101, '#7c8c90');
	rect(context, 246, 38, 1, 101, '#c8d4d0');

	//a window with a white frame and its sill, which throw their shadow to the left and down, and between the curtains
	//the colour of the room
	const paintWindow = (x, y, wide, tall, glass, curtain) => {
		rect(context, x - 4, y, 2, tall + 3, fade(shadow, 0.2));
		rect(context, x - 2, y - 2, wide + 4, tall + 4, frame);
		blend(context, x, y, wide, tall, glass, 8);
		if (curtain) {
			rect(context, x, y, wide, 3, curtain);
			rect(context, x, y, Math.round(wide / 5), tall, curtain);
			rect(context, x + wide - Math.round(wide / 5), y, Math.round(wide / 5), tall, curtain);
		}
		rect(context, x, y, wide, 1, fade(shadow, 0.3));
		rect(context, x + wide - 1, y, 1, tall, fade(shadow, 0.2));
		rect(context, x - 3, y + tall + 1, wide + 6, 2, '#b4ac9c');
		rect(context, x - 3, y + tall + 1, wide + 6, 1, '#f0e8d4');
		rect(context, x - 4, y + tall + 3, wide + 6, 2, fade(shadow, 0.2));
	};

	//the balcony with its door, a deck chair folded for the winter and a clothes horse, and their shadows on the wall
	rect(context, 112, 48, 22, 42, frame);
	blend(context, 114, 50, 18, 40, ['#5c7094', '#90a4c4'], 8);
	rect(context, 114, 50, 4, 40, fade('#f8f8f0', 0.7));
	rect(context, 128, 50, 4, 40, fade('#f8f8f0', 0.7));
	rect(context, 122, 50, 2, 40, frame);
	rect(context, 114, 50, 18, 1, fade(shadow, 0.3));
	track(context, [[138, 89], [142, 66]], '#a8743c', 2);
	rect(context, 141, 68, 4, 18, '#e08040');
	rect(context, 144, 68, 1, 18, '#f8b070');
	rect(context, 142, 68, 1, 18, '#f0e8d0');
	const railing = [[96, 76, 149, 76, 149, 78, 96, 78], [110, 50, 112, 50, 112, 89, 110, 89], [137, 69, 139, 69, 139, 89, 137, 89],
		[148, 94, 100, 94, 100, 89, 96, 91, 96, 98, 144, 98]];

	for (let x = 101; x < 152; x += 4)
		railing.push([x - 3, 78, x - 2, 78, x - 2, 89, x - 3, 89]);

	paintShadows(context, width, height, railing, shadow, 0.25);
	rect(context, 100, 89, 52, 4, '#b8ac98');
	rect(context, 100, 89, 52, 1, '#e8dcc4');
	rect(context, 100, 93, 52, 1, '#6c6458');
	for (let x = 101; x < 152; x += 4)
		rect(context, x, 74, 1, 15, '#4c5c54');

	rect(context, 100, 73, 52, 2, '#4c5c54');
	rect(context, 100, 73, 52, 1, '#a0b098');

	//the bathroom between them, the kitchen with its plants and pans, and the parlour with its blue light of a television
	paintWindow(168, 54, 13, 14, ['#e0e8e4', '#b8c4cc']);
	paintWindow(104, 100, 34, 22, ['#f0c880', '#d8a464']);
	rect(context, 104, 100, 34, 4, fade('#fff8e8', 0.8));
	for (let x = 104; x < 138; x += 4)
		rect(context, x, 104, 2, 1, fade('#fff8e8', 0.8));

	for (const [x, color] of [[111, '#8c9098'], [117, '#b06c38'], [124, '#8c9098']]) {
		rect(context, x, 106, 1, 3, '#4c4034');
		rect(context, x - 1, 109, 4, 3, color);
	}

	rect(context, 120, 100, 2, 22, frame);
	for (const [x, color] of [[106, '#4c7c3c'], [114, '#588848'], [126, '#4c7c3c'], [132, '#6c9450']]) {
		rect(context, x, 119, 4, 3, '#b86040');
		ellipse(context, x + 2, 117, 3, 3, color);
		rect(context, x, 115, 2, 2, fade('#f8e8a8', 0.35));
	}
	paintWindow(217, 100, 26, 22, ['#2c3858', '#4a5c84'], '#d0c0a0');
	glow(context, 230, 112, 7, 6, '#a0c0f0', 0.35, 10);
	rect(context, 229, 100, 2, 22, frame);

	paintRoom(context, paintWindow);

	//the roses along the wall, wrapped in sacking and tied round, with their shadows to the left
	const roses = [[98, 13], [109, 11], [120, 14], [131, 12], [142, 11], [222, 13], [233, 11]];
	paintShadows(context, width, height, roses.map(([x, tall]) => [x + 1, 142, x - 3, 141, x - 1, 144 - tall, x + 2, 142 - tall]),
		shadow, 0.25);

	for (const [x, tall] of roses) {
		paintShaded(context, [x, 142, x + 8, 142, x + 6, 142 - tall, x + 2, 142 - tall], ['#84683e', '#ac8c58', '#d8b478'], 6, true);
		rect(context, x + 1, 142 - Math.round(tall / 2), 6, 1, '#5c4828');
		track(context, [[x + 3, 142 - tall], [x + 1, 138 - tall]], '#4c5c34', 1);
		track(context, [[x + 5, 142 - tall], [x + 7, 139 - tall]], '#4c5c34', 1);
	}
}

//Irena's room through her window, lit by her lamp: the posters of her adventures on the wall, a ship under the moon and a man with
//a hat and a whip, and the lamp over her desk
function paintRoom(context, paintWindow) {
	paintWindow(198, 50, 36, 28, ['#f0d0a0', '#d8a874']);
	glow(context, 228, 68, 10, 8, '#fff0c0', 0.5, 10);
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
	rect(context, 215, 50, 2, 28, frame);
}

//the glazed porch: a flat roof on white posts, panes on both sides of the door, a step with a mat, the shoes left outside,
//and the bell over a name plate that nobody has filled in; the porch and its roof throw their shadow on the front to the left
function paintPorch(context) {
	const glass = (x, wide) => {
		blend(context, x, 98, wide, 36, ['#4c5c80', '#7c90a8'], 8);
		polygon(context, [x + 1, 112, x + wide - 1, 102, x + wide - 1, 107, x + 1, 117], fade('#f0f4f8', 0.35));
		rect(context, x, 115, wide, 1, frame);
	};

	polygon(context, [150, 95, 140, 95, 140, 100, 144, 101, 144, 138, 150, 138], fade(shadow, 0.3));
	blend(context, 150, 94, 56, 44, [frame, '#ecdcc0'], 8);
	glass(153, 8);
	glass(190, 6);
	blend(context, 163, 96, 24, 42, ['#7c5030', '#6c4426', '#583820'], 8);
	rect(context, 186, 96, 1, 42, '#b07850');
	rect(context, 165, 98, 20, 24, '#4c2e18');
	blend(context, 166, 99, 18, 22, ['#6c7c98', '#a8b4c4'], 8);
	polygon(context, [167, 108, 183, 100, 183, 104, 167, 112], fade('#f0f4f8', 0.3));
	rect(context, 174, 99, 1, 22, '#4c2e18');
	rect(context, 166, 109, 18, 1, '#4c2e18');
	rect(context, 166, 125, 18, 9, '#845634');
	rect(context, 166, 125, 18, 1, fade('#1e0e04', 0.4));
	rect(context, 166, 133, 18, 1, fade('#f8c890', 0.3));
	rect(context, 184, 119, 2, 4, '#e0c060');
	rect(context, 184, 119, 1, 1, '#fff0a0');
	rect(context, 150, 95, 56, 4, fade(shadow, 0.2));

	rect(context, 146, 88, 64, 5, '#aca89c');
	rect(context, 146, 88, 64, 1, '#e8e0cc');
	rect(context, 146, 93, 64, 2, '#4c4850');

	rect(context, 154, 138, 4, 4, fade(shadow, 0.3));
	rect(context, 158, 137, 34, 5, '#bcb4a8');
	rect(context, 158, 137, 34, 1, '#e8dcc4');
	rect(context, 158, 141, 34, 1, '#7c7468');
	rect(context, 166, 138, 18, 2, '#4c5c48');
	for (const [x, color] of [[151, '#8c5c34'], [155, '#8c5c34'], [192, '#c03868'], [196, '#c03868']]) {
		rect(context, x, 139, 3, 3, color);
		rect(context, x, 141, 3, 1, '#f0f0f0');
	}

	rect(context, 197, 108, 7, 13, '#e0d8c8');
	rect(context, 203, 108, 1, 13, '#f8f0e0');
	rect(context, 197, 120, 7, 1, '#9c988c');
	rect(context, 196, 109, 1, 12, fade(shadow, 0.25));
	rect(context, 199, 110, 3, 3, '#c02c24');
	rect(context, 199, 110, 1, 1, '#f07060');
	rect(context, 198, 115, 5, 3, '#fcfcf4');
}

//the pavement of concrete tiles with its kerb, and a strip of the road; then the shadows that the apple tree, the gate posts,
//the dustbins and the fence throw on the ground behind them
function paintStreet(context, width, height) {
	blend(context, 0, fence + 2, width, 34, ['#c4c0b4', '#b0aca0', '#9c988c'], 12);
	for (const [index, y] of [160, 166, 174, 183].entries()) {
		const size = 15 + index * 3,
			tall = [6, 8, 9, 9][index];

		rect(context, 0, y, width, 1, fade('#4a4038', 0.35));
		rect(context, 0, y + 1, width, 1, fade('#f8e8c8', 0.2));
		for (let x = index % 2 * 8; x < width; x += size) {
			rect(context, x, y, 1, tall, fade('#4a4038', 0.35));
			rect(context, x + 1, y + 1, 1, tall - 1, fade('#f8e8c8', 0.2));
		}
	}

	rect(context, 0, 192, width, 3, '#d4c8b0');
	rect(context, 0, 192, width, 1, '#f0e4c8');
	rect(context, 0, 195, width, 1, '#3a3644');
	blend(context, 0, 196, width, height - 196, ['#605c68', '#4c4a5a'], 4);
	const random = seeded(21);
	for (let leaf = 0; leaf < 34; leaf++)
		rect(context, Math.floor(random() * width), Math.floor(leaf % 2 ? 162 + random() * 28 : 190 + random() * 4), 2, 1, leaves[leaf % 3]);

	const low = fence - 4,
		shapes = [[284, 150, 288, 150, 256, 138, 252, 138],
			...[gate[0] - 7, gate[1]].map(x => [x, 160, x + 7, 160, x - 5, 150, x - 12, 150]),
			...[240, 255].map(x => [x, 166, x + 12, 166, x + 2, 158, x - 10, 158])];

	for (const [from, to] of stretches) {
		for (let x = from + 22; x < to; x += 44)
			shapes.push([x, low, x + 2, low, x - 10, low - 8, x - 12, low - 8]);
	}

	paintShadows(context, width, height, shapes, shadow, 0.3);
	paintShadows(context, width, height, stretches.map(([from, to]) => [from, low, to, low, to - 8, low - 4, from - 8, low - 4]),
		shadow, 0.14);
}

//the low wire fence on its concrete base, the open gate between its posts with the letter box, and the dustbins on the pavement,
//all lit from the right
function paintFence(context) {
	const low = fence - 4;
	for (const [from, to] of stretches) {
		for (let x = from - 16; x < to; x += 4) {
			for (let step = 0; step < 16; step++) {
				if (x + step >= from && x + step < to)
					rect(context, x + step, low - 16 + step, 1, 1, '#4c705899');
				if (x + 15 - step >= from && x + 15 - step < to)
					rect(context, x + 15 - step, low - 16 + step, 1, 1, '#4c705899');
			}
		}

		rect(context, from, low - 17, to - from, 1, '#5c7c64');
		rect(context, from, low, to - from, 6, '#b8ae9c');
		rect(context, from, low, to - from, 1, '#e8dcc4');
		rect(context, from, low + 5, to - from, 1, '#8c8474');
		for (let x = from + 22; x < to; x += 44) {
			rect(context, x, low - 19, 2, 19, '#2c4434');
			rect(context, x + 1, low - 19, 1, 19, '#7c9c7c');
		}
	}

	//the gate stands open, its wing seen edge on
	polygon(context, [gate[0], low - 14, gate[0] + 5, low - 19, gate[0] + 5, low - 4, gate[0], low + 4], '#3c5c48');
	polygon(context, [gate[0] + 1, low - 11, gate[0] + 4, low - 14, gate[0] + 4, low - 6, gate[0] + 1, low], '#6c8c4c');
	for (const x of [gate[0] - 7, gate[1]]) {
		rect(context, x, low - 22, 7, 28, '#d4c8b0');
		rect(context, x + 5, low - 22, 2, 28, '#ece4d4');
		rect(context, x, low - 22, 2, 28, '#a09888');
		rect(context, x - 1, low - 24, 9, 3, '#a89c88');
		rect(context, x - 1, low - 24, 9, 1, '#ece0c8');
	}

	rect(context, gate[1] + 7, low - 14, 1, 11, '#26305059');
	rect(context, gate[1] + 8, low - 15, 13, 11, '#3c68a0');
	rect(context, gate[1] + 8, low - 15, 13, 2, '#6c98d0');
	rect(context, gate[1] + 10, low - 11, 9, 1, '#182c48');
	rect(context, gate[1] + 12, low - 12, 6, 2, '#f4f4ec');

	for (const x of [240, 255]) {
		rect(context, x - 1, 165, 15, 2, '#00000040');
		rect(context, x, 146, 12, 20, '#8c9094');
		rect(context, x + 9, 146, 3, 20, '#c4c4bc');
		rect(context, x, 146, 3, 20, '#6c7078');
		rect(context, x - 1, 143, 14, 3, '#74787c');
		rect(context, x - 1, 143, 14, 1, '#c4c4bc');
		rect(context, x + 4, 141, 4, 2, '#54585c');
		for (const y of [151, 158])
			rect(context, x, y, 12, 1, '#6c7074');
	}
}

//smoke, Irena in her window with the light of her screen on the ceiling, a cat on the gate post, and the neighbour with the rake
function paintLife(context, time, g) {
	paintChimneySmoke(context, time, 130, 4, '#e8e8e8', { period: 3800, drift: [-44, -5], size: [2, 1], growth: [5, 2] });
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
	rect(context, 215, 50, 2, 28, frame);
	rect(context, 219, 69, 8, 9, '#b8b0a0');
	rect(context, 219, 69, 8, 1, '#d8d0c0');
	rect(context, 217, 70, 2, 8, '#90a8c0');
	rect(context, 196, 78, 40, 2, frame);
	rect(context, 195, 79, 42, 2, '#b4a890');
	rect(context, 195, 79, 42, 1, '#f0e4c8');
}

//Irena in the open window, a hand on the sill, waving and calling down
function paintCalling(context, elapsed) {
	const wave = Math.floor(elapsed / 220) % 2;
	rect(context, 198, 50, 17, 28, '#c89c70');
	polygon(context, [196, 48, 190, 45, 190, 82, 196, 79], frame);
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

//the neighbour drags his leaves together behind the hedge, which hides him from the knees down, and leans on the rake when his back
//has had enough
function paintNeighbour(context, time) {
	const rests = time % 11000 > 8200,
		pull = rests ? 0 : [0, 2, 5, 3][Math.floor(time / 350) % 4],
		x = 40;

	clipped(context, [[0, 0, 66, 130]], () => {
		rect(context, x - 2, 118, 7, 13, '#34485c');
		rect(context, x - 3, 106, 9, 13, '#5c7048');
		rect(context, x - 3, 106, 3, 13, '#2630504d');
		rect(context, x - 1, 99, 6, 7, '#e0a880');
		rect(context, x - 1, 100, 2, 6, '#26305040');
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

		ellipse(context, x - 12, 131, 8, 3, '#b0742c');
		ellipse(context, x - 13, 130, 6, 2, '#c8983c');
	});
}
