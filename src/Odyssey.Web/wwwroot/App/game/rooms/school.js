import { dither, ellipse, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, lettering, paintOn, plane } from '../view.js';

//the entrance is seen from the pavement to its left: a brick porch under a concrete canopy, running away to the right,
//with the statue in front of its near pier
const porch = plane(70, streetFloor, 104, 236, 148, 80),
	slope = 16 / 166;


//the grammar school on Slovanské náměstí, from outside
export default {
	name: 'Grammar school',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		square: { x: 30, y: 182, dir: 'E' },
		corridor: { x: 166, y: 172, dir: 'S', sound: 'door' }
	},
	objects: [
		sideExit('square', 'Slovanské náměstí', 'left', 'square', 'school'),
		{
			id: 'entrance',
			name: 'Entrance',
			...area(porch, 0.45, 0.71, 0, 0.66),
			walkTo: { x: 166, y: 166, dir: 'N' },
			exit: { room: 'schoolCorridor', entry: 'entrance' }
		}
	]
};

function paintBackground(context, width, height) {
	//the cream wing on the left with its window and drainpipe, and the pink wing on the right over a stone base
	dither(context, 0, 0, 200, streetFloor, '#e4dcc4', '#d8d0b8', 0.3);
	rect(context, 0, 130, 66, streetFloor - 130, '#8a8a88');
	rect(context, 4, 56, 46, 60, '#f0ece0');
	rect(context, 8, 60, 38, 52, '#5a6a7a');
	rect(context, 26, 60, 2, 52, '#f0ece0');
	rect(context, 8, 84, 38, 2, '#f0ece0');
	rect(context, 108, 0, 70, 30, '#f0ece0');
	for (let x = 112; x < 174; x += 22)
		rect(context, x, 0, 18, 26, '#5a6a7a');

	dither(context, 196, 0, 124, streetFloor, '#e6c0b6', '#dcb4aa', 0.3);
	rect(context, 284, 6, 20, 84, '#b0a8a4');
	for (let y = 10; y < 86; y += 20)
		rect(context, 287, y, 14, 16, '#5a6a7a');

	rect(context, 232, 100, 88, 5, '#a4a4a2');
	dither(context, 236, 105, 84, streetFloor - 105, '#8a8a8c', '#7e7e80', 0.3);
	rect(context, 62, 0, 4, streetFloor, '#7a7a78');

	//the porch of brick, the doors deep inside it and the plaque
	paintOn(context, porch, 0, 1, 0, 1, '#b8763a', '#a4642c', 0.4);
	paintOn(context, porch, 0, 0.4, 0, 0.1, '#8a8a88');
	paintOn(context, porch, 0.42, 0.74, 0, 0.8, '#2e2218');
	paintOn(context, porch, 0.47, 0.69, 0, 0.66, '#8a5426');
	paintOn(context, porch, 0.49, 0.57, 0.16, 0.6, '#4a5858');
	paintOn(context, porch, 0.59, 0.67, 0.16, 0.6, '#4a5858');
	paintOn(context, porch, 0.577, 0.583, 0, 0.66, '#4a2c12');
	paintOn(context, porch, 0.47, 0.69, 0.66, 0.74, '#5a4a3a');
	paintOn(context, porch, 0.84, 0.91, 0.42, 0.54, '#5a5a58');

	//the canopy with the name of the school on its edge
	paintOn(context, porch, -0.06, 1, 0.92, 1, '#5e564c');
	paintOn(context, porch, -0.14, 1.03, 1, 1.17, '#b4b2aa');
	paintOn(context, porch, -0.14, 1.03, 1.16, 1.18, '#d0cec6');
	lettering(context, 'GYMNAZIUM', 128, 32, '#3a3a38', slope);

	//the steps, and the statue of a woman with a book on her pedestal
	for (let step = 0; step < 4; step++)
		rect(context, 136 - step * 5, 148 + step * 2, 64 + step * 8, 2, step % 2 ? '#a8a6a0' : '#bcbab2');

	rect(context, 84, 134, 28, streetFloor - 134, '#a4a29a');
	rect(context, 82, 132, 32, 3, '#b4b2aa');
	rect(context, 91, 82, 15, 50, '#b8b6ae');
	rect(context, 89, 124, 19, 8, '#b8b6ae');
	rect(context, 89, 78, 19, 8, '#b8b6ae');
	ellipse(context, 98, 70, 5, 6, '#b8b6ae');
	rect(context, 93, 63, 10, 3, '#a09e96');
	rect(context, 88, 90, 7, 11, '#a09e96');
	for (const x of [94, 99, 103])
		rect(context, x, 96, 1, 34, '#a09e96');

	rect(context, 104, 80, 3, 52, '#9a988e');
	paintPavement(context, width, height);
}
