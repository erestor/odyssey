import { blend, ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { paintPerson } from '../people.js';
import { area, lettering, outline, paintOn, paintShaded, plane } from '../view.js';

//the study is seen from a corner and from close to the desk, so that what lies on it can be told apart: the desk stands in front
//of the wall with the maps, the door to the terrace is in the other wall
const left = plane(236, 132, 116, 0, 159, 170),
	right = plane(236, 132, 116, 320, 144, 140),
	candles = [106, 115, 124, 133];

//a point of the top of the desk, from its back left corner along the wall (0-1) and towards the room (0-1)
const desk = (along, out) => [24 + 152 * along + 24 * out, 126 - 11 * along + 20 * out];

//the dream of Elba: the Emperor's study, on the layout of the dropped Francouz's cave
export default {
	name: 'rooms.elbaStudy',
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
			await g.cutscene(() => g.say('elbaStudy.elbaIn1814IDont')); //Elba? In 1814? I don't remember booking this.
	},
	objects: [
		{
			id: 'terrace',
			name: 'elbaStudy.terrace',
			...area(right, 0.5, 0.96, 0, 0.86),
			walkTo: { x: 300, y: 158, dir: 'E' },
			exit: { room: 'elbaTerrace', entry: 'study' }
		},
		{
			id: 'desk',
			name: 'elbaStudy.desk',
			x: 44,
			y: 126,
			width: 56,
			height: 16,
			walkTo: { x: 80, y: 185, dir: 'N' },
			look: g => g.say('elbaStudy.emperorsWritingPaperWithQuill'), //The Emperor's writing paper, with a quill and ink. Plenty of it.
			interact: async g => {
				if (g.has('paper')) {
					await g.say('elbaStudy.oneSheetIsEnough'); //One sheet is enough for now.
					return;
				}

				g.give('paper');
				await g.say('elbaStudy.heWontMissOneSheet'); //He won't miss one sheet.
			}
		},
		{
			id: 'candles',
			name: 'elbaStudy.candles',
			x: 102,
			y: 86,
			width: 38,
			height: 46,
			walkTo: { x: 120, y: 181, dir: 'N' },
			look: g => g.say('elbaStudy.redCandlesDrippingWaxAll'), //Red candles, dripping wax all over the desk.
			interact: async g => {
				if (g.has('wax')) {
					await g.say('elbaStudy.iHaveSomeWaxAlready'); //I have some wax already.
					return;
				}

				g.give('wax');
				await g.say('elbaStudy.blobOfWarmWaxOuch'); //A blob of warm wax. Ouch.
			}
		},
		{
			id: 'disk',
			name: 'elbaStudy.disk',
			x: 146,
			y: 121,
			width: 31,
			height: 13,
			walkTo: { x: 164, y: 176, dir: 'N' },
			look: g => g.say('elbaStudy.floppyDiskWithLabelDark'), //A floppy disk with a label: "Dark Force". On Elba. In 1814. Nobody here finds it strange.
			interact: g => g.say('elbaStudy.itWouldNotFit') //It would not fit in this century.
		},
		{
			id: 'maps',
			name: 'elbaStudy.maps',
			...area(left, 0.42, 0.96, 0.42, 0.8),
			walkTo: { x: 100, y: 183, dir: 'N' },
			look: g => g.say('elbaStudy.mapsOfFranceWithRoute') //Maps of France, with a route from Elba to Paris pencilled in. Subtle.
		},
		{
			id: 'life',
			baseline: 140,
			draw: paintLife
		}
	]
};

