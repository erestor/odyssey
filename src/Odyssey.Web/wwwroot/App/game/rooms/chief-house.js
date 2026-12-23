import { ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { doorColors, ink, lit, paintFlames, paintSmoke, skin } from './village.js';
import { oval, paintInFront } from '../view.js';

//the round hut of the village seen from its door: a wall of reed that curves round the room, a cone of thatch over it with a hole for the smoke
//at its top, and the boards of the platform for a floor. In the middle the wall is farthest away.
const bend = x => Math.sqrt(1 - ((x - 160) / 170) ** 2),
	eaves = x => 18 + 60 * bend(x),
	foot = x => 200 - 58 * bend(x),
	//a point on the wall, at a part of its height from the top
	wall = (x, part) => [x, Math.round(eaves(x) + (foot(x) - eaves(x)) * part)],
	apex = [160, 8],
	//a point on one of the rings of sticks that hold the thatch, from 0 at the top to 1 at the wall
	ring = (x, part) => [x, Math.round(apex[1] + 70 * Math.sqrt(Math.max(0, part * part - ((x - 160) / 170) ** 2)))],
	poles = [10, 34, 76, 122, 198, 244, 286, 310],
	//lit by the fire: near black and violet in the dark, orange where the fire reaches
	thatch = ramp(['#120a10', '#24180e', '#382612', '#54381a', '#7c5628', '#a87c3c'], 12),
	reeds = ramp(['#22141a', '#3c2a1c', '#5c4428', '#845c34', '#ac7c44', '#d8a45c'], 12),
	boards = ramp(['#24140e', '#3c2616', '#5c3c20', '#7c522c', '#a06c38', '#c8904c'], 12),
	//the sun, low on the left outside, comes in through the hole in the roof and falls on the jaguar on the right wall
	patch = [288, 104],
	beams = [[149, 171, 28, 0.08], [155, 165, 14, 0.1]],
	//what is nearest to us and in front of everybody: gourds on cords from the rafters over our heads, each given by its x, the y of
	//its middle and its size, and beside the door the big pot for the manioc beer and the basket of maize
	gourds = [[46, 32, 9, '#d8a848', '#a83c2c'], [66, 19, 6, '#c08838', '#7c3c20'], [254, 19, 6, '#d8a848', '#a83c2c']],
	netted = [276, 27, 10],
	pot = { x: 27, foot: 206, wide: 25, tall: 58 },
	basket = { x: 291, foot: 204, top: 158, wide: 21 },
	clay = ramp(['#4c2414', '#7c3c20', '#a85c30', '#c87c44', '#e0a060'], 9),
	nearShapes = [potShape(), [basket.x - basket.wide, basket.top, basket.x + basket.wide, basket.top, basket.x + basket.wide - 5, 200,
		basket.x - basket.wide + 5, 200], oval(basket.x, basket.top - 3, basket.wide, 9), ...[...gourds, netted].flatMap(([x, y, size]) =>
		[oval(x, y, size + 1, size + 1), oval(x, y - size * 1.55, size * 0.55 + 1, size * 0.55 + 2)])];

//the chief's house: weapons, hides and a fireplace, and a chief who trusts only a man whose fire burns red
export default {
	name: 'rooms.chiefHouse',
	music: 'jungle',
	background: paintBackground,
	walkArea: [76, 160, 244, 160, 286, 172, 258, 186, 250, 199, 66, 199, 58, 184, 32, 173],
	scaling: { top: 160, topScale: 0.95, bottom: 199, bottomScale: 1.36 },
	entries: {
		village: { x: 160, y: 188, dir: 'N' }
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'staff',
			baseline: 162,
			draw: paintStaff
		},
		{
			id: 'curtain',
			baseline: 200,
			draw: paintCurtain
		},
		{
			//the pot, the basket and the gourds are on our side of the room
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes, paintBackground)
		},
		{
			id: 'door',
			name: 'chiefHouse.door',
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 160, y: 194, dir: 'S' },
			exit: { room: 'village', entry: 'chief' }
		},
		{
			id: 'weapons',
			name: 'chiefHouse.weapons',
			polygon: [18, 56, 92, 76, 92, 140, 18, 166],
			look: g => g.say('chiefHouse.spearsAndBlowpipesNotOne'), //Spears and blowpipes. Not one of them throws bullets.
			interact: g => g.say('chiefHouse.chiefIsWatchingIllKeep') //The chief is watching. I'll keep my hands to myself.
		},
		{
			id: 'hides',
			name: 'chiefHouse.hides',
			polygon: [250, 72, 310, 50, 310, 162, 250, 138],
			look: g => g.say('chiefHouse.hidesOnWallJaguarAmong') //Hides on the wall. A jaguar among them, not looking happy about it.
		},
		{
			id: 'fireplace',
			name: 'chiefHouse.fireplace',
			x: 130,
			y: 94,
			width: 60,
			height: 54,
			look: g => g.say('chiefHouse.fireplaceOrdinaryOrangeFireChief') //A fireplace. An ordinary orange fire. The chief seems unimpressed by it.
		}
	]
};

