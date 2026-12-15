import { dither, ellipse, polygon, rect } from '../../engine/paint.js';
import { paintRoom } from '../view.js';

//the hall of Kennedy's villa: statues, candlesticks and the fax that brings Kennedy his money
export default {
	name: 'Kennedy\'s hall',
	music: 'newYork',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 160, y: 190, dir: 'N', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (!firstVisit)
			return;

		g.actor('kennedy').face(g.player);
		await g.cutscene(async () => {
			await g.say('kennedy', [
				'Macrospore. Olda faxed me about you. "Tell him nothing."',
				'And yet here you are. All the way from Prague?'
			]);
			await g.say('By way of a New York jail. It\'s a long story. It starts with a ticket.');
			await g.say('kennedy', [
				'From Prague, through a jail... Nobody ever came that far to see me. Not even my accountant, and he lives on Fifth Avenue.',
				'I\'m touched. Ask.'
			]);
		});
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 160, y: 194, dir: 'S' },
			look: g => g.say('The door out to the lawn.'),
			exit: { room: 'kennedyVilla', entry: 'door' }
		},
		{
			id: 'statues',
			name: 'Statues',
			x: 60,
			y: 70,
			width: 90,
			height: 86,
			look: g => g.say('Marble statues of game heroes. One of them is ours, and we never licensed him.')
		},
		{
			id: 'candlesticks',
			name: 'Candlesticks',
			x: 168,
			y: 100,
			width: 40,
			height: 40,
			draw: paintFlames,
			look: g => g.say('Silver candlesticks, lit in the middle of the afternoon. Rich people.')
		},
		{
			id: 'fax',
			name: 'Fax machine',
			x: 252,
			y: 116,
			width: 24,
			height: 14,
			look: g => g.say('A fax machine on a marble stand. Kennedy\'s articles go to Prague by fax, and money comes back.'),
			interact: g => g.say('kennedy', 'Don\'t touch the fax. It\'s my whole career.')
		}
	]
};

//with the jail behind him, Kennedy talks, but he does not know where Olda lives either
export async function thinkHard(g) {
	await g.narrate('Kennedy thinks hard.');
	await g.say('kennedy', [
		'No idea. Olda moved, and he didn\'t fax me the new address.',
		'Ask the two at the top of the masthead. Uvula lives in a cave under Vyšehrad.',
		'And Cpt. Vlada has a house by Roztyly. He doesn\'t open the door for visitors. He opens it for his stomach.',
		'My limousine will take you to the airport. First class, on me.'
	]);
	g.setFlag('kennedyDone');
}

function paintFlames(context, time) {
	const flicker = Math.floor(time / 150) % 2;
	for (const x of [174, 198]) {
		rect(context, x, 108, 4, 30, '#c8c8d0');
		rect(context, x - 3, 136, 10, 3, '#c8c8d0');
		rect(context, x + 1, 102 - flicker, 2, 5 + flicker, '#f0c040');
	}
}

function paintBackground(context, width, height) {
	//seen from the door down the middle of the hall: statues, the table and the fax along the back wall, marble all the way to it
	dither(context, 30, 14, 260, 142, '#d8c8a8', '#c8b898', 0.3);
	paintRoom(context, width, height, [30, 14, 290, 156], { ceiling: '#8a6a3a', side: '#c8b898', sideDither: '#b8a888', floor: '#e8e0d0', floorDither: '#d0c8b8' });
	for (let x = 30; x <= 290; x += 26)
		polygon(context, [x, 156, x + 1, 156, 160 + (x - 160) * 1.9 + 1, height, 160 + (x - 160) * 1.9, height], '#a8a090');

	for (const y of [163, 173, 186])
		rect(context, 0, y, width, 1, '#a8a090');

	for (const x of [64, 110]) {
		rect(context, x, 140, 30, 16, '#a8a8a0');
		rect(context, x + 9, 96, 12, 44, '#e8e8e0');
		ellipse(context, x + 15, 88, 6, 7, '#e8e8e0');
		rect(context, x + 4, 104, 22, 5, '#e8e8e0');
	}

	rect(context, 162, 138, 52, 4, '#5a3a1a');
	rect(context, 166, 142, 3, 14, '#4a2a10');
	rect(context, 207, 142, 3, 14, '#4a2a10');
	rect(context, 248, 130, 32, 26, '#e8e8e0');
	rect(context, 252, 118, 24, 12, '#3a3a3a');
	rect(context, 256, 114, 16, 4, '#f0f0f0');
	rect(context, 159, 0, 2, 26, '#c8a848');
	rect(context, 138, 26, 44, 4, '#c8a848');
	for (let x = 140; x < 182; x += 10)
		rect(context, x, 21, 2, 5, '#f0e8c0');
}
