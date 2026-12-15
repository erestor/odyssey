import { dither, gradient, polygon, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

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
			x: 100,
			y: 40,
			width: 150,
			height: 50,
			look: g => g.say('An ordinary family house. A garden gnome, a satellite dish, and adventure posters in the upstairs window.')
		},
		{
			id: 'door',
			name: 'Door',
			x: 164,
			y: 100,
			width: 24,
			height: 56,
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
			x: 194,
			y: 120,
			width: 6,
			height: 8,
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
	polygon(context, [92, 44, 175, 10, 258, 44], '#8a3a2a');
	dither(context, 100, 44, 150, 112, '#e0d4b8', '#d0c4a8', 0.25);
	rect(context, 120, 56, 26, 22, '#4a6a8a');
	rect(context, 204, 56, 26, 22, '#4a6a8a');
	rect(context, 207, 59, 8, 14, '#c040a0');
	rect(context, 217, 59, 10, 14, '#40a0c0');
	rect(context, 120, 104, 26, 22, '#4a6a8a');
	rect(context, 164, 100, 24, 56, '#6a4a2a');
	rect(context, 182, 126, 2, 4, '#c8a848');
	rect(context, 194, 120, 6, 8, '#d8d0c0');
	rect(context, 196, 123, 2, 2, '#c02020');
	rect(context, 236, 20, 2, 12, '#6a6a6a');
	polygon(context, [228, 16, 244, 22, 232, 28], '#d0d0d8');
	polygon(context, [64, 146, 68, 134, 72, 146], '#c02020');
	rect(context, 65, 146, 6, 8, '#3060c0');
	rect(context, 66, 140, 4, 3, '#f0c8a0');
	rect(context, 0, 150, width, 6, '#8a8a7a');
	paintPavement(context, width, height);
}