function paintBackground(context, width, height) {
	//the fire at the back lights the room, the walls darken towards the door, and a beam of the low sun falls through the hole in the roof
	const random = seeded(29);
	paintRoof(context, random, width);
	paintWalls(context, random, width);
	paintFloor(context, random, width, height);
	glow(context, apex[0], apex[1] + 2, 48, 26, '#c8dcf0', 0.5, 12);
	paintFrame(context);
	glow(context, 160, 132, 130, 80, '#ff9838', 0.5, 14);
	glow(context, 160, 176, 150, 30, '#ffa848', 0.4, 14);
	glow(context, 160, 204, 100, 26, '#ffe4b0', 0.35, 12);
	paintWeapons(context);
	paintHides(context, random);
	paintPaintedHide(context);
	paintFireplace(context, random);
	glow(context, 160, 136, 56, 34, '#ff9030', 0.4, 12);
	paintThrone(context);
	paintThings(context);
	for (let column = 0; column < 110; column++) {
		const dark = fade('#0c0608', 0.36 * (1 - column / 110));
		rect(context, column, 0, 1, height, dark);
		rect(context, width - 1 - column, 0, 1, height, dark);
	}

	paintSunbeam(context);
	paintNear(context);
	finish(context, width, height, { light: '#ffc078', shade: '#100810', tone: 0.2, vignette: 0.45, colors: 192 });
}

//the beam from the hole down to its warm patch on the jaguar, faint in the smoky air
function paintSunbeam(context) {
	const [x, y] = patch,
		top = apex[1] + 2;

	for (const [left, right, wide, alpha] of beams)
		polygon(context, [left, top, right, top, x + wide / 2, y - wide / 2, x - wide / 2, y + wide / 2], fade('#fff0c8', alpha));
	glow(context, patch[0], patch[1], 18, 26, '#ffe4a8', 0.8, 14);
}

//the cone from inside: straw that runs to the top, darker the farther it is from the hole
function paintRoof(context, random, width) {
	const strands = Array.from({ length: 240 }, () => random() - 0.5);
	for (let x = 0; x < width; x++) {
		for (let y = 0; y < eaves(x); y++) {
			const angle = Math.atan2((y - apex[1]) / 70, (x - 160) / 170),
				part = Math.hypot((y - apex[1]) / 70, (x - 160) / 170),
				strand = strands[Math.floor((angle + Math.PI) * 38) % strands.length],
				light = 2.4 - part * 1.3 + strand * 2 + (part * 8 % 1 < 0.2 ? -0.9 : 0) + (random() - 0.5) * 0.6;

			rect(context, x, y, 1, 1, lit(thatch, light));
		}
	}
}

//woven like outside, lit by the fire in the middle
function paintWalls(context, random, width) {
	for (let x = 0; x < width; x++) {
		const top = Math.round(eaves(x)),
			bottom = Math.round(foot(x)),
			along = Math.asin((x - 160) / 170) * 130,
			size = (bottom - top) / 42;

		for (let y = top; y < bottom; y++) {
			const high = Math.floor((y - top) / size / 1.5),
				weave = ((Math.floor(along) + high * 4) % 8 + 8) % 8 < 4 ? 0.45 : -0.45,
				light = 2 - Math.abs(x - 160) / 160 * 1.5 + weave + (random() - 0.5) * 0.5 - Math.max(0, 1.6 - (y - top) / 6);

			rect(context, x, y, 1, 1, lit(reeds, light));
		}
	}
}

//the boards run from the door to the fireplace
function paintFloor(context, random, width, height) {
	const tones = Array.from({ length: 80 }, () => random() * 1.6 - 0.8);
	for (let x = 0; x < width; x++) {
		const back = Math.round(foot(x));
		for (let y = back; y < height; y++) {
			const across = (x - 160) / (y - 70) * 9 + 40,
				board = Math.floor(across),
				seam = across - board < 9 / (y - 70) || (y + board * 37) % 61 === 0,
				light = 2.3 + tones[board] + (random() - 0.5) * 0.7 - Math.abs(x - 160) / 130 - Math.max(0, 1.5 - (y - back) / 3);

			rect(context, x, y, 1, 1, seam ? '#2c180c' : lit(boards, light));
		}
	}

	for (const [x, y, half, tall, color, stripe] of [[160, 176, 46, 9, '#b0884c', '#a83c2c'], [66, 180, 25, 6, '#a07c48', '#3c7c84']]) {
		ellipse(context, x, y, half, tall, '#4c3018');
		ellipse(context, x, y - 1, half, tall, color);
		for (const part of [0.82, 0.5]) {
			for (let angle = 0; angle < 6.28; angle += 0.05)
				rect(context, Math.round(x + Math.cos(angle) * half * part), Math.round(y - 1 + Math.sin(angle) * tall * part), 2, 1,
					Math.floor(angle * 8) % 2 ? stripe : '#e0c890');
		}
	}
}

