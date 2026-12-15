import { gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, leaning, paintOn } from '../view.js';

//the front of the school is seen from the foot of its steps, leaning back towards the sky
const front = leaning(-30, 350, streetFloor - 6, 12, 260);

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
			...area(front, 0.45, 0.55, 0, 0.38),
			walkTo: { x: 160, y: 166, dir: 'N' },
			exit: { room: 'schoolCorridor', entry: 'entrance' }
		}
	]
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, streetFloor, ['#6a82b0', '#8a9ab8', '#a8b4c8']);
	paintOn(context, front, 0, 1, 0, 1, '#c8b890', '#b8a880', 0.3);
	paintOn(context, front, 0, 1, 0.95, 1, '#a89870');
	for (let column = 0; column < 10; column++) {
		const along = 0.035 + column * 0.097;
		for (const up of [0.46, 0.7])
			paintOn(context, front, along, along + 0.055, up, up + 0.17, '#4a5a7a');

		if (column < 4 || column > 5)
			paintOn(context, front, along, along + 0.055, 0.14, 0.34, '#4a5a7a');
	}

	//the entrance at the top of the steps
	paintOn(context, front, 0.43, 0.57, 0, 0.44, '#8a6a4a');
	paintOn(context, front, 0.45, 0.55, 0, 0.38, '#5a3a20');
	paintOn(context, front, 0.498, 0.502, 0, 0.38, '#3a2414');
	for (let step = 0; step < 3; step++)
		rect(context, 128 - step * 6, streetFloor - 6 + step * 2, 64 + step * 12, 2, step % 2 ? '#a8a090' : '#b8b0a0');

	paintPavement(context, width, height);
}
