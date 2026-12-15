import { dither, rect } from '../../engine/paint.js';
import { groundRoom, jungleExit, paintGround, paintJungle } from '../brazil.js';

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
			look: g => g.say('A crowd of locals, each with a bag of free potatoes.'),
			interact: g => g.say('They smile, nod and go on carrying potatoes.')
		}
	]
};

function paintBackground(context, width, height) {
	paintJungle(context, width);
	paintGround(context, width, height);
	for (const x of [10, 270]) {
		dither(context, x, 90, 44, 66, '#a08a5a', '#8a7448', 0.3);
		rect(context, x - 4, 84, 52, 8, '#6a5a30');
	}
	rect(context, 150, 120, 110, 30, '#4a6a3a');
	rect(context, 150, 112, 40, 10, '#3a5a2a');
	rect(context, 160, 146, 14, 10, '#202020');
	rect(context, 230, 146, 14, 10, '#202020');
	for (let x = 64; x < 128; x += 12)
		rect(context, x, 130 + x % 9, 6, 24, x % 24 ? '#c87040' : '#4a6ac8');
}
