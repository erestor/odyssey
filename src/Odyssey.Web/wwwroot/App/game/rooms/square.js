import { dither, ellipse, gradient, polygon, rect, seeded } from '../../engine/paint.js';
import { rain, sideExit, streetRoom } from '../brno.js';
import { track } from '../maps.js';
import { paintOn, plane } from '../view.js';

//Slovanské náměstí with the park and the grammar school. Haquel hides in a pile of leaves once Marinel has read his note,
//and comes out when Marinel brings Dundy home.
const hidden = g => g.flag('readNote') && !g.flag('dundyFree'),
	ground = 96, //the park is seen from a first floor window, so most of the screen is its ground
	road = 104,
	every = 21000;

//the road of the trolleybus runs through the park along its edge, away from the camera into the street to the left of the school:
//how far down the screen it is at a distance, and its middle and half its width there
const roadY = distance => ground + (200 - ground) / distance,
	middleOf = y => 96 + (y - ground) * 24 / (200 - ground),
	halfRoad = y => (y - ground) * 44 / (200 - ground),
	//the houses along that street
	houses = plane(0, 100, 58, 82, 96, 22),
	lineNumber = ['.#..###.###', '##....#...#', '.#..###.###', '.#....#.#..', '###.###.###'], //132
	autumn = ['#8a4a20', '#b0642a', '#c88830', '#d8a840', '#7a7a34'];

export default {
	name: 'Slovanské náměstí',
	music: 'brno',
	...streetRoom,
	walkArea: [0, road, 320, road, 320, 199, 0, 199],
	scaling: { top: road, topScale: 0.6, bottom: 199, bottomScale: 1.1 },
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		school: { x: 196, y: 110, dir: 'S' },
		rescue: { x: 150, y: 180, dir: 'E' }
	},
	onEnter: async (g, { entry }) => {
		g.actor('haquel').visible = g.flag('dundyFree');
		if (entry === 'rescue')
			await g.cutscene(comeOut);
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
		sideExit('map', 'Brno', 'left'),
		trolleybus('trolleybus', false),
		trolleybus('trolleybusNear', true),
		{
			id: 'school',
			name: 'Grammar school',
			x: 148,
			y: 30,
			width: 96,
			height: 64,
			walkTo: { x: 196, y: 106, dir: 'N' },
			look: g => g.say('The grammar school on Slovanské náměstí. Grey, solid and full of children.'),
			exit: { room: 'school', entry: 'square' }
		},
		{
			id: 'benches',
			name: 'Benches',
			x: 12,
			y: 128,
			width: 60,
			height: 16,
			walkTo: { x: 42, y: 152, dir: 'N' },
			draw: paintBenches,
			look: g => g.say('Park benches. Pensioners keep them warm in shifts.'),
			interact: waitOnBench
		},
		{
			id: 'leaves',
			name: 'Leaves',
			x: 14,
			y: 164,
			width: 44,
			height: 16,
			walkTo: { x: 36, y: 186, dir: 'N' },
			look: g => g.say('Fallen leaves. October in Brno.'),
			interact: async g => {
				if (g.has('leaf')) {
					await g.say('One leaf is enough. I\'m not starting a collection.');
					return;
				}

				g.give('leaf');
				await g.say('A nice brown leaf. You never know.');
			}
		},
		{
			id: 'pile',
			name: 'Pile of leaves',
			x: 222,
			y: 150,
			width: 36,
			height: 20,
			baseline: 170,
			visible: hidden,
			walkTo: { x: 212, y: 180, dir: 'E' },
			draw: paintPile,
			look: g => g.say('A pile of leaves. With eyes.'),
			interact: g => g.dialog('haquel')
		},
		rain
	]
};

//waiting on the bench moves time on to four o'clock, Shadow's appointment, once Marinel has the mask to pass for Dolphine
async function waitOnBench(g) {
	if (g.flag('afternoon')) {
		await g.say('It\'s past four already. No time to sit around.');
		return;
	}

	if (!g.flag('sawCalendar')) {
		await g.say('No time to sit around. Not yet.');
		return;
	}

	if (!g.has('mask')) {
		await g.say('Wait until four, and then what? Shadow lets in only Dolphine. I\'d need to look like a dolphin.');
		return;
	}

	await g.cutscene(async () => {
		await g.narrate('Marinel sits on the bench and waits until four o\'clock.');
		await g.narrate('Clouds gather over Brno.');
	});
	g.setFlag('afternoon');
}

