import { ellipse, fade, finish, glow, rect, speckle, track } from '../../engine/paint.js';
import { paintPerson } from '../people.js';
import { flatWall, outline, paintCornerRoom, paintShaded, paintShadows, plane, shadeOn, smallLettering } from '../view.js';

//the guard room next to the cell: the guards sleep, Marinel's harmless things wait on the table, the weapons stay locked up
//the guard room is seen from the corner by the cells: the cells are nearest, the guards sleep at the table, the door is at the far end
const long = plane(0, 168, 180, 290, 138, 104),
	short = plane(290, 138, 104, 320, 150, 130),
	wall = flatWall(long, 156, [0.5, 0.8]),
	seats = wall.forward(3),
	table = wall.forward(6),
	things = wall.forward(12),
	//a point of the floor so many pixels of floor out from the wall, and a rectangle of the flat layout as corners on the wall
	ground = (x, depth) => wall.forward(depth).at(x, 156),
	onWall = (x, y, width, height) => outline(long, x / 320, (x + width) / 320, (156 - y - height) / 156, (156 - y) / 156),
	tube = '#f0ecc8',
	shadow = '#0c0c12';

export default {
	name: 'rooms.guardRoom',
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
			await g.narrate('guardRoom.onTableWalletBriefcase'); //On the table: the wallet, the briefcase and the rest of Marinel's things. He takes them back, quietly.
			await g.say('guardRoom.weaponsAreInLockedCabinet'); //The weapons are in the locked cabinet. The New York police can keep them. Let them explain the launcher.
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
			name: 'guardRoom.guards',
			...seats.area(120, 110, 70, 40),
			draw: paintSnore,
			look: g => g.say('guardRoom.twoGuardsAsleepOver'), //Two guards, asleep over their coffee. New York's finest, resting.
			interact: g => g.say('guardRoom.letSleepingPolicemenLie') //Let sleeping policemen lie.
		},
		{
			id: 'table',
			name: 'guardRoom.table',
			...things.area(110, 136, 90, 14),
			look: g => g.say('guardRoom.tableWhereMyThingsWere') //The table where my things were. Now there's only coffee and doughnuts.
		},
		{
			id: 'cabinet',
			name: 'guardRoom.cabinet',
			...wall.forward(8).area(220, 90, 30, 62),
			look: g => g.say('guardRoom.lockedCabinetWithMyWater'), //A locked cabinet with my water pistol in it. And the rest. Evidence.
			interact: async g => {
				g.sound('locked');
				await g.say('guardRoom.lockedAndImInNo'); //Locked. And I'm in no hurry to explain a bullet launcher twice.
			}
		},
		{
			id: 'cells',
			name: 'guardRoom.cells',
			...wall.area(0, 70, 90, 86),
			look: g => g.say('guardRoom.otherCellsOtherPrisonersOne') //Other cells, other prisoners. One of them waves. I don't wave back.
		},
		{
			id: 'door',
			name: 'guardRoom.door',
			...wall.area(276, 90, 30, 66),
			walkTo: { x: 264, y: 164, dir: 'N' },
			look: g => g.say('guardRoom.doorOutUnlockedGuardsTrust'), //The door out. Unlocked. The guards trust their own snoring.
			exit: { room: 'nyStreet', entry: 'prison' }
		}
	]
};

//a Z rises from each of them, one after the other
function paintSnore(context, time) {
	const rise = Math.floor(time / 60) % 30;

	for (const [x, offset] of [[134, 0], [180, 15]]) {
		const y = 104 - (rise + offset) % 30;
		seats.paint(context, x, y, 5, 1, '#f0f0f0');
		seats.paint(context, x + 2, y + 1, 1, 2, '#f0f0f0');
		seats.paint(context, x, y + 3, 5, 1, '#f0f0f0');
	}
}

