import { ellipse, fade, finish, glow, rect, speckle, track } from '../../engine/paint.js';
import { flatWall, paintCornerRoom, plane, smallLettering } from '../view.js';

//the guard room next to the cell: the guards sleep, Marinel's harmless things wait on the table, the weapons stay locked up
//the guard room is seen from the corner by the cells: the cells are nearest, the guards sleep at the table, the door is at the far end
const long = plane(0, 168, 180, 290, 138, 104),
	short = plane(290, 138, 104, 320, 150, 130),
	wall = flatWall(long, 156, [0.5, 0.8]),
	seats = wall.forward(3),
	table = wall.forward(6),
	things = wall.forward(12);

export default {
	name: 'Guard room',
	music: 'tension',
	background: paintBackground,
	walkArea: [0, 186, 290, 156, 320, 166, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.85, bottom: 199, bottomScale: 1.1 },
	entries: {
		cell: { x: 30, y: 192, dir: 'E' }
	},
	onEnter: async (g, { entry }) => {
		if (entry !== 'cell' || !g.flag('nyStash'))
			return;

		await g.cutscene(async () => {
			await g.walk(150, 180);
			g.face('N');
			g.state.inventory = g.flag('nyStash');
			g.setFlag('nyStash', false);
			g.sound('snore');
			await g.narrate('On the table: the wallet, the briefcase and the rest of Marinel\'s things. He takes them back, quietly.');
			await g.say('The weapons are in the locked cabinet. The New York police can keep them. Let them explain the launcher.');
		});
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'guards',
			name: 'Sleeping guards',
			...seats.area(120, 110, 70, 40),
			draw: paintSnore,
			look: g => g.say('Two guards, asleep over their coffee. New York\'s finest, resting.'),
			interact: g => g.say('Let sleeping policemen lie.')
		},
		{
			id: 'table',
			name: 'Table',
			...things.area(110, 136, 90, 14),
			look: g => g.say('The table where my things were. Now there\'s only coffee and doughnuts.')
		},
		{
			id: 'cabinet',
			name: 'Cabinet',
			...wall.forward(8).area(220, 90, 30, 62),
			look: g => g.say('A locked cabinet with my water pistol in it. And the rest. Evidence.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. And I\'m in no hurry to explain a bullet launcher twice.');
			}
		},
		{
			id: 'cells',
			name: 'Cells',
			...wall.area(0, 70, 90, 86),
			look: g => g.say('Other cells, other prisoners. One of them waves. I don\'t wave back.')
		},
		{
			id: 'door',
			name: 'Door out',
			...wall.area(276, 90, 30, 66),
			walkTo: { x: 264, y: 164, dir: 'N' },
			look: g => g.say('The door out. Unlocked. The guards trust their own snoring.'),
			exit: { room: 'nyStreet', entry: 'prison' }
		}
	]
};

//the guards breathe, and a Z rises from each of them, one after the other
function paintSnore(context, time) {
	const rise = Math.floor(time / 60) % 30,
		breath = Math.sin(time / 900) > 0 ? 1 : 0;

	seats.paint(context, 127, 119 - breath, 10, 1, '#3a4a7a');
	seats.paint(context, 171, 118 - breath, 10, 1, '#3a4a7a');
	for (const [x, offset] of [[134, 0], [180, 15]]) {
		const y = 104 - (rise + offset) % 30;
		seats.paint(context, x, y, 5, 1, '#f0f0f0');
		seats.paint(context, x + 2, y + 1, 1, 2, '#f0f0f0');
		seats.paint(context, x, y + 3, 5, 1, '#f0f0f0');
	}
}

function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, short, { ceiling: '#4a4a42', wall: '#8c8878', wallDither: '#807c6c', side: '#74705f', sideDither: '#686454', floor: '#6a6e5c', floorDither: '#5e6252' });
	paintWalls(context);
	paintFloor(context);
	paintCells(context);
	paintBoard(context);
	paintGuards(context);
	paintCabinet(context);
	paintDoor(context);
	paintCorner(context);
	finish(context, width, height, { light: '#f8f0d0', shade: '#14141c', tone: 0.18, vignette: 0.45, colors: 192 });
}