//after the rescue Haquel comes out of the leaves, now willing to help, and gives Shadow's address
async function comeOut(g) {
	await g.say('haquel', 'Dundy is home? Then I can come out.');
	g.sound('rustle');
	await g.narrate('Haquel climbs out of the leaves and brushes himself off.');
	await g.say('haquel', 'Shadow of the Beast, Dundy says. He lives in a house by the Street. Here, I wrote down the address.');
	await g.say('Shadow of the Beast. Next stop.');
}

//the trolleybus that runs through the park, now away into the street beside the school and now back from it.
//It is two objects, so that it passes behind Marinel while it is far and in front of him once it is near.
function trolleybus(id, near) {
	const here = g => {
		const distance = trolleybusDistance(g.time);
		return distance !== null && roadY(distance) >= 150 === near;
	};

	return {
		id,
		name: 'Trolleybus',
		x: near ? 80 : 74,
		y: near ? 100 : 76,
		width: near ? 110 : 60,
		height: near ? 99 : 74,
		baseline: near ? 199 : road + 1,
		visible: here,
		draw: (context, time) => paintTrolleybus(context, trolleybusDistance(time), Math.floor(time / every) % 2),
		look: g => g.say('A trolleybus, right through the middle of the park. The pigeons know the timetable.')
	};
}

//how far away the trolleybus is at the time, or null while none is passing
function trolleybusDistance(time) {
	const part = time % every / 9000;
	if (part > 1)
		return null;

	return 0.75 + 11 * (Math.floor(time / every) % 2 ? 1 - part : part);
}

//seen from behind or from the front, with its poles up to the wires
function paintTrolleybus(context, distance, coming) {
	const y = Math.round(roadY(distance)),
		width = Math.round(halfRoad(y) * 1.1),
		height = Math.round(width * 1.2),
		middle = middleOf(y),
		x = Math.round(middle - width / 2),
		top = y - height,
		//a part of it, given in hundredths of its width and height
		part = (left, down, wide, tall, color) => {
			const from = x + Math.round(width * left / 100),
				start = top + Math.round(height * down / 100);

			rect(context, from, start, Math.max(1, x + Math.round(width * (left + wide) / 100) - from),
				Math.max(1, top + Math.round(height * (down + tall) / 100) - start), color);
		};

	for (const side of [-1, 1])
		polygon(context, [middle + side * width * 0.15, top, middle + side * width * 0.15 + 1, top, middle + side * width * 0.14 + 1, y - width * 2.9,
			middle + side * width * 0.14, y - width * 2.9], '#2a2a2a');

	part(-4, 97, 108, 5, '#00000050');
	part(8, 88, 18, 12, '#141418');
	part(74, 88, 18, 12, '#141418');
	part(3, 0, 94, 4, '#a09880');
	part(0, 3, 100, 89, '#e4dcc0');
	part(0, 54, 100, 34, '#b02c28');
	part(0, 54, 100, 3, '#d85048');
	part(0, 88, 100, 4, '#3c3a40');
	part(0, 3, 4, 85, '#00000020');
	part(96, 3, 4, 85, '#00000038');

	//the number of the line in its window
	if (width >= 16) {
		const size = width >= 44 ? 2 : 1;
		rect(context, Math.round(middle - 5.5 * size) - 2, top + 1, 11 * size + 4, 5 * size + 2, '#181818');
		for (const [row, dots] of lineNumber.entries()) {
			for (let dot = 0; dot < dots.length; dot++) {
				if (dots[dot] === '#')
					rect(context, Math.round(middle - 5.5 * size) + dot * size, top + 2 + row * size, size, size, '#f8e860');
			}
		}
	}

	if (coming) {
		part(6, 19, 88, 33, '#2c3850');
		part(8, 21, 40, 20, '#50688c');
		part(52, 21, 40, 12, '#50688c');
		part(49, 19, 2, 33, '#1c1c20');

		//the driver with his cap
		part(62, 30, 15, 12, '#d8a888');
		part(60, 26, 19, 5, '#283050');
		part(57, 42, 25, 10, '#4c6080');
		part(14, 46, 20, 2, '#101014');
		part(60, 48, 22, 2, '#101014');
		part(36, 62, 28, 8, '#901c1c');
		part(8, 68, 14, 9, '#fff8d0');
		part(78, 68, 14, 9, '#fff8d0');
		part(24, 71, 5, 4, '#f0a030');
		part(71, 71, 5, 4, '#f0a030');
		part(40, 78, 20, 6, '#f0f0f0');
		part(-6, 24, 5, 12, '#202024');
		part(101, 24, 5, 12, '#202024');
	}
	else {
		part(14, 19, 72, 26, '#2c3850');
		part(16, 21, 30, 10, '#50688c');
		part(26, 34, 10, 11, '#584438');
		part(56, 32, 11, 13, '#48404c');
		part(22, 60, 56, 20, '#982420');
		for (let slat = 63; slat < 79; slat += 5)
			part(26, slat, 48, 2, '#701818');
		part(5, 60, 9, 12, '#ff4830');
		part(86, 60, 9, 12, '#ff4830');
		part(5, 74, 9, 6, '#f0a030');
		part(86, 74, 9, 6, '#f0a030');
		part(88, 4, 2, 52, '#60605c');
		part(95, 4, 2, 52, '#60605c');
		for (let rung = 10; rung < 54; rung += 9)
			part(88, rung, 9, 2, '#60605c');
	}
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, ground, ['#7c98c4', '#a0b8d4', '#d0d8d8']);
	for (const [x, y, wide] of [[96, 14, 30], [282, 26, 34], [30, 10, 20]]) {
		ellipse(context, x, y, wide, 3, '#c4d0e0');
		ellipse(context, x + 8, y - 2, wide / 2, 4, '#dce4ea');
	}

	paintHouses(context);
	paintSchool(context);
	for (const [x, tall] of [[286, 62], [300, 70], [314, 58]])
		paintPoplar(context, x, tall);
	paintTree(context, 24, 99, 54, 20, 23, 3);
	paintTree(context, 134, 99, 64, 11, 14, 9);
	paintLawn(context, width, height);
	paintRoad(context, height);
	paintBareTree(context);
	paintHeap(context, 36, 172, 20, 8, 5);

	//the rake beside the heap, with its teeth up
	track(context, [[58, 184], [80, 162]], '#6c4824', 2);
	track(context, [[54, 181], [61, 188]], '#50545a', 2);
	for (let tooth = 0; tooth < 5; tooth++)
		rect(context, 52 + tooth * 2, 178 + tooth * 2, 1, 3, '#50545a');

	//a shrub in the near corner
	const random = seeded(44);
	for (const [x, y, wide, tall] of [[300, 198, 30, 14], [266, 203, 20, 11]]) {
		ellipse(context, x, y, wide, tall, '#2c5028');
		for (let leaf = 0; leaf < wide * 5; leaf++) {
			const angle = random() * Math.PI,
				away = Math.sqrt(random()) * 0.95;

			rect(context, x + Math.cos(angle) * wide * away, y - Math.sin(angle) * tall * away, 3, 2,
				['#3c6a32', '#4c7e3c', '#24441f', '#a05028'][Math.floor(random() * 3.3)]);
		}
	}
}

