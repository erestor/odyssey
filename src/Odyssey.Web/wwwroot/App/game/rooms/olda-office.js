import { fade, finish, glow, polygon, speckle, track } from '../../engine/paint.js';
import { flatWall, paintCornerRoom, plane } from '../view.js';
import { rollCredits } from './credits.js';

const playing = g => !g.flag('oldaCaught');

//while he plays, Olda is as deaf as Andrew: only advice reaches him, and only the one he trusts
const iddqd = 'Type IDDQD.',
	advice = ['Shoot the walls.', 'Jump!', 'Look behind you!', 'Mr. Olda? I\'m from Macrospore.', iddqd, 'Never mind.'];

//the office is seen from its near right corner, over Olda's shoulder, so the shooter on his screen shows
const long = plane(40, 136, 100, 320, 166, 176),
	short = plane(40, 136, 100, 0, 150, 130),
	wall = flatWall(long, 156, [-0.5, 0.8]),
	desk = wall.forward(5);

//Mr. Olda's office, modelled on the interview in Score 6: the computer with the shooter, the floppy disk with the label, the telephone
export default {
	name: 'Mr. Olda\'s office',
	music: 'tension',
	background: paintBackground,
	walkArea: [0, 164, 40, 148, 320, 178, 320, 199, 0, 199],
	scaling: { top: 148, topScale: 0.8, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 62, y: 162, dir: 'S', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		Object.assign(g.actor('olda'), { room: 'oldaOffice', x: 240, y: 166, visible: true });
		if (!firstVisit)
			return;

		g.actor('olda').face('N');
		await g.cutscene(async () => {
			await g.narrate('Mr. Olda is hunched over his computer, his back to the door, lit by the monitor.');
			await g.say('Mr. Olda?');
			g.sound('monster');
			await g.narrate('Gunfire. A monster screams. Mr. Olda doesn\'t turn round.');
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
			...wall.area(6, 90, 26, 66),
			walkTo: { x: 58, y: 158, dir: 'N' },
			look: g => g.say('The door, the way Mr. Olda left it. Ajar.'),
			exit: { room: 'oldaDoor', sound: 'door' }
		},
		{
			id: 'computer',
			name: 'Computer',
			...desk.area(222, 96, 44, 36),
			draw: paintShooter,
			look: g => g.say(playing(g) ?
				'A shooter. Corridors, monsters and a lot of shooting. Mr. Olda is losing.' :
				'GAME OVER, says the screen. It says it with feeling.'),
			interact: g => g.say(playing(g) ? 'Not while he\'s playing. He\'d bite.' : 'The last level can\'t be won, he says. I believe him.')
		},
		{
			id: 'floppy',
			name: 'Floppy disk',
			...desk.area(270, 132, 8, 4),
			draw: context => {
				desk.paint(context, 270, 132, 8, 4, '#3a3a3a');
				desk.paint(context, 271, 132, 6, 2, '#e0e0d0');
			},
			walkTo: { x: 269, y: 178, dir: 'N' },
			look: g => g.say('A floppy disk by the keyboard. The label says "Dark Force". The same as on Elba, and in the Pirate\'s lair.'),
			interact: g => g.say('It\'s Mr. Olda\'s. For now.')
		},
		{
			id: 'telephone',
			name: 'Telephone',
			...desk.area(176, 126, 14, 8),
			walkTo: { x: 201, y: 172, dir: 'N' },
			look: g => g.say('A telephone, unplugged at the wall. Mr. Olda takes no calls after six.'),
			interact: g => g.say('It\'s not my phone. And it\'s unplugged.')
		},
		{
			id: 'certificate',
			name: 'Certificate',
			...wall.area(90, 50, 30, 22),
			look: g => g.say('"Publisher of the Year 1993". Under it, smaller: "Score".')
		}
	]
};

//any advice but one is ignored; IDDQD he trusts at once, and it gets him killed, as this is not Doom
export async function advise(g) {
	if (!playing(g)) {
		await g.say('olda', 'Go on, then. Cuff me. After that last level I haven\'t the strength to run.');
		return;
	}

	const answer = advice[await g.choose(advice, { shuffle: advice.length - 1 })];
	if (answer === 'Never mind.')
		return;

	await g.say(answer);
	if (answer !== iddqd) {
		g.sound('gunfire');
		await g.narrate('Mr. Olda plays on. He didn\'t hear a word.');
		return;
	}

	const olda = g.actor('olda');
	await g.cutscene(async () => {
		await g.say('olda', 'IDDQD. Of course!');
		g.sound('iddqd');
		await g.narrate('Mr. Olda stops shooting and types I, D, D, Q, D. Nothing happens. A monster walks up and kills him, his hands still on the keys.');
		g.setFlag('oldaCaught');
		olda.face(g.player);
		await g.say('olda', [
			'That\'s Doom. Who are you, and why are you so bad at this?',
			'Not that it matters. The last level can\'t be won anyway. I\'ve tried all week.'
		]);
		await g.narrate('Marinel\'s eyes go to the floppy disk by the keyboard. "Dark Force". The label from Elba.');
		await g.say('Dark Force...');
		await g.narrate('Mr. Olda follows his look, and goes pale.');
		await g.say('olda', 'Macrospore. I knew it.');
		await g.narrate('He holds out his wrists for the handcuffs.');
	});
}

//the finished game from the briefcase, and the price list nobody has seen until now
export async function openBriefcase(g) {
	if (playing(g)) {
		await g.say('He doesn\'t look up from the game. Not for a briefcase. Not for anything.');
		return;
	}

	await g.cutscene(async () => {
		await g.narrate('Instead of handcuffs, Marinel opens the Macrospore briefcase and hands Mr. Olda the review copy. Dark Force, finished and sealed.');
		await g.say('olda', 'The finished game? With the last level?');
		await g.say('With the last level.');
		await g.say('olda', 'And how much will it cost me?');
		await g.say('I don\'t know. The price list is for your eyes only.');
		g.sound('paper');
		await g.narrate([
			'Mr. Olda breaks the seal on the price list, braced for the usual robbery.',
			'"Dark Force: 299 Kč."'
		]);
		await g.say('299? That\'s a pizza and a film.');
		await g.narrate('A long silence.');
		await g.say('olda', 'At that price... I might even have bought it.');
		g.sound('dial');
		await g.narrate('Mr. Olda plugs in the telephone and dials.');
		await g.say('olda', 'Irena? You can all stop hiding.');
	});
	g.take('briefcase');
	g.setFlag('oldaDone');
	await rollCredits(g);
}

function paintShooter(context, time, g) {
	if (!playing(g)) {
		desk.paint(context, 226, 100, 36, 24, '#300000');
		desk.paint(context, 232, 110, 24, 4, '#e04040');
		return;
	}

	const frame = time / 250 | 0;
	desk.paint(context, 226, 100, 36, 24, '#2a2018');
	desk.paint(context, 236, 104, 16, 16, '#4a3a2a');
	desk.paint(context, 238 + frame % 3 * 3, 108, 6, 8, '#60a040');
	desk.paint(context, 242, 118, 4, 6, '#8a8a8a');
	if (frame % 4 === 0)
		desk.paint(context, 243, 114, 2, 3, '#f0e040');
}

function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, short, { ceiling: '#4a4a58', wall: '#6a6a7a', wallDither: '#5a5a6a', side: '#5e5e6e', sideDither: '#50505e', floor: '#4a4a5a', floorDither: '#3a3a4a' });
	paintWalls(context);
	paintFloor(context);
	paintDesk(context);
	finish(context, width, height, { light: '#f8e0a0', shade: '#0c1020', tone: 0.2, vignette: 0.5, colors: 192 });
}

