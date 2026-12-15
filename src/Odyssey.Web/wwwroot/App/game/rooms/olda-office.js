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

	//the door, a window on the evening city, the certificate, the desk with the telephone and the computer, and the chair
	wall.paint(context, 6, 90, 26, 66, '#3a3a4a');
	wall.paint(context, 140, 30, 60, 50, '#1a2a4a');
	for (let x = 146; x < 196; x += 12)
		wall.paint(context, x, 60 + x % 5 * 3, 6, 20 - x % 5 * 3, '#e0d080');

	wall.paint(context, 90, 50, 30, 22, '#e8e0c8');
	wall.paint(context, 94, 54, 22, 2, '#8a6a28');
	wall.table(context, 160, 134, 130, 10, '#6a4a2a', '#4a3020');
	desk.paint(context, 176, 126, 14, 8, '#2a2a2a');
	desk.paint(context, 222, 96, 44, 32, '#c8c8c0');
	desk.paint(context, 226, 100, 36, 24, '#101010');
	desk.paint(context, 236, 128, 16, 6, '#a8a8a0');
}
