import { dither, gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//the grammar school on Slovanské náměstí, from outside
export default {
	name: 'Grammar school',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		square: { x: 30, y: 182, dir: 'E' },
		corridor: { x: 160, y: 172, dir: 'S', sound: 'door' }
	},
	objects: [
		sideExit('square', 'Slovanské náměstí', 'left', 'square', 'school'),
		{
			id: 'entrance',
			name: 'Entrance',
			x: 144,
			y: 100,
			width: 32,
			height: 56,
			walkTo: { x: 160, y: 166, dir: 'N' },
			look: g => g.say('The school entrance. It still smells of floor polish and fear of exams.'),
			exit: { room: 'schoolCorridor', entry: 'entrance' }
		}
	]
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 40, ['#8a9ab8', '#a8b4c8']);
	dither(context, 0, 20, width, streetFloor - 20, '#c8b890', '#b8a880', 0.3);
	for (let y = 30; y < 90; y += 28) {
		for (let x = 12; x < width; x += 30)
			rect(context, x, y, 14, 18, '#4a5a7a');
	}
	rect(context, 134, 92, 52, 8, '#8a6a4a');
	rect(context, 144, 100, 32, 56, '#5a3a20');
	paintPavement(context, width, height);
}
