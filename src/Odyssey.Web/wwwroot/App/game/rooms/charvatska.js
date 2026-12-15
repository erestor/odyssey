import { gradient, rect } from '../../engine/paint.js';
import { paintPavement, rain, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, plane, paintOn } from '../view.js';

//an ordinary house seen at three quarters, its front running away to the right and its gable facing left
const front = plane(84, streetFloor, 124, 250, 146, 92),
	gable = plane(84, streetFloor, 124, 44, 148, 100);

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
			...area(front, 0.38, 0.54, 0, 0.5),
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
			...area(front, 0.57, 0.61, 0.26, 0.34),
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
	rect(context, 0, 142, width, streetFloor - 142, '#848484');
	paintOn(context, gable, 0, 1, 0, 1, '#c8c0a8', '#b8b098', 0.3);
	paintOn(context, front, 0, 1, 0, 1, '#e0d8c0', '#d0c8b0', 0.3);
	paintOn(context, front, -0.03, 1.03, 0.96, 1.06, '#8a4a3a');
	paintOn(context, front, 0.38, 0.54, 0, 0.5, '#6a4a2a');
	paintOn(context, front, 0.57, 0.61, 0.26, 0.34, '#f0f0f0');
	for (const along of [0.1, 0.72]) {
		paintOn(context, front, along, along + 0.15, 0.56, 0.8, '#4a5a7a');
		paintOn(context, front, along, along + 0.15, 0.76, 0.8, '#f0f0f0');
		paintOn(context, front, along, along + 0.15, 0.52, 0.56, '#c03040');
	}

	paintPavement(context, width, height);
}