//the same two paints as in the cell, and the strip light with one dead tube
function paintWalls(context) {
	wall.paint(context, 0, 96, 320, 60, '#4e5e52', '#44544a', 0.3);
	wall.paint(context, 0, 96, 320, 2, '#3a4a40');
	for (let row = 0; row < 20; row++) {
		wall.paint(context, 0, row * 8, 320, 1, fade('#2a2a2a', 0.18));
		for (let x = row % 2 * 10; x < 320; x += 20)
			wall.paint(context, x, row * 8, 1, 8, fade('#2a2a2a', 0.12));
	}

	wall.paint(context, 116, 26, 84, 6, '#3a3a40');
	wall.paint(context, 118, 32, 80, 2, '#f8f8e0');
	wall.paint(context, 118, 35, 80, 2, '#7a7a70');
	glow(context, ...wall.at(158, 34), 80, 40, '#f8f8e0', 0.35);
}

//linoleum squares, scuffed where the chairs are, and the bar Marinel filed off
function paintFloor(context) {
	speckle(context, 0, 138, 320, 62, '#787c68', 260, 61);
	speckle(context, 0, 138, 320, 62, '#54584a', 260, 62);
	for (let depth = 10; depth < 60; depth += 12)
		track(context, [wall.forward(depth).at(0, 156), wall.forward(depth).at(320, 156)], fade('#2a2a2a', 0.25), 1);

	for (let x = 20; x < 330; x += 30)
		track(context, [wall.at(x, 156), wall.forward(60).at(x, 156)], fade('#2a2a2a', 0.25), 1);

	track(context, [wall.forward(9).at(20, 156), wall.forward(11).at(38, 156)], '#1a1a1a', 2);
	speckle(context, 14, 176, 30, 8, '#a8a8a0', 8, 63);
}

//the cells: round bars, the gap of the one that was filed through, and two prisoners in orange
function paintCells(context) {
	wall.paint(context, 0, 70, 90, 86, '#4a4a44', '#42423c', 0.3);
	wall.paint(context, 44, 70, 3, 86, '#5a5a52');
	for (const [x, y, skin] of [[58, 112, '#d8b090'], [74, 118, '#8a6040']]) {
		wall.paint(context, x, y, 9, 34, '#c87830');
		wall.paint(context, x, y, 2, 34, '#a85e20');
		wall.paint(context, x + 1, y - 8, 7, 8, skin);
		wall.paint(context, x + 1, y - 9, 7, 3, '#2a2018');
		wall.paint(context, x + 3, y + 8, 4, 3, '#f0f0e8');
	}

	wall.paint(context, 12, 138, 26, 4, '#6a6a5a');
	wall.paint(context, 12, 142, 3, 14, '#3a3a36');
	for (let x = 2; x < 90; x += 7) {
		if (x > 14 && x < 30)
			continue;

		wall.paint(context, x, 70, 3, 86, '#1a1a1a');
		wall.paint(context, x, 70, 1, 86, '#5a5a60');
	}

	for (const y of [70, 110, 152])
		wall.paint(context, 0, y, 90, 3, '#1a1a1a');

	wall.paint(context, 16, 110, 14, 3, '#7a7a6a');
	wall.paint(context, 16, 70, 3, 10, '#1a1a1a');
	wall.paint(context, 23, 70, 3, 6, '#1a1a1a');
}

