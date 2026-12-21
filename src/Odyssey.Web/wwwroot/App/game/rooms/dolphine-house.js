import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { paintBricks, paintDuskCloud, paintShaded, partPainter } from '../view.js';

const railY = 104; //the track on the embankment behind the house

//Dolphine's shack: a windowless wall with a small door
export default {
	name: 'Dolphine\'s house',
	music: 'brno',
	background: paintBackground,
	walkArea: [0, 160, 248, 160, 258, 168, 276, 178, 320, 180, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 168, y: 172, dir: 'S' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('The big shot lives here? Not a single window.');
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'hen',
			baseline: 176,
			draw: paintHen
		},
		{
			id: 'map',
			name: 'Brno',
			polygon: [0, 156, 14, 156, 14, 199, 0, 199],
			walkTo: { x: 10, y: 182, dir: 'W' },
			exit: { room: 'brnoMap' }
		},
		{
			id: 'door',
			name: 'Small door',
			x: 156,
			y: 118,
			width: 24,
			height: 38,
			walkTo: { x: 168, y: 166, dir: 'N' },
			look: g => g.say('A small door with a peephole, in a wall with no windows at all.'),
			exit: { room: 'dolphineDoor' }
		}
	]
};

//The light: the clear autumn afternoon of the Brno streets going to evening, with the sun low on the left. The smoke of the factory
//makes the sky hazy and warm down at the horizon, and the far chimneys and halls pale in it. The sun lights the windowless wall
//warmly, more on the left, catches the left sides of everything that stands up, and throws the shadows of the eaves, the lintel,
//the sill, the barrel and the pole to the right. The puddles in the mud hold the sky.
function paintBackground(context, width, height) {
	paintDistance(context, width);
	paintYard(context, width, height);
	paintFence(context, [19, 24, 29, 35, 40, 46, 52]);
	paintFence(context, [264, 270, 275, 281, 286, 292, 297, 303, 308, 314, 319]);
	paintWall(context);
	paintRoof(context);
	paintDoor(context);
	paintNettles(context);
	paintBarrel(context);
	paintScrap(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.38, colors: 192 });
}

//a sky hazy with the smoke of a factory, its chimneys, bare trees and the railway embankment
function paintDistance(context, width) {
	blend(context, 0, 0, width, 110, ['#5e6a8c', '#8c90a8', '#bcaeac', '#e0bc98', '#ecc89c'], 40);
	glow(context, 0, 100, 140, 56, '#f8dcb0', 0.6, 12);
	for (const [x, y, half] of [[50, 18, 60], [190, 10, 70], [290, 30, 50], [120, 32, 44]])
		paintDuskCloud(context, x - half, y, half * 2, -60);

	//the chimneys stand in the haze, lit on the left, and their smoke drifts to the right with its belly warm from the sun
	for (const [x, top, wide] of [[22, 26, 5], [130, 6, 6], [146, 16, 5], [303, 48, 5]]) {
		blend(context, x, top, wide, railY - top, ['#9a8a8c', '#b4a4a2'], 8);
		rect(context, x, top, 1, railY - top, '#e0c4a8');
		rect(context, x + wide - 1, top, 1, railY - top, fade('#4a4064', 0.25));
		rect(context, x, top + 3, wide, 2, '#b8847a');
		rect(context, x, top + 8, wide, 2, '#b8847a');
		rect(context, x, top + 3, 1, 2, '#ecb49c');
		rect(context, x, top + 8, 1, 2, '#ecb49c');
		for (const [index, size] of [3, 5, 7, 8].entries()) {
			ellipse(context, x + 6 + index * 10, top - 2 - index * 2, size + 2, size / 2 + 1, '#a8a2b2');
			ellipse(context, x + 5 + index * 10, top - 1 - index * 2, size, size / 2, '#c8b4b0');
		}
	}

	//the saw-toothed roofs of the halls, their glazed faces turned to the sun
	for (let x = -4; x < width; x += 18) {
		polygon(context, [x, railY, x, 90, x + 18, 96, x + 18, railY], '#948a96');
		track(context, [[x, 90], [x + 17, 96]], fade('#f0d0b0', 0.6), 1);
		rect(context, x, 90, 1, 6, '#e0c8b4');
	}

	const random = seeded(16);
	for (const [x, tall] of [[8, 34], [42, 42], [57, 30], [270, 40], [314, 36]])
		paintTree(context, random, x, railY + 2, -Math.PI / 2, tall / 2.4, 3);

	blend(context, 0, railY, width, 52, ['#80785a', '#66623f', '#525034'], 12);
	speckle(context, 0, railY + 4, width, 48, fade('#a89c64', 0.6), 200, 2);
	rect(context, 0, railY - 1, width, 2, '#4e4a48');
	rect(context, 0, railY - 1, width, 1, '#a89080');
	rect(context, 0, railY + 1, width, 3, '#7c766e');

	//the shadow of the pole lies on the slope of the embankment
	track(context, [[291, 136], [320, 128]], fade('#221e3a', 0.35), 2);
	for (let x = 0; x < width; x += 4)
		rect(context, x, railY + 1, 2, 1, '#4a4038');
}

