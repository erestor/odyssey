import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, speckle, track } from '../../engine/paint.js';
import { sideExit, streetFloor } from '../brno.js';
import { paintPerson } from '../people.js';
import { area, camera, leaning, paintBox, paintDuskCloud, paintOn, paintShadows, shadeOn } from '../view.js';

//after six Olda's office door stands ajar; waiting on the bench brings the evening of that day only
//The forecourt is seen by a camera that stands in front of the door and looks up the high-rise: what runs away from it, the paving and
//the fronts of the blocks at both sides, runs to one point behind the door, and what stands upright, the high-rise, the blocks, the
//lamp and the flagpoles alike, leans towards one point high above the screen.
const view = camera([160, 114], 56, 300),
	rise = 500,
	tower = leaning(50, 270, streetFloor, -30, rise),
	lean = ([x, y]) => [160 + (x - 160) * (y + rise) / (streetFloor + rise), y],
	//the front of a block along a side of the forecourt, so far to the right of the camera and so high, from its near end to its far one
	front = (right, high) => (along, up = 0) => lean(view.spot(right, up * high, 200 + 172 * along)),
	blocks = [{ high: 150, surface: front(-150, 150) }, { high: 126, surface: front(150, 126) }],
	//a far house in the haze between two x, from the y of its foot up to that of its top
	far = (left, right, foot, top) => (along, up = 0) => lean([left + (right - left) * along, foot - up * (foot - top)]),
	post = (right, away, high) => [view.spot(right, 0, away), lean(view.spot(right, high, away))].map(spot => spot.map(Math.round)),
	lamp = post(140, 320, 105),
	poles = [-139, -127].map(right => post(right, 392, 84)),
	tubs = [{ left: -121, right: -93, high: 13, far: 392, near: 378 }, { left: 45, right: 73, high: 13, far: 392, near: 378 }],
	bench = { left: 93, right: 147, low: 12, high: 17.5, far: 379, near: 365 };

export const evening = g => g.flag('eveningDay') === (g.flag('days') || 0);

//how long dusk takes to fall while Marinel waits, and from when to when the lit windows go out
const duskTime = 2200,
	outFrom = 2000,
	outTo = 6600,
	emptyAt = 7400,
	//the windows of the tower by their row and column, in the order they go dark; Olda's stays lit
	leaving = Array.from({ length: 60 }, (_, spot) => spot * 23 % 60)
		.map(spot => [Math.floor(spot / 10), spot % 10])
		.filter(([row, column]) => row !== 4 || column !== 8),
	//who goes home: when, which way, and in what
	workers = [
		[1700, -1, { shirt: '#3a4a6a', shirtShade: '#2a3650', pants: '#2a2a3a', shoes: '#1a1a1a', hair: '#3a2a1a' }],
		[2500, 1, { shirt: '#7a4a4a', shirtShade: '#5c3636', pants: '#3a3a44', shoes: '#1a1a1a', hair: '#8a6a3a' }],
		[3300, -1, { shirt: '#5a6a4a', shirtShade: '#445238', pants: '#4a4038', shoes: '#1a1a1a', hair: '#1a1a1a' }],
		[4000, 1, { shirt: '#8a8a92', shirtShade: '#6a6a74', pants: '#2a2a3a', shoes: '#1a1a1a', hair: '#a0a0a0' }]
	].map(([at, way, colors]) => ({ at, way, look: { colors, style: { top: 'jacket' } } }));

//when dusk began to fall; only the picture depends on it, the evening itself is in the flag
let duskAt = -Infinity;

const falling = g => !evening(g) && g.time >= duskAt && g.time < duskAt + 2 * emptyAt;

