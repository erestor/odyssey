import { blend, ellipse, fade, paintDots, polygon, rect, seeded } from '../engine/paint.js';
import { createCanvas } from '../engine/canvas.js';
import { getGlyph } from '../engine/font.js';

const lastSteps = new Map(), //of those who step aside, see stepAside
	crossing = 360; //how far those who pass go from one side of the screen to the other, see passers

//Helpers for screens that are not seen flat from the side. A surface (a wall, a house front) is a function that turns a place on it,
//given by how far along it is (0-1) and how high up it is (0-1), into a point of the screen.

//a surface seen at an angle: it runs from one upright edge to another, each given by its x, the y of its foot and its height
export function plane(x0, foot0, height0, x1, foot1, height1) {
	return (along, up = 0) => [
		x0 + (x1 - x0) * along,
		foot0 + (foot1 - foot0) * along - up * (height0 + (height1 - height0) * along)
	];
}

//a house front seen from below: it stands between two x at the y of its foot and reaches up to the y of its top,
//while its sides lean together towards a point that many pixels above the screen
export function leaning(left, right, foot, top, rise = 200, middle = 160) {
	return (along, up = 0) => {
		const y = foot - up * (foot - top);
		return [middle + (left + (right - left) * along - middle) * (y + rise) / (foot + rise), y];
	};
}

//the corners of a rectangle on a surface, between two places along it and two heights, as a flat list for polygon and paintShaded
export function outline(surface, from, to, low, high) {
	return [...surface(from, high), ...surface(to, high), ...surface(to, low), ...surface(from, low)];
}

//a rectangle on a surface (see outline) shaded through the colors from its top down, or from its left to its right when across
export function shadeOn(context, surface, from, to, low, high, colors, count = 12, across = false) {
	paintShaded(context, outline(surface, from, to, low, high), colors, count, across);
}

//the shapes darkened together by the alpha of the color, so that where they overlap the shadow is no deeper
export function paintShadows(context, width, height, shapes, color, alpha) {
	const layer = createCanvas(width, height),
		shadow = layer.getContext('2d');

	for (const shape of shapes)
		polygon(shadow, shape, color);

	context.save();
	context.globalAlpha = alpha;
	context.drawImage(layer, 0, 0);
	context.restore();
}

//the corners of an ellipse round x, y with the two radii, as a flat list for a polygon such as a shadow for paintShadows
export function oval(x, y, wide, tall, corners = 16) {
	return Array.from({ length: corners }, (_, corner) => [x + Math.cos(corner * 2 * Math.PI / corners) * wide,
		y + Math.sin(corner * 2 * Math.PI / corners) * tall]).flat();
}

//a rectangle on a surface, between two places along it and two heights
export function paintOn(context, surface, from, to, low, high, color, ditherColor, amount) {
	polygon(context, outline(surface, from, to, low, high), color, ditherColor, amount);
}

//the rectangle of the screen that such a piece of a surface takes up, for a hotspot
export function area(surface, from, to, low, high) {
	const corners = [surface(from, low), surface(to, low), surface(from, high), surface(to, high)],
		xs = corners.map(point => point[0]),
		ys = corners.map(point => point[1]),
		x = Math.round(Math.min(...xs)),
		y = Math.round(Math.min(...ys));

	return { x, y, width: Math.round(Math.max(...xs)) - x, height: Math.round(Math.max(...ys)) - y };
}

//a polygon given as a flat coordinate list, shaded with blend through the colors from its top down, or from its left to its right when across
export function paintShaded(context, flat, colors, count, across = false) {
	const xs = flat.filter((_, i) => i % 2 === 0),
		ys = flat.filter((_, i) => i % 2 === 1),
		left = Math.floor(Math.min(...xs)),
		top = Math.floor(Math.min(...ys)),
		width = Math.ceil(Math.max(...xs)) - left,
		height = Math.ceil(Math.max(...ys)) - top;

	polygon(context, flat, colors[0]);
	context.save();
	context.beginPath();
	for (let i = 0; i < flat.length; i += 2)
		context.lineTo(flat[i], flat[i + 1]);

	context.clip();
	if (across) {
		//turned a quarter round, the rows of blend run from left to right
		context.translate(left, top + height);
		context.rotate(-Math.PI / 2);
		blend(context, 0, 0, height, width, colors, count);
	}
	else
		blend(context, left, top, width, height, colors, count);

	context.restore();
}

