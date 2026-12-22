import { fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { flatWall, paintCornerRoom, paintShadows, plane } from '../view.js';

//the flat is lit only by the monitor, and dark after the fuses until the electrician has come round
const dark = g => g.flag('fusesOut');

//the flat is seen from its near right corner, looking left: the gamer's corner is nearest, the door at the far end
const long = plane(40, 136, 100, 320, 166, 176),
	short = plane(40, 136, 100, 0, 150, 130),
	wall = flatWall(long, 156, [-0.5, 0.8]),
	desk = wall.forward(5),
	cabinet = wall.forward(8),
	monitor = desk.at(234, 114);

//Andrew's flat: curtains drawn, a gamer's corner, a Sega, and the fuses behind the shoes in the shoe cabinet
export default {
	name: 'Andrew\'s flat',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 164, 40, 148, 320, 178, 320, 199, 0, 199],
	scaling: { top: 148, topScale: 0.8, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 62, y: 162, dir: 'S', sound: 'door' },
		interview: { x: 120, y: 180, dir: 'E', sound: 'door' }
	},
	onEnter: async (g, { entry }) => {
		const andrew = g.actor('andrew');
		Object.assign(andrew, { room: 'andrewFlat', x: 200, y: 174, visible: entry === 'interview' || g.flag('andrewDone') });
		if (entry !== 'interview')
			return;

		andrew.face(g.player);
		await g.cutscene(async () => {
			await g.say('andrew', 'The fuses are somewhere in here. Find them, that\'s your job... wait. You\'ve got no toolbox. You\'ve got a briefcase.');
			await g.say('An interview, for the readers. Since we\'re both sitting in the dark anyway.');
			await g.say('andrew', ['An interview. In the dark.', '...Well. No power, no games. There\'s nothing else to do. Go on.']);
		});
		await g.dialog('andrew');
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
			...wall.area(6, 90, 26, 66),
			walkTo: { x: 58, y: 158, dir: 'N' },
			look: g => g.say('The door out to the landing.'),
			exit: { room: 'andrewDoor', sound: 'door' }
		},
		{
			id: 'curtains',
			name: 'Curtains',
			...wall.area(60, 30, 60, 70),
			look: g => g.say('Curtains, drawn. Daylight gives a glare on the monitor, and Andrew can\'t have that.'),
			interact: g => g.say('Better not. He\'d know. They haven\'t been opened since the Velvet Revolution.')
		},
		{
			id: 'corner',
			name: 'Gamer\'s corner',
			...wall.area(190, 90, 120, 66),
			look: g => g.say('The gamer\'s corner: a chair moulded to one man, game boxes to the ceiling, and pizza crusts in strata.')
		},
		{
			id: 'computer',
			name: 'Computer',
			...desk.area(214, 100, 40, 34),
			draw: (context, time, g) => {
				if (!dark(g))
					desk.paint(context, 220, 104, 28, 20, (time / 300 | 0) % 2 ? '#40a0e0' : '#3090d0');
			},
			look: g => g.say(dark(g) ? 'The computer, dead. Somewhere a game is not being finished.' : 'Andrew\'s computer, mid-game and paused. A paused game, to Andrew, is a held breath.'),
			interact: g => g.say(g.flag('andrewDone') ? 'Andrew\'s. I\'d sooner touch a sleeping bear.' : 'I don\'t want to lose his save. He\'d hunt me down.')
		},
		{
			id: 'sega',
			name: 'Sega',
			...desk.area(262, 128, 22, 8),
			look: g => g.say('A Sega, for when the computer is busy. Two joypads, both chewed.')
		},
		{
			id: 'cabinet',
			name: 'Shoe cabinet',
			...cabinet.area(60, 120, 40, 36),
			walkTo: { x: 110, y: 168, dir: 'N' },
			look: g => g.say('A shoe cabinet. For a man who never goes out, a lot of shoes.'),
			interact: async g => {
				if (g.flag('foundFuses')) {
					await g.say('Shoes, pushed aside. Behind them, the fuses.');
					return;
				}

				g.setFlag('foundFuses');
				await g.say('Shoes, never worn. And behind the shoes... the fuses.');
			}
		},
		{
			id: 'fuses',
			name: 'Fuses',
			...cabinet.area(70, 126, 20, 12),
			visible: g => g.flag('foundFuses'),
			draw: (context, time, g) => {
				cabinet.paint(context, 70, 126, 20, 12, '#d8d8c8');
				for (const x of [73, 79, 85])
					cabinet.paint(context, x, 129, 3, g.flag('fusesOut') ? 3 : 6, '#c8a848');
			},
			walkTo: { x: 110, y: 168, dir: 'N' },
			look: g => g.say(g.flag('fusesOut') ? 'The fuses, unscrewed a turn. Enough.' : 'Three screw-in fuses. The whole flat runs through these.'),
			interact: blowFuses
		},
		{
			id: 'darkness',
			baseline: 1000,
			visible: dark,
			draw: paintDark
		}
	]
};

