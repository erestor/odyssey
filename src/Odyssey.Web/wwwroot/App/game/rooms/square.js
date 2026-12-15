import { dither, ellipse, gradient, rect, speckle } from '../../engine/paint.js';
import { rain, sideExit, streetRoom } from '../brno.js';

//Slovanské náměstí with the park and the grammar school. Haquel hides in a pile of leaves once Marinel has read his note,
//and comes out when Marinel brings Dundy home.
const hidden = g => g.flag('readNote') && !g.flag('dundyFree'),
	ground = 96, //the park is seen from a first floor window, so most of the screen is its ground
	road = 104,
	every = 21000;

export default {
	name: 'Slovanské náměstí',
	music: 'brno',
	...streetRoom,
	walkArea: [0, road, 320, road, 320, 199, 0, 199],
	scaling: { top: road, topScale: 0.6, bottom: 199, bottomScale: 1.1 },
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		school: { x: 276, y: 108, dir: 'S' },
		rescue: { x: 150, y: 180, dir: 'E' }
	},
	onEnter: async (g, { entry }) => {
		g.actor('haquel').visible = g.flag('dundyFree');
		if (entry === 'rescue')
			await g.cutscene(comeOut);
	},
	objects: [
		sideExit('map', 'Brno', 'left'),
		{
			//the trolleybus that runs through the middle of the park, now one way and now the other
			id: 'trolleybus',
			name: 'Trolleybus',
			x: 0,
			y: road - 22,
			width: 320,
			height: 36,
			baseline: road + 13,
			visible: g => trolleybusX(g.time) !== null,
			draw: (context, time) => paintTrolleybus(context, trolleybusX(time), Math.floor(time / every) % 2),
			look: g => g.say('A trolleybus, right through the middle of the park. The pigeons know the timetable.')
		},
		{
			id: 'school',
			name: 'Grammar school',
			x: 236,
			y: 14,
			width: 84,
			height: 82,
			walkTo: { x: 276, y: 106, dir: 'N' },
			look: g => g.say('The grammar school on Slovanské náměstí. Grey, solid and full of children.'),
			exit: { room: 'school', entry: 'square' }
		},
		{
			id: 'benches',
			name: 'Benches',
			x: 40,
			y: 128,
			width: 60,
			height: 16,
			walkTo: { x: 70, y: 152, dir: 'N' },
			look: g => g.say('Park benches. Pensioners keep them warm in shifts.'),
			interact: waitOnBench
		},
		{
			id: 'leaves',
			name: 'Leaves',
			x: 110,
			y: 158,
			width: 44,
			height: 16,
			walkTo: { x: 130, y: 180, dir: 'N' },
			look: g => g.say('Fallen leaves. October in Brno.'),
			interact: async g => {
				if (g.has('leaf')) {
					await g.say('One leaf is enough. I\'m not starting a collection.');
					return;
				}

				g.give('leaf');
				await g.say('A nice brown leaf. You never know.');
			}
		},
		{
			id: 'pile',
			name: 'Pile of leaves',
			x: 180,
			y: 150,
			width: 36,
			height: 20,
			baseline: 170,
			visible: hidden,
			walkTo: { x: 170, y: 180, dir: 'E' },
			draw: context => {
				ellipse(context, 198, 162, 18, 10, '#8a5a20', '#a87030', 0.5);
				rect(context, 192, 158, 3, 2, '#f0f0e0');
				rect(context, 201, 158, 3, 2, '#f0f0e0');
			},
			look: g => g.say('A pile of leaves. With eyes.'),
			interact: g => g.dialog('haquel')
		},
		rain
	]
};

//waiting on the bench moves time on to four o'clock, Shadow's appointment, once Marinel has the mask to pass for Dolphine
async function waitOnBench(g) {
	if (g.flag('afternoon')) {
		await g.say('It\'s past four already. No time to sit around.');
		return;
	}

	if (!g.flag('sawCalendar')) {
		await g.say('No time to sit around. Not yet.');
		return;
	}

	if (!g.has('mask')) {
		await g.say('Wait until four, and then what? Shadow lets in only Dolphine. I\'d need to look like a dolphin.');
		return;
	}

	await g.cutscene(async () => {
		await g.narrate('Marinel sits on the bench and waits until four o\'clock.');
		await g.narrate('Clouds gather over Brno.');
	});
	g.setFlag('afternoon');
}

//after the rescue Haquel comes out of the leaves, now willing to help, and gives Shadow's address
async function comeOut(g) {
	await g.say('haquel', 'Dundy is home? Then I can come out.');
	g.sound('rustle');
	await g.narrate('Haquel climbs out of the leaves and brushes himself off.');
	await g.say('haquel', 'Shadow of the Beast, Dundy says. He lives in a house by the Street. Here, I wrote down the address.');
	await g.say('Shadow of the Beast. Next stop.');
}

//where the trolleybus is at the time, or null while none is passing
function trolleybusX(time) {
	const distance = time % every * 0.07;
	if (distance > 400)
		return null;

	return Math.round(Math.floor(time / every) % 2 ? 320 - distance : distance - 80);
}

function paintTrolleybus(context, x, backwards) {
	rect(context, x, road - 14, 76, 22, '#c8c0a0');
	rect(context, x, road - 2, 76, 6, '#a03028');
	for (let window = 4; window < 70; window += 12)
		rect(context, x + window, road - 11, 9, 7, '#3a4a6a');

	rect(context, x + 10, road + 8, 8, 4, '#1a1a1a');
	rect(context, x + 58, road + 8, 8, 4, '#1a1a1a');

	//the poles up to the wires trail behind it
	for (let step = 0; step < 14; step++)
		rect(context, x + 38 + (backwards ? step : -step), road - 15 - step, 2, 1, '#2a2a2a');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, ground, ['#8a9ab8', '#a8b4c8', '#b8c4c8']);

	//the trees at the far side of the park and the school behind them
	for (let x = 4; x < 230; x += 38) {
		rect(context, x + 9, 60, 4, 38, '#5a3a20');
		ellipse(context, x + 11, 52, 17, 20, '#a87030', '#8a5a20', 0.4);
	}

	dither(context, 236, 14, 84, 82, '#c8b890', '#b8a880', 0.3);
	for (let y = 22; y < 76; y += 18) {
		for (let x = 244; x < 316; x += 18)
			rect(context, x, y, 8, 10, '#4a5a7a');
	}

	rect(context, 268, 74, 18, 22, '#5a3a20');

	//the grass with the fallen leaves, and the road of the trolleybus across the middle with its wires
	dither(context, 0, ground, width, height - ground, '#7a8a5a', '#6a7a4a', 0.4);
	speckle(context, 0, ground, width, height - ground, '#a87030', 220, 11);
	rect(context, 0, road - 2, width, 16, '#6a6a6a');
	rect(context, 0, road + 5, width, 1, '#9a9a9a');
	rect(context, 0, road - 30, width, 1, '#2a2a2a');
	rect(context, 0, road - 28, width, 1, '#2a2a2a');
	for (const x of [40, 200]) {
		rect(context, x, road - 34, 2, 34, '#3a3a3a');
		rect(context, x - 6, road - 32, 14, 1, '#3a3a3a');
	}

	//the benches, seen from above, and the leaves raked together
	rect(context, 40, 130, 60, 7, '#8a6a42');
	rect(context, 40, 137, 60, 3, '#6a4a2a');
	rect(context, 42, 140, 2, 5, '#3a3a3a');
	rect(context, 96, 140, 2, 5, '#3a3a3a');
	ellipse(context, 132, 166, 20, 7, '#a87030', '#8a5a20', 0.5);
}
