import { dither, ellipse, gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//Fuk's bunker by Českomoravská, a concrete hump in the grass with an aerial on top
export default {
	name: 'Fuk\'s bunker',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S', sound: 'steelDoor' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'bunker',
			name: 'Bunker',
			x: 80,
			y: 60,
			width: 160,
			height: 40,
			look: g => g.say('A concrete bunker with an aerial. Built for the end of the world, used for films.')
		},
		{
			id: 'door',
			name: 'Steel door',
			x: 146,
			y: 104,
			width: 28,
			height: 52,
			walkTo: { x: 160, y: 172, dir: 'N' },
			look: g => g.say('A steel door, ajar. A cable runs through the gap. And a film soundtrack.'),
			exit: { room: 'fukInside', entry: 'door' }
		}
	]
};

function paintBackground(context, width, height) {
	//seen from low in the grass, so the hump and its aerial stand against the sky
	gradient(context, 0, 0, width, 124, ['#8a98a8', '#a8b4c0', '#c0c8cc']);
	dither(context, 0, 124, width, streetFloor - 124, '#5a7a3a', '#4a6a2a', 0.3);

	//the hump of concrete, the aerial and the door
	ellipse(context, 160, 156, 112, 104, '#7a7a72', '#6a6a62', 0.3);
	dither(context, 40, 150, 240, 6, '#5a7a3a', '#4a6a2a', 0.3);
	rect(context, 196, 14, 2, 46, '#4a4a4a');
	rect(context, 188, 18, 18, 2, '#4a4a4a');
	rect(context, 190, 26, 14, 2, '#4a4a4a');
	rect(context, 146, 104, 28, 52, '#4a4a50');
	rect(context, 172, 104, 2, 52, '#1a1a1a');
	rect(context, 150, 128, 4, 4, '#8a8a8a');
	rect(context, 172, 150, 40, 1, '#1a1a1a');
	paintPavement(context, width, height);
}