//a bare branch that parts into two thinner ones
function paintTree(context, random, x, y, angle, length, forks) {
	const toX = x + Math.cos(angle) * length,
		toY = y + Math.sin(angle) * length;

	track(context, [[x, y], [toX, toY]], '#5a5450', forks > 2 ? 2 : 1);
	if (!forks)
		return;

	for (const side of [-1, 1])
		paintTree(context, random, toX, toY, angle + side * (0.3 + random() * 0.4), length * (0.6 + random() * 0.2), forks - 1);
}

//trodden mud with puddles, and planks laid from the gap in the fence to the door
function paintYard(context, width, height) {
	blend(context, 0, 154, width, height - 154, ['#8a7458', '#6c5844', '#4a3c32'], 16);
	speckle(context, 0, 156, width, 43, fade('#a88e6a', 0.7), 240, 3);
	speckle(context, 0, 156, width, 43, fade('#2e2420', 0.5), 200, 8);
	for (let tuft = 0, random = seeded(5); tuft < 34; tuft++)
		rect(context, Math.floor(random() * width), 158 + Math.floor(random() * 40), 3, 1, '#7a7a46');

	//the far half of a puddle holds the warm haze, the near half the sky higher up
	for (const [x, y, wide, tall] of [[106, 190, 30, 5], [226, 184, 22, 4], [66, 168, 15, 2], [292, 192, 24, 4]]) {
		ellipse(context, x, y, wide + 2, tall + 1, '#3e3428');
		ellipse(context, x, y, wide, tall, '#8a90aa');
		ellipse(context, x, y - tall / 2, wide - 3, tall / 2, '#c8b4a8');
		rect(context, x - wide / 2, y - 1, wide / 2, 1, '#f4dcc0');
	}

	for (const [x, y, wide, drop] of [[20, 174, 46, 3], [62, 179, 44, -3], [102, 175, 40, -4], [138, 168, 34, -1]]) {
		polygon(context, [x, y + 2, x + wide, y + drop + 2, x + wide - 3, y + drop + 8, x - 4, y + 8], '#3a3026');
		polygon(context, [x, y, x + wide, y + drop, x + wide - 3, y + drop + 6, x - 4, y + 6], '#a2885e');
		track(context, [[x, y], [x + wide, y + drop]], fade('#f8d8a8', 0.45), 1);
		track(context, [[x + 2, y + 3], [x + wide - 6, y + drop + 3]], '#75603f', 1);
		rect(context, x + 2, y + 2, 1, 1, '#2e2a26');
		rect(context, x + wide - 5, y + drop + 3, 1, 1, '#2e2a26');
	}
}

//boards of all heights nailed to two rails, some of them leaning
function paintFence(context, boards) {
	const random = seeded(boards[0]),
		left = boards[0],
		wide = boards.at(-1) - left;

	rect(context, left, 128, wide, 2, '#5a4c3c');
	rect(context, left, 146, wide, 2, '#5a4c3c');
	for (const x of boards) {
		const top = 118 + Math.floor(random() * 9),
			lean = Math.round(random() * 5 - 2.5);

		polygon(context, [x + lean, top + 2, x + lean + 2, top, x + lean + 4, top + 2, x + 4, 157, x, 157], random() < 0.5 ? '#8a7a64' : '#78695a');
		track(context, [[x + lean + 4, top + 2], [x + 4, 157]], '#4e4236', 1);
		track(context, [[x + lean, top + 2], [x, 157]], fade('#f8d8a8', 0.4), 1);
	}
}

