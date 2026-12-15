import { gradient, rect } from '../../engine/paint.js';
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
				paintOn(context, tower, 0.802, 0.872, 0.885, 0.955, (time / 200 | 0) % 3 ? '#80b0e0' : '#e08080');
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
	rect(context, 236, 146, 44, 5, '#9a9a9a');
	rect(context, 240, 151, 6, 9, '#7a7a7a');
	rect(context, 270, 151, 6, 9, '#7a7a7a');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, streetFloor, ['#7890b0', '#98a8c0', '#b0b8c8']);

	//lower blocks of Dejvice on both sides
	rect(context, 0, 70, 50, streetFloor - 70, '#a89880');
	rect(context, 270, 84, 50, streetFloor - 84, '#9a8a7a');
	for (let y = 78; y < 146; y += 16) {
		rect(context, 8, y, 10, 8, '#4a4a5a');
		rect(context, 28, y, 10, 8, '#4a4a5a');
	}

	for (let y = 92; y < 146; y += 16)
		rect(context, 290, y, 12, 8, '#4a4a5a');

	//a glass and steel high-rise with rows of windows and a glowing sign, the glass door at the bottom
	paintOn(context, tower, 0, 1, 0, 1, '#7a8a9a');
	for (let row = 0; row < 6; row++) {
		for (let column = 0; column < 10; column++)
			paintOn(context, tower, 0.05 + column * 0.094, 0.12 + column * 0.094, 0.36 + row * 0.105, 0.43 + row * 0.105, '#b0d0e8');
	}

	paintOn(context, tower, 0, 1, 0, 0.27, '#6a7a8a', '#5a6a7a', 0.2);
	paintOn(context, tower, 0, 1, 0.25, 0.27, '#5a6a7a');
	paintOn(context, tower, 0.436, 0.564, 0, 0.24, '#a0c8e0');
	paintOn(context, tower, 0.495, 0.505, 0, 0.24, '#5a6a7a');
	paintOn(context, tower, 0.32, 0.41, 0.18, 0.225, '#2a3a4a');
	paintOn(context, tower, 0.33, 0.4, 0.19, 0.215, '#40e060');

	paintPavement(context, width, height);
}