//the old houses on the left side of the street that the road runs on into, each with a front of its own
function paintHouses(context) {
	rect(context, 82, 84, 30, 14, '#98a0b0');
	rect(context, 100, 76, 12, 22, '#b4a494');
	polygon(context, [98, 77, 102, 71, 113, 71, 113, 77], '#8c5448');
	rect(context, 84, 82, 12, 16, '#a89c90');
	polygon(context, [83, 83, 86, 78, 95, 78, 97, 83], '#845044');
	for (const [x, y] of [[102, 80], [107, 80], [102, 87], [107, 87], [86, 85], [91, 85], [86, 91], [91, 91]])
		rect(context, x, y, 2, 4, '#4c5870');

	const fronts = [
		{ from: 0, to: 0.34, top: 1, wall: '#d8c488', shade: '#ccb67a', roof: '#944a38', windows: 3, balcony: 1 },
		{ from: 0.34, to: 0.62, top: 0.88, wall: '#c48c74', shade: '#b8806a', roof: '#7c4034', windows: 3 },
		{ from: 0.62, to: 0.83, top: 1.06, wall: '#a4b09c', shade: '#98a490', roof: '#8c5040', windows: 2, balcony: 0 },
		{ from: 0.83, to: 1, top: 0.94, wall: '#d4ccc0', shade: '#c8bfb2', roof: '#7c4438', windows: 2 }
	];

	for (const { from, to, top, wall, shade, roof, windows, balcony } of fronts) {
		const gap = (to - from) / windows;
		paintOn(context, houses, from, to, top, top + 0.14, roof);
		paintOn(context, houses, from, to, 0, top, wall, shade, 0.3);
		paintOn(context, houses, to - 0.015, to, 0, top, shade);
		paintOn(context, houses, from, to, top - 0.03, top + 0.02, '#ece4d0');
		paintOn(context, houses, from, to, 0.35, 0.38, '#ece4d0');
		for (let window = 0; window < windows; window++) {
			const left = from + gap * (window + 0.28),
				right = left + gap * 0.46;

			for (const low of [0.43, 0.67]) {
				paintOn(context, houses, left - 0.01, right + 0.01, low - 0.02, low + 0.19, '#ece4d0');
				paintOn(context, houses, left, right, low, low + 0.17, '#44506c');
				paintOn(context, houses, left, (left + right) / 2, low + 0.09, low + 0.17, '#8094b4');
			}

			paintOn(context, houses, left, right, window ? 0.16 : 0, 0.31, window ? '#44506c' : '#5c3820');
			if (window === balcony) {
				paintOn(context, houses, left - 0.02, right + 0.02, 0.63, 0.66, '#d0c8b4');
				paintOn(context, houses, left - 0.02, right + 0.02, 0.66, 0.73, '#34383c', wall, 0.5);
			}
		}
	}

	//cars parked along them
	for (const [x, y, size, color, light] of [[34, 94, 1, '#b83830', '#d86858'], [54, 94, 0.8, '#e0dccc', '#f8f4e8'], [69, 94, 0.6, '#3c6490', '#6890b8']]) {
		rect(context, x, y - 4 * size, 18 * size, 5 * size, color);
		polygon(context, [x + 3 * size, y - 4 * size, x + 6 * size, y - 8 * size, x + 13 * size, y - 8 * size, x + 16 * size, y - 4 * size], light);
		rect(context, x + 6 * size, y - 7 * size, 3 * size, 3 * size, '#303c50');
		rect(context, x + 10 * size, y - 7 * size, 3 * size, 3 * size, '#303c50');
	}
}