//a camera that looks into a room, level with its floor, so that everything that runs away from the camera runs towards one point:
//eye is that point on the screen, tall the height of the camera above the floor and focal its distance from the screen. A place in
//the room is given by how far it is to the right of the camera, how high above the floor and how far away, all in the pixels of
//a figure drawn at scale 1, so 54 of them are the height of a man. A camera that looks straight along the room shows it in one-point
//perspective; one turned to the right by an angle (to the left by a negative one) sees it from a corner.
export function camera(eye, tall, focal, turn = 0) {
	const cos = Math.cos(turn),
		sin = Math.sin(turn),
		scale = (away, right = 0) => focal / (away * cos + right * sin),
		spot = (right, up, away) => {
			const size = scale(away, right);
			return [eye[0] + (right * cos - away * sin) * size, eye[1] + (tall - up) * size];
		};

	return {
		scale,
		spot,
		//the corners of a rectangle that faces along the room, of one that lies flat and of one that runs along the room, as flat lists
		facing: (left, right, low, high, away) =>
			[...spot(left, high, away), ...spot(right, high, away), ...spot(right, low, away), ...spot(left, low, away)],
		flat: (left, right, up, far, near) => [...spot(left, up, far), ...spot(right, up, far), ...spot(right, up, near), ...spot(left, up, near)],
		along: (right, low, high, far, near) =>
			[...spot(right, high, far), ...spot(right, high, near), ...spot(right, low, near), ...spot(right, low, far)],
		//the scaling of a room for figures whose feet are between two heights of the screen
		scaling: (top, bottom) => ({ top, topScale: (top - eye[1]) / tall, bottom, bottomScale: (bottom - eye[1]) / tall })
	};
}

//the faces of a box that a camera sees: its top, the side turned towards the camera, if any, and its front
export function boxFaces(view, { left, right, low = 0, high, far, near }) {
	const inner = left > 0 ? left : right < 0 ? right : null;
	return {
		top: view.flat(left, right, high, far, near),
		side: inner === null ? null : view.along(inner, low, high, far, near),
		front: view.facing(left, right, low, high, near)
	};
}

//a box in the view of a camera, between two places across, two heights and two distances; a face without a color is left out
export function paintBox(context, view, box, colors) {
	const faces = boxFaces(view, box);
	for (const face of ['top', 'side', 'front']) {
		if (colors[face] && faces[face])
			polygon(context, faces[face], colors[face]);
	}
}

//what stands in front of the figures, for the picture of an object with a high baseline: the painter paints the whole picture again
//and only what falls into the shapes, each a flat coordinate list, is kept of it
export function paintInFront(context, width, height, shapes, paint) {
	const layer = createCanvas(context.canvas.width, context.canvas.height),
		picture = layer.getContext('2d');

	picture.scale(layer.width / width, layer.height / height);
	paint(picture, width, height);
	context.save();
	context.beginPath();
	for (const shape of shapes) {
		context.moveTo(shape[0], shape[1]);
		for (let i = 2; i < shape.length; i += 2)
			context.lineTo(shape[i], shape[i + 1]);

		context.closePath();
	}

	context.clip();
	context.drawImage(layer, 0, 0, width, height);
	context.restore();
}

//a room seen from the front, as from its door: the back wall is a rectangle of the screen (left, top, right, bottom), and the ceiling,
//the side walls and the floor run from its edges to the edges of the screen. The back wall itself is left to the caller.
export function paintRoom(context, width, height, [left, top, right, bottom], colors) {
	polygon(context, [0, 0, width, 0, right, top, left, top], colors.ceiling);
	polygon(context, [0, 0, left, top, left, bottom, 0, height], colors.side, colors.sideDither, 0.3);
	polygon(context, [width, 0, right, top, right, bottom, width, height], colors.side, colors.sideDither, 0.3);
	polygon(context, [left, bottom, right, bottom, width, height, 0, height], colors.floor, colors.floorDither, 0.3);
}