async function blowFuses(g) {
	if (g.flag('andrewDone') || !g.flag('flatOpen')) {
		await g.say('Not with Andrew here.');
		return;
	}

	if (g.flag('fusesOut')) {
		await g.say('They\'re out. Any more and I\'d be the one needing an electrician.');
		return;
	}

	g.setFlag('fusesOut');
	g.sound('powerDown');
	await g.narrate('Marinel unscrews the fuses a turn. The monitor dies, and the flat goes dark.');
	await g.say('Game over, Andrew. Now out, lock up, and wait.');
}

//Andrew has nothing to hide: Olda did not give even him the new address. Halfway through, the lights come back on.
export async function andrewReports(g) {
	await g.say('andrew', [
		'Olda? No idea. He moved last week, and he didn\'t give even me the new address.',
		'I\'m still sending the proofs to the old place. But he never misses the...'
	]);
	g.setFlag('fusesOut', false);
	g.sound('powerUp');
	await g.narrate('The lights come back on. The electrician has come round, stepped in behind Marinel, and screwed the fuses back in.');
	await g.say('andrew', 'Power! Where was I? Level nine.');
	await g.walk(243, 174, 'andrew');
	await g.say('He never misses the what?');
	g.sound('thud');
	await g.narrate('Andrew does not hear another word. Then, to be left alone, he tosses something over his shoulder.');
	await g.say('andrew', [
		'Here. My receiver. The blackout killed it, just before tonight\'s broadcast.',
		'Radio\'s show. Olda never misses it.'
	]);
	g.give('deadReceiver');
	g.setFlag('andrewDone');
	await g.say('A dead radio and a riddle. For Macrospore, that counts as progress.');
}

//a sunny afternoon behind curtains that stay drawn: the day only leaks in round them and through them, warm and dim at the far end,
//and the monitor lights the gamer's corner blue, casting the chair's shadow towards the camera
function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, short, { ceiling: '#16141e',
		wall: ['#262436', '#302c40', '#463846', '#363044', '#2a2a40', '#30384e', '#3c4e68', '#323e5a', '#22283a'],
		side: ['#1a1826', '#242232'], floor: ['#2e2422', '#261e1e', '#1a1418'] });
	paintWalls(context);
	paintFloor(context);
	paintShadows(context, width, height, [
		[...wall.forward(12).at(222, 156), ...wall.forward(12).at(240, 156), ...wall.forward(34).at(236, 156), ...wall.forward(34).at(208, 156)],
		[...wall.forward(10).at(192, 156), ...wall.forward(16).at(192, 156), ...wall.forward(22).at(176, 156), ...wall.forward(10).at(176, 156)]
	], '#08060e', 0.4);
	paintCabinet(context);
	paintCorner(context);
	//everything sinks into the dark, and the two lights bring back what they reach
	rect(context, 0, 0, width, height, fade('#0a0818', 0.4));
	glow(context, ...wall.at(90, 70), 80, 70, '#f8c890', 0.22, 16);
	glow(context, ...monitor, 120, 90, '#60a8f0', 0.4, 16);
	paintWindow(context);
	finish(context, width, height, { light: '#a8d0f8', shade: '#0c0a18', tone: 0.2, vignette: 0.4, colors: 192 });
}

//dark paper, the door with its chain, and posters of games
function paintWalls(context) {
	for (let x = 4; x < 320; x += 10)
		wall.paint(context, x, 0, 1, 156, fade('#100e20', 0.3));

	wall.paint(context, 0, 150, 320, 6, '#2a2a3a');
	wall.paint(context, 3, 87, 32, 69, '#2a1c10');
	wall.paint(context, 6, 90, 26, 66, '#3a2a1a');
	wall.paint(context, 9, 94, 20, 26, '#33241a');
	wall.paint(context, 9, 124, 20, 28, '#33241a');
	wall.paint(context, 27, 122, 3, 5, '#c8a848');
	track(context, [wall.at(30, 112), wall.at(36, 116), wall.at(36, 108)], '#a8a8a8', 1);
	wall.paint(context, 38, 100, 3, 3, '#8a6a3a');
	wall.paint(context, 37, 103, 8, 20, '#3a4a3a');
	for (const [x, y, back, shape] of [[134, 40, '#1a1a3a', '#f0c040'], [162, 52, '#c03030', '#f0f0f0'], [134, 82, '#2a6a3a', '#e8e040'], [164, 92, '#1a1a1a', '#40e040']]) {
		wall.paint(context, x, y, 22, 30, '#e8e0d0');
		wall.paint(context, x + 1, y + 1, 20, 28, back);
		wall.paint(context, x + 6, y + 8, 10, 10, shape);
		wall.paint(context, x + 4, y + 22, 14, 2, '#e8e0d0');
		wall.paint(context, x, y, 22, 30, fade('#0c0a1a', 0.3));
		wall.paint(context, x + 22, y + 2, 2, 30, fade('#0c0a1a', 0.35));
	}

	wall.paint(context, 196, 70, 90, 3, '#5a3a28');
	for (let x = 198; x < 284; x += 5)
		wall.paint(context, x, 58 + x % 3, 4, 12 - x % 3, ['#c03030', '#3060c0', '#e0c040', '#40a040', '#e8e0d0'][x % 5]);
}

