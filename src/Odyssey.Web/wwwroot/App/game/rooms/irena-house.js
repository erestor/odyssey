import { dither, gradient, polygon, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, leaning, paintOn } from '../view.js';

//the house is seen from the gate, up to the window Irena calls from
const front = leaning(100, 250, streetFloor, 30, 420, 175);

//Irena's family house by Skalka: ring, and she calls down that it's open
export default {
	name: 'Irena\'s house',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 176, y: 172, dir: 'S', sound: 'door' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'house',
			name: 'Family house',
			x: 112,
			y: 24,
			width: 126,
			height: 56,
			look: g => g.say('An ordinary family house. A garden gnome, a satellite dish, and adventure posters in the upstairs window.')
		},
		{
			id: 'door',
			name: 'Door',
			...area(front, 0.427, 0.587, 0, 0.444),
			walkTo: { x: 176, y: 172, dir: 'N' },
			look: g => g.say('The front door.'),
			interact: async g => {
				if (!g.flag('irenaOpen')) {
					g.sound('locked');
					await g.say('Locked. There is a bell.');
					return;
				}

				await g.goTo('irenaRoom', 'door');
			}
		},
		{
			id: 'bell',
			name: 'Bell',
			...area(front, 0.627, 0.667, 0.222, 0.286),
			walkTo: { x: 194, y: 172, dir: 'N' },
			look: g => g.say('A bell. No name on it.'),
			interact: ring
		}
	]
};

async function ring(g) {
	g.sound('doorbell');
	await g.say('(ring)');
	await g.wait(800);
	await g.say('irena', 'It\'s open! Upstairs, the door with the posters!');
	g.setFlag('irenaOpen');
	await g.goTo('irenaRoom', 'door');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 80, ['#90a8c8', '#b8c8d8']);
	dither(context, 0, 80, width, streetFloor - 80, '#6a9a4a', '#5a8a3a', 0.3);

	//the house with its roof, windows, dish and gnome
	paintOn(context, front, 0, 1, 0, 1, '#e0d4b8', '#d0c4a8', 0.25);
	polygon(context, [...front(-0.06, 1), 175, 0, ...front(1.06, 1)], '#8a3a2a');
	paintOn(context, front, 0.133, 0.307, 0.62, 0.79, '#4a6a8a');
	paintOn(context, front, 0.693, 0.867, 0.62, 0.79, '#4a6a8a');
	paintOn(context, front, 0.713, 0.767, 0.65, 0.77, '#c040a0');
	paintOn(context, front, 0.78, 0.847, 0.65, 0.77, '#40a0c0');
	paintOn(context, front, 0.133, 0.307, 0.24, 0.41, '#4a6a8a');
	paintOn(context, front, 0.427, 0.587, 0, 0.444, '#6a4a2a');
	paintOn(context, front, 0.547, 0.56, 0.2, 0.24, '#c8a848');
	paintOn(context, front, 0.627, 0.667, 0.222, 0.286, '#d8d0c0');
	paintOn(context, front, 0.64, 0.653, 0.25, 0.265, '#c02020');
	rect(context, 222, 8, 2, 12, '#6a6a6a');
	polygon(context, [214, 4, 230, 10, 218, 16], '#d0d0d8');
	polygon(context, [64, 146, 68, 134, 72, 146], '#c02020');
	rect(context, 65, 146, 6, 8, '#3060c0');
	rect(context, 66, 140, 4, 3, '#f0c8a0');
	rect(context, 0, 150, 100, 6, '#8a8a7a');
	rect(context, 250, 150, 70, 6, '#8a8a7a');
	paintPavement(context, width, height);
}
