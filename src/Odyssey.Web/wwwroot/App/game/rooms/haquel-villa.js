import { dither, ellipse, gradient, polygon, rect, seeded } from '../../engine/paint.js';
import { rain, sideExit, streetFloor, streetRoom } from '../brno.js';
import { track } from '../maps.js';
import { smallLettering } from '../view.js';

//the villa of Haquel P. Tickwa: Kleinert's chip card opens the gate, and the note on the door sends Marinel to the park
const opened = g => g.flag('gateOpen'),
	card = {
		chipCard: async g => {
			g.sound('cardLock');
			await g.say('Kleinert\'s card... the reader blinks green, and the gate swings open.');
			g.take('chipCard');
			g.setFlag('gateOpen');
		}
	},
	iron = '#20242a',
	wall = { left: 88, right: 232, top: 44, foot: 112 },
	leafColors = ['#c8782c', '#d8a038', '#a85428', '#b89030', '#8c4424'];

export default {
	name: 'Haquel\'s villa',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	objects: [
		{
			id: 'life',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 1,
			draw: paintLife
		},
		sideExit('map', 'Brno', 'left'),
		{
			id: 'gate',
			name: 'Gate',
			x: 136,
			y: 108,
			width: 48,
			height: 48,
			baseline: 157,
			visible: g => !opened(g),
			walkTo: { x: 150, y: 168, dir: 'N' },
			draw: paintGate,
			look: g => g.say('An iron gate with a card reader. No keyhole, no handle, no luck.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. It wants a card.');
			},
			useItem: card
		},
		{
			id: 'openGate',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 157,
			visible: opened,
			draw: paintOpenGate
		},
		{
			id: 'reader',
			name: 'Card reader',
			x: 197,
			y: 130,
			width: 9,
			height: 15,
			baseline: 2,
			draw: paintReader,
			walkTo: { x: 200, y: 168, dir: 'N' },
			look: g => g.say(opened(g) ? 'The reader glows green. Kleinert had friends in villas.' : 'A card reader. It wants a chip card.'),
			useItem: card
		},
		{
			id: 'bell',
			name: 'Bell',
			x: 210,
			y: 130,
			width: 57,
			height: 13,
			walkTo: { x: 212, y: 168, dir: 'N' },
			look: g => g.say('A bell. "H. P. Tickwa."'),
			interact: async g => {
				g.sound('doorbell');
				await g.say('(ring) Nobody. Of course nobody.');
			}
		},
		{
			id: 'door',
			name: 'Door',
			x: 150,
			y: 76,
			width: 20,
			height: 32,
			walkTo: { x: 160, y: 168, dir: 'N' },
			look: g => g.say(opened(g) ? 'The villa door. There is a note pinned to it.' : 'The villa door, behind the gate.'),
			interact: readNote
		},
		rain
	]
};

async function readNote(g) {
	if (!opened(g)) {
		await g.say('I can\'t get to it through the gate.');
		return;
	}

	await g.say('A note: "I\'m in the park, with the leaves."');
	await g.say('The park. Slovanské náměstí has a park. And it\'s October, so it has leaves.');
	g.setFlag('readNote');
}

function paintBackground(context, width, height) {
	//the villa is seen through its gate: the path leads from the gate to the door in the depth
	paintHillside(context, width);
	paintRoof(context);
	paintFacade(context);
	paintDoor(context);
	paintGarden(context, width);
	paintWall(context, width);
	paintStreet(context, width, height);
}

