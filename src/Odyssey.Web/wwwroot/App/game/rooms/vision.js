import { ellipse, fade, finish, glow, polygon, ramp, rect } from '../../engine/paint.js';
import { area, boxFaces, camera, oval, paintBox, paintInFront, paintOn, paintShadows, plane, shadeOn, smallLettering } from '../view.js';

//the shop is seen from among its racks, a little from above and turned to the left: the wall with the shelves runs across the picture
//and comes nearer to the right, where the counter stands, and the glass front with the door runs away along the left edge
const view = camera([165, 40], 88, 250, -0.18),
	back = 262, //how far away the wall with the shelves is
	side = -146, //the glass front, to the left
	ceiling = 104,
	deep = 14, //the shelves, and how wide and tall each is
	wide = 44,
	tall = 76,
	wall = (right, up = 0) => view.spot(right, up, back),
	front = (right, up = 0) => view.spot(right, up, back - deep),
	glass = (away, up = 0) => view.spot(side, up, away),
	at = (right, away, dir) => ({ x: Math.round(view.spot(right, 0, away)[0]), y: Math.round(view.spot(right, 0, away)[1]), dir }),
	floor = (...points) => points.flatMap(([right, away]) => view.spot(right, 0, away).map(Math.round)),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	shade = (color, to, part) => ramp([color, to], 11)[Math.round(part * 10)],
	shelves = [
		{
			id: 'adventures',
			name: 'vision.adventures',
			left: -140,
			color: '#c03030',
			look: g => g.say('vision.castleOfSevenKeysMacrospore') //"Castle of the Seven Keys". Macrospore. 1,490 Kč. Our own game, and even I couldn't afford it.
		},
		{
			id: 'simulators',
			name: 'vision.simulators',
			left: -93,
			color: '#30a050',
			look: g => {
				if (g.flag('knowsSimmers'))
					return g.say('vision.zephyr301690'); //"Zephyr 3.0". 1,690 Kč. Bob would sell his fireplace for it.

				return g.say('vision.zephyr301690PreviousAgent'); //"Zephyr 3.0". 1,690 Kč. The previous agent had one at the house. So that's where the expenses went.
			}
		},
		{
			id: 'sequels',
			name: 'vision.sequels',
			left: -46,
			color: '#e0c040',
			look: g => g.say('vision.spaceCourier21290') //"Space Courier 2". 1,290 Kč. The sequel nobody asked for, at a price nobody can pay.
		}
	],
	boards = [10, 34, 58], //the glass shelves, by their height
	places = [5, 26], //the boxes on a shelf, from its left end
	prices = ['1490', '1690', '1290'],
	//the covers of the three games, in parts of a box from its top left corner: a castle with a key, an aeroplane, a rocket and a 2
	covers = [
		[[0, 0, 1, 1, '#182448'], [0.6, 0.08, 0.25, 0.14, '#f0e8b0'], [0.15, 0.4, 0.7, 0.4, '#788090'], [0.15, 0.25, 0.18, 0.2, '#788090'],
			[0.67, 0.25, 0.18, 0.2, '#788090'], [0.42, 0.55, 0.16, 0.25, '#181820'], [0.3, 0.86, 0.4, 0.08, '#f8d040']],
		[[0, 0, 1, 1, '#58a0e0'], [0, 0.62, 1, 0.22, '#488c48'], [0.15, 0.3, 0.7, 0.1, '#f4f4f4'], [0.42, 0.18, 0.16, 0.4, '#f4f4f4'],
			[0.3, 0.86, 0.4, 0.08, '#f4f4f4']],
		[[0, 0, 1, 1, '#101018'], [0.1, 0.1, 0.08, 0.05, '#ffffff'], [0.75, 0.3, 0.08, 0.05, '#ffffff'], [0.3, 0.25, 0.3, 0.4, '#e86820'],
			[0.36, 0.65, 0.18, 0.12, '#f8e060'], [0.68, 0.55, 0.22, 0.3, '#f8e060'], [0.2, 0.86, 0.6, 0.08, '#60c0ff']]
	],
	plain = (color, picture) => [[0, 0, 1, 1, color], [0.12, 0.1, 0.76, 0.5, picture], [0.2, 0.75, 0.6, 0.1, '#f0f0f0']],
	door = [180, 224], //along the glass front
	pane = [70, 170],
	desk = { left: 3, right: 29, high: 22, far: back, near: back - 16 },
	monitor = { left: 8, right: 24, low: 23, high: 39, far: back - 3, near: back - 13 },
	display = (right, up = 0) => view.spot(right, up, monitor.near),
	posts = [1, 29].map(right => ({ left: right - 1, right: right + 1, high: 22, far: back - 23, near: back - 25 })),
	counter = { left: 26, right: 140, high: 29, far: 212, near: 196 },
	till = { left: 29, right: 44, low: 29, high: 45, far: 210, near: 199 },
	desktop = (right, up = 0) => view.spot(right, up, counter.near),
	//the two racks nearest to us, with the games that sell best standing along them
	racks = [[-150, -70], [-52, 22]].map(([left, right]) => ({ left, right, high: 20, far: 118, near: 96 })),
	row = 106,
	cards = (right, up = 0) => view.spot(right, up, racks[0].near + 3),
	mat = [34, 120, 190, 168],
	sellers = [covers[1], plain('#c03030', '#f0f0f0'), covers[0], plain('#e0c040', '#30343c'), covers[2], plain('#30a050', '#f0f0f0'),
		covers[0]]
		.map((cover, index) => ({ cover, left: [-123, -106, -89, -48, -31, -14, 3][index], price: prices[[1, 0, 0, 2, 2, 1, 0][index]] })),
	game = (left, low, near, size = [13, 15, 4]) => ({ left, right: left + size[0], low, high: low + size[1], far: near + size[2], near }),
	mobile = plane(236, 38, 27, 272, 36, 31), //the card that hangs under the ceiling
	tramEvery = 23000;

