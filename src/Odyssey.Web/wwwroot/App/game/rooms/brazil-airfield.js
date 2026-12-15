import { dither, polygon, rect } from '../../engine/paint.js';
import { groundRoom, jungleExit, paintClearing, paintGround } from '../brazil.js';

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
	//seen from above: the runway runs from under our feet into the jungle, the plane stands at its edge
	paintClearing(context, width, 76, '#c8a870', '#b89860');
	paintGround(context, width, height, '#c8a870', '#b89860');
	polygon(context, [0, 199, 0, 150, 236, 76, 290, 76, 170, 199], '#b0a898', '#a09888', 0.3);
	for (let dash = 0; dash < 6; dash++)
		rect(context, Math.round(100 + 28 * dash), Math.round(188 - 19 * dash), 10 - dash, 2, '#e8e0d0');

	//the control hut
	polygon(context, [36, 112, 48, 98, 88, 98, 84, 112], '#5a4a2a');
	dither(context, 40, 112, 40, 38, '#8a7a5a', '#7a6a4a', 0.3);
	rect(context, 50, 122, 10, 10, '#304050');

	//the plane
	polygon(context, [196, 112, 212, 108, 232, 146, 216, 150], '#c8c8c0');
	polygon(context, [162, 134, 250, 116, 268, 118, 268, 124, 176, 142, 162, 140], '#e0e0d8');
	polygon(context, [250, 106, 262, 104, 268, 118, 256, 120], '#c8c8c0');
	polygon(context, [170, 136, 250, 120, 250, 123, 170, 139], '#3a5a8a');
	for (let x = 34; x < 140; x += 14)
		rect(context, x, 162 + x % 7, 5, 3, '#7a7a70');
}
