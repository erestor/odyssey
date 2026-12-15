import { rect } from '../../engine/paint.js';
import { placeOfficers } from '../pirate.js';
import { drives, paintLair } from './lair.js';

//the Pirate's lair from the prologue, seen from the inside while the officers search it; the confession ends Act 1
export default {
	name: 'The Pirate\'s lair',
	music: 'lair',
	background: paintBackground,
	walkArea: [10, 150, 310, 150, 316, 199, 4, 199],
	scaling: { top: 150, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 40, y: 180, dir: 'E', sound: 'door' }
	},
	onEnter: async g => {
		const pirate = g.actor('pirate');
		pirate.room = 'pirateLair';
		pirate.x = 150;
		pirate.y = 176;
		pirate.visible = true;
		placeOfficers(g, 'pirateLair', 196);
		if (!g.flag('searched'))
			await g.cutscene(search);
	},
	objects: [
		drives,
		{
			id: 'boxes',
			name: 'Disk boxes',
			x: 30,
			y: 110,
			width: 256,
			height: 24,
			walkTo: { x: 120, y: 160, dir: 'N' },
			look: g => g.say('Boxes and boxes of disks, all labelled "Dark Force". The same label as on the Emperor\'s desk on Elba.')
		},
		{
			id: 'records',
			name: 'Customer records',
			x: 260,
			y: 140,
			width: 20,
			height: 10,
			draw: context => {
				rect(context, 260, 142, 20, 8, '#e0d8b0');
				rect(context, 262, 140, 16, 2, '#c0b890');
			},
			walkTo: { x: 262, y: 162, dir: 'N' },
			look: g => g.say('Customer records. Half of Brno, and a whole page for Score. The magazine from Invex. Interesting.')
		}
	]
};

async function search(g) {
	await g.narrate('The officers search the lair.');
	await g.say('officer2', 'Disks. Hundreds of them.');
	await g.say('officer', 'And customer records. Take your time with him, agent. He isn\'t going anywhere.');
	g.setFlag('searched');
}

function paintBackground(context, width, height) {
	paintLair(context, width, height);
	rect(context, 0, 150, width, height - 150, '#3a2a1a');
	rect(context, 250, 150, 40, 4, '#5a3a2a');
}
