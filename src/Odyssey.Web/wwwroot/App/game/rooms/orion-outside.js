import { dither, gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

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
			x: 84,
			y: 112,
			width: 24,
			height: 44,
			walkTo: { x: 96, y: 170, dir: 'N' },
			look: g => g.say('Orion Systems. They make simulators. The glass is so clean you can see they don\'t want visitors.'),
			exit: { room: 'orion', entry: 'door' }
		},
		{
			id: 'exchange',
			name: 'Stock exchange',
			x: 224,
			y: 112,
			width: 24,
			height: 44,
			walkTo: { x: 236, y: 170, dir: 'N' },
			look: g => g.say('The stock exchange. People go in with money and come out with opinions.'),
			interact: g => g.flag('rippedPillow') ? g.goTo('exchange', 'door') : g.say('I have nothing to invest. Yet.')
		}
	]
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 90, ['#8ab0d8', '#b8d0e8']);
	dither(context, 0, 90, width, streetFloor - 90, '#a8a8a0', '#989890', 0.3);

	//the glass buildings with their signs and doors
	for (const x of [30, 170]) {
		rect(context, x, 70, 120, 86, '#4a7a9a');
		for (let pane = x + 6; pane < x + 110; pane += 14)
			rect(context, pane, 74, 10, 34, '#7ab0d0');

		rect(context, x, 66, 120, 4, '#c8c8c8');
	}

	rect(context, 60, 56, 60, 10, '#1a2a5a');
	rect(context, 64, 59, 52, 4, '#e0c040');
	rect(context, 200, 56, 60, 10, '#2a5a2a');
	rect(context, 204, 59, 52, 4, '#e0e0e0');
	rect(context, 84, 112, 24, 44, '#a0d0e8');
	rect(context, 95, 112, 2, 44, '#c8c8c8');
	rect(context, 224, 112, 24, 44, '#a0d0e8');
	rect(context, 235, 112, 2, 44, '#c8c8c8');
	paintPavement(context, width, height);
}
