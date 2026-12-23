import { ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { castShadow, groundRoom, jungleExit, paintForest, paintHaze, paintHazySky, paintPalm, paintTrodden } from '../brazil.js';
import { pointAt } from '../maps.js';
import { paintPerson } from '../people.js';
import { boxFaces, camera, oval, paintBox, paintInFront, paintShaded, paintShadows, partPainter, passers } from '../view.js';

const far = 80, //the foot of the forest behind the town
	wood = '#8c6438',
	shadow = '#1c3040', //the cool blue-green of the shade under the low sun
	//the ropes with the paper flags; the monkey comes and goes on the first one
	ropes = [[[-4, 56], [16, 70], [37, 77]], [[135, 77], [162, 90], [190, 77]], [[283, 77], [304, 69], [324, 56]]],
	//we look across the market place from under a stall on its near side, from a little above the heads
	view = camera([160, 88], 72, 200),
	front = 228, //how far away the counters of the stalls begin, where they end, and where the back of a stall is
	counter = 250,
	back = 262,
	across = x => (x - 160) / view.scale(front); //how far to the right of the camera a place of the screen is at the front of the stalls

//what stands on our side of the market place, in front of everybody: crates of fruit, a basket, the trunk of a palm, and the cloth of
//our stall with a bunch of bananas on its pole
const crates = [
		{ left: -52, right: -26, high: 14, far: 142, near: 124, fruit: ['#a8c040', '#c8d048', '#88a838'] },
		{ left: -92, right: -64, high: 14, far: 136, near: 118, fruit: ['#f09428', '#f8b038', '#e07c28'] }
	],
	basket = { right: 76, away: 134, wide: 13, high: 12 },
	trunk = [300, 200, 310, 0, 320, 0, 320, 200],
	post = [0, 0, 6, 0, 5, 200, 0, 200],
	cloth = { right: 150, pole: 4, low: 16 },
	bananas = [36, 8],
	nearShapes = [trunk, post, [0, 0, cloth.right + 6, 0, cloth.right + 6, cloth.low + 7, 0, cloth.low + 7], oval(bananas[0], bananas[1] + 22, 17, 26),
		...crates.map(crateShape), ...basketShapes()];

//the people of the market, who pass in front of the stalls
const shoppers = [
	{ speed: 0.02, period: 19000, offset: 2000, dir: 1, coat: '#c87040', rolled: true, hat: '#d8c070', skin: '#b07848', basket: '#e8a030' },
	{ speed: 0.028, period: 27000, offset: 12000, dir: -1, coat: '#4a6ac8', build: 'woman', skirt: true, cut: 'bun', skin: '#b07848', basket: '#58a040' },
	{ speed: 0.017, period: 37000, offset: 20000, dir: -1, coat: '#e0e0d0', hat: '#d8c070', skin: '#b07848', basket: '#c84838' }
];

//the tropical market: the vegetable seller gives directions for five potatoes; the loose change the gang missed buys the rest, eaten on the spot
export default {
	name: 'rooms.market',
	music: 'jungle',
	...groundRoom,
	//the crates and the basket near the camera take the corners of the place
	walkArea: [0, 156, 320, 156, 320, 190, 262, 190, 252, 199, 150, 199, 140, 190, 0, 190],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.3 },
	background: paintBackground,
	entries: {
		airfield: { x: 30, y: 168, dir: 'E' },
		huts: { x: 290, y: 168, dir: 'W' },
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
		{ ...jungleExit('airfield', 'market.airfield', 'left', 'brazilAirfield', 'market'), walkTo: { x: 10, y: 168, dir: 'W' } },
		{
			id: 'shoppers',
			name: 'market.shoppers',
			...passers(shoppers, 155),
			look: g => g.say('market.peopleWithBasketsEverybodyHere') //People with baskets. Everybody here buys something, sooner or later.
		},
		{ ...jungleExit('huts', 'market.streetOfHuts', 'right', 'huts', 'market'), walkTo: { x: 310, y: 168, dir: 'E' } },
		{
			id: 'path',
			name: 'market.path',
			polygon: [148, 84, 172, 84, 186, 158, 134, 158],
			walkTo: { x: 160, y: 160, dir: 'N' },
			look: g => g.say('market.pathIntoJungle'), //A path into the jungle.
			exit: { room: 'jungleMap' }
		},
		stall('fruit', 'market.fruitStall', 20, 'market.mangoesPapayasAndFruit', //Mangoes, papayas and fruit I have no name for.
			'market.withLooseChangeGangMissed', paintFruit), //With the loose change the gang missed, I buy a mango and eat it on the spot. Worth the trip.
		stall('fish', 'market.fishStall', 196, 'market.fishFromMarketNot', //Fish from the market. Not from the river, the villagers would say.
			'market.iBuyFish', paintFish), //I buy a fish with my loose change. The villagers would smell the market on it, so I give it to a cat.
		stall('meat', 'market.meatStall', 250, 'market.meatAndGreatManyFlies', 'market.iBuySkewerAndEat', paintMeat), //Meat, and a great many flies. | I buy a skewer and eat it before the flies do.
		{
			//what is on our side of the market place stands in front of everybody
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes, paintBackground)
		}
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
		baseline: 152,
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
	paintShadows(context, width, height, [castShadow(186, 190, 104, 2, 60), ...stalls.map(([x]) => castShadow(x + 2, x + 48, 152, 9, 60)),
		[124, 189, 150, 192, 156, 200, 119, 200]], shadow, 0.4);

	for (const [x, cloth, stripe, patch] of stalls)
		paintStall(context, x, cloth, stripe, patch);

	for (const [from, middle, to] of ropes)
		track(context, [from, middle, to], '#6c5840', 1);

	glow(context, 0, 110, 150, 110, '#ffd890', 0.3, 14);
	paintNear(context);
	finish(context, width, height, { light: '#f8d8a0', shade: shadow, tone: 0.2, vignette: 0.3, colors: 192 });
}

