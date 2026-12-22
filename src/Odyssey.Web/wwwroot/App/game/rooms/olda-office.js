import { fade, finish, glow, polygon, speckle, track } from '../../engine/paint.js';
import { flatWall, paintCornerRoom, paintShaded, paintShadows, plane, shadeOn } from '../view.js';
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

//The light: evening, the ceiling light off. The green desk lamp is the key light, warm, pooling on the desk and the wall above it;
//the monitor throws an orange glow over the chair and the shelf, the window shows the city at night and lets in a cool glimmer, and a
//sliver of the corridor's strip light comes through the door left ajar. The far corner by the door is in the dark.
function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, short, { ceiling: '#1a1824', wall: ['#30304a', '#3c3c56', '#584c5a', '#463c4e', '#26243a'],
		side: ['#24243a', '#30304a'], floor: ['#36303e', '#2a2432', '#1c1824'] });
	paintWalls(context);
	paintFloor(context);
	paintDesk(context);
	finish(context, width, height, { light: '#f8d898', shade: '#0c0c1c', tone: 0.2, vignette: 0.45, colors: 192 });
}

//panelled walls, the door with his coat and hat beside it, the window on the evening city, the certificate and a shelf of his games;
//the lamp lights the wall above the desk, the monitor the shelf
function paintWalls(context) {
	for (let x = 0; x < 320; x += 40)
		wall.paint(context, x, 0, 1, 156, fade('#12101a', 0.35));

	glow(context, ...desk.at(178, 112), 90, 70, '#f8c878', 0.4, 16);
	glow(context, ...desk.at(244, 104), 70, 56, '#e89060', 0.2, 14);
	wall.paint(context, 0, 104, 320, 2, '#2a2634');
	wall.paint(context, 0, 103, 320, 1, fade('#f8d898', 0.15));
	wall.paint(context, 0, 150, 320, 6, '#1e1c26');
	wall.paint(context, 0, 150, 320, 1, fade('#f8d898', 0.15));
	wall.paint(context, 3, 87, 32, 69, '#16141e');
	wall.paint(context, 6, 90, 26, 66, '#24242e');
	wall.paint(context, 9, 94, 20, 56, '#2c2c3a');
	wall.paint(context, 29, 90, 3, 66, '#0a0a12');
	wall.paint(context, 30, 90, 1, 66, '#a8b4cc');
	wall.paint(context, 27, 122, 3, 4, '#8a8a98');
	wall.paint(context, 40, 92, 12, 2, '#6a5030');
	wall.paint(context, 41, 94, 10, 34, '#3e3228');
	wall.paint(context, 48, 94, 3, 34, '#4e3e30');
	wall.paint(context, 42, 84, 9, 5, '#26242a');
	wall.paint(context, 40, 88, 13, 2, '#26242a');
	wall.paint(context, 136, 26, 68, 58, '#22202c');
	shadeOn(context, long, 140 / 320, 200 / 320, 76 / 156, 126 / 156, ['#080c22', '#141a3c', '#2a2a54', '#4a3a64'], 12);
	for (let x = 142; x < 198; x += 9) {
		const tall = 14 + x * 7 % 22;
		wall.paint(context, x, 80 - tall, 7, tall, '#0c1024');
		wall.paint(context, x, 80 - tall, 1, tall, '#1e2442');
		for (let y = 80 - tall + 2; y < 78; y += 4) {
			if ((x + y) % 3)
				wall.paint(context, x + 1 + y % 2 * 3, y, 2, 2, (x + y) % 5 ? '#e8c870' : '#f0e0a0');
		}
	}

	wall.paint(context, 186, 34, 5, 5, '#e8ecd8');
	wall.paint(context, 169, 30, 2, 50, '#22202c');
	wall.paint(context, 140, 54, 60, 2, '#22202c');
	for (let y = 30; y < 44; y += 3)
		wall.paint(context, 140, y, 60, 1, '#4a4856');

	wall.paint(context, 134, 84, 72, 3, '#5a5058');
	wall.paint(context, 134, 84, 72, 1, '#8a7c78');
	wall.paint(context, 136, 87, 70, 2, fade('#0c0c1c', 0.35));
	wall.paint(context, 90, 74, 34, 2, fade('#0c0c1c', 0.4));
	wall.paint(context, 88, 48, 34, 26, '#7a5a24');
	wall.paint(context, 116, 48, 6, 26, '#a07a34');
	wall.paint(context, 90, 50, 30, 22, '#c8bca0');
	wall.paint(context, 104, 50, 16, 22, '#d8c8a4');
	wall.paint(context, 94, 54, 22, 2, '#7a5a24');
	wall.paint(context, 96, 59, 18, 1, '#7a7470');
	wall.paint(context, 98, 62, 14, 1, '#7a7470');
	wall.paint(context, 110, 64, 6, 6, '#b01c1c');
	wall.paint(context, 214, 63, 100, 3, fade('#0c0c1c', 0.4));
	wall.paint(context, 214, 60, 100, 3, '#4a3020');
	wall.paint(context, 214, 62, 100, 1, '#a0603a');
	for (let x = 216; x < 310; x += 6) {
		wall.paint(context, x, 44 + x % 4, 5, 16 - x % 4, ['#a02828', '#2a50a0', '#c0a038', '#38883a', '#6a3888'][x / 6 % 5 | 0]);
		wall.paint(context, x + 4, 44 + x % 4, 1, 16 - x % 4, fade('#0c0c1c', 0.4));
	}

	wall.paint(context, 290, 34, 8, 4, '#a88a38');
	wall.paint(context, 292, 38, 4, 6, '#a88a38');
	wall.paint(context, 61, 74, 14, 1, fade('#0c0c1c', 0.4));
	wall.paint(context, 60, 60, 14, 14, '#9a9890');
	wall.paint(context, 61, 61, 12, 12, '#bab6aa');
}

