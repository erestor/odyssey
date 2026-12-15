import { dither, gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//the two shop windows on either side of the door
const windows = [82, 190];

//the street in front of the Vision game shop at Národní třída
export default {
	name: 'Vision',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S', sound: 'shopDoor' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'sign',
			name: 'Sign',
			x: 100,
			y: 50,
			width: 120,
			height: 20,
			look: g => g.say('"VISION. Original games only." They say it like a virtue.')
		},
		...windows.map((x, index) => ({
			id: `window${index + 1}`,
			name: 'Shop window',
			x,
			y: 86,
			width: 48,
			height: 50,
			look: g => g.say('Game boxes in the window. Every price tag is bigger than the box art.')
		})),
		{
			id: 'door',
			name: 'Door',
			x: 148,
			y: 96,
			width: 24,
			height: 60,
			walkTo: { x: 160, y: 172, dir: 'N' },
			look: g => g.say('The door of the Vision shop.'),
			exit: { room: 'vision', entry: 'door' }
		}
	]
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 40, ['#8aa0c0', '#a8b8d0']);
	dither(context, 0, 40, width, streetFloor - 40, '#b0a898', '#a09888', 0.3);

	//the shop front with its sign, two windows of game boxes and the door
	rect(context, 90, 44, 140, 112, '#e8e0d0');
	rect(context, 100, 50, 120, 20, '#2050a0');
	rect(context, 112, 56, 96, 8, '#f0f0f0');
	for (const x of windows) {
		rect(context, x, 86, 48, 50, '#5a7aa0');
		for (let box = 0; box < 4; box++)
			rect(context, x + 4 + box * 11, 104, 9, 28, ['#c03030', '#30a050', '#e0c040', '#3a3a6a'][box]);
	}

	rect(context, 148, 96, 24, 60, '#3a3a44');
	rect(context, 166, 124, 2, 4, '#c8a848');
	paintPavement(context, width, height);
}
