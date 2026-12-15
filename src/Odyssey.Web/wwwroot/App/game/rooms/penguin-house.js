import { dither, ellipse, gradient, polygon, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//Penguin's house at Nové Butovice, shaped like a penguin and surrounded by model planes
export default {
	name: 'Penguin\'s house',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 170, y: 172, dir: 'S', sound: 'door' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'house',
			name: 'Penguin-shaped house',
			x: 120,
			y: 20,
			width: 100,
			height: 80,
			look: g => g.say('A house shaped like a penguin. The beak is the porch. I hope the architect was paid in fish.')
		},
		{
			id: 'planes',
			name: 'Model planes',
			x: 230,
			y: 96,
			width: 80,
			height: 50,
			look: g => g.say('Model planes, all over the garden. Every one of them flown, at least on a computer.'),
			interact: g => g.say('I\'m not touching those. Somebody counts them.')
		},
		{
			id: 'door',
			name: 'Door',
			x: 158,
			y: 112,
			width: 24,
			height: 44,
			walkTo: { x: 170, y: 172, dir: 'N' },
			look: g => g.say('A door in the penguin\'s belly.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. There is a bell.');
			}
		},
		{
			id: 'bell',
			name: 'Bell',
			x: 188,
			y: 124,
			width: 6,
			height: 8,
			walkTo: { x: 188, y: 172, dir: 'N' },
			look: g => g.say('A bell shaped like a fish.'),
			interact: ring
		}
	]
};

async function ring(g) {
	g.sound('doorbell');
	await g.say('(ring)');
	await g.wait(800);
	await g.say('penguin', g.flag('penguinDone') ? 'It\'s open! Mind the planes.' : 'It\'s open! If it\'s about planes.');
	await g.goTo('penguinInside', 'door');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 80, ['#90b0d8', '#c0d4e8']);
	dither(context, 0, 80, width, streetFloor - 80, '#6a9a4a', '#5a8a3a', 0.3);

	//the penguin: black body, white belly, eyes for windows, the beak over the door, and its feet
	ellipse(context, 170, 90, 52, 70, '#1a1a22');
	ellipse(context, 170, 108, 34, 50, '#f0f0f0');
	rect(context, 148, 46, 10, 8, '#8ab0d8');
	rect(context, 182, 46, 10, 8, '#8ab0d8');
	polygon(context, [156, 66, 184, 66, 170, 84], '#e8a020');
	rect(context, 158, 112, 24, 44, '#3a3a5a');
	rect(context, 176, 132, 2, 4, '#c8a848');
	rect(context, 188, 124, 6, 8, '#d8d0c0');
	rect(context, 190, 127, 2, 2, '#3060c0');
	rect(context, 130, 152, 24, 6, '#e8a020');
	rect(context, 186, 152, 24, 6, '#e8a020');

	//the model planes on poles
	for (const [x, y] of [[240, 110], [270, 100], [296, 118], [250, 132], [284, 140]]) {
		rect(context, x, y + 4, 1, 156 - y - 4, '#5a5a5a');
		rect(context, x - 6, y, 13, 2, '#c8c8d0');
		rect(context, x - 1, y - 3, 3, 8, '#c8c8d0');
		rect(context, x - 3, y + 5, 7, 1, '#a0a0a8');
	}

	paintPavement(context, width, height);
}