//the exit of such a room, the door behind the camera: a strip along the bottom of the screen
export function nearExit(id, name, exit) {
	return {
		id,
		name,
		polygon: [0, 190, 320, 190, 320, 199, 0, 199],
		walkTo: { x: 160, y: 194, dir: 'S' },
		exit
	};
}

//Paints a figure part by part: the function it returns takes how far right of the middle and how high above the feet a part starts,
//how wide and how tall it is, and its color. The feet are at x, y, the size multiplies the measures, and with the dir -1 the figure is
//turned to the left. Rounding can leave gaps between the parts of a scaled figure, unless they are joined.
export function partPainter(context, x, y, dir = 1, size = 1, joined = false) {
	return (left, top, wide, tall, color) => {
		const from = Math.round(x + (dir > 0 ? left : -left - wide) * size),
			high = Math.round(y - top * size),
			low = joined ? Math.round(y - (top - tall) * size) : high + Math.round(tall * size);

		rect(context, from, high, Math.max(1, Math.round(wide * size)), Math.max(1, low - high), color);
	};
}

//a small figure standing in the distance, as tall as given, with the feet at x, y
export function paintFigure(context, x, y, tall, colour) {
	const wide = Math.max(2, Math.round(tall / 3)),
		head = Math.max(2, Math.round(tall / 5));

	rect(context, x - wide / 2, y - tall + head, wide, Math.round((tall - head) * 0.55), colour);
	rect(context, x - wide / 2, y - Math.round((tall - head) * 0.45), wide, Math.round((tall - head) * 0.45), '#2a2a3a');
	rect(context, x - head / 2, y - tall, head, head, '#e0b090');
}

//the sky of the late afternoon over New York, from the top down to the horizon, for blend
export const dusk = ['#3a5490', '#6a84bc', '#b8b4c4', '#f0c890', '#f8dca0'];

//a long cloud of the late afternoon whose belly is lit by the low sun, more warmly the nearer it is to the sun at sunX
export function paintDuskCloud(context, x, y, length, sunX) {
	const half = Math.round(length / 2);
	ellipse(context, x + half, y + 1, half, 3, Math.abs(x + half - sunX) < 120 ? '#f8d0a0' : '#e8b4a8');
	ellipse(context, x + half - 3, y - 1, half - 4, 3, '#a4a4c4');
	ellipse(context, x + Math.round(length * 0.65), y - 2, Math.round(half / 2), 2, '#b4b2cc');
}

//Smoke from a chimney at x, y, which thins out as it drifts by so many pixels across and down the screen, once in a period of milliseconds.
//A puff starts with the two radii in size and grows by those in growth.
export function paintChimneySmoke(context, time, x, y, color, { period = 3600, alpha = 0.5, drift = [14, -16], size = [1, 1], growth = [3, 2] } = {}) {
	for (let puff = 0; puff < 4; puff++) {
		const age = (time / period + puff / 4) % 1;
		ellipse(context, Math.round(x + age * drift[0]), Math.round(y + age * drift[1]), Math.round(size[0] + age * growth[0]),
			Math.round(size[1] + age * growth[1]), fade(color, alpha * (1 - age)));
	}
}