//the wanted board, the clock at ten past three, the duty roster and the rack of truncheons
function paintBoard(context) {
	wall.paint(context, 96, 56, 40, 34, '#6a4a2a');
	wall.paint(context, 98, 58, 36, 30, '#b89868');
	for (const [x, y, skin, hair] of [[100, 60, '#d8b090', '#2a2018'], [112, 60, '#8a6040', '#101010'], [124, 60, '#e0c0a0', '#a84a20'], [106, 75, '#c89070', '#5a5a5a']]) {
		wall.paint(context, x, y, 9, 12, '#e8e0c8');
		wall.paint(context, x + 2, y + 2, 5, 5, skin);
		wall.paint(context, x + 2, y + 1, 5, 2, hair);
		wall.paint(context, x + 1, y + 9, 7, 1, '#3a3a3a');
	}

	wall.paint(context, 119, 76, 12, 9, '#c83030');
	const [x, y] = wall.at(158, 52).map(Math.round);
	ellipse(context, x, y, 7, 7, '#2a2a2e');
	ellipse(context, x, y, 6, 6, '#f0f0e0');
	rect(context, x, y - 4, 1, 4, '#101010');
	rect(context, x, y, 4, 1, '#101010');
	wall.paint(context, 196, 60, 16, 24, '#e8e0c8');
	for (let row = 0; row < 6; row++)
		wall.paint(context, 198, 63 + row * 3, row % 2 ? 9 : 12, 1, '#5a5a6a');

	wall.paint(context, 254, 96, 20, 3, '#4a3018');
	for (const peg of [257, 263, 269])
		wall.paint(context, peg, 99, 2, 18, '#1a1a1a');

	wall.paint(context, 256, 86, 10, 5, '#1a2a4a');
	wall.paint(context, 255, 91, 13, 1, '#101010');
}

//one guard with his head on his arms, one tipped back with his cap over his eyes and his feet up; coffee, doughnuts, cards and keys
function paintGuards(context) {
	seats.paint(context, 122, 122, 3, 34, '#3a2a1a');
	seats.paint(context, 126, 120, 12, 16, '#2a3a6a');
	seats.paint(context, 166, 112, 3, 44, '#3a2a1a');
	seats.paint(context, 170, 118, 12, 18, '#2a3a6a');
	seats.paint(context, 174, 121, 3, 3, '#c8a848');
	seats.paint(context, 172, 109, 8, 8, '#c89070');
	seats.paint(context, 171, 107, 10, 4, '#1a2a4a');
	seats.paint(context, 170, 111, 12, 1, '#101010');
	table.table(context, 110, 136, 90, 12, '#6a4a2a', '#4a3018');
	table.paint(context, 122, 131, 20, 5, '#2a3a6a');
	table.forward(2).paint(context, 127, 128, 10, 6, '#d8b090');
	table.forward(2).paint(context, 127, 127, 10, 3, '#5a3a1a');
	things.paint(context, 172, 131, 16, 3, '#1a2a4a');
	things.paint(context, 188, 129, 4, 5, '#101010');
	table.forward(3).paint(context, 146, 131, 4, 5, '#f0f0f0');
	table.forward(3).paint(context, 160, 131, 4, 5, '#f0f0f0');
	table.forward(3).paint(context, 147, 131, 2, 1, '#4a3018');
	things.paint(context, 146, 132, 14, 4, '#e890a8');
	things.paint(context, 148, 133, 4, 2, '#c89050');
	things.paint(context, 154, 133, 3, 2, '#c89050');
	things.paint(context, 114, 133, 12, 3, '#e8e8e0');
	things.paint(context, 115, 134, 10, 1, '#7a7a7a');
	for (const card of [130, 134, 138])
		things.paint(context, card, 134, 3, 2, '#f8f8f8');

	things.paint(context, 164, 134, 4, 2, '#c8a848');
	wall.forward(16).box(context, 98, 146, 9, 10, 5, '#5a6a5a', '#e890a8', '#4a5a4a');
}

//the evidence cabinet: wire glass with the launcher behind it, and a padlock
function paintCabinet(context) {
	const front = wall.forward(8);
	wall.box(context, 220, 90, 30, 66, 8, '#5a6a5a', '#6a7a6a', '#4a5a4a');
	front.paint(context, 223, 94, 24, 30, '#2a3430');
	front.paint(context, 226, 106, 16, 4, '#8a8a90');
	front.paint(context, 226, 110, 4, 6, '#8a8a90');
	front.paint(context, 242, 105, 3, 6, '#5a5a60');
	for (let x = 225; x < 247; x += 4)
		front.paint(context, x, 94, 1, 30, fade('#c8d0c8', 0.3));

	for (let y = 98; y < 124; y += 4)
		front.paint(context, 223, y, 24, 1, fade('#c8d0c8', 0.3));

	front.paint(context, 233, 126, 5, 6, '#c8a848');
	front.paint(context, 234, 124, 3, 2, '#8a7830');
	front.paint(context, 223, 136, 24, 16, '#4a5a4a');
	wall.paint(context, 214, 62, 42, 9, '#e8e0c8');
	for (const [index, letter] of [...'EVIDENCE'].entries())
		smallLettering(context, letter, ...wall.at(217 + index * 4.6, 64).map(Math.round), '#a82020');

	wall.forward(4).paint(context, 224, 82, 12, 8, '#3a3a40');
	wall.forward(4).paint(context, 226, 84, 5, 4, '#1a1a1a');
	wall.forward(4).paint(context, 234, 72, 1, 10, '#8a8a90');
}

