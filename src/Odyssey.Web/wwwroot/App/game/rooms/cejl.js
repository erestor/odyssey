import { dither, ellipse, gradient, polygon, rect, seeded } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { track } from '../maps.js';
import { lettering, paintBricks, paintOn, plane } from '../view.js';

//the Radost theatre stands on its own across a wide street with a tram line, seen at its corner: the front on the left,
//the side of the same block, and the hall of iron and glass behind it running away to the right
const front = plane(82, 118, 60, 200, 126, 82),
	side = plane(200, 126, 82, 232, 123, 70),
	hall = plane(232, 123, 54, 314, 117, 38),
	houseLeft = plane(0, 119, 92, 18, 121, 98),
	houseRight = plane(18, 121, 98, 72, 114, 64),
	lamp = { x: 222, y: 60 }, //the light of the only lamp that works
	tram = { rail: 133, length: 226, every: 38000, takes: 7000 };

//Cejl, on the way to Ludwig: the gang mugs Marinel the first time, then only eyes him
export default {
	name: 'Cejl',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		ludwig: { x: 290, y: 182, dir: 'W' }
	},
	onEnter: async g => {
		if (!g.flag('mugged'))
			await g.cutscene(mugging);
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
			id: 'front',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 3,
			draw: paintFront
		},
		sideExit('map', 'Brno', 'left'),
		sideExit('ludwig', 'Ludwig\'s house', 'right', 'ludwigHouse', 'cejl'),
		{
			id: 'radost',
			name: 'Radost theatre',
			polygon: [82, 58, 122, 40, 142, 22, 162, 34, 200, 42, 232, 52, 314, 78, 314, 117, 232, 123, 200, 126, 82, 118],
			look: g => g.say('The Radost theatre. Puppets for children by day. Tonight the show is me.')
		},
		//the rest of the gang, who leave the talking to their boss
		{
			id: 'friends',
			name: 'Street gang',
			x: 192,
			y: 122,
			width: 28,
			height: 47,
			baseline: 169,
			walkTo: { x: 156, y: 178, dir: 'E' },
			draw: paintFriends,
			look: g => g.actor('gang').definition.look(g),
			interact: g => g.actor('gang').definition.interact(g),
			useItem: {
				tearGas: gasGang
			}
		},
		{
			id: 'pistol',
			name: 'Water pistol',
			x: 148,
			y: 174,
			width: 14,
			height: 9,
			item: 'waterPistol',
			visible: g => g.flag('mugged'),
			draw: paintPistol,
			look: g => g.say('A water pistol. The youngest of the gang forgot it in the scuffle.')
		}
	]
};

//the tear gas from the pawnshop: the gang cries, and Marinel searches them for his wallet and briefcase
export async function gasGang(g) {
	await g.cutscene(async () => {
		await g.say('Smile, boys.');
		g.sound('spray');
		await g.narrate('Marinel sprays the tear gas. The gang weeps like a matinee audience at the Radost.');
		g.take('tearGas');
		await g.say('Excuse me. Just looking for my things.');
		g.give('wallet');
		g.give('briefcase');
		g.setFlag('gassedGang');
		await g.say('My wallet. And the briefcase, still sealed. The Black Sheriffs are off duty, I hope.');
	});
}

async function mugging(g) {
	const sheriff = g.actor('sheriff');
	await g.walk(120, 180);
	await g.say('gang', 'Nice briefcase.');
	const answers = ['It\'s sealed.', 'It\'s from Macrospore.', 'I\'m just passing through.'],
		replies = ['We like sealed.', 'We like Macrospore.', 'So is your briefcase.'],
		answer = await g.choose(answers, { shuffle: true });

	await g.say(answers[answer]);
	await g.say('gang', replies[answer]);
	sheriff.visible = true;
	await g.walk(250, 176, 'sheriff');
	await g.say('The law! Officers, these men...');
	await g.say('sheriff', 'Black Sheriffs. We keep the peace around here.');
	await g.say('gang', 'Evening, boys.');
	await g.say('sheriff', 'Evening.');
	await g.say('...oh.');
	g.sound('punches');
	await g.narrate('Some time later...');
	sheriff.visible = false;
	g.take('wallet');
	g.take('briefcase');
	g.setFlag('mugged');
	await g.say(['My wallet. And the briefcase, with the price list and the review copy.', 'They left me everything else. Generous.']);
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 118, ['#2e3050', '#54486a', '#94687c', '#d8946c']);
	for (const [x, y, wide] of [[20, 22, 60], [96, 14, 50], [226, 36, 70], [180, 20, 34]]) {
		rect(context, x, y, wide, 2, '#6c587a');
		rect(context, x + 8, y + 2, wide - 22, 1, '#8c6880');
	}

	paintFactory(context, width);
	paintCornerHouse(context);
	paintHall(context);
	paintSide(context);
	paintTheatre(context);
	paintStreet(context, width);
	paintGreen(context);
	paintWires(context, width);
	paintOurPavement(context, width, height);
}

