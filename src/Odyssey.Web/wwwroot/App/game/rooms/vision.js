import { polygon, rect } from '../../engine/paint.js';
import { area, paintOn, plane } from '../view.js';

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

//the shop is seen from a corner: the door in the wall running to the left, the shelves and the poster along the other one
const left = plane(60, 140, 116, 0, 170, 190),
	right = plane(60, 140, 116, 320, 156, 150),
	along = x => (x - 60) / 260;

//inside Vision: originals and their prices, a place to see what a game costs before the ending names Macrospore's new price
export default {
	name: 'Vision',
	music: 'indoors',
	background: paintBackground,
	walkArea: [10, 176, 60, 146, 320, 160, 320, 199, 0, 199],
	scaling: { top: 146, topScale: 0.85, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 40, y: 182, dir: 'E', sound: 'shopDoor' }
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			...area(left, 0.3, 0.75, 0, 0.6),
			walkTo: { x: 24, y: 176, dir: 'W' },
			look: g => g.say('The way out, to Národní třída.'),
			exit: { room: 'visionOutside', entry: 'door' }
		},
		...shelves.map(shelf => ({
			id: shelf.id,
			name: shelf.name,
			...area(right, along(shelf.x), along(shelf.x + 48), 0.04, 0.74),
			walkTo: { x: shelf.x + 24, y: 166, dir: 'N' },
			look: g => g.say(shelf.look),
			interact: g => g.say('Not on my wallet. It\'s for pizza and films.')
		})),
		{
			id: 'poster',
			name: 'Poster',
			...area(right, 0.7, 0.8, 0.5, 0.86),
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
	rect(context, 0, 0, width, height, '#d8d8e0');
	paintOn(context, left, 0, 1, 0, 1, '#b8b8c4', '#a8a8b4', 0.3);
	paintOn(context, right, 0, 1, 0, 1, '#c8c8d0', '#b8b8c0', 0.3);
	polygon(context, [...left(1), ...left(0), ...right(1), width, height, 0, height], '#6a6a7a', '#5a5a6a', 0.3);
	paintOn(context, left, 0.3, 0.75, 0, 0.6, '#3a3a44');

	//the shelves of boxed originals with their price tags, and the Dark Force poster
	for (const shelf of shelves) {
		const from = along(shelf.x),
			wide = along(shelf.x + 48) - from;

		paintOn(context, right, from, from + wide, 0.04, 0.74, '#8a8a9a');
		paintOn(context, right, from, from + wide, 0.76, 0.82, shelf.color);
		for (let row = 0; row < 4; row++) {
			for (let box = 0; box < 4; box++) {
				const at = from + wide * (0.06 + box * 0.23);
				paintOn(context, right, at, at + wide * 0.18, 0.1 + row * 0.16, 0.22 + row * 0.16, shelf.color);
				paintOn(context, right, at, at + wide * 0.18, 0.1 + row * 0.16, 0.12 + row * 0.16, '#f0f0f0');
			}
		}
	}

	paintOn(context, right, 0.7, 0.8, 0.5, 0.86, '#1a1a2a');
	paintOn(context, right, 0.71, 0.79, 0.76, 0.82, '#c03030');
	paintOn(context, right, 0.72, 0.78, 0.54, 0.72, '#40407a');
}
