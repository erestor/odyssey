import { ellipse, rect, speckle } from '../../engine/paint.js';
import { hallRoom, paintHall, sideExit } from '../invex.js';

//pavilion A: virtual reality, with a hopeless queue and a floppy disk seller
export default {
	name: 'Virtual reality',
	...hallRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 180, dir: 'E' },
		sgi: { x: 290, y: 180, dir: 'W' }
	},
	objects: [
		sideExit('map', 'Invex', 'left', 'invexMap'),
		sideExit('sgi', 'Silicon Graphics', 'right', 'invexSgi', 'vr'),
		{
			id: 'goggles',
			name: 'Man in the goggles',
			x: 110,
			y: 100,
			width: 20,
			height: 50,
			walkTo: { x: 120, y: 160, dir: 'N' },
			look: g => g.say('A man in huge goggles and a glove, fighting something nobody else can see.'),
			interact: g => g.say('He is busy saving a world that does not exist. I know the feeling.')
		},
		{
			id: 'monitor',
			name: 'Monitor',
			x: 150,
			y: 60,
			width: 40,
			height: 30,
			look: g => g.say('What he sees: grey blocks attacking grey blocks. The future.')
		},
		{
			id: 'queue',
			name: 'Queue',
			x: 14,
			y: 112,
			width: 80,
			height: 38,
			walkTo: { x: 60, y: 160, dir: 'N' },
			look: g => g.say('The queue for virtual reality. It ends somewhere in pavilion B.'),
			interact: g => g.say('I\'d be back in real reality by the time it\'s my turn. Hopeless.')
		},
		{
			id: 'diskStand',
			name: 'Disk stand',
			x: 240,
			y: 110,
			width: 30,
			height: 26,
			walkTo: { x: 236, y: 166, dir: 'E' },
			look: g => g.say('Boxes of floppy disks. Cheapest at the fair, says the sign.'),
			interact: buyDisks
		}
	]
};

export async function buyDisks(g) {
	if (g.has('floppies') || g.flag('copiedRender')) {
		await g.say('One box is plenty.');
		return;
	}

	if (!g.has('wallet')) {
		await g.say('No wallet, no disks.');
		return;
	}

	await g.say('A box of floppy disks, please.');
	await g.say('diskSeller', 'Ten disks, formatted. Cheapest at the fair.');
	g.give('floppies');
	await g.say('I\'ll put it on expenses.');
}

function paintBackground(context, width, height) {
	paintHall(context, width, height, '#9aa0c0');
	speckle(context, 14, 112, 80, 38, '#3a3a5a', 80, 5);
	rect(context, 150, 60, 40, 30, '#2a2a2a');
	rect(context, 153, 63, 34, 22, '#5a6a5a');
	rect(context, 116, 100, 8, 50, '#3a4a6a');
	ellipse(context, 120, 104, 6, 4, '#202020');
	rect(context, 240, 110, 30, 26, '#5a3a20');
	for (let x = 242; x < 268; x += 6)
		rect(context, x, 104, 5, 7, '#3060c0');
}