//panelled walls, the door with his coat and hat beside it, the window on the evening city, the certificate and a shelf of his games
function paintWalls(context) {
	for (let x = 0; x < 320; x += 40)
		wall.paint(context, x, 0, 1, 156, fade('#3a3a4a', 0.4));

	wall.paint(context, 0, 104, 320, 2, '#4a4a5a');
	wall.paint(context, 0, 150, 320, 6, '#3a3a48');
	wall.paint(context, 3, 87, 32, 69, '#2a2a36');
	wall.paint(context, 6, 90, 26, 66, '#3a3a4a');
	wall.paint(context, 9, 94, 20, 56, '#44445a');
	wall.paint(context, 27, 122, 3, 4, '#d8d8e0');
	wall.paint(context, 40, 92, 12, 2, '#8a6a3a');
	wall.paint(context, 41, 94, 10, 34, '#5a4a3a');
	wall.paint(context, 41, 94, 3, 34, '#6a5a48');
	wall.paint(context, 42, 84, 9, 5, '#3a3a3a');
	wall.paint(context, 40, 88, 13, 2, '#3a3a3a');
	wall.paint(context, 136, 26, 68, 58, '#3a3a48');
	wall.paint(context, 140, 30, 60, 50, '#1a2a4a');
	wall.paint(context, 140, 60, 60, 20, '#2a3050');
	for (let x = 142; x < 198; x += 9) {
		const tall = 14 + x * 7 % 22;
		wall.paint(context, x, 80 - tall, 7, tall, '#141c30');
		for (let y = 80 - tall + 2; y < 78; y += 4) {
			if ((x + y) % 3)
				wall.paint(context, x + 1 + y % 2 * 3, y, 2, 2, '#e0d080');
		}
	}

	wall.paint(context, 186, 34, 5, 5, '#f0f0d8');
	wall.paint(context, 169, 30, 2, 50, '#3a3a48');
	wall.paint(context, 140, 54, 60, 2, '#3a3a48');
	for (let y = 30; y < 44; y += 3)
		wall.paint(context, 140, y, 60, 1, '#a8a8b0');

	wall.paint(context, 134, 84, 72, 3, '#8a8a98');
	wall.paint(context, 88, 48, 34, 26, '#8a6a28');
	wall.paint(context, 90, 50, 30, 22, '#e8e0c8');
	wall.paint(context, 94, 54, 22, 2, '#8a6a28');
	wall.paint(context, 96, 59, 18, 1, '#8a8a8a');
	wall.paint(context, 98, 62, 14, 1, '#8a8a8a');
	wall.paint(context, 110, 64, 6, 6, '#c02020');
	wall.paint(context, 214, 60, 100, 3, '#5a3a28');
	for (let x = 216; x < 310; x += 6)
		wall.paint(context, x, 44 + x % 4, 5, 16 - x % 4, ['#c03030', '#3060c0', '#e0c040', '#40a040', '#8040a0'][x / 6 % 5 | 0]);

	wall.paint(context, 290, 34, 8, 4, '#c8a848');
	wall.paint(context, 292, 38, 4, 6, '#c8a848');
	wall.paint(context, 60, 60, 14, 14, '#e8e8e0');
	wall.paint(context, 61, 61, 12, 12, '#f8f8f0');
}

