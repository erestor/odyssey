import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { castShadow, groundRoom, jungleExit, paintForest, paintHaze, paintHazySky, paintPalm, paintTrodden } from '../brazil.js';
import { pointAt } from '../maps.js';
import { paintShadows, partPainter, passers } from '../view.js';

const far = 80, //the foot of the forest behind the town
	wood = '#8c6438',
	shadow = '#1c3040', //the cool blue-green of the shade under the low sun
	//the ropes with the paper flags; the monkey comes and goes on the first one
	ropes = [[[-4, 58], [12, 72], [28, 79]], [[128, 80], [162, 92], [198, 80]], [[292, 79], [308, 70], [324, 56]]];

//the people of the market, who pass in front of the stalls
const shoppers = [
	{ speed: 0.02, period: 19000, offset: 2000, dir: 1, coat: '#c87040', hat: '#d8c070', skin: '#b07848', basket: '#e8a030' },
	{ speed: 0.028, period: 27000, offset: 12000, dir: -1, coat: '#4a6ac8', skin: '#b07848', basket: '#58a040' },
	{ speed: 0.017, period: 37000, offset: 20000, dir: -1, coat: '#e0e0d0', hat: '#d8c070', skin: '#b07848', basket: '#c84838' }
];

//the tropical market: the vegetable seller gives directions for five potatoes; the loose change the gang missed buys the rest, eaten on the spot
export default {
	name: 'Market',
	music: 'jungle',
	...groundRoom,
	background: paintBackground,
	entries: {
		airfield: { x: 30, y: 182, dir: 'E' },
		huts: { x: 290, y: 182, dir: 'W' },
		map: { x: 160, y: 170, dir: 'S' }
	},
	objects: [
		{
			//the sellers stand behind the counters
			id: 'sellers',
			baseline: 147,
			draw: paintSellers
		},
		{
			id: 'emptyStall',
			x: 80,
			y: 0,
			width: 0,
			height: 0,
			baseline: 152,
			draw: paintVegetables
		},
		{
			id: 'life',
			baseline: 154,
			draw: paintLife
		},
		jungleExit('airfield', 'Airfield', 'left', 'brazilAirfield', 'market'),
		{
			id: 'shoppers',
			name: 'Shoppers',
			...passers(shoppers, 155),
			look: g => g.say('People with baskets. Everybody here buys something, sooner or later.')
		},
		jungleExit('huts', 'Street of huts', 'right', 'huts', 'market'),
		{
			id: 'path',
			name: 'Jungle',
			polygon: [148, 84, 172, 84, 186, 158, 134, 158],
			walkTo: { x: 160, y: 160, dir: 'N' },
			look: g => g.say('A path into the jungle.'),
			exit: { room: 'jungleMap' }
		},
		stall('fruit', 'Fruit stall', 20, 'Mangoes, papayas and fruit I have no name for.',
			'With the loose change the gang missed, I buy a mango and eat it on the spot. Worth the trip.', paintFruit),
		stall('fish', 'Fish stall', 196, 'Fish from the market. Not from the river, the villagers would say.',
			'I buy a fish with my loose change. The villagers would smell the market on it, so I give it to a cat.', paintFish),
		stall('meat', 'Meat stall', 250, 'Meat, and a great many flies.', 'I buy a skewer and eat it before the flies do.', paintMeat)
	]
};

//a stall the loose change in Marinel's pocket can pay for; nothing bought here leaves the market
function stall(id, name, x, look, buy, draw) {
	return {
		id,
		name,
		x,
		y: 80,
		width: 50,
		height: 72,
		draw,
		walkTo: { x: x + 25, y: 166, dir: 'N' },
		look: g => g.say(look),
		interact: g => g.say(buy)
	};
}

