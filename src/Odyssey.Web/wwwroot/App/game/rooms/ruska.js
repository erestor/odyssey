import { dither, gradient, rect } from '../../engine/paint.js';

//Ruská, where Ted Johnson walks around all day
export default {
	name: 'Ruská',
	music: 'brno',
	background: paintBackground,
	walkArea: [0, 154, 320, 154, 320, 199, 0, 199],
	scaling: { top: 154, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		map: { x: 30, y: 180, dir: 'E' }
	},
	//Ted walks here, except while he is on the way to Silver's with Marinel
	onEnter: g => {
		const ted = g.actor('ted');
		ted.room = g.flag('tedComing') && !g.flag('knowsDolphine') ? null : 'ruska';
	},
	objects: [
		{
			id: 'map',
			name: 'Brno',
			polygon: [0, 154, 14, 154, 14, 199, 0, 199],
			walkTo: { x: 10, y: 180, dir: 'W' },
			exit: { room: 'brnoMap' }
		},
		{
			id: 'tram',
			name: 'Tram',
			x: 180,
			y: 112,
			width: 120,
			height: 40,
			look: g => g.say('A Brno tram. Red, cream and in no hurry.'),
			interact: g => g.say('I\'d rather walk. Ted does too, apparently, all day.')
		},
		{
			id: 'houses',
			name: 'House fronts',
			polygon: [0, 30, 320, 30, 320, 110, 0, 110],
			look: g => g.say('Grey house fronts. Somebody painted one of them pink, then gave up halfway.')
		}
	]
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 40, ['#8a9ab8', '#a8b4c8']);
	dither(context, 0, 30, width, 124, '#9a9488', '#8a8478', 0.35);
	for (let x = 10; x < width; x += 40) {
		rect(context, x, 46, 16, 20, '#4a5068');
		rect(context, x, 80, 16, 20, '#4a5068');
	}
	rect(context, 0, 30, 60, 124, '#c8909a');
	rect(context, 180, 112, 120, 32, '#c03028');
	rect(context, 180, 120, 120, 8, '#e8d8b0');
	for (let x = 188; x < 296; x += 18)
		rect(context, x, 114, 10, 6, '#3a4a6a');

	rect(context, 0, 150, width, 4, '#6a6a6a');
	gradient(context, 0, 154, width, height - 154, ['#7a7a7a', '#6a6a6a', '#5a5a5a']);
	rect(context, 0, 172, width, 2, '#8a8a8a');
}
