import { dither, gradient, rect } from '../../engine/paint.js';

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
			x: 146,
			y: 116,
			width: 28,
			height: 40,
			walkTo: { x: 160, y: 166, dir: 'N' },
			look: g => g.say('The entrance of a prefab block. Twelve floors of identical windows.'),
			exit: { room: 'silverDoor' }
		},
		{
			id: 'doorbells',
			name: 'Doorbells',
			x: 178,
			y: 124,
			width: 10,
			height: 20,
			walkTo: { x: 182, y: 166, dir: 'N' },
			look: g => g.say('Forty doorbells. One of them says "Silver".'),
			interact: g => g.say('The door downstairs is open anyway. Silver\'s flat is upstairs.')
		}
	]
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 156, ['#8a9ab8', '#b0bccc', '#c8ccd0']);
	dither(context, 40, 0, 240, 156, '#b8b4a8', '#a8a498', 0.3);
	for (let y = 6; y < 110; y += 14) {
		for (let x = 52; x < 270; x += 24)
			rect(context, x, y, 12, 8, '#4a5a7a');
	}
	rect(context, 146, 116, 28, 40, '#5a4a3a');
	rect(context, 178, 124, 10, 20, '#c8c8c0');
	gradient(context, 0, 156, width, height - 156, ['#7a7a7a', '#6a6a6a', '#5a5a5a']);
}