//the poles round the wall, and the rafters from them to the hole in the roof, through which the sky looks in
function paintFrame(context) {
	for (const part of [0.45, 0.72, 1]) {
		let last = null;
		for (let x = Math.ceil(160 - 168 * part); x <= 160 + 168 * part; x += 4) {
			const point = ring(x, part);
			if (last) {
				track(context, [last, point].map(([px, py]) => [px, py + 1]), ink, part === 1 ? 4 : 2);
				track(context, [last, point], part === 1 ? '#8c6434' : '#6c4c28', part === 1 ? 2 : 1);
			}

			last = point;
		}
	}

	//hoops of liana hold the reeds of the wall, and show how it comes round to us
	for (const part of [0.34, 0.68]) {
		const hoop = Array.from({ length: 81 }, (_, step) => wall(step * 4, part));
		track(context, hoop.map(([px, py]) => [px, py + 1]), ink, 2);
		track(context, hoop, '#9c7440', 1);
	}

	for (const x of [...poles, 160]) {
		const top = [x, eaves(x)],
			end = [160 + (x - 160) * 0.1, apex[1] + 5],
			near = Math.abs(x - 160) / 160, //the poles and the rafters beside us are nearer than those at the back, and thicker for it
			long = Math.hypot(end[0] - top[0], end[1] - top[1]),
			across = [(end[1] - top[1]) / long, (top[0] - end[0]) / long],
			rafter = half => [top[0] - across[0] * half, top[1] - across[1] * half, top[0] + across[0] * half, top[1] + across[1] * half,
				end[0] + across[0], end[1] + across[1], end[0] - across[0], end[1] - across[1]],
			more = Math.round(near * 4);

		polygon(context, rafter(2.5 + near * 3), ink);
		polygon(context, rafter(1.2 + near * 2.2), '#845c30');
		track(context, [top, wall(x, 1)], ink, 5 + more);
		track(context, [top, wall(x, 1)].map(([px, py]) => [px - 1, py]), '#8c6434', 3 + more);
		//the fire draws the edge that is turned to it
		track(context, [top, wall(x, 1)].map(([px, py]) => [px + Math.sign(160 - x) * (1 + more / 2), py]), '#c89858', 1);
		rect(context, x - 3 - more / 2, Math.round(eaves(x)) - 1, 6 + more, 4, '#c8a468');
		rect(context, x - 3 - more / 2, Math.round(eaves(x)) + 1, 6 + more, 1, '#6c4c28');
	}

	ellipse(context, apex[0], apex[1], 20, 8, ink);
	ellipse(context, apex[0], apex[1], 17, 6, '#78b8e0');
	ellipse(context, apex[0] - 4, apex[1] + 1, 8, 3, '#e8f4f4');
	for (let straw = 0; straw < 14; straw++)
		rect(context, 144 + straw * 2.4, apex[1] - 7, 1, 2 + straw % 3, '#b89450');
}

function paintWeapons(context) {
	//three spears, with stone for a point and feathers below it
	for (const [x, feather] of [[25, '#c83c28'], [42, '#e0a838'], [50, '#3c8484']]) {
		const [, low] = wall(x, 0.98),
			[, high] = wall(x + 2, 0.2);

		track(context, [[x, low], [x + 2, high]], ink, 3);
		track(context, [[x, low], [x + 2, high]], '#b08850', 1);
		polygon(context, [x - 2, high + 2, x + 2, high - 11, x + 6, high + 2, x + 2, high + 5], ink);
		polygon(context, [x, high + 1, x + 2, high - 8, x + 4, high + 1, x + 2, high + 3], '#b4bcc0');
		for (const side of [-3, 4]) {
			polygon(context, [x + 2, high + 6, x + 2 + side, high + 9, x + 2 + side, high + 15, x + 2, high + 9], feather);
			rect(context, x + 2 + side, high + 14, 1, 2, '#f0e4c8');
		}
	}

	//a bow, two blowpipes along the wall with their darts, and a club
	const [, bowTop] = wall(61, 0.2);
	track(context, [[59, bowTop], [66, bowTop + 10], [67, bowTop + 24], [66, bowTop + 38], [59, bowTop + 48]], ink, 3);
	track(context, [[59, bowTop], [66, bowTop + 10], [67, bowTop + 24], [66, bowTop + 38], [59, bowTop + 48]], '#a0683c', 1);
	track(context, [[59, bowTop], [59, bowTop + 48]], '#f0e4c8', 1);

	for (const [part, color] of [[0.14, '#d0a860'], [0.26, '#b88448']]) {
		track(context, [wall(72, part), wall(116, part)], ink, 4);
		track(context, [wall(72, part), wall(116, part)], color, 2);
		for (const x of [80, 94, 108])
			rect(context, x, wall(x, part)[1] - 1, 2, 3, '#a83c2c');
	}

	const [, quiver] = wall(82, 0.42);
	for (const [dart, color] of [[79, '#c83c28'], [82, '#f0e4c8'], [85, '#e0a838']]) {
		rect(context, dart, quiver - 7, 1, 8, '#e0c080');
		rect(context, dart - 1, quiver - 8, 3, 3, color);
	}

	polygon(context, [77, quiver, 89, quiver, 87, quiver + 20, 79, quiver + 20], ink);
	polygon(context, [78, quiver + 1, 88, quiver + 1, 86, quiver + 19, 80, quiver + 19], '#94603c');
	rect(context, 79, quiver + 5, 8, 2, '#f0e4c8');
	rect(context, 79, quiver + 13, 8, 1, '#c83c28');
}