//the area and the drawing of people who cross the screen now and then with their feet at the given height. Each walker has
//a speed in pixels per millisecond, the period of one round, the offset it starts at, a dir (1 or -1), a coat and maybe a hat
//and a bag, the colour of a suitcase pulled behind, or a basket, the colour of what is in it.
//Where the screen is seen at an angle the lane is given instead of the height: either by its two ends, [x, y, size] each, where one
//who walks to the right comes in and where he leaves, or as a function that turns how far along the lane he is (0-1) into
//such a place. The size is that of the figure there, 1 for 50 pixels; between two ends it changes as it does in perspective.
export function passers(walkers, lane) {
	const level = typeof lane === 'number',
		place = level ? x => [Math.round(x), lane, 1] : lanePlace(lane),
		ends = [-20, crossing / 2 - 20, crossing - 20].map(place),
		top = Math.round(Math.min(...ends.map(([, y, size]) => y - 50 * size))),
		bottom = Math.round(Math.max(...ends.map(([, y]) => y))),
		places = time => walkers.map(walker => [walker, walkerX(walker, time)]).filter(([, x]) => x !== null)
			.map(([walker, x]) => [walker, ...place(x)]);

	return {
		x: 0,
		y: top,
		width: 320,
		height: bottom - top,
		//on a lane that runs away the one nearest to the player in x counts, the only one who can be in his way
		baseline: level ? lane : g => {
			const [nearest] = places(g.time).sort((a, b) => Math.abs(a[1] - g.player.x) - Math.abs(b[1] - g.player.x));
			return nearest ? Math.round(nearest[2]) + (lastSteps.get(nearest[0])?.aside ?? 0) : 0;
		},
		visible: g => places(g.time).length > 0,
		draw: (context, time, g) => {
			for (const [walker, x, y, size] of places(time)) {
				const feet = Math.round(y);
				paintPasser(context, Math.round(x), feet + stepAside(walker, g, Math.round(x), feet), walker, Math.floor(time / 200) % 2, size);
			}
		}
	};
}

//where on a lane somebody is who would be at the given x on a level one
function lanePlace(lane) {
	if (typeof lane === 'function')
		return flat => lane((flat + 20) / crossing);

	const [[x, y, size], [toX, toY, toSize]] = lane;
	return flat => {
		const part = (flat + 20) / crossing,
			seen = part * size / ((1 - part) * toSize + part * size); //the far half of the lane takes up less of the screen

		return [x + (toX - x) * seen, y + (toY - y) * seen, size + (toSize - size) * seen];
	};
}

//How far up (less than 0) or down the screen somebody walking by steps so as not to walk through the player: behind him when the player
//is nearer, round the front when he is farther. The key tells the walkers apart; nobody jumps aside, so each one's last step is kept.
export function stepAside(key, g, x, feet) {
	const room = 7,
		{ player, time } = g,
		clear = player.y >= feet ? Math.min(0, player.y - room - feet) : Math.max(0, player.y + room - feet),
		wanted = clear * Math.min(1, Math.max(0, (44 - Math.abs(player.x - x)) / 24)),
		last = lastSteps.get(key),
		passed = last ? time - last.time : -1,
		most = passed >= 0 && passed < 1000 ? passed * 0.04 : Infinity,
		aside = most === Infinity ? wanted : last.aside + Math.min(most, Math.max(-most, wanted - last.aside));

	lastSteps.set(key, { aside, time });
	return Math.round(aside);
}

//where a walker is at the time on a level lane, or null while he is off the screen between his rounds
function walkerX(walker, time) {
	const distance = (time + walker.offset) % walker.period * walker.speed;
	if (distance > crossing)
		return null;

	return walker.dir > 0 ? distance - 20 : crossing - 20 - distance;
}

//somebody in a coat from the side, 50 tall at the size 1, walking where his dir says
function paintPasser(context, x, feet, walker, step, size = 1) {
	const skin = walker.skin ?? '#e0b090',
		part = partPainter(context, walker.dir > 0 ? x : x + Math.round(9 * size), feet, walker.dir, size, size !== 1);

	part(1 - step, 16, 3, 14, '#22222c');
	part(5 + step, 16, 3, 14, '#2e2e3a');
	part(1 - step, 2, 5, 2, '#18141a');
	part(5 + step, 2, 5, 2, '#18141a');
	part(0, 38, 9, 25, walker.coat);
	part(0, 38, 2, 25, '#00000028');
	part(3, 36, 3, 13, '#00000030');
	part(3 + step, 24, 3, 3, skin);
	part(6, 39, 2, 2, '#d8d0c0');
	part(2, 48, 6, 10, skin);
	part(8, 44, 1, 2, skin);
	part(1, 48, 4, 7, walker.hair ?? '#4a3424');
	part(2, 49, 6, 2, walker.hair ?? '#4a3424');
	part(6, 45, 1, 2, '#202020');
	if (walker.bag) {
		part(-12, 20, 10, 18, walker.bag);
		part(-12, 20, 10, 1, '#ffffff40');
		part(-12, 13, 10, 1, '#00000040');
		part(-11, 2, 2, 2, '#18141a');
		part(-5, 2, 2, 2, '#18141a');
		part(-3, 25, 5, 1, '#404448');
	}

	if (walker.basket) {
		part(2 + step, 18, 8, 5, '#a87c44');
		part(2 + step, 18, 8, 1, '#d0a464');
		part(3 + step, 20, 6, 3, walker.basket);
		part(2 + step, 23, 1, 4, '#80582c');
		part(9 + step, 23, 1, 4, '#80582c');
	}

	if (walker.hat) {
		part(1, 51, 8, 4, walker.hat);
		part(0, 48, 11, 1, walker.hat);
	}
}