//Mr. Olda's office building in Dejvice: a very computerised high-rise, with a bench to wait for six o'clock
export default {
	name: 'rooms.oldaBuilding',
	music: 'prague',
	walkArea: [50, streetFloor, 270, streetFloor, 281, 159, 320, 174, 320, 199, 0, 199, 0, 174, 39, 159],
	scaling: view.scaling(streetFloor, 199),
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 160, dir: 'S', sound: 'lift' }
	},
	objects: [
		sideExit('map', 'oldaBuilding.prague', 'left', 'pragueMap'),
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'oldaBuilding.door',
			...area(tower, 0.436, 0.564, 0, 0.26),
			walkTo: { x: 160, y: 158, dir: 'N' },
			look: g => g.say('oldaBuilding.glassDoorThatOpens'), //A glass door that opens by itself. Very computerised. Mr. Olda's office is upstairs, says the board.
			exit: { room: 'oldaDoor', sound: 'lift' }
		},
		{
			id: 'windows',
			name: 'oldaBuilding.windows',
			x: 70,
			y: 0,
			width: 180,
			height: 100,
			//over the bench and the life of the street, so that dusk falls on them too
			baseline: 3,
			draw: (context, time, g) => {
				if (evening(g))
					paintEvening(context, time);
				else if (falling(g))
					paintDusk(context, time);
			},
			look: g => g.say(evening(g) ?
				'oldaBuilding.windowsHaveGoneDarkOne' : //The windows have gone dark, one by one. All but one, on the top floor, flickering.
				'oldaBuilding.rowsOfWindowsRows') //Rows of windows, rows of computers, rows of people in meetings.
		},
		{
			id: 'bench',
			name: 'oldaBuilding.bench',
			x: 236,
			y: 144,
			width: 46,
			height: 16,
			draw: paintBench,
			walkTo: { x: 258, y: 168, dir: 'N' },
			look: g => g.say('oldaBuilding.benchByEntranceForWaiting'), //A bench by the entrance, for waiting. Concrete, so nobody waits too long.
			interact: waitOnBench
		}
	]
};

//the radio said six: Olda sits in meetings until six, and only then gets to do any real work
async function waitOnBench(g) {
	if (evening(g)) {
		await g.say('oldaBuilding.itsPastSixAlreadyNo'); //It's past six already. No time to sit around.
		return;
	}

	await g.cutscene(async () => {
		g.face('S');
		Object.assign(g.player, { y: 162, sitting: true });
		await g.narrate('oldaBuilding.marinelSitsOnBench'); //Marinel sits on the bench and waits until six o'clock.
		duskAt = g.time;
		const caption = g.narrate('oldaBuilding.buildingEmptiesWindowsGoDark'); //The building empties. The windows go dark, one by one. All but one.
		await g.wait(emptyAt);
		g.setFlag('eveningDay', g.flag('days') || 0);
		await caption;
		Object.assign(g.player, { y: 168, sitting: false });
	});
}

//the bench in the low sun: a slab on two feet, its top and left end lit, its front in shade, and its shadow thrown to the right
function paintBench(context) {
	const { left, right, low, high, far, near } = bench,
		[paperX, paperY] = view.spot(128, high, 372).map(Math.round);

	polygon(context, view.flat(left + 6, right + 14, 0, far, near - 2), fade('#2a2440', 0.35));
	for (const foot of [left + 5, right - 13])
		paintBox(context, view, { left: foot, right: foot + 8, high: low, far: far - 2, near: near + 2 }, { side: '#a89c9c', front: '#6a6474' });

	paintBox(context, view, bench, { top: '#e8d8c0', side: '#d0c0b0', front: '#a29c9c' });
	polygon(context, view.facing(left, right, low, low + 1.2, near), '#6a6474');
	rect(context, paperX, paperY - 2, 10, 2, '#f0e0c8');
	rect(context, paperX + 1, paperY - 2, 8, 1, '#9a8c88');
	rect(context, paperX + 10, paperY - 1, 3, 1, fade('#2a2440', 0.35));
}

//The light: a clear autumn afternoon going to evening, as on the other streets of Prague, with the sun low on the left behind the
//camera. It lights the front of the tower and of the block on the right warmly and the top of the tower most, glares in its left
//windows, and leaves the block on the left, which faces away from it, in cool shade; the things on the forecourt throw their shadows
//to the right. The near pavement lies in the shadow of the houses behind the camera.
function paintBackground(context, width, height) {
	rect(context, 0, 90, width, height - 90, '#f0d0a8');
	blend(context, 0, 0, width, 92, ['#4a5c8c', '#6c80b0', '#a4a8c0', '#dcc0a8', '#f0d0a8'], 36);
	glow(context, 0, 70, 130, 60, '#f8e0b8', 0.5, 14);
	for (const [x, y, wide] of [[28, 22, 26], [296, 30, 30], [20, 52, 16]])
		paintDuskCloud(context, x - wide, y, wide * 2, -60);

	paintFar(context);
	paintPaving(context, width, height);
	paintOldBlock(context);
	paintNewBlock(context);
	paintTower(context);
	paintEntrance(context);
	paintForecourt(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.36, colors: 192 });
}

