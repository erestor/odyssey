import { gradient } from '../../engine/paint.js';
import { area, leaning, paintOn } from '../view.js';

//the block is seen from its entrance, up its face
const front = leaning(30, 290, 156, -30, 300);

//the block of flats where Silver lives
export default {
	name: 'Silver\'s block of flats',
	music: 'brno',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S' }
	},
	onEnter: async (g, { entry }) => {
		const ted = g.actor('ted');
		if (g.flag('tedComing') && !g.flag('knowsDolphine')) {
			ted.room = 'silverBlock';
			ted.x = g.player.x + 24;
			ted.y = g.player.y;
			ted.face(g.player);
			if (entry === 'map')
				await g.say('ted', 'Silver with LucasArts games. This I have to see.');
		}
	},
	objects: [
		{
			id: 'map',
			name: 'Brno',
			polygon: [0, 156, 14, 156, 14, 199, 0, 199],
			walkTo: { x: 10, y: 182, dir: 'W' },
			exit: { room: 'brnoMap' }
		},
		{
			id: 'entrance',
			name: 'Entrance',
			...area(front, 0.445, 0.555, 0, 0.22),
			walkTo: { x: 160, y: 166, dir: 'N' },
			look: g => g.say('The entrance of a prefab block. Twelve floors of identical windows.'),
			exit: { room: 'silverDoor' }
		},
		{
			id: 'doorbells',
			name: 'Doorbells',
			...area(front, 0.57, 0.61, 0.07, 0.18),
			walkTo: { x: 182, y: 166, dir: 'N' },
			look: g => g.say('Forty doorbells. One of them says "Silver".'),
			interact: g => g.say('The door downstairs is open anyway. Silver\'s flat is upstairs.')
		}
	]
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 156, ['#6a82b0', '#8a9ab8', '#c8ccd0']);
	paintOn(context, front, 0, 1, 0, 1, '#b8b4a8', '#a8a498', 0.3);
	for (let floor = 0; floor < 8; floor++) {
		for (let column = 0; column < 10; column++)
			paintOn(context, front, 0.04 + column * 0.095, 0.1 + column * 0.095, 0.3 + floor * 0.09, 0.35 + floor * 0.09, '#4a5a7a');
	}

	paintOn(context, front, 0.445, 0.555, 0, 0.22, '#5a4a3a');
	paintOn(context, front, 0.57, 0.61, 0.07, 0.18, '#c8c8c0');
	gradient(context, 0, 156, width, height - 156, ['#7a7a7a', '#6a6a6a', '#5a5a5a']);
}