//a carpet with a border, the filing cabinet and a rubber plant by the door, the telephone's cord lying pulled out, and a bin of paper
function paintFloor(context) {
	const near = wall.forward(6),
		far = wall.forward(50);

	polygon(context, [...near.at(120, 156), ...near.at(320, 156), ...far.at(320, 156), ...far.at(96, 156)], '#6a2a3a', '#5a2232', 0.3);
	track(context, [wall.forward(10).at(124, 156), wall.forward(10).at(320, 156)], '#c8a848', 1);
	track(context, [wall.forward(46).at(102, 156), wall.forward(46).at(320, 156)], '#c8a848', 1);
	wall.box(context, 58, 100, 26, 56, 10, '#7a8088', '#9aa0a8', '#5a6068');
	for (let y = 104; y < 150; y += 17) {
		wall.forward(10).paint(context, 60, y, 22, 14, '#6a7078');
		wall.forward(10).paint(context, 68, y + 5, 6, 2, '#d8d8e0');
	}

	wall.box(context, 100, 142, 14, 14, 8, '#8a5a3a', '#a87a52', '#6a4228');
	wall.forward(4).paint(context, 106, 112, 2, 30, '#3a5a2a');
	for (const [x, y, wide, tall] of [[98, 106, 10, 14], [108, 100, 9, 16], [112, 118, 10, 12], [96, 122, 9, 10]])
		wall.forward(4).paint(context, x, y, wide, tall, y % 4 ? '#2a6a3a' : '#3a8a4a');

	track(context, [desk.at(178, 134), wall.forward(8).at(170, 156), wall.forward(14).at(150, 156), wall.forward(10).at(136, 156)], '#1a1a1a', 1);
	wall.forward(10).paint(context, 132, 153, 5, 3, '#e8e0d0');
	wall.paint(context, 128, 140, 6, 8, '#e8e0d0');
	wall.forward(30).box(context, 150, 144, 12, 12, 6, '#3a3a4a', '#e8e8e0', '#2a2a36');
	const [ballX, ballY] = wall.forward(36).at(172, 156);
	polygon(context, [ballX, ballY, ballX + 4, ballY - 3, ballX + 7, ballY, ballX + 3, ballY + 2], '#e8e8e0');
	speckle(context, 120, 172, 200, 26, '#7a3a4a', 50, 191);
}

