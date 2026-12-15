import { dither, ellipse, gradient, polygon, rect } from '../../engine/paint.js';
import { leaning, paintOn } from '../view.js';

//the villa is seen square on from the foot of the drive, so its columns rise and lean in
const front = leaning(74, 246, 156, 36, 1100);

//Kennedy's villa: columns, lawn, bushes and a trash can with the empty cola can Cpt. Vlada will need
export default {
	name: 'Kennedy\'s villa',
	music: 'newYork',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		taxi: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('Columns. Lawn. Bushes trimmed into joysticks. Writing about games pays better in New York.');
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			x: 146,
			y: 96,
			width: 28,
			height: 60,
			walkTo: { x: 160, y: 168, dir: 'N' },
			look: g => g.say('A double door with brass handles. The bell plays a tune from a game. A good one.'),
			exit: { room: 'kennedyHall', entry: 'door' }
		},
		{
			id: 'trash',
			name: 'Trash can',
			x: 230,
			y: 140,
			width: 14,
			height: 18,
			baseline: 160,
			draw: context => {
				rect(context, 230, 142, 14, 16, '#c8c8c8');
				rect(context, 229, 140, 16, 3, '#a8a8a8');
			},
			walkTo: { x: 226, y: 168, dir: 'E' },
			look: g => g.say('A trash can, polished. Even the trash is rich here.'),
			interact: async g => {
				if (g.flag('tookCan')) {
					await g.say('Only rich people\'s rubbish left. Caviar tins, mostly.');
					return;
				}

				g.sound('can');
				g.give('colaCan');
				g.setFlag('tookCan');
				await g.say('An empty Coca-Cola can. Even millionaires drink it.');
			}
		},
		{
			id: 'bushes',
			name: 'Bushes',
			x: 30,
			y: 120,
			width: 80,
			height: 36,
			look: g => g.say('Bushes, trimmed into joysticks. Even the buttons.')
		},
		{
			id: 'limousine',
			name: 'Limousine',
			x: 250,
			y: 150,
			width: 70,
			height: 22,
			baseline: 172,
			visible: g => g.flag('kennedyDone'),
			draw: context => {
				rect(context, 250, 156, 70, 12, '#1a1a1a');
				rect(context, 264, 150, 40, 7, '#1a1a1a');
				rect(context, 268, 151, 14, 5, '#5a6a7a');
				rect(context, 286, 151, 14, 5, '#5a6a7a');
				rect(context, 258, 166, 10, 5, '#3a3a3a');
				rect(context, 302, 166, 10, 5, '#3a3a3a');
			},
			walkTo: { x: 246, y: 176, dir: 'E' },
			look: g => g.say('Kennedy\'s limousine, to take me to the airport. First class, on him.'),
			interact: flyHome
		}
	]
};

//the flight home is on Kennedy, but Marinel will not leave without the can
async function flyHome(g) {
	if (!g.has('colaCan')) {
		await g.say('Something tells me I shouldn\'t walk past a perfectly good empty can.');
		return;
	}

	await g.cutscene(async () => {
		g.sound('car');
		await g.narrate('Kennedy\'s limousine takes Marinel to the airport, and Kennedy\'s money takes him home. First class.');
		await g.say('First class. Even the smoke is better here.');
	});
	await g.goTo('airport', 'plane');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 80, ['#6a9ad0', '#a8c8e8']);
	dither(context, 0, 80, width, 76, '#4a8a3a', '#3a7a2a', 0.3);

	//the villa with its columns, the trees and the bushes
	paintOn(context, front, 0, 1, 0, 1, '#e8e0d0');
	polygon(context, [...front(-0.05, 0.98), 160, 4, ...front(1.05, 0.98)], '#c8c0b0');
	for (let along = 0.17; along < 0.9; along += 0.19)
		paintOn(context, front, along, along + 0.09, 0.62, 0.82, '#3a5a8a');

	for (let along = 0.04; along < 0.95; along += 0.145) {
		if (along < 0.36 || along > 0.6)
			paintOn(context, front, along, along + 0.05, 0, 0.92, '#f8f4ec');
	}

	rect(context, 146, 96, 28, 60, '#6a3a1a');
	rect(context, 159, 96, 2, 60, '#4a2a10');
	rect(context, 154, 124, 3, 4, '#e0c040');
	rect(context, 163, 124, 3, 4, '#e0c040');
	ellipse(context, 20, 80, 18, 30, '#2a6a2a');
	rect(context, 18, 100, 5, 56, '#5a3a1a');
	ellipse(context, 296, 76, 20, 32, '#2a6a2a');
	rect(context, 294, 98, 5, 58, '#5a3a1a');
	for (const x of [40, 74]) {
		rect(context, x, 128, 10, 28, '#2a7a2a');
		rect(context, x + 2, 120, 6, 8, '#2a7a2a');
		ellipse(context, x + 5, 120, 4, 3, '#c02020');
	}

	gradient(context, 0, 156, width, height - 156, ['#c8b898', '#b8a888', '#a89878']);
}
