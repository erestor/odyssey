import { gradient, rect, seeded } from '../../engine/paint.js';
import { leaning, paintOn } from '../view.js';

const streetFloor = 156;

//a New York street outside the prison: a taxi waiting, a payphone, passing cars
export default {
	name: 'New York street',
	music: 'newYork',
	background: paintBackground,
	walkArea: [0, streetFloor, 320, streetFloor, 320, 199, 0, 199],
	scaling: { top: streetFloor, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		prison: { x: 30, y: 180, dir: 'E', sound: 'steelDoor' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('Free. In New York, with my wallet, my briefcase and no idea where Kennedy lives.');
	},
	objects: [
		{
			id: 'cars',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 124,
			draw: paintCars
		},
		{
			id: 'prison',
			name: 'Prison',
			x: 10,
			y: 30,
			width: 70,
			height: 70,
			look: g => g.say('The prison. From out here it looks almost friendly. Almost.')
		},
		{
			id: 'payphone',
			name: 'Payphone',
			x: 120,
			y: 112,
			width: 16,
			height: 40,
			walkTo: { x: 128, y: 166, dir: 'N' },
			look: g => g.say('A payphone. The Macrospore hotline works from any booth, they said.'),
			interact: async g => {
				g.sound('dial');
				await g.say('Hello, hotline? Home, please.');
				await g.narrate('A recording: "Your hotline plan does not include international calls. Goodbye."');
				await g.say('Macrospore. Even our phones are cheap.');
			}
		},
		{
			id: 'taxi',
			name: 'Taxi',
			x: 210,
			y: 140,
			width: 90,
			height: 30,
			baseline: 168,
			draw: paintTaxi,
			walkTo: { x: 196, y: 176, dir: 'E' },
			look: g => g.say('A yellow cab, waiting outside the prison. Good business, I suppose.'),
			interact: g => g.dialog('taxi')
		}
	]
};

//Kennedy is so rich that every driver in New York knows him; his account works, and comes to mind once another way to pay has failed
export async function rideToKennedy(g) {
	await g.say('taxiDriver', 'Kennedy? The Kennedy with the villa? Half the cabs in town drive his guests, and he pays for every one.');
	await g.say('taxiDriver', 'Who\'s paying, pal? Not you, by the look of you.');
	const kennedy = 'Put it on Mr. Kennedy\'s account.',
		answers = ['I\'ll pay in Czech crowns.', 'Put it on Macrospore\'s account.', 'I\'ll pay when we get there.',
			...g.flag('taxiRefused') ? [kennedy] : []],
		replies = ['Crowns? What is that, a board game?', 'Macro-what? Never heard of them.', 'Sure. And I\'m the Statue of Liberty.'],
		choice = await g.choose(answers, { shuffle: true });

	await g.say(answers[choice]);
	if (answers[choice] !== kennedy) {
		await g.say('taxiDriver', replies[choice]);
		g.setFlag('taxiRefused');
		return;
	}

	await g.cutscene(async () => {
		await g.say('taxiDriver', 'Mr. Kennedy\'s account? Why didn\'t you say so. Hop in.');
		g.sound('car');
		await g.narrate('The cab crosses Manhattan, then a bridge, then a great deal of lawn.');
	});
	await g.goTo('kennedyVilla', 'taxi');
}

function paintCars(context, time) {
	for (const [speed, offset, color] of [[12, 0, '#3a5a9a'], [18, 200, '#8a2a2a']]) {
		const x = Math.floor((time / speed + offset) % 440) - 60;
		rect(context, x, 112, 44, 10, color);
		rect(context, x + 8, 106, 26, 7, color);
		rect(context, x + 11, 107, 20, 5, '#8ab0d0');
		rect(context, x + 6, 121, 6, 3, '#1a1a1a');
		rect(context, x + 32, 121, 6, 3, '#1a1a1a');
	}
}

function paintTaxi(context) {
	rect(context, 214, 150, 84, 16, '#e8c020');
	rect(context, 230, 140, 50, 11, '#e8c020');
	rect(context, 234, 142, 20, 8, '#8ab0d0');
	rect(context, 256, 142, 20, 8, '#8ab0d0');
	rect(context, 248, 136, 14, 4, '#f0f0f0');
	for (let x = 216; x < 296; x += 8)
		rect(context, x, 156, 4, 2, '#1a1a1a');

	rect(context, 224, 164, 12, 6, '#1a1a1a');
	rect(context, 276, 164, 12, 6, '#1a1a1a');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 100, ['#8a9ab8', '#b8c0d0']);
	const random = seeded(7);
	//seen from the pavement, so the towers lean together and run out of the top of the picture
	for (let x = 80; x < width; x += 24) {
		const tower = leaning(x, x + 23, 100, -40 + Math.floor(random() * 60), 600, 200);
		paintOn(context, tower, 0, 1, 0, 1, random() < 0.5 ? '#6a5a50' : '#7a6a5a');
		for (let up = 0.08; up < 0.95; up += 0.07)
			paintOn(context, tower, 0.15, 0.85, up, up + 0.03, '#3a4050');
	}

	//the prison in the distance, the road and the pavement
	const prison = leaning(10, 80, 100, 26, 600, 200);
	paintOn(context, prison, 0, 1, 0, 0.86, '#8a8a80');
	paintOn(context, prison, 0, 1, 0.86, 1, '#6a6a62');
	for (let along = 0.08; along < 0.95; along += 0.145) {
		for (let up = 0.12; up < 0.75; up += 0.19)
			paintOn(context, prison, along, along + 0.06, up, up + 0.11, '#2a2a2a');
	}


	rect(context, 0, 100, width, 24, '#4a4a4e');
	for (let x = 0; x < width; x += 24)
		rect(context, x, 111, 12, 1, '#e8e0a0');

	gradient(context, 0, 124, width, height - 124, ['#8a8a88', '#7a7a78', '#6a6a68']);
	rect(context, 120, 112, 16, 40, '#3a3a40');
	rect(context, 123, 116, 10, 12, '#8a8a90');
}
