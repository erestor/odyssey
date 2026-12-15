import { polygon, rect, seeded } from '../../engine/paint.js';
import { area, paintOn, plane } from '../view.js';

//the flat is seen from a corner: the sofa, the computer, the TV and the door are along the wall running to the left,
//the Sierra shelf and the shelves of games on the wall running to the right
const left = plane(200, 128, 108, 0, 168, 196),
	right = plane(200, 128, 108, 320, 152, 160),
	shelves = [[0.12, 0.44, '#c03030', '#3060c0'], [0.54, 0.9, '#30a050', '#c0a030']];

//Silver's flat, where Ted finds the Sierra shelf and the great flame war of the time breaks out
export default {
	name: 'Silver\'s flat',
	music: 'indoors',
	background: paintBackground,
	walkArea: [12, 180, 200, 142, 314, 166, 316, 199, 4, 199],
	scaling: { top: 142, topScale: 0.8, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 34, y: 186, dir: 'E', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (!g.flag('tedComing') || g.flag('knowsDolphine'))
			return;

		const ted = g.actor('ted');
		ted.room = 'silverFlat';
		ted.x = 58;
		ted.y = 190;
		if (!firstVisit)
			return;

		await g.cutscene(async () => {
			await g.say('silver', 'New games? I have no new games. And I know nothing, before you ask.');
			await g.walk(232, 162, 'ted');
			ted.face('N');
			await g.say('ted', 'Where is the LucasArts? Nothing but Sierra! King\'s Quest, Space Quest, Leisure Suit Larry...');
			await g.say('ted', 'You can die in Sierra games!');
			await g.say('silver', 'At least you can die!');
		});
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			...area(left, 0.84, 0.97, 0, 0.62),
			walkTo: { x: 28, y: 186, dir: 'W' },
			exit: { room: 'silverBlock', entry: 'door' }
		},
		{
			id: 'sierraShelf',
			name: 'Sierra shelf',
			...area(right, 0.12, 0.44, 0.1, 0.75),
			walkTo: { x: 228, y: 158, dir: 'N' },
			look: g => g.say([
				'King\'s Quest, Space Quest, Police Quest, Leisure Suit Larry. The scandal of the year, apparently.',
				'All of it on a shelf that hangs on one nail.'
			]),
			interact: takeSierraGame
		},
		{
			id: 'fallenShelf',
			x: 200,
			y: 30,
			width: 70,
			height: 140,
			baseline: 170,
			visible: g => g.flag('shelfFell'),
			draw: paintFallenShelf
		},
		{
			id: 'shelves',
			name: 'Shelves of games',
			...area(right, 0.54, 0.9, 0.1, 0.75),
			walkTo: { x: 280, y: 168, dir: 'N' },
			look: g => g.say('Boxes and boxes of games. Not one of them new, he says.')
		},
		{
			id: 'computer',
			name: 'Computer',
			...area(left, 0.42, 0.56, 0.24, 0.46),
			walkTo: { x: 108, y: 170, dir: 'N' },
			look: g => g.say('A 486 with a turbo button. The turbo light is on. Of course it is.')
		},
		{
			id: 'sofa',
			name: 'Sofa',
			...area(left, 0.08, 0.34, -0.08, 0.26),
			walkTo: { x: 168, y: 160, dir: 'N' },
			look: g => g.say('A sofa that has seen a lot of long nights.')
		},
		{
			id: 'tv',
			name: 'TV',
			...area(left, 0.64, 0.78, 0.2, 0.42),
			walkTo: { x: 68, y: 178, dir: 'N' },
			look: g => g.say('A TV with a Sega plugged in. Ted pretends not to see it.')
		}
	]
};

