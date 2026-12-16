import { forgeLetter, watchingSea } from '../elba.js';
import { dither, ellipse, gradient, polygon, rect, seeded } from '../../engine/paint.js';
import { track } from '../maps.js';

//the dream of Elba: the terrace where Colonel Campbell watches the door of the study, and now and then the sea
export default {
	name: 'Elba',
	music: 'elba',
	background: paintBackground,
	walkArea: [46, 152, 320, 152, 320, 199, 0, 199, 0, 190],
	scaling: { top: 152, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		study: { x: 26, y: 178, dir: 'E' }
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
			id: 'table',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 167,
			draw: paintTable
		},
		{
			id: 'study',
			name: 'Study',
			polygon: [2, 84, 30, 96, 30, 163, 2, 184],
			walkTo: { x: 22, y: 178, dir: 'W' },
			exit: { room: 'elbaStudy', entry: 'terrace' }
		},
		{
			id: 'ship',
			name: 'Ship',
			x: 226,
			y: 54,
			width: 52,
			height: 48,
			baseline: 1,
			visible: g => !g.flag('campbellGone'),
			draw: paintShip,
			look: g => g.say('A ship at anchor, waiting for a reason to sail.')
		},
		{
			id: 'spyglass',
			x: 196,
			y: 130,
			width: 10,
			height: 4,
			draw: (context, time, g) => {
				if (g.flag('campbellGone'))
					return;

				//at his eye while he watches the sea, on the rail beside him otherwise
				if (watchingSea(g))
					rect(context, 210, 132, 12, 3, '#c8a848');
				else {
					rect(context, 222, 113, 12, 3, '#c8a848');
					rect(context, 222, 113, 3, 3, '#8a6a28');
				}
			},
			baseline: 300
		},
		{
			id: 'diary',
			name: 'Diary',
			x: 140,
			y: 146,
			width: 20,
			height: 6,
			baseline: 168,
			picture: context => {
				rect(context, 0, 0, 20, 6, '#5a3a20');
				rect(context, 2, 1, 16, 4, '#e8e0c8');
				rect(context, 10, 1, 1, 4, '#a89878');
			},
			walkTo: { x: 150, y: 172, dir: 'N' },
			look: readDiary,
			interact: readDiary,
			useItem: {
				paper: forgeLetter
			}
		}
	]
};

async function readDiary(g) {
	if (g.flag('campbellGone')) {
		await g.say('He took the lady\'s letter with him. Naturally.');
		return;
	}

	if (!watchingSea(g)) {
		await g.say('campbell', 'My diary, sir. Private, I\'m afraid.');
		return;
	}

	g.setFlag('readDiary');
	await g.say([
		'A letter from a lady in Italy, pressed between the pages. Lovely handwriting.',
		'The kind of hand a man would know anywhere.'
	]);
}