//the curtains, drawn, with the day leaking in round them and glowing red through them
function paintWindow(context) {
	wall.paint(context, 56, 26, 68, 3, '#8a6a3a');
	wall.paint(context, 58, 30, 64, 70, '#f8f0c0');
	for (let y = 30; y < 100; y += 5)
		wall.paint(context, 60, y, 60, 5, ['#7a3040', '#8a3846', '#94404c', '#9a444e', '#94404c', '#8a3846', '#7e3242', '#70283a',
			'#62223a', '#5a1e34', '#521a30', '#4a182c', '#44162a', '#3e1426'][(y - 30) / 5]);

	for (let x = 64; x < 120; x += 8) {
		wall.paint(context, x, 30, 2, 70, fade('#2a0a1a', 0.45));
		wall.paint(context, x + 3, 30, 1, 70, fade('#e07868', 0.3));
	}

	wall.paint(context, 89, 30, 1, 70, '#f8f0c0');
	wall.paint(context, 56, 100, 68, 3, '#2e2a3a');
	wall.paint(context, 56, 100, 68, 1, '#6a5048');
}

//a carpet under the gamer's corner, cables across the boards, and pizza in every age
function paintFloor(context) {
	for (let depth = 8; depth < 70; depth += 10)
		track(context, [wall.forward(depth).at(0, 156), wall.forward(depth).at(320, 156)], fade('#2a1a10', 0.35), 1);

	const near = wall.forward(4),
		far = wall.forward(44);

	polygon(context, [...near.at(176, 156), ...near.at(320, 156), ...far.at(320, 156), ...far.at(150, 156)], '#3a3050');
	glow(context, ...wall.forward(16).at(236, 156), 70, 18, '#60a8f0', 0.25, 14);
	polygon(context, [...wall.forward(2).at(62, 156), ...wall.forward(2).at(118, 156), ...wall.forward(16).at(124, 156),
		...wall.forward(16).at(52, 156)], fade('#f8c890', 0.08));

	track(context, [wall.forward(8).at(240, 156), wall.forward(20).at(200, 156), wall.forward(16).at(150, 156), wall.forward(6).at(120, 156)], '#1a1a1a', 1);
	for (const [x, depth] of [[170, 26], [140, 40], [250, 36]]) {
		const [left, top] = wall.forward(depth).at(x, 156);
		polygon(context, [left, top, left + 16, top + 2, left + 12, top + 9, left - 4, top + 7], '#e8e0d0');
		polygon(context, [left, top, left + 16, top + 2, left + 15, top + 4, left - 1, top + 2], '#c02020');
	}

	for (const [x, depth] of [[196, 30], [228, 44], [128, 22], [270, 28]]) {
		const [left, top] = wall.forward(depth).at(x, 156);
		rect(context, left, top, 5, 2, '#c8a060');
		rect(context, left + 1, top, 3, 1, '#e0c080');
	}

	const [canX, canY] = wall.forward(34).at(214, 156);
	rect(context, canX, canY - 6, 4, 7, '#c02020');
	rect(context, canX, canY - 6, 4, 1, '#c8c8c8');
	rect(context, canX + 12, canY - 2, 7, 4, '#c02020');
	speckle(context, 100, 170, 200, 28, '#4a3e40', 40, 161);
}

//the shoe cabinet by the door: two doors with their knobs, and the shoes that did not fit inside
function paintCabinet(context) {
	wall.box(context, 60, 120, 40, 36, 8, '#7a5a3a', '#8a6a48', '#5a3a20');
	cabinet.paint(context, 62, 122, 36, 2, '#5a3a20');
	cabinet.paint(context, 79, 124, 1, 30, '#5a3a20');
	cabinet.paint(context, 75, 138, 2, 3, '#c8a848');
	cabinet.paint(context, 82, 138, 2, 3, '#c8a848');
	wall.forward(4).paint(context, 64, 116, 10, 4, '#1a1a1a');
	wall.forward(4).paint(context, 70, 114, 4, 3, '#1a1a1a');
	wall.forward(4).paint(context, 80, 117, 12, 3, '#8a2a2a');
	wall.forward(4).paint(context, 81, 116, 4, 1, '#f0f0f0');
	wall.forward(14).paint(context, 104, 152, 8, 4, '#3a5a8a');
	wall.forward(16).paint(context, 114, 152, 8, 4, '#3a5a8a');
}

