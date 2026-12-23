import { blend, clipped, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { paintDuskCloud, paintShaded, paintShadows, partPainter, smallLettering } from '../view.js';

const middle = 170, //of the penguin
	horizon = 112,
	//half the width of the building at each height of the screen: a round head on a round body
	half = y => Math.max(round(y, 50, 28, 28), round(y, 112, 48, 56)),
	eyes = [158, 182],
	//the planes in the garden, each on its pole with a number; those with a propeller have it at prop, from the middle of the plane
	planes = [
		{ x: 247, y: 103, paint: paintBiplane, prop: -10 },
		{ x: 289, y: 97, paint: paintFighter },
		{ x: 300, y: 119, paint: paintAirliner },
		{ x: 258, y: 126, paint: paintSpitfire, prop: -12 },
		{ x: 276, y: 140, paint: paintTrainer, prop: -9 }
	],
	runwayLights = Array.from({ length: 6 }, (_, index) => index / 5),
	shadow = '#2a2448'; //what the shadows lean towards

//the sky and the lawn of the late afternoon, with the sun low on the left; the inside of the house shows them through its cut
export const sky = ['#4a5c8c', '#6c82b4', '#a8b0c8', '#e0c8a8', '#f4d8b0'],
	lawn = ['#a8b072', '#86a05a', '#669040', '#4e7c34'];

//Penguin's house at Nové Butovice, shaped like a penguin and surrounded by model planes
export default {
	name: 'rooms.penguinHouse',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 170, y: 172, dir: 'S', sound: 'door' }
	},
	objects: [
		sideExit('map', 'penguinHouse.prague', 'left', 'pragueMap'),
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'house',
			name: 'penguinHouse.house',
			polygon: [142, 30, 160, 22, 180, 22, 198, 30, 198, 64, 236, 108, 230, 150, 110, 150, 104, 108, 142, 64],
			look: g => g.say('penguinHouse.houseShapedLikePenguinBeak') //A house shaped like a penguin. The beak is the porch. I hope the architect was paid in fish.
		},
		{
			id: 'planes',
			name: 'penguinHouse.planes',
			x: 237,
			y: 88,
			width: 77,
			height: 64,
			look: g => g.say('penguinHouse.modelPlanesAllOverGarden'), //Model planes, all over the garden. Every one of them flown, at least on a computer.
			interact: g => g.say('penguinHouse.imNotTouchingThoseSomebody') //I'm not touching those. Somebody counts them.
		},
		{
			id: 'door',
			name: 'penguinHouse.door',
			x: 158,
			y: 112,
			width: 24,
			height: 44,
			walkTo: { x: 170, y: 172, dir: 'N' },
			look: g => g.say('penguinHouse.doorInPenguinsBelly'), //A door in the penguin's belly.
			interact: async g => {
				g.sound('locked');
				await g.say('penguinHouse.lockedThereIsBell'); //Locked. There is a bell.
			}
		},
		{
			id: 'bell',
			name: 'penguinHouse.bell',
			x: 185,
			y: 122,
			width: 12,
			height: 12,
			walkTo: { x: 188, y: 172, dir: 'N' },
			look: g => g.say('penguinHouse.bellShapedLikeFish'), //A bell shaped like a fish.
			interact: ring
		}
	]
};

async function ring(g) {
	g.sound('doorbell');
	await g.say('penguinHouse.ring'); //(ring)
	await g.wait(800);
	await g.say('penguin', g.flag('penguinDone') ? 'penguinHouse.itsOpenMindPlanes' : 'penguinHouse.itsOpenIfItsAbout'); //It's open! Mind the planes. | It's open! If it's about planes.
	await g.goTo('penguinInside', 'door');
}

//half the width of an ellipse at the given height, 0 above and below it
function round(y, centre, wide, tall) {
	const up = (y - centre) / tall;
	return Math.abs(up) < 1 ? wide * Math.sqrt(1 - up * up) : 0;
}

