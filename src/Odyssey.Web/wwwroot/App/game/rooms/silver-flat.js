import { dither, rect } from '../../engine/paint.js';

//Silver's flat, where Ted finds the Sierra shelf and the great flame war of the time breaks out
export default {
	name: 'Silver\'s flat',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 150, 320, 150, 320, 199, 0, 199],
	scaling: { top: 150, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 40, y: 180, dir: 'E', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (!g.flag('tedComing') || g.flag('knowsDolphine'))
			return;

		const ted = g.actor('ted');
		ted.room = 'silverFlat';
		ted.x = 70;
		ted.y = 176;
		if (!firstVisit)
			return;

		await g.cutscene(async () => {
			await g.say('silver', 'New games? I have no new games. And I know nothing, before you ask.');
			await g.walk(236, 166, 'ted');
			ted.face('N');
			await g.say('ted', 'Where is the LucasArts? Nothing but Sierra! King\'s Quest, Space Quest, Leisure Suit Larry...');
			await g.say('ted', 'You can die in Sierra games!');
			await g.say('silver', 'At least you can die!');
		});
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
			exit: { room: 'silverBlock', entry: 'door' }
		},
		{
			id: 'sierraShelf',
			name: 'Sierra shelf',
			x: 220,
			y: 70,
			width: 40,
			height: 60,
			walkTo: { x: 240, y: 164, dir: 'N' },
			look: g => g.say('King\'s Quest, Space Quest, Police Quest, Leisure Suit Larry. The scandal of the year, apparently.')
		},
		{
			id: 'shelves',
			name: 'Shelves of games',
			x: 270,
			y: 70,
			width: 40,
			height: 60,
			walkTo: { x: 286, y: 164, dir: 'N' },
			look: g => g.say('Boxes and boxes of games. Not one of them new, he says.')
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 110,
			y: 100,
			width: 30,
			height: 26,
			walkTo: { x: 124, y: 160, dir: 'N' },
			look: g => g.say('A 486 with a turbo button. The turbo light is on. Of course it is.')
		},
		{
			id: 'sofa',
			name: 'Sofa',
			x: 150,
			y: 126,
			width: 50,
			height: 22,
			walkTo: { x: 174, y: 162, dir: 'N' },
			look: g => g.say('A sofa that has seen a lot of long nights.')
		},
		{
			id: 'tv',
			name: 'TV',
			x: 60,
			y: 104,
			width: 30,
			height: 24,
			walkTo: { x: 74, y: 160, dir: 'N' },
			look: g => g.say('A TV with a Sega plugged in. Ted pretends not to see it.')
		}
	]
};

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 150, '#8a9a7a', '#7a8a6a', 0.35);
	rect(context, 6, 92, 26, 58, '#6a4a2a');
	rect(context, 60, 104, 30, 22, '#2a2a2a');
	rect(context, 63, 107, 24, 15, '#3a5a8a');
	rect(context, 100, 126, 50, 4, '#5a3a20');
	rect(context, 110, 100, 30, 24, '#c8c0b0');
	rect(context, 113, 103, 24, 15, '#204060');
	rect(context, 150, 126, 50, 22, '#7a3a3a');
	rect(context, 220, 70, 40, 60, '#5a3a20');
	rect(context, 270, 70, 40, 60, '#5a3a20');
	for (let y = 74; y < 126; y += 14) {
		for (let x = 222; x < 258; x += 6)
			rect(context, x, y, 4, 12, x % 12 ? '#c03030' : '#3060c0');
		for (let x = 272; x < 308; x += 6)
			rect(context, x, y, 4, 12, x % 12 ? '#30a050' : '#c0a030');
	}
	dither(context, 0, 150, width, height - 150, '#8a6a4a', '#7a5a3a', 0.3);
}