//a wall whose things were laid out flat, 320 wide with the floor at the given height, seen at an angle instead:
//places on it are still given in the flat layout, and painted or turned into areas where the surface puts them
export function flatWall(surface, floor, out = [0, 1]) {
	const along = x => x / 320,
		up = y => (floor - y) / floor,
		//the same wall moved out into the room by so many pixels of floor, for what stands in front of it
		forward = depth => flatWall((a, u) => {
			const [x, y] = surface(a, u);
			return [x + out[0] * depth, y + out[1] * depth];
		}, floor, out),
		paint = (context, x, y, width, height, color, ditherColor, amount) =>
			paintOn(context, surface, along(x), along(x + width), up(y + height), up(y), color, ditherColor, amount),
		point = (x, y, depth = 0) => forward(depth).at(x, y);

	return {
		paint,
		forward,
		at: (x, y) => surface(along(x), up(y)),
		area: (x, y, width, height) => area(surface, along(x), along(x + width), up(y + height), up(y)),
		//a box standing against the wall and coming out of it: its top, the side the camera sees, and its front
		box: (context, x, y, width, height, depth, color, topColor, sideColor) => {
			const side = out[0] < 0 ? x + width : x;
			polygon(context, [...point(x, y), ...point(x + width, y), ...point(x + width, y, depth), ...point(x, y, depth)], topColor);
			polygon(context, [...point(side, y), ...point(side, y, depth), ...point(side, y + height, depth), ...point(side, y + height)], sideColor);
			forward(depth).paint(context, x, y, width, height, color);
		},
		//a table against the wall: a top that comes out of it, on four legs
		table: (context, x, y, width, depth, color, legColor) => {
			for (const leg of [x + 3, x + width - 6])
				paint(context, leg, y + 4, 3, floor - y - 4, legColor);

			polygon(context, [...point(x, y), ...point(x + width, y), ...point(x + width, y, depth), ...point(x, y, depth)], color);
			for (const leg of [x + 3, x + width - 6])
				forward(depth).paint(context, leg, y + 4, 3, floor - y - 4, legColor);

			forward(depth).paint(context, x, y, width, 4, legColor);
		}
	};
}

//a room seen from a corner: its long wall, the short one that meets it at the far end, and the floor in front of them; the walls are
//shaded through their colours from the screen's left to its right, the floor from the back to the front
export function paintCornerRoom(context, width, height, long, short, { ceiling, wall, side, floor }) {
	const feet = [long(0), long(1), short(0), short(1)].sort((a, b) => a[0] - b[0]);
	rect(context, 0, 0, width, height, ceiling);
	shadeOn(context, short, 0, 1, 0, 1, side, 12, true);
	shadeOn(context, long, 0, 1, 0, 1, wall, 16, true);
	paintShaded(context, [...feet.flat(), width, height, 0, height], floor, 16);
}

//a floor of linoleum squares between the given heights of the screen, which run away from the camera towards the middle
export function paintLinoleum(context, rows, middle) {
	const across = (column, y) => [middle + column * (y - 30) * 0.21, y];
	rect(context, 0, rows[0], 320, 200 - rows[0], '#848874');
	for (let row = 0; row < rows.length - 1; row++) {
		for (let column = -11; column < 10; column++) {
			const odd = (row + column) % 2;
			polygon(context, [...across(column, rows[row]), ...across(column + 1, rows[row]), ...across(column + 1, rows[row + 1]),
				...across(column, rows[row + 1])], odd ? '#8c907c' : '#7e826e', odd ? '#848874' : '#767a66', 0.25);
		}
	}
}