//the wall without a window: crumbling plaster, the damp that climbs it from the ground, and the outline of a window bricked up long ago
function paintWall(context) {
	paintShaded(context, [60, 60, 260, 60, 260, 158, 60, 158], ['#e6c290', '#d2ae80', '#b4967a'], 16, true);
	glow(context, 72, 84, 90, 56, '#f8dcb0', 0.3, 12);
	speckle(context, 60, 62, 200, 90, fade('#f8e4c0', 0.4), 160, 6);
	speckle(context, 60, 62, 200, 90, fade('#5a4630', 0.35), 160, 7);
	const random = seeded(11),
		edge = Array.from({ length: 21 }, (_, index) => [60 + index * 10, 136 + Math.round(random() * 12)]);

	polygon(context, [...edge.map(([x, y]) => [x, y - 5]).flat(), 260, 158, 60, 158], fade('#5a4a30', 0.25));
	polygon(context, [...edge.flat(), 260, 158, 60, 158], fade('#3a3020', 0.35));
	for (const [x, top, tall] of [[83, 64, 22], [143, 64, 34], [196, 66, 18], [231, 64, 40]])
		rect(context, x, top, 3, tall, fade('#6a5434', 0.25));

	paintPatch(context, 64, [[60, 82], [60, 78], [60, 79], [60, 70], [60, 66]]);
	paintPatch(context, 126, [[60, 66], [60, 72], [60, 75], [60, 84], [60, 81], [60, 92], [60, 88]]);
	paintPatch(context, 102, [[254, 260], [247, 260], [243, 260], [246, 260], [250, 260]]);
	paintPatch(context, 138, [[248, 260], [240, 260], [236, 260], [226, 260]]);

	//the window that was, with its lintel and its sill, bricked up with whatever was at hand;
	//the lintel and the left side of the opening shade the bricks, and the sill throws its shadow on the wall
	rect(context, 99, 83, 32, 4, '#a08a64');
	rect(context, 99, 83, 32, 1, '#d8c094');
	rect(context, 98, 115, 34, 3, '#d4c4a0');
	rect(context, 98, 115, 34, 1, '#f8e8c4');
	rect(context, 98, 118, 34, 1, '#6a5c40');
	rect(context, 98, 119, 34, 2, fade('#221e3a', 0.25));
	rect(context, 131, 84, 2, 4, fade('#221e3a', 0.25));
	rect(context, 132, 116, 2, 4, fade('#221e3a', 0.25));
	paintBricks(context, 87, Array.from({ length: 7 }, () => [101, 129]), ['#8a6a54', '#a07a5c', '#907868', '#7a5c4a']);
	rect(context, 101, 87, 28, 3, fade('#1a1420', 0.35));
	rect(context, 101, 90, 4, 25, fade('#1a1420', 0.35));
	rect(context, 100, 87, 1, 28, '#6a5c40');
	rect(context, 129, 87, 1, 28, '#f0dcb4');

	track(context, [[131, 84], [139, 77], [142, 68], [149, 62]], '#7a6242', 1);
	track(context, [[188, 110], [196, 104], [199, 94], [208, 90]], '#7a6242', 1);
	track(context, [[199, 94], [196, 86]], '#7a6242', 1);

	//the box where all the telephone lines of the district seem to end
	rect(context, 256, 74, 2, 15, fade('#221e3a', 0.35));
	rect(context, 244, 72, 12, 15, '#5a5e62');
	rect(context, 245, 73, 10, 13, '#c8c8c4');
	rect(context, 245, 73, 2, 13, '#f0e8dc');
	rect(context, 247, 75, 6, 1, '#7a8288');
	rect(context, 253, 80, 1, 2, '#30d050');
}