//the grammar school: the middle with its gable, two wings under red tiles, and the porch of brick that its own screen shows
function paintSchool(context) {
	for (const [x, y] of [[146, 42], [244, 42], [172, 20], [216, 20]]) {
		rect(context, x, y, 5, 14, '#8c5444');
		rect(context, x - 1, y, 7, 2, '#a87460');
	}

	paintTiles(context, 116, 276, 50, 62, 16);
	paintTiles(context, 151, 241, 27, 44, 14);
	for (const x of [132, 256]) {
		polygon(context, [x - 4, 58, x, 53, x + 4, 58], '#7c3428');
		rect(context, x - 2, 56, 4, 3, '#34405c');
	}

	dither(context, 120, 62, 152, 36, '#d8ccb0', '#ccc0a2', 0.3);
	dither(context, 156, 44, 80, 54, '#e8dec4', '#dcd2b6', 0.3);
	rect(context, 120, 92, 152, 6, '#8c8a86');
	for (const [from, to, y] of [[118, 156, 62], [236, 274, 62], [153, 239, 44]]) {
		rect(context, from, y, to - from, 2, '#f4ecd8');
		rect(context, from + 2, y + 2, to - from - 4, 1, '#a89c84');
	}

	rect(context, 156, 62, 80, 1, '#f4ecd8');
	rect(context, 120, 78, 152, 1, '#f4ecd8');
	for (const x of [156, 178, 211, 233])
		rect(context, x, 46, 3, 46, '#f4ecd8');

	//the gable with its round window, between two scrolls
	polygon(context, [176, 44, 180, 34, 188, 30, 196, 19, 204, 30, 212, 34, 216, 44], '#f4ecd8');
	polygon(context, [180, 44, 183, 36, 190, 32, 196, 23, 202, 32, 209, 36, 212, 44], '#e0d4b8');
	ellipse(context, 196, 35, 4, 4, '#f4ecd8');
	ellipse(context, 196, 35, 3, 3, '#34405c');
	rect(context, 195, 13, 2, 7, '#5c6068');

	for (const x of [124, 134, 144, 162, 170, 184, 193, 202, 216, 224, 241, 251, 261]) {
		const middle = x > 156 && x < 236;
		for (const y of middle ? [49, 66, 82] : [67, 82]) {
			if (y === 82 && x > 180 && x < 212)
				continue;

			rect(context, x - 1, y - 1, 8, 11, '#f8f2e2');
			rect(context, x, y, 6, 9, '#3c4864');
			rect(context, x, y, 3, 3, '#7c90b0');
			rect(context, x + 3, y, 1, 9, '#e8e0cc');
			rect(context, x, y + 4, 6, 1, '#e8e0cc');
			rect(context, x - 1, y + 10, 8, 1, '#a89c84');
		}
	}

	//the porch under its slab of concrete, with the statue beside it
	rect(context, 182, 79, 28, 19, '#b4703a');
	for (let y = 81; y < 98; y += 3)
		rect(context, 182, y, 28, 1, '#985828');
	rect(context, 178, 76, 36, 4, '#bcbab2');
	rect(context, 178, 79, 36, 1, '#88867e');
	rect(context, 189, 82, 14, 16, '#2c2018');
	rect(context, 191, 84, 5, 13, '#8c5428');
	rect(context, 197, 84, 5, 13, '#8c5428');
	rect(context, 192, 86, 3, 7, '#586868');
	rect(context, 198, 86, 3, 7, '#586868');
	rect(context, 174, 91, 5, 7, '#a8a69e');
	rect(context, 175, 82, 3, 9, '#c8c6be');
	rect(context, 175, 80, 3, 2, '#b4b2aa');
}