//the grey factory behind the hall
function paintFactory(context, width) {
	rect(context, 238, 60, width - 238, 58, '#6e6870');
	rect(context, 238, 58, width - 238, 3, '#4e4a54');
	for (let y = 65; y < 100; y += 14) {
		for (let x = 242; x < width; x += 13) {
			rect(context, x, y, 9, 8, '#3a3a4a');
			rect(context, x + 4, y, 1, 8, '#6e6870');
			rect(context, x, y, 9, 1, '#8a848c');
		}
	}

	rect(context, 268, 65, 9, 8, '#d8a850');
}

//the yellow house on the corner, four floors under a red roof
function paintCornerHouse(context) {
	polygon(context, [...houseLeft(0, 1), ...houseLeft(1, 1), ...houseRight(1, 1), 62, 40, 30, 14, 0, 18], '#7a3c34', '#6a3030', 0.4);
	paintOn(context, houseLeft, 0, 1, 0, 1, '#c09448', '#b48840', 0.3);
	paintOn(context, houseRight, 0, 1, 0, 1, '#a47c3c', '#987234', 0.3);
	for (const [wall, columns, color] of [[houseLeft, [0.15, 0.6], '#d8b068'], [houseRight, [0.08, 0.26, 0.44, 0.62, 0.8], '#bc9450']]) {
		paintOn(context, wall, 0, 1, 0.96, 1, color);
		paintOn(context, wall, 0, 1, 0.24, 0.26, color);
		paintOn(context, wall, 0, 1, 0, 0.05, '#6a5436');
		for (const [floor, low] of [0.06, 0.31, 0.53, 0.75].entries()) {
			for (const from of columns) {
				const to = from + (wall === houseLeft ? 0.28 : 0.1),
					lit = floor === 2 && from === 0.44 || floor === 1 && from === 0.08;

				paintOn(context, wall, from - 0.02, to + 0.02, low - 0.01, low + 0.16, '#e0d4b8');
				paintOn(context, wall, from, to, low, low + 0.14, lit ? '#f8d070' : '#34384c');
			}
		}
	}

	for (const x of [14, 36, 52]) {
		rect(context, x, 12 + x / 4, 5, 12, '#5a3430');
		rect(context, x - 1, 11 + x / 4, 7, 2, '#7a4a40');
	}
}

//an opening with a round top on a surface
function paintArch(context, surface, from, to, low, spring, rise, color) {
	const points = [surface(from, low)];
	for (let step = 0; step <= 8; step++) {
		const angle = Math.PI * (1 - step / 8);
		points.push(surface((from + to) / 2 + Math.cos(angle) * (to - from) / 2, spring + Math.sin(angle) * rise));
	}

	polygon(context, [...points, surface(to, low)].flat(), color);
}

//the low hall behind: a row of arched windows of iron and glass under a flat roof
function paintHall(context) {
	polygon(context, [...hall(0, 0.98), ...hall(1, 0.98), ...hall(0.98, 1.16), ...hall(0, 1.2)], '#4a444c', '#3e3a42', 0.4);
	paintOn(context, hall, 0, 1, 0, 1, '#989080', '#8c8474', 0.3);
	paintOn(context, hall, 0, 1, 0.93, 1, '#5a5458');
	paintOn(context, hall, 0, 1, 0.33, 0.37, '#b0a890');
	for (let window = 0; window < 8; window++) {
		const from = 0.02 + window * 0.122;
		paintArch(context, hall, from, from + 0.1, 0.38, 0.72, 0.16, '#545a5c');
		paintArch(context, hall, from + 0.012, from + 0.088, 0.4, 0.71, 0.14, window % 3 === 1 ? '#a8bcae' : '#90a8a0');
		paintOn(context, hall, from + 0.045, from + 0.055, 0.4, 0.84, '#545a5c');
		paintOn(context, hall, from + 0.01, from + 0.09, 0.54, 0.56, '#545a5c');
		paintOn(context, hall, from + 0.01, from + 0.09, 0.7, 0.715, '#545a5c');
	}
}

