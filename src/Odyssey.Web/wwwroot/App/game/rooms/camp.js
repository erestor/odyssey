import { dither, ellipse, polygon, rect } from '../../engine/paint.js';
import { groundRoom, jungleExit, paintClearing, paintGround } from '../brazil.js';

//the terrorist camp: bullets thrown into the bush send the guard to look, and he falls into his own jaguar trap.
//Dundy sits tied up and unguarded in the lit hut, reading by a lamp, and the bayonet of the launcher cuts him free.
const guarded = g => !g.flag('guardInPit');

export default {
	name: 'Terrorist camp',
	music: 'tension',
	...groundRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	onEnter: g => {
		g.actor('guard').visible = guarded(g);
	},
	objects: [
		jungleExit('map', 'Jungle', 'left'),
		{
			id: 'huts',
			name: 'Huts',
			x: 60,
			y: 96,
			width: 110,
			height: 60,
			look: g => g.say('Two huts full of snoring. The terrorists sleep.'),
			interact: g => g.say('Let sleeping terrorists lie.')
		},
		{
			id: 'litHut',
			name: 'Lit hut',
			x: 220,
			y: 96,
			width: 60,
			height: 60,
			walkTo: { x: 230, y: 170, dir: 'E' },
			look: g => g.say('The third hut, with a lamp burning. Somebody is reading in there.'),
			interact: g => talkToDundy(g)
		},
		{
			id: 'bush',
			name: 'Bush',
			x: 120,
			y: 150,
			width: 40,
			height: 20,
			baseline: 172,
			draw: context => ellipse(context, 140, 160, 20, 10, '#2a6a2a', '#3a8a3a', 0.4),
			walkTo: { x: 100, y: 176, dir: 'E' },
			look: g => g.say('A thick bush. In the jungle, something is always rustling.'),
			interact: g => g.say('Thorns. No, thank you.'),
			useItem: {
				loadedLauncher: throwBullets,
				launcher: g => g.say('The launcher is empty.')
			}
		},
		{
			id: 'pit',
			name: 'Pit',
			x: 150,
			y: 172,
			width: 30,
			height: 10,
			visible: g => !guarded(g),
			draw: context => ellipse(context, 165, 177, 15, 5, '#2a1a0a'),
			look: g => g.say('A jaguar trap. The guard forgot about it. Now he remembers.'),
			interact: g => g.say('guard', 'Get me out of here!')
		}
	]
};

export async function talkToDundy(g) {
	if (guarded(g)) {
		await g.say('guard', 'Hey! Nobody goes near the prisoner.');
		return;
	}

	await g.say('dundy', 'Oh, hello. Have you come to rescue me? Splendid. One moment, I\'ll finish the chapter.');
	await g.say('You\'re tied up.');
	await g.say('dundy', 'Yes, it makes turning the pages a nuisance.');
}

//the launcher comes apart for the bayonet
export async function takeApart(g) {
	if (guarded(g)) {
		await g.say('guard', 'Hey! Nobody goes near the prisoner.');
		return;
	}

	if (g.has('bayonet')) {
		await g.say('The bayonet is off already. Now the ropes.');
		return;
	}

	await g.say('The ropes want a blade. The launcher has one built in.');
	g.sound('bayonet');
	await g.narrate('Marinel takes the launcher apart. The bayonet comes off.');
	g.give('bayonet');
}

//the sharp blade of the bayonet cuts the ropes
export async function cutFree(g) {
	await g.cutscene(async () => {
		g.sound('ropes');
		await g.narrate('Marinel cuts the ropes.');
		await g.say('dundy', 'Free! Haquel sent you? Of course he did. Did I ever tell you about the time in Lima...');
		await g.narrate('On the flight home Dundy talks without stopping.');
		await g.say('dundy', '...and the llama ate the map, so we went by the stars, and the stars were wrong...');
		await g.say('dundy', '...a lovely man, the Pirate\'s main contact, Shadow of the Beast. He has feathers. Anyway, in Quito...');
		await g.say('Wait. Who?');
		await g.say('dundy', 'Shadow of the Beast. Now, in Quito...');
		await g.narrate('Back in Brno.');
	});
	g.setFlag('dundyFree');
	g.setFlag('knowsShadow');
	await g.goTo('square', 'rescue');
}

async function throwBullets(g) {
	const guard = g.actor('guard');
	await g.cutscene(async () => {
		g.sound('rustle');
		await g.narrate('Marinel throws the bullets into the bush. It rustles.');
		await g.say('guard', 'Who\'s there? A jaguar?');
		await g.walk(165, 176, 'guard');
		g.sound('pitFall');
		await g.narrate('The guard falls into the pit. His own jaguar trap.');
		guard.visible = false;
		await g.say('guard', 'Who dug this?!');
	});
	g.take('loadedLauncher');
	g.give('launcher');
	g.setFlag('guardInPit');
}

function paintBackground(context, width, height) {
	//seen from the edge of the jungle, whose leaves hang into the view
	paintClearing(context, width, 84, '#8a7a4a', '#7a6a3a');
	paintGround(context, width, height, '#8a7a4a', '#7a6a3a');
	for (const [x, y] of [[0, 0], [40, -6], [290, -4], [320, 10], [-6, 40], [326, 50]])
		ellipse(context, x, y, 44, 30, '#1a4a1a', '#2a5a2a', 0.4);

	for (const x of [60, 120]) {
		polygon(context, [x - 4, 110, x + 25, 86, x + 54, 110], '#4a4a2a');
		dither(context, x, 110, 50, 46, '#6a6a4a', '#5a5a3a', 0.3);
		rect(context, x + 18, 128, 12, 28, '#1a1a10');
	}
	polygon(context, [216, 110, 250, 84, 284, 110], '#4a4a2a');
	dither(context, 220, 110, 60, 46, '#6a6a4a', '#5a5a3a', 0.3);
	rect(context, 240, 124, 20, 32, '#e0b040');
	rect(context, 246, 130, 4, 6, '#fff0a0');
}