//hides stretched on the wall: a tapir, a snake, and a jaguar that has kept its head and its opinion
function paintHides(context, random) {
	const [, tapir] = wall(256, 0.2);
	polygon(context, [250, tapir, 254, tapir + 4, 260, tapir + 3, 263, tapir - 4, 264, tapir + 14, 263, tapir + 34, 265, tapir + 46, 260, tapir + 41,
		254, tapir + 40, 250, tapir + 44, 251, tapir + 26], ink);
	polygon(context, [252, tapir + 4, 260, tapir + 5, 262, tapir + 14, 261, tapir + 34, 260, tapir + 39, 254, tapir + 38, 253, tapir + 24], '#58504c');
	rect(context, 253, tapir + 14, 8, 13, '#a8a098');

	const [, top] = wall(284, 0.2),
		at = flat => flat.map((value, index) => index % 2 ? top + value : 284 + value);

	polygon(context, at([-6, 4, -18, 0, -19, 7, -10, 16, -9, 36, -19, 46, -16, 52, -6, 48, -2, 50, 0, 70, 3, 70, 3, 50, 7, 50, 17, 57, 19, 50,
		10, 38, 10, 16, 18, 5, 16, -2, 6, 4]), ink);
	polygon(context, at([-6, 6, -16, 2, -17, 6, -8, 15, -7, 37, -17, 47, -15, 50, -6, 46, 0, 48, 1, 68, 2, 48, 8, 48, 16, 55, 17, 50, 8, 39, 8, 15,
		16, 4, 15, 0, 6, 6]), '#d8a03c');
	polygon(context, at([-2, 10, 3, 10, 4, 44, -3, 44]), '#e8bc60');
	for (let spot = 0; spot < 24; spot++) {
		const x = 276 + spot % 3 * 5 + Math.floor(spot / 3) % 2 * 2 + Math.round(random()),
			y = Math.round(top + 12 + Math.floor(spot / 3) * 4.5 + random());

		rect(context, x, y, 3, 2, '#5c3414');
		rect(context, x + 1, y, 1, 1, '#b87828');
	}

	for (const [x, y] of [[268, 4], [271, 7], [298, 4], [295, 7], [270, 45], [273, 42], [299, 50], [295, 45], [284, 54], [285, 60], [284, 65]])
		rect(context, x, top + y, 2, 2, '#5c3414');

	for (const x of [277, 289]) {
		ellipse(context, x + 1, top - 6, 3, 3, ink);
		ellipse(context, x + 1, top - 6, 2, 2, '#e8bc60');
	}

	ellipse(context, 284, top + 1, 9, 8, ink);
	ellipse(context, 284, top + 1, 8, 7, '#e0ac48');
	ellipse(context, 284, top + 5, 5, 3, '#f0e4c8');
	for (const [x, side] of [[279, 1], [287, -1]]) {
		rect(context, x, top, 3, 2, '#f4f0c0');
		rect(context, x + 1, top, 1, 2, ink);
		track(context, [[x + (side > 0 ? 0 : 3), top - 1], [x + (side > 0 ? 3 : 0), top - 3]], ink, 1);
	}

	rect(context, 283, top + 3, 3, 2, '#7c3020');
	track(context, [[280, top + 8], [284, top + 6], [288, top + 8]], ink, 1);

	const [, snake] = wall(305, 0.16);
	for (let row = 0; row < 74; row++) {
		const x = 304 + Math.round(Math.sin(row / 9) * 1.5);
		rect(context, x - 1, snake + row, 7, 1, ink);
		rect(context, x, snake + row, 5, 1, row % 8 < 4 ? '#7c9c4c' : '#c8b464');
		if (row % 8 < 3)
			rect(context, x + 1 + row % 8 % 2, snake + row, 2, 1, '#4c3018');
	}
}

//what the chief is waiting for: a man, a red fire and the rare tree, painted on a hide
function paintPaintedHide(context) {
	const x = 101,
		y = 98;

	for (const points of [[[x - 4, y - 3], [x + 25, y - 3]], [[x - 4, y + 34], [x + 25, y + 34]], [[x - 3, y - 5], [x - 3, y + 37]],
		[[x + 24, y - 5], [x + 24, y + 37]]]) {
		track(context, points, ink, 3);
		track(context, points, '#a07844', 1);
	}

	polygon(context, [x, y + 1, x + 8, y - 1, x + 15, y + 1, x + 22, y, x + 21, y + 16, x + 22, y + 31,
		x + 10, y + 32, x, y + 31, x + 1, y + 14], '#e0c894');
	for (const lace of [4, 12, 20, 28]) {
		rect(context, x - 2, y + lace, 3, 1, '#f0e4c8');
		rect(context, x + 21, y + lace, 3, 1, '#f0e4c8');
	}

	//the tree
	track(context, [[x + 17, y + 28], [x + 17, y + 8]], '#b84830', 2);
	track(context, [[x + 17, y + 18], [x + 13, y + 12]], '#b84830', 1);
	track(context, [[x + 17, y + 16], [x + 20, y + 11]], '#b84830', 1);
	for (const [dx, dy] of [[17, 6], [13, 11], [20, 10]])
		ellipse(context, x + dx, y + dy, 3, 2, '#94387c');

	//the man with his arms up, and the fire
	rect(context, x + 3, y + 10, 3, 3, ink);
	rect(context, x + 4, y + 13, 1, 9, ink);
	track(context, [[x + 1, y + 11], [x + 4, y + 15], [x + 8, y + 11]], ink, 1);
	track(context, [[x + 2, y + 28], [x + 4, y + 21], [x + 6, y + 28]], ink, 1);
	polygon(context, [x + 7, y + 28, x + 8, y + 23, x + 10, y + 17, x + 12, y + 22, x + 13, y + 28], '#d82038');
	polygon(context, [x + 9, y + 28, x + 10, y + 23, x + 11, y + 28], '#f88070');
	rect(context, x + 2, y + 29, 18, 1, '#7c5430');
}