//the side of the theatre, in the shade, with a poster, fallen plaster and what the neighbourhood wrote on it
function paintSide(context) {
	paintOn(context, side, 0, 1, 0, 1, '#8e8676', '#827a6a', 0.3);
	for (let up = 0.04; up < 0.26; up += 0.07)
		paintOn(context, side, 0, 1, up, up + 0.015, '#6c6456');
	paintOn(context, side, 0, 1, 0.27, 0.3, '#a49c8a');
	polygon(context, [...side(0, 0.97), ...side(0.2, 0.98), ...side(0.35, 1.05), ...side(0.5, 1.08), ...side(0.65, 1.05), ...side(0.8, 0.98), ...side(1, 0.97),
		...side(1, 0.88), ...side(0, 0.88)], '#9a9282');
	paintOn(context, side, 0, 1, 0.87, 0.9, '#b0a896');
	paintOn(context, side, 0, 1, 0.84, 0.87, '#5e584c');

	//a jester, the star of the season
	paintOn(context, side, 0.14, 0.86, 0.44, 0.78, '#5a1c24');
	paintOn(context, side, 0.18, 0.82, 0.46, 0.76, '#e8c860');
	const [x, y] = side(0.5, 0.58).map(Math.round);
	ellipse(context, x, y, 4, 5, '#f0c8a0');
	polygon(context, [x - 5, y - 3, x - 9, y - 9, x - 2, y - 8, x, y - 4], '#c02838');
	polygon(context, [x + 5, y - 3, x + 9, y - 9, x + 2, y - 8, x, y - 4], '#2850a0');
	rect(context, x - 2, y - 1, 1, 2, '#202020');
	rect(context, x + 2, y - 1, 1, 2, '#202020');
	rect(context, x, y + 1, 2, 1, '#e04040');
	rect(context, x - 2, y + 3, 5, 1, '#a02020');
	rect(context, x - 6, y + 7, 13, 2, '#c02838');

	paintBricks(context, 88, [[220, 227], [217, 229], [219, 226]], ['#8a4a38', '#7a3e30', '#96543e']);
	track(context, [[204, 116], [206, 109], [209, 116], [211, 109], [214, 115], [217, 110], [219, 115]], '#c84890', 1);
	track(context, [[221, 110], [226, 112], [222, 117], [228, 118]], '#40a0b0', 1);
}

//a panel of stucco: a vase, and a stem with leaves and three flowers growing out of it
function paintOrnament(context, surface, from, to, low, high) {
	paintOn(context, surface, from, to, low, high, '#8a826e');
	const middle = (from + to) / 2;
	track(context, [surface(middle, low + 0.02), surface(middle, high - 0.04)], '#ccc4ac', 1);
	for (const [index, part] of [0.3, 0.48, 0.66, 0.84].entries()) {
		const [x, y] = surface(middle, low + (high - low) * part).map(Math.round),
			wide = index % 2 ? 3 : 4;

		track(context, [[x - wide, y - 2], [x - wide + 1, y], [x, y + 1], [x + wide - 1, y], [x + wide, y - 2]], '#ccc4ac', 1);
		if (index % 2) {
			rect(context, x - 1, y - 1, 3, 3, '#e8e0c8');
			rect(context, x, y, 1, 1, '#8a826e');
		}
	}

	const [x, y] = surface(middle, low + 0.02).map(Math.round);
	polygon(context, [x - 3, y - 5, x + 4, y - 5, x + 2, y, x - 1, y], '#dcd4bc');
}