//far houses of Dejvice in the haze, seen through the gaps between the high-rise and the blocks beside it
function paintFar(context) {
	for (const [left, top, lit] of [[14, 92, '#d0b4a8'], [246, 100, '#e0c4ac']]) {
		const house = far(left, left + 60, 142, top);
		shadeOn(context, house, 0, 1, 0, 1, [lit, '#c0a8a8', '#b09ca4'], 8);
		paintOn(context, house, 0, 1, 0.95, 1, '#b08880');
		paintOn(context, house, 0, 1, 0.985, 1, '#f0cca8');
		for (let row = 0.12; row < 0.9; row += 0.2) {
			for (let along = 0.06; along < 0.95; along += 0.13)
				paintOn(context, house, along, along + 0.07, row, row + 0.11, fade('#5a6488', 0.45));
		}
	}
}

//the forecourt's paving runs away to the door: lit by the low sun at the back, darker towards the camera, its joints closing up
function paintPaving(context, width, height) {
	blend(context, 0, 140, width, height - 140, ['#c8b4a4', '#b8a69c', '#a4969a', '#847c8a', '#6c6878'], 16);
	glow(context, 0, 164, 150, 24, '#f8d8a8', 0.2, 12);
	for (let right = -720; right <= 720; right += 30)
		track(context, [view.spot(right, 0, 560), view.spot(right, 0, 180)], fade('#2a2440', 0.16), 1);

	for (let away = 560; away > 185; away -= 30)
		rect(context, 0, Math.round(view.spot(0, 0, away)[1]), width, 1, fade('#2a2440', 0.16));

	speckle(context, 0, streetFloor, width, 44, '#5a5464', 120, 171);
}

//a window of the blocks: a frame, glass that mirrors the sky above and is shaded at its top by the reveal, and the shadow of its sill
function paintBlockWindow(context, surface, from, to, low, high, frame) {
	const middle = (from + to) / 2,
		half = (low + high) / 2,
		edge = (high - low) / 9;

	paintOn(context, surface, from - 0.006, to + 0.006, low - edge, high + edge, frame);
	paintOn(context, surface, from, to, half, high, '#5a6488');
	paintOn(context, surface, from, to, low, half, '#7a7c98');
	paintOn(context, surface, from, to, high - edge * 1.5, high, fade('#1a1830', 0.5));
	paintOn(context, surface, middle - 0.004, middle + 0.004, low, high, frame);
	paintOn(context, surface, from + 0.01, from + 0.03, low + edge, half, fade('#f8e0c0', 0.4));
	paintOn(context, surface, from - 0.006, to + 0.006, low - edge * 2.2, low - edge, fade('#3a2440', 0.3));
}

//A block at a side of the forecourt, its front running away to the door: plaster with joints on the ground floor, a course over it,
//rows of windows, and a cornice with its shadow. The walls are shaded from the screen's left to its right; the ground floor is left
//to the caller.
function paintBlock(context, { surface, high }, { wall, base, trim, edge, frame }) {
	const up = units => units / high;
	shadeOn(context, surface, 0, 1, 0, 1, wall, 12, true);
	shadeOn(context, surface, 0, 1, 0, up(63), base, 12, true);
	for (let joint = 9; joint < 60; joint += 9)
		paintOn(context, surface, 0, 1, up(joint), up(joint + 0.8), fade('#2a2440', 0.18));

	paintOn(context, surface, 0, 1, up(58), up(63), fade('#3a2440', 0.25));
	paintOn(context, surface, 0, 1, up(63), up(67), trim);
	paintOn(context, surface, 0, 1, up(66), up(67), edge);
	for (let column = 0; column < 7; column++) {
		const along = 0.03 + column * 0.14;
		for (let low = 74; low + 16 < high - 8; low += 24)
			paintBlockWindow(context, surface, along, along + 0.085, up(low), up(low + 17), frame);
	}

	paintOn(context, surface, 0, 1, up(high - 12), up(high - 7), fade('#3a2440', 0.35));
	paintOn(context, surface, 0, 1, up(high - 7), 1, trim);
	paintOn(context, surface, 0, 1, up(high - 1.4), 1, edge);
}

