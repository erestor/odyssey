import { dither, gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//after six Olda's office door stands ajar; waiting on the bench brings the evening of that day only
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
			x: 146,
			y: 112,
			width: 28,
			height: 44,
			walkTo: { x: 160, y: 164, dir: 'N' },
			look: g => g.say('A glass door that opens by itself. Very computerised. Mr. Olda\'s office is upstairs, says the board.'),
			exit: { room: 'oldaDoor', sound: 'lift' }
		},
		{
			id: 'windows',
			name: 'Windows',
			x: 60,
			y: 10,
			width: 200,
			height: 96,
			draw: (context, time, g) => {
				if (!evening(g))
					return;

				rect(context, 60, 10, 200, 96, 'rgba(0, 0, 32, 0.6)');
				rect(context, 220, 10, 16, 10, (time / 200 | 0) % 3 ? '#80b0e0' : '#e08080');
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
	rect(context, 50, 0, 220, streetFloor, '#7a8a9a');
	for (let y = 10; y < 106; y += 16) {
		for (let x = 60; x < 260; x += 20)
			rect(context, x, y, 16, 10, '#b0d0e8');
	}

	rect(context, 50, 106, 220, 4, '#5a6a7a');
	dither(context, 50, 110, 220, streetFloor - 110, '#6a7a8a', '#5a6a7a', 0.2);
	rect(context, 146, 112, 28, 44, '#a0c8e0');
	rect(context, 159, 112, 2, 44, '#5a6a7a');
	rect(context, 120, 114, 20, 8, '#2a3a4a');
	rect(context, 122, 116, 16, 4, '#40e060');

	paintPavement(context, width, height);
}
