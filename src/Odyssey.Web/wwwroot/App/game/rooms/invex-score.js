import { dither, gradient, rect, seeded, speckle } from '../../engine/paint.js';
import { hallFloor, hallRoom, sideExit } from '../invex.js';
import { area, paintFigure, paintOn, plane } from '../view.js';

//the stand is seen from a little above, as one of many in the hall: its back wall runs away to the right
const back = plane(34, 146, 80, 262, 136, 60),
	stands = [[6, '#3060c0'], [52, '#30a050'], [96, '#c0a030'], [142, '#8a3a8a'], [190, '#3a8a8a'], [236, '#c06030'], [282, '#5a5a9a']];

//pavilion Sigma: the Score magazine stand, open in both acts
export default {
	name: 'Score stand',
	music: 'invex',
	...hallRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 180, dir: 'E' },
		exhibition: { x: 290, y: 180, dir: 'W' }
	},
	objects: [
		sideExit('map', 'Invex', 'left', 'invexMap'),
		sideExit('exhibition', 'History of computers', 'right', 'invexHistory', 'score'),
		{
			id: 'consoles',
			name: 'Sega consoles',
			...area(back, 0.1, 0.34, 0.12, 0.5),
			walkTo: { x: 84, y: 158, dir: 'N' },
			look: g => g.say('Sega consoles, with a fight for every controller.'),
			interact: g => g.say('A boy of ten beats me before I sit down.')
		},
		{
			id: 'cdPc',
			name: 'PC with a CD drive',
			...area(back, 0.42, 0.57, 0.14, 0.58),
			walkTo: { x: 146, y: 158, dir: 'N' },
			look: g => g.say('A PC with a CD drive. Six hundred megabytes on one disc. Who could ever fill that?')
		},
		{
			id: 'issues',
			name: 'Pile of Score',
			...area(back, 0.66, 0.8, 0, 0.3),
			walkTo: { x: 196, y: 158, dir: 'N' },
			look: g => g.say('The new issue of Score. "Excalibur" is not mentioned once. Professional courtesy, I suppose.'),
			interact: g => g.say('They are for subscribers. I am a competitor.')
		},
		{
			id: 'crowd',
			name: 'Crowd',
			x: 60,
			y: 104,
			width: 250,
			height: 18,
			look: g => g.say('Half of Brno came to look at a magazine stand.')
		}
	]
};

function paintBackground(context, width, height) {
	const random = seeded(4);
	gradient(context, 0, 0, width, 20, ['#5a5a6a', '#7a7a8a']);
	dither(context, 0, 20, width, 76, '#b8bcc8', '#a8acb8', 0.25);
	for (let x = 0; x < width; x += 40)
		rect(context, x, 0, 2, 20, '#4a4a5a');

	//the other stands at the far side of the hall, and the visitors passing between them and Score
	dither(context, 0, 96, width, height - 96, '#8a8478', '#7a7468', 0.35);
	for (const [x, colour] of stands) {
		rect(context, x, 72, 36, 28, '#d0d0d8');
		rect(context, x, 66, 36, 7, colour);
		rect(context, x + 6, 86, 24, 14, '#6a6a78');
	}

	for (let x = 8; x < width; x += 9)
		paintFigure(context, x + Math.floor(random() * 6), 106 + Math.floor(random() * 14), 14, random() > 0.5 ? '#4a3a5a' : '#6a5a3a');

	//the Score stand with its sign, the consoles, the PC with the CD drive and the pile of magazines
	paintOn(context, back, 0, 1, 0, 1, '#e8e4d8', '#d8d4c8', 0.3);
	paintOn(context, back, 0.04, 0.96, 0.74, 0.96, '#c02020');
	paintOn(context, back, 0.06, 0.38, 0, 0.12, '#5a3a2a');
	paintOn(context, back, 0.1, 0.34, 0.12, 0.5, '#2a2a3a');
	paintOn(context, back, 0.13, 0.31, 0.24, 0.46, '#3a6ac0');
	paintOn(context, back, 0.42, 0.57, 0.14, 0.58, '#c8c0b0');
	paintOn(context, back, 0.44, 0.55, 0.34, 0.54, '#204060');
	paintOn(context, back, 0.66, 0.8, 0, 0.3, '#e0d040');
	speckle(context, 208, 118, 30, 22, '#c02020', 40, 3);
	rect(context, 0, hallFloor - 4, width, 4, '#7a7468');
}
