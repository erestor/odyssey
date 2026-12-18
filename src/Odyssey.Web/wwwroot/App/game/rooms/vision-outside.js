import { dither, ellipse, fade, finish, polygon, rect, speckle } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { lettering, passers, smallLettering } from '../view.js';

//the two shop windows on either side of the door
const windows = [82, 190],
	walkers = [
		{ speed: 0.03, period: 29000, offset: 12000, dir: -1, coat: '#34446c', hat: '#20242c', bag: '#6c3c2c' },
		{ speed: 0.036, period: 37000, offset: 2000, dir: 1, coat: '#9c8454', hair: '#2c2420' }
	],
	//the panes that mirror a passing tram
	panes = [[84, 88, 44, 46], [192, 88, 44, 46], [151, 100, 18, 42]],
	//the boxes in a window with their prices, the last one the game of the month in the right window
	boxes = [
		[8, 90, '#c03028', '#f8c030', '1490'], [30, 90, '#28489c', '#60c0ff', '1690'], [6, 113, '#38783c', '#d8e0a0', '1290'],
		[28, 113, '#6c3c8c', '#f0a0c0', '1390']
	],
	tramEvery = 26000;

//the street in front of the Vision game shop at Národní třída
export default {
	name: 'Vision',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S', sound: 'shopDoor' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'boy',
			baseline: 157,
			draw: paintBoy
		},
		{
			id: 'walkers',
			...passers(walkers, 160)
		},
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'sign',
			name: 'Sign',
			x: 100,
			y: 50,
			width: 120,
			height: 20,
			look: g => g.say('"VISION. Original games only." They say it like a virtue.')
		},
		...windows.map((x, index) => ({
			id: `window${index + 1}`,
			name: 'Shop window',
			x,
			y: 86,
			width: 48,
			height: 50,
			look: g => g.say('Game boxes in the window. Every price tag is bigger than the box art.')
		})),
		{
			id: 'door',
			name: 'Door',
			x: 148,
			y: 96,
			width: 24,
			height: 60,
			walkTo: { x: 160, y: 172, dir: 'N' },
			look: g => g.say('The door of the Vision shop.'),
			exit: { room: 'vision', entry: 'door' }
		}
	]
};

function paintBackground(context, width, height) {
	paintHouses(context);
	paintFront(context);
	for (const [index, x] of windows.entries())
		paintWindow(context, x, index === 1);
	paintDoor(context);
	paintStreet(context, width);
	finish(context, width, height, { light: '#f8f0d8', shade: '#2a2c44', tone: 0.15, vignette: 0.3, colors: 192 });
}

//the town house with its tall windows and the balcony over the door, between its neighbours
function paintHouses(context) {
	dither(context, 0, 0, 60, streetFloor, '#c8a870', '#bc9c64', 0.3);
	rect(context, 0, 140, 60, 16, '#8c7448');
	rect(context, 8, 70, 30, 44, '#e8d8b0');
	rect(context, 11, 73, 24, 38, '#485868');
	rect(context, 22, 73, 2, 38, '#e8d8b0');
	dither(context, 260, 0, 60, streetFloor, '#a4b0a0', '#98a494', 0.3);
	rect(context, 260, 140, 60, 16, '#6c7868');
	rect(context, 280, 62, 30, 94, '#5c4430');
	rect(context, 283, 66, 24, 40, '#485868');
	rect(context, 283, 110, 24, 46, '#6c5038');
	rect(context, 303, 128, 2, 5, '#c8a848');

	dither(context, 60, 0, 200, streetFloor, '#e4d8b8', '#dcd0ac', 0.3);
	for (let y = 52; y < streetFloor; y += 8) {
		rect(context, 60, y, 30, 1, '#c0b490');
		rect(context, 230, y, 30, 1, '#c0b490');
	}
	for (const x of [72, 222]) {
		rect(context, x - 3, 0, 32, 30, '#f4ecd4');
		rect(context, x, 0, 26, 28, '#48587a');
		rect(context, x + 12, 0, 2, 28, '#f4ecd4');
		rect(context, x, 12, 26, 2, '#f4ecd4');
		rect(context, x - 5, 30, 36, 2, '#b8ac8c');
	}
	rect(context, 143, 0, 34, 30, '#f4ecd4');
	rect(context, 146, 0, 28, 30, '#3c4c6c');
	rect(context, 159, 0, 2, 30, '#f4ecd4');
	rect(context, 120, 30, 80, 4, '#b8ac8c');
	rect(context, 126, 34, 4, 6, '#a89c7c');
	rect(context, 190, 34, 4, 6, '#a89c7c');
	rect(context, 122, 14, 76, 1, '#20242c');
	for (let x = 122; x < 199; x += 4)
		rect(context, x, 15, 1, 15, '#20242c');
	rect(context, 124, 10, 72, 4, '#3c6c34');
	speckle(context, 124, 9, 72, 4, '#d03838', 30, 6);
	rect(context, 60, 40, 200, 4, '#f4ecd4');
	rect(context, 60, 44, 200, 1, '#a89870');
	for (const x of [59, 260])
		rect(context, x, 0, 2, streetFloor, '#6c6c74');
}

