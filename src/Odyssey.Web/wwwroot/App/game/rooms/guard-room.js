import { flatWall, paintCornerRoom, plane } from '../view.js';

//the guard room next to the cell: the guards sleep, Marinel's harmless things wait on the table, the weapons stay locked up
//the guard room is seen from the corner by the cells: the cells are nearest, the guards sleep at the table, the door is at the far end
const long = plane(0, 168, 180, 290, 138, 104),
	short = plane(290, 138, 104, 320, 150, 130),
	wall = flatWall(long, 156, [0.5, 0.8]),
	seats = wall.forward(3),
	table = wall.forward(6),
	things = wall.forward(12);

export default {
	name: 'Guard room',
	music: 'tension',
	background: paintBackground,
	walkArea: [0, 186, 290, 156, 320, 166, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.85, bottom: 199, bottomScale: 1.1 },
	entries: {
		cell: { x: 30, y: 192, dir: 'E' }
	},
	onEnter: async (g, { entry }) => {
		if (entry !== 'cell' || !g.flag('nyStash'))
			return;

		await g.cutscene(async () => {
			await g.walk(150, 180);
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
			...seats.area(120, 110, 70, 40),
			draw: paintSnore,
			look: g => g.say('Two guards, asleep over their coffee. New York\'s finest, resting.'),
			interact: g => g.say('Let sleeping policemen lie.')
		},
		{
			id: 'table',
			name: 'Table',
			...things.area(110, 136, 90, 14),
			look: g => g.say('The table where my things were. Now there\'s only coffee and doughnuts.')
		},
		{
			id: 'cabinet',
			name: 'Cabinet',
			...wall.forward(8).area(220, 90, 30, 62),
			look: g => g.say('A locked cabinet with my water pistol in it. And the rest. Evidence.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. And I\'m in no hurry to explain a bullet launcher twice.');
			}
		},
		{
			id: 'cells',
			name: 'Cells',
			...wall.area(0, 70, 90, 86),
			look: g => g.say('Other cells, other prisoners. One of them waves. I don\'t wave back.')
		},
		{
			id: 'door',
			name: 'Door out',
			...wall.area(276, 90, 30, 66),
			walkTo: { x: 264, y: 164, dir: 'N' },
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
		seats.paint(context, x, y, 5, 1, '#f0f0f0');
		seats.paint(context, x + 2, y + 1, 1, 2, '#f0f0f0');
		seats.paint(context, x, y + 3, 5, 1, '#f0f0f0');
	}
}

function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, short, { ceiling: '#5a5a4e', wall: '#7a7a6a', wallDither: '#6a6a5a', side: '#6e6e5e', sideDither: '#5e5e50', floor: '#5a5a50', floorDither: '#4a4a40' });

	//the cells with prisoners, the table with the guards, the cabinet and the door
	wall.paint(context, 0, 70, 90, 86, '#3a3a36');
	wall.paint(context, 20, 110, 8, 30, '#c87830');
	wall.paint(context, 21, 102, 6, 7, '#d8b090');
	wall.paint(context, 56, 116, 8, 30, '#c87830');
	wall.paint(context, 57, 108, 6, 7, '#8a6040');
	for (let x = 2; x < 90; x += 8)
		wall.paint(context, x, 70, 3, 86, '#1a1a1a');

	seats.paint(context, 126, 118, 12, 18, '#2a3a6a');
	seats.paint(context, 124, 124, 16, 8, '#d8b090');
	seats.paint(context, 124, 116, 16, 6, '#1a2a4a');
	seats.paint(context, 168, 118, 12, 18, '#2a3a6a');
	seats.paint(context, 166, 124, 16, 8, '#c89070');
	seats.paint(context, 166, 116, 16, 6, '#1a2a4a');
	table.table(context, 110, 136, 90, 12, '#6a4a2a', '#4a3018');
	things.paint(context, 148, 132, 6, 4, '#f0f0f0');
	things.paint(context, 156, 133, 8, 3, '#c89050');
	wall.box(context, 220, 90, 30, 66, 8, '#5a6a5a', '#6a7a6a', '#4a5a4a');
	wall.forward(8).paint(context, 234, 118, 3, 6, '#c8a848');
	wall.paint(context, 276, 90, 30, 66, '#4a3a2a');
	wall.paint(context, 300, 124, 3, 3, '#c8a848');
}