//inside Vision: originals and their prices, a place to see what a game costs before the ending names Macrospore's new price
export default {
	name: 'rooms.vision',
	music: 'indoors',
	background: paintBackground,
	walkArea: [...floor([-126, 246], [-3, 246], [-3, 231], [19, 231], [19, 191]), 319, 168, 319, 178, 150, 178, 56, 172,
		...floor([-141, 152], [-141, 228])],
	scaling: view.scaling(118, 199),
	entries: {
		door: { ...at(-132, 202, 'E'), sound: 'shopDoor' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'rope',
			baseline: Math.round(view.spot(15, 0, posts[0].near)[1]),
			draw: paintRope
		},
		{
			id: 'door',
			name: 'vision.door',
			...area(glass, door[0], door[1], 0, 68),
			walkTo: at(-134, 202, 'W'),
			look: g => g.say('vision.wayOutToNarodniTrida'), //The way out, to Národní třída.
			exit: { room: 'visionOutside', entry: 'door' }
		},
		...shelves.map(shelf => ({
			id: shelf.id,
			name: shelf.name,
			...area(front, shelf.left, shelf.left + wide, 0, tall + 12),
			walkTo: at(shelf.left + wide / 2, back - deep - 7, 'N'),
			look: shelf.look,
			interact: g => g.say('vision.notOnMyWallet') //Not on my wallet. It's for pizza and films.
		})),
		{
			id: 'poster',
			name: 'vision.poster',
			...area(wall, 3, 29, 48, 92),
			look: g => g.say('vision.darkForceComingSoonPre') //"DARK FORCE. Coming soon. Pre-order now: 1,990 Kč." So that's what they will ask. Unless the price list in my briefcase says otherwise.
		},
		{
			id: 'counter',
			name: 'vision.counter',
			polygon: [...view.spot(counter.left, till.high, counter.far).map(Math.round), 319, 92, 319, 166,
				...view.spot(counter.left, 0, counter.near).map(Math.round)],
			look: g => g.say('vision.counterWithTillAsBig') //The counter, with a till as big as a computer. At these prices, it needs to be.
		},
		{
			id: 'counterFront',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: Math.round(view.spot(counter.left, 0, counter.far)[1]), //whoever stands at its end is in front of it
			picture: (context, width, height) => paintInFront(context, width, height, [...faces(counter), ...faces(till)], paintBackground)
		},
		{
			id: 'racks',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height,
				[...racks.flatMap(faces), ...sellers.flatMap(seller => faces(game(seller.left, racks[0].high, row, [13, 17, 4])))], paintBackground)
		}
	]
};

