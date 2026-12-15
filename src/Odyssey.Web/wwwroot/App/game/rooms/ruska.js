import { gradient, polygon, rect } from '../../engine/paint.js';
import { paintOn, plane } from '../view.js';

//the street is seen down the tram tracks: the house fronts on both sides run away to where the trams come from
const left = plane(0, 154, 170, 176, 104, 34),
	right = plane(320, 150, 160, 226, 104, 34),
	every = 26000;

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
			x: 176,
			y: 66,
			width: 52,
			height: 76,
			draw: paintTram,
			look: g => g.say('A Brno tram. Red, cream and in no hurry.'),
			interact: g => g.say('I\'d rather walk. Ted does too, apparently, all day.')
		},
		{
			id: 'houses',
			name: 'House fronts',
			polygon: [0, 0, 176, 70, 176, 104, 0, 146],
			look: g => g.say('Grey house fronts. Somebody painted one of them pink, then gave up halfway.')
		}
	]
};

//a tram comes out of the distance, waits at the stop and is gone until the next one
function paintTram(context, time) {
	const round = time % every / every;
	if (round > 0.85)
		return;

	const near = Math.min(1, round / 0.6),
		wide = Math.round(12 + 26 * near),
		tall = Math.round(14 + 32 * near),
		x = Math.round(201 - near * 6 - wide / 2),
		y = Math.round(106 + 34 * near) - tall;

	rect(context, x, y, wide, tall, '#c03028');
	rect(context, x, y + Math.round(tall * 0.5), wide, Math.ceil(tall * 0.16), '#e8d8b0');
	rect(context, x + 2, y + Math.round(tall * 0.14), wide - 4, Math.round(tall * 0.3), '#3a4a6a');
	rect(context, x + Math.floor(wide / 2), y - Math.round(tall * 0.3), 1, Math.round(tall * 0.3), '#2a2a2a');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 154, ['#8a9ab8', '#a8b4c8', '#c8d0d8']);

	//the road with the tracks and the wire above them
	polygon(context, [...left(1), ...right(1), ...right(0), 320, 154, 0, 154], '#6a6a6a');
	polygon(context, [196, 104, 198, 104, 176, 154, 170, 154], '#9a9a9a');
	polygon(context, [204, 104, 206, 104, 226, 154, 220, 154], '#9a9a9a');
	polygon(context, [200, 70, 201, 70, 190, 0, 186, 0], '#3a3a3a');

	//the house fronts, the nearest one on the left pink
	for (const side of [left, right]) {
		paintOn(context, side, 0, 1, 0, 1, '#9a9488', '#8a8478', 0.35);
		for (let along = 0.06; along < 0.95; along += 0.12) {
			paintOn(context, side, along, along + 0.06, 0.34, 0.48, '#4a5068');
			paintOn(context, side, along, along + 0.06, 0.6, 0.74, '#4a5068');
		}
	}

	paintOn(context, left, 0, 0.26, 0, 1, '#c8909a');
	paintOn(context, left, 0.06, 0.18, 0.34, 0.48, '#4a5068');
	paintOn(context, left, 0.06, 0.18, 0.6, 0.74, '#4a5068');
	gradient(context, 0, 154, width, height - 154, ['#7a7a7a', '#6a6a6a', '#5a5a5a']);
	rect(context, 0, 172, width, 2, '#8a8a8a');
}