//the light of the late afternoon: the low sun over the sea shines in through the terrace door, across the floor and onto the wall
//with the maps, while the wall with the door and what stands near the camera stay in shadow
function paintBackground(context, width, height) {
	//the beamed ceiling, lit only from below, and the floor of terracotta tiles with a worn carpet and the sunlight on it
	blend(context, 0, 0, width, 20, ['#4a3a30', '#8a7660'], 10);
	for (const along of [0.1, 0.25, 0.4]) {
		const [x, y] = left(along, 1);
		polygon(context, [x, y, x + y * 5.4, 0, x + y * 5.4 - 6, 0, x - 5, y - 0.6], '#3a281c');
		track(context, [[x, y], [x + y * 5.4, 0]], '#8a6446', 1);
	}

	blend(context, 0, 120, width, height - 120, ['#a8664a', '#b86a48', '#94503a', '#6a3428'], 24);
	for (let edge = 166; edge < 420; edge += 14) {
		track(context, [[0, edge], [736, 74]], fade('#5a2418', 0.4), 1);
		track(context, [[320, edge - 16], [-170, 74]], fade('#5a2418', 0.4), 1);
	}

	paintShaded(context, [96, 199, 144, 181, 244, 170, 262, 180, 240, 199], ['#4a181c', '#7a2a2a', '#8a3430'], 12, true);
	paintShaded(context, [108, 199, 148, 184, 242, 174, 252, 180, 234, 199], ['#6a2628', '#9a4038', '#ac4c3c'], 12, true);
	glow(context, 250, 164, 46, 18, '#ffd890', 0.5);
	polygon(context, [278, 139, 317, 144, 262, 188, 214, 172], fade('#ffe0a0', 0.22));

	//the plastered walls with a dado line and a painted frieze: the one with the maps catches the sun, the one with the door does not
	paintShaded(context, outline(left, 0, 1, 0, 1), ['#6a5644', '#d0bc98', '#ead8b2', '#c8b490'], 16, true);
	paintShaded(context, outline(right, 0, 1, 0, 1), ['#9a8870', '#76664e'], 10, true);
	polygon(context, [...left(0.2, 0.52), ...left(0.36, 0.58), ...left(0.42, 0.06), ...left(0.26, 0)], fade('#fff0c0', 0.26));
	for (const wall of [left, right]) {
		paintOn(context, wall, 0, 1, 0.3, 0.31, fade('#4a3a28', 0.35));
		paintOn(context, wall, 0, 1, 0, 0.03, fade('#2a1c12', 0.5));
		paintOn(context, wall, 0, 1, 0.84, 0.9, fade('#1e2a64', 0.8));
		for (let along = 0.02; along < 1; along += 0.04)
			paintOn(context, wall, along, along + 0.014, 0.86, 0.88, fade('#e8c050', 0.8));
	}

	paintMaps(context);
	paintHearth(context);
	paintTerrace(context);

	//the bookcase of leather volumes in the shadow beside the door, and the telescope on its tripod against the light
	paintOn(context, right, 0.05, 0.4, 0, 0.78, '#3a2414');
	paintOn(context, right, 0.05, 0.4, 0.76, 0.78, '#6a4a2c');
	for (const low of [0.04, 0.23, 0.42, 0.61]) {
		paintOn(context, right, 0.07, 0.38, low, low + 0.15, '#140c08');
		for (let book = 0; book < 12; book++) {
			paintOn(context, right, 0.07 + book * 0.025, 0.09 + book * 0.025, low, low + 0.1 + (book + low * 100) % 3 * 0.015,
				['#5e2222', '#1e3a2e', '#523820', '#1e2c50', '#6e5432'][Math.round(book + low * 100) % 5]);
		}

		paintOn(context, right, 0.07, 0.38, low, low + 0.12, fade('#100810', 0.2));
	}

	for (const foot of [[262, 150], [278, 152], [271, 146]])
		track(context, [[270, 118], foot], '#2a1c12', 1);

	polygon(context, [258, 114, 284, 104, 285, 108, 259, 119], '#9a7430');
	track(context, [[259, 114], [284, 104]], '#f0d890', 1);
	polygon(context, [258, 114, 262, 112.5, 263, 117.5, 259, 119], '#5a4018');
	rect(context, 255, 115, 3, 3, '#2a1c12');

	//the stand of rolled maps, and the carved chair behind the desk
	for (const [x, top] of [[5, 120], [10, 114], [15, 124]]) {
		rect(context, x, top, 3, 30, '#b8a880');
		rect(context, x + 2, top, 1, 30, '#e0d0a8');
		rect(context, x, top, 3, 1, '#7a6a48');
	}

	rect(context, 3, 142, 17, 18, '#4a3220');
	rect(context, 3, 146, 17, 1, '#2e1e10');
	rect(context, 3, 154, 17, 1, '#2e1e10');
	rect(context, 19, 142, 1, 18, '#7a5634');
	polygon(context, [60, 94, 84, 92, 84, 124, 60, 126], '#2e1a10');
	paintShaded(context, [63, 98, 81, 96.5, 81, 122, 63, 124], ['#5a1420', '#9a2a3a'], 8, true);
	rect(context, 83, 93, 1, 31, '#6a4228');
	ellipse(context, 72, 92, 8, 3, '#a88838');
	ellipse(context, 74, 91, 4, 1, '#f0d070');

	paintDesk(context);

	//the globe in its stand, and the campaign chest with the hat on it and the sword leaning against it, near the camera and in shadow
	rect(context, 15, 182, 2, 14, '#3a2416');
	polygon(context, [6, 199, 16, 192, 26, 199, 23, 199, 16, 195, 9, 199], '#3a2416');
	ellipse(context, 16, 172, 12, 12, '#9a7a30');
	ellipse(context, 16, 172, 10, 10, '#2a4c70');
	ellipse(context, 18, 171, 8, 9, '#3a6690');
	polygon(context, [10, 166, 16, 164, 19, 169, 15, 175, 11, 173], '#5a6a3a');
	polygon(context, [18, 174, 23, 172, 22, 178, 19, 179], '#6a7a44');
	ellipse(context, 21, 167, 2, 3, fade('#d8e8f0', 0.5));
	rect(context, 27, 169, 1, 6, '#e8c870');
	paintShaded(context, [266, 184, 320, 180, 320, 188, 262, 191], ['#4a3420', '#7a5634'], 8, true);
	track(context, [[266, 184], [320, 180]], '#a88050', 1);
	polygon(context, [262, 191, 320, 188, 320, 200, 262, 200], '#2e2014');
	rect(context, 272, 190, 2, 10, '#9a7a30');
	rect(context, 312, 188, 2, 12, '#9a7a30');
	ellipse(context, 292, 194, 8, 5, '#9a7a30');
	ellipse(context, 292, 194, 6, 4, '#2e2014');
	lettering(context, 'N', 290, 190, '#b89440');
	polygon(context, [280, 185, 308, 183, 302, 176, 294, 174, 286, 177], '#141218');
	track(context, [[294, 174], [302, 176], [307, 182]], '#4e4a5e', 1);
	rect(context, 293, 177, 3, 3, '#b82828');
	rect(context, 294, 178, 1, 1, '#f0e8e0');
	track(context, [[262, 198], [256, 160]], '#8a8a94', 1);
	track(context, [[263, 198], [257, 160]], '#d8d8d0', 1);
	rect(context, 253, 158, 6, 2, '#b89440');
	rect(context, 255, 153, 2, 5, '#2a1c12');

	finish(context, width, height, { light: '#f8d8a0', shade: '#2a1828', tone: 0.18, vignette: 0.4, colors: 192 });
}