//the front: a portal with a round arch under a gable with a round window, tall windows and panels of stucco beside it
function paintTheatre(context) {
	paintOn(context, front, 0, 1, 0, 1, '#b8b098', '#aca48c', 0.3);

	//the base of stone in bands, with an outbuilding on the left
	paintOn(context, front, 0, 1, 0, 0.28, '#a49c86');
	for (let up = 0.04; up < 0.28; up += 0.06)
		paintOn(context, front, 0, 1, up, up + 0.014, '#807864');
	paintOn(context, front, 0, 1, 0.28, 0.31, '#ccc4ac');
	paintOn(context, front, 0.02, 0.14, 0, 0.2, '#3a3230');

	//a cornice that rises in a curve over the outer bays
	for (const [from, to] of [[0, 0.16], [0.83, 1]]) {
		const middle = (from + to) / 2;
		polygon(context, [...front(from, 0.9), ...front(from, 1), ...front(middle - 0.04, 1.07), ...front(middle + 0.04, 1.07), ...front(to, 1), ...front(to, 0.9)],
			'#c4bca4');
	}

	paintOn(context, front, 0, 1, 0.93, 1.02, '#a8a088');
	paintOn(context, front, -0.01, 1.01, 0.88, 0.92, '#d4ccb4');
	paintOn(context, front, 0, 1, 0.85, 0.88, '#6e6654');

	for (const from of [0.04, 0.86])
		paintOrnament(context, front, from, from + 0.1, 0.36, 0.78);
	for (const from of [0.2, 0.68]) {
		paintArch(context, front, from - 0.015, from + 0.125, 0.33, 0.74, 0.07, '#d4ccb4');
		paintArch(context, front, from, from + 0.11, 0.35, 0.73, 0.05, '#2c3040');
		paintOn(context, front, from + 0.05, from + 0.06, 0.35, 0.78, '#8a8474');
		for (const up of [0.48, 0.63])
			paintOn(context, front, from, from + 0.11, up, up + 0.015, '#8a8474');
	}

	//the middle bay stands out, with pillars at its sides and the gable over it
	paintOn(context, front, 0.34, 0.65, 0.3, 1.12, '#c0b8a0', '#b4ac94', 0.3);
	for (const from of [0.33, 0.62]) {
		paintOn(context, front, from, from + 0.04, 0, 0.92, '#ccc4ac');
		paintOn(context, front, from + 0.034, from + 0.04, 0, 0.92, '#8a8270');
	}

	polygon(context, [...front(0.36, 1.1), ...front(0.36, 1.18), ...front(0.42, 1.2), ...front(0.45, 1.3), ...front(0.49, 1.35), ...front(0.53, 1.31), ...front(0.56, 1.21),
		...front(0.63, 1.19), ...front(0.63, 1.1)], '#c0b8a0');
	paintOn(context, front, 0.32, 0.67, 1.08, 1.12, '#dcd4bc');
	paintOn(context, front, 0.32, 0.67, 1.06, 1.08, '#6e6654');
	const [roundX, roundY] = front(0.49, 1.23).map(Math.round);
	ellipse(context, roundX, roundY, 4, 4, '#dcd4bc');
	ellipse(context, roundX, roundY, 2, 3, '#2c3040');

	paintArch(context, front, 0.375, 0.615, 0, 0.5, 0.2, '#dcd4bc');
	paintArch(context, front, 0.395, 0.595, 0, 0.49, 0.175, '#3c2c34');
	paintOn(context, front, 0.41, 0.58, 0, 0.36, '#f0b860', '#e0a048', 0.3);
	paintOn(context, front, 0.395, 0.595, 0.36, 0.39, '#5a3a2a');
	for (const from of [0.395, 0.445, 0.49, 0.54, 0.585])
		paintOn(context, front, from, from + 0.012, 0, 0.36, '#5a3a2a');
	paintOn(context, front, 0.37, 0.62, 0, 0.025, '#d4ccb4');

	//the raised letters, each with its shadow
	const [nameX, nameY] = front(0.33, 0.84),
		slope = (front(1, 0.8)[1] - front(0, 0.8)[1]) / 118;

	lettering(context, 'RADOST', Math.round(nameX) + 1, nameY + 1 - nameX * slope, '#4a4236', slope);
	lettering(context, 'RADOST', Math.round(nameX), nameY - nameX * slope, '#f8f0d8', slope);

	//the posters of the season
	for (const [from, color, light] of [[0.235, '#a03040', '#f0d070'], [0.67, '#305898', '#f0f0e0'], [0.76, '#38704a', '#f0a050']]) {
		paintOn(context, front, from - 0.008, from + 0.068, 0.05, 0.26, '#e8e0c8');
		paintOn(context, front, from, from + 0.06, 0.065, 0.245, color);
		const [x, y] = front(from + 0.03, 0.17).map(Math.round);
		ellipse(context, x, y, 1, 2, light);
		rect(context, x - 2, y + 3, 5, 1, light);
	}
}

