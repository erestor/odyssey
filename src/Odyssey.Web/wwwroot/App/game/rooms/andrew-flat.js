import { dither, gradient, rect } from '../../engine/paint.js';

//the flat is lit only by the monitor, and dark after the fuses until the electrician has come round
const dark = g => g.flag('fusesOut');

//Andrew's flat: curtains drawn, a gamer's corner, a Sega, and the fuses behind the shoes in the shoe cabinet
export default {
	name: 'Andrew\'s flat',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 36, y: 182, dir: 'E', sound: 'door' },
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
			x: 6,
			y: 90,
			width: 26,
			height: 66,
			walkTo: { x: 24, y: 176, dir: 'W' },
			look: g => g.say('The door out to the landing.'),
			exit: { room: 'andrewDoor', sound: 'door' }
		},
		{
			id: 'curtains',
			name: 'Curtains',
			x: 60,
			y: 30,
			width: 60,
			height: 70,
			look: g => g.say('Curtains, drawn. Daylight gives a glare on the monitor, and Andrew can\'t have that.'),
			interact: g => g.say('Better not. He\'d know. They haven\'t been opened since the Velvet Revolution.')
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 214,
			y: 100,
			width: 40,
			height: 34,
			draw: (context, time, g) => {
				if (!dark(g))
					rect(context, 220, 104, 28, 20, (time / 300 | 0) % 2 ? '#40a0e0' : '#3090d0');
			},
			look: g => g.say(dark(g) ? 'The computer, dead. Somewhere a game is not being finished.' : 'Andrew\'s computer, mid-game and paused. A paused game, to Andrew, is a held breath.'),
			interact: g => g.say(g.flag('andrewDone') ? 'Andrew\'s. I\'d sooner touch a sleeping bear.' : 'I don\'t want to lose his save. He\'d hunt me down.')
		},
		{
			id: 'sega',
			name: 'Sega',
			x: 262,
			y: 128,
			width: 22,
			height: 8,
			look: g => g.say('A Sega, for when the computer is busy. Two joypads, both chewed.')
		},
		{
			id: 'corner',
			name: 'Gamer\'s corner',
			x: 190,
			y: 90,
			width: 120,
			height: 66,
			look: g => g.say('The gamer\'s corner: a chair moulded to one man, game boxes to the ceiling, and pizza crusts in strata.')
		},
		{
			id: 'cabinet',
			name: 'Shoe cabinet',
			x: 60,
			y: 120,
			width: 40,
			height: 36,
			walkTo: { x: 80, y: 168, dir: 'N' },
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
			x: 70,
			y: 126,
			width: 20,
			height: 12,
			visible: g => g.flag('foundFuses'),
			draw: (context, time, g) => {
				rect(context, 70, 126, 20, 12, '#d8d8c8');
				for (const x of [73, 79, 85])
					rect(context, x, 129, 3, g.flag('fusesOut') ? 3 : 6, '#c8a848');
			},
			walkTo: { x: 80, y: 168, dir: 'N' },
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
	await g.walk(232, 162, 'andrew');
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
	dither(context, 0, 0, width, 156, '#5a5a7a', '#4a4a6a', 0.3);
	gradient(context, 0, 156, width, height - 156, ['#5a4a3a', '#4a3a2a']);

	//the door, the drawn curtains, the shoe cabinet and the gamer's corner with the computer, the chair, the Sega and the boxes
	rect(context, 6, 90, 26, 66, '#3a2a1a');
	rect(context, 60, 30, 60, 70, '#6a2a3a');
	for (let x = 64; x < 120; x += 8)
		rect(context, x, 30, 2, 70, '#5a1a2a');

	rect(context, 60, 120, 40, 36, '#7a5a3a');
	rect(context, 62, 122, 36, 2, '#5a3a20');
	rect(context, 200, 134, 90, 4, '#4a3020');
	rect(context, 214, 100, 40, 30, '#c8c0b0');
	rect(context, 220, 104, 28, 20, '#101820');
	rect(context, 262, 128, 22, 8, '#1a1a1a');
	rect(context, 222, 146, 20, 10, '#2a2a3a');
	rect(context, 226, 126, 14, 22, '#3a3a4a');
	for (let y = 60; y < 156; y += 10)
		rect(context, 292, y, 22, 9, ['#c03030', '#3060c0', '#e0c040', '#40a040'][y / 10 % 4]);
}