function paintBackground(context, width, height) {
	rect(context, 0, 0, width, height, '#f4f4f8');
	shadeOn(context, wall, side, 150, 0, ceiling, ['#d8d6dc', '#eeecee', '#e8e4e2', '#dcd8d6']);
	shadeOn(context, glass, 40, back, 0, ceiling, ['#b8b6c0', '#cccad0', '#c4c0c0']);
	paintFloor(context, width, height);
	paintOn(context, wall, side, 150, 0, 3, '#787880');
	paintOn(context, glass, 40, back, 0, 3, '#606068');
	paintFront(context);
	paintLights(context);
	for (const [index, shelf] of shelves.entries())
		paintShelf(context, shelf, index);

	paintPoster(context);
	paintDemo(context);
	paintCorner(context);
	paintSign(context);
	paintShadows(context, width, height, [
		view.flat(counter.left - 8, counter.right, 0, counter.near, counter.near - 7),
		...racks.map(rack => view.flat(rack.left, rack.right + 8, 0, rack.far + 8, rack.near)),
		view.flat(desk.left, desk.right + 5, 0, desk.near, desk.near - 4),
		...shelves.map(shelf => view.flat(shelf.left, shelf.left + wide + 4, 0, back - deep, back - deep - 4)),
		oval(...view.spot(-135, 0, 236), 9, 3)
	], '#30304c', 0.26);
	paintCounter(context);
	paintMobile(context);
	paintRacks(context);
	finish(context, width, height, { light: '#ffffff', shade: '#30344c', tone: 0.12, vignette: 0.2, colors: 192 });
}

//the polished floor of large tiles, with the daylight of the front lying across it and the shelves mirrored in it
function paintFloor(context, width, height) {
	polygon(context, [...glass(40), ...glass(back), ...wall(150), width, height, 0, height], '#b4b0b6');
	context.save();
	context.beginPath();
	for (const [x, y] of [glass(40), glass(back), wall(150), [width, height], [-200, height]])
		context.lineTo(x, y);

	context.clip();
	for (let line = 0; line < 9; line++) {
		for (let column = line % 2; column < 12; column += 2)
			polygon(context, view.flat(side + column * 26, side + column * 26 + 26, 0, back - line * 26, back - line * 26 - 26), '#a6a2ac');
	}
	for (const [from, to, reach] of [[door[0], door[1], 110], [pane[0] + 40, pane[1], 80]])
		polygon(context, [...glass(to), ...glass(from), ...view.spot(side + reach, 0, from - 34), ...view.spot(side + reach, 0, to - 34)],
			fade('#fff8e0', 0.3));

	for (const shelf of shelves)
		polygon(context, [...front(shelf.left), ...front(shelf.left + wide), ...view.spot(shelf.left + wide, 0, back - deep - 16),
			...view.spot(shelf.left, 0, back - deep - 16)], fade(shelf.color, 0.16));

	polygon(context, view.flat(mat[0], mat[1], 0, mat[2], mat[3]), '#2050a0');
	polygon(context, view.flat(mat[0] + 3, mat[1], 0, mat[2] - 3, mat[3] + 3), '#2c60b4');
	context.restore();
}

//the glass front from inside: the shop window with the backs of what stands in it, and the door with Národní třída behind it;
//the tram and the handle of the door are painted in paintLife
function paintFront(context) {
	for (const [from, to, low, high] of [[pane[0], pane[1], 20, 72], [door[0], door[1], 0, 68]]) {
		paintOn(context, glass, from - 2, to + 2, low, high + 2, '#d4d8e0');
		paintStreet(context, from, to, Math.max(low, 3), high);
	}
	paintOn(context, glass, pane[0], pane[1], 16, 20, '#e8e8f0');
	paintStand(context);
	for (const from of [door[0] + 2, door[0] + 23]) {
		paintOn(context, glass, from, from + 1.5, 3, 66, '#e4e8f0');
		paintOn(context, glass, from + 17.5, from + 19, 3, 66, '#a0a8b8');
	}
	paintOn(context, glass, door[0], door[1], 66, 68, '#a0a8b8');
	paintOn(context, glass, door[0] + 12, door[0] + 32, 72, 79, '#285c38');
	paintOn(context, glass, door[0] + 14, door[0] + 30, 74, 77, '#b8f0c0');
}

