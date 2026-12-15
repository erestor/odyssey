import { dither, rect } from '../../engine/paint.js';
import { paintRoom } from '../view.js';

//inside Bob's shack: the computer and the fireplace that heats instead of the power
export default {
	name: 'Bob\'s shack',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 160, y: 190, dir: 'N', sound: 'door' }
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
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 160, y: 194, dir: 'S' },
			look: g => g.say('The plank door, back to Radlická.'),
			exit: { room: 'bobShack', entry: 'door' }
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 69,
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
			x: 133,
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
	rect(context, 69, 102, 30, 22, '#c8c0b0');
	rect(context, 72, 105, 24, 15, '#5a8ac8');
	rect(context, 72, 114, 24, 6, '#5a8a3a');
	rect(context, 81, 108, 6, 2, '#e0e0e0');
	rect(context, 103, 120, 3, 8, '#2a2a2a');
}

function paintFire(context, time) {
	rect(context, 133, 96, 54, 60, '#6a6a6a');
	rect(context, 141, 116, 38, 40, '#1a1010');
	for (let i = 0; i < 5; i++) {
		const height = 8 + Math.floor((time / 90 + i * 7) % 12);
		rect(context, 145 + i * 7, 152 - height, 5, height, i % 2 ? '#e8a020' : '#d04010');
	}

	rect(context, 143, 150, 34, 4, '#5a3a20');
}

function paintBackground(context, width, height) {
	//seen from the door: the fireplace in the middle of the back wall, the desk with the computer beside it
	dither(context, 24, 14, 272, 142, '#8a6a48', '#7a5a3a', 0.3);
	for (let y = 20; y < 156; y += 10)
		rect(context, 24, y, 272, 1, '#6a4a30');

	paintRoom(context, width, height, [24, 14, 296, 156], { ceiling: '#5a3a24', side: '#7a5a3c', sideDither: '#6a4a30', floor: '#6a4a30', floorDither: '#5a3a24' });

	//the desk and a stack of simulator boxes
	rect(context, 57, 128, 60, 4, '#5a3a20');
	rect(context, 61, 132, 3, 24, '#4a2a18');
	rect(context, 109, 132, 3, 24, '#4a2a18');
	rect(context, 230, 136, 24, 20, '#3060c0');
	rect(context, 232, 124, 20, 12, '#c03030');
	rect(context, 234, 114, 16, 10, '#e0c040');
}