//the far pavement, the road and two tracks in worn paving
function paintStreet(context, width) {
	const random = seeded(12);
	polygon(context, [0, 118, 72, 114, 82, 118, 200, 126, 232, 123, 314, 117, width, 117, width, 130, 0, 130], '#6c6668', '#625c60', 0.4);
	rect(context, 0, 127, width, 2, '#8a8484');
	dither(context, 0, 129, width, streetFloor - 129, '#48464e', '#403e46', 0.4);
	for (const [top, high] of [[130, 6], [141, 7]]) {
		dither(context, 0, top, width, high, '#645c58', '#584f4c', 0.4);
		for (let x = 0; x < width; x += 11 + random() * 6)
			rect(context, Math.round(x), top, 1, high, '#443e40');
		for (const y of [top, top + high - 2]) {
			rect(context, 0, y + 1, width, 1, '#2a282e');
			rect(context, 0, y, width, 1, '#b0a8a8');
		}
	}

	for (let x = 6; x < width; x += 34)
		rect(context, x, 138, 16, 1, '#a8a4a0');
}

//the tree by the pole, and a low fence
function paintGreen(context) {
	const random = seeded(6);
	rect(context, 288, 96, 4, 26, '#3a2c28');
	track(context, [[290, 100], [282, 88]], '#3a2c28', 2);
	track(context, [[290, 98], [299, 86]], '#3a2c28', 2);
	for (let leaf = 0; leaf < 70; leaf++) {
		const angle = random() * 6.3,
			away = Math.sqrt(random());

		ellipse(context, 290 + Math.cos(angle) * away * 18, 80 + Math.sin(angle) * away * 19, 4, 3, ['#3c5034', '#4c6238', '#6a6a38', '#84683a'][Math.floor(random() * 4)]);
	}

	rect(context, 262, 112, 58, 1, '#3a5a48');
	rect(context, 262, 119, 58, 1, '#3a5a48');
	for (let x = 262; x < 320; x += 4)
		rect(context, x, 111, 1, 12, '#3a5a48');
}

//the concrete pole and the web of wires that hangs on it
function paintWires(context, width) {
	polygon(context, [308, 8, 312, 8, 314, 125, 306, 125], '#8a8488');
	polygon(context, [311, 8, 312, 8, 314, 125, 312, 125], '#686268');
	rect(context, 298, 14, 22, 2, '#3a383e');
	for (const x of [299, 305, 315])
		rect(context, x, 11, 2, 3, '#b8a890');

	track(context, [[0, 45], [160, 46], [width, 45]], '#1c1c26', 1);
	track(context, [[0, 25], [160, 27], [width, 25]], '#1c1c26', 1);
	track(context, [[310, 14], [240, 26], [160, 28], [60, 10], [42, 0]], '#1c1c26', 1);
	track(context, [[310, 18], [230, 44], [150, 47], [0, 34]], '#1c1c26', 1);
	track(context, [[0, 14], [70, 0]], '#1c1c26', 1);
	track(context, [[310, 12], [250, 0]], '#1c1c26', 1);
	for (const [x, y] of [[230, 27], [150, 27], [226, 45], [146, 46]])
		rect(context, x, y - 1, 3, 3, '#4a3a34');
}

//cracked slabs, puddles, newspapers and glass
function paintOurPavement(context, width, height) {
	const random = seeded(23);
	rect(context, 0, streetFloor - 3, width, 3, '#98929a');
	rect(context, 0, streetFloor - 1, width, 1, '#5a565e');
	dither(context, 0, streetFloor, width, height - streetFloor, '#6e6a70', '#646066', 0.4);
	for (const y of [164, 174, 186])
		rect(context, 0, y, width, 1, '#545058');
	for (let x = -60; x < 400; x += 26)
		track(context, [[160 + (x - 160) * 0.92, streetFloor], [160 + (x - 160) * 1.2, height]], '#545058', 1);

	for (const [x, y] of [[40, 168], [112, 188], [262, 178], [296, 166]])
		track(context, [[x, y], [x + 6, y + 4], [x + 9, y + 3], [x + 15, y + 8], [x + 13, y + 12]], '#3e3a42', 1);

	for (const [x, y, wide] of [[84, 193, 20], [270, 190, 26]]) {
		ellipse(context, x, y, wide, 4, '#4c4860');
		ellipse(context, x - 2, y - 1, wide - 5, 2, '#8c6c80');
	}

	for (const [x, y] of [[62, 180], [130, 166], [286, 184]]) {
		polygon(context, [x + 2, y, x + 12, y + 1, x + 10, y + 6, x, y + 5], '#c8c4b8');
		for (let line = 0; line < 2; line++)
			rect(context, x + 2, y + 2 + line * 2, 7, 1, '#8a8680');
	}

	for (let piece = 0; piece < 16; piece++)
		rect(context, 232 + random() * 30, 166 + random() * 9, 1, 1, piece % 3 ? '#78b088' : '#d0f0d8');
}

