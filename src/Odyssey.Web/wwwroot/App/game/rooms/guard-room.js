import { dither, gradient, rect } from '../../engine/paint.js';

//the guard room next to the cell: the guards sleep, Marinel's harmless things wait on the table, the weapons stay locked up
export default {
	name: 'Guard room',
	music: 'tension',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		cell: { x: 30, y: 180, dir: 'E' }
	},
	onEnter: async (g, { entry }) => {
		if (entry !== 'cell' || !g.flag('nyStash'))
			return;

		await g.cutscene(async () => {
			await g.walk(150, 170);
			g.face('N');
			g.state.inventory = g.flag('nyStash');
			g.setFlag('nyStash', false);
			g.sound('snore');
			await g.narrate('On the table: the wallet, the briefcase and the rest of Marinel\'s things. He takes them back, quietly.');
			await g.say('The weapons are in the locked cabinet. The New York police can keep them. Let them explain the launcher.');
		});
	},
	objects: [
		{
			id: 'guards',
			name: 'Sleeping guards',
			x: 120,
			y: 110,
			width: 70,
			height: 40,
			draw: paintSnore,
			look: g => g.say('Two guards, asleep over their coffee. New York\'s finest, resting.'),
			interact: g => g.say('Let sleeping policemen lie.')
		},
		{
			id: 'table',
			name: 'Table',
			x: 110,
			y: 136,
			width: 90,
			height: 14,
			look: g => g.say('The table where my things were. Now there\'s only coffee and doughnuts.')
		},
		{
			id: 'cabinet',
			name: 'Cabinet',
			x: 220,
			y: 90,
			width: 30,
			height: 62,
			look: g => g.say('A locked cabinet with my water pistol in it. And the rest. Evidence.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. And I\'m in no hurry to explain a bullet launcher twice.');
			}
		},
		{
			id: 'cells',
			name: 'Cells',
			x: 0,
			y: 70,
			width: 90,
			height: 86,
			look: g => g.say('Other cells, other prisoners. One of them waves. I don\'t wave back.')
		},
		{
			id: 'door',
			name: 'Door out',
			x: 276,
			y: 90,
			width: 30,
			height: 66,
			walkTo: { x: 290, y: 172, dir: 'E' },
			look: g => g.say('The door out. Unlocked. The guards trust their own snoring.'),
			exit: { room: 'nyStreet', entry: 'prison' }
		}
	]
};

//a Z rises from each sleeping guard, one after the other
function paintSnore(context, time) {
	const rise = Math.floor(time / 60) % 30;
	for (const [x, offset] of [[134, 0], [176, 15]]) {
		const y = 112 - (rise + offset) % 30;
		rect(context, x, y, 5, 1, '#f0f0f0');
		rect(context, x + 2, y + 1, 1, 2, '#f0f0f0');
		rect(context, x, y + 3, 5, 1, '#f0f0f0');
	}
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 156, '#7a7a6a', '#6a6a5a', 0.3);
	gradient(context, 0, 156, width, height - 156, ['#5a5a50', '#4a4a40']);

	//the cells with prisoners, the table with the guards, the cabinet and the door
	rect(context, 0, 70, 90, 86, '#3a3a36');
	rect(context, 20, 110, 8, 30, '#c87830');
	rect(context, 21, 102, 6, 7, '#d8b090');
	rect(context, 56, 116, 8, 30, '#c87830');
	rect(context, 57, 108, 6, 7, '#8a6040');
	for (let x = 2; x < 90; x += 8)
		rect(context, x, 70, 3, 86, '#1a1a1a');

	rect(context, 110, 136, 90, 6, '#6a4a2a');
	rect(context, 114, 142, 3, 14, '#4a3018');
	rect(context, 193, 142, 3, 14, '#4a3018');
	rect(context, 126, 118, 12, 18, '#2a3a6a');
	rect(context, 124, 124, 16, 8, '#d8b090');
	rect(context, 124, 116, 16, 6, '#1a2a4a');
	rect(context, 168, 118, 12, 18, '#2a3a6a');
	rect(context, 166, 124, 16, 8, '#c89070');
	rect(context, 166, 116, 16, 6, '#1a2a4a');
	rect(context, 148, 132, 6, 4, '#f0f0f0');
	rect(context, 156, 133, 8, 3, '#c89050');
	rect(context, 220, 90, 30, 62, '#5a6a5a');
	rect(context, 234, 118, 3, 6, '#c8a848');
	rect(context, 276, 90, 30, 66, '#4a3a2a');
	rect(context, 300, 124, 3, 3, '#c8a848');
}