//Silver warns Marinel about the shelf the first time. The second time it falls on him, and the quarrel gets its last word
async function takeSierraGame(g) {
	if (!g.flag('warnedShelf')) {
		g.setFlag('warnedShelf');
		await g.say('silver', 'Hands off! That shelf hangs on one nail. It\'ll kill somebody one day.');
		await g.say('A shelf that kills people. How very Sierra.');
		return;
	}

	const ted = g.actor('ted'),
		tedHere = ted.room === 'silverFlat';

	await g.cutscene(async () => {
		if (tedHere) {
			await g.walk(286, 172, 'ted');
			ted.face('W');
		}

		g.face('N');
		await g.say('Just one box. What could happen?');
		g.sound('shelfFalls');
		await g.narrate('The box comes out. So does the nail.');
		g.player.visible = false;
		g.setFlag('shelfFell');
		g.face('E', 'silver');
		await g.wait(1200);
		if (tedHere)
			await g.say('ted', 'You see? One wrong click and you\'re dead! Sierra!');

		await g.say('silver', 'He should have saved first.');
		await g.gameOver('Killed by forty-one Sierra games. In a LucasArts game this would never have happened.');
	});
}

//the bare wall with the hole of the nail, and the shelf with its boxes on the floor, with Marinel's shoes sticking out
function paintFallenShelf(context) {
	paintOn(context, right, 0.11, 0.45, 0.08, 0.77, '#809070', '#708060', 0.35);
	const [nailX, nailY] = right(0.28, 0.72).map(Math.round),
		random = seeded(4);

	rect(context, nailX, nailY, 2, 2, '#2a2a1a');
	rect(context, 204, 163, 6, 2, '#402818');
	rect(context, 204, 167, 6, 2, '#402818');
	for (let box = 0; box < 34; box++) {
		const x = 210 + Math.floor(random() * 46),
			y = 168 - Math.floor(random() * 22 * (1 - Math.abs(x - 233) / 30));

		rect(context, x, y, 9, 6, '#1a1a1a');
		rect(context, x, y, 8, 5, shelves[0][2 + box % 2]);
		rect(context, x + 1, y + 1, 4, 1, '#e8e0d0');
	}
	polygon(context, [212, 166, 254, 144, 258, 148, 216, 171], '#5a3a20');
}

function paintBackground(context, width, height) {
	rect(context, 0, 0, width, height, '#a0b090');
	paintOn(context, left, 0, 1, 0, 1, '#8a9a7a', '#7a8a6a', 0.35);
	paintOn(context, right, 0, 1, 0, 1, '#809070', '#708060', 0.35);
	polygon(context, [...left(1), ...left(0), ...right(1), width, height, 0, height], '#8a6a4a', '#7a5a3a', 0.3);

	//the sofa, the desk with the computer, the TV on its stand and the door
	paintOn(context, left, 0.08, 0.34, 0, 0.26, '#6a2e2e');
	paintOn(context, left, 0.08, 0.34, -0.08, 0.14, '#7a3a3a');
	paintOn(context, left, 0.38, 0.6, 0.2, 0.23, '#5a3a20');
	paintOn(context, left, 0.39, 0.41, 0, 0.2, '#4a3018');
	paintOn(context, left, 0.57, 0.59, 0, 0.2, '#4a3018');
	paintOn(context, left, 0.42, 0.56, 0.24, 0.46, '#c8c0b0');
	paintOn(context, left, 0.44, 0.54, 0.29, 0.43, '#204060');
	paintOn(context, left, 0.66, 0.76, 0, 0.2, '#4a3a2a');
	paintOn(context, left, 0.64, 0.78, 0.2, 0.42, '#2a2a2a');
	paintOn(context, left, 0.655, 0.765, 0.24, 0.39, '#3a5a8a');
	paintOn(context, left, 0.84, 0.97, 0, 0.62, '#6a4a2a');
	paintOn(context, left, 0.86, 0.875, 0.28, 0.32, '#c8a848');

	//the shelves full of boxes
	for (const [from, to, colour, other] of shelves) {
		paintOn(context, right, from, to, 0.1, 0.75, '#5a3a20');
		for (let row = 0; row < 4; row++) {
			for (let box = 0; box < 6; box++) {
				const along = from + 0.015 + box * (to - from - 0.02) / 6;
				paintOn(context, right, along, along + (to - from) / 9, 0.14 + row * 0.15, 0.26 + row * 0.15, box % 2 ? colour : other);
			}
		}
	}
}