//the hot afternoon of the station: the sun low on the left, golden haze over the town, the cloths lit from above and dark under them,
//and the shadows of the stalls falling to the right
function paintBackground(context, width, height) {
	//the stalls face us across the market place, the path to the jungle leaves between them
	const stalls = [[20, '#e8a428', '#f8ecc8', '#4878b0'], [80, '#48984c', '#f0ecd0', '#c8843c'], [196, '#3c80b4', '#f0f0e4', '#c04848'],
		[250, '#c03c3c', '#f4e8d0', '#587c48']];

	paintHazySky(context, width, far);
	paintHaze(context, width, 30, far);
	paintForest(context, width, far, 17);
	rect(context, 0, far, width, 96 - far, '#c8a878');
	paintTown(context);
	paintHaze(context, width, 60, 96, 0.2);
	glow(context, 0, far - 20, 130, 34, '#ffe0a0', 0.4, 14);
	paintPlace(context, width, height);
	paintPath(context);
	paintShadows(context, width, height, [castShadow(186, 190, 104, 2, 60), ...stalls.map(([x]) => castShadow(x + 2, x + 48, 152, 6, 60))],
		shadow, 0.4);

	for (const [x, cloth, stripe, patch] of stalls)
		paintStall(context, x, cloth, stripe, patch);

	for (const [from, middle, to] of ropes)
		track(context, [from, middle, to], '#6c5840', 1);

	glow(context, 0, 110, 150, 110, '#ffd890', 0.3, 14);
	finish(context, width, height, { light: '#f8d8a0', shade: shadow, tone: 0.2, vignette: 0.3, colors: 192 });
}

//the houses under rusty tin, with the little white church among them
function paintTown(context) {
	for (const [x, wide, top, wall, roof, rib] of [[-6, 34, 72, '#d8a878', '#a45c3c', '#84452c'], [30, 30, 66, '#88b0a8', '#989c98', '#787c78'],
		[62, 26, 73, '#e0c88c', '#9c5438', '#7c4028'], [184, 30, 70, '#d89888', '#a8684c', '#8c5038'], [216, 38, 64, '#e4d4a0', '#94989c', '#74787c'],
		[256, 28, 72, '#90a8c0', '#a45c3c', '#84452c'], [286, 42, 67, '#d8b880', '#ac7450', '#8c5838']]) {
		rect(context, x, top + 8, wide, 40, wall);
		for (let window = x + 5; window < x + wide - 6; window += 11) {
			rect(context, window, top + 12, 5, 7, '#3c4844');
			rect(context, window - 1, top + 12, 1, 7, '#487858');
			rect(context, window + 5, top + 12, 1, 7, '#487858');
		}

		//the sun from the left catches the left edge of a wall, the eaves throw a band of shade under them
		rect(context, x, top + 8, 1, 40, fade('#fff0c8', 0.5));
		rect(context, x + wide - 3, top + 8, 3, 40, fade(shadow, 0.25));
		rect(context, x, top + 10, wide, 3, fade(shadow, 0.3));
		polygon(context, [x + 3, top, x + wide - 3, top, x + wide + 2, top + 9, x - 2, top + 9], roof);
		for (let line = x + 4; line < x + wide - 2; line += 4)
			rect(context, line, top + 1, 1, 8, rib);
		polygon(context, [x + 3, top, x + 8, top, x + 3, top + 9, x - 2, top + 9], fade('#ffe8b0', 0.3));
		rect(context, x + 3, top, wide - 6, 1, fade('#ffe8b0', 0.5));
		rect(context, x - 2, top + 9, wide + 4, 1, '#4c3428');
	}

	rect(context, 90, 66, 34, 40, '#f0ece0');
	polygon(context, [88, 67, 107, 55, 126, 67], '#b8603c');
	polygon(context, [92, 67, 107, 58, 122, 67], '#fcf8ec');
	rect(context, 100, 42, 14, 26, '#fcf8ec');
	rect(context, 111, 42, 3, 26, '#d0ccc0');
	polygon(context, [98, 43, 107, 31, 116, 43], '#b8603c');
	polygon(context, [107, 31, 116, 43, 111, 43], '#94482c');
	rect(context, 107, 23, 1, 8, '#4c4840');
	rect(context, 105, 25, 5, 1, '#4c4840');
	rect(context, 104, 47, 6, 8, '#3c4040');
	rect(context, 105, 49, 4, 4, '#c89c3c');
	ellipse(context, 107, 62, 2, 2, '#5c88a8');
}

