import { ellipse, fade, finish, glow, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { area, outline, oval, paintOn, paintShaded, paintShadows, plane, shadeOn } from '../view.js';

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
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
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

//the bare wall with the hole of the nail, a little cleaner where the shelf and its shadow were, and the shelf with its boxes on the
//floor, with Marinel's shoes sticking out
function paintFallenShelf(context) {
	shadeOn(context, right, 0.11, 0.48, 0.05, 0.77, ['#68784e', '#546240'], 6, true);
	paintOn(context, right, 0.11, 0.48, 0.7, 0.77, fade('#10140c', 0.08));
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

//night: the one lamp hanging in the middle of the room lights the corner, the rug and the low table, and the walls fall off into the
//dark towards the door and the bookcase; the TV and the 486 add their cold light at the left. Shadows fall away from the lamp
function paintBackground(context, width, height) {
	const floor = [...left(1), ...left(0), ...right(1), width, height, 0, height];
	rect(context, 0, 0, width, height, '#24281c');
	shadeOn(context, left, 0, 1, 0, 1, ['#2e3626', '#46523a', '#6a7a50', '#86965e', '#7a8a58'], 16, true);
	shadeOn(context, right, 0, 1, 0, 1, ['#7a8a5a', '#5e6c46', '#3a4430'], 12, true);
	paintShaded(context, floor, ['#4a3420', '#7a5634', '#6a4a2c', '#2a1c10'], 16);
	paintWalls(context);
	paintFloor(context);
	paintCast(context, width, height);
	paintHangings(context);
	paintTable(context);
	paintLeft(context);
	paintShelves(context);
	paintGlows(context, width, height);
	finish(context, width, height, { light: '#fff0c8', shade: '#14160e', tone: 0.18, vignette: 0.45, colors: 192 });
}

//striped paper down the long wall, a picture rail and skirting on both; the paper darkens up towards the ceiling, away from the lamp,
//and the lamp lights the corner round it
function paintWalls(context) {
	glow(context, 160, 40, 110, 80, '#f8e0a0', 0.2, 16);
	for (let along = 0.02; along < 1; along += 0.04)
		paintOn(context, left, along, along + 0.008, 0.04, 0.9, fade('#28301e', 0.18));

	for (const wall of [left, right]) {
		for (let band = 0; band < 4; band++)
			paintOn(context, wall, 0, 1, 0.7 + band * 0.07, 1, fade('#10140c', 0.1));

		paintOn(context, wall, 0, 1, 0.9, 0.92, '#4a3c26');
		paintOn(context, wall, 0, 1, 0.9, 0.905, '#8a7448');
		paintOn(context, wall, 0, 1, 0, 0.04, '#4a3018');
		paintOn(context, wall, 0, 1, 0.035, 0.04, '#9a6a3a');
	}

	rect(context, 199, 20, 1, 108, fade('#1a2012', 0.35));
	rect(context, 200, 20, 1, 108, fade('#fff0c0', 0.15));
}

//floor boards and a worn rug, lit in a pool under the lamp
function paintFloor(context) {
	for (let board = 1; board < 9; board++)
		track(context, [[0, 168 + board * 5], [200, 128 + board * 2], [320, 152 + board * 4]], fade('#2a1808', 0.25), 1);

	speckle(context, 20, 170, 290, 28, '#4a3420', 60, 201);
	polygon(context, [96, 172, 196, 150, 262, 164, 160, 192], '#6a2e2e');
	polygon(context, [104, 172, 196, 153, 252, 164, 160, 188], '#8a4636');
	polygon(context, [140, 172, 196, 160, 226, 166, 168, 180], '#c89a58');
	polygon(context, [150, 172, 196, 163, 214, 166, 168, 177], fade('#8a4636', 0.5));
	track(context, [[96, 172], [196, 150]], fade('#d8a070', 0.4), 1);
	glow(context, 176, 162, 110, 30, '#f8d890', 0.3, 16);
}

//the lamp throws the shadows of what hangs and stands by the walls away from it, and of the low table down onto the rug
function paintCast(context, width, height) {
	paintShadows(context, width, height, [
		outline(left, 0.1, 0.3, 0.45, 0.8),
		outline(left, 0.635, 0.735, 0.54, 0.76),
		oval(...left(0.505, 0.705), 7, 8, 12),
		outline(left, 0.44, 0.59, 0.22, 0.44),
		outline(left, 0.4, 0.62, 0.17, 0.21),
		outline(left, 0.66, 0.81, 0.18, 0.4),
		outline(left, 0.06, 0.36, -0.12, -0.06),
		outline(right, 0.15, 0.47, 0.06, 0.73),
		outline(right, 0.57, 0.93, 0, 0.73),
		outline(right, 0.95, 1, 0, 0.27),
		[126, 169, 166, 161, 190, 167, 150, 176]
	], '#0c0e08', 0.38);
}

//the things a reviewer hangs up: a poster, a clock, a calendar; and the lamp itself, its shade lit from inside
function paintHangings(context) {
	paintOn(context, left, 0.1, 0.3, 0.48, 0.82, '#1a1a2a');
	paintOn(context, left, 0.11, 0.29, 0.5, 0.8, '#2a3a6a');
	paintOn(context, left, 0.14, 0.26, 0.56, 0.7, '#e0c040');
	paintOn(context, left, 0.16, 0.24, 0.6, 0.66, '#c03030');
	paintOn(context, left, 0.13, 0.27, 0.51, 0.54, '#e8e0d0');
	paintOn(context, left, 0.11, 0.29, 0.79, 0.8, fade('#fff0c8', 0.3));
	ellipse(context, ...left(0.49, 0.72), 7, 8, '#3a2a1a');
	ellipse(context, ...left(0.49, 0.72), 5, 6, '#e0dcc8');
	paintOn(context, left, 0.62, 0.72, 0.56, 0.78, '#d8d0c0');
	paintOn(context, left, 0.62, 0.72, 0.72, 0.78, '#b01c1c');
	for (let row = 0.58; row < 0.71; row += 0.035)
		paintOn(context, left, 0.63, 0.71, row, row + 0.012, '#7a7a7a');

	glow(context, 151, 26, 64, 44, '#f8e8a0', 0.35, 16);
	rect(context, 150, 0, 1, 14, '#1a1a14');
	polygon(context, [140, 22, 146, 14, 156, 14, 162, 22], '#b88a48');
	polygon(context, [148, 22, 151, 14, 156, 14, 162, 22], '#e0b868');
	rect(context, 140, 22, 22, 2, '#fff4c0');
	rect(context, 146, 24, 10, 1, '#fffae0');
}

//a low table with magazines, mugs and a pizza box, and the cable to the Sega across the floor
function paintTable(context) {
	polygon(context, [126, 160, 166, 152, 190, 158, 150, 167], '#7a5634');
	track(context, [[126, 160], [166, 152]], '#a07a4a', 1);
	polygon(context, [126, 160, 150, 167, 150, 170, 126, 163], '#3a2410');
	polygon(context, [150, 167, 190, 158, 190, 161, 150, 170], '#4a3018');
	rect(context, 128, 163, 2, 8, '#2e1c0c');
	rect(context, 150, 170, 2, 8, '#3a2410');
	rect(context, 187, 161, 2, 7, '#3a2410');
	polygon(context, [140, 158, 152, 156, 158, 159, 146, 161], '#f0e8d8');
	polygon(context, [141, 158, 151, 156.5, 152, 157.5, 142, 159], '#c02020');
	polygon(context, [160, 155, 170, 153, 176, 156, 166, 158], '#f0e0b8');
	rect(context, 172, 157, 4, 4, '#f8f4e8');
	rect(context, 172, 160, 4, 1, '#a8a090');
	rect(context, 176, 158, 1, 2, '#f0f0f0');
	rect(context, 134, 159, 3, 4, '#3a6a9a');
	rect(context, 134, 159, 1, 4, '#7aa8d0');
	track(context, [left(0.7, 0.2), [70, 172], [96, 178], [118, 176]], '#141410', 1);
	rect(context, 116, 174, 8, 4, '#222220');
	rect(context, 118, 175, 2, 1, '#c02020');
}

//the light falls off towards the door and the far end of the bookcase; the TV and the screen of the 486 glow cold in the dark
function paintGlows(context, width, height) {
	for (let step = 0; step < 6; step++)
		rect(context, 0, 0, 24 + step * 18, height, fade('#0c0e08', 0.07));

	for (let step = 0; step < 3; step++)
		rect(context, width - 12 - step * 12, 0, 12 + step * 12, height, fade('#0c0e08', 0.06));

	glow(context, ...left(0.71, 0.31), 34, 26, '#6a9ae0', 0.3, 12);
	glow(context, 58, 176, 34, 9, '#6a9ae0', 0.2, 12);
	glow(context, ...left(0.49, 0.36), 20, 16, '#70d0b0', 0.2, 12);
}

//along the long wall: the sofa with its cushions and blanket, the desk with the 486, the TV on its stand with the Sega, and the door
function paintLeft(context) {
	paintOn(context, left, 0.08, 0.34, 0, 0.26, '#6a2e2e');
	paintOn(context, left, 0.08, 0.34, 0.22, 0.26, '#7a3a3a');
	paintOn(context, left, 0.08, 0.34, -0.08, 0.14, '#7a3a3a');
	paintOn(context, left, 0.08, 0.34, 0.12, 0.14, '#8a4a4a');
	paintOn(context, left, 0.205, 0.215, -0.08, 0.26, '#5a2424');
	paintOn(context, left, 0.06, 0.09, -0.08, 0.2, '#5a2424');
	paintOn(context, left, 0.33, 0.36, -0.08, 0.2, '#5a2424');
	paintOn(context, left, 0.1, 0.16, 0.13, 0.22, '#e0c040');
	paintOn(context, left, 0.26, 0.33, 0.02, 0.2, '#3a5a8a');
	paintOn(context, left, 0.26, 0.33, 0.1, 0.12, '#e8e0d0');
	paintOn(context, left, 0.38, 0.6, 0.2, 0.23, '#5a3a20');
	paintOn(context, left, 0.38, 0.6, 0.225, 0.23, '#7a5230');
	paintOn(context, left, 0.39, 0.41, 0, 0.2, '#4a3018');
	paintOn(context, left, 0.57, 0.59, 0, 0.2, '#4a3018');
	paintOn(context, left, 0.5, 0.57, 0.02, 0.19, '#c8c0b0');
	paintOn(context, left, 0.51, 0.56, 0.14, 0.17, '#3a3a3a');
	paintOn(context, left, 0.51, 0.56, 0.1, 0.11, '#8a8478');
	paintOn(context, left, 0.42, 0.56, 0.24, 0.46, '#c8c0b0');
	paintOn(context, left, 0.42, 0.56, 0.44, 0.46, '#e0d8c8');
	paintOn(context, left, 0.44, 0.54, 0.29, 0.43, '#204060');
	paintOn(context, left, 0.455, 0.5, 0.33, 0.4, '#40a060');
	paintOn(context, left, 0.5, 0.525, 0.31, 0.36, '#e0c040');
	paintOn(context, left, 0.46, 0.52, 0.23, 0.245, '#a8a090');
	paintOn(context, left, 0.4, 0.42, 0.23, 0.3, '#f0f0f0');
	paintOn(context, left, 0.385, 0.4, 0.23, 0.27, '#2a2a2a');
	paintOn(context, left, 0.66, 0.76, 0, 0.2, '#4a3a2a');
	paintOn(context, left, 0.66, 0.76, 0.19, 0.2, '#6a5438');
	paintOn(context, left, 0.67, 0.75, 0.04, 0.16, '#3a2c1e');
	paintOn(context, left, 0.68, 0.74, 0.06, 0.1, '#1a1a1a');
	paintOn(context, left, 0.64, 0.78, 0.2, 0.42, '#2a2a2a');
	paintOn(context, left, 0.64, 0.78, 0.4, 0.42, '#3a3a3a');
	paintOn(context, left, 0.655, 0.765, 0.24, 0.39, '#3a5a8a');
	paintOn(context, left, 0.7, 0.705, 0.42, 0.5, '#8a8a8a');
	track(context, [left(0.702, 0.5), left(0.68, 0.56)], '#8a8a8a', 1);
	track(context, [left(0.702, 0.5), left(0.725, 0.56)], '#8a8a8a', 1);
	paintOn(context, left, 0.83, 0.98, 0, 0.64, '#4a3018');
	paintOn(context, left, 0.84, 0.97, 0, 0.62, '#6a4a2a');
	paintOn(context, left, 0.86, 0.95, 0.34, 0.58, '#5c3e22');
	paintOn(context, left, 0.86, 0.95, 0.04, 0.28, '#5c3e22');
	paintOn(context, left, 0.86, 0.875, 0.28, 0.32, '#c8a848');
	paintOn(context, left, 0.79, 0.82, 0.5, 0.52, '#3a2a1a');
	paintOn(context, left, 0.795, 0.815, 0.26, 0.5, '#3a4a6a');
}

//the shelves: the Sierra shelf hanging on its one nail, a little crooked, and the bookcase of older games on its feet beside it
function paintShelves(context) {
	for (const [from, to, colour, other] of shelves) {
		paintOn(context, right, from - 0.008, to + 0.008, 0.09, 0.76, '#3a2410');
		paintOn(context, right, from, to, 0.1, 0.75, '#5a3a20');
		for (let row = 0; row < 4; row++) {
			paintOn(context, right, from, to, 0.125 + row * 0.15, 0.14 + row * 0.15, '#7a5230');
			for (let box = 0; box < 6; box++) {
				const along = from + 0.015 + box * (to - from - 0.02) / 6,
					tall = (box * 5 + row * 3) % 4 * 0.008;

				paintOn(context, right, along, along + (to - from) / 9, 0.14 + row * 0.15, 0.26 + row * 0.15 - tall, box % 2 ? colour : other);
				paintOn(context, right, along, along + (to - from) / 9, 0.2 + row * 0.15, 0.22 + row * 0.15, '#e8e0d0');
				paintOn(context, right, along, along + 0.006, 0.14 + row * 0.15, 0.26 + row * 0.15 - tall, fade('#ffffff', 0.2));
			}
		}
	}

	const [nailX, nailY] = right(0.28, 0.8).map(Math.round);
	track(context, [right(0.2, 0.75), [nailX, nailY], right(0.36, 0.75)], '#2a2a1a', 1);
	rect(context, nailX, nailY - 1, 2, 2, '#c8c8c8');
	track(context, [[nailX + 1, nailY + 1], [nailX + 4, nailY + 7], [nailX + 2, nailY + 12]], fade('#3a4a2a', 0.7), 1);
	paintOn(context, right, 0.54, 0.9, 0, 0.1, '#4a3018');
	paintOn(context, right, 0.56, 0.88, 0.02, 0.08, '#5a3a20');
	paintOn(context, right, 0.92, 0.99, 0, 0.3, '#3a6a3a');
	paintOn(context, right, 0.93, 0.98, 0, 0.1, '#8a5a3a');
	paintOn(context, right, 0.6, 0.7, 0.76, 0.84, '#c8a848');
	paintOn(context, right, 0.74, 0.8, 0.76, 0.86, '#e8e0d0');
}

//the TV runs the Sega's demo, the game on the 486 waits with its turbo light lit, and the clock goes
function paintLife(context, time) {
	const hand = time / 60000 * Math.PI * 2,
		[clockX, clockY] = left(0.49, 0.72),
		frame = Math.floor(time / 400);

	paintOn(context, left, 0.655, 0.765, 0.24, 0.39, ['#3a5a8a', '#4a6a9a', '#3a6a7a'][frame % 3]);
	paintOn(context, left, 0.67 + frame % 5 * 0.015, 0.69 + frame % 5 * 0.015, 0.27, 0.31, '#f0e040');
	paintOn(context, left, 0.655, 0.765, 0.24, 0.26, '#3a8a3a');
	if (frame % 2)
		paintOn(context, left, 0.45, 0.455, 0.3, 0.32, '#e8e0d0');

	paintOn(context, left, 0.553, 0.562, 0.15, 0.16, Math.floor(time / 900) % 5 ? '#f0c020' : '#806010');
	track(context, [[clockX, clockY], [clockX + Math.sin(hand) * 4, clockY - Math.cos(hand) * 5]], '#1a1a1a', 1);
	track(context, [[clockX, clockY], [clockX - 2, clockY - 2]], '#1a1a1a', 1);
}