//a pale autumn sky, and the other villas of the quarter between the trees of the hill
function paintHillside(context, width) {
	const random = seeded(21);
	gradient(context, 0, 0, width, 100, ['#8cacd0', '#b4c8dc', '#dcdcd0']);
	for (const [x, y, wide] of [[34, 18, 30], [58, 14, 20], [262, 26, 34], [296, 22, 22]]) {
		ellipse(context, x, y, wide, 4, '#e8ecec90');
		ellipse(context, x + 6, y - 3, Math.round(wide / 2), 4, '#f4f4f090');
	}

	polygon(context, [0, 66, 40, 58, 90, 64, 160, 54, 230, 62, 280, 54, width, 62, width, 120, 0, 120], '#8c9878', '#848c68', 0.3);
	for (let tree = 0; tree < 70; tree++) {
		const x = Math.floor(random() * width),
			y = Math.floor(66 + random() * 40);

		ellipse(context, x, y, 5 + Math.floor(random() * 4), 5, ['#a8885c', '#948c5c', '#788460', '#a4744c', '#b89c60'][tree % 5]);
	}

	for (const [x, y, wide, roof, plaster] of [[6, 74, 26, '#946050', '#d4ccb4'], [50, 66, 20, '#7c6058', '#ccd0c0'],
		[242, 64, 22, '#946050', '#d8c8a8'], [286, 72, 28, '#806460', '#d0ccc0']]) {
		rect(context, x, y, wide, 22, plaster);
		polygon(context, [x - 3, y, x + 5, y - 9, x + wide - 5, y - 9, x + wide + 3, y], roof);
		for (let window = x + 4; window < x + wide - 4; window += 8) {
			rect(context, window, y + 4, 3, 5, '#687888');
			rect(context, window, y + 13, 3, 5, '#687888');
		}
	}

	for (const [x, y, size, color] of [[2, 98, 13, '#8c8450'], [34, 100, 12, '#a87848'], [72, 100, 13, '#948850'], [246, 100, 13, '#a87444'],
		[276, 98, 12, '#8c8450'], [314, 100, 13, '#b08c50']])
		ellipse(context, x, y, size, size, color, '#00000018', 0.2);
}

//a hipped roof of tiles with a dormer and a chimney
function paintRoof(context) {
	const top = 13,
		foot = wall.top;

	rect(context, 199, 3, 11, 22, '#a86c54');
	rect(context, 207, 3, 3, 22, '#845040');
	for (let y = 7; y < 24; y += 4)
		rect(context, 199, y, 11, 1, '#845040');
	rect(context, 197, 2, 15, 3, '#c8bca4');

	polygon(context, [78, foot, 116, top, 204, top, 242, foot], '#a84c34');
	for (let y = top + 2; y < foot; y += 4) {
		const inset = 38 * (foot - y) / (foot - top);
		rect(context, 78 + inset, y + 2, 164 - inset * 2, 1, '#803424');
		for (let x = 82 + inset + y % 8 / 2; x < 238 - inset; x += 6)
			rect(context, Math.round(x), y, 1, 2, '#8c3c2a');
		for (let x = 87 + inset + y % 8; x < 234 - inset; x += 20)
			rect(context, Math.round(x), y, 3, 1, '#c86c4c');
	}

	rect(context, 115, top - 1, 90, 2, '#c87454');
	for (const [from, to] of [[116, 78], [204, 242]])
		track(context, [[from, top], [to, foot]], '#c06848', 1);

	rect(context, 147, 24, 26, 18, '#d8ccb0');
	polygon(context, [143, 25, 148, 17, 172, 17, 177, 25], '#8c3c2a');
	rect(context, 143, 24, 34, 1, '#60281c');
	paintWindow(context, 150, 28, 20, 11);
}

