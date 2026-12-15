import { dither, rect } from '../../engine/paint.js';
import { groundRoom, jungleExit, paintGround, paintJungle } from '../brazil.js';

//the dusty jungle airfield: the plane lands bumping over the stones, and the pilot flies Marinel home for nothing
export default {
	name: 'Airfield',
	music: 'jungle',
	...groundRoom,
	background: paintBackground,
	entries: {
		plane: { x: 150, y: 176, dir: 'S' },
		map: { x: 30, y: 182, dir: 'E' },
		market: { x: 290, y: 182, dir: 'W' }
	},
	onEnter: async (g, { entry }) => {
		if (entry !== 'plane')
			return;

		await g.cutscene(async () => {
			g.sound('landing');
			await g.narrate('The plane lands, bumping over the stones on the runway.');
			await g.say('pilot', 'Every time.');
		});
		g.setFlag('landedBrazil');
	},
	objects: [
		jungleExit('map', 'Jungle', 'left'),
		jungleExit('market', 'Market', 'right', 'market', 'airfield'),
		{
			id: 'plane',
			name: 'Plane',
			x: 160,
			y: 104,
			width: 110,
			height: 46,
			walkTo: { x: 170, y: 170, dir: 'E' },
			look: g => g.say('A small plane with a few dents. Every one of them is a stone.'),
			interact: flyHome
		},
		{
			id: 'stones',
			name: 'Stones',
			x: 30,
			y: 160,
			width: 110,
			height: 14,
			look: g => g.say('The stones on the runway. Nobody has cleared them, ever.'),
			interact: g => g.say('There are more stones than runway. I\'d need a lifetime.')
		},
		{
			id: 'hut',
			name: 'Control hut',
			x: 40,
			y: 100,
			width: 40,
			height: 50,
			look: g => g.say('The control hut. The control is a man with a flag, and he is asleep.')
		}
	]
};

async function flyHome(g) {
	await g.say('pilot', 'Home? Hop in. Mind the stones.');
	if (await g.choose(['Fly home.', 'Not yet.']) === 1)
		return;

	g.sound('propeller');
	await g.cutscene(() => g.narrate('Back to Prague...'));
	await g.goTo('airport', 'plane');
}

function paintBackground(context, width, height) {
	paintJungle(context, width);
	paintGround(context, width, height, '#c8a870', '#b89860');
	dither(context, 40, 100, 40, 50, '#8a7a5a', '#7a6a4a', 0.3);
	rect(context, 50, 110, 10, 10, '#304050');
	rect(context, 160, 120, 110, 18, '#e0e0d8');
	rect(context, 200, 104, 14, 46, '#c8c8c0');
	rect(context, 256, 108, 12, 14, '#c8c8c0');
	rect(context, 168, 124, 80, 4, '#3a5a8a');
	for (let x = 34; x < 140; x += 14)
		rect(context, x, 162 + x % 7, 5, 3, '#7a7a70');
}