//a roof with rows of tiles, its sides leaning in by so many pixels
function paintTiles(context, left, right, top, foot, lean) {
	polygon(context, [left, foot, left + lean, top, right - lean, top, right, foot], '#a44838');
	for (let y = top + 2; y < foot; y += 3) {
		const inset = lean * (foot - y) / (foot - top);
		rect(context, left + inset, y, right - left - inset * 2, 1, '#84342a');
		for (let x = left + inset + y % 2 * 3; x < right - inset - 3; x += 9)
			rect(context, x, y - 1, 2, 1, '#c46450');
	}

	rect(context, left + lean - 1, top - 1, right - left - lean * 2 + 2, 1, '#c46450');
}

//a crown of clumps of leaves, darker below, that lets the sky through at its edge
function paintTree(context, x, foot, middle, wide, tall, seed) {
	const random = seeded(seed);
	polygon(context, [x - 2, foot, x - 1, middle, x + 2, middle, x + 3, foot], '#4c3424');
	track(context, [[x, middle + tall - 2], [x - wide / 2, middle]], '#4c3424', 2);
	track(context, [[x + 1, middle + tall - 5], [x + wide / 2, middle - 4]], '#4c3424', 2);
	for (let clump = 0; clump < wide * 5; clump++) {
		const angle = random() * Math.PI * 2,
			away = Math.sqrt(random()),
			high = Math.sin(angle) * away,
			tone = Math.max(0, Math.min(4, Math.floor(1.8 - high * 1.8 + random() * 1.4)));

		ellipse(context, Math.round(x + Math.cos(angle) * away * wide), Math.round(middle + high * tall),
			2 + Math.floor(random() * 3), 2, autumn[random() > 0.88 ? 4 : tone]);
	}
}

function paintPoplar(context, x, tall) {
	const random = seeded(x);
	rect(context, x - 1, 80, 2, 18, '#44301c');
	for (let leaf = 0; leaf < tall * 3; leaf++) {
		const up = random(),
			half = Math.sin(Math.PI * Math.min(1, up * 0.9 + 0.12)) * 6 + 1;

		rect(context, Math.round(x + (random() * 2 - 1) * half), Math.round(90 - up * tall), 2, 4,
			['#2c4a26', '#3c5e2e', '#50703a', '#8c8a3a'][Math.floor(random() * 3.2)]);
	}
}

//a tree that has lost nearly all its leaves
function paintBareTree(context) {
	const random = seeded(21);
	ellipse(context, 284, 119, 26, 3, '#4c6c34', '#5c863e', 0.35);
	polygon(context, [258, 118, 260, 84, 264, 84, 267, 118], '#54402e');
	for (const [branch, size] of [[[[262, 92], [250, 76], [244, 58]], 2], [[[262, 88], [263, 66], [259, 46]], 2], [[[263, 94], [276, 78], [282, 60]], 2],
		[[[250, 76], [240, 72]], 1], [[[247, 66], [252, 54]], 1], [[[263, 68], [270, 54]], 1], [[[276, 78], [288, 74]], 1], [[[279, 70], [274, 60]], 1]])
		track(context, branch, '#54402e', size);
	for (let leaf = 0; leaf < 26; leaf++)
		rect(context, 238 + random() * 50, 46 + random() * 34, 2, 2, autumn[Math.floor(random() * 4)]);
}

