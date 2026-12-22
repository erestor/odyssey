import { blend, ellipse, fade, finish, glow, ramp, rect, speckle, track } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, leaning, paintDuskCloud, paintOn, paintShadows, shadeOn } from '../view.js';

//after six Olda's office door stands ajar; waiting on the bench brings the evening of that day only
//the high-rise is seen from the bench at its foot, so it narrows towards the sky
const tower = leaning(50, 270, streetFloor, -30, 500);

export const evening = g => g.flag('eveningDay') === (g.flag('days') || 0);

//Mr. Olda's office building in Dejvice: a very computerised high-rise, with a bench to wait for six o'clock
export default {
	name: 'Office building in Dejvice',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S', sound: 'lift' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'Glass door',
			...area(tower, 0.436, 0.564, 0, 0.24),
			walkTo: { x: 160, y: 164, dir: 'N' },
			look: g => g.say('A glass door that opens by itself. Very computerised. Mr. Olda\'s office is upstairs, says the board.'),
			exit: { room: 'oldaDoor', sound: 'lift' }
		},
		{
			id: 'windows',
			name: 'Windows',
			x: 70,
			y: 0,
			width: 180,
			height: 100,
			//over the bench and the life of the street, so that dusk falls on them too
			baseline: 3,
			draw: (context, time, g) => {
				if (evening(g))
					paintEvening(context, time);
			},
			look: g => g.say(evening(g) ?
				'The windows have gone dark, one by one. All but one, on the top floor, flickering.' :
				'Rows of windows, rows of computers, rows of people in meetings.')
		},
		{
			id: 'bench',
			name: 'Bench',
			x: 236,
			y: 146,
			width: 44,
			height: 14,
			draw: paintBench,
			walkTo: { x: 258, y: 168, dir: 'N' },
			look: g => g.say('A bench by the entrance, for waiting. Concrete, so nobody waits too long.'),
			interact: waitOnBench
		}
	]
};

//the radio said six: Olda sits in meetings until six, and only then gets to do any real work
async function waitOnBench(g) {
	if (evening(g)) {
		await g.say('It\'s past six already. No time to sit around.');
		return;
	}

	await g.cutscene(async () => {
		await g.narrate('Marinel sits on the bench and waits until six o\'clock.');
		await g.narrate('The building empties. The windows go dark, one by one. All but one.');
	});
	g.setFlag('eveningDay', g.flag('days') || 0);
}

//the bench in the low sun: the seat lit from the left, its legs and right ends in shade, and its shadow thrown to the right
function paintBench(context) {
	ellipse(context, 264, 160, 24, 2, fade('#2a2440', 0.35));
	rect(context, 280, 148, 6, 11, fade('#2a2440', 0.3));
	rect(context, 236, 146, 44, 5, '#a29c9c');
	rect(context, 236, 146, 44, 1, '#e8d8c0');
	rect(context, 236, 150, 44, 1, '#6a6474');
	rect(context, 236, 146, 1, 5, '#e0d0bc');
	rect(context, 240, 151, 6, 9, '#8a8088');
	rect(context, 270, 151, 6, 9, '#8a8088');
	rect(context, 244, 151, 2, 9, '#5a5464');
	rect(context, 274, 151, 2, 9, '#5a5464');
	rect(context, 240, 151, 6, 1, fade('#2a2440', 0.4));
	rect(context, 270, 151, 6, 1, fade('#2a2440', 0.4));
	rect(context, 264, 144, 10, 2, '#f0e0c8');
	rect(context, 265, 144, 8, 1, '#9a8c88');
	rect(context, 274, 145, 3, 1, fade('#2a2440', 0.35));
}

