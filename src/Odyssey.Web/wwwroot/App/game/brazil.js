import { dither, ellipse, gradient, polygon, rect, seeded, track } from '../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from './brno.js';

//shared parts of the Brazil screens: the ground, the exits at the sides, which lead to the jungle map by default, and the jungle behind
export const groundFloor = streetFloor;

export const groundRoom = streetRoom;

export function jungleExit(id, name, side, room = 'jungleMap', entry = undefined) {
	return sideExit(id, name, side, room, entry);
}

export function paintJungle(context, width) {
	gradient(context, 0, 0, width, groundFloor, ['#70a8d8', '#a0c8e0', '#d0e0c0']);
	for (let x = -10; x < width; x += 36) {
		rect(context, x + 14, 70, 6, groundFloor - 70, '#5a3a1a');
		ellipse(context, x + 17, 64, 26, 22, '#2a6a2a', '#3a8a3a', 0.4);
	}
}

export function paintGround(context, width, height, light = '#a8885a', dark = '#987848') {
	dither(context, 0, groundFloor, width, height - groundFloor, light, dark, 0.4);
}

//the jungle seen from higher up: a band of treetops at the far edge of the clearing, which starts there
export function paintClearing(context, width, far, light = '#a8885a', dark = '#987848') {
	gradient(context, 0, 0, width, far, ['#70a8d8', '#a0c8e0', '#d0e0c0']);
	for (let x = -10; x < width; x += 24)
		ellipse(context, x + 12, far - 8, 16, 14, '#2a6a2a', '#3a8a3a', 0.4);

	dither(context, 0, far, width, groundFloor - far, light, dark, 0.4);
}

//tall clouds over two ridges of blue hills, for a forest whose foot is at far
export function paintSky(context, width, far) {
	gradient(context, 0, 0, width, far, ['#3888d0', '#78b8e0', '#c4e0dc', '#f0ecc8']);
	for (const [x, y, size] of [[64, 34, 13], [176, 26, 16], [288, 38, 10]]) {
		for (const [dx, dy, part, color] of [[0, 2, 1.1, '#c0d4dc'], [-0.9, 4, 0.8, '#c8dce4'], [1, 4, 0.9, '#b8ccd8'], [-0.4, -4, 0.9, '#f0f6f4'],
			[0.5, -7, 0.8, '#ffffff'], [0.1, -13, 0.6, '#ffffff'], [-0.9, 0, 0.6, '#f4f8f4']])
			ellipse(context, Math.round(x + dx * size), y + dy, Math.round(size * part), Math.round(size * part * 0.7), color);
		rect(context, x - size * 2, y + size * 0.7, size * 4, 3, '#a8c4d060');
	}

	polygon(context, [0, 56, 34, 44, 66, 54, 104, 38, 140, 52, 178, 46, 214, 34, 250, 50, 290, 42, width, 52, width, far, 0, far],
		'#7ca4b8', '#88b0c0', 0.3);
	polygon(context, [0, 62, 46, 54, 92, 60, 150, 52, 200, 58, 262, 50, width, 60, width, far, 0, far], '#648c90', '#6c9894', 0.3);
}