//rough stones round the fire, and the soot of many years above them
function paintFireplace(context, random) {
	for (let soot = 0; soot < 26; soot++)
		ellipse(context, Math.round(160 + (random() - 0.5) * 34), Math.round(94 - random() * 26), Math.round(4 + random() * 7), 4, '#1c120c30');

	polygon(context, [128, 148, 131, 104, 139, 94, 181, 94, 189, 104, 192, 148], ink);
	for (let row = 0; row < 8; row++) {
		for (let x = 129 + row % 2 * 4; x < 190; x += 9) {
			const y = 95 + row * 6.5,
				inset = Math.max(0, 8 - row * 5);

			if (x < 130 + inset || x > 184 - inset || row > 1 && x > 135 && x < 178)
				continue;

			ellipse(context, x + 4, Math.round(y + 3), 4, 3, ['#6c6860', '#807a70', '#5c5850'][Math.floor(random() * 3)]);
			rect(context, x + 1, Math.round(y + 1), 4, 1, '#a09888');
		}
	}

	polygon(context, [138, 146, 138, 114, 144, 107, 176, 107, 182, 114, 182, 146], '#140c08');
	polygon(context, [124, 147, 196, 147, 200, 152, 120, 152], ink);
	for (let x = 122; x < 197; x += 9) {
		ellipse(context, x + 4, 149, 5, 3, '#6c6860');
		rect(context, x + 1, 147, 5, 1, '#a09888');
	}

	track(context, [[146, 146], [174, 141]], '#4c2c18', 4);
	track(context, [[146, 141], [174, 146]], '#6c4424', 3);
}

//a throne with a jaguar skin over it, between two wooden guards
function paintThrone(context) {
	const x = 233;
	ellipse(context, x, 157, 30, 4, '#24140a70');
	polygon(context, [x - 14, 156, x - 13, 112, x - 16, 100, x - 8, 106, x, 100, x + 8, 106, x + 16, 100, x + 13, 112, x + 14, 156], ink);
	polygon(context, [x - 12, 154, x - 11, 112, x - 13, 104, x - 8, 109, x, 103, x + 8, 109, x + 13, 104, x + 11, 112, x + 12, 154], '#8c5430');
	rect(context, x - 11, 111, 3, 42, '#b8784c');
	ellipse(context, x, 112, 5, 4, ink);
	ellipse(context, x, 112, 4, 3, '#e0a838');
	rect(context, x - 2, 111, 1, 2, ink);
	rect(context, x + 1, 111, 1, 2, ink);
	polygon(context, [x - 8, 118, x + 8, 118, x + 9, 136, x - 9, 136], '#d8a03c');
	polygon(context, [x - 14, 136, x + 14, 136, x + 16, 141, x - 16, 141], '#d8a03c');
	polygon(context, [x - 10, 141, x + 10, 141, x + 6, 149, x, 146, x - 6, 150], '#c08c30');
	for (const [dx, dy] of [[-6, 121], [1, 120], [5, 124], [-3, 127], [3, 131], [-7, 132], [-11, 138], [-4, 138], [4, 139],
		[10, 137], [-5, 144], [5, 143]])
		rect(context, x + dx, dy, 3, 2, '#5c3414');
	for (const side of [-17, 13]) {
		rect(context, x + side, 130, 5, 26, ink);
		rect(context, x + side + 1, 131, 3, 24, '#a0683c');
		rect(context, x + side, 130, 5, 3, '#c83c28');
	}

	for (const [figure, color] of [[214, '#c83c28'], [252, '#3c8484']]) {
		rect(context, figure - 5, 126, 10, 31, ink);
		rect(context, figure - 4, 127, 8, 29, '#94603c');
		rect(context, figure - 4, 127, 2, 29, '#b8784c');
		rect(context, figure - 6, 124, 12, 4, ink);
		rect(context, figure - 5, 125, 10, 2, color);
		rect(context, figure - 3, 130, 3, 3, '#f0e4c8');
		rect(context, figure + 1, 130, 3, 3, '#f0e4c8');
		rect(context, figure - 2, 131, 1, 1, ink);
		rect(context, figure + 2, 131, 1, 1, ink);
		rect(context, figure - 2, 136, 5, 3, ink);
		rect(context, figure - 1, 136, 3, 1, '#f0e4c8');
		rect(context, figure - 4, 142, 8, 2, color);
		rect(context, figure - 1, 144, 1, 11, ink);
	}
}

