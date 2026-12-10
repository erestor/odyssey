import { dither, gradient, rect } from '../../engine/paint.js';

//Napoleon's house in Brno: he talks through the door, which is also where Marinel learns talking, the map and the hotline booth
export default {
	name: 'Napoleon\'s house',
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
			x: 170,
			y: 100,
			width: 28,
			height: 56,
			walkTo: { x: 184, y: 172, dir: 'N' },
			look: g => g.say('A door with the name plate "N. B." Napoleon Bonaparte, I presume.'),
			interact: g => g.say('Locked. There is a bell.')
		},
		{
			id: 'bell',
			name: 'Doorbell',
			x: 202,
			y: 120,
			width: 6,
			height: 8,
			walkTo: { x: 222, y: 176, dir: 'W' },
			look: g => g.say('A doorbell. It still works, judging by the wear.'),
			interact: ring
		},
		{
			id: 'booth',
			name: 'Phone booth',
			x: 272,
			y: 90,
			width: 28,
			height: 66,
			walkTo: { x: 270, y: 172, dir: 'E' },
			look: g => g.say('A Macrospore hotline booth. It calls straight to the safe house.'),
			interact: async g => {
				await g.say('Hello, hotline? Home, please.');
				await g.goTo('house', 'booth');
			}
		}
	]
};

async function ring(g) {
	const napoleon = g.actor('napoleon');
	if (g.flag('tired')) {
		await g.say('Let him sleep. One of us should.');
		return;
	}

	if (!napoleon.visible) {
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
	gradient(context, 0, 0, width, 60, ['#8aa0c0', '#b0c0d0']);
	dither(context, 0, 40, width, 116, '#b8a890', '#a89880', 0.35);
	for (let x = 30; x < 160; x += 50)
		rect(context, x, 70, 26, 30, '#4a5a7a');

	rect(context, 170, 100, 28, 56, '#5a3a20');
	rect(context, 176, 104, 16, 3, '#c8c0a0');
	rect(context, 202, 120, 6, 8, '#c8a848');
	rect(context, 272, 90, 28, 66, '#c02020');
	rect(context, 276, 96, 20, 30, '#8ab0d0');
	gradient(context, 0, 156, width, height - 156, ['#7a7a7a', '#6a6a6a', '#5a5a5a']);
}
