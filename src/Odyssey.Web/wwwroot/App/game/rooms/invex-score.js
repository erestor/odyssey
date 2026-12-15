import { rect, speckle } from '../../engine/paint.js';
import { hallRoom, paintHall, sideExit } from '../invex.js';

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
			x: 60,
			y: 100,
			width: 50,
			height: 30,
			walkTo: { x: 84, y: 158, dir: 'N' },
			look: g => g.say('Sega consoles, with a fight for every controller.'),
			interact: g => g.say('A boy of ten beats me before I sit down.')
		},
		{
			id: 'cdPc',
			name: 'PC with a CD drive',
			x: 130,
			y: 96,
			width: 34,
			height: 34,
			walkTo: { x: 146, y: 158, dir: 'N' },
			look: g => g.say('A PC with a CD drive. Six hundred megabytes on one disc. Who could ever fill that?')
		},
		{
			id: 'issues',
			name: 'Pile of Score',
			x: 180,
			y: 120,
			width: 30,
			height: 20,
			walkTo: { x: 196, y: 158, dir: 'N' },
			look: g => g.say('The new issue of Score. "Excalibur" is not mentioned once. Professional courtesy, I suppose.'),
			interact: g => g.say('They are for subscribers. I am a competitor.')
		},
		{
			id: 'crowd',
			name: 'Crowd',
			x: 90,
			y: 130,
			width: 70,
			height: 20,
			look: g => g.say('Half of Brno came to look at a magazine stand.')
		}
	]
};

function paintBackground(context, width, height) {
	paintHall(context, width, height);
	rect(context, 40, 40, 240, 20, '#c02020');
	rect(context, 60, 100, 50, 30, '#2a2a3a');
	rect(context, 130, 96, 34, 34, '#c8c0b0');
	rect(context, 134, 100, 26, 18, '#204060');
	rect(context, 180, 120, 30, 20, '#e0d040');
	speckle(context, 90, 130, 70, 20, '#4a3a5a', 60, 3);
}
