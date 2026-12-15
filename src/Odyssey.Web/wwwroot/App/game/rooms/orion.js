import { dither, rect } from '../../engine/paint.js';
import { paintRoom } from '../view.js';

const dontLook = g => g.say('receptionist', 'Please don\'t look at anything. Company policy.');

//inside Orion Systems: a woman at the door makes sure nobody sees anything, and gives away a display box just to be rid of Marinel
export default {
	name: 'Orion Systems',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 160, y: 192, dir: 'N', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('receptionist', 'Welcome to Orion Systems! How can I help you? Please don\'t look at anything.');
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 160, y: 194, dir: 'S' },
			look: g => g.say('The glass door. Back to Náměstí Republiky.'),
			exit: { room: 'orionOutside', entry: 'orion' }
		},
		{
			id: 'shelves',
			name: 'Shelves',
			x: 200,
			y: 50,
			width: 110,
			height: 96,
			look: dontLook,
			interact: dontLook
		},
		{
			id: 'computers',
			name: 'Computers',
			x: 110,
			y: 108,
			width: 70,
			height: 24,
			draw: paintScreens,
			look: dontLook,
			interact: dontLook
		}
	]
};

//the screens flicker with something secret
function paintScreens(context, time) {
	for (let i = 0; i < 3; i++) {
		const x = 112 + i * 24;
		rect(context, x, 108, 20, 16, '#c8c0b0');
		rect(context, x + 2, 110, 16, 11, '#1a2a4a');
		rect(context, x + 3 + Math.floor(time / 300 + i * 5) % 12, 112 + (i * 3) % 6, 3, 2, '#60e080');
	}
}

function paintBackground(context, width, height) {
	//seen from the door: whatever there is to see is behind the woman who stands in the way
	dither(context, 24, 20, 296, 136, '#d8e0e8', '#c8d0d8', 0.25);
	paintRoom(context, width, height, [24, 20, 320, 156], { ceiling: '#e8eef4', side: '#c0c8d0', sideDither: '#b0b8c0', floor: '#9aa0a8', floorDither: '#8a9098' });

	//the desks under the computers and the shelves of game boxes
	rect(context, 106, 132, 78, 4, '#8a8a9a');
	rect(context, 110, 136, 3, 20, '#6a6a7a');
	rect(context, 178, 136, 3, 20, '#6a6a7a');
	rect(context, 200, 50, 110, 96, '#7a6a5a');
	for (let y = 56; y < 140; y += 22) {
		rect(context, 204, y + 16, 102, 3, '#5a4a3a');
		for (let x = 206; x < 302; x += 10)
			rect(context, x, y, 8, 16, ['#c03030', '#3060c0', '#e0c040', '#30a050'][((x - 206) / 10 + y) % 4]);
	}
}