//the wall of maps: Europe with pins and the route from Elba to Paris, and the island itself beside it, both casting a shadow
//to the left, away from the door
function paintMaps(context) {
	const shadow = fade('#2a1a10', 0.3);
	paintOn(context, left, 0.79, 0.805, 0.39, 0.79, shadow);
	paintOn(context, left, 0.42, 0.805, 0.39, 0.41, shadow);
	paintOn(context, left, 0.96, 0.972, 0.48, 0.7, shadow);
	paintOn(context, left, 0.83, 0.972, 0.48, 0.5, shadow);
	paintOn(context, left, 0.41, 0.79, 0.41, 0.81, '#4a2e18');
	paintOn(context, left, 0.41, 0.415, 0.41, 0.81, '#a07a48');
	paintOn(context, left, 0.42, 0.78, 0.42, 0.8, '#98b4bc');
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

	paintOn(context, left, 0.82, 0.96, 0.5, 0.72, '#4a2e18');
	paintOn(context, left, 0.82, 0.825, 0.5, 0.72, '#a07a48');
	paintOn(context, left, 0.83, 0.95, 0.51, 0.71, '#98b4bc');
	polygon(context, [[0.93, 0.6], [0.9, 0.66], [0.86, 0.64], [0.85, 0.58], [0.88, 0.55], [0.92, 0.56]].flatMap(([along, up]) => left(along, up)),
		'#7a8a4e');
}

const sitter = {
	coat: '#24306a',
	inner: '#e8e8e0',
	trim: '#d8b050',
	top: 'uniform',
	skin: '#e8c8a0',
	hair: '#4a3020',
	build: 'large',
	wear: context => {
		context.shape([[0, 2.6], [2.4, -1.4], [6, -3.6], [10, -3.6], [13.6, -1.4], [16, 2.6], [8, 1.4]], '#1a1a1a');
		rect(context, 7.4, -2, 1.6, 2, '#c03028');
	}
};