//the hedge with its gaps, and the lawn: trodden down to the door of the school, and covered with leaves under the trees
function paintLawn(context, width, height) {
	const random = seeded(11);
	dither(context, 0, ground, width, height - ground, '#6a944a', '#5c863e', 0.4);
	for (const y of [104, 118, 138, 166])
		dither(context, 0, y, width, (y - 92) / 4, '#74a052', '#669046', 0.4);
	for (const [from, to, top] of [[0, 80, 94], [114, 178, 89], [214, 262, 89], [268, 320, 89]]) {
		rect(context, from, top, to - from, 101 - top, '#2c4c24');
		rect(context, from, top, to - from, 2, '#4c7038');
		for (let leaf = 0; leaf < (to - from) * 1.6; leaf++)
			rect(context, from + random() * (to - from - 1), top + 1 + random() * (99 - top), 2, 1, random() > 0.5 ? '#3c6030' : '#203c1a');
	}

	polygon(context, [0, 176, 60, 186, 230, 180, 320, 150, 320, height, 0, height], '#c4a880', '#b89c72', 0.3);
	track(context, [[160, 183], [230, 179], [320, 149]], '#a48a60', 1);
	polygon(context, [186, 97, 206, 97, 214, 120, 222, 146, 246, 176, 206, 182, 202, 146, 194, 118], '#b4a070', '#8c9650', 0.45);
	polygon(context, [248, 172, 296, 112, 302, 112, 266, 168], '#96984e', '#6a944a', 0.6);

	for (let tuft = 0; tuft < 130; tuft++) {
		const y = 102 + random() * 74,
			x = random() * width,
			size = (y - 80) / 40;

		rect(context, x, y, 1, size + 1, '#4c7434');
		rect(context, x + size, y - 1, 1, size + 1, '#88b060');
	}

	//under the trees, then everywhere
	for (const [x, y, wide, tall, count] of [[24, 112, 44, 12, 150], [136, 108, 26, 8, 60], [266, 122, 44, 13, 150], [160, 150, 170, 48, 260]]) {
		for (let leaf = 0; leaf < count; leaf++) {
			const angle = random() * Math.PI * 2,
				away = Math.sqrt(random()),
				down = y + Math.sin(angle) * away * tall,
				size = down > 140 ? 2 : 1;

			if (down > 101)
				rect(context, x + Math.cos(angle) * away * wide, down, size + 1, size, autumn[Math.floor(random() * 4)]);
		}
	}
}

//asphalt that has been mended many times, between its kerbs, and the poles with the wires over it
function paintRoad(context, height) {
	const edge = (y, side) => middleOf(y) + side * halfRoad(y),
		random = seeded(27);

	polygon(context, [93, ground - 8, 99, ground - 8, middleOf(height) + 47, height, middleOf(height) - 47, height], '#bcb8ac');
	polygon(context, [94, ground - 8, 98, ground - 8, middleOf(height) + 42, height, middleOf(height) - 42, height], '#66666a', '#5e5e62', 0.4);
	for (const distance of [1.1, 1.25, 1.45, 1.7, 2.05, 2.6, 3.5, 5]) {
		const y = Math.round(roadY(distance));
		for (const side of [-1, 1])
			rect(context, Math.round(edge(y, side * 1.06)) - 2, y, 5, 1, '#8c887e');
	}

	for (const [y, tall, from, to] of [[176, 14, -0.8, -0.1], [150, 9, 0.2, 0.85], [132, 5, -0.7, 0.1], [188, 8, 0.3, 0.7], [118, 3, 0, 0.7]])
		polygon(context, [edge(y, from), y, edge(y, to), y, edge(y + tall, to), y + tall, edge(y + tall, from), y + tall], '#4e4e54', '#565660', 0.3);
	track(context, [[edge(150, -0.3), 150], [edge(160, -0.5), 160], [edge(168, -0.25), 168], [edge(176, -0.4), 176]], '#48484c', 1);
	track(context, [[edge(140, 0.5), 140], [edge(134, 0.2), 134], [edge(126, 0.4), 126]], '#48484c', 1);
	ellipse(context, Math.round(edge(166, 0.4)), 166, 7, 2, '#3c3c40');
	ellipse(context, Math.round(edge(166, 0.4)), 165, 6, 1, '#7c7c80');
	for (let leaf = 0; leaf < 40; leaf++) {
		const y = 112 + random() * 86;
		rect(context, edge(y, (random() > 0.5 ? 1 : -1) * (0.75 + random() * 0.25)), y, 2, 1, autumn[Math.floor(random() * 4)]);
	}

	for (const distance of [8, 4, 2.2]) {
		const y = Math.round(roadY(distance)),
			half = halfRoad(y),
			middle = middleOf(y),
			thick = Math.max(1, Math.round(half / 12)),
			top = Math.round(y - half * 3.4),
			across = Math.round(y - half * 3.1);

		for (const side of [-1, 1]) {
			const x = Math.round(middle + side * half * 1.25);
			rect(context, x, top, thick, y - top, '#3c5048');
			rect(context, x, y - thick * 4, thick + 1, thick * 4, '#2c3c36');
			rect(context, x, top - 1, thick, 1, '#8c9c94');
		}

		track(context, [
			[middle - half * 1.25, across - half * 0.2],
			[middle - half * 0.5, across],
			[middle + half * 0.5, across],
			[middle + half * 1.25, across - half * 0.2]
		], '#3c4044', 1);

		for (const part of [-0.45, -0.15, 0.15, 0.45])
			rect(context, Math.round(middle + half * part), across, thick, thick, '#7c4a30');
	}

	for (const side of [-1, 1]) {
		for (const apart of [0, 7])
			polygon(context, [96 + side, ground - 2, 97 + side, ground - 2, 159 + side * (17 + apart), 0, 158 + side * (17 + apart), 0], '#2a2a2e');
	}
}

