import { dither, ellipse, rect } from '../../engine/paint.js';
import { area, paintOn, paintRoom, plane } from '../view.js';

//the hut is seen from its door: the fireplace in the middle of the back wall, the weapons and the hides on the walls at the sides
const back = [56, 34, 264, 142],
	left = plane(0, 199, 199, 56, 142, 108),
	right = plane(320, 199, 199, 264, 142, 108);

//the chief's house: weapons, hides and a fireplace, and a chief who trusts only a man whose fire burns red
export default {
	name: 'Chief\'s house',
	music: 'jungle',
	background: paintBackground,
	walkArea: [50, 150, 270, 150, 316, 199, 4, 199],
	scaling: { top: 150, topScale: 0.85, bottom: 199, bottomScale: 1.1 },
	entries: {
		village: { x: 160, y: 188, dir: 'N' }
	},
	objects: [
		{
			id: 'door',
			name: 'Village',
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 160, y: 194, dir: 'S' },
			exit: { room: 'village', entry: 'chief' }
		},
		{
			id: 'weapons',
			name: 'Weapons',
			...area(left, 0.25, 0.85, 0.35, 0.75),
			look: g => g.say('Spears and blowpipes. Not one of them throws bullets.'),
			interact: g => g.say('The chief is watching. I\'ll keep my hands to myself.')
		},
		{
			id: 'hides',
			name: 'Hides',
			...area(right, 0.25, 0.85, 0.3, 0.8),
			look: g => g.say('Hides on the wall. A jaguar among them, not looking happy about it.')
		},
		{
			id: 'fireplace',
			name: 'Fireplace',
			x: 132,
			y: 96,
			width: 56,
			height: 46,
			look: g => g.say('A fireplace. An ordinary orange fire. The chief seems unimpressed by it.')
		}
	]
};

function paintBackground(context, width, height) {
	dither(context, back[0], back[1], back[2] - back[0], back[3] - back[1], '#8a6a3a', '#7a5a2a', 0.4);
	paintRoom(context, width, height, back, { ceiling: '#5a3a1a', side: '#7a5a30', sideDither: '#6a4a24', floor: '#5a3a1a', floorDither: '#4a2a10' });

	//the weapons on the left, the hides on the right
	for (let spear = 0; spear < 5; spear++)
		paintOn(context, left, 0.3 + spear * 0.11, 0.32 + spear * 0.11, 0.35, 0.75, '#3a2a1a');

	paintOn(context, right, 0.5, 0.82, 0.5, 0.8, '#c8a060');
	paintOn(context, right, 0.26, 0.5, 0.3, 0.62, '#d0b040');
	paintOn(context, right, 0.32, 0.36, 0.4, 0.46, '#2a1a0a');
	paintOn(context, right, 0.4, 0.44, 0.5, 0.56, '#2a1a0a');

	//the fireplace
	rect(context, 132, 96, 56, 46, '#4a4a4a');
	rect(context, 138, 104, 44, 38, '#1a1210');
	ellipse(context, 160, 130, 12, 12, '#f08020', '#ffe080', 0.3);
}