//the rainforest from its edge: two hazy rows of crowns, and in front of them the tall trees on pale trunks, with lianas between them,
//darkness behind them and broad leaves at their feet
export function paintForest(context, width, far, seed = 44) {
	const random = seeded(seed);
	for (const [rise, low, high, colors] of [[24, 5, 9, ['#5c9484', '#6ca48c', '#80b498']], [17, 6, 11, ['#3c7854', '#4c8c5c', '#64a068']]]) {
		rect(context, 0, far - rise, width, rise, colors[0]);
		let hill = 0;
		for (let x = -4; x < width + 8; x += 5 + random() * 8) {
			hill = hill * 0.6 + (random() - 0.5) * 9;
			paintCrown(context, random, x, far - rise - hill, low + random() * (high - low), colors);
		}

		for (let wisp = 0; wisp < 9; wisp++)
			ellipse(context, Math.round(random() * width), Math.round(far - rise + 5 + random() * 5), Math.round(16 + random() * 22), 3, '#e4f0e42c');
	}

	//the dark under the roof of leaves
	rect(context, 0, far - 16, width, 16, '#10241c');
	for (let gap = 0; gap < 26; gap++)
		rect(context, random() * width, far - 14 + random() * 8, 2 + random() * 5, 2 + random() * 5, gap % 3 ? '#1c3c28' : '#3c6c48');

	const trees = [];
	for (let x = 4; x < width; x += 9 + random() * 17)
		trees.push({ x, top: far - 17 - random() * 8, tall: false });
	for (const x of [0.14, 0.37, 0.58, 0.83])
		trees.push({ x: width * x + random() * 12, top: far - 38 - random() * 9, tall: true });

	for (const { x, top, tall } of trees) {
		const lean = (random() - 0.5) * 6,
			wide = tall ? 3 : 1 + random() * 2;

		track(context, [[x, far], [x + lean, top]], '#8c8064', wide);
		track(context, [[x + wide / 2, far], [x + lean + wide / 2, top]], '#5c543c', 1);
		if (tall) {
			polygon(context, [x - 4, far, x, far - 8, x + 3, far - 8, x + 6, far], '#7c7058');
			track(context, [[x + lean * 0.8, top + 9], [x + lean - 9, top + 1]], '#7c7058', 1);
			track(context, [[x + lean * 0.8, top + 7], [x + lean + 9, top]], '#7c7058', 1);
		}
	}

	for (const { x, top, tall } of trees) {
		if (tall) {
			for (const [dx, dy, size] of [[-11, 1, 7], [11, 0, 7], [-5, -3, 8], [5, -4, 8]])
				paintCrown(context, random, x + dx, top + dy, size, ['#1c4c30', '#2c6c38', '#4c9444'], 0.5);
		} else {
			for (const side of [-6, 5, 0])
				paintCrown(context, random, x + side + random() * 3, top + random() * 6, 6 + random() * 4, ['#183c28', '#265c32', '#3c7c3c']);
		}
	}

	//lianas from crown to crown, and some that only hang
	for (let x = 6; x < width; x += 14 + random() * 22) {
		const long = 8 + random() * 14,
			y = far - 15 - random() * 3;

		track(context, [[x, y], [x + long * 0.3, y + 6], [x + long * 0.7, y + 6], [x + long, y]], '#5c8c40', 1);
		rect(context, x + long + 3, y, 1, 6 + random() * 8, '#4c7c3c');
	}

	//ferns and broad leaves at the edge
	for (let x = -2; x < width + 4; x += 4 + random() * 6) {
		const tall = 4 + random() * 7,
			leaf = random() < 0.5 ? '#183c28' : '#34743c';

		for (const [dx, up] of [[-1, 0.5], [-0.5, 1], [0.4, 1], [1, 0.55]])
			track(context, [[x, far], [x + dx * tall * 0.5, far - tall * up], [x + dx * tall, far - tall * up * 0.6]], dx < 0 ? leaf : '#4c9040', 1);
		if (random() < 0.16)
			rect(context, x, far - tall, 2, 2, random() < 0.5 ? '#e84c5c' : '#f0b040');
	}

	rect(context, 0, far - 1, width, 1, '#183c28');
}

//a clump of leaves, dark below and lit from the upper left; flat ones spread out like umbrellas
function paintCrown(context, random, x, y, size, [dark, middle, light], flat = 0.75) {
	const tall = size * flat;
	ellipse(context, Math.round(x), Math.round(y), Math.round(size), Math.round(tall), dark);
	ellipse(context, Math.round(x - size * 0.15), Math.round(y - tall * 0.3), Math.round(size * 0.75), Math.round(tall * 0.6), middle);
	for (let leaf = 0; leaf < size * 3; leaf++) {
		const angle = random() * Math.PI * 2,
			out = 0.3 + random() * 0.85,
			up = Math.sin(angle) * out;

		rect(context, x + Math.cos(angle) * out * size, y + up * tall, 1 + random() * 2, 1, up < -0.2 ? light : up < 0.4 ? middle : dark);
	}
}