//plaster with a plinth, two floors of windows with the curtains drawn, and the bay with the balcony on its roof
function paintFacade(context) {
	const { left, right, top, foot } = wall,
		wide = right - left;

	dither(context, left, top, wide, foot - top, '#f0e4c4', '#e4d8b4', 0.25);
	rect(context, 78, top, 164, 3, '#fcf4dc');
	rect(context, 80, top + 3, 160, 2, '#c4b48c');
	rect(context, left, top + 5, wide, 1, '#a89874');
	for (const x of [left, right - 5])
		rect(context, x, top + 6, 5, foot - top - 6, x === left ? '#fcf4dc' : '#d4c8a4');
	rect(context, left, 72, wide, 2, '#fcf4dc');
	rect(context, left, 74, wide, 1, '#b8a880');
	rect(context, left, foot - 9, wide, 9, '#9c9484');
	for (let x = left + 7; x < right; x += 13)
		rect(context, x, foot - 9, 1, 9, '#847c6c');
	rect(context, left, foot - 9, wide, 1, '#b8b0a0');

	paintWindow(context, 152, 52, 16, 15);
	paintWindow(context, 192, 51, 22, 17);
	paintWindow(context, 192, 79, 22, 19);

	//the balcony door
	paintWindow(context, 109, 51, 18, 22);

	//the bay has three sides, the outer ones turned away
	rect(context, 99, 75, 38, 37, '#f8ecd0');
	polygon(context, [99, 75, 106, 75, 106, 112, 99, 110], '#d8ccac');
	polygon(context, [130, 75, 137, 75, 137, 110, 130, 112], '#c8bc9c');
	paintWindow(context, 108, 80, 20, 18);
	for (const x of [101, 133]) {
		rect(context, x, 80, 3, 18, '#f8f4e4');
		rect(context, x + 1, 81, 1, 16, '#c0a888');
	}

	rect(context, 99, 103, 38, 9, '#9c9484');
	rect(context, 96, 73, 44, 3, '#fcf4dc');
	rect(context, 96, 76, 44, 1, '#a89874');
	rect(context, 96, 63, 44, 1, iron);
	for (let x = 96; x < 141; x += 3)
		rect(context, x, 63, 1, 10, iron);
	for (let x = 100; x < 138; x += 9)
		ellipse(context, x + 1, 68, 2, 2, iron);

	//ivy on the corner, red by now
	const random = seeded(9);
	for (let leaf = 0; leaf < 190; leaf++) {
		const up = random(),
			x = 233 - random() * (22 - up * 15),
			y = foot - up * 62;

		rect(context, Math.round(x), Math.round(y), 2, 2, ['#a83828', '#c85030', '#78302c', '#8c7030', '#d07038'][leaf % 5]);
	}
}

//a window whose curtains are drawn
function paintWindow(context, x, y, wide, tall) {
	rect(context, x - 2, y - 2, wide + 4, tall + 4, '#fcf8ec');
	rect(context, x - 3, y + tall + 1, wide + 6, 2, '#d0c4a4');
	rect(context, x, y, wide, tall, '#c8b090');
	for (let fold = x + 1; fold < x + wide; fold += 3)
		rect(context, fold, y, 1, tall, '#a88c6c');
	rect(context, x, y, wide, 1, '#80684c');
	const middle = x + Math.floor(wide / 2) - 1;
	rect(context, middle, y, 2, tall, '#fcf8ec');
	rect(context, x, y + Math.floor(tall / 3), wide, 1, '#fcf8ec');
	polygon(context, [x, y + 1, x + 4, y + 1, x, y + 6], '#e8ecec70');
}