//the old block on the left faces away from the sun: plaster in cool shade, a shop and a house door on the ground floor, tiles and
//chimneys over the cornice, and only its far edge and its cornice catch the light
function paintOldBlock(context) {
	const [{ surface, high }] = blocks,
		up = units => units / high,
		ridge = front(-176, high);

	polygon(context, [...surface(0, 1), ...surface(1, 1), ...ridge(1, 1.16), ...ridge(0, 1.16)], '#7a4038');
	polygon(context, [...ridge(0, 1.16), ...ridge(1, 1.16), ...ridge(1, 1.15), ...ridge(0, 1.15)], '#e8946a');
	for (const along of [0.62, 0.88]) {
		paintOn(context, ridge, along, along + 0.06, 1.1, 1.28, '#6a4a48');
		paintOn(context, ridge, along + 0.045, along + 0.06, 1.1, 1.28, '#d08a64');
		paintOn(context, ridge, along - 0.008, along + 0.068, 1.27, 1.3, '#4a3438');
	}

	paintBlock(context, blocks[0], { wall: ['#5c4e66', '#72607a', '#8a7488', '#a08898'], base: ['#4c4258', '#62546c', '#7a687c', '#8c7888'],
		trim: '#74647c', edge: '#e0b498', frame: '#a898a4' });

	for (const [along, wide, low, top] of [[0.33, 0.2, 14, 50], [0.75, 0.085, 0, 54], [0.87, 0.1, 14, 50]]) {
		paintOn(context, surface, along - 0.008, along + wide + 0.008, up(low), up(top + 2), '#3a3040');
		paintOn(context, surface, along, along + wide, up(low + 2), up(top), low ? '#59627c' : '#4a3430');
		paintOn(context, surface, along, along + wide, up(top - 9), up(top), low ? '#7a7c98' : '#59627c');
		paintOn(context, surface, along, along + wide, up(top - 10), up(top - 9), '#3a3040');
		if (low)
			paintOn(context, surface, along + 0.01, along + wide - 0.01, up(low + 4), up(low + 16), fade('#e8c080', 0.35));
	}

	paintOn(context, surface, 0.31, 0.55, up(52), up(58), '#8a3a30');
	paintOn(context, surface, 0.31, 0.55, up(57), up(58), '#c0685a');
	paintOn(context, surface, 0.992, 1, 0, 1, '#d8b4a0');
}

//the newer block on the right stands in the sun: warm plaster, a row of garage doors on the ground floor and an aerial on its flat roof
function paintNewBlock(context) {
	const [, { surface, high }] = blocks,
		up = units => units / high,
		[aerialX, aerialY] = surface(0.8, 1).map(Math.round);

	rect(context, aerialX, aerialY - 14, 1, 14, '#3a3a3a');
	rect(context, aerialX - 4, aerialY - 12, 9, 1, '#3a3a3a');
	rect(context, aerialX - 2, aerialY - 9, 5, 1, '#3a3a3a');
	paintBlock(context, blocks[1], { wall: ['#e4c8a8', '#ecc8a0', '#e0b48c', '#cc9c78'], base: ['#ccb098', '#c8a888', '#b89474', '#a48468'],
		trim: '#a89088', edge: '#f8e4c8', frame: '#f8e4c4' });

	for (const along of [0.3, 0.52, 0.74]) {
		paintOn(context, surface, along - 0.008, along + 0.158, 0, up(46), '#6a5c5c');
		paintOn(context, surface, along, along + 0.15, 0, up(44), '#8a9486');
		for (let slat = 6; slat < 44; slat += 7)
			paintOn(context, surface, along, along + 0.15, up(slat), up(slat + 1), '#5c6a64');

		paintOn(context, surface, along, along + 0.15, up(40), up(44), fade('#2a2440', 0.3));
	}

	paintOn(context, surface, 0.99, 1, 0, 1, fade('#3a2440', 0.3));
}