//the houses under rusty tin, with the little white church among them
function paintTown(context) {
	//the far ones first, so that a house hides the side of the one behind it; a side runs away towards the middle of the picture
	const deep = (x, y) => [160 + (x - 160) * 0.87, 88 + (y - 88) * 0.87];
	for (const [x, wide, top, wall, roof, rib] of [[-6, 34, 72, '#d8a878', '#a45c3c', '#84452c'], [30, 30, 66, '#88b0a8', '#989c98', '#787c78'],
		[62, 26, 73, '#e0c88c', '#9c5438', '#7c4028'], [286, 42, 67, '#d8b880', '#ac7450', '#8c5838'], [256, 28, 72, '#90a8c0', '#a45c3c', '#84452c'],
		[216, 38, 64, '#e4d4a0', '#94989c', '#74787c'], [184, 30, 70, '#d89888', '#a8684c', '#8c5038']]) {
		const left = x > 160,
			edge = left ? x : x + wide,
			ridge = left ? x + 3 : x + wide - 3,
			eave = left ? x - 2 : x + wide + 2,
			side = [edge, top + 8, ...deep(edge, top + 8), ...deep(edge, 100), edge, 100],
			slope = [ridge, top, ...deep(ridge, top), ...deep(eave, top + 9), eave, top + 9];

		//the sun from the left lights the sides that look at it and leaves the others in the shade
		polygon(context, side, wall);
		polygon(context, side, left ? fade('#fff0c8', 0.3) : fade(shadow, 0.4));
		polygon(context, slope, roof);
		polygon(context, slope, left ? fade('#ffe8b0', 0.25) : fade(shadow, 0.35));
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

	polygon(context, [124, 67, ...deep(124, 67), ...deep(124, 100), 124, 100], '#b4b4c0');
	polygon(context, [126, 67, 107, 55, ...deep(107, 55), ...deep(126, 67)], '#8c4830');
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
	paintTrodden(context, width, height, 96, random, [[186, 177, 14, 2], [222, 190, 24, 4], [258, 170, 13, 2]]);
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

//a stall as deep as it is wide: the dark under the sagging cloth, which is lit from above and to the left, cloth at its back and at
//the side away from the middle, and four poles
function paintStall(context, x, cloth, stripe, patch) {
	const left = across(x),
		right = across(x + 50),
		outer = x < 160 ? left : right,
		//a place on the cloth, from its ridge over the back poles (down 0) to its edge over the counter (down 1); it sags between the poles
		at = (part, down) => {
			const [x0, y0] = view.spot(left - 2 + part * (right - left + 4), 88, back),
				[x1, y1] = view.spot(left - 5 + part * (right - left + 10), 66, front - 5);

			return [x0 + (x1 - x0) * down, y0 + (y1 - y0) * down + Math.sin(part * Math.PI) * (2 + down)];
		};

	polygon(context, view.flat(left, right, 0, back, front), '#5c4028');
	polygon(context, [...view.spot(outer, 88, back), ...view.spot(outer, 66, front), ...view.spot(outer, 0, front), ...view.spot(outer, 0, back)],
		'#30241a');

	paintShaded(context, view.facing(left, right, 0, 88, back), ['#1c1814', '#2c2219', '#3c2c20', '#4c3828'], 12);
	for (const [side, away, high] of [[left, back, 88], [right, back, 88], [left, front, 68], [right, front, 68]]) {
		const foot = view.spot(side, 0, away),
			top = view.spot(side, high, away);

		track(context, [foot, top], wood, 2);
		track(context, [[foot[0] - 1, foot[1]], [top[0] - 1, top[1]]], '#c09058', 1);
	}

	for (let strip = 0; strip < 8; strip++) {
		const from = strip / 8,
			to = (strip + 1) / 8,
			color = strip % 2 ? stripe : cloth,
			light = strip < 4 ? fade('#fff4d0', (3.5 - strip) / 3.5 * 0.15) : fade(shadow, (strip - 3.5) / 3.5 * 0.25),
			slope = [...at(from, 0), ...at(to, 0), ...at(to, 1), ...at(from, 1)],
			[fromX, fromY] = at(from, 1),
			[toX, toY] = at(to, 1),
			flap = [fromX, fromY, toX, toY, toX, toY + 4, (fromX + toX) / 2, (fromY + toY) / 2 + 7, fromX, fromY + 4];

		polygon(context, slope, color);
		polygon(context, slope, light);
		polygon(context, flap, color);
		polygon(context, flap, fade(shadow, 0.2));
		track(context, [[fromX, fromY], [toX, toY]], fade(shadow, 0.35), 1);
	}

	track(context, [at(0, 0), at(0.5, 0), at(1, 0)], fade('#fff8e0', 0.6), 1);
	polygon(context, [...at(0.62, 0.3), ...at(0.8, 0.35), ...at(0.8, 0.78), ...at(0.64, 0.72)], patch);
	for (const [part, down] of [[0.6, 0.34], [0.82, 0.45], [0.66, 0.8], [0.78, 0.84]])
		rect(context, ...at(part, down).map(Math.round), 1, 1, '#f8f4e0');
}

//the counter of a stall, a box of boards whose side towards the middle of the place shows; what lies on top is painted later
function paintBoards(context, x, shade) {
	const { top, side } = boxFaces(view, { left: across(x), right: across(x + 50), high: 24, far: counter, near: front }),
		lit = x > 160; //the sides that look to the left catch the sun

	polygon(context, side, lit ? '#c89860' : '#64442a');
	for (const part of [0.3, 0.6]) {
		track(context, [[side[0], side[1] + (side[7] - side[1]) * part], [side[2], side[3] + (side[5] - side[3]) * part]],
			lit ? '#94683c' : '#4c3420', 1);
	}

	rect(context, x, 130, 50, 21, '#94683c');
	for (let board = 0; board < 50; board += 10) {
		rect(context, x + board, 130, 1, 21, '#64442a');
		rect(context, x + board + 3, 134 + board * 3 % 11, 1, 6, '#b08450');
	}

	for (let part = 1; part < 5; part++)
		rect(context, x + 10 + part * 8, 130, 8, 21, fade(shadow, part * 0.06));
	rect(context, x, 130, 50, 2, fade(shadow, 0.4));
	rect(context, x, 149, 50, 2, '#4c3420');
	polygon(context, top, shade);
	track(context, [[top[0], top[1]], [top[2], top[3]]], '#ecd8a4', 1);
	rect(context, x - 1, 130, 52, 1, '#ecd8a4');
}

function pyramid(context, x, rows, size, colors) {
	for (let row = 0; row < rows; row++) {
		for (let fruit = 0; fruit < rows - row; fruit++) {
			const left = x + row * size / 2 + fruit * size,
				top = 128 - (row + 1) * (size - 1);

			rect(context, left, top, size - 1, size - 1, colors[(row + fruit) % colors.length]);
			rect(context, left, top + size - 2, size - 1, 1, '#00000030');
			rect(context, left + 1, top, 1, 1, '#fff4c0');
		}
	}
}

function paintFruit(context) {
	paintBoards(context, 20, '#d0b070');
	pyramid(context, 28, 4, 4, ['#f09428', '#f0b030', '#e06c30']);
	pyramid(context, 57, 3, 5, ['#a8b840', '#e0a838']);

	//bananas on the poles
	for (const [x, y] of [[28, 102], [60, 103], [66, 102]]) {
		rect(context, x + 1, y - 2, 1, 3, '#5c4428');
		for (const [dx, long] of [[-2, 7], [0, 9], [2, 8]])
			track(context, [[x + dx / 2, y], [x + dx, y + long / 2], [x + dx + 1, y + long]], dx ? '#e0bc30' : '#f8e058', 2);
	}

	//pineapples on a crate in front, and two fruits without a name
	paintBox(context, view, { left: -154, right: -132, high: 9, far: front, near: front - 8 },
		{ top: '#d0a464', side: '#6c4828', front: '#a87c44' });

	rect(context, 20, 149, 20, 1, '#80582c');
	for (const x of [26, 33]) {
		ellipse(context, x, 140, 3, 5, '#c88c2c');
		for (const [dx, y] of [[-1, 137], [1, 139], [-1, 141], [1, 143]])
			rect(context, x + dx, y, 1, 1, '#80541c');
		track(context, [[x - 3, 131], [x, 135], [x + 3, 131]], '#4c9440', 1);
		rect(context, x, 130, 1, 5, '#68ac50');
	}

	ellipse(context, 51, 147, 5, 5, '#7c48b0');
	for (const [dx, dy] of [[-7, 0], [6, 0], [-4, -6], [0, -7], [4, -6], [-5, 4]])
		rect(context, 51 + dx, 147 + dy, 2, 2, '#e070c8');
	rect(context, 50, 145, 2, 2, '#fff0f8');
	ellipse(context, 63, 147, 4, 6, '#38a0a0');
	for (const y of [143, 146, 149])
		rect(context, 60, y, 7, 1, '#f0e060');
	track(context, [[63, 141], [65, 137], [62, 136]], '#406830', 1);
}

//nothing but the scales, one onion, and the sign that says what there is not
function paintVegetables(context) {
	paintBoards(context, 80, '#c8ac74');
	for (const [x, y] of [[84, 118], [86, 109]]) {
		rect(context, x + 15, y - 1, 2, 10, '#5c3e24');
		rect(context, x + 1, y - 1, 15, 1, '#d0a464');
		rect(context, x, y, 15, 10, '#3c2c1c');
		for (const row of [0, 4, 8])
			rect(context, x, y + row, 15, 2, '#b88c50');
		rect(context, x, y, 1, 10, '#80582c');
		rect(context, x + 14, y, 1, 10, '#80582c');
	}

	rect(context, 122, 112, 1, 15, '#b89840');
	rect(context, 119, 126, 7, 2, '#8c7030');
	rect(context, 116, 113, 13, 1, '#d8bc5c');
	for (const x of [116, 128]) {
		rect(context, x, 114, 1, 5, '#8c7030');
		rect(context, x - 2, 119, 5, 1, '#d8bc5c');
	}

	ellipse(context, 112, 126, 2, 2, '#c87c4c');
	rect(context, 112, 122, 1, 2, '#88a050');
	rect(context, 111, 125, 1, 1, '#f0c090');

	track(context, [[97, 134], [105, 130], [113, 134]], '#5c4428', 1);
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
	//the ice lies on a tray tilted towards the buyers
	polygon(context, [195, 129, 196, 121, 193, 122, 193, 127], '#f4f8f0');
	polygon(context, [195, 129, 196, 121, 238, 121, 244, 129], '#d8f0f4');
	for (let x = 198; x < 240; x += 4)
		rect(context, x, 122 + x % 3 * 2, 2, 1, '#ffffff');
	polygon(context, [193, 129, 203, 126, 244, 127, 249, 132, 241, 130, 229, 133, 213, 130, 201, 133], '#3c8440');
	track(context, [[195, 130], [245, 129]], '#68b050', 1);
	for (const [x, y, color] of [[197, 123, '#6c94a8'], [211, 125, '#c87868'], [225, 123, '#6c94a8'], [204, 120, '#88a08c'], [229, 119, '#88a08c']])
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

	//the chopping block and the grill, with the sun on their left sides
	polygon(context, [251, 124, 249, 122, 249, 126, 251, 129], '#e4cc98');
	polygon(context, [251, 124, 265, 124, 263, 122, 249, 122], '#dcc08c');
	rect(context, 251, 124, 14, 5, '#b08c5c');
	rect(context, 253, 122, 5, 1, '#b84440');
	polygon(context, [258, 115, 265, 115, 265, 120, 258, 120], '#c8ccd0');
	rect(context, 265, 115, 5, 2, '#5c3c20');

	polygon(context, [279, 124, 277, 122, 277, 126, 279, 129], '#787c80');
	polygon(context, [279, 124, 299, 124, 296, 122, 277, 122], '#505458');
	rect(context, 279, 124, 20, 5, '#34383c');
	for (let x = 280; x < 296; x += 4)
		rect(context, x, 123, 2, 1, '#f07828');
	for (const x of [279, 285, 291]) {
		rect(context, x, 121, 6, 1, '#d8bc80');
		rect(context, x + 1, 120, 2, 3, '#a04c2c');
		rect(context, x + 3, 120, 1, 3, '#d8b038');
	}
}

//the things on our side of the market place
function paintNear(context) {
	for (const frond of [[[324, -6], [290, -4], [248, 24]], [[324, -2], [298, 8], [272, 44]], [[326, 4], [314, 22], [300, 54]]])
		paintFrond(context, ...frond);

	paintTrunk(context);
	paintCloth(context);
	paintBananas(context, ...bananas);
	for (const crate of crates)
		paintCrate(context, crate);

	paintBasket(context);
}

//a leaf of the palm over us: its rib droops from the crown, past the top right corner, to the tip, and the leaflets hang from it
function paintFrond(context, [x0, y0], [x1, y1], [x2, y2]) {
	const rib = [];
	for (let leaf = 0; leaf <= 26; leaf++) {
		const part = leaf / 26,
			rest = 1 - part,
			x = rest * rest * x0 + 2 * rest * part * x1 + part * part * x2,
			y = rest * rest * y0 + 2 * rest * part * y1 + part * part * y2,
			long = 6 + 9 * Math.sin(part * 2.6 + 0.4);

		rib.push([x, y]);
		track(context, [[x, y], [x - 2, y + long * 0.6], [x - 5, y + long]], leaf % 2 ? '#1c4c2c' : '#2c6c34', 2);
		track(context, [[x, y], [x - 5, y - long * 0.3]], '#58a048', 1);
	}

	track(context, rib, '#a4c460', 1);
}

//the trunk of the palm at the right edge, ringed, with the sun on its left
function paintTrunk(context) {
	const edge = y => trunk[0] + (trunk[2] - trunk[0]) * (200 - y) / 200;
	paintShaded(context, trunk, ['#d8ac70', '#a07c50', '#74583c', '#54402c'], 10, true);
	for (let y = 3; y < 200; y += 8) {
		track(context, [[edge(y), y + 3], [edge(y) + 8, y], [320, y]], fade('#2c1c10', 0.5), 1);
		track(context, [[edge(y), y + 4], [edge(y) + 8, y + 1], [320, y + 1]], fade('#f8dca8', 0.25), 1);
	}

	track(context, [[trunk[0], 200], [trunk[2], 0]], '#f8dca0', 1);
}

//the cloth of the stall we stand under: its striped edge hangs from a bamboo pole on the post at the left
function paintCloth(context) {
	const { right, pole, low } = cloth;
	for (let x = -6, stripe = 0; x < right; x += 16, stripe++) {
		const wide = Math.min(16, right - x),
			color = stripe % 2 ? '#f0dcb8' : '#b43c74';

		rect(context, x, 0, wide, low, color);
		polygon(context, [x, low, x + wide, low, x + wide, low + 3, x + wide / 2, low + 7, x, low + 3], color);
		//dark where it goes back over our heads and under the pole, a fold at each stripe, and the sun in its hem
		rect(context, x, 0, wide, pole, fade('#1c1020', 0.5));
		rect(context, x, pole, wide, 4, fade('#1c1020', 0.25));
		rect(context, x + wide - 1, pole, 1, low - pole + 3, fade('#1c1020', 0.25));
		track(context, [[x, low + 3], [x + wide / 2, low + 7]], fade('#fff4d0', 0.5), 1);
	}

	paintShaded(context, post, ['#e0b070', '#8c6438', '#5c4028'], 6, true);
	for (const y of [38, 96, 141])
		rect(context, 1, y, 3, 2, '#4c3420');

	track(context, [[right + 4, pole], [right + 18, -2]], '#6c5840', 1);
	rect(context, 0, pole - 1, right + 6, 3, '#d8b070');
	rect(context, 0, pole + 1, right + 6, 1, '#8c6438');
	for (let x = 22; x < right; x += 38)
		rect(context, x, pole - 1, 1, 3, '#8c6438');
}

//a whole bunch of bananas on a cord from the pole: four hands one under another, the fingers turned out and up
function paintBananas(context, x, y) {
	rect(context, x, cloth.pole, 1, y - cloth.pole + 2, '#e0d0a8');
	track(context, [[x, y], [x + 1, y + 44]], '#5c6c2c', 3);
	for (let hand = 3; hand >= 0; hand--) {
		const top = y + 3 + hand * 9,
			reach = 14 - hand;

		for (const out of [-1, 1, -0.55, 0.55, 0]) {
			const finger = out ?
				[[x + out * 4, top + 12], [x + out * (reach - 2), top + 10], [x + out * reach, top + 5], [x + out * (reach - 1), top]] :
				[[x, top + 12], [x, top + 5]];

			track(context, finger, '#6c4c10', 5);
			track(context, finger, out < 0 ? '#f8dc50' : out ? '#c89c20' : '#e8c030', 3);
			rect(context, Math.round(finger.at(-1)[0]) - 1, top - 3, 2, 2, '#4c3c18');
		}
	}
}

//the outline of a crate with its heap of fruit, for what is kept in front of the figures
function crateShape({ left, right, high, far, near }) {
	const heap = 4 / view.scale(far),
		inner = left > 0 ? left : right,
		other = left > 0 ? right : left;

	return [...view.spot(other, high + heap, far), ...view.spot(inner, high + heap, far), ...view.spot(inner, 0, far), ...view.spot(inner, 0, near),
		...view.spot(other, 0, near), ...view.spot(other, high, near)];
}

//a crate of slats, a box in the view of the camera, heaped with fruit; its front is turned away from the sun
function paintCrate(context, { fruit, ...box }) {
	const { top, side, front } = boxFaces(view, box),
		[x, y, right] = front.map(Math.round),
		wide = right - x,
		tall = Math.round(front[5]) - y;

	polygon(context, top, '#2c1c10');
	for (let row = 0; row < 3; row++) {
		const away = box.far + (row + 0.5) / 3 * (box.near - box.far),
			size = Math.round((box.right - box.left) / 10 * view.scale(away)) + 1;

		for (let column = 0; column < 5; column++) {
			const [fruitX, fruitY] = view.spot(box.left + (column + 0.35 + row % 2 * 0.3) / 5 * (box.right - box.left), box.high + 2, away)
				.map(Math.round);

			ellipse(context, fruitX, fruitY, size, size, fruit[(row * 2 + column) % fruit.length]);
			ellipse(context, fruitX, fruitY, size, size, fade(shadow, 0.35));
			ellipse(context, fruitX - 1, fruitY - 1, size - 1, size - 1, fruit[(row * 2 + column) % fruit.length]);
			rect(context, fruitX - 2, fruitY - 3, 2, 1, '#fff4c0');
		}
	}

	polygon(context, side, '#5c3e24');
	for (const part of [0.34, 0.67]) {
		track(context, [[side[0], side[1] + (side[7] - side[1]) * part], [side[2], side[3] + (side[5] - side[3]) * part]], '#2c1c10', 1);
		rect(context, x, y + Math.round(tall * part), wide, 2, '#2c1c10');
	}

	rect(context, x, y, wide, tall, '#9c7040');
	for (const part of [0.34, 0.67]) {
		rect(context, x, y + Math.round(tall * part), wide, 2, '#3c2814');
		rect(context, x, y + Math.round(tall * part) + 2, wide, 1, '#b88c54');
	}

	rect(context, x, y, 3, tall, '#b48850');
	rect(context, right - 3, y, 3, tall, '#7c5830');
	for (let part = 1; part < 5; part++)
		rect(context, x + Math.round(wide * part / 5), y, Math.ceil(wide / 5), tall, fade(shadow, part * 0.05));

	rect(context, x, y, wide, 1, '#ecc888');
	track(context, [[side[2], side[3]], [side[0], side[1]]], '#c89c60', 1);
}

//the rim of the basket on the screen: its middle and its two radii
function basketRim() {
	const { right, away, wide, high } = basket,
		[x, y] = view.spot(right, high, away);

	return [x, y, wide * view.scale(away), (view.spot(right, high, away - wide)[1] - view.spot(right, high, away + wide)[1]) / 2].map(Math.round);
}

function basketShapes() {
	const [x, y, wide, tall] = basketRim();
	return [oval(x, y - 2, wide + 1, tall + 4), oval(x + 4, y - 12, 7, 9), [x - 3, y - 31, x + 11, y - 31, x + 7, y - 19, x + 1, y - 19],
		[x - wide, y, x + wide, y, x + wide - 3, 200, x - wide + 3, 200]];
}

//a wicker basket of mangoes with one pineapple, woven in bands
function paintBasket(context) {
	const [x, y, wide, tall] = basketRim();
	for (let row = y; row < 200; row++) {
		const half = wide - Math.round((row - y) * 0.15),
			band = Math.floor((row - y) / 3);

		rect(context, x - half, row, half * 2, 1, band % 2 ? '#a87838' : '#c09450');
		for (let rib = -half + (band % 2 ? 2 : 5); rib < half; rib += 6)
			rect(context, x + rib, row, 2, 1, band % 2 ? '#7c5428' : '#8c6430');

		rect(context, x, row, half, 1, fade(shadow, 0.3));
		rect(context, x - half, row, 1, 1, '#f0d090');
	}

	ellipse(context, x, y, wide, tall, '#c89c54');
	ellipse(context, x, y, wide - 2, tall - 2, '#3c2814');

	//the pineapple stands at the back of the heap
	ellipse(context, x + 4, y - 12, 6, 8, '#c88c2c');
	ellipse(context, x + 3, y - 13, 5, 7, '#dca43c');
	for (let scale = 0; scale < 12; scale++)
		rect(context, x + scale % 4 * 3 + Math.floor(scale / 4) % 2 - 1, y - 17 + Math.floor(scale / 4) * 4, 1, 2, '#8c5c1c');
	for (const [lean, long] of [[-6, 6], [-3, 9], [0, 11], [3, 9], [6, 6]]) {
		track(context, [[x + 4, y - 19], [x + 4 + lean * 0.6, y - 19 - long * 0.7], [x + 4 + lean, y - 19 - long]],
			lean < 0 ? '#58a048' : '#2c6c34', 2);
	}

	for (const [fruitX, fruitY, color] of [[-11, -2, '#e8a030'], [11, -1, '#b8b840'], [-3, -5, '#d85c30'], [-13, 3, '#b8b840'], [0, 1, '#e8a030'],
		[11, 4, '#d85c30'], [-6, 5, '#d85c30'], [5, 6, '#e8a030']]) {
		ellipse(context, x + fruitX, y + fruitY, 6, 4, color);
		ellipse(context, x + fruitX, y + fruitY, 6, 4, fade(shadow, 0.35));
		ellipse(context, x + fruitX - 1, y + fruitY - 1, 5, 3, color);
		rect(context, x + fruitX - 3, y + fruitY - 3, 2, 1, '#fff4c0');
	}

	//the near half of the rim, in front of the fruit
	for (let out = -wide; out < wide; out++)
		rect(context, x + out, y + Math.round(tall * Math.sqrt(1 - out * out / (wide * wide))) - 1, 1, 2, out < 0 ? '#e0b46c' : '#a87838');
}

const apron = (context, color) => context.shape([[5, 16], [11, 16], [12.4, 22], [12.6, 32], [3.4, 32], [3.6, 22]], color),
	sellers = [
		{
			coat: '#e85c68',
			skin: '#a06c40',
			hair: '#2c1c18',
			build: 'woman',
			cut: 'long',
			top: 'blouse',
			poses: { balances: { hands: [[1.6, 2], [14, 24]] } }
		},
		{ coat: '#e8ecec', skin: '#b07848', hair: '#3c3028', cap: '#3868a0', wear: context => apron(context, '#487c98') },
		{
			coat: '#f0e8e0',
			skin: '#b8805c',
			hair: '#1c1c1c',
			moustache: true,
			build: 'large',
			wear: context => apron(context, '#d8b0a0'),
			poses: {
				//he fans the flies away
				fans: {
					frames: 6,
					fps: 7,
					hands: index => [null, [17 + Math.abs(index - 3) * 0.8, 15]],
					paint: ({ fill }, index) => {
						const x = 17 + Math.abs(index - 3) * 1.6;
						fill([[x - 0.6, 14], [x + 1.4, 14], [x + 4.4, 5], [x - 3.6, 5]], '#d8c070');
					}
				}
			}
		}
	];

function paintSellers(context, time) {
	//the basket has never fallen yet
	const sway = Math.round(Math.sin(time / 1300));
	paintPerson(context, 45, 157, 50, sellers[0], { pose: 'balances', time, low: 137 });
	for (const [dx, color] of [[-5, '#f09428'], [-1, '#c83c38'], [3, '#98b838']])
		ellipse(context, 47 + dx + sway, 103, 2, 2, color);

	polygon(context, [38 + sway, 104, 52 + sway, 104, 50, 108, 40, 108], '#c0904c');
	rect(context, 38 + sway, 104, 14, 1, '#e0b874');
	paintPerson(context, 223, 149, 52, sellers[1], { time: time + 900, low: 128 });
	paintPerson(context, 275, 149, 52, sellers[2], { pose: 'fans', time, low: 128 });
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
