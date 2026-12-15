import { polygon, rect } from '../../engine/paint.js';
import { groundFloor, groundRoom, jungleExit, paintClearing, paintGround } from '../brazil.js';
import { paintFigure, paintOn, plane } from '../view.js';

//the street is seen along its length: the huts run away on both sides, the overturned truck lies across the near end
const left = plane(0, groundFloor, 84, 116, 110, 24),
	right = plane(320, groundFloor, 84, 176, 110, 24);

//the street of huts, with the truck that overturned last week; everybody takes its potatoes for free
export default {
	name: 'Street of huts',
	music: 'jungle',
	...groundRoom,
	background: paintBackground,
	entries: {
		market: { x: 30, y: 182, dir: 'E' }
	},
	objects: [
		jungleExit('market', 'Market', 'left', 'market', 'huts'),
		{
			id: 'truck',
			name: 'Overturned truck',
			x: 150,
			y: 112,
			width: 110,
			height: 44,
			walkTo: { x: 170, y: 172, dir: 'E' },
			look: g => g.say('A truck that overturned last week. Nobody has cleared it, but everybody has cleared its potatoes.'),
			interact: g => g.say('It won\'t go back on its wheels for me.')
		},
		{
			id: 'potatoes',
			name: 'Potatoes',
			x: 170,
			y: 160,
			width: 30,
			height: 8,
			item: 'potatoes',
			draw: context => {
				for (let x = 172; x < 198; x += 6)
					rect(context, x, 162 + x % 4, 4, 3, '#b8904a');
			},
			walkTo: { x: 166, y: 174, dir: 'E' },
			look: g => g.say('Potatoes from the truck. Five are enough.')
		},
		{
			id: 'locals',
			name: 'Locals',
			x: 60,
			y: 110,
			width: 70,
			height: 46,
			draw: paintLocals,
			look: g => g.say('A crowd of locals, each with a bag of free potatoes.'),
			interact: g => g.say('They smile, nod and go on carrying potatoes.')
		}
	]
};

//the locals carry the potatoes away, bobbing under their bags
function paintLocals(context, time) {
	for (let local = 0; local < 6; local++) {
		const x = 66 + local * 11,
			step = Math.floor(time / 350 + local * 1.7) % 2;

		paintFigure(context, x, 153 - local % 2 * 3 - step, 28, local % 2 ? '#c87040' : '#4a6ac8');
		rect(context, x - 4, 121 - local % 2 * 3 - step, 8, 5, '#a08a5a');
	}
}

function paintBackground(context, width, height) {
	paintClearing(context, width, 104);
	paintGround(context, width, height);
	polygon(context, [...left(1), ...right(1), ...right(0), ...left(0)], '#b89868');
	for (const side of [left, right]) {
		for (const [from, to] of [[0.04, 0.34], [0.42, 0.66], [0.72, 0.9]]) {
			paintOn(context, side, from, to, 0, 0.7, '#a08a5a', '#8a7448', 0.3);
			paintOn(context, side, from - 0.02, to + 0.02, 0.7, 1, '#6a5a30');
			paintOn(context, side, from + (to - from) * 0.4, from + (to - from) * 0.62, 0, 0.46, '#3a2a1a');
		}
	}

	//the truck on its side, the wheels in the air
	rect(context, 150, 124, 110, 30, '#4a6a3a');
	rect(context, 150, 140, 40, 14, '#3a5a2a');
	rect(context, 156, 144, 12, 6, '#8ab0c0');
	rect(context, 196, 116, 16, 9, '#202020');
	rect(context, 236, 116, 16, 9, '#202020');
}
