import { dither, gradient, rect } from '../../engine/paint.js';

//Dolphine's shack: a windowless wall with a small door
export default {
	name: 'Dolphine\'s house',
	music: 'brno',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 168, y: 172, dir: 'S' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('The big shot lives here? Not a single window.');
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
			id: 'door',
			name: 'Small door',
			x: 156,
			y: 118,
			width: 24,
			height: 38,
			walkTo: { x: 168, y: 166, dir: 'N' },
			look: g => g.say('A small door with a peephole, in a wall with no windows at all.'),
			exit: { room: 'dolphineDoor' }
		}
	]
};

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 156, ['#8a9ab8', '#b0bccc', '#c8ccd0']);
	dither(context, 60, 60, 200, 96, '#8a7a60', '#7a6a50', 0.4);
	rect(context, 54, 54, 212, 8, '#5a4a3a');
	rect(context, 156, 118, 24, 38, '#4a3a2a');
	rect(context, 166, 128, 4, 3, '#1a1a1a');
	gradient(context, 0, 156, width, height - 156, ['#7a6a5a', '#6a5a4a', '#5a4a3a']);
}
