import { ellipse, fade, finish, glow, gradient, rect, speckle, track } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, leaning, paintOn } from '../view.js';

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
			draw: (context, time, g) => {
				if (!evening(g))
					return;

				paintOn(context, tower, 0, 1, 0.3, 1, 'rgba(0, 0, 32, 0.6)');
				paintOn(context, tower, 0.802, 0.872, 0.78, 0.85, (time / 200 | 0) % 3 ? '#80b0e0' : '#e08080');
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

function paintBench(context) {
	ellipse(context, 258, 161, 24, 2, fade('#1a1a1a', 0.35));
	rect(context, 236, 146, 44, 5, '#9a9a9a');
	rect(context, 236, 146, 44, 1, '#c0c0c0');
	rect(context, 236, 150, 44, 1, '#6a6a6a');
	rect(context, 240, 151, 6, 9, '#7a7a7a');
	rect(context, 270, 151, 6, 9, '#7a7a7a');
	rect(context, 244, 151, 2, 9, '#5a5a5a');
	rect(context, 274, 151, 2, 9, '#5a5a5a');
	rect(context, 264, 144, 10, 2, '#e8e0d0');
	rect(context, 265, 144, 8, 1, '#8a8a8a');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, streetFloor, ['#7890b0', '#98a8c0', '#b0b8c8']);
	for (const [x, y, wide] of [[28, 22, 26], [296, 40, 30], [20, 52, 16]])
		ellipse(context, x, y, wide, 5, fade('#ffffff', 0.55));

	paintBlocks(context);
	paintTower(context);
	paintEntrance(context);
	paintPavement(context, width, height);
	paintForecourt(context);
	finish(context, width, height, { light: '#e8f0ff', shade: '#141c2c', tone: 0.12, vignette: 0.4, colors: 192 });
}

//lower blocks of Dejvice on both sides: plaster, cornices, window frames, a tiled roof and a tram wire across the gap
function paintBlocks(context) {
	rect(context, 0, 70, 50, streetFloor - 70, '#a89880');
	rect(context, 0, 66, 52, 5, '#8a4a3a');
	rect(context, 0, 70, 50, 2, '#c8b8a0');
	rect(context, 270, 84, 50, streetFloor - 84, '#9a8a7a');
	rect(context, 268, 80, 52, 5, '#6a6a68');
	rect(context, 270, 84, 50, 2, '#b8a898');
	for (let y = 78; y < 146; y += 16) {
		for (const x of [8, 28]) {
			rect(context, x - 1, y - 1, 12, 10, '#c8b8a0');
			rect(context, x, y, 10, 8, '#4a4a5a');
			rect(context, x + 5, y, 1, 8, '#c8b8a0');
			rect(context, x, y, 4, 3, fade('#e8e4d8', 0.6));
		}
	}

	for (let y = 92; y < 146; y += 16) {
		rect(context, 289, y - 1, 14, 10, '#b8a898');
		rect(context, 290, y, 12, 8, '#4a4a5a');
		rect(context, 296, y, 1, 8, '#b8a898');
	}

	rect(context, 14, 58, 4, 9, '#7a4a3a');
	rect(context, 306, 70, 1, 12, '#3a3a3a');
	rect(context, 302, 72, 9, 1, '#3a3a3a');
	rect(context, 0, 146, 50, 10, '#8a7a68');
	rect(context, 270, 146, 50, 10, '#7a6a5e');
}

//the high-rise: glass in steel, a band of cladding at each floor, the sky in its windows and a screen behind most of them
function paintTower(context) {
	paintOn(context, tower, 0, 1, 0, 1, '#7a8a9a');
	paintOn(context, tower, 0, 0.03, 0, 1, '#9aaab8');
	paintOn(context, tower, 0.97, 1, 0, 1, '#5a6a7a');
	for (let row = 0; row < 6; row++) {
		const low = 0.36 + row * 0.105;
		paintOn(context, tower, 0, 1, low - 0.022, low - 0.012, '#5a6a7a');
		for (let column = 0; column < 10; column++) {
			const along = 0.05 + column * 0.094;
			paintOn(context, tower, along, along + 0.07, low, low + 0.07, '#b0d0e8');
			paintOn(context, tower, along, along + 0.07, low + 0.045, low + 0.07, '#c8e0f0');
			paintOn(context, tower, along + 0.034, along + 0.038, low, low + 0.07, '#7a8a9a');
			if ((row * 3 + column) % 4 === 1)
				paintOn(context, tower, along + 0.008, along + 0.028, low + 0.008, low + 0.03, '#3a4a5a');
			else if ((row + column * 2) % 5 === 0)
				paintOn(context, tower, along, along + 0.07, low + 0.035, low + 0.07, '#e0e0d8');
		}
	}

	for (const [along, up, wide] of [[0.1, 0.5, 0.3], [0.5, 0.72, 0.36], [0.2, 0.9, 0.2]])
		paintOn(context, tower, along, along + wide, up, up + 0.012, fade('#ffffff', 0.35));
}

