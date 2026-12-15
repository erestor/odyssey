import { dither, rect } from '../../engine/paint.js';
import { groundRoom, jungleExit, paintGround, paintJungle } from '../brazil.js';

//the tropical market: the vegetable seller gives directions for five potatoes; the loose change the gang missed buys the rest, eaten on the spot
export default {
	name: 'Market',
	music: 'jungle',
	...groundRoom,
	background: paintBackground,
	entries: {
		airfield: { x: 30, y: 182, dir: 'E' },
		huts: { x: 290, y: 182, dir: 'W' },
		map: { x: 160, y: 170, dir: 'S' }
	},
	objects: [
		jungleExit('airfield', 'Airfield', 'left', 'brazilAirfield', 'market'),
		jungleExit('huts', 'Street of huts', 'right', 'huts', 'market'),
		{
			id: 'path',
			name: 'Jungle',
			polygon: [140, 140, 180, 140, 186, 158, 134, 158],
			walkTo: { x: 160, y: 160, dir: 'N' },
			look: g => g.say('A path into the jungle.'),
			exit: { room: 'jungleMap' }
		},
		stall('fruit', 'Fruit stall', 20, 'Mangoes, papayas and fruit I have no name for.',
			'With the loose change the gang missed, I buy a mango and eat it on the spot. Worth the trip.'),
		stall('fish', 'Fish stall', 196, 'Fish from the market. Not from the river, the villagers would say.',
			'I buy a fish with my loose change. The villagers would smell the market on it, so I give it to a cat.'),
		stall('meat', 'Meat stall', 250, 'Meat, and a great many flies.', 'I buy a skewer and eat it before the flies do.')
	]
};

//a stall the loose change in Marinel's pocket can pay for; nothing bought here leaves the market
function stall(id, name, x, look, buy) {
	return {
		id,
		name,
		x,
		y: 110,
		width: 50,
		height: 40,
		walkTo: { x: x + 25, y: 166, dir: 'N' },
		look: g => g.say(look),
		interact: g => g.say(buy)
	};
}

function paintBackground(context, width, height) {
	paintJungle(context, width);
	paintGround(context, width, height);
	for (const [x, color] of [[20, '#e0a020'], [80, '#40a040'], [196, '#4a8ab0'], [250, '#c04040']]) {
		rect(context, x, 104, 50, 6, color);
		dither(context, x, 110, 50, 40, '#8a6a3a', '#7a5a2a', 0.3);
		rect(context, x + 2, 120, 46, 4, '#d0c090');
	}
	rect(context, 140, 140, 40, 18, '#6a5a3a');
}
