import { dither, ellipse, polygon, rect } from '../../engine/paint.js';
import { groundRoom, jungleExit, paintClearing, paintGround } from '../brazil.js';
import { salts } from './lab.js';

//the village: fresh river fish buys ordinary wood, and a carmine red fire the wood of the rare tree. A wrong salt only colours the fire.
const colours = {
	lithiumSulphate: { line: 'The fire burns carmine red.', colour: '#d02040' },
	copperSulphate: { line: 'The fire burns green.', colour: '#30c040' },
	tableSalt: { line: 'The fire burns yellow.', colour: '#f0d020' },
	potassiumChloride: { line: 'The fire burns violet.', colour: '#a050e0' }
};

const building = g => g.flag('hutStarted');

export default {
	name: 'Village',
	music: 'jungle',
	...groundRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		chief: { x: 236, y: 170, dir: 'S' }
	},
	objects: [
		jungleExit('map', 'Jungle', 'left'),
		{
			id: 'chiefHut',
			name: 'Chief\'s hut',
			x: 210,
			y: 90,
			width: 56,
			height: 66,
			walkTo: { x: 236, y: 164, dir: 'N' },
			look: g => g.say('The chief\'s hut, the biggest of the three.'),
			exit: { room: 'chiefHouse', entry: 'village' }
		},
		{
			id: 'huts',
			name: 'Huts',
			x: 30,
			y: 100,
			width: 110,
			height: 56,
			look: g => g.say('Huts of wood and leaves. Hero\'s style, if you ask me.'),
			interact: g => g.say('Somebody lives there. I\'d rather knock on the chief\'s.')
		},
		{
			id: 'newHut',
			name: 'Half-built hut',
			x: 278,
			y: 120,
			width: 36,
			height: 36,
			visible: building,
			draw: context => {
				for (let x = 280; x < 312; x += 8)
					rect(context, x, 124, 3, 32, '#8a6a3a');

				rect(context, 278, 120, 36, 4, '#6a4a2a');
			},
			look: g => g.say('A half-built hut, from what was left of my wood.')
		},
		{
			id: 'fire',
			name: 'Campfire',
			x: 160,
			y: 160,
			width: 30,
			height: 16,
			baseline: 176,
			visible: building,
			walkTo: { x: 150, y: 182, dir: 'E' },
			draw: (context, time, g) => {
				const flicker = Math.floor(time / 120) % 2;
				rect(context, 162, 172, 26, 3, '#5a3a1a');
				ellipse(context, 175, 166 - flicker, 8, 8 + flicker, g.flag('fireColour') || '#f08020', '#ffe080', 0.3);
			},
			look: g => g.say(g.flag('redFire') ? 'The fire still burns a little red.' : 'A campfire the villagers lit by the new hut.'),
			interact: g => g.say('Warm. A fire needs something to make it interesting.'),
			useItem: Object.fromEntries(salts.map(salt => [salt, g => burn(g, salt)]))
		}
	]
};

export async function tradeFish(g) {
	g.take('fish');
	await g.say('villagers', 'Fresh from the river! You are brave. Take wood.');
	g.sound('wood');
	g.give('ordinaryWood');
	g.setFlag('hutStarted');
	await g.narrate('With the wood that is left, the villagers start building a hut, and light a fire beside it.');
}

async function burn(g, salt) {
	if (g.flag('redFire')) {
		await g.say('The fire has done its job.');
		return;
	}

	const { line, colour } = colours[salt];
	g.sound('fireFlare');
	g.take(salt);
	g.setFlag('fireColour', colour);
	await g.narrate(line);
	if (salt !== 'lithiumSulphate') {
		await g.say('villagers', 'Pretty.');
		await g.say('A shrug. Wrong colour. Back to the lab, then. By plane.');
		return;
	}

	g.setFlag('redFire');
	await g.say('villagers', 'A man whose fire burns red! Bring him the wood of the rare tree!');
	g.sound('wood');
	await g.narrate('The villagers fetch wood from the rare tree.');
	g.give('rareWood');
}

function paintHut(context, x, y, wide, roof, wall) {
	const tall = Math.round(wide * 0.9);
	polygon(context, [x - wide * 0.14, y - tall * 0.5, x + wide / 2, y - tall, x + wide * 1.14, y - tall * 0.5], roof);
	dither(context, x, y - Math.round(tall * 0.5), wide, Math.round(tall * 0.5), wall, '#8a7448', 0.3);
	rect(context, x + Math.round(wide * 0.38), y - Math.round(tall * 0.34), Math.round(wide * 0.24), Math.round(tall * 0.34), '#3a2a1a');
}

function paintBackground(context, width, height) {
	//seen from above: the huts stand in a ring round the trodden middle of the village, the chief's hut at the back
	paintClearing(context, width, 72);
	paintGround(context, width, height);
	ellipse(context, 166, 150, 130, 34, '#b89868', '#a8885a', 0.4);
	paintHut(context, 96, 98, 30, '#7a5a2a', '#a08a5a');
	paintHut(context, 146, 92, 28, '#7a5a2a', '#a08a5a');
	paintHut(context, 30, 104, 30, '#7a5a2a', '#a08a5a');
	paintHut(context, 210, 156, 56, '#6a4a1a', '#b09a6a');
	paintHut(context, 30, 156, 44, '#7a5a2a', '#a08a5a');
	paintHut(context, 90, 156, 44, '#7a5a2a', '#a08a5a');
}