//the ground floor: polished stone, a steel canopy over the glass doors that open by themselves, the board of firms and the sign
function paintEntrance(context) {
	paintOn(context, tower, 0, 1, 0, 0.27, '#6a7a8a', '#5a6a7a', 0.2);
	paintOn(context, tower, 0, 1, 0.25, 0.27, '#5a6a7a');
	for (let along = 0.05; along < 1; along += 0.1)
		paintOn(context, tower, along, along + 0.004, 0, 0.25, '#55657a');

	for (const along of [0.08, 0.2, 0.68, 0.82]) {
		paintOn(context, tower, along, along + 0.09, 0.05, 0.2, '#3a4a5a');
		paintOn(context, tower, along, along + 0.09, 0.14, 0.2, '#8ab0c8');
		paintOn(context, tower, along + 0.043, along + 0.047, 0.05, 0.2, '#6a7a8a');
	}

	paintOn(context, tower, 0.426, 0.574, 0, 0.25, '#4a5a6a');
	paintOn(context, tower, 0.436, 0.564, 0, 0.24, '#a0c8e0');
	paintOn(context, tower, 0.436, 0.564, 0.16, 0.24, '#c0e0f0');
	paintOn(context, tower, 0.495, 0.505, 0, 0.24, '#5a6a7a');
	paintOn(context, tower, 0.482, 0.49, 0.09, 0.13, '#d8d8e0');
	paintOn(context, tower, 0.51, 0.518, 0.09, 0.13, '#d8d8e0');
	paintOn(context, tower, 0.445, 0.47, 0.02, 0.2, fade('#ffffff', 0.25));
	paintOn(context, tower, 0.4, 0.6, 0.26, 0.285, '#3a4654');
	paintOn(context, tower, 0.39, 0.61, 0.285, 0.295, '#c8d0d8');
	paintOn(context, tower, 0.49, 0.51, 0.245, 0.26, '#1a1a1a');
	paintOn(context, tower, 0.32, 0.41, 0.18, 0.225, '#2a3a4a');
	paintOn(context, tower, 0.33, 0.4, 0.19, 0.215, '#40e060');
	paintOn(context, tower, 0.585, 0.635, 0.06, 0.2, '#2a2a2a');
	for (let up = 0.075; up < 0.19; up += 0.022)
		paintOn(context, tower, 0.592, 0.628, up, up + 0.012, up > 0.16 ? '#c8a848' : '#d8d8d0');

	paintOn(context, tower, 0.4, 0.6, 0, 0.012, '#9a9a94');
}

//the forecourt: paving slabs, shrubs in concrete tubs, a rack with a bicycle, a street lamp and the firm's flagpoles
function paintForecourt(context) {
	for (let x = 0; x < 320; x += 16)
		rect(context, x, streetFloor, 1, 44, fade('#1a1a1a', 0.18));

	for (let y = streetFloor + 10; y < 200; y += 11)
		rect(context, 0, y, 320, 1, fade('#1a1a1a', 0.18));

	speckle(context, 0, streetFloor, 320, 44, '#3a3a3a', 120, 171);
	for (const x of [64, 196]) {
		rect(context, x, 148, 22, 10, '#9a9a94');
		rect(context, x, 148, 22, 2, '#b8b8b0');
		ellipse(context, x + 11, 144, 11, 6, '#2a6a3a');
		ellipse(context, x + 7, 142, 5, 3, '#3a8a4a');
		rect(context, x + 14, 141, 2, 2, '#e04060');
	}

	for (let x = 96; x < 122; x += 8)
		track(context, [[x, 158], [x, 150], [x + 4, 150], [x + 4, 158]], '#8a8a90', 1);

	ellipse(context, 100, 152, 6, 6, '#2a2a2a');
	ellipse(context, 100, 152, 4, 4, '#8a98a8');
	ellipse(context, 118, 152, 6, 6, '#2a2a2a');
	ellipse(context, 118, 152, 4, 4, '#8a98a8');
	track(context, [[100, 152], [106, 142], [116, 142], [118, 152]], '#c03020', 1);
	track(context, [[106, 142], [110, 152], [100, 152]], '#c03020', 1);
	rect(context, 104, 140, 5, 1, '#1a1a1a');
	rect(context, 296, 60, 2, 98, '#4a4a4a');
	rect(context, 286, 60, 12, 2, '#4a4a4a');
	rect(context, 284, 62, 8, 3, '#d8d8c8');
	rect(context, 292, 156, 10, 3, '#3a3a3a');
	for (const x of [22, 34])
		rect(context, x, 96, 1, 62, '#c8c8c8');

	rect(context, 150, 170, 20, 1, '#8a8a80');
	ellipse(context, 60, 188, 14, 2, fade('#8aa0c0', 0.4));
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
	if (evening(g)) {
		glow(context, 287, 66, 16, 14, '#f8f0c0', 0.4);
		return;
	}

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
