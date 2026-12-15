import { dither, ellipse, gradient, rect } from '../../engine/paint.js';

//a New York prison cell: bread with a file baked in, and bars that lead to the guard room
export default {
	name: 'Prison cell',
	music: 'tension',
	background: paintBackground,
	walkArea: [20, 156, 230, 156, 230, 199, 20, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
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
				rect(context, 192, 186, 10, 1, '#a87030');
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
			x: 100,
			y: 40,
			width: 30,
			height: 24,
			look: g => g.say('A window, barred and too high. Somewhere out there is Kennedy. And a taxi, I hope.'),
			interact: g => g.say('Too high. And barred. And in New York.')
		},
		{
			id: 'bunk',
			name: 'Bunk',
			x: 24,
			y: 126,
			width: 70,
			height: 30,
			look: g => g.say('A bunk. I\'m not staying long enough to need it.')
		},
		{
			id: 'rat',
			name: 'Rat',
			x: 110,
			y: 148,
			width: 70,
			height: 8,
			baseline: 151,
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

	rect(context, 172, 150, 8, 6, '#1a1a1a');
	ellipse(context, x + 6, 153, 6, 3, '#4a4a4a');
	rect(context, x + (step < 80 ? 11 : -2), 151, 3, 3, '#5a5a5a');
	rect(context, x + (step < 80 ? -6 : 12), 153, 6, 1, '#8a6a6a');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 156, '#6a6a70', '#5a5a60', 0.35);
	gradient(context, 0, 156, width, height - 156, ['#4a4a4e', '#3a3a3e']);

	//the window, the bunk and the bars with the guard room behind them
	rect(context, 100, 40, 30, 24, '#3a4a6a');
	for (let x = 104; x < 130; x += 6)
		rect(context, x, 40, 2, 24, '#2a2a2a');

	rect(context, 24, 136, 70, 8, '#7a6a5a');
	rect(context, 24, 130, 20, 6, '#d8d0c0');
	rect(context, 26, 144, 3, 12, '#3a3a3a');
	rect(context, 88, 144, 3, 12, '#3a3a3a');
	rect(context, 236, 60, 84, 140, '#4a4a42');
	for (let x = 238; x < width; x += 8)
		rect(context, x, 60, 3, 140, '#2a2a2a');

	rect(context, 236, 60, 84, 4, '#2a2a2a');
	rect(context, 236, 130, 84, 3, '#2a2a2a');
}
