import { gradient, polygon, rect, seeded } from '../../engine/paint.js';
import { hallFloor, hallRoom, sideExit } from '../invex.js';
import { paintFigure, paintOn, plane } from '../view.js';

//the hall is seen along the queue: the walls run away to the stand at the far end, where the man in the goggles gropes about
const left = plane(0, hallFloor, 150, 116, 112, 56),
	right = plane(320, hallFloor, 150, 204, 112, 56);

//pavilion A: virtual reality, with a hopeless queue and a floppy disk seller
export default {
	name: 'Virtual reality',
	music: 'invex',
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
			x: 150,
			y: 82,
			width: 18,
			height: 34,
			walkTo: { x: 158, y: 152, dir: 'N' },
			look: g => g.say('A man in huge goggles and a glove, fighting something nobody else can see.'),
			interact: g => g.say('He is busy saving a world that does not exist. I know the feeling.')
		},
		{
			id: 'monitor',
			name: 'Monitor',
			x: 174,
			y: 70,
			width: 26,
			height: 20,
			look: g => g.say('What he sees: grey blocks attacking grey blocks. The future.')
		},
		{
			id: 'queue',
			name: 'Queue',
			x: 30,
			y: 96,
			width: 110,
			height: 54,
			walkTo: { x: 80, y: 160, dir: 'N' },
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

	await g.say('A box of floppy disks, please.');
	await g.say('diskSeller', 'Ten disks, formatted. Cheapest at the fair.');
	g.sound('coins');
	g.give('floppies');
	await g.say('I\'ll put it on expenses.');
}

function paintBackground(context, width, height) {
	const random = seeded(8);
	gradient(context, 0, 0, width, 60, ['#5a5a6a', '#7a7a8a']);
	paintOn(context, left, 0, 1, 0, 1, '#9aa0c0', '#8a90b0', 0.25);
	paintOn(context, right, 0, 1, 0, 1, '#8e94b4', '#7e84a4', 0.25);
	rect(context, 116, 56, 88, 56, '#a8aed0');
	polygon(context, [...left(1), ...right(1), ...right(0), width, height, 0, height, ...left(0)], '#8a8478', '#7a7468', 0.35);

	//the stand at the end: the man in the goggles on his platform, and the monitor that shows what he sees
	rect(context, 122, 60, 76, 8, '#3a3a8a');
	rect(context, 140, 114, 44, 4, '#5a5a6a');
	paintFigure(context, 159, 115, 30, '#3a4a6a');
	rect(context, 155, 86, 8, 3, '#202020');
	rect(context, 174, 70, 26, 20, '#2a2a2a');
	rect(context, 177, 73, 20, 13, '#5a6a5a');
	rect(context, 186, 90, 2, 24, '#3a3a3a');

	//the queue, from the stand all the way to us
	for (let place = 0; place < 9; place++) {
		const near = place / 8;
		paintFigure(context, Math.round(132 - 96 * near), Math.round(118 + 32 * near), Math.round(18 + 22 * near),
			['#4a3a5a', '#6a5a3a', '#3a5a4a', '#7a3a3a'][Math.floor(random() * 4)]);
	}

	//the stand with the floppy disks
	rect(context, 240, 110, 30, 26, '#5a3a20');
	for (let x = 242; x < 268; x += 6)
		rect(context, x, 104, 5, 7, '#3060c0');
}
