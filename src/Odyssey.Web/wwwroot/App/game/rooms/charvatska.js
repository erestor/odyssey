import { dither, gradient, rect } from '../../engine/paint.js';
import { paintPavement, rain, sideExit, streetFloor, streetRoom } from '../brno.js';

//the house on Charvatská that Shadow names: the wrong house, with an old lady, tea and a grandson who "plays at games"
export default {
	name: 'Charvatská',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	onEnter: g => {
		g.actor('oldLady').visible = false;
	},
	objects: [
		sideExit('map', 'Brno', 'left'),
		{
			id: 'door',
			name: 'Door',
			x: 150,
			y: 100,
			width: 26,
			height: 56,
			walkTo: { x: 162, y: 168, dir: 'N' },
			look: g => g.say('The house Shadow named. Lace curtains and geraniums. Very piratical.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. There\'s a bell.');
			}
		},
		{
			id: 'bell',
			name: 'Bell',
			x: 180,
			y: 122,
			width: 6,
			height: 8,
			walkTo: { x: 176, y: 168, dir: 'N' },
			look: g => g.say('A bell with a crocheted cover.'),
			interact: ring
		},
		rain
	]
};

async function ring(g) {
	g.sound('doorbell');
	const lady = g.actor('oldLady');
	lady.visible = true;
	await g.say('oldLady', 'Good afternoon, young man! Computers? No, I don\'t have one of those. Will you have some tea?');
	if (!g.flag('visitedCharvatska')) {
		await g.say('oldLady', 'My grandson has one. He plays at games all day. Pirates, I think, or dragons. He doesn\'t say much.');
		await g.say('oldLady', 'He used to be such a talker. Then he got the computer. Then the other computer. Sugar?');
		await g.say('Thank you, no. I have... the wrong house, I think.');
		await g.say('Shadow lied. Of course he lied. That disk is still waiting for one key.');
		g.setFlag('visitedCharvatska');
	}
	else
		await g.say('Thank you, the tea was lovely. Goodbye.');

	lady.visible = false;
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, streetFloor, ['#8a9ab8', '#a8b4c8', '#c0c8c8']);
	dither(context, 90, 40, 150, streetFloor - 40, '#e0d8c0', '#d0c8b0', 0.3);
	rect(context, 150, 100, 26, 56, '#6a4a2a');
	rect(context, 180, 122, 6, 8, '#f0f0f0');
	for (const x of [104, 204]) {
		rect(context, x, 60, 22, 24, '#4a5a7a');
		rect(context, x, 60, 22, 4, '#f0f0f0');
		rect(context, x, 84, 22, 4, '#c03040');
	}
	paintPavement(context, width, height);
}