//late at night, lit only by the strip light over the table: the wall is bright round it and falls off towards the cells, the door
//and the ceiling, the floor is lit under the table, and what stands by the wall throws its shadow away from the tube
function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, short, { ceiling: '#3a3a34',
		wall: ['#3e3c34', '#5e5a4c', '#86826c', '#a09a80', '#8a856e', '#5c584a', '#3e3c34'], side: ['#36342e', '#2a2a26'],
		floor: ['#5a5e4c', '#464a3c', '#2c2e26'] });

	paintShaded(context, [76, 0, 320, 0, 320, 20, 290, 34], ['#58564a', '#3a3a34'], 10, true);
	paintWalls(context, width, height);
	paintFloor(context);
	paintCells(context);
	paintBoard(context);
	paintGuards(context);
	paintDoor(context);
	paintCorner(context);
	paintCastShadows(context, width, height);
	paintCabinet(context);
	finish(context, width, height, { light: '#f0ecc8', shade: '#14141c', tone: 0.2, vignette: 0.45, colors: 192 });
}

//the same two paints as in the cell, darker towards the ceiling and the floor, the shadows of what hangs on it,
//and the strip light with one dead tube
function paintWalls(context, width, height) {
	shadeOn(context, long, 0, 1, 0, 60 / 156, ['#222a24', '#36463a', '#506454', '#5a6e5c', '#4a5c4e', '#303c34', '#222a24'], 16, true);
	for (const [y, alpha] of [[0, 0.32], [8, 0.24], [16, 0.16], [24, 0.08], [140, 0.1], [148, 0.2]])
		wall.paint(context, 0, y, 320, 8, fade('#14141c', alpha));

	wall.paint(context, 0, 96, 320, 2, '#2a362e');
	wall.paint(context, 70, 96, 180, 1, fade(tube, 0.3));
	for (let row = 0; row < 20; row++) {
		wall.paint(context, 0, row * 8, 320, 1, fade('#2a2a2a', 0.18));
		for (let x = row % 2 * 10; x < 320; x += 20)
			wall.paint(context, x, row * 8, 1, 8, fade('#2a2a2a', 0.12));
	}

	paintShadows(context, width, height, [onWall(93, 59, 40, 34), onWall(198, 62, 16, 25), onWall(216, 64, 42, 9), onWall(202, 126, 17, 4),
		onWall(205, 108, 12, 14)], shadow, 0.42);
	glow(context, ...wall.at(158, 40), 110, 60, tube, 0.2, 16);
	glow(context, ...wall.at(158, 33), 56, 16, tube, 0.35, 14);
	wall.paint(context, 116, 26, 84, 6, '#3a3a40');
	wall.paint(context, 116, 26, 84, 1, '#5a5a60');
	wall.paint(context, 118, 32, 80, 2, '#f8f8e0');
	wall.paint(context, 118, 35, 80, 2, '#7a7a70');
}

//the shadows the tube throws: the table's under it, the cabinet's long one along the wall and the floor to its right,
//and short ones under what hangs on the wall
function paintCastShadows(context, width, height) {
	paintShadows(context, width, height, [
		[...ground(101, 7), ...ground(208, 7), ...ground(213, 22), ...ground(97, 22)],
		[...ground(96, 21), ...ground(107, 21), ...ground(106, 24), ...ground(93, 24)],
		[...wall.at(250, 90), ...wall.at(320, 134), ...wall.at(320, 156), ...wall.at(250, 156)],
		[...ground(220, 8), ...ground(290, 17), ...ground(340, 17), ...ground(320, 0), ...ground(250, 0)]
	], shadow, 0.42);
}