//trodden earth with straw and peel
function paintPlace(context, width, height) {
	const random = seeded(29);
	paintTrodden(context, width, height, 96, random, [[58, 184, 22, 4], [236, 190, 27, 4], [286, 168, 13, 2]]);
	for (let straw = 0; straw < 90; straw++) {
		const x = random() * width,
			y = 154 + random() * 45;

		track(context, [[x, y], [x + 2 + random() * 3, y + random() * 3 - 1]], straw % 3 ? '#dcc07c' : '#8c6438', 1);
	}

	for (const [x, y, color] of [[44, 168, '#f0d040'], [132, 176, '#f09030'], [212, 178, '#58a040'], [94, 192, '#f0d040'], [266, 180, '#e06838'],
		[176, 192, '#90b848']]) {
		rect(context, x, y, 4, 1, color);
		rect(context, x + 1, y - 1, 1, 1, color);
		rect(context, x + 3, y + 1, 2, 1, color);
	}
}

//the way into the jungle, through a gate that has grown by itself
function paintPath(context) {
	const random = seeded(8);
	polygon(context, [140, 72, 180, 72, 180, 101, 140, 101], '#205030');
	polygon(context, [149, 80, 155, 73, 165, 73, 171, 80, 172, 103, 148, 103], '#0c1c18');
	polygon(context, [154, 84, 158, 79, 162, 79, 166, 84, 166, 98, 154, 98], '#2c5c40');
	rect(context, 157, 84, 6, 12, '#78a868');
	glow(context, 160, 90, 9, 11, '#e0f0a0', 0.5, 10);
	//trodden lighter than the rest, and lost in it before it reaches us
	for (let y = 95; y < 168; y++) {
		const near = (y - 95) / 73,
			x = 160 + Math.sin(near * 5) * (3 + near * 5),
			half = 4 + near * 17;

		if (random() < 1.5 - near * 1.1)
			rect(context, x - half + random() * 4, y, half * 2 - random() * 7, 1, y % 5 ? '#d0a870' : '#c49c64');
		if (y % 7 === 0)
			rect(context, x + (random() - 0.5) * half, y, 3 + near * 4, 1, '#a47c4c');
	}

	for (const [x, y, size, color] of [[142, 101, 9, '#1c4828'], [178, 101, 9, '#1c4828'], [140, 84, 9, '#286034'], [180, 84, 9, '#286034'],
		[146, 73, 9, '#30703c'], [174, 73, 9, '#30703c'], [160, 68, 11, '#3c8044']]) {
		ellipse(context, x, y, size, Math.round(size * 0.75), color);
		for (let leaf = 0; leaf < 16; leaf++)
			rect(context, x + (random() - 0.5) * size * 2.1, y + (random() - 0.7) * size, 3, 1, leaf % 3 ? '#4c9444' : '#74b450');
	}

	for (const [x, long] of [[152, 9], [156, 5], [165, 7], [169, 11]])
		rect(context, x, 75, 1, long, '#74a048');
	for (const [x, y] of [[144, 80], [177, 77], [164, 66], [139, 92]]) {
		rect(context, x - 1, y, 3, 1, '#f04c68');
		rect(context, x, y - 1, 1, 3, '#f04c68');
	}

	paintPalm(context, 186, 104, 64, 6, '#7c6040', '#2c6c34', '#58a048');
}