//The light: a clear autumn afternoon going to evening, with the sun low on the left behind the camera. It makes the black tiles of the
//penguin shine on his left and leaves his right in shadow, which falls on the lawn beside him, lights the white of his belly warmly,
//and leaves the blocks of flats hazy against the warm sky. The lamp under the beak has just come on.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, horizon, sky, 40);
	glow(context, 0, 100, 150, 70, '#f8dcb0', 0.6, 12);
	for (const [x, y, wide] of [[40, 28, 28], [62, 33, 20], [262, 20, 30], [240, 25, 18], [112, 14, 14]])
		paintDuskCloud(context, x - wide, y, wide * 2, -60);

	paintEstate(context, width);
	blend(context, 0, horizon, width, streetFloor - horizon, lawn, 20);
	glow(context, 20, 140, 120, 30, '#f8e0a0', 0.3, 12);
	paintRunway(context);
	paintStreet(context, width, height);
	paintCastShadows(context, width, height);
	paintFence(context);
	paintHouse(context);
	paintEntrance(context);
	for (const [index, plane] of planes.entries())
		paintPlane(context, plane, index + 1);

	paintStreetThings(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//the blocks of flats of Nové Butovice in the haze, their fronts warm in the sun, with a crane that is putting up one more,
//and a row of young trees lit on the left
function paintEstate(context, width) {
	const random = seeded(55);
	for (const [x, top, wide, colors, shade] of [[0, 66, 34, ['#e0d0c0', '#c4bcbc'], '#a4a4b8'], [40, 78, 48, ['#e4d4bc', '#c8bcb4'], '#aca6b4'],
		[226, 70, 30, ['#dcd0c4', '#c0bcc0'], '#a4a4b8'], [262, 80, 58, ['#e4d4bc', '#c8bcb4'], '#aca6b4']]) {
		blend(context, x, top, wide - 4, horizon - top, colors, 8);
		rect(context, x + wide - 4, top, 4, horizon - top, shade);
		rect(context, x, top, wide - 4, 1, '#f8e4c4');
		rect(context, x, top, 1, horizon - top, '#f4dcbc');
		rect(context, x + wide / 2 - 4, top - 4, 8, 4, shade);
		rect(context, x + wide / 2 - 4, top - 4, 7, 1, '#e8d4c0');
		for (let y = top + 4; y < horizon - 3; y += 5) {
			for (let column = x + 3; column < x + wide - 6; column += 5)
				rect(context, column, y, 3, 2, random() < 0.12 ? '#f8e0a8' : '#8c8ca8');

			rect(context, x + 1, y + 3, wide - 5, 1, fade('#6a6080', 0.3));
		}
	}

	//the crane over a house that has only its first floors yet
	rect(context, 92, 92, 22, 20, '#d0c4b0');
	rect(context, 92, 92, 22, 1, '#f0dcc0');
	rect(context, 112, 92, 2, 20, '#a8a0a8');
	for (const y of [94, 101, 108]) {
		for (let x = 94; x < 112; x += 5)
			rect(context, x, y, 3, 4, '#7c7280');
	}
	track(context, [[100, 92], [100, 46]], '#f0c050', 1);
	track(context, [[102, 92], [102, 46]], '#b08430', 1);
	for (let y = 48; y < 92; y += 4)
		rect(context, 101, y, 1, 2, '#d8a840');

	track(context, [[90, 47], [136, 47]], '#e0b048', 1);
	track(context, [[92, 46], [101, 40], [130, 46]], '#c09038', 1);
	rect(context, 89, 47, 5, 4, '#8c8890');
	rect(context, 89, 47, 5, 1, '#c8bcb0');
	rect(context, 126, 48, 1, 24, '#686470');
	rect(context, 123, 72, 7, 2, '#b0a49c');

	for (let x = -4; x < width; x += 9) {
		const centre = Math.round(x + random() * 5),
			tall = Math.round(3 + random() * 3);

		ellipse(context, centre, horizon, 6, tall, '#4a6a48');
		ellipse(context, centre - 2, horizon - 1, 4, tall - 1, '#74905a');
		rect(context, centre - 5, horizon - tall + 2, 2, 1, fade('#f8dca0', 0.4));
	}
}

//the pavement in front of the garden, warm where the low sun reaches it and darker towards the camera
export function paintStreet(context, width, height) {
	blend(context, 0, streetFloor, width, height - streetFloor, ['#a09894', '#86828a', '#6a6874', '#50505e'], 16);
	glow(context, 30, 176, 150, 34, '#f8d8a8', 0.3, 12);
	rect(context, 0, streetFloor, width, 1, '#c8bcb0');
	rect(context, 0, streetFloor + 1, width, 1, fade(shadow, 0.25));
	for (const y of [163, 172, 184])
		rect(context, 0, y, width, 1, fade(shadow, 0.12));
}

//the shadows of the house, the poles and the posts, which the low sun lays long to the right
function paintCastShadows(context, width, height) {
	const pole = (x, y, length) => [x, y, x + 2, y, x + 2 + length, y - length / 3, x + length, y - length / 3];
	paintShadows(context, width, height, [
		[222, 157, 236, 134, 262, 126, 286, 138, 278, 157],
		pole(19, 152, 18),
		pole(71, 158, 14),
		pole(94, 158, 10),
		...planes.map(({ x }) => pole(x + 1, 154, 16))
	], shadow, 0.35);
}

//a place on the runway: how far away it is (0 at the near end, 1 at the far one), and how far across from the middle (-1 to 1)
function runway(far, across) {
	const near = (1 - far) * (1 - far);
	return [54 - near * 11 + across * (3 + near * 15), 114 + near * 22];
}

//a strip mown for landing at the back of the garden, with a number, and the windsock's pole
function paintRunway(context) {
	paintShaded(context, [...runway(0, -1), ...runway(1, -1), ...runway(1, 1), ...runway(0, 1)], ['#d4d08c', '#b0c074', '#98b064'], 8);
	for (let dash = 0; dash < 5; dash++) {
		const from = 0.38 + dash * 0.12;
		polygon(context, [...runway(from, -0.06), ...runway(from + 0.06, -0.06), ...runway(from + 0.06, 0.06), ...runway(from, 0.06)], '#f8f4e0');
	}

	smallLettering(context, '27', 41, 128, '#f8f4e0');
	rect(context, 18, 92, 1, 60, '#f8ecdc');
	rect(context, 18, 104, 1, 8, '#e05038');
	rect(context, 18, 124, 1, 8, '#e05038');
}

//low white boards, open in front of the house, warm on the side of the sun and grey on the other
function paintFence(context) {
	for (const [from, to] of [[0, 124], [216, 320]]) {
		rect(context, from, 149, to - from, 1, '#dcd0c4');
		rect(context, from, 153, to - from, 1, '#dcd0c4');
		rect(context, from, 156, to - from, 1, fade(shadow, 0.3));
		for (let x = from + 1; x < to; x += 6) {
			rect(context, x, 147, 3, 10, '#fcf0dc');
			rect(context, x + 1, 146, 1, 1, '#fcf0dc');
			rect(context, x + 2, 147, 1, 10, '#aca8b8');
			rect(context, x + 3, 150, 1, 3, fade(shadow, 0.3));
		}
	}
}

//The penguin: black tiles that shine where the light falls from the left, a belly of white plaster, and wings built on at the sides.
function paintHouse(context) {
	const tiles = ramp(['#9c8888', '#5a5466', '#323246', '#1e1f2c', '#101119'], 16),
		white = ramp(['#fff4dc', '#f4e6d0', '#d8d0d0', '#a8a8bc'], 12);

	ellipse(context, middle, 157, 64, 4, fade(shadow, 0.45));
	for (const side of [-1, 1]) {
		const x = part => middle + side * part;
		polygon(context, [x(30), 80, x(44), 84, x(58), 104, x(66), 132, x(63), 146, x(55), 148, x(44), 116], side < 0 ? '#3c3a4c' : '#16171f');
		polygon(context, [x(44), 84, x(58), 104, x(66), 132, x(63), 146, x(61), 130, x(54), 106], side < 0 ? '#7c707c' : '#24263a');
		for (const [part, y] of [[53, 110], [57, 124]]) {
			rect(context, x(part) - 3, y, 6, 8, side < 0 ? '#f4e4cc' : '#a8a4b4');
			rect(context, x(part) - 2, y + 1, 4, 6, side < 0 ? '#44587c' : '#283c5c');
			rect(context, x(part) - 2, y + 1, 2, 2, side < 0 ? '#f8dcb0' : '#6c88a8');
		}
	}

	//the tiles shine most in a streak down the left, where they turn to the sun, and darken in their joints
	for (let y = 22; y <= 156; y++) {
		const wide = half(y);
		for (let x = Math.ceil(-wide); x <= wide; x++) {
			const light = (x / wide + 1) * 2.1 + (y > 64 ? (y - 64) / 110 : (y - 30) / 50),
				shine = Math.max(0, 1 - Math.abs(x / wide + 0.66) / 0.12) * 4,
				row = Math.floor(y / 4),
				joint = y % 4 === 3 || (x + row % 2 * 3 + 600) % 6 === 0,
				index = Math.min(15, Math.max(0, Math.round(3 + light * 2.4 - shine) + (joint ? 2 : 0)));

			rect(context, middle + x, y, 1, 1, tiles[index]);
		}
	}

	//the sun on the left edge, and the white of the face and the belly, warm on the left and grey towards the right and the feet
	for (let y = 34; y < 150; y += 1) {
		if (y < 60 || y > 72) {
			rect(context, middle + Math.ceil(-half(y)), y, 1, 1, fade('#f8c890', 0.75));
			rect(context, middle + Math.ceil(-half(y)) + 1, y, 1, 1, fade('#f8c890', 0.3));
		}
	}
	for (let y = 36; y <= 156; y++) {
		const belly = round(y, 120, 34, 50);
		for (let x = -36; x <= 36; x++) {
			const face = Math.hypot((Math.abs(x) - 11) / 12, (y - 51) / 14) < 1;
			if (!face && Math.abs(x) > belly || Math.abs(x) >= half(y) - 2)
				continue;

			const dark = (x / 36 + 1) / 2 + Math.max(0, y - 132) / 70;
			rect(context, middle + x, y, 1, 1, white[Math.min(11, Math.round(dark * 11))]);
		}
	}

	//the frames of the eyes, lit at their upper left; the curtains are in paintEyes
	for (const x of eyes) {
		ellipse(context, x, 50, 8, 8, '#e8a828');
		ellipse(context, x, 50, 7, 7, '#80501c');
		rect(context, x - 7, 46, 1, 3, '#f8e0a0');
		rect(context, x - 6, 45, 1, 1, '#f8e0a0');
		rect(context, x - 5, 44, 2, 1, '#f8e0a0');
	}
}

//the beak as a porch with its lamp, the door under it with a porthole, the bell, the feet as steps and the doormat
function paintEntrance(context) {
	polygon(context, [156, 70, 190, 70, 186, 84, 174, 100, 166, 96], fade(shadow, 0.3));
	polygon(context, [151, 62, 170, 57, 189, 62, 184, 73, 170, 92, 156, 73], '#f0a020');
	polygon(context, [151, 62, 170, 57, 189, 62, 170, 70], '#f8c850');
	polygon(context, [170, 70, 189, 62, 184, 73, 170, 92], '#c06c18');
	track(context, [[152, 63], [170, 71], [188, 63]], '#a85c10', 1);
	track(context, [[151, 62], [169, 57]], '#fce8b0', 1);
	track(context, [[152, 64], [156, 73], [169, 91]], '#f8c050', 1);

	rect(context, 155, 110, 30, 46, '#d8ccc4');
	rect(context, 182, 110, 3, 46, '#9c9aac');
	rect(context, 156, 109, 28, 1, '#f8ecdc');
	rect(context, 155, 110, 1, 46, '#f8ecdc');
	blend(context, 158, 112, 24, 44, ['#3c4884', '#2c3464', '#20264c'], 10);
	rect(context, 158, 112, 24, 1, '#141830');
	rect(context, 158, 112, 1, 44, '#141830');
	rect(context, 160, 136, 20, 1, '#1c2248');
	rect(context, 161, 139, 18, 14, '#2c3666');
	rect(context, 161, 139, 18, 1, '#4c5890');
	ellipse(context, 170, 123, 7, 7, '#d8b050');
	ellipse(context, 170, 123, 5, 5, '#3c5878');
	polygon(context, [166, 124, 171, 118, 173, 119, 167, 126], '#b0d0e8');
	rect(context, 164, 119, 2, 2, '#f8e8b0');
	rect(context, 177, 133, 3, 2, '#f0d070');

	//the lamp under the beak, just come on, and its light on the top of the door
	rect(context, 170, 92, 1, 8, '#484038');
	polygon(context, [167, 100, 174, 100, 176, 104, 165, 104], '#384058');
	glow(context, 170.5, 108, 22, 14, '#f8e0a0', 0.7, 12);
	rect(context, 167, 104, 7, 2, '#fff4c0');
	rect(context, 167, 100, 2, 1, '#7c88a8');

	//the bell: a brass fish on a plate
	rect(context, 185, 122, 12, 12, '#8890a0');
	rect(context, 186, 123, 10, 10, '#e4dcd8');
	ellipse(context, 190, 128, 3, 2, '#d09828');
	polygon(context, [192, 128, 195, 125, 195, 131], '#d09828');
	rect(context, 188, 127, 1, 1, '#282018');
	rect(context, 190, 128, 2, 1, '#f8e098');

	for (const x of [143, 197]) {
		for (const [step, color] of [[0, '#c87414'], [1, '#f0a020']]) {
			const y = 159 - step * 4;
			polygon(context, [x - 10, y - 3, x + 10, y - 3, x + 15, y + 2, x + 13, y + 4, x + 6, y + 3, x + 3, y + 5,
				x - 3, y + 5, x - 6, y + 3, x - 13, y + 4, x - 15, y + 2], color);
		}
		rect(context, x - 6, 153, 12, 1, '#f8c850');
		rect(context, x - 10, 152, 8, 1, '#fce0a0');
		rect(context, x + 11, 157, 4, 2, fade(shadow, 0.3));
	}

	//the doormat is a runway too
	polygon(context, [158, 158, 182, 158, 186, 166, 154, 166], '#303438');
	rect(context, 158, 158, 24, 1, '#4c5058');
	rect(context, 169, 159, 2, 2, '#f0f0e8');
	rect(context, 169, 163, 2, 2, '#f0f0e8');
	for (const x of [159, 163, 176, 180])
		rect(context, x, 163, 2, 2, '#f0f0e8');
}

//a model on its pole, with a plate that says which one it is
function paintPlane(context, { x, y, paint }, number) {
	const foot = 154;
	rect(context, x, y + 2, 1, foot - y - 2, '#f4e8dc');
	rect(context, x + 1, y + 2, 1, foot - y - 2, '#5c5c6c');
	rect(context, x - 2, foot - 7, 7, 7, '#fcf0d4');
	rect(context, x + 4, foot - 7, 1, 7, '#c0b4a8');
	smallLettering(context, String(number), x - 1 + (number === 1 ? 1 : 0), foot - 6, '#283040');
	paint(context, x, y);
}

//yellow, with two wings and the struts between them
export function paintBiplane(context, x, y) {
	polygon(context, [x - 10, y - 3, x - 4, y - 4, x + 11, y - 1, x + 11, y + 1, x - 4, y + 3, x - 10, y + 2], '#e8b828');
	polygon(context, [x + 8, y - 1, x + 11, y - 6, x + 13, y - 6, x + 12, y + 1], '#c83828');
	rect(context, x - 8, y - 8, 12, 2, '#f8d860');
	rect(context, x - 7, y + 2, 12, 2, '#c89018');
	rect(context, x - 6, y - 6, 1, 8, '#503820');
	rect(context, x + 2, y - 6, 1, 8, '#503820');
	rect(context, x + 1, y - 4, 3, 1, '#503820');
	rect(context, x - 5, y + 4, 1, 2, '#503820');
	ellipse(context, x - 5, y + 6, 1, 1, '#202020');
}

//a grey jet fighter with a pointed nose and two tails
export function paintFighter(context, x, y) {
	polygon(context, [x - 17, y + 1, x - 8, y - 2, x + 10, y - 3, x + 13, y - 1, x + 12, y + 2, x - 8, y + 3], '#8c98a8');
	polygon(context, [x - 9, y - 2, x - 6, y - 5, x - 2, y - 5, x + 1, y - 2], '#78c0e8');
	polygon(context, [x + 5, y - 3, x + 10, y - 10, x + 14, y - 10, x + 12, y - 2], '#687484');
	polygon(context, [x - 3, y + 1, x + 8, y + 5, x + 12, y + 5, x + 8, y], '#586474');
	rect(context, x + 13, y - 1, 2, 2, '#e08838');
	rect(context, x - 1, y - 1, 3, 2, '#d04038');
}

//a white airliner with a row of windows
export function paintAirliner(context, x, y) {
	polygon(context, [x - 17, y, x - 14, y - 3, x + 12, y - 3, x + 17, y - 1, x + 12, y + 2, x - 14, y + 2], '#f4f4f4');
	rect(context, x - 14, y + 1, 26, 1, '#b4bcc4');
	polygon(context, [x + 10, y - 3, x + 15, y - 10, x + 18, y - 10, x + 16, y - 1], '#2858b0');
	polygon(context, [x - 4, y, x + 5, y + 6, x + 9, y + 6, x + 5, y], '#a0a8b4');
	rect(context, x - 3, y + 3, 5, 2, '#586474');
	rect(context, x - 15, y - 2, 2, 1, '#284058');
	for (let window = x - 10; window < x + 11; window += 2)
		rect(context, window, y - 1, 1, 1, '#284058');
}

//a Spitfire in its brown and green, with a roundel
export function paintSpitfire(context, x, y) {
	polygon(context, [x - 12, y - 1, x - 6, y - 3, x + 4, y - 3, x + 14, y - 1, x + 14, y + 1, x - 5, y + 3, x - 12, y + 1], '#58683c');
	polygon(context, [x - 6, y - 3, x - 1, y - 3, x - 5, y + 3, x - 9, y + 2], '#84603c');
	polygon(context, [x + 3, y - 3, x + 8, y - 2, x + 5, y + 1, x + 1, y + 2], '#84603c');
	polygon(context, [x - 2, y - 3, x, y - 6, x + 3, y - 6, x + 5, y - 3], '#a8d8f0');
	polygon(context, [x + 10, y - 1, x + 12, y - 6, x + 14, y - 6, x + 15, y], '#58683c');
	ellipse(context, x + 1, y + 2, 7, 1, '#3c4828');
	rect(context, x + 6, y - 1, 3, 3, '#2848a0');
	rect(context, x + 7, y, 1, 1, '#e04030');
}

//a little red trainer, the lowest of them all
function paintTrainer(context, x, y) {
	polygon(context, [x - 9, y - 2, x - 3, y - 3, x + 10, y - 1, x + 10, y + 1, x - 3, y + 3, x - 9, y + 2], '#d03c30');
	rect(context, x - 8, y, 17, 1, '#f4f0e8');
	polygon(context, [x - 3, y - 3, x - 1, y - 6, x + 3, y - 5, x + 5, y - 2], '#a8d8f0');
	polygon(context, [x + 7, y - 1, x + 9, y - 6, x + 11, y - 6, x + 11, y], '#a02820');
	rect(context, x - 5, y + 2, 11, 1, '#a02820');
}

//the metro sign, and the letterbox, a little hangar on a post
function paintStreetThings(context) {
	rect(context, 70, 116, 1, 42, '#d8d0c8');
	rect(context, 71, 116, 1, 42, '#74748a');
	rect(context, 64, 104, 14, 14, '#fcf4e4');
	rect(context, 65, 105, 12, 12, '#289048');
	polygon(context, [66, 106, 76, 106, 71, 116], '#fcf4e4');
	rect(context, 77, 104, 1, 14, '#a8a8b4');

	rect(context, 93, 145, 1, 13, '#8c6c48');
	rect(context, 94, 145, 1, 13, '#5c4434');
	ellipse(context, 94, 138, 8, 5, '#c8ccd4');
	rect(context, 86, 138, 16, 8, '#a8b0bc');
	rect(context, 86, 136, 6, 2, '#e8e0d8');
	for (let x = 88; x < 101; x += 3)
		rect(context, x, 136, 1, 10, '#808ca0');

	rect(context, 96, 136, 6, 10, fade(shadow, 0.3));
	rect(context, 89, 140, 10, 2, '#202830');
	rect(context, 102, 135, 1, 6, '#c83028');
	rect(context, 102, 135, 3, 2, '#c83028');
}

//what moves around the house: an airliner high above, the radar, the eyes, the propellers, the windsock, the lights and a cat
function paintLife(context, time) {
	const flight = time % 46000 / 30000;
	if (flight < 1) {
		const x = Math.round(340 - flight * 420),
			y = Math.round(12 + flight * 5);

		//behind the head of the penguin
		clipped(context, [[0, 0, 138, 60], [202, 0, 118, 60]], () => {
			for (let trail = 0; trail < 4; trail++)
				rect(context, x + 12 + trail * 15, y, 15, 1, fade('#f8f0e8', 0.6 - trail * 0.14));

			rect(context, x, y, 11, 2, '#f4f8fc');
			polygon(context, [x + 8, y, x + 10, y - 4, x + 12, y - 4, x + 11, y + 1], '#3c64b0');
			polygon(context, [x + 4, y + 1, x + 8, y + 4, x + 9, y + 4, x + 7, y + 1], '#98a4b4');
		});
	}

	paintRadar(context, time);
	paintEyes(context, time);
	for (const { x, y, prop } of planes) {
		if (!prop)
			continue;

		const reach = [5, 3, 1, 4][Math.floor((time + x * 7) / 45) % 4];
		rect(context, x + prop - 1, y - reach, 1, reach * 2 + 1, '#403830');
		rect(context, x + prop - 1, y - 5, 1, 11, '#40383040');
		rect(context, x + prop - 2, y - 1, 2, 2, '#f0e8d0');
	}

	//the windsock fills and sinks
	const gust = 0.6 + Math.sin(time / 1700) * 0.3 + Math.sin(time / 630) * 0.1;
	for (let ring = 0; ring < 5; ring++) {
		const x = 19 + ring * 4,
			y = 93 + ring * ring * (1 - gust) * 0.9 + Math.sin(time / 210 + ring) * ring * 0.25;

		rect(context, x, Math.round(y), 4, 6 - Math.ceil(ring / 2), ring % 2 ? '#f4f4f0' : '#e85c28');
	}

	const runs = Math.floor(time / 260) % 10;
	for (const [index, far] of runwayLights.entries()) {
		for (const across of [-1.08, 1.08]) {
			const [x, y] = runway(far * 0.9 + 0.1, across).map(Math.round);
			rect(context, x, y - 1, 1, 2, '#485040');
			rect(context, x, y - 2, 1, 1, runs === index ? '#ffffff' : '#e8c040');
			if (runs === index)
				rect(context, x - 1, y - 2, 3, 1, '#fff0a0');
		}
	}

	paintCat(context, time);
}

//the dish on top of the head turns round and round
function paintRadar(context, time) {
	const turn = Math.cos(time / 1100),
		wide = Math.round(Math.abs(turn) * 8);

	rect(context, middle - 3, 20, 7, 3, '#586070');
	rect(context, middle, 14, 1, 7, '#a0a8b4');
	ellipse(context, middle + turn * 2, 12, Math.max(1, wide), 4, turn > 0 ? '#e0e4e8' : '#98a0ac');
	if (wide > 2)
		ellipse(context, middle + turn * 2, 12, wide - 2, 2, turn > 0 ? '#b0b8c4' : '#848c98');

	if (time % 1800 < 300)
		rect(context, middle, 6, 1, 2, '#f04030');
}

//round windows whose curtains fall and rise again, so that the house blinks; now and then it only winks
function paintEyes(context, time) {
	const part = time % 6700,
		winks = Math.floor(time / 6700) % 4 === 3,
		closed = Math.min(1, Math.max(0, part / 130), Math.max(0, (520 - part) / 130));

	for (const [index, x] of eyes.entries()) {
		const lid = Math.round(-3 + (winks && index ? 0 : closed) * 9);
		for (let y = -6; y <= 6; y++) {
			const wide = Math.round(Math.sqrt(40 - y * y));
			rect(context, x - wide, 50 + y, wide * 2 + 1, 1, y < lid ? (y === lid - 1 ? '#984030' : '#c86048') : y < 2 ? '#385c84' : '#2c4868');
			if (y < lid) {
				for (let fold = -wide + 1; fold <= wide; fold += 3)
					rect(context, x + fold, 50 + y, 1, 1, '#a84c38');
			}
		}
		if (lid < 3) {
			rect(context, x + 1, 49, 4, 4, '#14202c');
			rect(context, x - 3, 48, 2, 3, '#b8dcf4');
		}
	}
}

//The neighbour's cat creeps up on the lowest plane, wiggles, jumps, misses, and washes as if nothing had happened.
function paintCat(context, time) {
	const round = time % 24000,
		creeps = round < 9000,
		wiggles = round < 11000,
		jumps = round < 11900,
		washes = round < 17000,
		leaves = round < 22000;

	if (!leaves)
		return;

	const fur = '#d88838',
		dark = '#a85c20',
		jump = (round - 11000) / 900,
		x = Math.round(creeps ? 326 - round / 9000 * 26 : wiggles ? 300 : jumps ? 300 - jump * 14 : washes ? 286 : 286 + (round - 17000) / 5000 * 44),
		y = Math.round(jumps && !wiggles ? 157 - Math.sin(jump * Math.PI) * 12 : 157),
		dir = washes ? -1 : 1,
		part = partPainter(context, x, y, dir),
		step = Math.floor(time / (creeps ? 260 : 150)) % 2;

	if (washes && !jumps) {
		//sitting, with a paw at its face
		part(-4, 6, 6, 6, fur);
		part(-1, 9, 4, 5, fur);
		part(-1, 11, 4, 4, fur);
		part(-1, 12, 1, 1, dark);
		part(2, 12, 1, 1, dark);
		part(-7, 1, 4, 1, dark);
		part(3, step ? 9 : 7, 1, 3, '#f4ecd8');
		return;
	}

	const low = wiggles ? 0 : jumps ? 1 : 2,
		sways = !creeps && wiggles ? step : 0;

	part(-6, 4 + low, 11, 3, fur);
	part(-3, 4 + low, 1, 3, dark);
	part(0, 4 + low, 1, 3, dark);
	part(-6 + sways, 5 + low, 4, 3, fur);
	part(4, 6 + low, 4, 4, fur);
	part(4, 7 + low, 1, 1, dark);
	part(7, 7 + low, 1, 1, dark);
	part(6, 5 + low, 1, 1, '#203020');
	part(-9, 5 + low + step, 3, 1, dark);
	for (const leg of [-5 + step, -2 - step, 2 + step, 4 - step])
		part(leg, 1 + low, 1, 1 + low, fur);
}