//linoleum squares, scuffed where the chairs are, and the bar Marinel filed off
function paintFloor(context) {
	glow(context, ...ground(156, 16), 100, 24, tube, 0.32, 16);
	speckle(context, 0, 138, 320, 62, '#6a6e5a', 260, 61);
	speckle(context, 0, 138, 320, 62, '#3e4236', 260, 62);
	for (let depth = 10; depth < 60; depth += 12)
		track(context, [wall.forward(depth).at(0, 156), wall.forward(depth).at(320, 156)], fade('#2a2a2a', 0.25), 1);

	for (let x = 20; x < 330; x += 30)
		track(context, [wall.at(x, 156), wall.forward(60).at(x, 156)], fade('#2a2a2a', 0.25), 1);

	track(context, [wall.forward(9).at(20, 156), wall.forward(11).at(38, 156)], '#1a1a1a', 2);
	speckle(context, 14, 176, 30, 8, '#a8a8a0', 8, 63);
}

const prisoners = [
		{ coat: '#c87830', pants: '#c87830', skin: '#d8b090', hair: '#2a2018', top: 'tee', cut: 'tousled' },
		{ coat: '#c87830', pants: '#c87830', skin: '#8a6040', hair: '#1a1410', top: 'tee', cut: 'bald' }
	],
	//one guard has laid his head on his arms on the table, the other leans back with his feet on it and his cap over his eyes
	guards = [
		{ coat: '#2a3a6a', pants: '#1e2a4e', hair: '#5a3a1a', top: 'uniform', trim: '#c8a848', poses: { slumps: { side: true, lean: 0.95, hands: [[17, 12], [17.6, 13]] } } },
		{
			coat: '#2a3a6a',
			pants: '#1e2a4e',
			skin: '#c89070',
			shoes: '#101010',
			top: 'uniform',
			trim: '#c8a848',
			build: 'large',
			poses: { tips: { side: true, lean: -0.3, feetUp: true, hands: [[12.6, 25], [13, 25.6]] } },
			wear: context => {
				context.shape([[3.4, 4], [4, 0], [7, -1.8], [11, -1], [12.8, 3], [12.6, 5]], '#1a2a4a');
				context.shape([[10, 3.6], [15, 6.4], [14.6, 8], [10, 6.4]], '#101010');
			}
		}
	];

//the cells: round bars, the gap of the one that was filed through, and two prisoners in orange
function paintCells(context) {
	shadeOn(context, long, 0, 90 / 320, 0, 86 / 156, ['#1c1c1a', '#2a2a26', '#3a3a34'], 10, true);
	wall.paint(context, 44, 70, 3, 86, '#44443e');
	for (const [index, x] of [60, 77].entries()) {
		const [middle, foot] = wall.at(x, 155);
		paintPerson(context, middle, foot, foot - wall.at(x, 104 + index * 5)[1], prisoners[index], { dir: index ? 'W' : 'S' });
	}

	wall.paint(context, 12, 138, 26, 4, '#6a6a5a');
	wall.paint(context, 12, 142, 3, 14, '#3a3a36');
	for (let x = 2; x < 90; x += 7) {
		if (x > 14 && x < 30)
			continue;

		wall.paint(context, x, 70, 3, 86, '#1a1a1a');
		wall.paint(context, x + 2, 70, 1, 86, fade('#8a8a80', 0.2 + x / 200));
	}

	for (const y of [70, 110, 152]) {
		wall.paint(context, 0, y, 90, 3, '#1a1a1a');
		wall.paint(context, 0, y, 90, 1, fade('#8a8a80', 0.4));
	}

	wall.paint(context, 16, 110, 14, 3, '#7a7a6a');
	wall.paint(context, 16, 70, 3, 10, '#1a1a1a');
	wall.paint(context, 23, 70, 3, 6, '#1a1a1a');
}

//the faces on the wanted posters, by where they hang
const wanted = {
	100: { coat: '#4a5a4a', skin: '#d8b090', hair: '#2a2018', moustache: true },
	112: { coat: '#5a3a3a', skin: '#8a6040', hair: '#101010', cut: 'bald' },
	124: { coat: '#3a4a6a', skin: '#e0c0a0', hair: '#a84a20', cut: 'tousled' },
	106: { coat: '#4a4a4a', skin: '#c89070', hair: '#5a5a5a', cut: 'receding', beard: '#6a6a6a' }
};