//the shop front in marble with its sign, the brass plate and the box trees
function paintFront(context) {
	rect(context, 90, 45, 140, 111, '#ece4d4');
	speckle(context, 90, 45, 140, 101, '#d8ccb8', 260, 2);
	for (const [x, y, wide] of [[96, 78, 14], [140, 84, 9], [210, 74, 16], [132, 140, 12], [176, 92, 8], [214, 142, 10]])
		rect(context, x, y, wide, 1, '#c8bca4');
	rect(context, 90, 146, 140, 10, '#4c4844');
	speckle(context, 90, 146, 140, 10, '#6c6864', 40, 3);
	rect(context, 100, 50, 120, 20, '#2050a0');
	rect(context, 100, 50, 120, 1, '#4878c8');
	rect(context, 100, 69, 120, 1, '#103068');
	lettering(context, 'VISION', 125, 53, '#f8f8f8', 0, 2);
	smallLettering(context, 'ORIGINAL', 122, 74, '#806020');
	smallLettering(context, 'GAMES', 158, 74, '#806020');
	smallLettering(context, 'ONLY', 182, 74, '#806020');

	rect(context, 176, 102, 11, 8, '#c8a848');
	rect(context, 176, 102, 11, 1, '#f0d880');
	rect(context, 178, 105, 7, 1, '#6c5420');
	rect(context, 178, 107, 5, 1, '#6c5420');
	for (const x of [139, 181]) {
		rect(context, x - 4, 143, 9, 13, '#3c3c44');
		rect(context, x - 5, 142, 11, 2, '#54545c');
		rect(context, x, 136, 1, 7, '#5c4430');
		ellipse(context, x, 130, 6, 7, '#34602c');
		ellipse(context, x - 1, 128, 3, 3, '#4c8038');
	}
}

//a shop window: game boxes on glass steps, each with a price tag bigger than its picture; the right one has the game of the month
//on a velvet stand under a spotlight, and the cards the shop takes
function paintWindow(context, x, month) {
	const tag = (left, top, price) => {
		rect(context, left, top, 18, 7, '#fffce8');
		rect(context, left, top + 6, 18, 1, '#c8c0a0');
		smallLettering(context, price, left + 1, top + 1, '#c03028');
	};

	rect(context, x - 2, 84, 52, 54, '#c8a848');
	rect(context, x, 86, 48, 50, '#1c2440');
	rect(context, x, 86, 48, 3, '#101830');
	for (const [left, top, color, picture, price] of boxes.slice(0, month ? 2 : 4)) {
		rect(context, x + left, top, 9, 12, color);
		rect(context, x + left + 1, top + 1, 7, 6, picture);
		rect(context, x + left + 2, top + 9, 5, 1, '#f0f0f0');
		rect(context, x + left + 9, top + 1, 1, 11, '#00000050');
		tag(x + left - 4, top + 13, price);
	}
	rect(context, x + 2, 110, 44, 1, '#a8c4d4');
	rect(context, x + 2, 134, 44, 1, '#a8c4d4');
	if (!month)
		return;

	polygon(context, [x + 22, 89, x + 26, 89, x + 36, 128, x + 12, 128], fade('#fff8d0', 0.2));
	rect(context, x + 23, 87, 3, 3, '#d8d8e0');
	rect(context, x + 14, 124, 21, 3, '#7a1830');
	rect(context, x + 19, 111, 11, 13, '#101018');
	rect(context, x + 20, 112, 9, 7, '#e86820');
	rect(context, x + 22, 113, 5, 4, '#f8e060');
	rect(context, x + 21, 121, 7, 1, '#f0f0f0');
	tag(x + 3, 128, '1990');
	for (const [index, color] of ['#28489c', '#c03028', '#e8a030'].entries())
		rect(context, x + 35 + index * 4, 130, 3, 2, color);
}

//the glass door: a brass handle, the opening hours, the sticker of the alarm and a mat
function paintDoor(context) {
	rect(context, 146, 94, 28, 62, '#c8a848');
	rect(context, 148, 96, 24, 60, '#24304c');
	rect(context, 151, 100, 18, 42, '#3c4e6c');
	rect(context, 151, 100, 18, 12, '#465a7a');
	rect(context, 148, 144, 24, 12, '#c8a848');
	rect(context, 148, 144, 24, 1, '#f0d880');
	rect(context, 166, 116, 2, 14, '#f0d880');
	rect(context, 153, 114, 9, 10, '#f4f0e0');
	for (const y of [116, 118, 120, 122])
		rect(context, 154, y, 7, 1, '#605848');
	rect(context, 153, 128, 5, 5, '#f8e040');
	rect(context, 154, 129, 3, 3, '#c03028');
	rect(context, 144, 156, 32, 1, '#a8a498');
	polygon(context, [143, 158, 177, 158, 179, 163, 141, 163], '#30383c');
	polygon(context, [145, 159, 175, 159, 176, 162, 144, 162], '#48545c');
}