//the other side of the street through a piece of the glass
function paintStreet(context, from, to, low, high) {
	paintOn(context, glass, from, to, low, high, '#e0c890');
	paintOn(context, glass, from, to, 52, high, '#ecd8a4');
	for (let away = Math.ceil(from / 16) * 16 + 3; away + 9 < to; away += 16) {
		paintOn(context, glass, away, away + 9, 44, Math.min(high, 64), '#58708c');
		paintOn(context, glass, away, away + 9, 54, 55, '#e8e0c8');
		if (low < 26)
			paintOn(context, glass, away, away + 9, 26, 38, '#7c6c50');
	}
	if (low < 22) {
		paintOn(context, glass, from, to, low, 22, '#9c9890');
		paintOn(context, glass, from, to, low, 12, '#74727c');
		paintOn(context, glass, from, to, 12, 13, '#c8c4b8');
	}
}

//what stands in the shop window, seen from behind against the light
function paintStand(context) {
	for (const [away, high] of [[104, 17], [120, 12], [134, 17], [152, 17]])
		paintOn(context, glass, away, away + 12, 20, 20 + high, '#3c3c50');

	paintOn(context, glass, pane[0], pane[1], 47, 48, '#c8d4e0');
	for (const away of [112, 142])
		paintOn(context, glass, away, away + 12, 48, 64, '#4c4c60');
}

//the rail of spotlights under the ceiling and what they light
function paintLights(context) {
	const rail = back - 44,
		near = 150;

	polygon(context, view.facing(side, 150, 97, 99, rail), '#50545c');
	for (const lamp of [...shelves.map(shelf => shelf.left + wide / 2), 16, 76]) {
		const [x, y] = view.spot(lamp, 97, rail).map(Math.round);
		rect(context, x - 2, y, 5, 5, '#30343c');
		rect(context, x - 1, y + 5, 3, 1, '#fffff0');
		glow(context, x, y + 6, 7, 4, '#fffff0', 0.5);
		polygon(context, [x - 1, y + 6, x + 2, y + 6, ...front(lamp + 26, 0), ...front(lamp - 26, 0)], fade('#ffffff', 0.1));
	}
	polygon(context, view.facing(side, 150, 97, 100, near), '#40444c');
	for (const lamp of [-70, 5]) {
		const [x, y] = view.spot(lamp, 97, near).map(Math.round);
		polygon(context, [x - 4, y, x + 5, y, x + 7, y + 11, x - 6, y + 11], '#30343c');
		rect(context, x - 6, y + 9, 13, 2, '#585c68');
		rect(context, x - 4, y + 11, 9, 2, '#fffff0');
		glow(context, x, y + 13, 13, 6, '#fffff0', 0.6);
	}
}

//small letters on something that stands along the shelves, each where the perspective puts it
function write(context, surface, text, right, up, color) {
	const [x, y] = surface(right, up),
		[nextX, nextY] = surface(right + 10, up),
		slope = (nextY - y) / (nextX - x);

	for (const [index, letter] of [...text].entries())
		smallLettering(context, letter, Math.round(x) + index * 4, Math.round(y + slope * index * 4), color);
}

//a boxed game standing with its cover to us, the cover given in parts of the box from its top left corner
function paintGame(context, box, cover) {
	const color = cover[0][4],
		face = (across, up = 0) => view.spot(box.left + across * (box.right - box.left), box.low + up * (box.high - box.low), box.near);

	paintBox(context, view, box, { top: shade(color, '#ffffff', 0.5), side: shade(color, '#000000', 0.4), front: color });
	for (const [across, down, part, high, shade] of cover.slice(1))
		paintOn(context, face, across, across + part, 1 - down - high, 1 - down, shade);
}

//a price on a white card that stands along the given surface
function paintPrice(context, surface, price, right, up, size) {
	paintOn(context, surface, right, right + 17 / size, up - 7 / size, up, '#ffffff');
	write(context, surface, price, right + 1 / size, up - 1 / size, '#c03028');
}

