import { dither, rect } from '../../engine/paint.js';

const shelves = [
	{
		id: 'adventures',
		name: 'Adventure shelf',
		x: 70,
		color: '#c03030',
		look: '"Castle of the Seven Keys". Macrospore. 1,490 Kč. Our own game, and even I couldn\'t afford it.'
	},
	{
		id: 'simulators',
		name: 'Simulator shelf',
		x: 126,
		color: '#30a050',
		look: '"Zephyr 3.0". 1,690 Kč. Bob would sell his fireplace for it.'
	},
	{
		id: 'sequels',
		name: 'Sequel shelf',
		x: 182,
		color: '#e0c040',
		look: '"Space Courier 2". 1,290 Kč. The sequel nobody asked for, at a price nobody can pay.'
	}
];

//inside Vision: originals and their prices, a place to see what a game costs before the ending names Macrospore's new price
export default {
	name: 'Vision',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 40, y: 182, dir: 'E', sound: 'shopDoor' }
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			x: 6,
			y: 96,
			width: 26,
			height: 60,
			walkTo: { x: 24, y: 176, dir: 'W' },
			look: g => g.say('The way out, to Národní třída.'),
			exit: { room: 'visionOutside', entry: 'door' }
		},
		...shelves.map(shelf => ({
			id: shelf.id,
			name: shelf.name,
			x: shelf.x,
			y: 50,
			width: 48,
			height: 90,
			walkTo: { x: shelf.x + 24, y: 166, dir: 'N' },
			look: g => g.say(shelf.look),
			interact: g => g.say('Not on my wallet. It\'s for pizza and films.')
		})),
		{
			id: 'poster',
			name: 'Poster',
			x: 240,
			y: 50,
			width: 30,
			height: 40,
			look: g => g.say('"DARK FORCE. Coming soon. Pre-order now: 1,990 Kč." So that\'s what they will ask. Unless the price list in my briefcase says otherwise.')
		},
		{
			id: 'counter',
			name: 'Counter',
			x: 254,
			y: 140,
			width: 66,
			height: 20,
			baseline: 162,
			draw: context => {
				rect(context, 254, 140, 66, 20, '#4a4a5a');
				rect(context, 252, 138, 68, 3, '#6a6a7a');
			},
			look: g => g.say('The counter, with a till as big as a computer. At these prices, it needs to be.')
		}
	]
};

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 156, '#c8c8d0', '#b8b8c0', 0.3);
	rect(context, 6, 96, 26, 60, '#3a3a44');

	//the shelves of boxed originals with their price tags, and the Dark Force poster
	for (const shelf of shelves) {
		rect(context, shelf.x, 50, 48, 90, '#8a8a9a');
		rect(context, shelf.x, 40, 48, 8, shelf.color);
		for (let y = 54; y < 136; y += 20) {
			for (let x = shelf.x + 3; x < shelf.x + 45; x += 11) {
				rect(context, x, y, 9, 16, shelf.color);
				rect(context, x + 1, y + 12, 7, 3, '#f0f0f0');
			}
		}
	}

	rect(context, 240, 50, 30, 40, '#1a1a2a');
	rect(context, 243, 54, 24, 6, '#c03030');
	rect(context, 246, 64, 18, 20, '#40407a');
	dither(context, 0, 156, width, height - 156, '#6a6a7a', '#5a5a6a', 0.3);
}