//what stands on our side of the road: the bins, a dead lamp, a Škoda that will go nowhere, and the lamp of the gang
function paintFront(context) {
	for (const [x, color, shade] of [[14, '#4a5a54', '#36443e'], [32, '#5a5a60', '#44444a']]) {
		polygon(context, [x, 134, x + 16, 134, x + 14, 158, x + 2, 158], color);
		polygon(context, [x + 11, 134, x + 16, 134, x + 14, 158, x + 10, 158], shade);
		rect(context, x - 1, 133, 18, 2, shade);
		for (const y of [141, 149])
			rect(context, x + 1, y, 14, 1, shade);
	}

	ellipse(context, 20, 130, 6, 5, '#26262c');
	ellipse(context, 28, 131, 4, 4, '#34343c');
	rect(context, 37, 127, 7, 6, '#b09060');
	rect(context, 44, 129, 2, 5, '#4a8050');
	ellipse(context, 10, 156, 6, 5, '#26262c');
	rect(context, 49, 155, 6, 3, '#c8c0a8');

	//somebody has hit it with a stone, and then with a car
	track(context, [[64, 158], [66, 100], [70, 62], [78, 56]], '#3a4440', 3);
	polygon(context, [76, 54, 90, 57, 89, 61, 76, 58], '#2c3430');
	rect(context, 80, 60, 3, 1, '#8a948c');
	rect(context, 61, 154, 7, 5, '#3a4440');

	//no wheels, no bonnet, no hope
	polygon(context, [232, 144, 240, 142, 249, 131, 275, 131, 285, 142, 298, 144, 300, 153, 232, 153], '#a0602c', '#8e5426', 0.3);
	polygon(context, [243, 142, 251, 133, 261, 133, 261, 142], '#2a303c');
	polygon(context, [264, 133, 273, 133, 281, 142, 264, 142], '#2a303c');
	track(context, [[252, 135], [256, 139], [254, 142]], '#c0d0d8', 1);
	rect(context, 232, 147, 68, 1, '#c88048');
	rect(context, 262, 143, 1, 9, '#6a3c18');
	rect(context, 264, 145, 3, 1, '#d0d0d0');
	for (const [x, y, wide] of [[238, 149, 9], [276, 150, 12], [290, 145, 5]])
		rect(context, x, y, wide, 2, '#6a3414');
	for (const x of [242, 284]) {
		ellipse(context, x, 152, 6, 5, '#16161a');
		rect(context, x - 4, 153, 9, 2, '#a05040');
		rect(context, x - 3, 155, 7, 3, '#8a4436');
	}

	rect(context, 232, 145, 2, 3, '#f0e8c0');
	rect(context, 298, 146, 2, 3, '#802020');

	track(context, [[lamp.x + 6, 160], [lamp.x + 6, 66], [lamp.x + 4, 58], [lamp.x - 2, 56]], '#3a4440', 3);
	rect(context, lamp.x + 3, 152, 7, 9, '#2c3430');
	polygon(context, [lamp.x - 8, 55, lamp.x + 4, 54, lamp.x + 4, 59, lamp.x - 8, 59], '#2c3430');
}

//two more of the gang lean at the lamp; one smokes, the other tosses a coin. After the gas they only cry
function paintFriends(context, time, g) {
	const gassed = g.flag('gassedGang'),
		sob = gassed ? Math.floor(time / 260) % 2 : 0;

	paintFriend(context, 200, 167, { coat: '#8a3430', shade: '#6a2624', pants: '#34405a', skin: '#b87c50', hand: '#9c6640', hair: '#241a16' }, sob, gassed);
	paintFriend(context, 216, 169, { coat: '#3a5a48', shade: '#2a4436', pants: '#2c2c34', skin: '#6e4228', hand: '#5a341e', hair: '#14100e' }, 1 - sob, gassed);

	//a chain for one, a cap for the other
	rect(context, 197, 134 + sob, 4, 1, '#e8c860');
	rect(context, 212, 121 - sob, 8, 3, '#b02830');
	rect(context, 209, 123 - sob, 4, 1, '#b02830');
	if (gassed)
		return;

	const glow = time % 3600 < 900;
	rect(context, 191, 129, 4, 1, '#f0f0f0');
	rect(context, 190, 129, 1, 1, glow ? '#ffb040' : '#c04020');
	for (let puff = 0; puff < 3; puff++) {
		const rise = (time / 90 + puff * 12) % 36;
		context.globalAlpha = 0.4 * (1 - rise / 36);
		rect(context, 188 - Math.sin(rise / 6) * 2, 126 - rise, 2 + rise / 12, 2, '#d0d0d8');
	}

	context.globalAlpha = 1;
	const toss = Math.abs(Math.sin(time / 380)) * 9;
	rect(context, 209, 144 - toss, 2, 2, '#f0f0f8');
}