//a cabinet of glass and chrome under its own spotlight: two boxes on each shelf with a lot of air round them, the game the cabinet is
//known for among them, a printed card with the price under every box and the name of the kind on a board above
function paintShelf(context, shelf, index) {
	const { left, color } = shelf,
		right = left + wide,
		size = view.scale(back - deep, left + wide / 2),
		word = shelf.id.toUpperCase();

	paintOn(context, wall, left, right, 0, tall, '#f8f8fc');
	polygon(context, view.along(left + 1.5, 0, tall, back, back - deep), '#dcdce6');
	polygon(context, [...wall(left + wide / 2 - 3, tall), ...wall(left + wide / 2 + 3, tall), ...wall(right, 4), ...wall(left, 4)],
		fade('#ffffff', 0.5));

	paintBox(context, view, { left, right, high: 5, far: back, near: back - deep }, { top: '#f0f0f6', side: '#a4a8b4', front: '#c8ccd6' });
	for (const [level, board] of boards.entries()) {
		paintBox(context, view, { left, right, low: board - 1.5, high: board, far: back, near: back - deep },
			{ top: '#e4f0f8', side: '#8ca4b4', front: '#a8c4d4' });
		for (const [place, from] of places.entries()) {
			const other = (level + place) % 2 ? '#30343c' : color;
			paintGame(context, game(left + from, board, back - deep + 3),
				level === 1 && place === 1 ? covers[index] : plain(other, other === color ? '#f0f0f0' : color));
		}
		paintPrice(context, front, prices[index], left + wide / 2 - 8.5 / size, board - 1.5, size);
	}
	for (const edge of [left, right - 1.5])
		paintBox(context, view, { left: edge, right: edge + 1.5, high: tall, far: back, near: back - deep },
			{ side: '#a4a8b4', front: '#c4c8d4' });

	paintBox(context, view, { left: left - 1, right: right + 1, low: tall, high: tall + 12, far: back, near: back - deep },
		{ top: shade(color, '#ffffff', 0.4), side: shade(color, '#000000', 0.35), front: color });
	write(context, front, word, left + wide / 2 - word.length * 2 / size, tall + 9.5, '#ffffff');
}

//"Dark Force" in a lit frame: the helmet, and the price of the pre-order on a band
function paintPoster(context) {
	paintOn(context, wall, 9, 23, 94, 96, '#f8f8e0');
	polygon(context, [...wall(10, 94), ...wall(22, 94), ...wall(29, 48), ...wall(3, 48)], fade('#ffffe0', 0.3));
	paintOn(context, wall, 2, 30, 47, 93, '#b0b8c4');
	paintOn(context, wall, 3, 29, 48, 92, '#101018');
	paintOn(context, wall, 8, 24, 60, 77, '#701818');
	paintOn(context, wall, 11, 21, 61, 75, '#08080c');
	paintOn(context, wall, 13, 19, 68, 70, '#ff4030');
	paintOn(context, wall, 3, 29, 48, 58, '#c03028');
	write(context, wall, 'DARK', 8, 90.5, '#f0f0f0');
	write(context, wall, 'FORCE', 6, 84, '#f0f0f0');
	write(context, wall, '1990', 8, 56, '#ffffff');
}

//the computer with the demo, on its desk under the poster; its display is painted in paintLife
function paintDemo(context) {
	paintBox(context, view, desk, { top: '#f4f0ec', front: '#d8d4d0' });
	shadeOn(context, (right, up = 0) => view.spot(right, up, desk.near), desk.left, desk.right, 0, desk.high - 1, ['#dcd8d4', '#c4c0bc']);
	paintOn(context, (right, up = 0) => view.spot(right, up, desk.near), 9, 23, 7, 16, '#ffffff');
	paintOn(context, (right, up = 0) => view.spot(right, up, desk.near), 11, 21, 10, 13, '#c03028');
	paintBox(context, view, { left: 6, right: 26, low: 22, high: 23, far: back - 2, near: back - 15 }, { top: '#e0dcd0', front: '#b0aca0' });
	paintBox(context, view, monitor, { top: '#e4e0d4', front: '#c8c4b8' });
	paintOn(context, display, 9.5, 22.5, 26, 37.5, '#101830');
	paintOn(context, display, 20, 22, 24, 25, '#60e060');
}

