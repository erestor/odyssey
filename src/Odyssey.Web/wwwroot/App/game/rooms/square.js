import { dither, ellipse, gradient, rect, speckle } from '../../engine/paint.js';
import { rain, sideExit, streetFloor, streetRoom } from '../brno.js';

//Slovanské náměstí with the park and the grammar school. Haquel hides in a pile of leaves once Marinel has read his note,
//and comes out when Marinel brings Dundy home.
const hidden = g => g.flag('readNote') && !g.flag('dundyFree');

export default {
	name: 'Slovanské náměstí',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		school: { x: 280, y: 178, dir: 'W' },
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
			id: 'school',
			name: 'Grammar school',
			x: 236,
			y: 30,
			width: 84,
			height: 126,
			walkTo: { x: 290, y: 170, dir: 'N' },
			look: g => g.say('The grammar school on Slovanské náměstí. Grey, solid and full of children.'),
			exit: { room: 'school', entry: 'square' }
		},
		{
			id: 'benches',
			name: 'Benches',
			x: 40,
			y: 140,
			width: 60,
			height: 16,
			walkTo: { x: 70, y: 166, dir: 'N' },
			look: g => g.say('Park benches. Pensioners keep them warm in shifts.'),
			interact: waitOnBench
		},
		{
			id: 'leaves',
			name: 'Leaves',
			x: 110,
			y: 160,
			width: 40,
			height: 12,
			walkTo: { x: 130, y: 178, dir: 'N' },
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

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, streetFloor, ['#8a9ab8', '#a8b4c8', '#b8c4c8']);
	for (let x = 10; x < 230; x += 50) {
		rect(context, x + 8, 70, 6, 80, '#5a3a20');
		ellipse(context, x + 11, 60, 22, 26, '#a87030', '#8a5a20', 0.4);
	}
	dither(context, 236, 30, 84, 126, '#c8b890', '#b8a880', 0.3);
	for (let y = 44; y < 130; y += 24) {
		for (let x = 244; x < 316; x += 18)
			rect(context, x, y, 8, 12, '#4a5a7a');
	}
	rect(context, 280, 126, 20, 30, '#5a3a20');
	rect(context, 40, 140, 60, 4, '#6a4a2a');
	rect(context, 42, 144, 2, 10, '#3a3a3a');
	rect(context, 96, 144, 2, 10, '#3a3a3a');
	dither(context, 0, streetFloor, width, height - streetFloor, '#7a8a5a', '#6a7a4a', 0.4);
	speckle(context, 0, streetFloor, width, height - streetFloor, '#a87030', 120, 11);
}
