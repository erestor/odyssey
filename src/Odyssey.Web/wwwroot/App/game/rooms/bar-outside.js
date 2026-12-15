import { gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, paintOn, plane } from '../view.js';

//the bar is seen from its corner: its front runs away to the right, the houses of the lane to the left
const front = plane(60, streetFloor, 140, 330, 146, 84),
	lane = plane(60, streetFloor, 140, -60, 146, 90);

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
			...area(front, 0.326, 0.415, 0, 0.44),
			walkTo: { x: 160, y: 172, dir: 'N' },
			look: g => g.say('The door of the bar. It smells of beer from out here.'),
			exit: { room: 'bar', entry: 'door' }
		},
		{
			id: 'houses',
			name: 'Houses',
			x: 0,
			y: 20,
			width: 60,
			height: 130,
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
	gradient(context, 0, 0, width, streetFloor, ['#8a9ab8', '#a8b4c8', '#c0c8d0']);
	paintOn(context, lane, 0, 1, 0, 1, '#c8b898', '#b8a888', 0.3);
	paintOn(context, front, 0, 0.72, 0, 1, '#b89878', '#a88868', 0.3);
	paintOn(context, front, 0.72, 1, 0, 0.92, '#a8b0a0', '#98a090', 0.3);
	for (let along = 0.08; along < 0.5; along += 0.2) {
		paintOn(context, lane, along, along + 0.1, 0.36, 0.5, '#4a5a7a');
		paintOn(context, lane, along, along + 0.1, 0.64, 0.78, '#4a5a7a');
	}

	for (let along = 0.06; along < 0.98; along += 0.115) {
		paintOn(context, front, along, along + 0.05, 0.64, 0.78, '#4a5a7a');
		if (along > 0.72)
			paintOn(context, front, along, along + 0.05, 0.3, 0.44, '#4a5a7a');
	}

	paintOn(context, front, 0.13, 0.29, 0.22, 0.44, '#3a2a2a');
	paintOn(context, front, 0.45, 0.61, 0.22, 0.44, '#3a2a2a');
	paintOn(context, front, 0.326, 0.415, 0, 0.44, '#5a3020');
	paintOn(context, front, 0.39, 0.4, 0.2, 0.23, '#c8a848');
	paintPavement(context, width, height);
}