//the mosaic of the Prague pavement, the kerb and the tram rails, a cast-iron lamp and a litter bin
function paintStreet(context, width) {
	rect(context, 0, streetFloor, width, 28, '#c0bcb0');
	speckle(context, 0, streetFloor, width, 28, '#a8a498', 500, 9);
	for (let row = 0; row < 7; row++) {
		for (let column = 0; column < width / 4; column++) {
			if ((column + row) % 6 === 0 || (column - row + 6) % 6 === 0)
				rect(context, column * 4, streetFloor + 1 + row * 4, 3, 3, '#4c4c54');
		}
	}
	rect(context, 0, streetFloor, width, 1, '#84807a');
	rect(context, 0, 184, width, 3, '#d0ccc0');
	rect(context, 0, 187, width, 13, '#6c6c70');
	for (let row = 0; row < 3; row++) {
		for (let x = -row % 2 * 5; x < width; x += 10)
			rect(context, x, 188 + row * 4, 9, 3, ['#747478', '#646468', '#7c7c80'][(x + row) % 3]);
	}
	for (const y of [191, 197]) {
		rect(context, 0, y, width, 1, '#c8ccd0');
		rect(context, 0, y + 1, width, 1, '#3c3c40');
	}

	rect(context, 29, 70, 3, 88, '#20242c');
	rect(context, 26, 148, 9, 10, '#20242c');
	rect(context, 27, 100, 7, 2, '#20242c');
	rect(context, 24, 54, 13, 16, '#20242c');
	rect(context, 26, 57, 9, 11, '#f0e8b0');
	rect(context, 30, 57, 1, 11, '#20242c');
	rect(context, 27, 51, 7, 3, '#20242c');

	rect(context, 274, 138, 11, 17, '#2c4434');
	rect(context, 273, 137, 13, 2, '#3c5c48');
	rect(context, 274, 144, 11, 1, '#1c2c24');
	rect(context, 275, 155, 2, 3, '#1c2c24');
	rect(context, 282, 155, 2, 3, '#1c2c24');
}

//the flag over the shop, the glint of the spotlight on the game of the month, and a tram that passes in the glass
function paintLife(context, time) {
	const tram = time % tramEvery / 5000 * 400 - 90,
		glint = Math.floor(time / 1500) % 3;

	rect(context, 100, 8, 16, 1, '#20242c');
	for (let column = 0; column < 12; column++) {
		const drop = Math.round(Math.sin(time / 400 + column * 0.7) * 1.2);
		rect(context, 102 + column, 9, 1, 17 + drop, '#2050a0');
		if (column > 2 && column < 9)
			rect(context, 102 + column, Math.round(19 - Math.abs(column - 5.5) * 1.5) + drop, 1, 2, '#f8f8f8');
	}

	if (time % 1500 < 350) {
		rect(context, 212 + glint * 4, 113 + glint * 2, 3, 1, '#ffffff');
		rect(context, 213 + glint * 4, 112 + glint * 2, 1, 3, '#ffffff');
	}

	for (const [x, y, wide, tall] of panes) {
		const from = Math.max(x, tram),
			to = Math.min(x + wide, tram + 90);

		if (to > from) {
			rect(context, from, y + tall - 26, to - from, 6, fade('#f0e8d0', 0.22));
			rect(context, from, y + tall - 20, to - from, 12, fade('#c03028', 0.28));
		}
	}
}

//a boy looks at the prices and counts the coins in his hand, again and again
function paintBoy(context, time) {
	const counting = Math.floor(time / 2600) % 2,
		pick = counting && Math.floor(time / 300) % 2;

	rect(context, 70, 146, 5, 10, '#3c4c6c');
	rect(context, 70, 156, 6, 1, '#e8e8e8');
	rect(context, 69, 133, 7, 13, '#38a058');
	rect(context, 69, 133, 2, 13, '#2c8044');
	rect(context, 70, 126 + counting, 6, 7, '#e0b090');
	rect(context, 69, 125 + counting, 6, 3, '#6c4420');
	rect(context, 69, 128 + counting, 2, 3, '#6c4420');
	rect(context, 74, 129 + counting * 2, 1, 1, '#202020');
	rect(context, 73, 138, 6, 2, '#2c8044');
	rect(context, 79, 138, 2, 2, '#e0b090');
	rect(context, 79, 137, 2, 1, '#f8d040');
	if (counting)
		rect(context, 78 + pick, 135, 1, 2, '#e0b090');
}