//the sagging cloth on its crooked poles, lit from above and to the left, and the dark under it
function paintStall(context, x, cloth, stripe, patch) {
	blend(context, x + 2, 96, 46, 54, ['#1c1814', '#2c2219', '#3c2c20', '#4c3828'], 12);
	for (const [top, foot] of [[4, 1], [44, 47]]) {
		track(context, [[x + top, 86], [x + foot, 152]], wood, 2);
		track(context, [[x + top - 1, 86], [x + foot - 1, 152]], '#c09058', 1);
	}

	const sag = part => Math.sin(part * Math.PI) * 3;
	for (let strip = 0; strip < 8; strip++) {
		const from = strip / 8,
			to = (strip + 1) / 8,
			color = strip % 2 ? stripe : cloth,
			light = strip < 4 ? fade('#fff4d0', (3.5 - strip) / 3.5 * 0.15) : fade(shadow, (strip - 3.5) / 3.5 * 0.25),
			slope = [x + 6 + from * 38, 78 + sag(from), x + 6 + to * 38, 78 + sag(to),
				x - 4 + to * 58, 94 + sag(to), x - 4 + from * 58, 94 + sag(from)];

		polygon(context, slope, color);
		polygon(context, slope, light);
		rect(context, x - 4 + from * 58, 94 + sag(from + 0.06), 7, 5, color);
		rect(context, x - 3 + from * 58, 99 + sag(from + 0.06), 5, 1, color);
		rect(context, x - 4 + from * 58, 94 + sag(from + 0.06), 7, 6, fade(shadow, 0.15));
		rect(context, x - 4 + from * 58, 94 + sag(from + 0.06), 7, 1, fade(shadow, 0.35));
	}

	track(context, [[x + 6, 78], [x + 25, 81], [x + 44, 78]], fade('#fff8e0', 0.6), 1);

	polygon(context, [x + 31, 84, x + 39, 85, x + 40, 92, x + 32, 91], patch);
	for (const [dx, y] of [[30, 85], [39, 87], [33, 92], [38, 92]])
		rect(context, x + dx, y, 1, 1, '#f8f4e0');
}

//the boards of a counter, with what lies on top painted later
function paintBoards(context, x, shade) {
	rect(context, x, 129, 50, 22, '#94683c');
	for (let board = 0; board < 50; board += 10) {
		rect(context, x + board, 129, 1, 22, '#64442a');
		rect(context, x + board + 3, 133 + board * 3 % 11, 1, 6, '#b08450');
	}

	for (let part = 1; part < 5; part++)
		rect(context, x + 10 + part * 8, 129, 8, 22, fade(shadow, part * 0.06));
	rect(context, x, 129, 50, 2, fade(shadow, 0.4));
	rect(context, x, 149, 50, 2, '#4c3420');
	rect(context, x - 2, 126, 54, 3, shade);
	rect(context, x - 2, 126, 54, 1, '#ecd8a4');
}

function pyramid(context, x, rows, size, colors) {
	for (let row = 0; row < rows; row++) {
		for (let fruit = 0; fruit < rows - row; fruit++) {
			const left = x + row * size / 2 + fruit * size,
				top = 126 - (row + 1) * (size - 1);

			rect(context, left, top, size - 1, size - 1, colors[(row + fruit) % colors.length]);
			rect(context, left, top + size - 2, size - 1, 1, '#00000030');
			rect(context, left + 1, top, 1, 1, '#fff4c0');
		}
	}
}

function paintFruit(context) {
	paintBoards(context, 20, '#d0b070');
	pyramid(context, 20, 4, 4, ['#f09428', '#f0b030', '#e06c30']);
	pyramid(context, 55, 3, 5, ['#a8b840', '#e0a838']);

	//bananas on the poles
	for (const [x, y] of [[26, 101], [60, 102], [65, 101]]) {
		rect(context, x + 1, y - 2, 1, 3, '#5c4428');
		for (const [dx, long] of [[-2, 7], [0, 9], [2, 8]])
			track(context, [[x + dx / 2, y], [x + dx, y + long / 2], [x + dx + 1, y + long]], dx ? '#e0bc30' : '#f8e058', 2);
	}

	//pineapples in front, and two fruits without a name
	for (const x of [24, 31]) {
		ellipse(context, x, 140, 3, 5, '#c88c2c');
		for (const [dx, y] of [[-1, 137], [1, 139], [-1, 141], [1, 143]])
			rect(context, x + dx, y, 1, 1, '#80541c');
		track(context, [[x - 3, 131], [x, 135], [x + 3, 131]], '#4c9440', 1);
		rect(context, x, 130, 1, 5, '#68ac50');
	}

	rect(context, 20, 143, 18, 8, '#a87c44');
	rect(context, 20, 143, 18, 1, '#d0a464');
	rect(context, 20, 147, 18, 1, '#80582c');
	ellipse(context, 49, 144, 5, 5, '#7c48b0');
	for (const [dx, dy] of [[-7, 0], [6, 0], [-4, -6], [0, -7], [4, -6], [-5, 4]])
		rect(context, 49 + dx, 144 + dy, 2, 2, '#e070c8');
	rect(context, 48, 142, 2, 2, '#fff0f8');
	ellipse(context, 62, 145, 4, 6, '#38a0a0');
	for (const y of [141, 144, 147])
		rect(context, 59, y, 7, 1, '#f0e060');
	track(context, [[62, 139], [64, 135], [61, 134]], '#406830', 1);
}

