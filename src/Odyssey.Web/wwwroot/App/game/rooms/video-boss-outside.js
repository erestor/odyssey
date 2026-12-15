import { dither, gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, plane, paintOn } from '../view.js';

//the shop front is seen at three quarters, running away to the right
const front = plane(40, streetFloor, 126, 280, 146, 90);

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
			...area(front, 0.08, 0.92, 0.76, 0.94),
			look: g => g.say('"VIDEO-BOSS". The O is a film reel. Somebody was proud of that.')
		},
		{
			id: 'posters',
			name: 'Film posters',
			...area(front, 0.64, 0.92, 0.16, 0.62),
			look: g => g.say('Posters in the window. Explosions, spaceships, and a man in sunglasses standing in the rain.')
		},
		{
			id: 'door',
			name: 'Door',
			...area(front, 0.43, 0.57, 0, 0.54),
			walkTo: { x: 160, y: 172, dir: 'N' },
			look: g => g.say('The door of the rental. "Rewind before returning."'),
			exit: { room: 'videoBoss', entry: 'door' }
		}
	]
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, streetFloor, ['#8aa0c0', '#a8b8d0', '#c0c8d8']);
	dither(context, 0, 30, width, streetFloor - 44, '#b8a888', '#a89878', 0.3);
	rect(context, 0, 142, width, streetFloor - 142, '#848484');

	//the shop front with its sign, the windows with the posters and the door
	paintOn(context, front, 0, 1, 0, 1, '#3a3a4a');
	paintOn(context, front, 0.08, 0.92, 0.76, 0.94, '#1a1a2a');
	paintOn(context, front, 0.14, 0.86, 0.81, 0.89, '#e04040');
	paintOn(context, front, 0.47, 0.53, 0.79, 0.91, '#e0c040');
	paintOn(context, front, 0.49, 0.51, 0.83, 0.87, '#1a1a2a');
	for (const along of [0.08, 0.64])
		paintOn(context, front, along, along + 0.28, 0.16, 0.62, '#5a7aa0');

	paintOn(context, front, 0.66, 0.73, 0.19, 0.59, '#c03030');
	paintOn(context, front, 0.745, 0.815, 0.19, 0.59, '#30a050');
	paintOn(context, front, 0.83, 0.9, 0.19, 0.59, '#3a3a6a');
	paintOn(context, front, 0.43, 0.57, 0, 0.54, '#2a2a34');
	paintOn(context, front, 0.54, 0.55, 0.24, 0.28, '#c8a848');
	paintPavement(context, width, height);
}