//one of them from the side, facing left, 47 high with his feet at y and one leg bent
function paintFriend(context, x, y, look, down, crying) {
	const top = y - 47 + down,
		{ skin, hand } = look;

	rect(context, x - 2, y - 18, 4, 16, look.pants);
	rect(context, x - 4, y - 2, 6, 2, '#1a1618');
	polygon(context, [x + 1, y - 18, x + 4, y - 18, x + 5, y - 9, x + 7, y - 4, x + 4, y - 3, x + 1, y - 9], look.pants);
	rect(context, x + 3, y - 4, 5, 2, '#1a1618');
	rect(context, x - 3, top + 12, 7, 19, look.coat);
	rect(context, x - 2, top + 11, 4, 1, skin);
	rect(context, x + 3, top + 12, 1, 19, look.shade);

	rect(context, x - 4, top + 2, 8, 9, skin);
	rect(context, x - 5, top + 6, 1, 2, skin);
	rect(context, x - 4, top, 8, 3, look.hair);
	rect(context, x + 1, top + 3, 3, 5, look.hair);
	rect(context, x - 3, top + 9, 2, 1, '#4a2018');

	//the arm hangs in front, or goes up to the eyes
	if (crying) {
		polygon(context, [x - 1, top + 14, x + 2, top + 14, x - 1, top + 20, x - 5, top + 11, x - 3, top + 10], look.shade);
		rect(context, x - 5, top + 5, 4, 4, hand);
		rect(context, x - 6, top + 10 + down * 3, 1, 2, '#a0d8f8');
	}
	else {
		rect(context, x - 3, top + 5, 1, 2, '#f0f0f0');
		rect(context, x - 4, top + 5, 1, 2, '#101010');
		polygon(context, [x - 1, top + 14, x + 2, top + 14, x + 2, top + 22, x - 3, top + 26, x - 5, top + 24, x - 1, top + 21], look.shade);
		rect(context, x - 6, top + 24, 3, 3, skin);
	}
}

//what moves here: the puppet, the tram with its sparks, a cat, and the light of the lamp
function paintLife(context, time) {
	paintPuppet(context, time);
	const now = time % tram.every;
	if (now < tram.takes)
		paintTram(context, time, 320 - now / tram.takes * (320 + tram.length));
	if (now > 15000 && now < 24000)
		paintCat(context, time, (now - 15000) / 9000);
	if (now > 30000 && now < 30200)
		paintSpark(context, 150, 46);

	//it flickers, and the light falls on the pavement of the gang
	const tired = time % 5200 > 4500 && Math.floor(time / 80) % 2;
	context.globalAlpha = tired ? 0.05 : 0.15;
	polygon(context, [lamp.x - 7, lamp.y, lamp.x + 3, lamp.y, lamp.x + 34, 172, lamp.x - 56, 172], '#ffe0a0');
	ellipse(context, lamp.x - 11, 172, 48, 11, '#ffe0a0');
	context.globalAlpha = 1;
	rect(context, lamp.x - 7, 59, 10, 2, tired ? '#a08850' : '#fff4c8');
}

//a marionette in the arch of the portal
function paintPuppet(context, time) {
	const [x, top] = front(0.493, 0.64).map(Math.round),
		swing = Math.sin(time / 900) * 3,
		kick = Math.round(Math.sin(time / 450)),
		body = Math.round(x + swing);

	track(context, [[x - 3, top], [body - 4, top + 12]], '#c8c0a8', 1);
	track(context, [[x + 3, top], [body + 4, top + 12]], '#c8c0a8', 1);
	rect(context, x - 5, top - 1, 11, 1, '#8a5c34');
	rect(context, body - 1, top + 5, 4, 4, '#f0c8a0');
	polygon(context, [body - 2, top + 5, body + 4, top + 5, body + 1, top + 1], '#2850a0');
	rect(context, body - 2, top + 9, 6, 6, '#d03040');
	rect(context, body - 5, top + 11 - kick, 3, 2, '#d03040');
	rect(context, body + 4, top + 11 + kick, 3, 2, '#d03040');
	rect(context, body - 2, top + 15, 2, 5 - kick, '#e8c860');
	rect(context, body + 2, top + 15, 2, 5 + kick, '#e8c860');
}