//the palms that look over the forest
export function paintPalms(context, far) {
	for (const [x, foot, tall, lean] of [[28, 6, 34, 3], [108, 4, 30, -3], [128, 3, 40, 4], [206, 4, 34, -4], [232, 6, 26, 2], [302, 2, 38, -3]])
		paintPalm(context, x, far - foot, tall, lean, '#6c5840', '#2c6c34', '#4c9440');
}

export function paintPalm(context, x, foot, tall, lean, bark, leaf, light) {
	const top = [x + lean, foot - tall];
	track(context, [[x, foot], [x + lean * 0.3, foot - tall * 0.5], top], bark, tall > 60 ? 4 : 2);
	const long = tall > 60 ? 24 : 11;
	for (const [dx, dy, drop] of [[-1, -0.25, 0.5], [-0.8, -0.6, 0.1], [-0.2, -0.75, -0.3], [0.5, -0.7, -0.1], [0.95, -0.35, 0.4],
		[0.75, 0.1, 0.8], [-0.7, 0.15, 0.8]]) {
		const bend = [top[0] + dx * long * 0.6, top[1] + dy * long * 0.6],
			end = [top[0] + dx * long, top[1] + drop * long * 0.6];

		track(context, [top, bend, end], leaf, tall > 60 ? 3 : 2);
		track(context, [[top[0], top[1] - 1], [bend[0], bend[1] - 1]], light, 1);
		if (tall > 60) {
			for (let part = 0.2; part < 1; part += 0.16)
				track(context, [[bend[0] + (end[0] - bend[0]) * part, bend[1] + (end[1] - bend[1]) * part],
					[bend[0] + (end[0] - bend[0]) * part + dx * 2, bend[1] + (end[1] - bend[1]) * part + 6]], leaf, 1);
		}
	}
}

//a leaf as long as an arm, from its stem at x and y; it bends down towards the tip
export function paintLeaf(context, x, y, long, angle, [dark, middle, light]) {
	const at = (along, out) => [x + Math.cos(angle) * along * long - Math.sin(angle) * out * long,
		y + Math.sin(angle) * along * long + Math.cos(angle) * out * long + along * along * long * 0.3];

	polygon(context, [...at(0, 0), ...at(0.35, 0.22), ...at(0.7, 0.18), ...at(1, 0), ...at(0.7, -0.18), ...at(0.35, -0.22)], dark);
	polygon(context, [...at(0.05, 0), ...at(0.4, 0.17), ...at(0.7, 0.13), ...at(0.94, 0)], middle);
	track(context, [at(0, 0), at(0.5, 0), at(0.97, 0)], light, 1);
}

//tufts of grass: one out of every few stands near the camera, and the others at the far edge of the ground, at the y that farY gives for an x
export function paintTufts(context, random, width, count, farY, { every = 3, nearY = 190, farTall = 3, light = '#74a044' } = {}) {
	for (let tuft = 0; tuft < count; tuft++) {
		const near = tuft % every === 0,
			x = Math.round(random() * width),
			y = Math.round(near ? nearY + random() * (200 - nearY) : farY(x)),
			tall = near ? 6 : farTall;

		for (const lean of [-2, 0, 2])
			track(context, [[x, y], [x + lean, y - tall + Math.abs(lean) / 2]], lean ? '#4c7c34' : light, 1);
	}
}

//trodden earth from the row at far down, with puddles given as x, y and the two radii
export function paintEarth(context, width, height, far, random, puddles) {
	dither(context, 0, far, width, height - far, '#b88c58', '#a87c4c', 0.35);
	for (let patch = 0; patch < 46; patch++) {
		const y = far + 14 + random() * (height - far - 14);
		ellipse(context, Math.round(random() * width), Math.round(y), Math.round(8 + random() * 22), Math.round(1 + random() * 4),
			patch % 2 ? '#94683c38' : '#d0a46c38');
	}

	for (const [x, y, wide, tall] of puddles) {
		ellipse(context, x, y, wide + 2, tall + 1, '#7c5834');
		ellipse(context, x, y, wide, tall, '#7ca8b8');
		ellipse(context, x - wide * 0.2 | 0, y - 1, wide * 0.6 | 0, Math.max(1, tall - 2), '#b4d4d8');
	}
}
