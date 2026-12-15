import { flatWall, paintCornerRoom, plane } from '../view.js';

const warning = 'Irena, it\'s Olda. A man with a Macrospore briefcase is coming. Tell him nothing.';

//the room is seen from its near left corner: the door and the posters are nearest, the computer and the window further along the wall
const long = plane(0, 168, 180, 290, 138, 104),
	short = plane(290, 138, 104, 320, 150, 130),
	wall = flatWall(long, 150, [0.5, 0.8]),
	desk = wall.forward(5);

//Irena's room, where Act 2 opens: the answering machine plays Olda's warning as Marinel walks in
export default {
	name: 'Irena\'s room',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 182, 290, 152, 320, 162, 320, 199, 0, 199],
	scaling: { top: 152, topScale: 0.8, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 20, y: 190, dir: 'E', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.cutscene(opening);
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			...wall.area(6, 92, 26, 58),
			walkTo: { x: 14, y: 186, dir: 'N' },
			exit: { room: 'irenaHouse', entry: 'door' }
		},
		{
			id: 'posters',
			name: 'Posters',
			...wall.area(50, 40, 110, 46),
			look: g => g.say('Adventure game posters. Pirates, castles, a tentacle. Not one of them is Macrospore\'s.')
		},
		{
			id: 'computer',
			name: 'Computer',
			...desk.area(204, 100, 30, 26),
			walkTo: { x: 178, y: 168, dir: 'N' },
			look: g => g.say('A walkthrough, half written. "Step 14: if you are stuck, try everything on everything."'),
			interact: g => g.say('irena', 'Hands off my walkthrough! It\'s not finished. Neither are you, from the look of it.')
		},
		{
			id: 'answeringMachine',
			name: 'Answering machine',
			...desk.area(168, 122, 14, 6),
			walkTo: { x: 154, y: 170, dir: 'N' },
			look: g => g.say('An answering machine. One message, played many times.'),
			interact: async g => {
				await g.say('olda', warning);
				await g.say('irena', 'Don\'t. I\'ve heard it eleven times.');
			}
		}
	]
};

async function opening(g) {
	const irena = g.actor('irena');
	await g.walk(120, 180);
	g.sound('answeringMachine');
	await g.narrate('The answering machine clicks.');
	await g.say('olda', warning);
	irena.face(g.player);
	await g.wait(700);
	await g.narrate('Irena looks at Marinel. Then at the briefcase.');
	await g.say('irena', 'You busted the Pirate? I saw you in the papers. That\'s the coolest thing ever.');
	await g.say('irena', 'I\'m not supposed to tell you anything... but I don\'t know anything anyway.');
}

function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, short, { ceiling: '#e0d4ec', wall: '#c8b8d8', wallDither: '#b8a8c8', side: '#baaaca', sideDither: '#aa9aba', floor: '#7a6a5a', floorDither: '#6a5a4a' });
	wall.paint(context, 6, 92, 26, 58, '#6a4a2a');

	//posters, the window, the table with the computer and the answering machine, the chair and the bed
	wall.paint(context, 50, 40, 30, 42, '#2a4a8a');
	wall.paint(context, 54, 46, 22, 10, '#e0c040');
	wall.paint(context, 90, 44, 30, 40, '#8a2a2a');
	wall.paint(context, 98, 54, 14, 18, '#30a050');
	wall.paint(context, 130, 40, 30, 42, '#2a2a3a');
	wall.paint(context, 136, 50, 18, 6, '#c040a0');
	wall.paint(context, 240, 40, 50, 36, '#6a8ab0');
	wall.paint(context, 264, 40, 2, 36, '#8a6a4a');
	wall.table(context, 160, 126, 90, 10, '#7a5a3a', '#5a3a20');
	desk.paint(context, 204, 100, 30, 24, '#c8c0b0');
	desk.paint(context, 207, 103, 24, 16, '#1a3a5a');
	for (let y = 105; y < 117; y += 3)
		desk.paint(context, 209, y, 6 + (y * 7) % 14, 1, '#a0d0f0');

	desk.paint(context, 168, 122, 14, 4, '#2a2a2a');
	desk.paint(context, 176, 123, 2, 1, '#e02020');
	wall.forward(4).box(context, 262, 130, 18, 20, 8, '#3a3a6a', '#4a4a7a', '#2a2a4a');
	wall.forward(4).paint(context, 276, 106, 4, 24, '#3a3a6a');
	wall.box(context, 40, 132, 70, 18, 14, '#5a6aa0', '#6a7ab0', '#4a5a90');
	wall.forward(6).paint(context, 42, 128, 18, 6, '#e8e0d0');
}