//up the steps, under a small roof, with a lamp and the note
function paintDoor(context) {
	rect(context, 146, 76, 28, 32, '#fcf4dc');
	rect(context, 149, 78, 22, 30, '#3c2414');
	rect(context, 150, 79, 20, 29, '#744424');
	for (const [x, y, tall] of [[152, 81, 10], [162, 81, 10], [152, 95, 11], [162, 95, 11]]) {
		rect(context, x, y, 7, tall, '#502c14');
		rect(context, x + 1, y + 1, 6, tall - 1, '#8c5830');
	}

	rect(context, 168, 94, 1, 4, '#e8c860');
	polygon(context, [142, 76, 147, 71, 173, 71, 178, 76], '#a84c34');
	rect(context, 142, 76, 36, 1, '#60281c');
	for (const [from, to] of [[145, 148], [175, 172]])
		track(context, [[from, 77], [to, 82]], '#6c4424', 1);

	rect(context, 174, 82, 6, 1, iron);
	rect(context, 178, 83, 5, 2, iron);
	rect(context, 178, 85, 5, 6, iron);
	rect(context, 179, 85, 3, 5, '#e8c878');
	rect(context, 179, 91, 3, 1, iron);

	rect(context, 156, 84, 9, 11, '#fffff4');
	rect(context, 156, 95, 9, 1, '#502c14');
	for (let line = 0; line < 3; line++)
		rect(context, 158, 88 + line * 2, 6 - line, 1, '#6878a0');
	rect(context, 160, 85, 2, 2, '#d02828');

	for (let step = 0; step < 3; step++) {
		rect(context, 147 - step * 2, 108 + step * 2, 26 + step * 4, 1, '#dcd4c0');
		rect(context, 147 - step * 2, 109 + step * 2, 26 + step * 4, 1, '#948c7c');
	}
}

//the lawn with the path, trees that are nearly bare, and heaps of leaves, as neat as only a man with a lot of time rakes them
function paintGarden(context, width) {
	const random = seeded(33);
	dither(context, 0, wall.foot, width, streetFloor - wall.foot, '#7c9850', '#6c8844', 0.4);
	polygon(context, [146, 114, 174, 114, 186, streetFloor, 134, streetFloor], '#c4b898');
	for (const [y, half, next, down] of [[114, 14, 16, 122], [122, 16, 19, 132], [132, 19, 22.5, 143], [143, 22.5, 26, 156]]) {
		rect(context, 160 - half, y, half * 2, 1, '#988c70');
		for (let slab = -1; slab < 2; slab += 2)
			track(context, [[160 + slab * half / 3, y], [160 + slab * next / 3, down]], '#988c70', 1);
	}

	for (const [x, lean] of [[30, -3], [66, 3], [248, -2]])
		paintBareTree(context, x, 124, lean);

	//the birch still has some leaves left
	track(context, [[281, 124], [282, 90], [280, 60], [282, 40]], '#ece8dc', 3);
	for (const y of [116, 107, 99, 88, 80, 69, 58])
		rect(context, 280 + y % 3 - 1, y, 2, 1, '#383430');
	for (const [from, to] of [[[282, 84], [296, 66]], [[281, 76], [268, 60]], [[281, 62], [292, 46]], [[281, 56], [270, 42]]])
		track(context, [from, to], '#8c8478', 1);
	for (let leaf = 0; leaf < 170; leaf++) {
		const angle = random() * Math.PI * 2,
			far = Math.sqrt(random());

		rect(context, Math.round(282 + Math.cos(angle) * far * 20), Math.round(58 + Math.sin(angle) * far * 27), 2, 1,
			['#e8c040', '#d0a030', '#f0d868', '#b88c30'][leaf % 4]);
	}

	for (const [x, y, wide, tall] of [[50, 124, 13, 10], [94, 125, 11, 8], [222, 124, 12, 9], [263, 125, 11, 8], [146, 130, 6, 4], [304, 125, 12, 9]])
		paintHeap(context, x, y, wide, tall, random);
}

function paintBareTree(context, x, foot, lean) {
	const bark = '#5c4838',
		top = [x + lean, foot - 30];

	track(context, [[x, foot], top], bark, 3);
	for (const [dx, dy] of [[-15, -20], [-6, -30], [6, -28], [15, -18]]) {
		const end = [top[0] + dx, top[1] + dy],
			middle = [top[0] + dx * 0.6, top[1] + dy * 0.6];

		track(context, [top, middle], bark, 2);
		track(context, [middle, end], bark, 1);
		track(context, [middle, [middle[0] - 5, middle[1] - 8]], bark, 1);
		track(context, [middle, [middle[0] + 6, middle[1] - 7]], bark, 1);
		rect(context, Math.round(end[0]), Math.round(end[1]) + 1, 2, 2, '#b86c2c');
	}
}