//bricks where the plaster has fallen off: the edge of the plaster catches the sun where it faces left,
//and throws a shadow on the bricks where it faces right
function paintPatch(context, top, rows) {
	paintBricks(context, top, rows, ['#9a5a42', '#864c38', '#a8684c']);
	for (const [row, [from, to]] of rows.entries()) {
		const y = top + row * 4;
		if (from === 60)
			rect(context, to, y, 1, 4, '#f8e0b4');
		else {
			rect(context, from - 1, y, 1, 4, '#f8e0b4');
			rect(context, from, y, 2, 4, fade('#2a1a20', 0.45));
		}
	}
}

//a roof of two halves, tar paper and corrugated iron, with everything that keeps it from flying away, and what a big shot needs on it
function paintRoof(context) {
	paintShaded(context, [58, 47, 158, 49, 162, 62, 50, 63], ['#5e5658', '#423e44', '#302e36'], 12, true);
	polygon(context, [84, 50, 108, 49, 106, 57, 82, 58], '#6a625c');
	track(context, [[84, 50], [108, 49]], '#9a8a7c', 1);
	polygon(context, [122, 53, 142, 52, 146, 60, 120, 60], '#302e30');
	track(context, [[56, 55], [160, 56]], '#2a282a', 1);
	paintShaded(context, [156, 47, 262, 45, 271, 62, 158, 63], ['#d8c4a6', '#aca496', '#7e7c84'], 16, true);
	for (let x = 0; x < 21; x++) {
		track(context, [[157 + x * 5, 47 - x * 0.1], [159 + x * 5.5, 62]], fade('#3a3438', 0.45), 1);
		track(context, [[159 + x * 5, 47 - x * 0.1], [161 + x * 5.5, 62]], fade('#f8e4c4', 0.4), 1);
	}

	rect(context, 178, 53, 16, 8, fade('#a45a30', 0.4));
	rect(context, 181, 55, 10, 5, fade('#a45a30', 0.4));
	rect(context, 236, 48, 20, 9, fade('#a45a30', 0.4));
	rect(context, 240, 50, 13, 6, fade('#a45a30', 0.4));

	//the tyres and the bricks that hold the roof down, lit on the left, throw their shadows to the right
	for (const [x, y] of [[70, 47], [126, 48], [182, 46], [247, 45]]) {
		ellipse(context, x + 4, y + 2, 9, 3, fade('#1a1628', 0.35));
		ellipse(context, x, y, 9, 4, '#1c1c20');
		ellipse(context, x, y - 1, 8, 3, '#34343a');
		ellipse(context, x, y - 1, 4, 1, '#121214');
		rect(context, x - 7, y - 3, 4, 1, '#8a7670');
	}

	for (const [x, y] of [[96, 45], [151, 46], [166, 45], [230, 43]]) {
		rect(context, x + 9, y + 1, 3, 3, fade('#1a1628', 0.35));
		rect(context, x, y, 9, 4, '#8e5440');
		rect(context, x, y, 9, 1, '#e09070');
		rect(context, x, y, 1, 4, '#c47a5c');
	}

	//the gutter sags towards the barrel, and throws a strip of shadow on the wall
	polygon(context, [60, 65, 260, 67, 260, 71, 60, 69], fade('#221e3a', 0.3));
	polygon(context, [50, 62, 276, 65, 276, 68, 50, 65], '#5c6266');
	track(context, [[50, 62], [275, 65]], '#d0c0aa', 1);
	for (const x of [72, 128, 190, 244])
		rect(context, x, 61, 1, 6, '#3a3e42');

	//a crooked stovepipe with its hat
	polygon(context, [218, 47, 236, 47, 238, 51, 218, 51], fade('#1a1628', 0.3));
	polygon(context, [211, 50, 211, 38, 208, 30, 215, 28, 218, 37, 218, 50], '#4a4644');
	track(context, [[212, 50], [212, 38], [209, 30]], '#a8907c', 1);
	rect(context, 210, 37, 9, 2, '#2e2a2a');
	rect(context, 206, 23, 11, 2, '#3a3634');
	rect(context, 208, 25, 1, 4, '#3a3634');
	rect(context, 214, 25, 1, 4, '#3a3634');

	//the only new thing far and wide
	rect(context, 115, 47, 10, 2, fade('#1a1628', 0.35));
	rect(context, 109, 33, 3, 16, '#8a9298');
	rect(context, 109, 33, 1, 16, '#e0dcd4');
	rect(context, 106, 47, 9, 2, '#6a7278');
	rect(context, 108, 24, 8, 8, '#5a6268');
	ellipse(context, 107, 27, 10, 15, '#707a82');
	ellipse(context, 105, 27, 9, 15, '#fff8ec');
	ellipse(context, 105, 27, 8, 13, '#aab2be');
	ellipse(context, 106, 29, 6, 10, '#c4c8cc');
	ellipse(context, 107, 31, 5, 8, '#f0e8dc');
	track(context, [[105, 41], [89, 29]], '#3a4046', 2);
	track(context, [[104, 14], [89, 28]], '#4a5258', 1);
	rect(context, 85, 26, 6, 5, '#2a3036');
	rect(context, 90, 27, 2, 3, '#e8ecf0');
}

