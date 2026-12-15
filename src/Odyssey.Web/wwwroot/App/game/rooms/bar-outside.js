import { dither, gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//the street in front of Peter Lee's bar on Anděl
export default {
	name: 'Peter Lee\'s bar',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S', sound: 'door' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'sign',
			name: 'Sign',
			x: 110,
			y: 50,
			width: 100,
			height: 22,
			draw: paintSign,
			look: g => g.say('A colourful sign. Half the letters light up. The other half are resting.')
		},
		{
			id: 'door',
			name: 'Door',
			x: 148,
			y: 96,
			width: 24,
			height: 60,
			walkTo: { x: 160, y: 172, dir: 'N' },
			look: g => g.say('The door of the bar. It smells of beer from out here.'),
			exit: { room: 'bar', entry: 'door' }
		},
		{
			id: 'houses',
			name: 'Houses',
			x: 0,
			y: 30,
			width: 90,
			height: 120,
			look: g => g.say('Old houses around Anděl. Everybody is at work, except the bar.')
		}
	]
};

//the letters blink one after another, and some never light up
function paintSign(context, time) {
	const lit = Math.floor(time / 400) % 8;
	rect(context, 110, 50, 100, 22, '#2a1a2a');
	for (let i = 0; i < 8; i++)
		rect(context, 116 + i * 11, 56, 8, 10, i % 3 === 2 ? '#5a3a4a' : i <= lit ? ['#e040a0', '#40e0e0', '#e0e040'][i % 3] : '#6a4a5a');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 40, ['#8a9ab8', '#a8b4c8']);
	dither(context, 0, 30, 90, streetFloor - 30, '#c8b898', '#b8a888', 0.3);
	dither(context, 90, 20, 140, streetFloor - 20, '#b89878', '#a88868', 0.3);
	dither(context, 230, 34, 90, streetFloor - 34, '#a8b0a0', '#98a090', 0.3);
	for (let x = 14; x < 80; x += 24) {
		rect(context, x, 50, 12, 16, '#4a5a7a');
		rect(context, x, 90, 12, 16, '#4a5a7a');
	}
	for (let x = 244; x < 310; x += 24) {
		rect(context, x, 56, 12, 16, '#4a5a7a');
		rect(context, x, 96, 12, 16, '#4a5a7a');
	}
	rect(context, 100, 96, 40, 30, '#3a2a2a');
	rect(context, 180, 96, 40, 30, '#3a2a2a');
	rect(context, 148, 96, 24, 60, '#5a3020');
	rect(context, 166, 124, 2, 4, '#c8a848');
	paintPavement(context, width, height);
}