//the high-rise: glass in steel, lit warmest at the top and cooler towards the foot, a band of cladding at each floor with a lit edge,
//the sky in its windows, deeper blue the higher they are, and blinds or a screen behind most of them
function paintTower(context) {
	const glass = ramp(['#8c94b8', '#5c70a4', '#3a4a80'], 6),
		upper = ramp(['#6a78a4', '#4a5a90', '#2e3a6c'], 6);

	shadeOn(context, tower, 0, 1, 0, 1, ['#d0ac90', '#a89ca0', '#848498', '#646a80'], 16);
	paintOn(context, tower, 0, 0.012, 0, 1, '#f0d4b0');
	shadeOn(context, tower, 0.97, 1, 0, 1, ['#6a6880', '#4c5066', '#3c4256'], 8);
	for (let row = 0; row < 6; row++) {
		const low = 0.36 + row * 0.105;
		paintOn(context, tower, 0, 1, low - 0.03, low - 0.022, fade('#2a2440', 0.25));
		paintOn(context, tower, 0, 0.97, low - 0.022, low - 0.012, '#5c6274');
		paintOn(context, tower, 0, 0.97, low - 0.018, low - 0.012, '#d8c4b0');
		for (let column = 0; column < 10; column++) {
			const along = 0.05 + column * 0.094;
			paintOn(context, tower, along, along + 0.07, low, low + 0.07, glass[row]);
			paintOn(context, tower, along, along + 0.07, low + 0.04, low + 0.07, upper[row]);
			paintOn(context, tower, along + 0.034, along + 0.038, low, low + 0.07, '#8a8c9c');
			if ((row * 3 + column) % 4 === 1)
				paintOn(context, tower, along + 0.008, along + 0.028, low + 0.008, low + 0.03, '#2a3248');
			else if ((row + column * 2) % 5 === 0) {
				paintOn(context, tower, along, along + 0.07, low + 0.035, low + 0.07, '#e0d4c4');
				paintOn(context, tower, along, along + 0.07, low + 0.035, low + 0.041, '#a49ca8');
			}
		}
	}

	for (const [along, up, wide] of [[0.1, 0.5, 0.3], [0.5, 0.72, 0.36], [0.2, 0.9, 0.2]])
		paintOn(context, tower, along, along + wide, up, up + 0.012, fade('#ffffff', 0.2));

	glow(context, 92, 40, 70, 64, '#fff0d8', 0.22, 14);
}

//the ground floor: polished stone, a steel canopy over the glass doors that open by themselves, the lobby lit behind them,
//the board of firms and the sign
function paintEntrance(context) {
	shadeOn(context, tower, 0, 0.97, 0, 0.29, ['#a8a0a4', '#8a8a96', '#6c7084'], 10);
	shadeOn(context, tower, 0.97, 1, 0, 0.29, ['#5a5a70', '#44485c'], 6);
	paintOn(context, tower, 0, 1, 0.27, 0.29, '#4c5464');
	paintOn(context, tower, 0, 0.97, 0.284, 0.29, '#d0bcac');
	for (let along = 0.05; along < 1; along += 0.1)
		paintOn(context, tower, along, along + 0.004, 0, 0.27, fade('#3a3e50', 0.4));

	for (const along of [0.08, 0.2, 0.68, 0.82]) {
		paintOn(context, tower, along, along + 0.09, 0.05, 0.2, '#2e3646');
		paintOn(context, tower, along, along + 0.09, 0.14, 0.2, '#7c90b0');
		paintOn(context, tower, along, along + 0.09, 0.05, 0.09, '#4a4c58');
		paintOn(context, tower, along + 0.043, along + 0.047, 0.05, 0.2, '#6c7080');
		paintOn(context, tower, along, along + 0.004, 0.05, 0.2, '#e8d0b4');
	}

	paintOn(context, tower, 0.426, 0.574, 0, 0.27, '#3c4454');
	paintOn(context, tower, 0.426, 0.43, 0, 0.27, '#d8c4b0');
	paintOn(context, tower, 0.436, 0.564, 0, 0.26, '#c8b498');
	paintOn(context, tower, 0.436, 0.564, 0.13, 0.26, '#a8b8cc');
	paintOn(context, tower, 0.436, 0.564, 0.195, 0.26, '#c4d0e0');
	paintOn(context, tower, 0.436, 0.564, 0, 0.03, '#9a8c80');
	paintOn(context, tower, 0.495, 0.505, 0, 0.26, '#5a6070');
	paintOn(context, tower, 0.482, 0.49, 0.09, 0.13, '#e8e0d8');
	paintOn(context, tower, 0.51, 0.518, 0.09, 0.13, '#e8e0d8');
	paintOn(context, tower, 0.445, 0.47, 0.02, 0.22, fade('#ffffff', 0.2));
	paintOn(context, tower, 0.405, 0.62, 0.22, 0.28, fade('#1e1c34', 0.3));
	paintOn(context, tower, 0.4, 0.6, 0.28, 0.305, '#3a4252');
	paintOn(context, tower, 0.39, 0.61, 0.305, 0.315, '#e0d0c0');
	paintOn(context, tower, 0.49, 0.51, 0.265, 0.28, '#1a1a1a');
	paintOn(context, tower, 0.32, 0.41, 0.18, 0.225, '#2a3442');
	paintOn(context, tower, 0.33, 0.4, 0.19, 0.215, '#40e060');
	glow(context, ...tower(0.365, 0.2), 14, 6, '#60f080', 0.25, 10);
	paintOn(context, tower, 0.585, 0.635, 0.06, 0.2, '#2a2a30');
	paintOn(context, tower, 0.585, 0.589, 0.06, 0.2, '#b0a8a4');
	for (let up = 0.075; up < 0.19; up += 0.022)
		paintOn(context, tower, 0.592, 0.628, up, up + 0.012, up > 0.16 ? '#d8b048' : '#e0dcd0');

	paintOn(context, tower, 0.4, 0.6, 0, 0.012, '#a8a098');
}