//a low door of planks, with a step worn hollow
function paintDoor(context) {
	rect(context, 153, 115, 30, 43, '#3a2e22');
	rect(context, 154, 115, 28, 2, '#a08460');
	rect(context, 153, 115, 1, 43, '#7a6448');
	rect(context, 156, 118, 24, 38, '#5c452e');
	for (const [x, color] of [[156, '#664e34'], [162, '#58422c'], [168, '#6a5238'], [174, '#5e4830']]) {
		rect(context, x, 118, 5, 38, color);
		rect(context, x + 5, 118, 1, 38, '#2e2218');
	}

	for (const y of [121, 149]) {
		rect(context, 157, y, 22, 3, '#4a3624');
		rect(context, 157, y, 22, 1, '#7a6044');
		for (const x of [159, 165, 171, 176])
			rect(context, x, y + 1, 1, 1, '#c8bcac');
	}

	//the door sits deep in its frame: the left jamb and the lintel shade it, the right jamb catches the sun
	rect(context, 156, 118, 4, 38, fade('#140c10', 0.4));
	rect(context, 160, 118, 20, 3, fade('#140c10', 0.4));
	rect(context, 179, 118, 1, 38, fade('#f8d8a8', 0.4));
	rect(context, 156, 140, 24, 16, fade('#140c10', 0.15));
	paintSlide(context, '#8a9094');
	rect(context, 163, 127, 11, 1, '#c8c4bc');

	//the hasp with a padlock bigger than it needs, hanging open while he is at home, and the handle
	rect(context, 150, 138, 11, 3, '#8a9094');
	rect(context, 151, 138, 1, 1, '#3a3e42');
	rect(context, 153, 139, 1, 4, '#b8c0c4');
	rect(context, 154, 139, 4, 1, '#b8c0c4');
	rect(context, 157, 139, 1, 7, '#b8c0c4');
	rect(context, 158, 146, 2, 6, fade('#140c10', 0.45));
	rect(context, 151, 145, 7, 6, '#c8a848');
	rect(context, 151, 145, 7, 1, '#f8e090');
	rect(context, 151, 145, 1, 6, '#f0d478');
	rect(context, 154, 147, 1, 2, '#2a2418');
	rect(context, 177, 138, 1, 6, fade('#140c10', 0.45));
	rect(context, 175, 137, 2, 6, '#8a9094');
	rect(context, 175, 137, 1, 6, '#d8d4cc');

	//the step, and its shadow on the mud to the right
	polygon(context, [186, 156, 194, 157, 196, 163, 188, 162], fade('#221e3a', 0.35));
	polygon(context, [150, 156, 186, 156, 188, 162, 148, 162], '#9e978a');
	rect(context, 150, 156, 36, 1, '#d4c8b0');
	rect(context, 148, 161, 40, 2, '#56524a');
	ellipse(context, 168, 157, 10, 1, '#7e786e');
}

//the peephole with its slide closed, or whatever is seen when it is open
function paintSlide(context, color) {
	rect(context, 162, 126, 13, 7, '#2a2e32');
	rect(context, 163, 127, 11, 5, color);
}

