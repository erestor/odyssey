import { dither, ellipse, rect } from '../../engine/paint.js';
import { nearExit, paintRoom } from '../view.js';

//the shop on the Street: groceries, batteries, and carnival masks; the dolphin mask costs Haquel's cash
export default {
	name: 'Shop',
	music: 'indoors',
	background: paintBackground,
	walkArea: [10, 150, 310, 150, 316, 199, 4, 199],
	scaling: { top: 150, topScale: 0.85, bottom: 199, bottomScale: 1.1 },
	entries: {
		street: { x: 160, y: 188, dir: 'N', sound: 'shopDoor' }
	},
	objects: [
		nearExit('door', 'Street', { room: 'street', entry: 'shop' }),
		{
			id: 'counters',
			name: 'Counters',
			x: 30,
			y: 110,
			width: 120,
			height: 40,
			look: g => g.say('Counters of groceries and batteries. And a whole shelf of tinned something.'),
			interact: g => g.say('Nothing I need from there.')
		},
		{
			id: 'masks',
			name: 'Carnival masks',
			x: 190,
			y: 40,
			width: 110,
			height: 40,
			walkTo: { x: 230, y: 160, dir: 'N' },
			look: g => g.say(g.has('mask') ? 'Carnival masks. A cat, a devil, a pig. The dolphin is mine now.' :
				'Carnival masks. A cat, a devil, a pig... and a dolphin.'),
			interact: buyMask
		},
		{
			id: 'dolphin',
			x: 276,
			y: 50,
			width: 0,
			height: 0,
			visible: g => !g.has('mask'),
			draw: context => paintMask(context, 276, '#5a8ac8')
		}
	]
};

export async function buyMask(g) {
	if (g.has('mask')) {
		await g.say('One dolphin is enough.');
		return;
	}

	if (!g.has('cash')) {
		await g.say('The dolphin mask. I have no money for it.');
		return;
	}

	await g.say('The dolphin mask, please.');
	await g.say('shopAssistant', 'The dolphin? Nobody ever takes the dolphin. Carnival is in February, you know.');
	g.sound('coins');
	g.take('cash');
	g.give('mask');
	await g.say('Haquel\'s cash, well spent. Probably.');
}

function paintBackground(context, width, height) {
	//seen from the door: the counters across the back, the masks on the wall above them
	dither(context, 14, 14, 292, 136, '#d8d0b0', '#c8c0a0', 0.3);
	paintRoom(context, width, height, [14, 14, 306, 150], { ceiling: '#e8e0c8', side: '#c0b898', sideDither: '#b0a888', floor: '#7a6a50', floorDither: '#6a5a40' });
	rect(context, 30, 110, 120, 40, '#7a5a3a');
	rect(context, 30, 106, 120, 4, '#5a3a2a');
	for (let x = 36; x < 146; x += 10)
		rect(context, x, 96, 6, 10, '#c0c0c8');

	rect(context, 186, 80, 118, 4, '#5a3a2a');
	for (const [x, colour] of [[196, '#e0e0e0'], [222, '#c02020'], [248, '#f0a0b0']])
		paintMask(context, x, colour);
}

function paintMask(context, x, colour) {
	ellipse(context, x + 8, 62, 9, 12, colour);
	rect(context, x + 4, 58, 3, 2, '#000');
	rect(context, x + 10, 58, 3, 2, '#000');
}