//the forecourt: shrubs in concrete tubs, a rack with a bicycle, a street lamp and the firm's flagpoles, all throwing their shadows
//to the right, the shadow of the old block along its foot and that of the houses behind the camera over the near pavement
function paintForecourt(context) {
	const [[footX, footY], [headX, headY]] = lamp;
	paintShadows(context, 320, 200, [
		...tubs.map(({ left, right, far, near }) => view.flat(left + 8, right + 20, 0, far, near - 3)),
		...tubs.map(({ right }) => view.facing(right - 6, right + 12, 0, 20, 402)),
		[106, 158, 130, 158, 130, 146, 124, 141, 112, 141, 106, 146],
		[footX, footY - 1, footX + 22, footY + 2, footX + 22, footY + 4, footX, footY + 1],
		[39, 159, 62, 158, 34, 178, 0, 184, 0, 174],
		[0, 186, 60, 190, 120, 200, 0, 200],
		[214, 200, 320, 186, 320, 200]
	], '#2a2440', 0.4);

	for (const tub of tubs) {
		const [x, y] = view.spot((tub.left + tub.right) / 2, tub.high, 385).map(Math.round);
		paintBox(context, view, tub, { top: '#e0d4c4', side: '#c4b8ac', front: '#a49c98' });
		polygon(context, view.facing(tub.left, tub.right, tub.high - 2.4, tub.high, tub.near), '#e0d4c4');
		polygon(context, view.facing(tub.right - 8, tub.right, 0, tub.high - 2.4, tub.near), fade('#2a2440', 0.3));
		ellipse(context, x, y - 3, 11, 6, '#2a5a3a');
		ellipse(context, x - 2, y - 4, 8, 4, '#3a7a40');
		ellipse(context, x - 4, y - 5, 5, 3, '#7aa04a');
		rect(context, x - 7, y - 7, 3, 1, '#c8c060');
		rect(context, x + 3, y - 6, 2, 2, '#e04060');
	}

	for (let x = 96; x < 122; x += 8)
		track(context, [[x, 158], [x, 150], [x + 4, 150], [x + 4, 158]], '#9a98a0', 1);

	ellipse(context, 100, 152, 6, 6, '#2a2a2a');
	ellipse(context, 100, 152, 4, 4, '#9aa0b0');
	ellipse(context, 118, 152, 6, 6, '#2a2a2a');
	ellipse(context, 118, 152, 4, 4, '#9aa0b0');
	track(context, [[100, 152], [106, 142], [116, 142], [118, 152]], '#d03a24', 1);
	track(context, [[106, 142], [110, 152], [100, 152]], '#d03a24', 1);
	rect(context, 106, 142, 6, 1, '#f08a60');
	rect(context, 104, 140, 5, 1, '#1a1a1a');
	track(context, [[footX + 1, footY], [headX + 1, headY]], '#4a4a54', 1);
	track(context, [[footX, footY], [headX, headY]], '#c8b8a8', 1);
	rect(context, headX - 11, headY, 13, 2, '#4a4a54');
	rect(context, headX - 11, headY, 13, 1, '#c8b8a8');
	rect(context, headX - 13, headY + 2, 8, 3, '#d8d8c8');
	rect(context, footX - 4, footY - 2, 10, 3, '#3a3a44');
	rect(context, footX - 4, footY - 2, 10, 1, '#a89890');
	for (const [foot, top] of poles)
		track(context, [foot, top], '#e8e0d8', 1);

	rect(context, 150, 170, 20, 1, '#9a9090');
	ellipse(context, 60, 190, 14, 2, fade('#a8b4d0', 0.35));
}