//a carpet with a border, the filing cabinet and a rubber plant by the door, the telephone's cord lying pulled out, and a bin of paper;
//the desk shades the floor in front of it, the chair throws its shadow away from the lamp, and the window and the door let in cool light
function paintFloor(context) {
	const near = wall.forward(6),
		far = wall.forward(50);

	paintShaded(context, [...near.at(120, 156), ...near.at(320, 156), ...far.at(320, 156), ...far.at(96, 156)],
		['#5a2434', '#4a1c2a', '#341420'], 12);

	glow(context, ...wall.forward(26).at(186, 156), 70, 18, '#f8d898', 0.22, 12);
	track(context, [wall.forward(10).at(124, 156), wall.forward(10).at(320, 156)], '#a8883c', 1);
	track(context, [wall.forward(46).at(102, 156), wall.forward(46).at(320, 156)], '#8a7034', 1);
	polygon(context, [...wall.forward(2).at(140, 156), ...wall.forward(2).at(200, 156), ...wall.forward(40).at(226, 156),
		...wall.forward(40).at(150, 156)], fade('#6a7ab0', 0.07));

	polygon(context, [...wall.at(29, 156), ...wall.at(32, 156), ...wall.forward(30).at(52, 156), ...wall.forward(30).at(40, 156)],
		fade('#a8b4cc', 0.07));

	paintShadows(context, 320, 200, [
		[...wall.forward(16).at(160, 156), ...wall.forward(16).at(290, 156), ...wall.forward(26).at(298, 156), ...wall.forward(26).at(168, 156)],
		[...wall.forward(18).at(236, 156), ...wall.forward(24).at(234, 156), ...wall.forward(32).at(276, 156), ...wall.forward(24).at(280, 156)],
		[...wall.forward(10).at(84, 156), ...wall.forward(10).at(90, 156), ...wall.forward(14).at(88, 156), ...wall.forward(14).at(80, 156)]
	], '#08060e', 0.45);

	wall.box(context, 58, 100, 26, 56, 10, '#4e5058', '#6a6a70', '#3a3c44');
	for (let y = 104; y < 150; y += 17) {
		wall.forward(10).paint(context, 60, y, 22, 14, '#44464e');
		wall.forward(10).paint(context, 60, y + 13, 22, 1, '#2a2a32');
		wall.forward(10).paint(context, 81, y, 1, 14, '#7a6a60');
		wall.forward(10).paint(context, 68, y + 5, 6, 2, '#9a9898');
	}

	wall.box(context, 100, 142, 14, 14, 8, '#6a4430', '#8a6448', '#4a3022');
	wall.forward(4).paint(context, 106, 112, 2, 30, '#2a3e22');
	for (const [x, y, wide, tall] of [[98, 106, 10, 14], [108, 100, 9, 16], [112, 118, 10, 12], [96, 122, 9, 10]]) {
		wall.forward(4).paint(context, x, y, wide, tall, y % 4 ? '#1e4a2c' : '#285a34');
		wall.forward(4).paint(context, x + wide - 2, y, 2, tall, '#4a7a44');
	}

	track(context, [desk.at(178, 134), wall.forward(8).at(170, 156), wall.forward(14).at(150, 156), wall.forward(10).at(136, 156)], '#0e0c12', 1);
	wall.forward(10).paint(context, 132, 153, 5, 3, '#a8a090');
	wall.paint(context, 128, 140, 6, 8, '#9a9284');
	wall.forward(30).box(context, 150, 144, 12, 12, 6, '#2a2a36', '#b8b4a8', '#1e1e28');
	const [ballX, ballY] = wall.forward(36).at(172, 156);
	polygon(context, [ballX, ballY, ballX + 4, ballY - 3, ballX + 7, ballY, ballX + 3, ballY + 2], '#d8d0c0');
	speckle(context, 120, 172, 200, 26, '#4a2030', 50, 191);
}

