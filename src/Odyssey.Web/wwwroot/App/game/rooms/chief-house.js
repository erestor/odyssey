import { dither, ellipse, gradient, rect } from '../../engine/paint.js';

//the chief's house: weapons, hides and a fireplace, and a chief who trusts only a man whose fire burns red
export default {
	name: 'Chief\'s house',
	music: 'jungle',
	background: paintBackground,
	walkArea: [10, 150, 310, 150, 316, 199, 4, 199],
	scaling: { top: 150, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		village: { x: 40, y: 180, dir: 'E' }
	},
	objects: [
		{
			id: 'door',
			name: 'Village',
			polygon: [0, 150, 14, 150, 14, 199, 0, 199],
			walkTo: { x: 8, y: 180, dir: 'W' },
			exit: { room: 'village', entry: 'chief' }
		},
		{
			id: 'weapons',
			name: 'Weapons',
			x: 40,
			y: 60,
			width: 60,
			height: 40,
			look: g => g.say('Spears and blowpipes. Not one of them throws bullets.'),
			interact: g => g.say('The chief is watching. I\'ll keep my hands to myself.')
		},
		{
			id: 'hides',
			name: 'Hides',
			x: 130,
			y: 50,
			width: 60,
			height: 60,
			look: g => g.say('Hides on the wall. A jaguar among them, not looking happy about it.')
		},
		{
			id: 'fireplace',
			name: 'Fireplace',
			x: 220,
			y: 120,
			width: 50,
			height: 30,
			look: g => g.say('A fireplace. An ordinary orange fire. The chief seems unimpressed by it.')
		}
	]
};

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 150, '#8a6a3a', '#7a5a2a', 0.4);
	gradient(context, 0, 150, width, height - 150, ['#6a4a2a', '#5a3a1a', '#4a2a10']);
	for (let x = 44; x < 100; x += 12)
		rect(context, x, 60, 2, 40, '#3a2a1a');

	rect(context, 130, 50, 26, 30, '#c8a060');
	rect(context, 162, 56, 28, 40, '#d0b040');
	for (let x = 166; x < 188; x += 6)
		rect(context, x, 62 + x % 4, 3, 3, '#2a1a0a');

	rect(context, 220, 140, 50, 10, '#4a4a4a');
	ellipse(context, 245, 132, 10, 10, '#f08020', '#ffe080', 0.3);
}