//The light: a clear autumn afternoon going to evening, as on the other streets of Prague, with the sun low on the left behind the
//camera. It lights the fronts warmly and the top of the tower most, glares in its left windows, and the things on the forecourt throw
//their shadows to the right onto the walls behind them. The near pavement lies in the shadow of the houses behind the camera.
function paintBackground(context, width, height) {
	rect(context, 0, 90, width, streetFloor - 90, '#f0d0a8');
	blend(context, 0, 0, width, 92, ['#4a5c8c', '#6c80b0', '#a4a8c0', '#dcc0a8', '#f0d0a8'], 36);
	glow(context, 0, 70, 130, 60, '#f8e0b8', 0.5, 14);
	for (const [x, y, wide] of [[28, 22, 26], [296, 40, 30], [20, 52, 16]])
		paintDuskCloud(context, x - wide, y, wide * 2, -60);

	paintBlocks(context);
	paintTower(context);
	paintEntrance(context);
	paintPaving(context, width, height);
	paintForecourt(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.36, colors: 192 });
}

//lower blocks of Dejvice on both sides, their fronts in the sun: plaster, cornices with shadows under them, window frames,
//a tiled roof and a tram wire across the gap
function paintBlocks(context) {
	blend(context, 0, 70, 50, streetFloor - 70, ['#e8c8a0', '#d0ac8c', '#a88c80'], 12);
	blend(context, 270, 84, 50, streetFloor - 84, ['#dcc4a8', '#c0a898', '#988880'], 12);
	rect(context, 0, 66, 52, 5, '#9a4a38');
	rect(context, 0, 66, 52, 1, '#e8946a');
	rect(context, 0, 71, 50, 3, fade('#3a2440', 0.35));
	rect(context, 268, 80, 52, 5, '#888088');
	rect(context, 268, 80, 52, 1, '#e8d8c4');
	rect(context, 268, 84, 2, 1, '#5a5464');
	rect(context, 270, 85, 50, 3, fade('#3a2440', 0.35));
	for (let y = 78; y < 146; y += 16) {
		for (const x of [8, 28])
			paintBlockWindow(context, x, y, 10, '#f0dcb8');
	}

	for (let y = 92; y < 146; y += 16)
		paintBlockWindow(context, 290, y, 12, '#e8d4bc');

	rect(context, 14, 58, 4, 9, '#7a4a3a');
	rect(context, 14, 58, 1, 9, '#d08a64');
	rect(context, 306, 70, 1, 12, '#3a3a3a');
	rect(context, 302, 72, 9, 1, '#3a3a3a');
	rect(context, 0, 146, 50, 10, '#94786c');
	rect(context, 0, 146, 50, 1, '#d8b898');
	rect(context, 270, 146, 50, 10, '#887068');
	rect(context, 270, 146, 50, 1, '#ccb4a0');
}