//the desk: the telephone, the computer on its base with a keyboard, trays of paper, a mug, a lamp, and the chair he has not left since six;
//under the lamp the desk top is bright and what stands on it throws its shadow to the right, the chair is a dark shape against the screen
function paintDesk(context) {
	wall.table(context, 160, 134, 130, 10, '#5a3c22', '#2e1e14');
	glow(context, ...desk.at(180, 131), 44, 8, '#fff0c0', 0.5, 12);
	wall.forward(16).paint(context, 162, 144, 126, 12, '#2a1a12');
	wall.forward(16).paint(context, 166, 146, 30, 8, '#3a281a');
	wall.forward(16).paint(context, 166, 146, 30, 1, '#6a4a2c');
	wall.forward(16).paint(context, 178, 149, 6, 1, '#c8a848');
	wall.forward(16).paint(context, 162, 144, 126, 1, '#8a6038');
	desk.paint(context, 190, 128, 6, 6, fade('#0c0810', 0.4));
	desk.paint(context, 176, 126, 14, 8, '#1e1e20');
	desk.paint(context, 175, 124, 16, 3, '#2e2e30');
	desk.paint(context, 175, 124, 16, 1, '#8a8070');
	desk.paint(context, 180, 129, 6, 4, '#c8c0a8');
	desk.paint(context, 210, 122, 4, 12, fade('#0c0810', 0.35));
	desk.paint(context, 196, 122, 14, 3, '#8a8480');
	desk.paint(context, 196, 127, 14, 3, '#8a8480');
	desk.paint(context, 197, 120, 12, 2, '#f8f0d8');
	desk.paint(context, 197, 125, 12, 2, '#f0e8d0');
	desk.paint(context, 196, 122, 1, 12, '#b0a898');
	desk.paint(context, 209, 122, 1, 12, '#4a4448');
	desk.paint(context, 216, 128, 56, 6, '#a8a49c');
	desk.paint(context, 216, 128, 56, 1, '#d8d0c0');
	desk.paint(context, 250, 130, 14, 2, '#2a2a2a');
	desk.paint(context, 266, 130, 2, 2, '#40e040');
	desk.paint(context, 222, 96, 44, 32, '#a8a49c');
	desk.paint(context, 222, 96, 3, 32, '#d8d0bc');
	desk.paint(context, 222, 96, 44, 2, '#c8c0b0');
	desk.paint(context, 258, 98, 8, 30, '#6a6664');
	desk.paint(context, 226, 100, 36, 24, '#101010');
	wall.forward(11).paint(context, 224, 132, 40, 4, '#c8c0b0');
	wall.forward(11).paint(context, 224, 135, 40, 1, '#6a6660');
	for (let key = 226; key < 262; key += 3)
		wall.forward(11).paint(context, key, 133, 2, 1, '#7a766e');

	desk.paint(context, 288, 128, 3, 6, fade('#0c0810', 0.35));
	desk.paint(context, 282, 128, 5, 6, '#c8c0b0');
	desk.paint(context, 282, 128, 2, 6, '#e8e0d0');
	desk.paint(context, 287, 130, 2, 3, '#c8c0b0');
	desk.paint(context, 283, 128, 3, 1, '#3a2a1a');
	desk.paint(context, 164, 132, 8, 2, '#1e4a2e');
	track(context, [desk.at(168, 132), desk.at(168, 112), desk.at(174, 106)], '#1e4a2e', 1);
	glow(context, ...desk.at(175, 110), 12, 8, '#fff4c8', 0.4, 10);
	desk.paint(context, 170, 104, 10, 4, '#2e7a4e');
	desk.paint(context, 170, 104, 10, 1, '#6ab08a');
	desk.paint(context, 170, 108, 10, 1, '#fff4c8');
	wall.forward(22).paint(context, 226, 106, 28, 36, '#16141c');
	wall.forward(22).paint(context, 226, 106, 28, 2, '#a86848');
	wall.forward(22).paint(context, 226, 106, 1, 36, '#6a4a40');
	wall.forward(22).paint(context, 230, 112, 20, 22, '#121018');
	wall.forward(22).paint(context, 238, 142, 4, 10, '#2a2830');
	wall.forward(22).paint(context, 228, 152, 24, 3, '#1e1c24');
	wall.forward(22).paint(context, 228, 152, 24, 1, '#5a4a48');
	wall.forward(16).paint(context, 222, 126, 4, 10, '#2a2834');
	wall.forward(16).paint(context, 254, 126, 4, 10, '#2a2834');
}

//the screen flickers on the corner, windows go on and off in the city, the drive's lamp blinks and the wall clock goes
function paintLife(context, time, g) {
	const hand = time / 60000 * Math.PI * 2,
		[clockX, clockY] = wall.at(67, 67);

	glow(context, ...desk.at(244, 112), 50, 40, playing(g) ? '#f0a060' : '#e04040', Math.floor(time / 250) % 4 ? 0.06 : 0.14, 10);
	for (let lit = 0; lit < 4; lit++) {
		if (Math.floor(time / (2300 + lit * 900)) % 2)
			wall.paint(context, 144 + lit * 13, 66 + lit * 3 % 8, 2, 2, '#0c1024');
	}

	if (Math.floor(time / 400) % 3 === 0)
		desk.paint(context, 266, 130, 2, 2, '#104010');

	track(context, [[clockX, clockY], [clockX + Math.sin(hand) * 4, clockY - Math.cos(hand) * 4]], '#1a1a1a', 1);
	track(context, [[clockX, clockY], [clockX + 2, clockY + 2]], '#1a1a1a', 1);
}
