import { dither, ellipse, gradient, rect } from '../../engine/paint.js';

//the hotline booths Marinel can call from the house, once he has been to their places
const booths = [
	{ room: 'napoleonHouse', name: 'Napoleon\'s house, Brno' },
	{ room: 'street', name: 'The Street, Brno' }
];

//Macrospore's safe house in Prague, left by the previous agent. Marinel sleeps, calls the hotline and goes out from here.
export default {
	name: 'Safe house',
	background: paintBackground,
	walkArea: [10, 150, 310, 150, 316, 199, 4, 199],
	scaling: { top: 150, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		arrival: { x: 40, y: 176, dir: 'E' },
		door: { x: 40, y: 176, dir: 'E' },
		booth: { x: 270, y: 170, dir: 'W' },
		bed: { x: 118, y: 172, dir: 'S' }
	},
	onEnter: async (g, { firstVisit, entry }) => {
		if (!firstVisit || entry !== 'arrival')
			return;

		await g.cutscene(async () => {
			await g.walk(150, 176);
			await g.say('So this is the safe house. The last agent took early retirement. Right.');
			await g.narrate('Left click to walk and interact. Right click to look. Your things are in the bag in the corner.');
		});
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			x: 14,
			y: 90,
			width: 26,
			height: 62,
			walkTo: { x: 32, y: 160, dir: 'W' },
			look: g => g.say('The way out to Prague.'),
			exit: { room: 'pragueMap' }
		},
		{
			id: 'bed',
			name: 'Bed',
			x: 80,
			y: 132,
			width: 70,
			height: 26,
			walkTo: { x: 118, y: 166, dir: 'N' },
			look: g => g.say('A bed with a brass bedpost. The previous agent\'s, I suppose.'),
			interact: sleep
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 172,
			y: 108,
			width: 30,
			height: 26,
			walkTo: { x: 186, y: 160, dir: 'N' },
			look: g => g.say('A PC with a disk drive. It could run anything Macrospore ever made.'),
			interact: g => g.say('Not now. I have work to do.')
		},
		{
			id: 'fridge',
			name: 'Fridge',
			x: 218,
			y: 96,
			width: 22,
			height: 54,
			walkTo: { x: 228, y: 160, dir: 'N' },
			look: g => g.say('A fridge. It hums in Czech.'),
			interact: g => g.say('Empty, apart from a light that works.')
		},
		{
			id: 'booth',
			name: 'Phone booth',
			x: 272,
			y: 82,
			width: 28,
			height: 70,
			walkTo: { x: 270, y: 166, dir: 'E' },
			look: g => g.say('A Macrospore hotline booth, right here in the house. It connects to the booths of the places I know.'),
			interact: callHotline
		},
		{
			id: 'floppy',
			name: 'Floppy disk',
			x: 206,
			y: 128,
			width: 6,
			height: 4,
			item: 'floppy',
			draw: context => rect(context, 206, 128, 6, 4, '#3a3a3a'),
			walkTo: { x: 200, y: 160, dir: 'N' },
			look: g => g.say('A floppy disk the previous agent left by the computer.')
		},
		{
			id: 'mouseHole',
			name: 'Mouse hole',
			x: 150,
			y: 142,
			width: 8,
			height: 6,
			walkTo: { x: 156, y: 160, dir: 'N' },
			look: g => g.say('Thirty years ago, there\'d have been something in here.'),
			interact: g => g.say('I\'d rather not put my hand in there.')
		}
	]
};

//the bed sends Marinel to sleep only when the story allows it; after Napoleon the jet lag brings the dream of Elba
async function sleep(g) {
	if (!g.flag('tired') || g.flag('dreamDone')) {
		await g.say('I\'m not tired.');
		return;
	}

	await g.cutscene(async () => {
		await g.say('Finally. A bed. Jet lag, Napoleon, Czechoslovakia... I mean, the Czech Republic...');
		await g.wait(800);
		await g.narrate('Marinel dreams...');
	});

	//the normal inventory is put away during the dream
	g.setFlag('dreamStash', [...g.state.inventory]);
	g.state.inventory = [];
	await g.goTo('elbaStudy', 'start');
}

async function callHotline(g) {
	const places = booths.filter(booth => g.state.visited[booth.room]);
	if (!places.length) {
		await g.say('The hotline only connects to the booths of places I have been to. So far, none.');
		return;
	}

	const choice = await g.choose([...places.map(booth => booth.name), 'Hang up.']);
	if (choice < places.length)
		await g.goTo(places[choice].room, 'booth');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 150, '#a08a6a', '#8a7458', 0.35);
	rect(context, 0, 146, width, 4, '#5a4030');
	gradient(context, 0, 150, width, height - 150, ['#6a4a30', '#5a3a24', '#4a2e1c']);

	//door, window, bed, computer, fridge and the booth
	rect(context, 14, 90, 26, 60, '#5a3a20');
	rect(context, 34, 120, 3, 3, '#c8a848');
	rect(context, 60, 40, 40, 34, '#3a5a8a');
	rect(context, 79, 40, 2, 34, '#5a4030');
	rect(context, 80, 138, 70, 14, '#8a3030');
	rect(context, 80, 132, 18, 8, '#e8e0d0');
	rect(context, 76, 120, 4, 32, '#c8a848');
	rect(context, 166, 132, 44, 4, '#5a3a20');
	rect(context, 172, 108, 30, 22, '#c8c0b0');
	rect(context, 175, 111, 24, 15, '#204060');
	rect(context, 218, 96, 22, 54, '#e0e0e0');
	rect(context, 236, 116, 2, 10, '#8a8a8a');
	rect(context, 272, 82, 28, 68, '#c02020');
	rect(context, 276, 88, 20, 30, '#8ab0d0');
	rect(context, 282, 122, 8, 10, '#202020');
	ellipse(context, 154, 146, 4, 4, '#1a1008');
}