//nothing but the scales, one onion, and the sign that says what there is not
function paintVegetables(context) {
	paintBoards(context, 80, '#c8ac74');
	for (const [x, y] of [[81, 116], [83, 107]]) {
		rect(context, x, y, 15, 10, '#3c2c1c');
		for (const row of [0, 4, 8])
			rect(context, x, y + row, 15, 2, '#b88c50');
		rect(context, x, y, 1, 10, '#80582c');
		rect(context, x + 14, y, 1, 10, '#80582c');
	}

	rect(context, 120, 110, 1, 15, '#b89840');
	rect(context, 117, 124, 7, 2, '#8c7030');
	rect(context, 114, 111, 13, 1, '#d8bc5c');
	for (const x of [114, 126]) {
		rect(context, x, 112, 1, 5, '#8c7030');
		rect(context, x - 2, 117, 5, 1, '#d8bc5c');
	}

	ellipse(context, 111, 123, 2, 2, '#c87c4c');
	rect(context, 111, 119, 1, 2, '#88a050');
	rect(context, 110, 122, 1, 1, '#f0c090');

	track(context, [[97, 134], [105, 128], [113, 134]], '#5c4428', 1);
	rect(context, 95, 133, 20, 14, '#f0e4c0');
	rect(context, 95, 146, 20, 1, '#b0a070');
	ellipse(context, 105, 140, 8, 5, '#805c2c');
	ellipse(context, 105, 140, 7, 4, '#c89c54');
	for (const [x, y] of [[101, 139], [103, 142], [108, 138], [109, 141]])
		rect(context, x, y, 1, 1, '#6c4820');
	track(context, [[96, 145], [113, 134]], '#d03028', 1);
}

function paintOneFish(context, x, y, color) {
	ellipse(context, x + 5, y, 5, 2, color);
	polygon(context, [x + 9, y, x + 13, y - 2, x + 13, y + 3], color);
	rect(context, x + 2, y - 1, 5, 1, '#e8f4f4');
	rect(context, x + 1, y, 1, 1, '#182028');
}

function paintFish(context) {
	paintBoards(context, 196, '#b8b8a8');
	polygon(context, [196, 126, 199, 119, 243, 119, 246, 126], '#d8f0f4');
	for (let x = 199; x < 244; x += 4)
		rect(context, x, 120 + x % 3 * 2, 2, 1, '#ffffff');
	polygon(context, [194, 126, 204, 123, 246, 124, 250, 129, 242, 127, 230, 130, 214, 127, 202, 130], '#3c8440');
	track(context, [[196, 127], [246, 126]], '#68b050', 1);
	for (const [x, y, color] of [[198, 121, '#6c94a8'], [212, 123, '#c87868'], [227, 121, '#6c94a8'], [205, 118, '#88a08c'], [233, 117, '#88a08c']])
		paintOneFish(context, x, y, color);

	//the big one on the hook
	track(context, [[203, 98], [203, 102], [205, 103]], '#b0b4b8', 1);
	polygon(context, [201, 103, 206, 103, 209, 110, 206, 119, 208, 124, 199, 124, 202, 119, 199, 110], '#5c88a0');
	polygon(context, [203, 104, 206, 103, 209, 110, 206, 119, 204, 119], '#b8d0d4');
	rect(context, 202, 105, 1, 1, '#182028');
}