//masks on the poles, herbs under the rafters, and the drum, the pots and the baskets along the wall
function paintThings(context) {
	for (const [x, main, trim] of [[76, '#c83c28', '#f0e4c8'], [198, '#3c8484', '#e0a838']]) {
		const [, y] = wall(x, 0.06);
		ellipse(context, x, y, 8, 11, ink);
		ellipse(context, x, y, 7, 10, main);
		for (const side of [-5, 1]) {
			rect(context, x + side, y - 3, 4, 3, trim);
			rect(context, x + side + 1, y - 2, 2, 1, ink);
		}

		rect(context, x - 1, y - 8, 2, 10, trim);
		rect(context, x - 3, y + 4, 6, 3, ink);
		for (const tooth of [-3, 0, 2])
			rect(context, x + tooth, y + 4, 1, 1, trim);
	}

	for (const [x, color] of [[58, '#6c8c3c'], [96, '#94a050'], [128, '#5c7c34'], [190, '#6c8c3c'], [222, '#a08c48'], [262, '#5c7c34']]) {
		const [, y] = ring(x, 0.72);
		rect(context, x, y, 1, 6, '#e0c890');
		polygon(context, [x - 1, y + 5, x + 2, y + 5, x + 5, y + 16, x, y + 14, x - 4, y + 17], color);
		rect(context, x - 1, y + 7, 3, 1, '#c83c28');
		for (const leaf of [-3, 0, 3])
			rect(context, x + leaf, y + 13, 1, 4, '#3c5424');
	}

	ellipse(context, 92, 160, 34, 4, '#24140a60');
	for (const [x, y, size, color, band] of [[58, 163, 8, '#b86838', '#f0dcb0'], [72, 164, 6, '#94482c', '#e0a838']]) {
		ellipse(context, x, y - size + 1, size, size, ink);
		ellipse(context, x, y - size + 1, size - 1, size - 1, color);
		rect(context, x - size + 1, y - size, size * 2 - 2, 2, band);
		rect(context, x + size - 3, y - size * 2 + 4, 1, size, fade('#ffb060', 0.6));
		rect(context, x - 4, y - size * 2 - 2, 8, 4, ink);
		rect(context, x - 3, y - size * 2 - 2, 6, 2, color);
	}

	for (const [x, y, wide, tall] of [[84, 161, 16, 12], [87, 149, 10, 7]]) {
		polygon(context, [x - 1, y - tall, x + wide + 1, y - tall, x + wide - 1, y, x + 1, y], ink);
		polygon(context, [x, y - tall + 1, x + wide, y - tall + 1, x + wide - 2, y - 1, x + 2, y - 1], '#c89c58');
		for (let stitch = 0; stitch < wide; stitch += 4)
			rect(context, x + stitch, y - tall + 4, 2, 2, '#7c5430');
	}

	polygon(context, [106, 138, 122, 138, 119, 158, 109, 158], ink);
	polygon(context, [107, 139, 121, 139, 118, 157, 110, 157], '#a04c30');
	polygon(context, [116, 139, 121, 139, 118, 157, 116, 157], '#c86c44');
	ellipse(context, 114, 138, 8, 3, ink);
	ellipse(context, 114, 138, 7, 2, '#f0e4c8');
	for (const x of [109, 114, 118])
		track(context, [[x, 141], [x + 1, 149], [x - 1, 156]], '#f0e4c8', 1);
}

//the things on our side of the room. The daylight from the door behind us falls on them, and the fire draws their edges.
function paintNear(context) {
	for (const gourd of gourds)
		paintGourd(context, ...gourd);

	paintNetted(context, ...netted);
	paintPot(context);
	paintBasket(context);
}

//a bottle gourd on a cord from the rafters: a round belly, a smaller bulb over it and the stalk, with a ring painted round the belly
function paintGourd(context, x, y, size, color, band) {
	const bulb = Math.round(size * 0.55),
		neck = y - size - bulb;

	rect(context, x, 0, 1, neck - bulb, '#e0c890');
	rect(context, x - 1, neck - bulb - 2, 3, 4, '#5c4020');
	ellipse(context, x, neck, bulb + 1, bulb + 2, ink);
	ellipse(context, x, y, size + 1, size + 1, ink);
	for (const [middle, wide, tall] of [[neck, bulb, bulb + 1], [y, size, size]]) {
		ellipse(context, x, middle, wide, tall, color);
		ellipse(context, x, middle, wide, tall, fade('#3c1c10', 0.45));
		ellipse(context, x - 1, middle - 1, wide - 1, tall - 1, color);
	}

	rect(context, x - size + 1, y + 1, size * 2 - 2, 1, band);
	rect(context, x - Math.round(size / 2), y - Math.round(size / 2) - 1, 2, 2, '#f8e4a8');
	rect(context, x + Math.sign(160 - x) * (size - 1), y - 2, 1, 5, '#ffa850');
}