//letters of the game's font painted on a wall, for signs; the slope is how far the line drops for each pixel across,
//the size how many pixels across each dot of a letter is
export function lettering(context, text, x, y, color, slope = 0, size = 1) {
	for (const ch of text) {
		const glyph = getGlyph(ch);
		for (const [column, row] of glyph.pixels)
			rect(context, x + column * size, Math.round(y + row * size + (x + column) * slope), size, size, color);

		x += (glyph.width + 1) * size;
	}
}

//rows of bricks, each from one x to another, where the plaster has fallen off; a brick is 7x3 pixels, or so many times bigger
export function paintBricks(context, top, rows, colors, size = 1) {
	const random = seeded(top + rows[0][0]);
	for (const [row, [from, to]] of rows.entries()) {
		const y = top + row * 4 * size;
		rect(context, from, y, to - from, 4 * size, '#a89a84');
		for (let x = from - row % 2 * 4 * size; x < to; x += 8 * size) {
			const left = Math.max(from, x),
				right = Math.min(to, x + 7 * size);

			if (right > left)
				rect(context, left, y, right - left, 3 * size, colors[Math.floor(random() * colors.length)]);
		}
	}
}

//capital letters and digits of 3x5 pixels for plates too small for the font of the game, each given by its rows
const smallLetters = {
	0: ['###', '#.#', '#.#', '#.#', '###'],
	1: ['.#.', '##.', '.#.', '.#.', '###'],
	2: ['###', '..#', '###', '#..', '###'],
	3: ['###', '..#', '.##', '..#', '###'],
	4: ['#.#', '#.#', '###', '..#', '..#'],
	5: ['###', '#..', '###', '..#', '###'],
	6: ['###', '#..', '###', '#.#', '###'],
	7: ['###', '..#', '..#', '.#.', '.#.'],
	8: ['###', '#.#', '###', '#.#', '###'],
	9: ['###', '#.#', '###', '..#', '###'],
	A: ['.#.', '#.#', '###', '#.#', '#.#'],
	B: ['##.', '#.#', '##.', '#.#', '##.'],
	C: ['###', '#..', '#..', '#..', '###'],
	D: ['##.', '#.#', '#.#', '#.#', '##.'],
	E: ['###', '#..', '##.', '#..', '###'],
	F: ['###', '#..', '##.', '#..', '#..'],
	G: ['###', '#..', '#.#', '#.#', '###'],
	H: ['#.#', '#.#', '###', '#.#', '#.#'],
	I: ['###', '.#.', '.#.', '.#.', '###'],
	J: ['..#', '..#', '..#', '#.#', '###'],
	K: ['#.#', '#.#', '##.', '#.#', '#.#'],
	L: ['#..', '#..', '#..', '#..', '###'],
	M: ['#.#', '###', '###', '#.#', '#.#'],
	N: ['##.', '#.#', '#.#', '#.#', '#.#'],
	O: ['###', '#.#', '#.#', '#.#', '###'],
	P: ['###', '#.#', '###', '#..', '#..'],
	Q: ['###', '#.#', '#.#', '###', '..#'],
	R: ['##.', '#.#', '##.', '#.#', '#.#'],
	S: ['###', '#..', '###', '..#', '###'],
	T: ['###', '.#.', '.#.', '.#.', '.#.'],
	U: ['#.#', '#.#', '#.#', '#.#', '###'],
	V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
	W: ['#.#', '#.#', '###', '###', '#.#'],
	X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
	Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
	Z: ['###', '..#', '.#.', '#..', '###']
};

export function smallLettering(context, text, x, y, color) {
	for (const [index, letter] of [...text].entries()) {
		if (letter !== ' ')
			paintDots(context, smallLetters[letter], x + index * 4, y, color);
	}
}