function paintMeat(context) {
	paintBoards(context, 250, '#c09468');
	rect(context, 253, 102, 45, 1, '#909498');
	for (const [x, long, color] of [[255, 15, '#b84440'], [262, 11, '#a83838']]) {
		rect(context, x + 2, 102, 1, 3, '#b0b4b8');
		polygon(context, [x + 1, 105, x + 4, 105, x + 6, 105 + long * 0.6, x + 4, 105 + long, x, 105 + long, x - 1, 105 + long * 0.6], color);
		rect(context, x + 1, 107, 1, long - 4, '#f0c8b0');
		rect(context, x + 2, 103 + long, 2, 3, '#f0ece0');
	}

	for (const x of [285, 291]) {
		for (let link = 0; link < 3; link++)
			ellipse(context, x + link % 2, 106 + link * 5, 1, 2, link % 2 ? '#a84c38' : '#c46048');
	}

	rect(context, 251, 121, 14, 5, '#b08c5c');
	rect(context, 251, 121, 14, 1, '#dcc08c');
	rect(context, 254, 120, 5, 1, '#b84440');
	polygon(context, [258, 113, 265, 113, 265, 118, 258, 118], '#c8ccd0');
	rect(context, 265, 113, 5, 2, '#5c3c20');

	rect(context, 279, 121, 20, 5, '#34383c');
	for (let x = 281; x < 298; x += 4)
		rect(context, x, 123, 2, 1, '#f07828');
	for (const x of [280, 286, 292]) {
		rect(context, x, 119, 6, 1, '#d8bc80');
		rect(context, x + 1, 118, 2, 3, '#a04c2c');
		rect(context, x + 3, 118, 1, 3, '#d8b038');
	}
}

//a seller from the waist up, in front of the dark of the stall
function paintSeller(context, x, skin, hair, shirt, shade) {
	rect(context, x - 7, 110, 14, 18, shirt);
	rect(context, x + 4, 110, 3, 18, shade);
	rect(context, x - 9, 111, 3, 11, shirt);
	rect(context, x - 9, 122, 3, 4, skin);
	rect(context, x - 2, 108, 4, 3, skin);
	rect(context, x - 4, 100, 8, 9, skin);
	rect(context, x - 5, 99, 10, 3, hair);
	for (const eye of [-2, 1])
		rect(context, x + eye, 104, 1, 1, '#202020');
	rect(context, x - 1, 107, 3, 1, '#00000050');
}

function paintSellers(context, time) {
	//her hair is long, and the basket has never fallen yet
	const sway = Math.round(Math.sin(time / 1300));
	context.save();
	context.translate(0, 9);
	rect(context, 40, 101, 2, 9, '#2c1c18');
	rect(context, 48, 101, 2, 9, '#2c1c18');
	paintSeller(context, 45, '#a06c40', '#2c1c18', '#e85c68', '#c04050');
	rect(context, 42, 110, 6, 2, '#f8e8c8');
	for (const [dx, color] of [[-5, '#f09428'], [-1, '#c83c38'], [3, '#98b838']])
		rect(context, 45 + dx + sway, 93, 4, 3, color);
	polygon(context, [38 + sway, 95, 52 + sway, 95, 50, 99, 40, 99], '#c0904c');
	rect(context, 38 + sway, 95, 14, 1, '#e0b874');
	context.restore();

	paintSeller(context, 223, '#b07848', '#3c3028', '#e8ecec', '#c0c8cc');
	rect(context, 217, 98, 12, 3, '#3868a0');
	rect(context, 216, 100, 14, 1, '#284c78');
	rect(context, 219, 113, 8, 13, '#487c98');

	paintSeller(context, 275, '#b8805c', '#1c1c1c', '#f0e8e0', '#ccc0b8');
	rect(context, 272, 106, 7, 1, '#1c1c1c');
	rect(context, 271, 113, 8, 13, '#d8b0a0');
	rect(context, 273, 118, 3, 3, '#b84440');
	const swing = Math.round(Math.sin(time / 170) * 4);
	track(context, [[281, 113], [284, 116], [284 + swing / 2, 110]], '#b8805c', 2);
	polygon(context, [283 + swing / 2, 110, 286 + swing / 2, 110, 290 + swing, 102, 280 + swing, 102], '#d8c070');
}