//a window of the blocks: a lit frame, glass that mirrors the sky above and is shaded at its top and left by the reveal
function paintBlockWindow(context, x, y, wide, frame) {
	const middle = x + Math.floor(wide / 2);
	rect(context, x - 1, y - 1, wide + 2, 10, frame);
	rect(context, x, y, wide, 4, '#5a6488');
	rect(context, x, y + 4, wide, 4, '#7a7c98');
	rect(context, x, y, wide, 1, fade('#1a1830', 0.5));
	rect(context, x, y, 1, 8, fade('#1a1830', 0.5));
	rect(context, middle, y, 1, 8, frame);
	rect(context, x + 1, y + 5, 3, 2, fade('#f8e0c0', 0.4));
	rect(context, x - 1, y + 9, wide + 2, 1, fade('#3a2440', 0.3));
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
	shadeOn(context, tower, 0, 0.97, 0, 0.27, ['#a8a0a4', '#8a8a96', '#6c7084'], 10);
	shadeOn(context, tower, 0.97, 1, 0, 0.27, ['#5a5a70', '#44485c'], 6);
	paintOn(context, tower, 0, 1, 0.25, 0.27, '#4c5464');
	paintOn(context, tower, 0, 0.97, 0.264, 0.27, '#d0bcac');
	for (let along = 0.05; along < 1; along += 0.1)
		paintOn(context, tower, along, along + 0.004, 0, 0.25, fade('#3a3e50', 0.4));

	for (const along of [0.08, 0.2, 0.68, 0.82]) {
		paintOn(context, tower, along, along + 0.09, 0.05, 0.2, '#2e3646');
		paintOn(context, tower, along, along + 0.09, 0.14, 0.2, '#7c90b0');
		paintOn(context, tower, along, along + 0.09, 0.05, 0.09, '#4a4c58');
		paintOn(context, tower, along + 0.043, along + 0.047, 0.05, 0.2, '#6c7080');
		paintOn(context, tower, along, along + 0.004, 0.05, 0.2, '#e8d0b4');
	}

	paintOn(context, tower, 0.426, 0.574, 0, 0.25, '#3c4454');
	paintOn(context, tower, 0.426, 0.43, 0, 0.25, '#d8c4b0');
	paintOn(context, tower, 0.436, 0.564, 0, 0.24, '#c8b498');
	paintOn(context, tower, 0.436, 0.564, 0.12, 0.24, '#a8b8cc');
	paintOn(context, tower, 0.436, 0.564, 0.18, 0.24, '#c4d0e0');
	paintOn(context, tower, 0.436, 0.564, 0, 0.03, '#9a8c80');
	paintOn(context, tower, 0.495, 0.505, 0, 0.24, '#5a6070');
	paintOn(context, tower, 0.482, 0.49, 0.09, 0.13, '#e8e0d8');
	paintOn(context, tower, 0.51, 0.518, 0.09, 0.13, '#e8e0d8');
	paintOn(context, tower, 0.445, 0.47, 0.02, 0.2, fade('#ffffff', 0.2));
	paintOn(context, tower, 0.405, 0.62, 0.2, 0.26, fade('#1e1c34', 0.3));
	paintOn(context, tower, 0.4, 0.6, 0.26, 0.285, '#3a4252');
	paintOn(context, tower, 0.39, 0.61, 0.285, 0.295, '#e0d0c0');
	paintOn(context, tower, 0.49, 0.51, 0.245, 0.26, '#1a1a1a');
	paintOn(context, tower, 0.32, 0.41, 0.18, 0.225, '#2a3442');
	paintOn(context, tower, 0.33, 0.4, 0.19, 0.215, '#40e060');
	glow(context, ...tower(0.365, 0.2), 14, 6, '#60f080', 0.25, 10);
	paintOn(context, tower, 0.585, 0.635, 0.06, 0.2, '#2a2a30');
	paintOn(context, tower, 0.585, 0.589, 0.06, 0.2, '#b0a8a4');
	for (let up = 0.075; up < 0.19; up += 0.022)
		paintOn(context, tower, 0.592, 0.628, up, up + 0.012, up > 0.16 ? '#d8b048' : '#e0dcd0');

	paintOn(context, tower, 0.4, 0.6, 0, 0.012, '#a8a098');
}

//the forecourt's paving: lit by the low sun at the back, darker towards the camera
function paintPaving(context, width, height) {
	blend(context, 0, streetFloor, width, height - streetFloor, ['#b4a49c', '#948a92', '#6c6878'], 16);
	glow(context, 0, 164, 150, 24, '#f8d8a8', 0.2, 12);
}

