import { dither, gradient, rect } from '../../engine/paint.js';
import { salts } from './lab.js';

//the Prague airport hall: in Act 1 the gate to Brazil, opened by Haquel's ticket or one bought with a review fee, until Dundy is free
const flightsOver = g => g.flag('dundyFree');

export default {
	name: 'Prague airport',
	background: paintBackground,
	walkArea: [0, 150, 320, 150, 320, 199, 0, 199],
	scaling: { top: 150, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		map: { x: 30, y: 180, dir: 'E' },
		plane: { x: 250, y: 176, dir: 'W' },
		booth: { x: 196, y: 172, dir: 'S' }
	},
	onEnter: async (g, { entry }) => {
		if (entry === 'plane')
			await g.cutscene(() => g.narrate('Back in Prague.'));
	},
	objects: [
		{
			id: 'doors',
			name: 'Doors out',
			polygon: [0, 150, 14, 150, 14, 199, 0, 199],
			walkTo: { x: 8, y: 180, dir: 'W' },
			look: g => g.say('The doors out, to the bus and Prague.'),
			exit: { room: 'pragueMap' }
		},
		{
			id: 'board',
			name: 'Departures board',
			x: 110,
			y: 20,
			width: 100,
			height: 34,
			look: g => g.say(flightsOver(g) ? 'Departures. The Brazil flight is crossed out. Good.' : 'Departures. Brazil, gate 2. Everything else is in Czech.')
		},
		{
			id: 'forms',
			name: 'Order forms',
			x: 24,
			y: 128,
			width: 16,
			height: 10,
			walkTo: { x: 40, y: 166, dir: 'N' },
			look: g => g.say('Ticket order forms. For people with money.'),
			interact: g => g.say('I have nothing to fill in. Nothing to pay with, either.')
		},
		{
			id: 'counter',
			name: 'Counter',
			x: 50,
			y: 124,
			width: 70,
			height: 28,
			baseline: 156,
			walkTo: { x: 86, y: 166, dir: 'N' },
			draw: context => {
				rect(context, 50, 124, 70, 28, '#6a5a8a');
				rect(context, 50, 120, 70, 4, '#4a3a6a');
			},
			look: g => g.say('The ticket counter.'),
			interact: buyTicket,
			useItem: {
				fee: buyTicket
			}
		},
		{
			id: 'booth',
			name: 'Phone booth',
			x: 180,
			y: 86,
			width: 28,
			height: 66,
			walkTo: { x: 196, y: 166, dir: 'N' },
			look: g => g.say('A Macrospore hotline booth. Even at the airport.'),
			interact: async g => {
				await g.say('Hello, hotline? Home, please.');
				await g.goTo('house', 'booth');
			}
		},
		{
			id: 'gate',
			name: 'Gate 2',
			x: 260,
			y: 80,
			width: 50,
			height: 72,
			walkTo: { x: 250, y: 168, dir: 'E' },
			look: g => g.say(flightsOver(g) ? 'Gate 2. No more flights to Brazil.' : 'Gate 2, Brazil. The plane looks like it has seen a few stones.'),
			interact: board,
			useItem: {
				brazilTicket: board
			}
		}
	]
};

//the attendant lets Marinel through with a ticket; without a salt for the village fire he has his doubts first
export async function board(g) {
	if (flightsOver(g)) {
		await g.say('attendant', 'The Brazil flight is cancelled, sir. For good.');
		return;
	}

	if (!g.has('brazilTicket')) {
		await g.say('attendant', 'Ticket, please. No ticket, no Brazil.');
		return;
	}

	if (!salts.some(salt => g.has(salt))) {
		await g.say('Hold on. "They only trust a man whose fire burns red." And I have nothing to make a fire burn anything.');
		if (await g.choose(['Fly anyway.', 'Not yet.']) === 1)
			return;
	}

	await g.cutscene(async () => {
		await g.say('attendant', 'Have a nice flight, sir.');
		g.take('brazilTicket');
		await g.narrate('To Brazil...');
	});
	await g.goTo('brazilAirfield', 'plane');
}

export async function buyTicket(g) {
	if (flightsOver(g)) {
		await g.say('clerk', 'No more flights to Brazil, sir. Somewhere else?');
		return;
	}

	if (g.has('brazilTicket')) {
		await g.say('clerk', 'You have a ticket already, sir.');
		return;
	}

	if (!g.has('fee')) {
		await g.say('clerk', 'A ticket to Brazil? That would be more than you have, sir. Much more.');
		return;
	}

	await g.say('One ticket to Brazil, please. Here, every crown of it.');
	g.take('fee');
	g.give('brazilTicket');
	await g.say('clerk', 'Exactly the price. Have a nice flight.');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 150, '#c8c8c0', '#b8b8b0', 0.3);
	rect(context, 0, 0, width, 14, '#8a8a90');
	gradient(context, 0, 150, width, height - 150, ['#a8a8a0', '#989890', '#888880']);

	//departures board, counter, booth, gate and the windows with the planes
	rect(context, 110, 20, 100, 34, '#202028');
	for (let y = 26; y < 50; y += 6)
		rect(context, 116, y, 88, 2, '#e0c040');

	rect(context, 24, 128, 16, 10, '#f0f0e8');
	rect(context, 180, 86, 28, 66, '#c02020');
	rect(context, 184, 92, 20, 30, '#8ab0d0');
	rect(context, 260, 80, 50, 72, '#3a4a6a');
	rect(context, 266, 70, 38, 8, '#e0c040');
	rect(context, 220, 30, 30, 40, '#8ab0d8');
	rect(context, 14, 30, 80, 40, '#8ab0d8');
	rect(context, 30, 50, 30, 4, '#f0f0f0');
	rect(context, 42, 46, 4, 12, '#f0f0f0');
}