function paintHeap(context, x, foot, wide, tall, random) {
	polygon(context, [x - wide, foot, x - wide * 0.5, foot - tall * 0.8, x, foot - tall, x + wide * 0.5, foot - tall * 0.8, x + wide, foot], '#a0602c');
	for (let leaf = 0; leaf < wide * tall / 2; leaf++) {
		const up = random();
		rect(context, Math.round(x + (random() * 2 - 1) * wide * (1 - up * 0.8)), Math.round(foot - 1 - up * tall), 2, 1, leafColors[leaf % 5]);
	}
}

//the garden wall with its tiles, the posts of the gate, a letterbox nobody empties, and the bell with its plate
function paintWall(context, width) {
	const random = seeded(17);
	for (const [from, to] of [[0, 128], [192, width]]) {
		dither(context, from, 126, to - from, 30, '#d4c8a8', '#c8bc98', 0.3);
		for (let row = 0; row < 2; row++) {
			rect(context, from, 144 + row * 6, to - from, 6, row ? '#8c8478' : '#989084');
			for (let x = from + 4 + row * 7; x < to; x += 14)
				rect(context, x, 144 + row * 6, 1, 6, '#6c6458');
			rect(context, from, 144 + row * 6, to - from, 1, '#b0a898');
		}

		rect(context, from, 121, to - from, 5, '#a84c34');
		rect(context, from, 121, to - from, 1, '#d07c5c');
		rect(context, from, 126, to - from, 1, '#84745c');
		for (let x = from + 5; x < to; x += 6)
			rect(context, x, 122, 1, 4, '#7c3424');
	}

	for (const [from, to, amount] of [[4, 62, 260], [282, 320, 170]]) {
		for (let leaf = 0; leaf < amount; leaf++) {
			const along = random(),
				down = random() * (6 + 24 * Math.sin(along * Math.PI));

			rect(context, Math.round(from + along * (to - from)), Math.round(121 + down), 2, 2,
				['#a83828', '#c04c30', '#6c2c2c', '#707038', '#d06c38'][leaf % 5]);
		}
	}

	for (const x of [125, 184]) {
		rect(context, x, 104, 11, 52, '#b0a890');
		rect(context, x + 9, 104, 2, 52, '#888070');
		for (let y = 112; y < 156; y += 9)
			rect(context, x, y, 11, 1, '#888070');
		rect(context, x - 2, 101, 15, 3, '#d4ccb4');
		rect(context, x - 2, 104, 15, 1, '#787060');
		ellipse(context, x + 5, 97, 4, 4, '#c4bca4');
		rect(context, x + 3, 94, 2, 2, '#e4dcc8');
	}

	//newspapers, bills, and a parcel that the postman has given up on
	rect(context, 92, 133, 20, 12, '#2c5c48');
	rect(context, 92, 133, 20, 1, '#5c8c74');
	rect(context, 94, 135, 16, 2, '#142c24');
	for (const [x, y, tall, color] of [[95, 128, 8, '#f4f0e0'], [99, 126, 10, '#dce4ec'], [103, 129, 7, '#e8d8a8'], [106, 127, 9, '#f8f8f0']]) {
		rect(context, x, y, 4, tall, color);
		rect(context, x + 1, y + 2, 2, 1, '#808080');
	}

	rect(context, 100, 139, 4, 3, '#d8b848');
	rect(context, 88, 149, 9, 7, '#b88850');
	rect(context, 92, 149, 1, 7, '#e0c890');
	polygon(context, [101, 155, 110, 152, 112, 155, 103, 157], '#f0ecdc');

	ellipse(context, 215, 136, 5, 5, '#8c6420');
	ellipse(context, 215, 136, 4, 4, '#d8a840');
	ellipse(context, 215, 136, 2, 2, '#fff0b0');
	rect(context, 223, 131, 45, 11, '#8c6420');
	rect(context, 223, 131, 44, 10, '#e0b850');
	smallLettering(context, 'HP', 226, 134, '#40280c');
	smallLettering(context, 'TICKWA', 239, 134, '#40280c');
	rect(context, 228, 138, 1, 1, '#e0b850');
}

