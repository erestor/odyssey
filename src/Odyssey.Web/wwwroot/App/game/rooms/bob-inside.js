import { dither, rect } from '../../engine/paint.js';

//inside Bob's shack: the computer and the fireplace that heats instead of the power
export default {
	name: 'Bob\'s shack',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 40, y: 182, dir: 'E', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (!firstVisit)
			return;

		g.actor('bob').face(g.player);
		await g.say('bob', [
			'Olda says talk to nobody. I talk to pilots.',
			'Recommendations can be forged. Are you a pilot?'
		]);
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			x: 6,
			y: 96,
			width: 26,
			height: 60,
			walkTo: { x: 24, y: 176, dir: 'W' },
			look: g => g.say('The plank door, back to Radlická.'),
			exit: { room: 'bobShack', entry: 'door' }
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 176,
			y: 102,
			width: 30,
			height: 26,
			draw: paintComputer,
			look: g => g.say('Zephyr 3.0, paused in the middle of a loop. Bob flies upside down to relax.'),
			interact: g => g.say('bob', 'Don\'t touch the joystick.')
		},
		{
			id: 'fireplace',
			name: 'Fireplace',
			x: 240,
			y: 96,
			width: 54,
			height: 60,
			draw: paintFire,
			look: g => g.say('A fireplace. The only heating in the shack. The power is for the computer.'),
			interact: g => g.say('Warm. Bob\'s electricity bill must be the lowest in Prague.')
		}
	]
};

//Spectral Software's invitation moves Bob, and he names the next two people
export async function giveInvitation(g) {
	g.take('invitation');
	await g.say('bob', [
		'Spectral Software...',
		'"Dear elite pilot, please accept our invitation to tour our headquarters."'
	]);
	await g.say('bob', 'Their headquarters. I\'ve dreamt of it since Zephyr 1.0.');
	await g.say('Keep it. It has no name on it.');
	await g.say('bob', [
		'It says "elite pilot". That\'s my name now.',
		'You\'re a pilot. Ask.'
	]);
	await g.say('Where does Mr. Olda live?');
	await g.say('bob', [
		'Don\'t know. Nobody does. But two people might know more.',
		'Kennedy. He went to New York and got rich, nobody knows how. Sends his articles by fax.',
		'And Fuk. Lives in a bunker by Českomoravská. Films and Spectrums, day and night.'
	]);
	g.setFlag('knowsKennedy');
	g.setFlag('knowsFuk');
	g.setFlag('bobDone');
}

function paintComputer(context) {
	rect(context, 176, 102, 30, 22, '#c8c0b0');
	rect(context, 179, 105, 24, 15, '#5a8ac8');
	rect(context, 179, 114, 24, 6, '#5a8a3a');
	rect(context, 188, 108, 6, 2, '#e0e0e0');
	rect(context, 210, 120, 3, 8, '#2a2a2a');
}

function paintFire(context, time) {
	rect(context, 240, 96, 54, 60, '#6a6a6a');
	rect(context, 248, 116, 38, 40, '#1a1010');
	for (let i = 0; i < 5; i++) {
		const height = 8 + Math.floor((time / 90 + i * 7) % 12);
		rect(context, 252 + i * 7, 152 - height, 5, height, i % 2 ? '#e8a020' : '#d04010');
	}

	rect(context, 250, 150, 34, 4, '#5a3a20');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 156, '#8a6a48', '#7a5a3a', 0.3);
	for (let y = 8; y < 156; y += 10)
		rect(context, 0, y, width, 1, '#6a4a30');

	rect(context, 6, 96, 26, 60, '#5a3a20');

	//the desk and a stack of simulator boxes
	rect(context, 164, 128, 60, 4, '#5a3a20');
	rect(context, 168, 132, 3, 24, '#4a2a18');
	rect(context, 216, 132, 3, 24, '#4a2a18');
	rect(context, 100, 136, 24, 20, '#3060c0');
	rect(context, 102, 124, 20, 12, '#c03030');
	rect(context, 104, 114, 16, 10, '#e0c040');
	dither(context, 0, 156, width, height - 156, '#6a4a30', '#5a3a24', 0.3);
}