//the forecourt: paving slabs, shrubs in concrete tubs, a rack with a bicycle, a street lamp and the firm's flagpoles,
//all throwing their shadows to the right, and the shadow of the houses behind the camera over the near pavement
function paintForecourt(context) {
	for (let x = 0; x < 320; x += 16)
		rect(context, x, streetFloor, 1, 44, fade('#2a2440', 0.16));

	for (let y = streetFloor + 10; y < 200; y += 11)
		rect(context, 0, y, 320, 1, fade('#2a2440', 0.16));

	speckle(context, 0, streetFloor, 320, 44, '#5a5464', 120, 171);
	paintShadows(context, 320, 200, [
		...[64, 196].map(x => [x + 16, 158, x + 30, 158, x + 30, 146, x + 22, 137, x + 18, 140]),
		[106, 158, 130, 158, 130, 146, 124, 141, 112, 141, 106, 146],
		[299, 84, 301, 84, 301, 158, 299, 158],
		[302, 156, 306, 156, 306, 158, 302, 159],
		[24, 96, 25, 96, 25, 158, 24, 158],
		[36, 96, 37, 96, 37, 158, 36, 158],
		[0, 178, 40, 186, 90, 200, 0, 200],
		[230, 200, 320, 182, 320, 200]
	], '#2a2440', 0.4);

	for (const x of [64, 196]) {
		rect(context, x, 148, 22, 10, '#a49c98');
		rect(context, x, 148, 22, 2, '#e0d4c4');
		rect(context, x, 148, 1, 10, '#d8ccc0');
		rect(context, x + 16, 150, 6, 8, fade('#2a2440', 0.3));
		ellipse(context, x + 11, 144, 11, 6, '#2a5a3a');
		ellipse(context, x + 9, 143, 8, 4, '#3a7a40');
		ellipse(context, x + 7, 142, 5, 3, '#7aa04a');
		rect(context, x + 4, 140, 3, 1, '#c8c060');
		rect(context, x + 14, 141, 2, 2, '#e04060');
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
	rect(context, 296, 60, 2, 98, '#4a4a54');
	rect(context, 296, 60, 1, 98, '#c8b8a8');
	rect(context, 286, 60, 12, 2, '#4a4a54');
	rect(context, 286, 60, 12, 1, '#c8b8a8');
	rect(context, 284, 62, 8, 3, '#d8d8c8');
	rect(context, 292, 156, 10, 3, '#3a3a44');
	rect(context, 292, 156, 10, 1, '#a89890');
	for (const x of [22, 34])
		rect(context, x, 96, 1, 62, '#e8e0d8');

	rect(context, 150, 170, 20, 1, '#9a9090');
	ellipse(context, 60, 188, 14, 2, fade('#a8b4d0', 0.35));
}

//after six the sun is down: dusk over the street, the offices dark but for one on the top floor, the lobby, the sign and the lamp lit
function paintEvening(context, time) {
	const flicker = (time / 200 | 0) % 3 ? '#80b0e0' : '#e08080';
	rect(context, 0, 0, 320, 200, fade('#1a1840', 0.5));
	paintOn(context, tower, 0, 1, 0.3, 1, fade('#080c20', 0.5));
	glow(context, ...tower(0.837, 0.815), 16, 10, flicker, 0.4, 10);
	paintOn(context, tower, 0.802, 0.872, 0.78, 0.85, flicker);
	paintOn(context, tower, 0.436, 0.564, 0, 0.24, fade('#f0d8a0', 0.45));
	glow(context, 160, 160, 36, 10, '#f0d8a0', 0.3, 10);
	paintOn(context, tower, 0.33, 0.4, 0.19, 0.215, '#40e060');
	glow(context, 287, 68, 16, 14, '#f8e8b0', 0.5, 10);
	glow(context, 290, 166, 36, 8, '#f8e8b0', 0.25, 10);
	rect(context, 284, 62, 8, 3, '#f8f0d0');
}

//by day screens flicker behind the glass, a cloud crosses it and the doors' sensor blinks; the sign types, flags fly, a pigeon walks
function paintLife(context, time, g) {
	const wave = Math.floor(time / 320) % 2,
		drift = time / 12000 % 1,
		step = Math.floor(time / 1700) % 4;

	for (const [x, color] of [[23, '#2a4a9a'], [35, '#c02020']]) {
		rect(context, x, 97 + wave, 9, 6, color);
		rect(context, x + 6, 98 - wave, 3, 6, color);
	}

	if (Math.floor(time / 500) % 2)
		paintOn(context, tower, 0.392, 0.398, 0.193, 0.212, '#c0ffd0');

	paintOn(context, tower, 0.497, 0.503, 0.248, 0.257, Math.floor(time / 900) % 2 ? '#f03030' : '#601010');
	rect(context, 204 + step * 2, 145 - (step === 2 ? 1 : 0), 5, 3, '#6a6a78');
	rect(context, 208 + step * 2, 143, 2, 2, '#5a5a68');
	if (evening(g))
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
