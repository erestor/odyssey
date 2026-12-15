import { dither, gradient, polygon, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//Cpt. Vlada's house by Roztyly: a small family house with a garden, and an intercom that gives five seconds
export default {
	name: 'Cpt. Vlada\'s house',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		hall: { x: 160, y: 172, dir: 'S', sound: 'door' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'door',
			name: 'Door',
			x: 146,
			y: 104,
			width: 26,
			height: 52,
			walkTo: { x: 160, y: 168, dir: 'N' },
			look: g => g.say('A door with three locks and no handle on the outside.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. Three times.');
			}
		},
		{
			id: 'intercom',
			name: 'Intercom',
			x: 178,
			y: 120,
			width: 8,
			height: 12,
			walkTo: { x: 180, y: 168, dir: 'N' },
			look: g => g.say('An intercom with a bell and a camera. The camera is looking at me.'),
			interact: ring
		},
		{
			id: 'garden',
			name: 'Garden',
			x: 200,
			y: 120,
			width: 110,
			height: 36,
			look: g => g.say('A garden, the lawn cut to regulation length. The gnomes stand at attention.')
		}
	]
};

//Vlada gives five seconds; only the word "free" gets past his own rules, and only with a pizza in sight of the camera
async function ring(g) {
	g.sound('buzzer');
	await g.narrate('Marinel rings.');
	if (g.flag('vladaFed')) {
		await g.say('vlada', 'At ease, soldier. The door is open.');
		await g.goTo('vladaHall', 'door');
		return;
	}

	await g.say('vlada', 'State your business. You have five seconds.');
	const answers = ['I\'m from Macrospore.', 'A free tasting! Pizza with cola!', 'Is Mr. Olda here?', 'Encyclopaedias?'],
		replies = ['Macrospore. Negative. Dismissed.', '', 'Classified. Dismissed.', 'I am an encyclopaedia. Dismissed.'],
		choice = await g.choose(answers, { timeout: 5000, shuffle: true });

	if (choice < 0) {
		await g.say('vlada', 'Five seconds. Dismissed.');
		return;
	}

	await g.say(answers[choice]);
	if (choice !== 1) {
		await g.say('vlada', replies[choice]);
		return;
	}

	if (!g.has('pizza')) {
		await g.say('vlada', 'I see no pizza on the camera, civilian. Dismissed.');
		return;
	}

	await g.say('vlada', ['Free?', '...Free is within regulations. Enter. Wipe your feet.']);
	g.sound('threeLocks');
	await g.narrate('Three locks click.');
	await g.goTo('vladaHall', 'door');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 80, ['#88a0c0', '#b0c0d0']);
	dither(context, 0, 80, width, streetFloor - 80, '#5a8a3a', '#4a7a2a', 0.3);

	//the house, the door, the intercom, the fence and the gnomes
	rect(context, 100, 70, 120, 86, '#d8c8a0');
	polygon(context, [90, 72, 160, 30, 230, 72], '#a04030');
	rect(context, 112, 86, 24, 20, '#4a6a8a');
	rect(context, 184, 86, 24, 20, '#4a6a8a');
	rect(context, 146, 104, 26, 52, '#3a4a2a');
	for (const y of [116, 128, 140])
		rect(context, 167, y, 3, 3, '#c8c8c8');

	rect(context, 178, 120, 8, 12, '#5a5a5a');
	rect(context, 180, 122, 4, 3, '#1a1a1a');
	rect(context, 181, 128, 2, 2, '#e0c040');
	for (let x = 0; x < 96; x += 8)
		rect(context, x, 130, 3, 26, '#e8e8e0');

	rect(context, 0, 134, 96, 2, '#e8e8e0');
	for (const x of [224, 248, 272, 296]) {
		rect(context, x, 142, 6, 10, '#c02020');
		polygon(context, [x - 1, 142, x + 3, 134, x + 7, 142], '#c02020');
		rect(context, x + 1, 144, 4, 3, '#f0d0b0');
	}

	paintPavement(context, width, height);
}