//the door out: heavy, with a wired window on the night, its key in the lock and the exit lamp over it
function paintDoor(context) {
	wall.paint(context, 274, 88, 34, 68, '#2a2a2e');
	wall.paint(context, 276, 90, 30, 66, '#5a4632', '#4e3c2a', 0.3);
	wall.paint(context, 281, 96, 20, 22, '#1a2440');
	wall.paint(context, 283, 106, 6, 12, '#2a3458');
	wall.paint(context, 292, 100, 2, 2, '#f8e8a0');
	for (let x = 283; x < 301; x += 4)
		wall.paint(context, x, 96, 1, 22, fade('#c8d0c8', 0.35));

	for (let y = 100; y < 118; y += 4)
		wall.paint(context, 281, y, 20, 1, fade('#c8d0c8', 0.35));

	wall.paint(context, 298, 124, 5, 8, '#8a8a90');
	wall.paint(context, 300, 127, 2, 2, '#c8a848');
	wall.paint(context, 301, 127, 4, 1, '#c8a848');
	wall.paint(context, 280, 76, 24, 9, '#1a4a2a');
	for (const [index, letter] of [...'EXIT'].entries())
		smallLettering(context, letter, ...wall.at(283 + index * 4.6, 78).map(Math.round), '#a8f8b0');
}

//the coffee machine on its shelf and the water cooler
function paintCorner(context) {
	wall.box(context, 200, 122, 16, 4, 6, '#4a3018', '#6a4a2a', '#3a2410');
	wall.forward(2).paint(context, 202, 106, 12, 16, '#3a3a40');
	wall.forward(2).paint(context, 204, 108, 8, 3, '#c83030');
	wall.forward(3).paint(context, 204, 115, 8, 7, '#a8c0c8');
	wall.forward(3).paint(context, 204, 118, 8, 4, '#3a2410');
	wall.box(context, 256, 126, 14, 30, 6, '#d8d8d0', '#e8e8e0', '#a8a8a0');
	wall.forward(3).paint(context, 258, 108, 10, 18, '#88b8e0');
	wall.forward(3).paint(context, 258, 108, 3, 18, '#b8d8f0');
	wall.forward(6).paint(context, 261, 134, 2, 2, '#3050c0');
	wall.forward(6).paint(context, 265, 134, 2, 2, '#c83030');
}

//the fan turns, the dead tube tries, the coffee drips, a prisoner waves and bubbles rise in the cooler
function paintLife(context, time) {
	const turn = time / 260,
		wave = Math.floor(time / 300) % 6 < 3 ? 0 : 3,
		drop = time % 1800,
		bubble = time % 2600;

	rect(context, 282, 0, 1, 22, '#2a2a2e');
	ellipse(context, 282, 23, 3, 2, '#3a3a40');
	for (const blade of [0, 2.1, 4.2])
		track(context, [[282, 23], [282 + Math.cos(turn + blade) * 20, 23 + Math.sin(turn + blade) * 5]], '#2a2a2e', 2);

	if (time % 4700 < 90 || time % 6100 < 50)
		wall.paint(context, 118, 35, 80, 2, '#f8f8e0');

	wall.paint(context, 67 + wave, 100, 3, 12, '#c87830');
	wall.paint(context, 67 + wave, 97, 3, 3, '#d8b090');
	if (drop < 500)
		wall.forward(3).paint(context, 208, 112 + Math.floor(drop / 100), 1, 2, '#3a2410');

	if (bubble < 1200)
		wall.forward(3).paint(context, 262 + bubble % 3, 124 - Math.floor(bubble / 80), 2, 2, '#d8f0f8');
}