//leaves raked together, every one of them to be seen
function paintHeap(context, x, y, wide, tall, seed) {
	const random = seeded(seed);
	ellipse(context, x + 2, y + 2, wide + 1, tall, '#00000038');
	ellipse(context, x, y, wide, tall, '#7a4420');
	for (let leaf = 0; leaf < wide * 10; leaf++) {
		const angle = random() * Math.PI * 2,
			away = Math.sqrt(random()) * 1.06,
			high = Math.sin(angle) * away,
			tone = Math.max(0, Math.min(3, Math.floor(1.6 - high * 1.4 + random() * 1.2)));

		rect(context, Math.round(x + Math.cos(angle) * away * wide), Math.round(y + high * tall), 3, 2, autumn[tone]);
	}
}

//Haquel in his pile: his eyes, which blink, and one shoe that does not fit in
function paintPile(context, time) {
	paintHeap(context, 240, 161, 18, 10, 8);
	if (time % 3400 > 160) {
		for (const x of [234, 243]) {
			rect(context, x - 1, 156, 5, 4, '#2c1a10');
			rect(context, x, 157, 3, 2, '#f8f8f0');
			rect(context, x + 1 + Math.round(Math.sin(time / 1900)), 157, 1, 2, '#203858');
		}
	}

	polygon(context, [256, 164, 262, 163, 264, 167, 264, 170, 254, 170], '#4a3020');
	rect(context, 254, 169, 11, 2, '#e8e0d0');
	rect(context, 254, 163, 4, 3, '#5a4a3a');
}

//two benches, a pensioner who feeds the pigeons, a bin and a lamp
function paintBenches(context, time) {
	for (const x of [12, 46]) {
		for (const leg of [x + 2, x + 22]) {
			rect(context, leg, 127, 1, 12, '#30363a');
			rect(context, leg, 139, 2, 6, '#30363a');
			rect(context, leg - 1, 144, 4, 1, '#30363a');
		}

		for (const y of [127, 131])
			rect(context, x, y, 26, 3, '#a87c4c');
		rect(context, x, 127, 26, 1, '#c89c68');
		polygon(context, [x, 136, x + 26, 136, x + 27, 139, x - 1, 139], '#b88c58');
		rect(context, x - 1, 139, 28, 1, '#6c4c2c');
	}

	const throwing = time % 4200 < 700;
	rect(context, 20, 113, 7, 8, '#e0b090');
	rect(context, 19, 112, 9, 3, '#6c6c60');
	rect(context, 18, 115, 11, 1, '#54544a');
	rect(context, 20, 118, 7, 2, '#e8e8e8');
	rect(context, 24, 116, 1, 1, '#202020');
	rect(context, 18, 121, 11, 16, '#54606c');
	rect(context, 18, 121, 3, 16, '#444e58');
	rect(context, 19, 136, 12, 3, '#3c3834');
	rect(context, 28, 138, 3, 8, '#3c3834');
	rect(context, 28, 145, 5, 2, '#201c1c');
	polygon(context, throwing ? [25, 123, 28, 123, 36, 126, 35, 129] : [25, 123, 28, 123, 31, 133, 27, 133], '#606c78');
	rect(context, throwing ? 35 : 28, throwing ? 126 : 132, 3, 3, '#e0b090');
	rect(context, 23, 131, 5, 5, '#e8dcc0');
	if (throwing) {
		for (const crumb of [0, 1, 2])
			rect(context, 38 + time % 4200 / 50 + crumb * 3, 127 + (time % 4200 / 170) ** 2 + crumb, 1, 1, '#f8f0d0');
	}

	rect(context, 74, 134, 7, 11, '#4c5c50');
	rect(context, 73, 133, 9, 2, '#687c6c');
	rect(context, 79, 135, 2, 10, '#38463c');
	rect(context, 5, 76, 2, 70, '#34403c');
	rect(context, 4, 138, 4, 8, '#283230');
	ellipse(context, 6, 72, 4, 4, '#e8e4d0');
	ellipse(context, 5, 71, 2, 2, '#ffffff');
	rect(context, 3, 75, 6, 2, '#34403c');
}