//slabs with leaves that got over the wall, a kerb, cobbles, and a street lamp
function paintStreet(context, width, height) {
	const random = seeded(45);
	dither(context, 0, streetFloor, width, 28, '#a49c90', '#988f84', 0.3);
	rect(context, 0, streetFloor, width, 1, '#6c6458');
	for (const [y, next, shift] of [[157, 164, 0], [164, 173, 9], [173, 184, 0]]) {
		rect(context, 0, y, width, 1, '#847c70');
		for (let x = -38 + shift; x < 360; x += 18)
			track(context, [[160 + (x - 160) * (1 + (y - 156) / 160), y], [160 + (x - 160) * (1 + (next - 156) / 160), next]], '#847c70', 1);
	}

	rect(context, 0, 184, width, 3, '#ccc4b4');
	rect(context, 0, 187, width, 3, '#746c64');
	rect(context, 0, 190, width, height - 190, '#58565a');
	for (let row = 0; row < 3; row++) {
		for (let x = -row * 4; x < width; x += 9)
			rect(context, x, 190 + row * 4, 8, 3, (x + row * 5) % 4 ? '#706e70' : '#7c787a');
	}

	for (let leaf = 0; leaf < 70; leaf++) {
		const y = 157 + Math.floor(random() * 41);
		rect(context, Math.floor(random() * width), y, y > 176 ? 3 : 2, 1, leafColors[leaf % 5]);
	}

	rect(context, 302, 50, 3, 112, '#2c3c38');
	rect(context, 302, 50, 1, 112, '#546c64');
	rect(context, 300, 146, 7, 16, '#2c3c38');
	rect(context, 298, 160, 11, 3, '#2c3c38');
	rect(context, 301, 72, 5, 2, '#546c64');
	rect(context, 299, 50, 9, 2, '#2c3c38');
	polygon(context, [298, 37, 309, 37, 307, 50, 300, 50], '#e8ecd8');
	rect(context, 303, 37, 1, 13, '#2c3c38');
	polygon(context, [296, 37, 301, 32, 306, 32, 311, 37], '#2c3c38');
	rect(context, 303, 29, 1, 3, '#2c3c38');
}

//a scroll of wrought iron
function paintScroll(context, x, y, side) {
	track(context, [[x, y + 6], [x + side * 3, y + 5], [x + side * 5, y + 2], [x + side * 4, y - 1], [x + side * 2, y - 1], [x + side * 2, y + 1]], iron, 1);
}

function paintGate(context) {
	for (let bar = 0; bar < 10; bar++) {
		const x = 137 + bar * 5,
			top = 113 - Math.round(Math.sin(bar / 9 * Math.PI) * 4);

		rect(context, x, top, 1, 156 - top, iron);
		rect(context, x - 1, top + 1, 3, 1, iron);
		rect(context, x, top - 1, 1, 1, '#d8b048');
	}

	for (const y of [117, 133, 152])
		rect(context, 136, y, 48, 2, iron);
	for (const x of [145, 170]) {
		paintScroll(context, x + 2, 122, 1);
		paintScroll(context, x + 2, 122, -1);
		paintScroll(context, x + 2, 140, 1);
		paintScroll(context, x + 2, 140, -1);
	}

	rect(context, 158, 112, 4, 44, iron);
	rect(context, 157, 132, 6, 7, '#484c54');
	rect(context, 159, 134, 2, 2, '#d8b048');
}