//the small fireplace with the clock on its mantel, under the portrait in a gilt frame
function paintHearth(context) {
	const [clockX, clockY] = left(0.115, 0.46);
	paintOn(context, left, 0.2, 0.215, 0, 0.36, fade('#2a1a10', 0.3));
	paintOn(context, left, 0.03, 0.2, 0, 0.36, '#e8dcc4');
	paintOn(context, left, 0.06, 0.17, 0, 0.28, '#1e1416');
	paintOn(context, left, 0.06, 0.17, 0.25, 0.28, '#3a2a22');
	paintOn(context, left, 0.08, 0.15, 0, 0.04, '#3e2616');
	paintOn(context, left, 0.02, 0.21, 0.36, 0.39, '#faf0dc');
	paintOn(context, left, 0.02, 0.21, 0.35, 0.36, '#8a7a5c');
	paintOn(context, left, 0.03, 0.2, 0.33, 0.35, fade('#2a1a10', 0.25));
	paintOn(context, left, 0.09, 0.14, 0.39, 0.52, '#b89440');
	paintOn(context, left, 0.09, 0.095, 0.39, 0.52, '#f0d888');
	paintOn(context, left, 0.105, 0.125, 0.395, 0.43, '#2a1c12');
	ellipse(context, Math.round(clockX), Math.round(clockY), 3, 3, '#f8f0e0');
	rect(context, Math.round(clockX), Math.round(clockY) - 2, 1, 3, '#1a1a1a');
	paintOn(context, left, 0.19, 0.2, 0.56, 0.84, fade('#2a1a10', 0.3));
	paintOn(context, left, 0.05, 0.2, 0.56, 0.58, fade('#2a1a10', 0.3));
	paintOn(context, left, 0.05, 0.19, 0.58, 0.86, '#b89440');
	paintOn(context, left, 0.05, 0.055, 0.58, 0.86, '#f0d888');
	paintOn(context, left, 0.065, 0.175, 0.6, 0.84, '#2e2620');
	const [chestX, frameLow] = left(0.12, 0.6),
		[, hatTop] = left(0.12, 0.82);

	paintPerson(context, chestX, hatTop + (frameLow - hatTop) * 2.3, (frameLow - hatTop) * 2.2, sitter, { low: frameLow });
}

//the open door to the terrace: the sky of the late afternoon, the sun just out of sight on the right with its path on the sea,
//the island in the haze, and the balustrade against the light with its shadows on the sunlit terrace
function paintTerrace(context) {
	const door = [right(0.96, 0.86), right(0.96), right(0.5)];
	paintOn(context, right, 0.47, 0.99, 0, 0.9, '#b8a688');
	context.save();
	context.beginPath();
	context.moveTo(...right(0.5, 0.86));
	for (const corner of door)
		context.lineTo(...corner);

	context.clip();
	blend(context, 270, 20, 50, 60, ['#4a7ab8', '#8aaccc', '#d8d0b8', '#f8d898'], 24);
	glow(context, 318, 74, 22, 14, '#fff0c0', 0.9);
	blend(context, 270, 80, 50, 36, ['#5a7090', '#2a4a7a', '#1c3866'], 12);
	polygon(context, [292, 80, 298, 76, 304, 77, 310, 80], '#8a7e96');
	track(context, [[298, 76], [304, 77], [310, 80]], '#e0bc98', 1);
	for (const [x, y, wide] of [[306, 82, 3], [312, 83, 4], [300, 86, 2], [309, 88, 5], [284, 90, 2], [304, 94, 6], [313, 99, 4], [296, 104, 3],
		[308, 108, 6], [282, 110, 2]])
		rect(context, x, y, wide, 1, y < 90 ? '#f8e0a0' : '#c8a070');

	rect(context, 270, 134, 50, 14, '#e0bc88');
	rect(context, 270, 114, 50, 4, '#a08868');
	rect(context, 270, 114, 50, 1, '#f8e0b0');
	for (let x = 280; x < 320; x += 6) {
		rect(context, x, 118, 3, 16, '#86705a');
		rect(context, x + 2, 118, 1, 16, '#d8b888');
		polygon(context, [x, 135, x + 3, 135, x + 1, 148, x - 2, 148], fade('#6a4a30', 0.35));
	}

	rect(context, 270, 132, 50, 3, '#a08868');
	rect(context, 270, 132, 50, 1, '#e8c898');
	context.restore();
	glow(context, 298, 86, 40, 62, '#f8d8a0', 0.28);
}

