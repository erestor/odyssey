import { ellipse, polygon, rect } from '../../engine/paint.js';
import { area, paintOn, plane } from '../view.js';

//the study is seen from a corner: the desk stands in front of the wall with the maps, the door to the terrace is in the other wall
const left = plane(224, 140, 112, 0, 156, 170),
	right = plane(224, 140, 112, 320, 154, 150);

//the dream of Elba: the Emperor's study, on the layout of the dropped Francouz's cave
export default {
	name: 'Elba',
	music: 'elba',
	background: paintBackground,
	walkArea: [0, 158, 224, 144, 320, 156, 320, 199, 0, 199],
	scaling: { top: 144, topScale: 0.85, bottom: 199, bottomScale: 1.1 },
	entries: {
		start: { x: 120, y: 180, dir: 'E' },
		terrace: { x: 300, y: 176, dir: 'W' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.cutscene(() => g.say('Elba? In 1814? I don\'t remember booking this.'));
	},
	objects: [
		{
			id: 'terrace',
			name: 'Terrace',
			...area(right, 0.5, 0.96, 0, 0.72),
			walkTo: { x: 310, y: 176, dir: 'E' },
			exit: { room: 'elbaTerrace', entry: 'study' }
		},
		{
			id: 'desk',
			name: 'Writing paper',
			x: 40,
			y: 132,
			width: 50,
			height: 16,
			walkTo: { x: 66, y: 166, dir: 'N' },
			look: g => g.say('The Emperor\'s writing paper, with a quill and ink. Plenty of it.'),
			interact: async g => {
				if (g.has('paper')) {
					await g.say('One sheet is enough for now.');
					return;
				}

				g.give('paper');
				await g.say('He won\'t miss one sheet.');
			}
		},
		{
			id: 'candles',
			name: 'Candles',
			x: 100,
			y: 118,
			width: 22,
			height: 18,
			walkTo: { x: 110, y: 166, dir: 'N' },
			look: g => g.say('Red candles, dripping wax all over the desk.'),
			interact: async g => {
				if (g.has('wax')) {
					await g.say('I have some wax already.');
					return;
				}

				g.give('wax');
				await g.say('A blob of warm wax. Ouch.');
			}
		},
		{
			id: 'disk',
			name: 'Floppy disk',
			x: 130,
			y: 132,
			width: 10,
			height: 8,
			walkTo: { x: 136, y: 166, dir: 'N' },
			look: g => g.say('A floppy disk with a label: "Dark Force". On Elba. In 1814. Nobody here finds it strange.'),
			interact: g => g.say('It would not fit in this century.')
		},
		{
			id: 'maps',
			name: 'Maps',
			...area(left, 0.06, 0.34, 0.5, 0.86),
			walkTo: { x: 180, y: 166, dir: 'N' },
			look: g => g.say('Maps of France, with a route from Elba to Paris pencilled in. Subtle.')
		}
	]
};

function paintBackground(context, width, height) {
	rect(context, 0, 0, width, height, '#c8b088');
	paintOn(context, left, 0, 1, 0, 1, '#b8a078', '#a89068', 0.35);
	paintOn(context, right, 0, 1, 0, 1, '#ac946c', '#9c845c', 0.35);
	polygon(context, [...left(1), ...left(0), ...right(1), width, height, 0, height], '#7a5a3a', '#6a4a2a', 0.3);

	//the maps and the door to the terrace, full of the sea
	paintOn(context, left, 0.06, 0.34, 0.5, 0.86, '#e8d8b0');
	paintOn(context, left, 0.1, 0.3, 0.66, 0.69, '#5a7ab0');
	paintOn(context, right, 0.5, 0.96, 0, 0.72, '#8ab0d0');
	paintOn(context, right, 0.5, 0.96, 0, 0.3, '#3a6aa8');

	//the desk with the paper, the candles and the disk
	rect(context, 30, 134, 120, 6, '#5a3a20');
	rect(context, 34, 140, 4, 14, '#5a3a20');
	rect(context, 142, 140, 4, 12, '#5a3a20');
	rect(context, 44, 130, 40, 4, '#f0e8d0');
	for (let x = 102; x < 122; x += 6) {
		rect(context, x, 120, 3, 12, '#c02828');
		ellipse(context, x + 1, 118, 1, 2, '#ffd070');
	}
	rect(context, 130, 130, 10, 6, '#202020');
	rect(context, 132, 131, 6, 2, '#c02020');
}
