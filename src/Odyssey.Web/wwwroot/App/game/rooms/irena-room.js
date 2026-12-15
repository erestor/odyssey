import { dither, rect } from '../../engine/paint.js';

const warning = 'Irena, it\'s Olda. A man with a Macrospore briefcase is coming. Tell him nothing.';

//Irena's room, where Act 2 opens: the answering machine plays Olda's warning as Marinel walks in
export default {
	name: 'Irena\'s room',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 150, 320, 150, 320, 199, 0, 199],
	scaling: { top: 150, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 40, y: 180, dir: 'E', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.cutscene(opening);
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			x: 6,
			y: 92,
			width: 26,
			height: 58,
			walkTo: { x: 24, y: 172, dir: 'W' },
			exit: { room: 'irenaHouse', entry: 'door' }
		},
		{
			id: 'posters',
			name: 'Posters',
			x: 50,
			y: 40,
			width: 110,
			height: 46,
			look: g => g.say('Adventure game posters. Pirates, castles, a tentacle. Not one of them is Macrospore\'s.')
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 204,
			y: 100,
			width: 30,
			height: 26,
			walkTo: { x: 196, y: 162, dir: 'N' },
			look: g => g.say('A walkthrough, half written. "Step 14: if you are stuck, try everything on everything."'),
			interact: g => g.say('irena', 'Hands off my walkthrough! It\'s not finished. Neither are you, from the look of it.')
		},
		{
			id: 'answeringMachine',
			name: 'Answering machine',
			x: 168,
			y: 122,
			width: 14,
			height: 6,
			walkTo: { x: 170, y: 162, dir: 'N' },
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
	await g.walk(100, 176);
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
	dither(context, 0, 0, width, 150, '#c8b8d8', '#b8a8c8', 0.3);
	rect(context, 6, 92, 26, 58, '#6a4a2a');

	//posters, the window, the table with the computer and the answering machine, the chair and the bed
	rect(context, 50, 40, 30, 42, '#2a4a8a');
	rect(context, 54, 46, 22, 10, '#e0c040');
	rect(context, 90, 44, 30, 40, '#8a2a2a');
	rect(context, 98, 54, 14, 18, '#30a050');
	rect(context, 130, 40, 30, 42, '#2a2a3a');
	rect(context, 136, 50, 18, 6, '#c040a0');
	rect(context, 240, 40, 50, 36, '#6a8ab0');
	rect(context, 264, 40, 2, 36, '#8a6a4a');
	rect(context, 160, 126, 90, 4, '#7a5a3a');
	rect(context, 166, 130, 4, 22, '#5a3a20');
	rect(context, 240, 130, 4, 22, '#5a3a20');
	rect(context, 204, 100, 30, 24, '#c8c0b0');
	rect(context, 207, 103, 24, 16, '#1a3a5a');
	for (let y = 105; y < 117; y += 3)
		rect(context, 209, y, 6 + (y * 7) % 14, 1, '#a0d0f0');

	rect(context, 168, 122, 14, 4, '#2a2a2a');
	rect(context, 176, 123, 2, 1, '#e02020');
	rect(context, 260, 124, 20, 4, '#3a3a6a');
	rect(context, 276, 104, 4, 24, '#3a3a6a');
	rect(context, 262, 128, 2, 22, '#2a2a4a');
	rect(context, 276, 128, 2, 22, '#2a2a4a');
	rect(context, 40, 130, 70, 20, '#5a6aa0');
	rect(context, 40, 124, 18, 8, '#e8e0d0');
	dither(context, 0, 150, width, height - 150, '#7a6a5a', '#6a5a4a', 0.3);
}
