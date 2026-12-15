import { dither, gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//the street in front of the Video-Boss rental in the centre of Brno
export default {
	name: 'Video-Boss',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S', sound: 'shopDoor' }
	},
	objects: [
		sideExit('map', 'Brno', 'left'),
		{
			id: 'sign',
			name: 'Sign',
			x: 100,
			y: 50,
			width: 120,
			height: 20,
			look: g => g.say('"VIDEO-BOSS". The O is a film reel. Somebody was proud of that.')
		},
		{
			id: 'posters',
			name: 'Film posters',
			x: 196,
			y: 86,
			width: 40,
			height: 50,
			look: g => g.say('Posters in the window. Explosions, spaceships, and a man in sunglasses standing in the rain.')
		},
		{
			id: 'door',
			name: 'Door',
			x: 148,
			y: 96,
			width: 24,
			height: 60,
			walkTo: { x: 160, y: 172, dir: 'N' },
			look: g => g.say('The door of the rental. "Rewind before returning."'),
			exit: { room: 'videoBoss', entry: 'door' }
		}
	]
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 40, ['#8aa0c0', '#a8b8d0']);
	dither(context, 0, 40, width, streetFloor - 40, '#b8a888', '#a89878', 0.3);

	//the shop front with its sign, the poster window and the door
	rect(context, 90, 44, 140, 112, '#3a3a4a');
	rect(context, 100, 50, 120, 20, '#1a1a2a');
	rect(context, 108, 56, 104, 8, '#e04040');
	rect(context, 146, 54, 12, 12, '#e0c040');
	rect(context, 150, 58, 4, 4, '#1a1a2a');
	rect(context, 196, 86, 40, 50, '#5a7aa0');
	rect(context, 199, 89, 10, 44, '#c03030');
	rect(context, 211, 89, 10, 44, '#30a050');
	rect(context, 223, 89, 10, 44, '#3a3a6a');
	rect(context, 100, 86, 40, 50, '#5a7aa0');
	rect(context, 148, 96, 24, 60, '#2a2a34');
	rect(context, 166, 124, 2, 4, '#c8a848');
	paintPavement(context, width, height);
}