//what moves here: children with a ball, a dog, pigeons that fly up from the trolleybus, and falling leaves
function paintLife(context, time) {
	const bounce = Math.abs(Math.sin(time / 420)),
		kick = time / 2600 % 2,
		ball = 226 + (kick < 1 ? kick : 2 - kick) * 18;

	paintChild(context, 222, 107, '#c83838', '#6c4020', Math.floor(time / 200) % 2);
	paintChild(context, 250, 106, '#3868b0', '#d0a850', Math.floor(time / 240) % 2);
	paintChild(context, 236, 102, '#e0b030', '#2c2018', 0);
	ellipse(context, Math.round(ball), Math.round(105 - bounce * 7), 2, 2, '#f0f0f0');

	//the dog jumps into the leaves and looks around
	const run = time % 7000,
		jump = run < 1800 ? Math.abs(Math.sin(run / 290)) * 6 : 0,
		x = 284 + Math.round(Math.sin(Math.floor(time / 7000) * 2 + Math.min(run, 1800) / 900) * 10),
		y = Math.round(131 - jump),
		wag = Math.floor(time / 120) % 2;

	rect(context, x - 6, y - 7, 11, 5, '#8c5c34');
	rect(context, x - 9, y - 11, 5, 5, '#8c5c34');
	rect(context, x - 11, y - 9, 2, 2, '#5c3820');
	rect(context, x - 6, y - 11, 2, 4, '#5c3820');
	rect(context, x - 8, y - 10, 1, 1, '#101010');
	rect(context, x + 5, y - 9 - wag, 1, 3, '#8c5c34');
	rect(context, x + 6, y - 11 - wag, 1, 3, '#8c5c34');
	for (const leg of [-6, -3, 1, 3])
		rect(context, x + leg, y - 2, 1, 3, '#5c3820');
	if (jump > 1) {
		for (let leaf = 0; leaf < 6; leaf++)
			rect(context, x - 12 + leaf * 5, 130 - (time / 40 + leaf * 7) % 12, 2, 1, autumn[leaf % 4]);
	}

	paintPigeons(context, time);
	for (let leaf = 0; leaf < 14; leaf++) {
		const fall = (time * (0.012 + leaf % 4 * 0.003) + leaf * 41) % 130,
			from = [24, 136, 262, 30, 268][leaf % 5] + leaf * 13 % 30 - 15;

		rect(context, Math.round(from + Math.sin(time / 600 + leaf) * 5 + fall * 0.12), Math.round(50 + fall), 2, 1 + Math.floor(time / 250 + leaf) % 2, autumn[leaf % 4]);
	}
}

function paintChild(context, x, foot, coat, hair, step) {
	rect(context, x - 2 - step, foot - 5, 2, 5, '#30384c');
	rect(context, x + 1 + step, foot - 5, 2, 5, '#30384c');
	rect(context, x - 3, foot - 12, 6, 7, coat);
	rect(context, x - 4, foot - 11 - step, 1, 4, coat);
	rect(context, x + 3, foot - 11 + step, 1, 4, coat);
	rect(context, x - 2, foot - 17, 5, 5, '#e8b898');
	rect(context, x - 2, foot - 18, 5, 2, hair);
}

//they are in the air for two seconds before and after it passes them, at the start of its way out and at the end of its way back
function paintPigeons(context, time) {
	const round = time % (every * 2),
		passing = Math.min(round, Math.abs(round - every - 9000), every * 2 - round),
		lift = Math.max(0, 1 - passing / 2400);

	for (const [index, [home, floor]] of [[44, 156], [56, 160], [66, 154], [166, 158], [176, 163], [186, 156]].entries()) {
		const tone = index % 2 ? '#98a0ac' : '#7c8492';
		if (lift > 0) {
			const x = Math.round(home + (index < 3 ? -1 : 1) * lift * (18 + index * 5)),
				y = Math.round(floor - lift * (46 + index * 6)),
				flap = Math.floor(time / 70 + index) % 2 ? -4 : 2;

			rect(context, x - 2, y, 5, 2, tone);
			polygon(context, [x - 1, y, x + 2, y, x - 4, y + flap], '#c4ccd4');
			polygon(context, [x - 1, y, x + 2, y, x + 6, y + flap], '#c4ccd4');
			continue;
		}

		const x = home + Math.round(Math.sin(time / 1900 + index * 2) * 5),
			dir = Math.cos(time / 1900 + index * 2) > 0 ? 1 : -1,
			peck = (time / 250 + index * 4) % 8 < 3 ? 2 : 0;

		rect(context, x - 3, floor - 4, 6, 3, tone);
		rect(context, dir > 0 ? x - 5 : x + 3, floor - 4, 2, 1, '#4c505a');
		rect(context, dir > 0 ? x + 2 : x - 4, floor - 6 + peck, 2, 3, '#487868');
		rect(context, x - 1, floor - 1, 1, 1, '#d06848');
		rect(context, x + 1, floor - 1, 1, 1, '#d06848');
	}
}