//both wings swung in over the lawn
function paintOpenGate(context) {
	for (const [hinge, side] of [[137, 1], [183, -1]]) {
		for (let bar = 0; bar < 5; bar++)
			rect(context, hinge + side * bar * 2, 113 + bar * 0.4, 1, 42 - bar * 2.2, iron);
		for (const [from, to] of [[117, 118], [133, 131], [153, 145]])
			track(context, [[hinge, from], [hinge + side * 9, to]], iron, 1);
		rect(context, hinge + side * 9, 113, 1, 33, iron);
		rect(context, hinge + side * 9, 112, 1, 1, '#d8b048');
	}
}

//a slot for the card, keys, and the light: red and blinking until the card is in it, then green
function paintReader(context, time, g) {
	const light = opened(g) ? '#48f068' : time % 1600 < 1100 ? '#ff4030' : '#701c18';
	rect(context, 197, 130, 10, 16, '#18181c');
	rect(context, 197, 130, 9, 15, '#50545c');
	rect(context, 197, 130, 9, 1, '#888c94');
	rect(context, 199, 132, 5, 2, light);
	for (let key = 0; key < 6; key++)
		rect(context, 199 + key % 3 * 2, 136 + Math.floor(key / 3) * 2, 1, 1, '#c8ccd0');
	rect(context, 198, 141, 7, 2, '#101014');
}

//falling leaves, the cat on the wall, and a curtain upstairs. Nobody is home, so nobody can have moved it.
function paintLife(context, time) {
	if (time % 13000 > 10800) {
		rect(context, 204, 52, 3, 16, '#20222c');
		rect(context, 207, 52, 1, 16, '#e0ccac');
		rect(context, 203, 56, 5, 1, '#fcf8ec');
	}

	paintCat(context, time);
	for (let leaf = 0; leaf < 9; leaf++) {
		const fall = (time / (5200 + leaf * 430) + leaf * 0.37) % 1,
			x = [282, 40, 268, 296, 74, 240, 276, 18, 290][leaf] + Math.sin(time / 420 + leaf) * 5 - fall * 22;

		rect(context, Math.round(x), Math.round(58 + fall * (102 + leaf * 4)), Math.floor(time / 230 + leaf) % 2 + 1, 1,
			['#f0d060', '#d88c38', '#e8c040'][leaf % 3]);
	}
}

//it walks along the wall, sits down at the gate for a while, and walks back
function paintCat(context, time) {
	const fur = '#383438',
		turn = time % 24000,
		walks = turn < 9000 || turn > 13000 && turn < 22000,
		back = turn > 13000,
		x = Math.round(14 + 94 * (turn < 9000 ? turn / 9000 : turn < 13000 ? 1 : Math.max(0, 1 - (turn - 13000) / 9000))),
		part = (left, top, wide, tall, color) => rect(context, back ? x + 14 - left - wide : x + left, 121 - top, wide, tall, color);

	if (walks) {
		const step = Math.floor(time / 180) % 2;
		part(2, 7, 9, 4, fur);
		for (const [leg, shift] of [[2, step], [4, 1 - step], [8, step], [10, 1 - step]])
			part(leg + shift - 1, 3, 1, 3, fur);
		part(1, 11, 1, 5, fur);
		part(0, 12 + step, 1, 2, fur);
		part(10, 10, 4, 4, fur);
		part(10, 11, 1, 1, fur);
		part(13, 11, 1, 1, fur);
		part(12, 9, 1, 1, '#d8e060');
		return;
	}

	part(5, 7, 5, 7, fur);
	part(6, 11, 4, 4, fur);
	part(6, 12, 1, 1, fur);
	part(9, 12, 1, 1, fur);
	part(7, 9, 3, 1, time % 3000 > 200 ? '#d8e060' : fur);
	part(8, 9, 1, 1, fur);
	part(1 + Math.floor(time / 600) % 2, 1, 5, 1, fur);
}