//in the corner: the mirror that watches the shop, and a palm in a pot
function paintCorner(context) {
	const [x, y] = view.spot(side + 1, 98, back - 6).map(Math.round),
		[potX, potY] = view.spot(-135, 0, 236).map(Math.round);

	rect(context, x, y - 8, 1, 5, '#50545c');
	ellipse(context, x, y, 7, 7, '#a8b0bc');
	ellipse(context, x - 1, y - 1, 5, 5, '#dce4f0');
	rect(context, x - 3, y, 5, 2, '#8890a0');
	rect(context, x - 3, y - 4, 2, 1, '#ffffff');
	for (const [leafX, leafY] of [[-13, -27], [12, -30], [-8, -39], [7, -41], [-16, -17], [15, -19], [0, -44]])
		polygon(context, [potX, potY - 20, potX + leafX, potY + leafY, potX + leafX + 3, potY + leafY + 5], leafX < 0 ? '#34602c' : '#4c8038');

	rect(context, potX, potY - 22, 1, 13, '#5c4430');
	rect(context, potX - 4, potY - 10, 9, 10, '#50545c');
	rect(context, potX - 5, potY - 11, 11, 2, '#70747c');
	rect(context, potX + 3, potY - 9, 2, 9, '#3c4048');
}

//the name of the shop on the wall behind the counter
function paintSign(context) {
	paintOn(context, wall, 44, 96, 62, 82, '#2050a0');
	paintOn(context, wall, 44, 96, 62, 64, '#f8d040');
	write(context, wall, 'VISION', 58, 77, '#ffffff');
	paintBox(context, view, { left: 40, right: 110, low: 40, high: 42, far: back, near: back - 8 }, { top: '#e4f0f8', front: '#a8c4d4' });
	for (const [index, left] of [44, 86].entries())
		paintGame(context, game(left, 42, back - 6, [11, 14, 3]), plain(['#30343c', '#c03030'][index], '#f0f0f0'));
}

//the rope in front of the demo, between two chrome posts
function paintRope(context) {
	const ends = posts.map(post => view.spot((post.left + post.right) / 2, post.high - 2, post.near));

	for (const post of posts) {
		paintBox(context, view, post, { top: '#e0e4ec', front: '#b0b8c4' });
		paintBox(context, view, { ...post, left: post.left - 1.5, right: post.right + 1.5, high: 2 }, { top: '#a0a8b4', front: '#808894' });
		paintBox(context, view, { ...post, left: post.left - 1, right: post.right + 1, low: post.high, high: post.high + 2 },
			{ top: '#f4f4f8', front: '#e0e4ec' });
	}
	for (let step = 0; step <= 10; step++) {
		const part = step / 10;
		rect(context, Math.round(ends[0][0] + (ends[1][0] - ends[0][0]) * part), Math.round(ends[0][1] + (ends[1][1] - ends[0][1]) * part +
			Math.sin(part * Math.PI) * 4), 4, 1, '#c03028');
	}
}

//the counter: a till as big as a computer, the forms for pre-orders, a card terminal and gift wrap on a roll
function paintCounter(context) {
	const top = (left, right, far, near) => view.flat(left, right, counter.high + 0.2, far, near);

	paintBox(context, view, counter, { top: '#30343c', side: '#c8c4c4' });
	shadeOn(context, desktop, counter.left, counter.right, 0, counter.high - 2, ['#f0ece8', '#e0dcd8', '#d0ccca']);
	paintOn(context, desktop, counter.left, counter.right, counter.high - 2, counter.high, '#50545c');
	paintOn(context, desktop, counter.left, counter.right, 0, 3, '#909aa8');
	paintOn(context, desktop, counter.left, counter.right, 8, 10, '#2050a0');
	polygon(context, view.flat(counter.left, counter.right, counter.high, counter.far, counter.far - 2), '#606874');
	write(context, desktop, 'VISION', 42, 21, '#2050a0');
	paintBox(context, view, till, { top: '#f0e8d8', side: '#b0a898', front: '#d8d0c0' });
	paintOn(context, desktop, till.left + 2, till.right - 2, 38, 43, '#1c2c1c');
	paintOn(context, desktop, till.left + 4, till.right - 6, 40, 41, '#60e060');
	for (const up of [31, 34])
		paintOn(context, desktop, till.left + 2, till.right - 2, up, up + 2, '#a8a090');

	polygon(context, top(50, 58, 205, 198), '#f8f8f8');
	polygon(context, top(50, 58, 199.5, 198), '#2050a0');
	paintBox(context, view, { left: 62, right: 67, low: 29, high: 32, far: 204, near: 198 }, { top: '#50545c', front: '#30343c' });
	paintOn(context, desktop, 63, 66, 30, 31, '#60e060');
	paintBox(context, view, { left: 73, right: 86, low: 29, high: 34, far: 205, near: 199 }, { top: '#e04840', front: '#c03028' });
	paintOn(context, desktop, 73, 86, 31, 32, '#f8d040');
}