//stinging nettles along the wall and the fence
function paintNettles(context) {
	const random = seeded(21);
	for (const [from, to] of [[30, 98], [108, 146], [192, 252]]) {
		for (let x = from; x < to; x += 3 + Math.floor(random() * 3)) {
			const tall = 7 + Math.floor(random() * 12);
			rect(context, x, 160 - tall, 1, tall, '#3c5228');
			for (let y = 160 - tall; y < 158; y += 3) {
				rect(context, x - 2, y + 1, 2, 1, '#7c9a48');
				rect(context, x + 1, y, 2, 1, '#4c6634');
			}
		}
	}
}

//the rusty barrel under the end of the gutter
function paintBarrel(context) {
	const body = ['#5a7a8e', '#94b2c0', '#4e6e82', '#2e4454', '#1e2a38'];

	polygon(context, [284, 162, 284, 131, 294, 128, 298, 160], fade('#221e3a', 0.35));
	paintShaded(context, [262, 129, 284, 129, 284, 162, 262, 162], body, 10, true);
	rect(context, 262, 146, 22, 14, fade('#8a5230', 0.45));
	rect(context, 262, 152, 22, 8, fade('#8a5230', 0.35));
	for (const y of [137, 148]) {
		rect(context, 261, y, 24, 2, '#2c4252');
		rect(context, 263, y, 5, 1, '#8aa4b2');
	}

	ellipse(context, 273, 129, 12, 3, '#8aa8b8');
	ellipse(context, 273, 129, 10, 2, '#2a3644');
	rect(context, 266, 129, 5, 1, '#c8b4a4');
	ellipse(context, 273, 162, 11, 2, '#2c3a40');
}

//a bathtub with a monitor in it, a wheel and pipes
function paintScrap(context) {
	for (const [from, to, color] of [[[300, 158], [308, 128], '#7a6a5e'], [[306, 158], [318, 134], '#8a5230'], [[312, 160], [314, 130], '#6a7074']])
		track(context, [from, to], color, 2);

	//a monitor with a smashed screen
	polygon(context, [290, 136, 310, 133, 313, 150, 293, 154], '#c8bc9c');
	polygon(context, [310, 133, 317, 137, 319, 151, 313, 150], '#968a6c');
	polygon(context, [293, 139, 308, 136, 310, 148, 295, 151], '#1c2420');
	for (const [x, y] of [[296, 141], [307, 140], [298, 148], [306, 147], [302, 138]])
		track(context, [[302, 144], [x, y]], '#8aa094', 1);

	polygon(context, [282, 153, 320, 151, 320, 172, 292, 172, 285, 166], '#d4d0c4');
	polygon(context, [282, 154, 290, 154, 294, 172, 292, 172, 285, 166], '#ece4d4');
	rect(context, 280, 151, 40, 3, '#f0f0e8');
	rect(context, 280, 151, 40, 1, '#fff4e0');
	rect(context, 280, 154, 40, 2, fade('#221e3a', 0.2));
	rect(context, 296, 157, 5, 14, fade('#a86a3c', 0.45));
	rect(context, 297, 160, 3, 11, fade('#a86a3c', 0.45));
	rect(context, 288, 160, 3, 2, '#3a3a3a');
	rect(context, 292, 172, 4, 4, '#8a8a84');
	rect(context, 312, 172, 4, 4, '#8a8a84');

	ellipse(context, 303, 173, 8, 7, '#2a2a2e');
	ellipse(context, 303, 173, 5, 4, '#8a5230');
	ellipse(context, 303, 173, 2, 1, '#2a2a2e');
}

