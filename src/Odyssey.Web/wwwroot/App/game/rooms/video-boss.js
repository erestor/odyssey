import { dither, rect } from '../../engine/paint.js';
import { nearExit, paintRoom } from '../view.js';

//the shelves of the rental, by genre; only the cyberpunk one matters
const shelves = [
	{ id: 'scifi', name: 'Sci-fi shelf', x: 70, color: '#3060c0', look: 'Sci-fi. Spaceships, robots, and one film about a very large ant.' },
	{ id: 'cyberpunk', name: 'Cyberpunk shelf', x: 126, color: '#30c0a0', look: 'Cyberpunk. Rain, neon, and men in sunglasses at night.' },
	{ id: 'horror', name: 'Horror shelf', x: 182, color: '#a02020', look: 'Horror. Half of the boxes have a hand coming out of something.' },
	{ id: 'action', name: 'Action shelf', x: 238, color: '#e0a020', look: 'Action. Every cover has an explosion and a man walking away from it.' }
];

//before Act 2 Marinel has no film to rent and nobody to rent it for
const notNow = 'Not now. Macrospore doesn\'t pay me to watch films.';

//inside Video-Boss: the film for Fuk is rented here, once Bob has named Fuk
export default {
	name: 'Video-Boss',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.85, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 160, y: 188, dir: 'N', sound: 'shopDoor' }
	},
	objects: [
		{
			...nearExit('door', 'Door', { room: 'videoBossOutside', entry: 'door' }),
			look: g => g.say('The way out, to the centre of Brno.')
		},
		...shelves.map(shelf => ({
			id: shelf.id,
			name: shelf.name,
			x: shelf.x,
			y: 50,
			width: 48,
			height: 90,
			walkTo: { x: shelf.x + 24, y: 166, dir: 'N' },
			look: g => g.say(shelf.look),
			interact: shelf.id === 'cyberpunk' ? rentFilm : g => g.say(g.flag('knowsFuk') ? 'Not this one. Fuk is a cyberpunk man.' : notNow)
		})),
		{
			id: 'counter',
			name: 'Rental counter',
			x: 254,
			y: 140,
			width: 66,
			height: 20,
			baseline: 162,
			draw: context => {
				rect(context, 254, 140, 66, 20, '#5a3a2a');
				rect(context, 252, 138, 68, 3, '#7a5a3a');
			},
			look: g => g.say('The counter, with a rewinder and a sign: "Be kind, rewind."')
		}
	]
};

//Marinel rents the film for Fuk with the money from the wallet
async function rentFilm(g) {
	if (!g.flag('knowsFuk')) {
		await g.say(notNow);
		return;
	}

	if (g.flag('rentedFilm')) {
		await g.say('One film is enough. Fuk has all of them anyway, probably.');
		return;
	}

	await g.say('This one. "Neon Rain".');
	await g.say('videoClerk', 'Neon Rain. Good choice. One day, and rewind it.');
	g.sound('coins');
	await g.narrate('Marinel pays from the wallet.');
	g.give('film');
	g.setFlag('rentedFilm');
}

function paintBackground(context, width, height) {
	//seen from the door: the shelves across the back wall, the counter to the right
	dither(context, 20, 20, 300, 136, '#4a4a5a', '#3a3a4a', 0.3);
	paintRoom(context, width, height, [20, 20, 320, 156], { ceiling: '#5a5a6a', side: '#3a3a48', sideDither: '#30303c', floor: '#5a4a4a', floorDither: '#4a3a3a' });

	//the shelves with their genre signs and rows of tapes
	for (const shelf of shelves) {
		rect(context, shelf.x, 50, 48, 90, '#6a5a4a');
		rect(context, shelf.x, 40, 48, 8, shelf.color);
		for (let y = 54; y < 136; y += 14) {
			for (let x = shelf.x + 3; x < shelf.x + 45; x += 5)
				rect(context, x, y, 4, 11, (x + y) % 3 ? '#1a1a1a' : shelf.color);
		}
	}
}