function paintBackground(context, width, height) {
	const random = seeded(12);

	//a Mediterranean afternoon over the sea, the hazy coast of the mainland on the horizon
	gradient(context, 0, 0, width, 70, ['#4a80d0', '#7aa8e0', '#c0d8f0']);
	for (const [x, y, half] of [[84, 22, 30], [104, 26, 22], [204, 12, 26], [252, 36, 18]])
		ellipse(context, x, y, half, 4, '#e8f0f8', '#c0d8f0', 0.4);

	polygon(context, [0, 70, 0, 64, 30, 61, 58, 65, 90, 62, 124, 66, 150, 70], '#8aa4c8');
	gradient(context, 0, 70, width, 82, ['#2a5a9a', '#3a78b0', '#3a9ab0', '#5ab8b8']);
	for (let wave = 0; wave < 22; wave++)
		rect(context, Math.floor(random() * 300) + 8, 74 + wave * 2, 8 + wave % 3 * 4, 1, '#7ab0d8');

	//the rocks under the terrace, and the cypress and the pine at its end
	polygon(context, [28, 116, 36, 108, 50, 105, 62, 109, 80, 107, 92, 116], '#6a6258', '#5a5248', 0.4);
	polygon(context, [262, 116, 272, 109, 284, 111, 290, 116], '#6a6258', '#5a5248', 0.4);
	polygon(context, [291, 12, 296, 56, 298, 152, 284, 152, 286, 56], '#1a4a2a', '#2a5a3a', 0.4);
	polygon(context, [318, 152, 312, 44, 315, 44, 320, 100], '#5a4030');
	ellipse(context, 316, 34, 26, 10, '#2a5a3a', '#1a4a2a', 0.4);
	ellipse(context, 304, 40, 12, 5, '#2a5a3a', '#1a4a2a', 0.4);

	//the balustrade: turned balusters between posts under a moulded rail, weathered and with lichen, and urns of geraniums
	for (let x = 50; x < width; x += 12) {
		rect(context, x + 1, 121, 3, 28, '#e0d8c8');
		rect(context, x, 128, 5, 12, '#e8e0d0');
		rect(context, x + 4, 128, 1, 12, '#c0b8a8');
		rect(context, x, 145, 5, 3, '#e8e0d0');
	}

	rect(context, 44, 114, width - 44, 2, '#f4ece0');
	rect(context, 44, 116, width - 44, 5, '#e8e0d0');
	rect(context, 44, 120, width - 44, 1, '#c0b8a8');
	rect(context, 44, 148, width - 44, 4, '#e0d8c8');
	for (const x of [92, 186]) {
		rect(context, x, 112, 12, 40, '#e8e0d0');
		rect(context, x + 10, 112, 2, 40, '#c8c0b0');
		rect(context, x - 1, 110, 14, 3, '#f4ece0');
		ellipse(context, x + 6, 104, 6, 5, '#d8d0c0');
		rect(context, x + 3, 108, 6, 2, '#c0b8a8');
		ellipse(context, x + 6, 96, 7, 4, '#3a7a3a', '#2a6a2a', 0.4);
		for (const [flowerX, flowerY] of [[2, 93], [6, 91], [10, 94], [4, 97], [9, 98]])
			rect(context, x + flowerX, flowerY, 2, 2, '#d03040');
	}

	dither(context, 130, 116, 30, 5, '#e8e0d0', '#b8b0a0', 0.5);
	dither(context, 240, 148, 40, 4, '#e0d8c8', '#b8b0a0', 0.5);
	for (const [x, y] of [[66, 117], [70, 118], [150, 149], [226, 118], [230, 117], [268, 119]])
		rect(context, x, y, 2, 1, '#a8a860');

	//the stone flags with grass in their joints, and the shadow of the balustrade across them
	gradient(context, 0, 152, width, height - 152, ['#d8c8a8', '#c8b898', '#b8a888']);
	for (let x = -120; x < width + 120; x += 48)
		polygon(context, [160 + (x - 160) * 0.6, 152, 161 + (x - 160) * 0.6, 152, 161 + (x - 160) * 1.5, height, 160 + (x - 160) * 1.5, height], '#b0a080');

	for (const y of [158, 166, 177, 190])
		rect(context, 0, y, width, 1, '#b0a080');

	for (let tuft = 0; tuft < 26; tuft++)
		rect(context, Math.floor(random() * width), [158, 166, 177, 190][tuft % 4] - 1, 2, 2, '#6a8a4a');

	context.globalAlpha = 0.16;
	rect(context, 44, 152, width - 44, 3, '#3a3020');
	for (let x = 50; x < width; x += 12)
		polygon(context, [x, 155, x + 5, 155, x + 12, 164, x + 7, 164], '#3a3020');

	context.globalAlpha = 1;

	//the wall of the villa runs towards us on the left: ochre plaster, the open door of the study, a green shutter and a bougainvillea
	polygon(context, [0, 0, 44, 50, 44, 152, 0, 186], '#d8a860', '#c89850', 0.35);
	polygon(context, [0, 0, 0, -8, 50, 46, 44, 50], '#8a4a3a');
	polygon(context, [0, 178, 44, 148, 44, 152, 0, 186], '#a89878');
	polygon(context, [6, 80, 32, 93, 32, 162, 6, 182], '#f0e8d8');
	polygon(context, [8, 84, 30, 96, 30, 163, 8, 180], '#3a2a20');
	polygon(context, [8, 84, 13, 87, 13, 176, 8, 180], '#e8e0d0');
	polygon(context, [9, 90, 12, 91, 12, 128, 9, 128], '#8ab0d0');
	polygon(context, [9, 132, 12, 132, 12, 172, 9, 175], '#8ab0d0');
	polygon(context, [34, 96, 42, 100, 42, 136, 34, 136], '#3a6a4a');
	for (let slat = 102; slat < 136; slat += 4)
		polygon(context, [34, slat, 42, slat + 2, 42, slat + 3, 34, slat + 1], '#2a5a3a');

	track(context, [[40, 152], [38, 120], [42, 86], [36, 62], [26, 44]], '#4a5a2a', 1);
	for (const [x, y, half] of [[40, 70, 7], [30, 50, 8], [44, 96, 5], [18, 38, 7], [39, 122, 4]]) {
		ellipse(context, x, y, half, half - 2, '#3a7a3a', '#2a6a2a', 0.4);
		ellipse(context, x + 1, y - 1, half - 2, half - 3, '#c03a8a', '#3a7a3a', 0.4);
	}
}