//a round calabash in the net it is carried in
function paintNetted(context, x, y, size) {
	rect(context, x, 0, 1, y - size, '#e0c890');
	track(context, [[x - 4, y - size + 2], [x, y - size - 5], [x + 4, y - size + 2]], '#e0c890', 1);
	ellipse(context, x, y, size + 1, size + 1, ink);
	ellipse(context, x, y, size, size, '#94a044');
	ellipse(context, x, y, size, size, fade('#1c2410', 0.45));
	ellipse(context, x - 1, y - 1, size - 1, size - 1, '#94a044');
	for (let row = -size; row < size; row++) {
		const half = Math.round(size * Math.sqrt(1 - (row + 0.5) * (row + 0.5) / (size * size)));
		for (let column = -half; column < half; column++) {
			if ((column + row + 40) % 6 === 0 || (column - row + 40) % 6 === 0)
				rect(context, x + column, y + row, 1, 1, '#e8d8a0');
		}
	}

	rect(context, x - 5, y - 6, 2, 2, '#e0e8a0');
	rect(context, x - size + 1, y - 2, 1, 5, '#ffa850');
}

//half the width of the pot at a part of its height, from the rim (0) down to the foot (1)
function potWidth(part) {
	if (part < 0.05)
		return pot.wide * 0.6;

	return part < 0.16 ? pot.wide * 0.46 : pot.wide * (0.46 + 0.54 * Math.sin(Math.PI * Math.min(1, (part - 0.16) / 0.84 * 0.9 + 0.07)));
}

function potShape() {
	const rows = Array.from({ length: 30 }, (_, step) => step / 29),
		side = turn => rows.map(part => [pot.x + turn * (potWidth(part) + 1), pot.foot - pot.tall + part * pot.tall - (part ? 0 : 2)]);

	return [...side(-1), ...side(1).reverse()].flat();
}

//the big pot of fired clay, round and painted with a zigzag
function paintPot(context) {
	const { x, foot, wide, tall } = pot,
		top = foot - tall;

	for (let row = 0; row < tall && top + row < 200; row++) {
		const part = row / tall,
			half = Math.round(potWidth(part)),
			band = part > 0.36 && part < 0.6;

		rect(context, x - half - 1, top + row, half * 2 + 2, 1, ink);
		for (let column = -half; column < half; column++) {
			const turn = (column + 0.5) / half,
				zigzag = band && Math.abs((column + 800) % 10 - 5) === Math.round((part - 0.38) * tall * 0.7) % 7,
				line = Math.abs(part - 0.34) < 0.012 || Math.abs(part - 0.63) < 0.012;

			rect(context, x + column, top + row, 1, 1, zigzag || line ? '#f0e0b8' : lit(clay, 2.9 - (turn + 0.25) * (turn + 0.25) * 2.4 - part * 0.8));
		}

		rect(context, x + half - 1, top + row, 1, 1, '#ffa850');
	}

	ellipse(context, x, top, Math.round(wide * 0.6) + 1, 4, ink);
	ellipse(context, x, top, Math.round(wide * 0.6), 3, '#d89858');
	ellipse(context, x, top + 1, Math.round(wide * 0.6) - 2, 2, '#1c0c08');
}

//a carrying basket woven in two colours, full of maize
function paintBasket(context) {
	const { x, foot, top, wide } = basket;
	for (const [cob, lean, husk] of [[-12, -3, 1], [-4, 1, 0], [5, -1, 1], [12, 3, 0], [0, -2, 1]]) {
		const tip = [x + cob + lean, top - 15 - Math.abs(lean)];
		track(context, [[x + cob, top + 2], tip], ink, 7);
		track(context, [[x + cob, top + 2], tip], '#e8b830', 5);
		track(context, [[x + cob - 1, top + 2], [tip[0] - 1, tip[1]]], '#f8dc68', 2);
		rect(context, tip[0] - 4, tip[1] - 4, 2, 2, ink);
		rect(context, tip[0] + 2, tip[1] - 4, 2, 2, ink);
		for (let grain = 1; grain < 16; grain += 2)
			rect(context, x + cob + Math.round(lean * grain / 15) - 2 + grain % 4, top - grain, 1, 1, '#b8841c');
		if (husk)
			track(context, [[x + cob + 3, top + 2], [x + cob + 5, top - 7], [x + cob + 8, top - 10]], '#8ca048', 2);
	}

	for (let row = top; row < 200; row++) {
		const half = wide - Math.round((row - top) / (foot - top) * 6),
			band = Math.floor((row - top) / 3),
			red = band === 4 || band === 5 || band === 9;

		rect(context, x - half - 1, row, half * 2 + 2, 1, ink);
		rect(context, x - half, row, half * 2, 1, red ? '#a83c2c' : band % 2 ? '#b08848' : '#d0ac68');
		for (let rib = -half + (band % 2 ? 1 : 4); rib < half - 1; rib += 6)
			rect(context, x + rib, row, 2, 1, red ? '#7c2418' : '#7c5830');

		rect(context, x + 4, row, half - 4, 1, fade('#1c0c08', 0.3));
		rect(context, x - half, row, 1, 1, '#ffa850');
	}

	rect(context, x - wide - 1, top - 1, wide * 2 + 2, 3, ink);
	rect(context, x - wide, top, wide * 2, 1, '#e8cc88');
}

