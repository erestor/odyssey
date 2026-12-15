import { polygon, rect } from '../engine/paint.js';
import { getGlyph } from '../engine/font.js';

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

//a rectangle on a surface, between two places along it and two heights
export function paintOn(context, surface, from, to, low, high, color, ditherColor, amount) {
	polygon(context, [...surface(from, high), ...surface(to, high), ...surface(to, low), ...surface(from, low)], color, ditherColor, amount);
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

//a small figure standing in the distance, as tall as given, with the feet at x, y
export function paintFigure(context, x, y, tall, colour) {
	const wide = Math.max(2, Math.round(tall / 3)),
		head = Math.max(2, Math.round(tall / 5));

	rect(context, x - wide / 2, y - tall + head, wide, Math.round((tall - head) * 0.55), colour);
	rect(context, x - wide / 2, y - Math.round((tall - head) * 0.45), wide, Math.round((tall - head) * 0.45), '#2a2a3a');
	rect(context, x - head / 2, y - tall, head, head, '#e0b090');
}

//the area and the drawing of people who cross the screen now and then with their feet at the given height. Each walker has
//a speed in pixels per millisecond, the period of one round, the offset it starts at, a dir (1 or -1), a coat and maybe a hat.
export function passers(walkers, feet) {
	return {
		x: 0,
		y: feet - 50,
		width: 320,
		height: 50,
		visible: g => walkers.some(walker => walkerX(walker, g.time) !== null),
		draw: (context, time) => {
			for (const walker of walkers) {
				const x = walkerX(walker, time);
				if (x !== null)
					paintPasser(context, x, feet, walker, Math.floor(time / 200) % 2);
			}
		}
	};
}

//where a walker is at the time, or null while he is off the screen between his rounds
function walkerX(walker, time) {
	const crossing = 360,
		distance = (time + walker.offset) % walker.period * walker.speed;

	if (distance > crossing)
		return null;

	return Math.round(walker.dir > 0 ? distance - 20 : crossing - 20 - distance);
}

function paintPasser(context, x, feet, walker, step) {
	rect(context, x + 1 + step, feet - 16, 3, 16, '#2a2a34');
	rect(context, x + 5 - step, feet - 16, 3, 16, '#2a2a34');
	rect(context, x, feet - 38, 9, 24, walker.coat);
	rect(context, x + 2, feet - 48, 6, 10, walker.skin ?? '#e0b090');
	if (walker.hat)
		rect(context, x + 1, feet - 50, 8, 3, walker.hat);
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

//a room seen from a corner: its long wall, the short one that meets it at the far end, and the floor in front of them
export function paintCornerRoom(context, width, height, long, short, colors) {
	const feet = [long(0), long(1), short(0), short(1)].sort((a, b) => a[0] - b[0]);
	rect(context, 0, 0, width, height, colors.ceiling);
	paintOn(context, short, 0, 1, 0, 1, colors.side, colors.sideDither, 0.3);
	paintOn(context, long, 0, 1, 0, 1, colors.wall, colors.wallDither, 0.3);
	polygon(context, [...feet.flat(), width, height, 0, height], colors.floor, colors.floorDither, 0.3);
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