//the gamer's corner: the computer with its keyboard and joystick, the Sega, the chair moulded to one man, and boxes to the ceiling
function paintCorner(context) {
	wall.table(context, 200, 134, 90, 10, '#5a3a28', '#4a3020');
	desk.paint(context, 204, 108, 8, 26, '#c8c0b0');
	desk.paint(context, 205, 112, 6, 2, '#3a3a3a');
	desk.paint(context, 205, 118, 6, 1, '#3a3a3a');
	desk.paint(context, 214, 100, 40, 30, '#c8c0b0');
	desk.paint(context, 214, 100, 40, 2, '#e0d8c8');
	desk.paint(context, 220, 104, 28, 20, '#101820');
	desk.paint(context, 228, 130, 12, 4, '#a8a090');
	wall.forward(9).paint(context, 216, 132, 34, 3, '#d8d0c0');
	for (let key = 218; key < 248; key += 3)
		wall.forward(9).paint(context, key, 132, 2, 1, '#8a8478');

	wall.forward(9).paint(context, 254, 131, 6, 4, '#2a2a2a');
	wall.forward(9).paint(context, 256, 125, 2, 6, '#2a2a2a');
	wall.forward(9).paint(context, 255, 123, 4, 3, '#c02020');
	desk.paint(context, 262, 128, 22, 8, '#1a1a1a');
	desk.paint(context, 266, 130, 8, 2, '#3a3a3a');
	track(context, [wall.forward(9).at(270, 134), wall.forward(12).at(266, 137)], '#1a1a1a', 1);
	wall.forward(12).paint(context, 258, 133, 10, 4, '#2a2a2a');
	desk.paint(context, 276, 122, 4, 8, '#c02020');
	desk.paint(context, 282, 124, 4, 6, '#c02020');
	wall.forward(12).box(context, 222, 140, 18, 16, 8, '#2a2a3a', '#3a3a4a', '#1a1a2a');
	wall.forward(20).paint(context, 220, 112, 22, 30, '#2a2a3a');
	wall.forward(20).paint(context, 220, 112, 22, 2, '#4a4a5a');
	wall.forward(20).paint(context, 224, 118, 14, 16, '#22222e');
	wall.forward(14).paint(context, 218, 134, 3, 8, '#3a3a4a');
	wall.forward(14).paint(context, 241, 134, 3, 8, '#3a3a4a');
	for (let y = 60; y < 156; y += 10) {
		wall.box(context, 292 + y % 3, 206 - y, 22, 9, 8, ['#c03030', '#3060c0', '#e0c040', '#40a040'][y / 10 % 4], '#e8e0d0', '#2a2a2a');
		wall.forward(8).paint(context, 296 + y % 3, 209 - y, 10, 2, '#e8e0d0');
	}

	for (let y = 0; y < 4; y++)
		wall.forward(10).box(context, 176, 147 - y * 9, 16, 8, 6, ['#8040a0', '#e07020', '#3060c0', '#c03030'][y], '#e8e0d0', '#2a2a2a');
}

//with the power off the monitor's light goes, and only the day round the curtains is left
function paintDark(context) {
	glow(context, ...monitor, 110, 80, '#06060e', 0.5, 12);
	rect(context, 0, 0, 320, 200, 'rgba(0, 0, 16, 0.6)');
	for (const x of [58, 89, 120])
		wall.paint(context, x, 30, x === 89 ? 1 : 2, 70, fade('#f8f0c0', 0.5));
}

//while the power is on the monitor lights the corner and the drive and the Sega show their lamps; a fly keeps to the pizza
function paintLife(context, time, g) {
	const [flyX, flyY] = wall.forward(26).at(170, 150);
	rect(context, Math.round(flyX + Math.cos(time / 240) * 9), Math.round(flyY - 4 + Math.sin(time / 170) * 5), 1, 1, '#0a0a0a');
	wall.paint(context, 89, 30, 1, 70, fade('#f8f0c0', 0.5 + Math.sin(time / 1500) * 0.3));
	if (dark(g))
		return;

	if (Math.floor(time / 300) % 2)
		glow(context, ...monitor, 40, 30, '#60b0f0', 0.1, 12);

	if (Math.floor(time / 450) % 3)
		desk.paint(context, 209, 121, 2, 1, '#40f060');

	desk.paint(context, 280, 132, 2, 1, '#f03030');
}