//the wanted board, the clock at ten past three, the duty roster and the rack of truncheons
function paintBoard(context) {
	wall.paint(context, 96, 56, 40, 34, '#6a4a2a');
	wall.paint(context, 98, 58, 36, 30, '#b89868');
	for (const [x, y] of [[100, 60], [112, 60], [124, 60], [106, 75]]) {
		wall.paint(context, x, y, 9, 12, '#e8e0c8');
		const [faceX, chin] = wall.at(x + 4.5, y + 8);
		paintPerson(context, faceX, chin + 27, 36, wanted[x], { low: chin });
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
	seats.paint(context, 166, 112, 3, 44, '#3a2a1a');
	const [slumped, tipped] = [seats.at(128, 156), seats.at(172, 156)];
	paintPerson(context, ...slumped, 50, guards[0], { dir: 'E', sitting: true, pose: 'slumps' });
	paintPerson(context, ...tipped, 50, guards[1], { dir: 'E', sitting: true, pose: 'tips' });
	table.table(context, 110, 136, 90, 12, '#7e5a34', '#3e2814');
	track(context, [table.forward(12).at(110, 136), table.forward(12).at(200, 136)], fade(tube, 0.4), 1);
	paintPerson(context, ...tipped, 50, guards[1], { dir: 'E', sitting: true, pose: 'tips', low: table.at(180, 137)[1] });
	paintPerson(context, ...slumped, 50, guards[0], { dir: 'E', sitting: true, pose: 'slumps', low: table.at(136, 137)[1] });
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
	wall.box(context, 220, 90, 30, 66, 8, '#4a584a', '#7a8a78', '#647462');
	front.paint(context, 220, 90, 30, 1, fade(tube, 0.45));
	front.paint(context, 247, 90, 3, 66, fade('#14141c', 0.3));
	front.paint(context, 223, 94, 24, 30, '#222a26');
	front.paint(context, 226, 106, 16, 4, '#8a8a90');
	front.paint(context, 226, 110, 4, 6, '#8a8a90');
	front.paint(context, 242, 105, 3, 6, '#5a5a60');
	for (let x = 225; x < 247; x += 4)
		front.paint(context, x, 94, 1, 30, fade('#c8d0c8', 0.3));

	for (let y = 98; y < 124; y += 4)
		front.paint(context, 223, y, 24, 1, fade('#c8d0c8', 0.3));

	front.paint(context, 233, 126, 5, 6, '#c8a848');
	front.paint(context, 234, 124, 3, 2, '#8a7830');
	front.paint(context, 223, 136, 24, 16, '#3e4a3e');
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
	shadeOn(context, long, 276 / 320, 306 / 320, 0, 66 / 156, ['#5a4632', '#3a2c1e'], 8, true);
	wall.paint(context, 276, 90, 30, 1, fade(tube, 0.25));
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
	glow(context, ...wall.at(292, 80), 22, 14, '#60e080', 0.4, 14);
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
	wall.box(context, 256, 126, 14, 30, 6, '#c8c8c0', '#e8e8e0', '#d8d8d0');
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

	//an arm in orange through the bars
	track(context, [wall.at(66, 116), wall.at(70, 110), wall.at(68 + wave, 101)], '#a85e20', 4);
	track(context, [wall.at(66, 115), wall.at(70, 109), wall.at(68 + wave, 101)], '#c87830', 3);
	ellipse(context, ...wall.at(68 + wave, 99).map(Math.round), 2, 2, '#d8b090');
	if (drop < 500)
		wall.forward(3).paint(context, 208, 112 + Math.floor(drop / 100), 1, 2, '#3a2410');

	if (bubble < 1200)
		wall.forward(3).paint(context, 262 + bubble % 3, 124 - Math.floor(bubble / 80), 2, 2, '#d8f0f8');
}
