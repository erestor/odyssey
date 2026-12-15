import { ellipse, rect } from '../../engine/paint.js';
import { flatWall, paintCornerRoom, plane } from '../view.js';

//a New York prison cell: bread with a file baked in, and bars that lead to the guard room
//the cell is seen from high in its corner, so the floor with the bread and the rat's run along the wall show; the bars are nearest
const long = plane(0, 156, 170, 236, 126, 130),
	short = plane(236, 126, 130, 320, 140, 150),
	wall = flatWall(long, 156, [0.5, 0.8]);

export default {
	name: 'Prison cell',
	music: 'tension',
	background: paintBackground,
	walkArea: [4, 172, 110, 158, 110, 146, 230, 131, 230, 199, 4, 199],
	scaling: { top: 131, topScale: 0.75, bottom: 199, bottomScale: 1.1 },
	entries: {
		arrest: { x: 200, y: 176, dir: 'W' }
	},
	onEnter: async (g, { entry }) => {
		if (entry !== 'arrest')
			return;

		await g.cutscene(async () => {
			g.sound('cellDoor');
			await g.narrate('The door slams. The key turns. The steps fade towards the guard room.');
			await g.narrate('A guard slides a loaf of bread through the bars. "Dinner."');
			await g.say('Bread. In New York. They could have made it a bagel, at least.');
		});
	},
	objects: [
		{
			id: 'bread',
			name: 'Bread',
			x: 190,
			y: 184,
			width: 14,
			height: 6,
			baseline: 150,
			visible: g => !g.flag('brokeBread'),
			draw: context => {
				ellipse(context, 197, 187, 7, 3, '#c89050');
				wall.paint(context, 192, 186, 10, 1, '#a87030');
			},
			walkTo: { x: 178, y: 186, dir: 'E' },
			look: g => g.say('Prison bread. Heavier than bread should be.'),
			interact: breakBread
		},
		{
			id: 'bars',
			name: 'Bars',
			x: 236,
			y: 60,
			width: 84,
			height: 140,
			walkTo: { x: 226, y: 176, dir: 'E' },
			look: g => g.say('Bars. Behind them, the guard room. From the guard room, snoring.'),
			interact: g => g.say('Solid New York steel. Bare hands won\'t do it.'),
			useItem: {
				file: fileBars
			}
		},
		{
			id: 'window',
			name: 'Window',
			...wall.area(100, 40, 30, 24),
			look: g => g.say('A window, barred and too high. Somewhere out there is Kennedy. And a taxi, I hope.'),
			interact: g => g.say('Too high. And barred. And in New York.')
		},
		{
			id: 'bunk',
			name: 'Bunk',
			...wall.forward(14).area(24, 126, 70, 30),
			look: g => g.say('A bunk. I\'m not staying long enough to need it.')
		},
		{
			id: 'rat',
			name: 'Rat',
			...wall.area(110, 148, 70, 8),
			baseline: 100,
			draw: paintRat,
			look: g => g.say('A New York rat. Bigger than the Prague ones, and it knows it.'),
			interact: g => g.say('It looks at me like I\'m the new one here. I am.')
		}
	]
};

async function breakBread(g) {
	g.sound('breakBread');
	g.setFlag('brokeBread');
	g.give('file');
	await g.narrate('Marinel breaks the bread. Something clinks inside.');
	await g.say('A file! Somebody in this prison has seen the old films too.');
}

async function fileBars(g) {
	await g.cutscene(async () => {
		g.take('file');
		g.sound('filing');
		await g.narrate('Marinel files through the bars. It takes most of the night. From the guard room, nothing but snoring.');
	});
	await g.goTo('guardRoom', 'cell');
}

//the rat runs along the wall between its hole and the bunk, and rests now and then
function paintRat(context, time) {
	const step = Math.floor(time / 40) % 160,
		x = 112 + (step < 50 ? step : step < 80 ? 50 : step < 130 ? 130 - step : 0);

	wall.paint(context, 172, 150, 8, 6, '#1a1a1a');
	wall.paint(context, x, 151, 12, 5, '#4a4a4a');
	wall.paint(context, x + (step < 80 ? 11 : -2), 151, 3, 3, '#5a5a5a');
	wall.paint(context, x + (step < 80 ? -6 : 12), 153, 6, 1, '#8a6a6a');
}

function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, short, { ceiling: '#3a3a40', wall: '#6a6a70', wallDither: '#5a5a60', side: '#5a5a60', sideDither: '#4a4a50', floor: '#4a4a4e', floorDither: '#3a3a3e' });

	//the window, the bunk and the bars with the guard room behind them
	wall.paint(context, 100, 40, 30, 24, '#3a4a6a');
	for (let x = 104; x < 130; x += 6)
		wall.paint(context, x, 40, 2, 24, '#2a2a2a');

	wall.table(context, 24, 138, 70, 14, '#8a7a6a', '#3a3a3a');
	wall.forward(4).paint(context, 26, 134, 20, 5, '#d8d0c0');
	rect(context, 236, 0, 84, height, '#4a4a42');
	for (let x = 238; x < width; x += 8)
		rect(context, x, 0, 3, height, '#2a2a2a');

	rect(context, 236, 60, 84, 4, '#2a2a2a');
	rect(context, 236, 130, 84, 3, '#2a2a2a');
}
