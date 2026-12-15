import { dither, ellipse, gradient, polygon, rect } from '../../engine/paint.js';
import { track } from '../maps.js';
import { area, lettering, paintOn, plane } from '../view.js';

//the study is seen from a corner and from close to the desk, so that what lies on it can be told apart: the desk stands in front
//of the wall with the maps, the door to the terrace is in the other wall
const left = plane(236, 132, 116, 0, 159, 170),
	right = plane(236, 132, 116, 320, 144, 140),
	candles = [106, 115, 124, 133];

//a point of the top of the desk, from its back left corner along the wall (0-1) and towards the room (0-1)
const desk = (along, out) => [24 + 152 * along + 24 * out, 126 - 11 * along + 20 * out];

//the dream of Elba: the Emperor's study, on the layout of the dropped Francouz's cave
export default {
	name: 'Elba',
	music: 'elba',
	background: paintBackground,
	walkArea: [34, 199, 52, 186, 208, 167, 200, 142, 236, 138, 250, 150, 280, 154, 320, 152, 320, 178, 266, 182, 258, 199],
	scaling: { top: 136, topScale: 1.2, bottom: 199, bottomScale: 1.5 },
	entries: {
		start: { x: 100, y: 194, dir: 'E' },
		terrace: { x: 296, y: 160, dir: 'W' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.cutscene(() => g.say('Elba? In 1814? I don\'t remember booking this.'));
	},
	objects: [
		{
			id: 'terrace',
			name: 'Terrace',
			...area(right, 0.5, 0.96, 0, 0.86),
			walkTo: { x: 300, y: 158, dir: 'E' },
			exit: { room: 'elbaTerrace', entry: 'study' }
		},
		{
			id: 'desk',
			name: 'Writing paper',
			x: 44,
			y: 126,
			width: 56,
			height: 16,
			walkTo: { x: 80, y: 185, dir: 'N' },
			look: g => g.say('The Emperor\'s writing paper, with a quill and ink. Plenty of it.'),
			interact: async g => {
				if (g.has('paper')) {
					await g.say('One sheet is enough for now.');
					return;
				}

				g.give('paper');
				await g.say('He won\'t miss one sheet.');
			}
		},
		{
			id: 'candles',
			name: 'Candles',
			x: 102,
			y: 86,
			width: 38,
			height: 46,
			walkTo: { x: 120, y: 181, dir: 'N' },
			look: g => g.say('Red candles, dripping wax all over the desk.'),
			interact: async g => {
				if (g.has('wax')) {
					await g.say('I have some wax already.');
					return;
				}

				g.give('wax');
				await g.say('A blob of warm wax. Ouch.');
			}
		},
		{
			id: 'disk',
			name: 'Floppy disk',
			x: 146,
			y: 121,
			width: 31,
			height: 13,
			walkTo: { x: 164, y: 176, dir: 'N' },
			look: g => g.say('A floppy disk with a label: "Dark Force". On Elba. In 1814. Nobody here finds it strange.'),
			interact: g => g.say('It would not fit in this century.')
		},
		{
			id: 'maps',
			name: 'Maps',
			...area(left, 0.42, 0.96, 0.42, 0.8),
			walkTo: { x: 100, y: 183, dir: 'N' },
			look: g => g.say('Maps of France, with a route from Elba to Paris pencilled in. Subtle.')
		},
		{
			id: 'life',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 140,
			draw: paintLife
		}
	]
};

function paintBackground(context, width, height) {
	//the beamed ceiling, and the floor of terracotta tiles with a worn carpet
	rect(context, 0, 0, width, 120, '#d8ccb0');
	for (const along of [0.1, 0.25, 0.4]) {
		const [x, y] = left(along, 1);
		polygon(context, [x, y, x + y * 5.4, 0, x + y * 5.4 - 6, 0, x - 5, y - 0.6], '#5a4030');
	}

	dither(context, 0, 120, width, height - 120, '#b86a48', '#a85a3c', 0.4);
	for (let edge = 166; edge < 420; edge += 14) {
		track(context, [[0, edge], [736, 74]], '#8a4a30', 1);
		track(context, [[320, edge - 16], [-170, 74]], '#8a4a30', 1);
	}

	polygon(context, [96, 199, 144, 181, 244, 170, 262, 180, 240, 199], '#8a3030', '#6a2424', 0.4);
	polygon(context, [108, 199, 148, 184, 242, 174, 252, 180, 234, 199], '#9a4038', '#8a3030', 0.5);

	//the plastered walls with a dado line and a painted frieze
	paintOn(context, left, 0, 1, 0, 1, '#e0d4b8', '#d4c8a8', 0.35);
	paintOn(context, right, 0, 1, 0, 1, '#d0c4a4', '#c4b898', 0.35);
	for (const wall of [left, right]) {
		paintOn(context, wall, 0, 1, 0.3, 0.31, '#b8a888');
		paintOn(context, wall, 0, 1, 0, 0.03, '#a89878');
		paintOn(context, wall, 0, 1, 0.84, 0.9, '#3a4a7a');
		for (let along = 0.02; along < 1; along += 0.04)
			paintOn(context, wall, along, along + 0.014, 0.86, 0.88, '#c8a848');
	}

	paintMaps(context);
	paintHearth(context);
	paintTerrace(context);

	//the bookcase of leather volumes, and the telescope on its tripod by the door
	paintOn(context, right, 0.05, 0.4, 0, 0.78, '#5a3a20');
	for (const low of [0.04, 0.23, 0.42, 0.61]) {
		paintOn(context, right, 0.07, 0.38, low, low + 0.15, '#2a1a10');
		for (let book = 0; book < 12; book++) {
			paintOn(context, right, 0.07 + book * 0.025, 0.09 + book * 0.025, low, low + 0.1 + (book + low * 100) % 3 * 0.015,
				['#7a2a2a', '#2a4a3a', '#6a4a2a', '#2a3a6a', '#8a6a3a'][Math.round(book + low * 100) % 5]);
		}
	}

	for (const foot of [[262, 150], [278, 152], [271, 146]])
		track(context, [[270, 118], foot], '#3a2a1a', 1);

	polygon(context, [258, 114, 284, 104, 285, 108, 259, 119], '#c8a848');
	polygon(context, [258, 114, 262, 112.5, 263, 117.5, 259, 119], '#8a6a28');
	rect(context, 255, 115, 3, 3, '#3a2a1a');

	//the stand of rolled maps, and the carved chair behind the desk
	for (const [x, top] of [[5, 120], [10, 114], [15, 124]]) {
		rect(context, x, top, 3, 30, '#e8d8b0');
		rect(context, x, top, 3, 1, '#a89868');
	}

	rect(context, 3, 142, 17, 18, '#6a4a2a');
	rect(context, 3, 146, 17, 1, '#4a3018');
	rect(context, 3, 154, 17, 1, '#4a3018');
	polygon(context, [60, 94, 84, 92, 84, 124, 60, 126], '#4a2a18');
	polygon(context, [63, 98, 81, 96.5, 81, 122, 63, 124], '#8a2030');
	ellipse(context, 72, 92, 8, 3, '#c8a848');

	paintDesk(context);

	//the globe in its stand, and the campaign chest with the hat on it and the sword leaning against it
	rect(context, 15, 182, 2, 14, '#5a3a20');
	polygon(context, [6, 199, 16, 192, 26, 199, 23, 199, 16, 195, 9, 199], '#5a3a20');
	ellipse(context, 16, 172, 12, 12, '#c8a848');
	ellipse(context, 16, 172, 10, 10, '#4a7aa8');
	polygon(context, [10, 166, 16, 164, 19, 169, 15, 175, 11, 173], '#8a9a5a');
	polygon(context, [18, 174, 23, 172, 22, 178, 19, 179], '#8a9a5a');
	polygon(context, [266, 184, 320, 180, 320, 188, 262, 191], '#6a4a2c');
	polygon(context, [262, 191, 320, 188, 320, 200, 262, 200], '#4a3420');
	rect(context, 272, 190, 2, 10, '#c8a848');
	rect(context, 312, 188, 2, 12, '#c8a848');
	ellipse(context, 292, 194, 8, 5, '#c8a848');
	ellipse(context, 292, 194, 6, 4, '#4a3420');
	lettering(context, 'N', 290, 190, '#c8a848');
	polygon(context, [280, 185, 308, 183, 302, 176, 294, 174, 286, 177], '#1a1a20');
	rect(context, 293, 177, 3, 3, '#d03030');
	rect(context, 294, 178, 1, 1, '#f0f0f0');
	track(context, [[262, 198], [256, 160]], '#b0b0b8', 1);
	rect(context, 253, 158, 6, 2, '#c8a848');
	rect(context, 255, 153, 2, 5, '#3a2a1a');
}

//the wall of maps: Europe with pins and the route from Elba to Paris, and the island itself beside it
function paintMaps(context) {
	paintOn(context, left, 0.41, 0.79, 0.41, 0.81, '#5a3a20');
	paintOn(context, left, 0.42, 0.78, 0.42, 0.8, '#a8c0c8');
	polygon(context, [[0.76, 0.66], [0.74, 0.74], [0.66, 0.78], [0.56, 0.76], [0.46, 0.74], [0.44, 0.62], [0.5, 0.56], [0.57, 0.58], [0.62, 0.54],
		[0.67, 0.5], [0.73, 0.46], [0.76, 0.52], [0.7, 0.58]].flatMap(([along, up]) => left(along, up)), '#e8d8b0');
	polygon(context, [[0.6, 0.58], [0.57, 0.5], [0.53, 0.45], [0.55, 0.44], [0.6, 0.5], [0.63, 0.56]].flatMap(([along, up]) => left(along, up)),
		'#e8d8b0');
	paintOn(context, left, 0.7, 0.76, 0.76, 0.79, '#e8d8b0');
	track(context, [left(0.605, 0.515), left(0.64, 0.56), left(0.66, 0.62), left(0.68, 0.7)], '#c02020', 1);
	for (const [along, up, color] of [[0.605, 0.515, '#2a9a3a'], [0.68, 0.7, '#c02020'], [0.5, 0.68, '#2a3a7a'], [0.56, 0.62, '#2a3a7a']]) {
		const [x, y] = left(along, up);
		rect(context, Math.round(x) - 1, Math.round(y) - 1, 2, 2, color);
	}

	paintOn(context, left, 0.82, 0.96, 0.5, 0.72, '#5a3a20');
	paintOn(context, left, 0.83, 0.95, 0.51, 0.71, '#a8c0c8');
	polygon(context, [[0.93, 0.6], [0.9, 0.66], [0.86, 0.64], [0.85, 0.58], [0.88, 0.55], [0.92, 0.56]].flatMap(([along, up]) => left(along, up)),
		'#8a9a5a');
}

//the small fireplace with the clock on its mantel, under the portrait in a gilt frame
function paintHearth(context) {
	const [clockX, clockY] = left(0.115, 0.46);
	paintOn(context, left, 0.03, 0.2, 0, 0.36, '#f0e8d8');
	paintOn(context, left, 0.06, 0.17, 0, 0.28, '#2a2020');
	paintOn(context, left, 0.08, 0.15, 0, 0.04, '#5a3a20');
	paintOn(context, left, 0.02, 0.21, 0.36, 0.39, '#f8f0e0');
	paintOn(context, left, 0.02, 0.21, 0.35, 0.36, '#a89878');
	paintOn(context, left, 0.09, 0.14, 0.39, 0.52, '#c8a848');
	paintOn(context, left, 0.105, 0.125, 0.395, 0.43, '#3a2a1a');
	ellipse(context, Math.round(clockX), Math.round(clockY), 3, 3, '#f8f0e0');
	rect(context, Math.round(clockX), Math.round(clockY) - 2, 1, 3, '#1a1a1a');
	paintOn(context, left, 0.05, 0.19, 0.58, 0.86, '#c8a848');
	paintOn(context, left, 0.065, 0.175, 0.6, 0.84, '#3a3028');
	paintOn(context, left, 0.085, 0.155, 0.6, 0.72, '#2a3a7a');
	paintOn(context, left, 0.115, 0.125, 0.6, 0.72, '#e8e8e0');
	paintOn(context, left, 0.105, 0.135, 0.72, 0.78, '#e8c8a0');
	paintOn(context, left, 0.09, 0.15, 0.78, 0.8, '#1a1a1a');
}

//the open door to the terrace: the sky, the sea with an island, and the balustrade
function paintTerrace(context) {
	const door = [right(0.96, 0.86), right(0.96), right(0.5)];
	paintOn(context, right, 0.47, 0.99, 0, 0.9, '#f0e8d8');
	context.save();
	context.beginPath();
	context.moveTo(...right(0.5, 0.86));
	for (const corner of door)
		context.lineTo(...corner);

	context.clip();
	gradient(context, 270, 20, 50, 60, ['#6aa0d8', '#a8c8e8', '#e0e8ec']);
	rect(context, 270, 80, 50, 36, '#2a5a98');
	polygon(context, [292, 80, 298, 76, 304, 77, 310, 80], '#7a90a8');
	for (const [x, y] of [[284, 84], [300, 88], [290, 94], [308, 98], [296, 104], [282, 108]])
		rect(context, x, y, 4, 1, '#6a9ad0');

	rect(context, 270, 134, 50, 14, '#d8c8a8');
	rect(context, 270, 114, 50, 4, '#f0e8d8');
	for (let x = 280; x < 320; x += 6)
		rect(context, x, 118, 3, 16, '#e0d8c8');

	rect(context, 270, 132, 50, 3, '#f0e8d8');
	context.restore();
}

//the writing desk with its drawers and turned legs, and on its green leather the paper, the inkwell with a quill, the candelabrum,
//the seal with the wax, and the floppy disk, the one thing that does not belong
function paintDesk(context) {
	const top = (from, to, near, far, color) =>
		polygon(context, [...desk(from, near), ...desk(to, near), ...desk(to, far), ...desk(from, far)], color);

	rect(context, 24, 136, 3, 22, '#3a2414');
	polygon(context, [24, 126, 48, 146, 48, 156, 24, 136], '#4a2e18');
	polygon(context, [48, 146, 200, 135, 200, 145, 48, 156], '#5a3a20');
	for (const along of [0.06, 0.39, 0.72]) {
		const x = 48 + 152 * along,
			y = 146 - 11 * along;

		polygon(context, [x, y + 2, x + 34, y - 0.5, x + 34, y + 6, x, y + 8.5], '#6a4628');
		rect(context, Math.round(x) + 16, Math.round(y) + 3, 3, 2, '#c8a848');
	}

	for (const [x, y] of [[48, 156], [196, 145]]) {
		rect(context, x, y, 4, 24, '#5a3a20');
		rect(context, x - 1, y + 5, 6, 3, '#6a4628');
		rect(context, x - 1, y + 16, 6, 2, '#6a4628');
	}

	top(0, 1, 0, 1, '#6a4628');
	polygon(context, [48, 146, 200, 135, 200, 137, 48, 148], '#8a6238');
	top(0.035, 0.965, 0.08, 0.92, '#a88838');
	top(0.045, 0.955, 0.11, 0.89, '#2a5a3a');

	//the paper, the inkwell and the quill
	top(0.12, 0.38, 0.2, 0.75, '#d8d0b8');
	top(0.1, 0.36, 0.25, 0.8, '#f0e8d0');
	rect(context, 93, 125, 5, 4, '#1a1a2a');
	rect(context, 94, 124, 3, 1, '#c8a848');
	polygon(context, [95, 126, 97, 126, 109, 105, 105, 107], '#f8f8f0');
	track(context, [[96, 126], [107, 106]], '#b8b8b0', 1);

	//the candelabrum with the red candles and their wax
	ellipse(context, 120, 129, 6, 2, '#c8a848');
	rect(context, 119, 108, 3, 21, '#c8a848');
	rect(context, 105, 108, 31, 2, '#c8a848');
	for (const x of candles) {
		rect(context, x - 1, 106, 5, 2, '#a88838');
		rect(context, x, 95, 3, 11, '#c02828');
		rect(context, x + 2, 98, 1, 4, '#e04848');
	}

	rect(context, 126, 130, 4, 1, '#c02828');
	rect(context, 111, 131, 3, 1, '#c02828');
	rect(context, 106, 110, 1, 3, '#c02828');
	context.globalAlpha = 0.1;
	ellipse(context, 120, 100, 46, 32, '#ffd070');
	context.globalAlpha = 1;

	//the seal and the stick of wax, and the disk with its shutter and label
	top(0.55, 0.6, 0.68, 0.78, '#c02828');
	rect(context, 136, 130, 3, 4, '#c8a848');
	rect(context, 135, 128, 5, 2, '#5a3a20');
	top(0.76, 0.88, 0.3, 0.75, '#202028');
	top(0.79, 0.85, 0.3, 0.47, '#b0b0b8');
	top(0.825, 0.84, 0.33, 0.45, '#202028');
	top(0.775, 0.865, 0.55, 0.75, '#f0f0e8');
	top(0.775, 0.865, 0.55, 0.61, '#c02020');
}

//what moves in the study: the flames of the candles and their light, the pendulum of the clock, the curtains of the terrace door
//in the breeze and a gull out over the sea
function paintLife(context, time) {
	const gull = time % 9000,
		[clockX, clockY] = left(0.115, 0.41);

	for (let candle = 0; candle < candles.length; candle++) {
		const flicker = Math.floor(time / 120 + candle * 3) % 3;
		ellipse(context, candles[candle] + 1, 91 - (flicker === 0 ? 1 : 0), 1, flicker === 1 ? 3 : 2, '#ffd070');
		rect(context, candles[candle] + 1, 92, 1, 2, '#fff8d0');
	}

	context.globalAlpha = 0.05 + 0.03 * Math.sin(time / 90);
	ellipse(context, 120, 100, 46, 32, '#ffd070');
	context.globalAlpha = 1;
	rect(context, Math.round(clockX + Math.sin(time / 320) * 1.4), Math.round(clockY), 1, 3, '#c8a848');
	for (const [from, to, turn] of [[0.5, 0.6, 0], [0.96, 0.86, 2]]) {
		const sway = Math.sin(time / 700 + turn) * 0.03,
			fold = (from + to) / 2;

		context.globalAlpha = 0.7;
		polygon(context, [...right(from, 0.86), ...right(to, 0.86), ...right(to + sway * 1.5, 0.03), ...right(from + sway, 0.02)], '#f8f8f0');
		context.globalAlpha = 1;
		polygon(context, [...right(fold, 0.86), ...right(fold + 0.006, 0.86), ...right(fold + 0.006 + sway, 0.03), ...right(fold + sway, 0.03)],
			'#d8d8d0');
	}

	if (gull < 6000) {
		const x = Math.round(284 + gull / 6000 * 24),
			y = Math.round(50 + Math.sin(gull / 500) * 3),
			wing = Math.floor(time / 200) % 2;

		rect(context, x, y - wing, 2, 1, '#f8f8f8');
		rect(context, x + 3, y - wing, 2, 1, '#f8f8f8');
		rect(context, x + 2, y, 1, 1, '#f8f8f8');
	}
}
