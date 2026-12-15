import { dither, gradient, rect } from '../../engine/paint.js';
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
			x: 120,
			y: 110,
			width: 50,
			height: 46,
			baseline: 158,
			visible: g => !opened(g),
			walkTo: { x: 110, y: 170, dir: 'E' },
			draw: context => {
				for (let x = 122; x < 170; x += 6)
					rect(context, x, 110, 2, 46, '#2a2a2a');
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
			x: 174,
			y: 124,
			width: 8,
			height: 10,
			walkTo: { x: 176, y: 168, dir: 'N' },
			look: g => g.say(opened(g) ? 'The reader glows green. Kleinert had friends in villas.' : 'A card reader. It wants a chip card.'),
			useItem: card
		},
		{
			id: 'bell',
			name: 'Bell',
			x: 190,
			y: 124,
			width: 8,
			height: 10,
			walkTo: { x: 192, y: 168, dir: 'N' },
			look: g => g.say('A bell. "H. P. Tickwa."'),
			interact: async g => {
				g.sound('doorbell');
				await g.say('(ring) Nobody. Of course nobody.');
			}
		},
		{
			id: 'door',
			name: 'Door',
			x: 216,
			y: 90,
			width: 30,
			height: 50,
			walkTo: { x: 220, y: 170, dir: 'N' },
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
	gradient(context, 0, 0, width, streetFloor, ['#8a9ab8', '#a8b4c8', '#b8c0b8']);
	dither(context, 190, 50, 110, 90, '#f0e8d8', '#e0d8c8', 0.3);
	rect(context, 184, 40, 122, 12, '#8a3a2a');
	rect(context, 216, 90, 30, 50, '#5a3a20');
	rect(context, 226, 104, 10, 8, '#f0f0e0');
	rect(context, 200, 64, 12, 16, '#4a6a8a');
	rect(context, 260, 64, 12, 16, '#4a6a8a');
	rect(context, 0, 136, 120, 20, '#8a8a80');
	rect(context, 170, 136, 150, 20, '#8a8a80');
	rect(context, 174, 124, 8, 10, '#3a3a3a');
	rect(context, 176, 126, 4, 3, '#40c040');
	rect(context, 190, 124, 8, 10, '#c8c8c0');
	paintPavement(context, width, height);
}
