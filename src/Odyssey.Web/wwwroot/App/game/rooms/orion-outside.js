import { gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, paintOn, plane } from '../view.js';

//the two glass buildings stand along the street, one behind the other
const front = plane(20, streetFloor, 120, 320, 146, 70),
	buildings = [[0.02, 0.46, 0.213, '#1a2a5a', '#e0c040'], [0.54, 0.98, 0.68, '#2a5a2a', '#e0e0e0']];

//two single-storey glass buildings by Náměstí Republiky: Orion Systems and the stock exchange
export default {
	name: 'Orion Systems',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		orion: { x: 96, y: 172, dir: 'S', sound: 'door' },
		exchange: { x: 236, y: 172, dir: 'S', sound: 'door' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'orion',
			name: 'Orion Systems',
			...area(front, 0.213, 0.293, 0, 0.42),
			walkTo: { x: 96, y: 170, dir: 'N' },
			look: g => g.say('Orion Systems. They make simulators. The glass is so clean you can see they don\'t want visitors.'),
			exit: { room: 'orion', entry: 'door' }
		},
		{
			id: 'exchange',
			name: 'Stock exchange',
			...area(front, 0.68, 0.76, 0, 0.42),
			walkTo: { x: 236, y: 170, dir: 'N' },
			look: g => g.say('The stock exchange. People go in with money and come out with opinions.'),
			interact: g => g.flag('rippedPillow') ? g.goTo('exchange', 'door') : g.say('I have nothing to invest. Yet.')
		}
	]
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, streetFloor, ['#8ab0d8', '#b8d0e8', '#c8d8e0']);
	rect(context, 0, 146, width, streetFloor - 146, '#989890');
	for (const [from, to, door, sign, letters] of buildings) {
		paintOn(context, front, from, to, 0, 1, '#4a7a9a');
		paintOn(context, front, from, to, 0.96, 1, '#c8c8c8');
		for (let pane = from + 0.02; pane < to - 0.03; pane += 0.05)
			paintOn(context, front, pane, pane + 0.035, 0.5, 0.92, '#7ab0d0');

		paintOn(context, front, from + 0.1, from + 0.32, 1.02, 1.12, sign);
		paintOn(context, front, from + 0.12, from + 0.3, 1.05, 1.09, letters);
		paintOn(context, front, door, door + 0.08, 0, 0.42, '#a0d0e8');
		paintOn(context, front, door + 0.037, door + 0.043, 0, 0.42, '#c8c8c8');
	}

	paintPavement(context, width, height);
}