//the brig at anchor, rocking on the swell: three masts with furled sails, a flag at the stern and a rowing boat alongside
function paintShip(context, time) {
	const rock = Math.round(Math.sin(time / 900)),
		x = 226,
		y = 54 + rock,
		flag = Math.floor(time / 250) % 2;

	context.globalAlpha = 0.3;
	rect(context, x + 6, 101, 40, 3, '#1a3a70');
	context.globalAlpha = 1;
	for (const [mast, top] of [[12, 10], [26, 2], [40, 9]]) {
		rect(context, x + mast, y + top, 1, 38 - top, '#3a2a1a');
		track(context, [[x + mast, y + top], [x + mast - 9, y + 38]], '#5a4a3a', 1);
		track(context, [[x + mast, y + top], [x + mast + 9, y + 38]], '#5a4a3a', 1);
		for (const yard of [top + 6, top + 17]) {
			rect(context, x + mast - 7, y + yard, 15, 1, '#3a2a1a');
			rect(context, x + mast - 6, y + yard + 1, 13, 2, '#e8e0d0');
		}
	}

	track(context, [[x + 48, y + 38], [x + 58, y + 32]], '#3a2a1a', 1);
	track(context, [[x + 58, y + 32], [x + 40, y + 9]], '#5a4a3a', 1);
	polygon(context, [x + 2, y + 38, x + 50, y + 38, x + 46, y + 46, x + 6, y + 46], '#3a2418');
	rect(context, x + 4, y + 40, 44, 1, '#e8e0d0');
	for (let port = 10; port < 44; port += 7)
		rect(context, x + port, y + 42, 2, 2, '#1a1410');

	rect(context, x + 2, y + 28, 1, 10, '#3a2a1a');
	rect(context, x - 5, y + 28 + flag, 7, 4, '#2a3a8a');
	rect(context, x - 5, y + 29 + flag, 7, 1, '#f0f0f0');
	rect(context, x - 2, y + 28 + flag, 1, 4, '#d03030');
	rect(context, x + 16, 101 - rock, 10, 2, '#6a4a2a');
	rect(context, x + 17, 100 - rock, 8, 1, '#e8d8b0');
}

//the garden table of iron with a carafe and a glass, and its chair; the diary lies on it
function paintTable(context) {
	rect(context, 149, 153, 2, 11, '#2a4a3a');
	polygon(context, [140, 167, 150, 163, 160, 167, 158, 167, 150, 165, 142, 167], '#2a4a3a');
	ellipse(context, 150, 151, 17, 3, '#2a4a3a');
	ellipse(context, 150, 150, 16, 2, '#3a5a4a');
	rect(context, 134, 140, 4, 9, '#a8c8d8');
	rect(context, 135, 137, 2, 3, '#a8c8d8');
	rect(context, 134, 144, 4, 5, '#8a2a3a');
	rect(context, 162, 145, 3, 4, '#c8e0e8');
	rect(context, 163, 149, 1, 2, '#c8e0e8');
	rect(context, 185, 138, 1, 29, '#2a4a3a');
	rect(context, 175, 138, 11, 1, '#2a4a3a');
	rect(context, 175, 138, 1, 29, '#2a4a3a');
	rect(context, 178, 142, 5, 1, '#2a4a3a');
	rect(context, 178, 146, 5, 1, '#2a4a3a');
	rect(context, 180, 139, 1, 16, '#2a4a3a');
	ellipse(context, 180, 156, 6, 2, '#3a5a4a');
}

//what moves on the terrace: the glints on the water, the surf on the rocks, the gulls, and the curtain blowing out of the door
function paintLife(context, time) {
	const random = seeded(31),
		surf = Math.sin(time / 1100),
		blow = Math.sin(time / 500) * 3;

	for (let glint = 0; glint < 16; glint++) {
		const x = Math.floor(random() * 240) + 48,
			y = 76 + Math.floor(random() * 34);

		if (Math.floor(time / 300 + glint * 1.7) % 4 === 0)
			rect(context, x, y, 3, 1, '#d8f0f8');
	}

	if (surf > -0.3) {
		rect(context, 30, 107 - Math.round(surf), 8, 1, '#f0f8f8');
		rect(context, 44, 104 - Math.round(surf), 16, 1, '#f0f8f8');
		rect(context, 66, 106 - Math.round(surf), 14, 1, '#f0f8f8');
		rect(context, 264, 109 - Math.round(surf), 10, 1, '#f0f8f8');
	}

	for (let gull = 0; gull < 3; gull++) {
		const turn = time / 2600 + gull * 2.1,
			x = Math.round(150 + gull * 30 + Math.cos(turn) * 36),
			y = Math.round(34 + gull * 7 + Math.sin(turn) * 9),
			wing = Math.floor(time / 220 + gull) % 2;

		rect(context, x, y - wing, 2, 1, '#f8f8f8');
		rect(context, x + 3, y - wing, 2, 1, '#f8f8f8');
		rect(context, x + 2, y, 1, 1, '#f8f8f8');
	}

	context.globalAlpha = 0.8;
	polygon(context, [14, 90, 20, 93, 24 + blow, 150, 30 + blow, 166, 16 + blow / 2, 172, 15, 130], '#f8f8f0');
	context.globalAlpha = 1;
}