//after six the sun is down: dusk over the street, the offices dark but for one on the top floor, the lobby, the sign and the lamp lit
function paintEvening(context, time, part = 1) {
	const flicker = (time / 200 | 0) % 3 ? '#80b0e0' : '#e08080',
		[[footX, footY], [headX, headY]] = lamp;

	rect(context, 0, 0, 320, 200, fade('#1a1840', 0.5 * part));
	paintOn(context, tower, 0, 1, 0.32, 1, fade('#080c20', 0.5 * part));
	if (part < 1)
		return;

	glow(context, ...tower(0.837, 0.815), 16, 10, flicker, 0.4, 10);
	paintOn(context, tower, 0.802, 0.872, 0.78, 0.85, flicker);
	paintOn(context, tower, 0.436, 0.564, 0, 0.26, fade('#f0d8a0', 0.45));
	glow(context, 160, 160, 36, 10, '#f0d8a0', 0.3, 10);
	paintOn(context, tower, 0.33, 0.4, 0.19, 0.215, '#40e060');
	glow(context, headX - 9, headY + 8, 16, 14, '#f8e8b0', 0.5, 10);
	glow(context, footX - 6, footY + 2, 36, 8, '#f8e8b0', 0.25, 10);
	rect(context, headX - 13, headY + 2, 8, 3, '#f8f0d0');
}

//dusk falls, the offices light up, and then one window after another goes dark while people hurry out of the door
function paintDusk(context, time) {
	const since = time - duskAt,
		part = Math.min(1, since / duskTime);

	paintEvening(context, time, part);
	for (const [index, [row, column]] of leaving.entries()) {
		const out = outFrom + (outTo - outFrom) * index / leaving.length,
			lit = Math.min(1, Math.max(0, since - 500 - index * 13) / 300),
			along = 0.05 + column * 0.094,
			low = 0.36 + row * 0.105;

		if (since < out && lit)
			paintOn(context, tower, along, along + 0.07, low, low + 0.07, fade(index % 3 ? '#f8dc90' : '#e8ecc8', 0.85 * lit));
	}

	for (const { at, way, look } of workers) {
		const walked = (since - at) / 3400;
		if (walked > 0 && walked < 1) {
			paintPerson(context, 160 + way * walked * 176, streetFloor + 4 + walked * 14, 40 + walked * 8, look,
				{ dir: way > 0 ? 'E' : 'W', walk: walked * 14 % 1, tint: null });
		}
	}
}

//by day screens flicker behind the glass, a cloud crosses it and the doors' sensor blinks; the sign types, flags fly, a pigeon walks
//the bench
function paintLife(context, time, g) {
	const wave = Math.floor(time / 320) % 2,
		drift = time / 12000 % 1,
		step = Math.floor(time / 1700) % 4;

	poles.forEach(([, [x, y]], pole) => {
		rect(context, x + 1, y + 1 + wave, 9, 6, pole ? '#c02020' : '#2a4a9a');
		rect(context, x + 7, y + 2 - wave, 3, 6, pole ? '#c02020' : '#2a4a9a');
	});
	if (Math.floor(time / 500) % 2)
		paintOn(context, tower, 0.392, 0.398, 0.193, 0.212, '#c0ffd0');

	paintOn(context, tower, 0.497, 0.503, 0.268, 0.277, Math.floor(time / 900) % 2 ? '#f03030' : '#601010');
	rect(context, 240 + step * 2, 142 - (step === 2 ? 1 : 0), 5, 3, '#6a6a78');
	rect(context, 244 + step * 2, 140, 2, 2, '#5a5a68');
	if (evening(g) || falling(g))
		return;

	paintOn(context, tower, drift * 0.8, drift * 0.8 + 0.2, 0.6, 0.63, fade('#ffffff', 0.3));
	for (let screen = 0; screen < 7; screen++) {
		const row = screen * 5 % 6,
			column = screen * 7 % 10,
			along = 0.058 + column * 0.094,
			low = 0.368 + row * 0.105;

		if (Math.floor(time / (300 + screen * 70)) % 3)
			paintOn(context, tower, along, along + 0.02, low, low + 0.022, ['#40e060', '#80b0e0', '#f0e080'][screen % 3]);
	}
}