function paintLife(context, time) {
	for (const [index, rope] of ropes.entries()) {
		for (let flag = 0; flag < 9; flag++) {
			const [x, y] = pointAt(rope, (flag + 0.5) / 9),
				wind = Math.round(Math.sin(time / 260 + flag * 1.3 + index));

			polygon(context, [x - 2, y, x + 2, y, x + 1 + wind, y + 5], ['#e84838', '#f0c030', '#3c9cd0', '#58b04c', '#f080b0'][(flag + index) % 5]);
		}
	}

	//the smoke of the grill
	for (let puff = 0; puff < 5; puff++) {
		const rise = (time / 3200 + puff / 5) % 1;
		ellipse(context, Math.round(296 + Math.sin(rise * 6 + puff) * 3 + rise * 8), Math.round(116 - rise * 42),
			Math.round(1 + rise * 4), Math.round(1 + rise * 3),
			rise < 0.5 ? '#d8d8d858' : '#d8d8d830');
	}

	//a great many flies
	for (let fly = 0; fly < 11; fly++) {
		const x = 262 + Math.sin(time / (190 + fly * 23) + fly * 2) * (6 + fly),
			y = 113 + Math.cos(time / (150 + fly * 17) + fly) * 9;

		rect(context, Math.round(x), Math.round(y), 1, 1, fly % 4 ? '#181818' : '#e8e8e8');
	}

	paintCat(context, time);
	paintMonkey(context, time);
}

//the cat, under the big fish and patient
function paintCat(context, time) {
	const wag = Math.sin(time / 600);
	track(context, [[193, 153], [189, 152], [187 + wag, 147 - wag]], '#d88c3c', 2);
	ellipse(context, 196, 150, 4, 5, '#d88c3c');
	rect(context, 194, 147, 4, 1, '#a8602c');
	rect(context, 193, 150, 4, 1, '#a8602c');
	rect(context, 198, 148, 2, 7, '#f0dcb8');
	rect(context, 196, 140, 6, 6, '#d88c3c');
	rect(context, 196, 138, 2, 2, '#d88c3c');
	rect(context, 200, 138, 2, 2, '#d88c3c');
	rect(context, 200, 142, 1, 1, time % 4200 < 180 ? '#a8602c' : '#305020');
	rect(context, 201, 144, 2, 1, '#f0dcb8');
}

//down the rope, along the cloth, one banana, and back the same way
function paintMonkey(context, time) {
	const round = time % 26000,
		way = [...ropes[0], [58, 80]],
		back = round > 3800;

	if (round > 6200)
		return;

	const [x, y] = pointAt(way, back ? 1 - (round - 3800) / 2400 : Math.min(1, round / 2600)).map(Math.round),
		reaching = round > 2600 && !back,
		step = reaching ? 0 : Math.floor(time / 90) % 2,
		dir = back ? -1 : 1,
		part = partPainter(context, x, y, dir);

	track(context, [[x - dir * 4, y - 4], [x - dir * 9, y - 7], [x - dir * 8, y - 12], [x - dir * 5, y - 11]], '#5c3c24', 1);
	part(-4, 6, 8, 4, '#6c4628');
	part(-4 + step, 2, 2, 3, '#5c3c24');
	part(2 - step, 2, 2, 3, '#5c3c24');
	part(2, 11, 6, 6, '#6c4628');
	part(5, 9, 3, 4, '#d8a880');
	part(6, 8, 1, 1, '#181818');
	part(2, 9, 1, 2, '#d8a880');
	if (reaching)
		track(context, [[x + 4, y - 3], [x + 6, y + 8], [x + 5, y + 19]], '#5c3c24', 2);
	if (back)
		track(context, [[x - 8, y - 5], [x - 10, y - 2], [x - 13, y - 1]], '#f8e058', 2);
}
