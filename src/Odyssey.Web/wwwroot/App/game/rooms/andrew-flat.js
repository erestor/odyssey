import { rect } from '../../engine/paint.js';
import { flatWall, paintCornerRoom, plane } from '../view.js';

//the flat is lit only by the monitor, and dark after the fuses until the electrician has come round
const dark = g => g.flag('fusesOut');

//the flat is seen from its near right corner, looking left: the gamer's corner is nearest, the door at the far end
const long = plane(40, 136, 100, 320, 166, 176),
	short = plane(40, 136, 100, 0, 150, 130),
	wall = flatWall(long, 156, [-0.5, 0.8]),
	desk = wall.forward(5),
	cabinet = wall.forward(8);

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
			id: 'corner',
			name: 'Gamer\'s corner',
			...wall.area(190, 90, 120, 66),
			look: g => g.say('The gamer\'s corner: a chair moulded to one man, game boxes to the ceiling, and pizza crusts in strata.')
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
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 1000,
			visible: dark,
			draw: context => rect(context, 0, 0, 320, 200, 'rgba(0, 0, 16, 0.6)')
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

function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, short, { ceiling: '#3a3a52', wall: '#5a5a7a', wallDither: '#4a4a6a', side: '#4e4e6c', sideDither: '#40405c', floor: '#5a4a3a', floorDither: '#4a3a2a' });

	//the door, the drawn curtains, the shoe cabinet and the gamer's corner with the computer, the chair, the Sega and the boxes
	wall.paint(context, 6, 90, 26, 66, '#3a2a1a');
	wall.paint(context, 60, 30, 60, 70, '#6a2a3a');
	for (let x = 64; x < 120; x += 8)
		wall.paint(context, x, 30, 2, 70, '#5a1a2a');

	wall.box(context, 60, 120, 40, 36, 8, '#7a5a3a', '#8a6a48', '#5a3a20');
	cabinet.paint(context, 62, 122, 36, 2, '#5a3a20');
	wall.table(context, 200, 134, 90, 10, '#5a3a28', '#4a3020');
	desk.paint(context, 214, 100, 40, 30, '#c8c0b0');
	desk.paint(context, 220, 104, 28, 20, '#101820');
	desk.paint(context, 262, 128, 22, 8, '#1a1a1a');
	wall.forward(12).box(context, 222, 140, 18, 16, 8, '#2a2a3a', '#3a3a4a', '#1a1a2a');
	for (let y = 60; y < 156; y += 10)
		wall.box(context, 292, 206 - y, 22, 9, 8, ['#c03030', '#3060c0', '#e0c040', '#40a040'][y / 10 % 4], '#e8e0d0', '#2a2a2a');
}
