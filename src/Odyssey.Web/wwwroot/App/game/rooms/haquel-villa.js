import { dither, gradient, polygon, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//the villa of Haquel P. Tickwa: Kleinert's chip card opens the gate, and the note on the door sends Marinel to the park
const opened = g => g.flag('gateOpen'),
	card = {
		chipCard: async g => {
			g.sound('cardLock');
			await g.say('Kleinert\'s card... the reader blinks green, and the gate swings open.');
			g.take('chipCard');
			g.setFlag('gateOpen');
		}
	};

export default {
	name: 'Haquel\'s villa',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	objects: [
		sideExit('map', 'Brno', 'left'),
		{
			id: 'gate',
			name: 'Gate',
			x: 136,
			y: 110,
			width: 48,
			height: 46,
			baseline: 158,
			visible: g => !opened(g),
			walkTo: { x: 150, y: 168, dir: 'N' },
			draw: context => {
				for (let x = 137; x < 184; x += 6)
					rect(context, x, 110, 2, 46, '#2a2a2a');

				rect(context, 136, 110, 48, 2, '#2a2a2a');
			},
			look: g => g.say('An iron gate with a card reader. No keyhole, no handle, no luck.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. It wants a card.');
			},
			useItem: card
		},
		{
			id: 'reader',
			name: 'Card reader',
			x: 196,
			y: 132,
			width: 8,
			height: 10,
			walkTo: { x: 200, y: 168, dir: 'N' },
			look: g => g.say(opened(g) ? 'The reader glows green. Kleinert had friends in villas.' : 'A card reader. It wants a chip card.'),
			useItem: card
		},
		{
			id: 'bell',
			name: 'Bell',
			x: 208,
			y: 132,
			width: 8,
			height: 10,
			walkTo: { x: 212, y: 168, dir: 'N' },
			look: g => g.say('A bell. "H. P. Tickwa."'),
			interact: async g => {
				g.sound('doorbell');
				await g.say('(ring) Nobody. Of course nobody.');
			}
		},
		{
			id: 'door',
			name: 'Door',
			x: 150,
			y: 82,
			width: 20,
			height: 30,
			walkTo: { x: 160, y: 168, dir: 'N' },
			look: g => g.say(opened(g) ? 'The villa door. There is a note pinned to it.' : 'The villa door, behind the gate.'),
			interact: readNote
		}
	]
};

async function readNote(g) {
	if (!opened(g)) {
		await g.say('I can\'t get to it through the gate.');
		return;
	}

	await g.say('A note: "I\'m in the park, with the leaves."');
	await g.say('The park. Slovanské náměstí has a park. And it\'s October, so it has leaves.');
	g.setFlag('readNote');
}

function paintBackground(context, width, height) {
	//the villa is seen through its gate: the path leads from the gate to the door in the depth
	gradient(context, 0, 0, width, 112, ['#8a9ab8', '#a8b4c8', '#b8c0b8']);
	dither(context, 0, 108, width, streetFloor - 108, '#6a8a5a', '#5a7a4a', 0.4);
	dither(context, 96, 44, 128, 68, '#f0e8d8', '#e0d8c8', 0.3);
	polygon(context, [88, 46, 232, 46, 212, 28, 108, 28], '#8a3a2a');
	rect(context, 150, 82, 20, 30, '#5a3a20');
	rect(context, 156, 90, 8, 6, '#f0f0e0');
	rect(context, 112, 58, 16, 20, '#4a6a8a');
	rect(context, 192, 58, 16, 20, '#4a6a8a');
	polygon(context, [150, 112, 170, 112, 184, streetFloor, 136, streetFloor], '#c8c0a8');

	//the wall with the gate posts, the card reader and the bell
	rect(context, 0, 128, 130, 28, '#8a8a80');
	rect(context, 190, 128, 130, 28, '#8a8a80');
	rect(context, 128, 106, 8, 50, '#7a7a70');
	rect(context, 184, 106, 8, 50, '#7a7a70');
	rect(context, 196, 132, 8, 10, '#3a3a3a');
	rect(context, 198, 134, 4, 3, '#40c040');
	rect(context, 208, 132, 8, 10, '#c8c8c0');
	paintPavement(context, width, height);
}
