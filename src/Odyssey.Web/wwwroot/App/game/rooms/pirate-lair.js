import { rect } from '../../engine/paint.js';
import { placeOfficers } from '../pirate.js';
import { drives, paintLair, screens } from './lair.js';

//the Pirate's lair from the prologue, from the same place above the door and now lit, while the officers search it;
//the confession ends Act 1
export default {
	name: 'The Pirate\'s lair',
	music: 'lair',
	background: paintBackground,
	walkArea: [4, 160, 150, 128, 200, 156, 312, 170, 316, 199, 4, 199],
	scaling: { top: 128, topScale: 0.8, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 40, y: 186, dir: 'E', sound: 'door' }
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
		screens,
		{
			id: 'boxes',
			name: 'Disk boxes',
			x: 28,
			y: 86,
			width: 126,
			height: 64,
			walkTo: { x: 90, y: 160, dir: 'N' },
			look: g => g.say('Boxes and boxes of disks, all labelled "Dark Force". The same label as on the Emperor\'s desk on Elba.')
		},
		{
			id: 'records',
			name: 'Customer records',
			x: 232,
			y: 112,
			width: 20,
			height: 12,
			draw: context => {
				rect(context, 234, 116, 16, 7, '#e0d8b0');
				rect(context, 236, 114, 12, 2, '#c0b890');
			},
			walkTo: { x: 236, y: 168, dir: 'N' },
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
}