//what moves here: a train on the embankment, smoke, drops from the gutter, and Dolphine who checks who is there.
//The pole with the telephone lines stands in front of the train, so it is drawn here too
function paintLife(context, time) {
	paintTrain(context, time % 34000);
	paintLines(context);
	for (let puff = 0; puff < 6; puff++) {
		const part = (time / 5200 + puff / 6) % 1;
		ellipse(context, 211 + part * 34 + Math.sin(part * 9 + puff) * 2, 20 - part * 26, 2 + part * 7, 2 + part * 4,
			fade('#6e6c6c', 0.6 * (1 - part)));
	}
	const drop = time % 1500;
	if (drop < 420)
		rect(context, 273, 68 + Math.round(60 * (drop / 420) ** 2), 1, 2, '#c8d4dc');
	else if (drop < 800)
		ellipse(context, 273, 129, Math.round((drop - 420) / 50) + 1, 1, '#6a808c');

	//the slide opens, a pair of eyes looks left and right, and it shuts again
	const check = time % 14000 - 10500;
	if (check > 0 && check < 2800) {
		paintSlide(context, '#5a4434');
		const look = Math.floor(check / 700) % 2;
		rect(context, 164, 128, 9, 3, '#b88a6a');
		for (const x of [165, 170]) {
			rect(context, x, 129, 2, 1, '#f4f0e8');
			rect(context, x + look, 129, 1, 1, '#181818');
		}
	}
}

//a goods train that passes behind the house: an engine and its wagons, seen only on both sides of it
function paintTrain(context, part) {
	const front = part * 0.085 - 20;
	if (front > 600)
		return;

	clipped(context, [[0, 0, 60, 156], [260, 0, 60, 156]], () => {
		for (const [index, color] of ['#8a4038', '#5e564c', '#5e564c', '#4e5c50', '#6a5a4a', '#5e564c', '#4e5c50'].entries()) {
			const x = Math.round(front - 36 - index * 38);
			rect(context, x, railY - 15, 35, 12, color);
			rect(context, x, railY - 15, 35, 1, '#9a948a');
			if (index === 0) {
				rect(context, x + 27, railY - 13, 6, 4, '#2a3038');
				rect(context, x + 4, railY - 13, 6, 4, '#2a3038');
				rect(context, x, railY - 7, 35, 2, '#d8c890');
			}
			else {
				for (let rib = 5; rib < 35; rib += 6)
					rect(context, x + rib, railY - 14, 1, 11, '#3e3a36');
			}

			rect(context, x - 3, railY - 4, 38, 1, '#26262a');
			for (const wheel of [4, 9, 25, 30])
				rect(context, x + wheel, railY - 3, 3, 2, '#1c1c20');
		}
	});
}

//the pole and a bundle of lines far too thick for a shack
function paintLines(context) {
	rect(context, 288, 44, 3, 92, '#5a4a3a');
	rect(context, 288, 44, 1, 92, '#78644e');
	rect(context, 281, 50, 17, 2, '#4a3c2e');
	for (const x of [282, 286, 292, 296])
		rect(context, x, 47, 1, 3, '#d8dcd8');

	for (let line = 0; line < 4; line++) {
		track(context, [[288, 50 + line], [276, 62 + line * 2], [264, 70 + line * 2], [255, 75 + line * 2]], '#1e1e22', 1);
		track(context, [[290, 50 + line], [305, 54 + line * 2], [320, 53 + line * 2]], '#1e1e22', 1);
	}

	rect(context, 274, 62, 3, 10, '#c8ccd0');
}

//a hen that walks to and fro in the mud and pecks at whatever she finds
function paintHen(context, time) {
	const round = time % 16000,
		out = round < 8000,
		way = Math.min(1, round % 8000 / 5200),
		walking = way < 1,
		x = Math.round(194 + 40 * (out ? way : 1 - way)),
		dir = out ? 1 : -1,
		peck = !walking && Math.floor(time / 260) % 3 === 1,
		step = walking ? Math.floor(time / 160) % 2 : 0,
		part = partPainter(context, x, 177, dir);

	part(-2 + step, 4, 1, 4, '#d89030');
	part(1 - step, 4, 1, 4, '#d89030');
	part(-5, 10, 10, 5, '#e8e0d0');
	part(-4, 5, 8, 1, '#c0b8a8');
	part(-7, 13, 3, 5, '#e8e0d0');
	part(-3, 9, 5, 2, '#c8c0b0');
	const head = peck ? 6 : 15 - step;
	if (!peck)
		part(3, head - 2, 3, 4, '#e8e0d0');

	part(4, head, 3, 3, '#e8e0d0');
	part(4, head + 1, 2, 1, '#d02828');
	part(7, head - 1, 2, 1, '#e8a030');
	part(6, head - 1, 1, 1, '#181818');
}