//an ordinary fire that cooks an ordinary dinner, as the light of it goes over the room
function paintLife(context, time) {
	const flicker = Math.round(Math.sin(time / 170) * 2 + Math.sin(time / 73));
	ellipse(context, 160, 156, 78 + flicker * 2, 18, '#f0902018');
	ellipse(context, 160, 152, 48 + flicker, 11, '#f8a03028');
	ellipse(context, 160, 118, 62 + flicker * 2, 44, '#f0802010');

	paintFlames(context, time, 152, 144, '#f08020');
	paintFlames(context, time + 700, 167, 144, '#f08020');
	rect(context, 160, 107, 1, 10, '#807a70');
	ellipse(context, 160, 122, 8, 6, ink);
	ellipse(context, 159, 122, 6, 4, '#4c4844');
	rect(context, 152, 116, 17, 2, '#6c6860');
	for (const x of [155, 161, 165])
		rect(context, x, 114 - Math.floor(time / 260 + x) % 3, 1, 2, '#e8e4d8a0');

	paintSmoke(context, time, 157, 94, 82, '#c8c0b4');

	//dust in the beam of the sun
	for (let mote = 0; mote < 16; mote++) {
		const fall = (time / 16000 + mote * 0.137) % 1,
			y = apex[1] + 4 + fall * (patch[1] - apex[1] - 4),
			middle = apex[0] + fall * (patch[0] - apex[0]);

		rect(context, Math.round(middle + Math.sin(mote * 5 + time / 1900) * (3 + fall * 6)), Math.round(y), 1, 1, '#fff8dc90');
	}

	paintMonkey(context, time);
}

//sits on a ring of the roof, as if the house were his
function paintMonkey(context, time) {
	const [x, y] = ring(232, 0.72),
		swing = Math.sin(time / 600) * 4,
		look = Math.floor(time / 1700) % 3 - 1,
		fur = '#7c5030';

	track(context, [[x + 3, y - 2], [x + 5 + swing / 2, y + 8], [x + 3 + swing, y + 15], [x + 7 + swing, y + 17]], ink, 2);
	ellipse(context, x, y - 5, 5, 6, ink);
	ellipse(context, x, y - 5, 4, 5, fur);
	rect(context, x - 5, y - 2, 4, 3, fur);
	rect(context, x + 2, y - 2, 4, 3, fur);
	ellipse(context, x, y - 13, 5, 5, ink);
	ellipse(context, x, y - 13, 4, 4, fur);
	for (const side of [-6, 4])
		rect(context, x + side, y - 14, 2, 3, skin);
	ellipse(context, x + look, y - 12, 3, 3, '#d8a878');
	if (time % 3700 > 150) {
		rect(context, x + look - 2, y - 14, 1, 2, ink);
		rect(context, x + look + 1, y - 14, 1, 2, ink);
	}

	rect(context, x + look - 1, y - 10, 2, 1, '#7c3c24');
}

//stands beside the chief, where his hand can reach it
function paintStaff(context) {
	const x = 205;
	rect(context, x - 1, 116, 3, 47, ink);
	rect(context, x - 1, 117, 2, 45, '#a0683c');
	for (const [y, color] of [[126, '#c83c28'], [130, '#e0a838'], [150, '#3c8484']])
		rect(context, x - 1, y, 3, 2, color);
	ellipse(context, x, 113, 4, 4, ink);
	ellipse(context, x, 113, 3, 3, '#f0e4c8');
	rect(context, x - 2, 112, 2, 2, ink);
	rect(context, x + 1, 112, 1, 2, ink);
	track(context, [[x + 2, 119], [x + 6, 122], [x + 6, 128]], '#c83c28', 2);
	track(context, [[x + 2, 119], [x + 4, 123], [x + 3, 129]], '#f0e4c8', 1);
}

//the frame of the door we look in through, with its beads, in the colours it has outside
function paintCurtain(context, time) {
	for (let y = 0; y < 200; y += 8) {
		for (const x of [0, 315])
			rect(context, x, y, 5, 8, doorColors[y / 8 % 3]);
	}

	rect(context, 5, 0, 1, 200, ink);
	rect(context, 314, 0, 1, 200, ink);
	for (const left of [true, false]) {
		for (let strand = 0; strand < 6; strand++) {
			const long = 66 - strand * 11,
				start = left ? 9 + strand * 6 : 310 - strand * 6;

			for (let y = 0; y < long; y += 3) {
				const x = Math.round(start + Math.sin(time / 1100 + strand * 0.5) * y / 26);
				rect(context, x, y, 2, 2, strand % 2 ? '#d8a838' : '#c83c28');
				rect(context, x, y, 1, 1, '#f0e4c8');
			}
		}
	}
}