//the rocket of "Space Courier 2" on a card that hangs on two threads under the ceiling, near us
function paintMobile(context) {
	for (const across of [0.15, 0.85])
		rect(context, Math.round(mobile(across, 1)[0]), 0, 1, Math.round(mobile(across, 1)[1]), '#8c909c');

	paintOn(context, mobile, -0.04, 1.04, -0.05, 1.05, '#f4f4f8');
	for (const [across, down, part, high, color] of covers[2])
		paintOn(context, mobile, across, across + part, 1 - down - high, 1 - down, color);
}

//the racks we stand at: tables covered in the blue of the shop, and along them the games with their prices
function paintRacks(context) {
	const near = (right, up = 0) => view.spot(right, up, racks[0].near);

	for (const rack of racks) {
		paintBox(context, view, rack, { top: '#2c60b4', side: '#9ca0b0' });
		polygon(context, view.flat(rack.left, rack.right - 2, rack.high, rack.far - 2, rack.near + 8), '#3870c8');
		shadeOn(context, near, rack.left, rack.right, 0, rack.high, ['#dcdce6', '#c4c4d2', '#a8a8ba']);
		paintOn(context, near, rack.left, rack.right, rack.high - 2, rack.high, '#ffffff');
		paintOn(context, near, rack.left, rack.right, rack.high - 8, rack.high - 6, '#2050a0');
		polygon(context, view.flat(rack.left, rack.right, rack.high, rack.far, rack.far - 1.5), '#e8ecf4');
		polygon(context, view.flat(rack.right - 1.5, rack.right, rack.high, rack.far, rack.near), '#e8ecf4');
	}
	for (const seller of sellers) {
		const size = view.scale(racks[0].near, seller.left);
		polygon(context, view.flat(seller.left + 1, seller.left + 19, racks[0].high, row + 2, row - 3), fade('#101830', 0.4));
		paintGame(context, game(seller.left, racks[0].high, row, [13, 17, 4]), seller.cover);
		paintPrice(context, cards, seller.price, seller.left + 2, racks[0].high + 7 / size, size);
	}
}

//the demo that plays by itself, a glint on the wrap of one game after another, and a tram that passes behind the glass front
function paintLife(context, time) {
	const lit = Math.floor(time / 1300) % shelves.length,
		tram = time % tramEvery / 4000 * 220 + 20,
		drift = Math.sin(time / 500) * 1.5;

	paintOn(context, display, 9.5, 22.5, 26, 37.5, '#101830');
	for (let line = 0; line < 3; line++) {
		const up = 26.5 + (line / 3 + time / 2400) % 1 * 5;
		paintOn(context, display, 9.5, 22.5, up, up + 1, '#38a878');
	}
	paintOn(context, display, 14.5 + drift, 17.5 + drift, 33, 35.5, '#f8e060');

	if (time % 1300 < 300) {
		const [x, y] = front(shelves[lit].left + places[1] + 4, boards[1] + 13).map(Math.round);
		rect(context, x - 1, y, 3, 1, '#ffffff');
		rect(context, x, y - 1, 1, 3, '#ffffff');
	}

	for (const [from, to, low] of [[pane[0], pane[1], 20], [door[0], door[1], 3]]) {
		const start = Math.max(from, tram),
			end = Math.min(to, tram + 70);

		if (end > start) {
			paintOn(context, glass, start, end, Math.max(low, 8), 22, '#c03028');
			paintOn(context, glass, start, end, 22, 34, '#f0e8d0');
			paintOn(context, glass, start, end, 25, 31, '#48587a');
		}
	}
	paintStand(context);
	paintOn(context, glass, door[0] + 21, door[0] + 23, 3, 66, '#c8ccd4');
	paintOn(context, glass, door[0] + 19.5, door[0] + 21, 3, 66, '#a0a8b8');
	paintOn(context, glass, door[0] + 17, door[0] + 19, 24, 36, '#f4f4f8');
	paintOn(context, glass, door[0] + 23.5, door[0] + 25.5, 24, 36, '#f4f4f8');
}
