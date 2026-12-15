import { dither, gradient, rect } from '../../engine/paint.js';
import { hotlineBooth } from '../brno.js';
import { area, plane, paintOn } from '../view.js';

//the house is seen at three quarters from the pavement: its front runs away to the right, where the street goes on past the booth
const front = plane(16, 156, 152, 250, 146, 98);

//Napoleon's house in Brno: he talks through the door, which is also where Marinel learns talking, the map and the hotline booth
export default {
	name: 'Napoleon\'s house',
	music: 'brno',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		street: { x: 40, y: 182, dir: 'E' },
		booth: { x: 270, y: 176, dir: 'W' }
	},
	objects: [
		{
			id: 'map',
			name: 'Brno',
			polygon: [0, 156, 14, 156, 14, 199, 0, 199],
			walkTo: { x: 10, y: 182, dir: 'W' },
			exit: { room: 'brnoMap' }
		},
		{
			id: 'door',
			name: 'Door',
			...area(front, 0.66, 0.78, 0, 0.5),
			walkTo: { x: 184, y: 172, dir: 'N' },
			look: g => g.say('A door with the name plate "N. B." Napoleon Bonaparte, I presume.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. There is a bell.');
			}
		},
		{
			id: 'bell',
			name: 'Doorbell',
			...area(front, 0.8, 0.83, 0.26, 0.34),
			walkTo: { x: 222, y: 176, dir: 'W' },
			look: g => g.say('A doorbell. It still works, judging by the wear.'),
			interact: ring
		},
		hotlineBooth(272)
	]
};

async function ring(g) {
	const napoleon = g.actor('napoleon');
	if (g.flag('tired')) {
		await g.say('Let him sleep. One of us should.');
		return;
	}

	if (!napoleon.visible) {
		g.sound('doorbell');
		await g.say('(ring)');
		napoleon.visible = true;
		napoleon.face(g.player);
		await g.say('napoleon', 'Yes? I am not buying anything.');
	}
	await talkToNapoleon(g);
}

//once Napoleon says he sleeps badly, he goes to bed and Marinel feels the jet lag
export async function talkToNapoleon(g) {
	await g.dialog('napoleon');
	if (!g.flag('tired'))
		return;

	await g.say('napoleon', 'Good night. Or good day. I lose track.');
	await g.say('napoleon', 'There is a phone booth by my house, if you need to get home. Your kind always has a hotline.');
	g.actor('napoleon').visible = false;
	await g.say('A Macrospore hotline. Home is one call away. And I could sleep for a week. Jet lag, they call it.');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 156, ['#8aa0c0', '#b0c0d0', '#c8d0d8']);

	//the far side of the street and the booth
	dither(context, 236, 70, 84, 76, '#a8a090', '#989080', 0.35);
	rect(context, 0, 140, width, 16, '#848484');
	rect(context, 272, 90, 28, 66, '#c02020');
	rect(context, 276, 96, 20, 30, '#8ab0d0');

	//the front with its windows, the door and the bell
	paintOn(context, front, 0, 1, 0, 1, '#b8a890', '#a89880', 0.35);
	paintOn(context, front, 0, 1, 0.94, 1, '#7a5a4a');
	for (const along of [0.08, 0.28, 0.48]) {
		paintOn(context, front, along, along + 0.11, 0.56, 0.8, '#4a5a7a');
		paintOn(context, front, along, along + 0.11, 0.16, 0.4, '#4a5a7a');
	}

	paintOn(context, front, 0.66, 0.78, 0, 0.5, '#5a3a20');
	paintOn(context, front, 0.69, 0.75, 0.42, 0.45, '#c8c0a0');
	paintOn(context, front, 0.8, 0.83, 0.26, 0.34, '#c8a848');
	gradient(context, 0, 156, width, height - 156, ['#7a7a7a', '#6a6a6a', '#5a5a5a']);
}