//the desk: the telephone, the computer on its base with a keyboard, trays of paper, a mug, a lamp, and the chair he has not left since six
function paintDesk(context) {
	wall.table(context, 160, 134, 130, 10, '#6a4a2a', '#4a3020');
	wall.forward(16).paint(context, 162, 144, 126, 12, '#4a3020');
	wall.forward(16).paint(context, 166, 146, 30, 8, '#5a3c26');
	wall.forward(16).paint(context, 178, 149, 6, 1, '#c8a848');
	desk.paint(context, 176, 126, 14, 8, '#2a2a2a');
	desk.paint(context, 175, 124, 16, 3, '#3a3a3a');
	desk.paint(context, 180, 129, 6, 4, '#c8c8c0');
	desk.paint(context, 196, 122, 14, 3, '#8a8a90');
	desk.paint(context, 196, 127, 14, 3, '#8a8a90');
	desk.paint(context, 197, 120, 12, 2, '#f0f0e8');
	desk.paint(context, 197, 125, 12, 2, '#f0f0e8');
	desk.paint(context, 196, 122, 1, 12, '#6a6a70');
	desk.paint(context, 209, 122, 1, 12, '#6a6a70');
	desk.paint(context, 216, 128, 56, 6, '#c8c8c0');
	desk.paint(context, 250, 130, 14, 2, '#3a3a3a');
	desk.paint(context, 266, 130, 2, 2, '#40e040');
	desk.paint(context, 222, 96, 44, 32, '#c8c8c0');
	desk.paint(context, 222, 96, 44, 2, '#e0e0d8');
	desk.paint(context, 262, 98, 4, 30, '#a8a8a0');
	desk.paint(context, 226, 100, 36, 24, '#101010');
	wall.forward(11).paint(context, 224, 132, 40, 4, '#d8d8d0');
	for (let key = 226; key < 262; key += 3)
		wall.forward(11).paint(context, key, 133, 2, 1, '#8a8a80');

	desk.paint(context, 282, 128, 5, 6, '#e8e8e0');
	desk.paint(context, 287, 130, 2, 3, '#e8e8e0');
	desk.paint(context, 283, 128, 3, 1, '#3a2a1a');
	desk.paint(context, 164, 132, 8, 2, '#2a5a3a');
	track(context, [desk.at(168, 132), desk.at(168, 112), desk.at(174, 106)], '#2a5a3a', 1);
	desk.paint(context, 170, 104, 10, 4, '#3a8a5a');
	wall.forward(22).paint(context, 226, 106, 28, 36, '#2a2a36');
	wall.forward(22).paint(context, 226, 106, 28, 2, '#4a4a5a');
	wall.forward(22).paint(context, 230, 112, 20, 22, '#22222c');
	wall.forward(22).paint(context, 238, 142, 4, 10, '#5a5a66');
	wall.forward(22).paint(context, 228, 152, 24, 3, '#3a3a44');
	wall.forward(16).paint(context, 222, 126, 4, 10, '#3a3a48');
	wall.forward(16).paint(context, 254, 126, 4, 10, '#3a3a48');
}

//the desk lamp and the screen light the corner, windows go on and off in the city, the drive's lamp blinks and the wall clock goes
function paintLife(context, time, g) {
	const hand = time / 60000 * Math.PI * 2,
		[clockX, clockY] = wall.at(67, 67);

	glow(context, ...desk.at(176, 118), 30, 24, '#f8e8a0', 0.3);
	glow(context, ...desk.at(244, 112), 50, 40, playing(g) ? '#f0a060' : '#e04040', 0.2 + (Math.floor(time / 250) % 4 ? 0 : 0.08));
	for (let lit = 0; lit < 4; lit++) {
		if (Math.floor(time / (2300 + lit * 900)) % 2)
			wall.paint(context, 144 + lit * 13, 66 + lit * 3 % 8, 2, 2, '#141c30');
	}

	if (Math.floor(time / 400) % 3 === 0)
		desk.paint(context, 266, 130, 2, 2, '#104010');

	track(context, [[clockX, clockY], [clockX + Math.sin(hand) * 4, clockY - Math.cos(hand) * 4]], '#1a1a1a', 1);
	track(context, [[clockX, clockY], [clockX + 2, clockY + 2]], '#1a1a1a', 1);
}
