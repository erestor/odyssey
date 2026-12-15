import { dither, ellipse, gradient, rect } from '../../engine/paint.js';

//the dream of Elba: the Emperor's study, on the layout of the dropped Francouz's cave
export default {
	name: 'Elba',
	music: 'elba',
	background: paintBackground,
	walkArea: [0, 152, 320, 152, 320, 199, 0, 199],
	scaling: { top: 152, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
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
			polygon: [304, 90, 320, 90, 320, 199, 304, 199],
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
			x: 150,
			y: 40,
			width: 60,
			height: 40,
			walkTo: { x: 180, y: 166, dir: 'N' },
			look: g => g.say('Maps of France, with a route from Elba to Paris pencilled in. Subtle.')
		}
	]
};

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 152, '#b8a078', '#a89068', 0.35);
	rect(context, 150, 40, 60, 40, '#e8d8b0');
	rect(context, 160, 50, 40, 2, '#5a7ab0');
	rect(context, 304, 90, 16, 62, '#8ab0d0');
	rect(context, 30, 134, 120, 6, '#5a3a20');
	rect(context, 34, 140, 4, 12, '#5a3a20');
	rect(context, 142, 140, 4, 12, '#5a3a20');
	rect(context, 44, 130, 40, 4, '#f0e8d0');
	for (let x = 102; x < 122; x += 6) {
		rect(context, x, 120, 3, 12, '#c02828');
		ellipse(context, x + 1, 118, 1, 2, '#ffd070');
	}
	rect(context, 130, 130, 10, 6, '#202020');
	rect(context, 132, 131, 6, 2, '#c02020');
	gradient(context, 0, 152, width, height - 152, ['#8a6a4a', '#7a5a3a', '#6a4a2a']);
}