//the writing desk with its drawers and turned legs, and on its green leather the paper, the inkwell with a quill, the candelabrum,
//the seal with the wax, and the floppy disk, the one thing that does not belong
function paintDesk(context) {
	const top = (from, to, near, far) => [...desk(from, near), ...desk(to, near), ...desk(to, far), ...desk(from, far)];

	//its shadow on the floor, cast away from the terrace door
	polygon(context, [24, 136, 48, 156, 200, 145, 204, 168, 56, 184, 14, 158], fade('#2a1010', 0.4));
	rect(context, 24, 136, 3, 22, '#2a1a0e');
	polygon(context, [24, 126, 48, 146, 48, 156, 24, 136], '#2e1c10');
	paintShaded(context, [48, 146, 200, 135, 200, 145, 48, 156], ['#3a2416', '#5a3a22', '#7a5030'], 10, true);
	for (const along of [0.06, 0.39, 0.72]) {
		const x = 48 + 152 * along,
			y = 146 - 11 * along;

		polygon(context, [x, y + 2, x + 34, y - 0.5, x + 34, y + 6, x, y + 8.5], fade('#9a6a40', 0.35));
		polygon(context, [x, y + 7.5, x + 34, y + 5, x + 34, y + 6, x, y + 8.5], fade('#1a0e08', 0.4));
		rect(context, Math.round(x) + 16, Math.round(y) + 3, 3, 2, '#d8b050');
	}

	for (const [x, y] of [[48, 156], [196, 145]]) {
		rect(context, x, y, 4, 24, '#3a2414');
		rect(context, x + 3, y, 1, 24, '#7a5030');
		rect(context, x - 1, y + 5, 6, 3, '#5a3a22');
		rect(context, x - 1, y + 16, 6, 2, '#5a3a22');
	}

	polygon(context, top(0, 1, 0, 1), '#5a3a20');
	paintShaded(context, [48, 146, 200, 135, 200, 137, 48, 148], ['#7a5430', '#c09058'], 8, true);
	polygon(context, top(0.035, 0.965, 0.08, 0.92), '#a88838');
	paintShaded(context, top(0.045, 0.955, 0.11, 0.89), ['#1a3e2a', '#2a5a3a', '#3a7048'], 12, true);

	//the candlelight on the leather and the wall behind
	glow(context, 120, 96, 36, 26, '#ffd890', 0.7);
	glow(context, 120, 126, 30, 8, '#ffd890', 0.5);

	//the paper, the inkwell and the quill
	polygon(context, top(0.12, 0.38, 0.2, 0.75), '#c8bea0');
	polygon(context, top(0.1, 0.36, 0.25, 0.8), '#f0e4c8');
	rect(context, 93, 125, 5, 4, '#14141e');
	rect(context, 94, 124, 3, 1, '#c8a040');
	polygon(context, [95, 126, 97, 126, 109, 105, 105, 107], '#f0ece0');
	track(context, [[96, 126], [107, 106]], '#a8a49a', 1);

	//the candelabrum with the red candles and their wax
	ellipse(context, 120, 129, 6, 2, '#b08a38');
	rect(context, 119, 108, 3, 21, '#b08a38');
	rect(context, 121, 108, 1, 21, '#f0d070');
	rect(context, 105, 108, 31, 2, '#b08a38');
	rect(context, 105, 108, 31, 1, '#e8c060');
	for (const x of candles) {
		rect(context, x - 1, 106, 5, 2, '#8a6a28');
		rect(context, x, 95, 3, 11, '#a82020');
		rect(context, x, 95, 1, 11, '#701418');
		rect(context, x + 2, 98, 1, 4, '#e85848');
	}

	rect(context, 126, 130, 4, 1, '#a82020');
	rect(context, 111, 131, 3, 1, '#a82020');
	rect(context, 106, 110, 1, 3, '#a82020');

	//the seal and the stick of wax, and the disk with its shutter and label
	polygon(context, top(0.55, 0.6, 0.68, 0.78), '#a82020');
	rect(context, 136, 130, 3, 4, '#c8a040');
	rect(context, 135, 128, 5, 2, '#3e2616');
	polygon(context, top(0.76, 0.88, 0.3, 0.75), '#18181e');
	polygon(context, top(0.79, 0.85, 0.3, 0.47), '#a8a8b0');
	polygon(context, top(0.825, 0.84, 0.33, 0.45), '#18181e');
	polygon(context, top(0.775, 0.865, 0.55, 0.75), '#e8e4d8');
	polygon(context, top(0.775, 0.865, 0.55, 0.61), '#b81c1c');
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

	ellipse(context, 120, 100, 46, 32, fade('#ffd070', 0.05 + 0.03 * Math.sin(time / 90)));
	rect(context, Math.round(clockX + Math.sin(time / 320) * 1.4), Math.round(clockY), 1, 3, '#c8a848');
	for (const [from, to, turn] of [[0.5, 0.6, 0], [0.96, 0.86, 2]]) {
		const sway = Math.sin(time / 700 + turn) * 0.03,
			fold = (from + to) / 2;

		polygon(context, [...right(from, 0.86), ...right(to, 0.86), ...right(to + sway * 1.5, 0.03), ...right(from + sway, 0.02)], '#fff0d0b3');
		polygon(context, [...right(fold, 0.86), ...right(fold + 0.006, 0.86), ...right(fold + 0.006 + sway, 0.03), ...right(fold + sway, 0.03)],
			'#d8c4a0');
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