//a red and cream tram with its passengers, on the far track
function paintTram(context, time, x) {
	const left = Math.round(x),
		{ rail, length } = tram,
		random = seeded(Math.floor(time / tram.every) + 2);

	polygon(context, [left + 4, rail - 50, left + length - 4, rail - 50, left + length, rail - 40, left + length, rail - 5, left, rail - 5, left, rail - 36], '#e8dcc0');
	rect(context, left + 4, rail - 52, length - 8, 3, '#b8b0a0');
	rect(context, left, rail - 22, length, 15, '#b82828');
	rect(context, left, rail - 22, length, 1, '#e05048');
	rect(context, left + 2, rail - 7, length - 4, 4, '#3a3438');
	for (let window = left + 8; window < left + length - 20; window += 22) {
		rect(context, window, rail - 43, 18, 18, '#f8dc90');
		if (random() > 0.35) {
			const head = window + 4 + Math.floor(random() * 7);
			rect(context, head, rail - 37, 6, 6, '#5a4038');
			rect(context, head - 2, rail - 31, 10, 6, '#4a4458');
		}
	}

	for (const door of [left + 30, left + 106, left + 182]) {
		rect(context, door, rail - 44, 18, 38, '#8a2020');
		rect(context, door + 2, rail - 42, 6, 30, '#f0d488');
		rect(context, door + 10, rail - 42, 6, 30, '#f0d488');
	}

	polygon(context, [left, rail - 42, left + 5, rail - 46, left + 5, rail - 24, left, rail - 24], '#384050');
	rect(context, left, rail - 14, 2, 4, '#fff8c0');
	for (const wheel of [left + 36, left + 54, left + 164, left + 182]) {
		ellipse(context, wheel, rail - 3, 5, 4, '#1c1a20');
		ellipse(context, wheel, rail - 3, 2, 1, '#6a6670');
	}

	//the pantograph, which sparks where it meets the wire
	track(context, [[left + 76, rail - 52], [left + 90, rail - 70], [left + 80, 46]], '#3a383e', 1);
	rect(context, left + 72, 46, 16, 1, '#1c1c26');
	if (Math.floor(time / 110) % 9 === 0)
		paintSpark(context, left + 80, 46);
}

function paintSpark(context, x, y) {
	context.globalAlpha = 0.4;
	ellipse(context, x, y, 8, 6, '#a0d0ff');
	context.globalAlpha = 1;
	ellipse(context, x, y, 2, 2, '#ffffff');
	for (const [dx, dy] of [[-5, 4], [4, 6], [1, 9]])
		rect(context, x + dx, y + dy, 1, 1, '#fff0a0');
}

//a cat that crosses the tracks from the theatre to the bins, and grows as it comes nearer
function paintCat(context, time, way) {
	const x = Math.round(176 - way * 118),
		y = Math.round(126 + way * 27),
		size = 1 + way,
		step = Math.floor(time / 130) % 2,
		part = (left, top, wide, high) => rect(context, Math.round(x + left * size), Math.round(y - top * size), Math.max(1, Math.round(wide * size)),
			Math.max(1, Math.round(high * size)), '#17151c');

	part(0, 4, 7, 2.4);
	part(-2, 6, 3, 2.6);
	part(-2, 7, 0.8, 1);
	part(0, 7, 0.8, 1);
	part(7, 7 - step, 0.8, 4);
	for (const leg of [0 - step, 1.6 + step, 4.6 - step, 6 + step])
		part(leg, 2, 0.8, 2);
	rect(context, Math.round(x - 1.4 * size), Math.round(y - 5 * size), 1, 1, '#e0f060');
}

//green plastic with an orange muzzle and a tank of water
function paintPistol(context) {
	rect(context, 148, 176, 11, 3, '#48c048');
	rect(context, 148, 176, 11, 1, '#90f080');
	rect(context, 159, 176, 2, 3, '#f08030');
	rect(context, 149, 179, 3, 4, '#389838');
	rect(context, 153, 179, 2, 1, '#389838');
	rect(context, 150, 174, 5, 2, '#80d0f0');
}
