import { ellipse, fade, finish, polygon, rect } from '../../engine/paint.js';
import { area, paintOn, plane, smallLettering } from '../view.js';

const shelves = [
	{
		id: 'adventures',
		name: 'Adventure shelf',
		x: 70,
		color: '#c03030',
		look: '"Castle of the Seven Keys". Macrospore. 1,490 Kč. Our own game, and even I couldn\'t afford it.'
	},
	{
		id: 'simulators',
		name: 'Simulator shelf',
		x: 126,
		color: '#30a050',
		look: '"Zephyr 3.0". 1,690 Kč. Bob would sell his fireplace for it.'
	},
	{
		id: 'sequels',
		name: 'Sequel shelf',
		x: 182,
		color: '#e0c040',
		look: '"Space Courier 2". 1,290 Kč. The sequel nobody asked for, at a price nobody can pay.'
	}
];

//the shop is seen from a corner: the door in the wall running to the left, the shelves and the poster along the other one
const left = plane(60, 140, 116, 0, 170, 190),
	right = plane(60, 140, 116, 320, 156, 150),
	along = x => (x - 60) / 260,
	onLeft = (context, ...rest) => paintOn(context, left, ...rest),
	onRight = (context, ...rest) => paintOn(context, right, ...rest),
	levels = [0.54, 0.31, 0.08], //the glass shelves, by their height on the wall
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
	tramEvery = 23000;

//inside Vision: originals and their prices, a place to see what a game costs before the ending names Macrospore's new price
export default {
	name: 'Vision',
	music: 'indoors',
	background: paintBackground,
	walkArea: [10, 176, 60, 146, 320, 160, 320, 199, 0, 199],
	scaling: { top: 146, topScale: 0.85, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 40, y: 182, dir: 'E', sound: 'shopDoor' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'rope',
			baseline: 159,
			draw: paintRope
		},
		{
			id: 'door',
			name: 'Door',
			...area(left, 0.3, 0.75, 0, 0.6),
			walkTo: { x: 24, y: 176, dir: 'W' },
			look: g => g.say('The way out, to Národní třída.'),
			exit: { room: 'visionOutside', entry: 'door' }
		},
		...shelves.map(shelf => ({
			id: shelf.id,
			name: shelf.name,
			...area(right, along(shelf.x), along(shelf.x + 48), 0.04, 0.74),
			walkTo: { x: shelf.x + 24, y: 166, dir: 'N' },
			look: g => g.say(shelf.look),
			interact: g => g.say('Not on my wallet. It\'s for pizza and films.')
		})),
		{
			id: 'poster',
			name: 'Poster',
			...area(right, 0.7, 0.8, 0.5, 0.86),
			look: g => g.say('"DARK FORCE. Coming soon. Pre-order now: 1,990 Kč." So that\'s what they will ask. Unless the price list in my briefcase says otherwise.')
		},
		{
			id: 'counter',
			name: 'Counter',
			x: 254,
			y: 140,
			width: 66,
			height: 20,
			baseline: 162,
			draw: paintCounter,
			look: g => g.say('The counter, with a till as big as a computer. At these prices, it needs to be.')
		}
	]
};

function paintBackground(context, width, height) {
	rect(context, 0, 0, width, height, '#ececf0');
	onLeft(context, 0, 1, 0, 1, '#d4d0cc', '#ccc8c4', 0.3);
	onRight(context, 0, 1, 0, 1, '#e6e2de', '#dedad6', 0.3);
	polygon(context, [...left(1), ...left(0), ...right(1), width, height, 0, height], '#a8a4a8', '#a09ca0', 0.3);
	onLeft(context, 0, 1, 0, 0.012, '#787880');
	onRight(context, 0, 1, 0, 0.012, '#787880');
	paintDoor(context);
	paintCorner(context);
	for (const [index, shelf] of shelves.entries())
		paintShelf(context, shelf, index);
	paintPoster(context);
	paintDemo(context);
	finish(context, width, height, { light: '#ffffff', shade: '#30344c', tone: 0.12, vignette: 0.25, colors: 192 });
}

//small letters on the wall with the shelves, each where the wall puts it
function write(context, text, x, up, color) {
	for (const [index, letter] of [...text].entries())
		smallLettering(context, letter, x + index * 4, Math.round(right(along(x + index * 4), up)[1]), color);
}

//the glass door with Národní třída behind it, and its light on the polished floor; the handle is painted in paintLife
function paintDoor(context) {
	onLeft(context, 0.3, 0.75, 0, 0.6, '#c8ccd4');
	onLeft(context, 0.33, 0.72, 0.03, 0.57, '#b8c8dc');
	onLeft(context, 0.33, 0.72, 0.22, 0.57, '#d0c098');
	for (const from of [0.38, 0.56]) {
		onLeft(context, from, from + 0.1, 0.36, 0.52, '#586880');
		onLeft(context, from, from + 0.1, 0.24, 0.32, '#8c7c5c');
	}
	onLeft(context, 0.33, 0.72, 0.03, 0.22, '#a8a498');
	onLeft(context, 0.33, 0.72, 0.07, 0.08, '#606068');
	onLeft(context, 0.33, 0.72, 0.11, 0.12, '#606068');
	polygon(context, [...left(0.3), ...left(0.75), 44, 192, 96, 166], fade('#ffffff', 0.16));
}

//in the corner: the mirror that watches the shop, and a palm in a pot
function paintCorner(context) {
	rect(context, 60, 26, 1, 4, '#50545c');
	ellipse(context, 60, 36, 7, 7, '#a8b0bc');
	ellipse(context, 59, 35, 5, 5, '#dce4f0');
	rect(context, 57, 36, 4, 2, '#8890a0');
	rect(context, 57, 32, 2, 1, '#ffffff');
	for (const [x, y] of [[39, 110], [63, 108], [44, 100], [58, 98], [36, 121], [66, 119]])
		polygon(context, [51, 120, x, y, x + 2, y + 4], x < 51 ? '#34602c' : '#4c8038');
	rect(context, 51, 118, 1, 22, '#5c4430');
	rect(context, 47, 139, 9, 9, '#50545c');
	rect(context, 46, 138, 11, 2, '#70747c');
}

//a box on the wall, from where it starts along it and its foot, in the given parts
function paintBox(context, start, wide, foot, parts) {
	for (const [across, down, part, tall, color] of parts)
		onRight(context, start + across * wide, start + (across + part) * wide, foot + (1 - down - tall) * 0.15, foot + (1 - down) * 0.15, color);
	onRight(context, start + wide, start + wide * 1.06, foot, foot + 0.145, '#00000030');
}

//a shelf of glass and chrome under its own spotlight: two boxes on each level with a lot of air round them, the game the shelf is
//known for among them, and a printed card with the price under every box
function paintShelf(context, shelf, index) {
	const from = along(shelf.x),
		wide = along(shelf.x + 48) - from,
		to = from + wide,
		middle = from + wide / 2,
		word = shelf.id.toUpperCase();

	onRight(context, 0.02, 0.98, 0.965, 0.975, '#50545c');
	onRight(context, middle - 0.012, middle + 0.012, 0.92, 0.965, '#30343c');
	onRight(context, from, to, 0.04, 0.74, '#f6f6fa', '#eeeef4', 0.3);
	polygon(context, [...right(middle - 0.01, 0.92), ...right(middle + 0.01, 0.92), ...right(to, 0.04), ...right(from, 0.04)], fade('#ffffff', 0.16));
	onRight(context, from, to, 0.76, 0.84, shelf.color);
	write(context, word, shelf.x + 24 - word.length * 2, 0.825, '#ffffff');
	for (const [level, foot] of levels.entries()) {
		onRight(context, from, to, foot, foot + 0.012, '#a8c4d4');
		for (const [place, at] of [0.1, 0.56].entries()) {
			const start = from + wide * at,
				plain = (level + place) % 2 ? '#30343c' : shelf.color;

			paintBox(context, start, wide * 0.3, foot + 0.015, level === 1 && place === 0 ? covers[index] :
				[[0, 0, 1, 1, plain], [0.12, 0.1, 0.76, 0.5, plain === shelf.color ? '#f0f0f0' : shelf.color], [0.2, 0.75, 0.6, 0.1, '#f0f0f0']]);
			onRight(context, start - wide * 0.04, start + wide * 0.34, foot - 0.064, foot - 0.004, '#ffffff');
			write(context, prices[index], Math.round(shelf.x + 48 * (at - 0.02)), foot - 0.014, '#c03028');
		}
	}
	for (const edge of [from, to - 0.006])
		onRight(context, edge, edge + 0.006, 0.04, 0.75, '#909aa8');
	polygon(context, [...right(from), ...right(to), right(to)[0], right(to)[1] + 16, right(from)[0], right(from)[1] + 16], fade(shelf.color, 0.14));
}

//"Dark Force" in a lit frame: the helmet, and the price of the pre-order on a band
function paintPoster(context) {
	onRight(context, 0.72, 0.78, 0.885, 0.9, '#f8f8e0');
	onRight(context, 0.695, 0.805, 0.49, 0.87, '#b0b8c4');
	onRight(context, 0.7, 0.8, 0.5, 0.86, '#101018');
	onRight(context, 0.72, 0.78, 0.6, 0.74, '#701818');
	onRight(context, 0.735, 0.765, 0.61, 0.72, '#08080c');
	onRight(context, 0.742, 0.758, 0.67, 0.685, '#ff4030');
	onRight(context, 0.7, 0.8, 0.5, 0.58, '#c03028');
	write(context, 'DARK', 247, 0.85, '#f0f0f0');
	write(context, 'FORCE', 245, 0.805, '#f0f0f0');
	write(context, '1990', 247, 0.566, '#ffffff');
}

//the computer with the demo, on its desk under the poster; its screen is painted in paintLife
function paintDemo(context) {
	onRight(context, 0.665, 0.755, 0, 0.2, '#d8d4d0', '#ccc8c4', 0.3);
	onRight(context, 0.66, 0.76, 0.2, 0.215, '#f0ece8');
	onRight(context, 0.675, 0.745, 0.215, 0.25, '#c8c4b8');
	onRight(context, 0.68, 0.74, 0.25, 0.41, '#c8c4b8');
	onRight(context, 0.725, 0.735, 0.225, 0.235, '#60e060');
	onRight(context, 0.685, 0.735, 0.08, 0.14, '#ffffff');
	onRight(context, 0.695, 0.725, 0.1, 0.115, '#c03028');
}

//the rope in front of the demo, between two chrome posts
function paintRope(context) {
	for (const x of [232, 250]) {
		rect(context, x, 139, 2, 19, '#b0b8c4');
		rect(context, x - 1, 137, 4, 2, '#e0e4ec');
		rect(context, x - 2, 157, 6, 2, '#808894');
	}
	rect(context, 234, 141, 4, 1, '#c03028');
	rect(context, 238, 142, 3, 1, '#c03028');
	rect(context, 241, 143, 3, 1, '#c03028');
	rect(context, 244, 142, 3, 1, '#c03028');
	rect(context, 247, 141, 3, 1, '#c03028');
}

//the counter: gift wrap on a roll, the forms for pre-orders, a card terminal and a till as big as a computer
function paintCounter(context) {
	rect(context, 254, 140, 66, 20, '#e4e0dc');
	rect(context, 254, 157, 66, 3, '#909aa8');
	rect(context, 252, 138, 68, 3, '#30343c');
	rect(context, 252, 138, 68, 1, '#606874');
	smallLettering(context, 'VISION', 262, 147, '#2050a0');
	rect(context, 256, 131, 1, 7, '#909aa8');
	rect(context, 265, 131, 1, 7, '#909aa8');
	rect(context, 257, 130, 8, 5, '#c03028');
	rect(context, 257, 131, 8, 1, '#f8d040');
	rect(context, 258, 135, 6, 3, '#d84840');
	rect(context, 268, 135, 8, 3, '#f8f8f8');
	rect(context, 268, 137, 8, 1, '#c0c0c8');
	rect(context, 269, 135, 5, 1, '#2050a0');
	rect(context, 300, 133, 4, 5, '#30343c');
	rect(context, 301, 134, 2, 1, '#60e060');
	rect(context, 304, 114, 16, 24, '#d8d0c0');
	rect(context, 304, 114, 16, 1, '#f0e8d8');
	rect(context, 306, 117, 12, 8, '#1c2c1c');
	rect(context, 308, 119, 7, 1, '#60e060');
	rect(context, 308, 121, 5, 1, '#60e060');
	for (const y of [128, 131])
		rect(context, 306, y, 12, 2, '#a8a090');
	rect(context, 304, 135, 16, 3, '#b0a898');
}

//the demo that plays by itself, a glint on the wrap of one game after another, and a tram that passes behind the glass door
function paintLife(context, time) {
	const lit = Math.floor(time / 1300) % shelves.length,
		tram = time % tramEvery / 4000 * 1.7 - 0.5,
		from = Math.max(0.33, tram),
		to = Math.min(0.72, tram + 0.45);

	onRight(context, 0.688, 0.732, 0.27, 0.39, '#101830');
	for (let line = 0; line < 3; line++) {
		const up = 0.275 + (line / 3 + time / 2400) % 1 * 0.05;
		onRight(context, 0.688, 0.732, up, up + 0.008, '#38a878');
	}
	onRight(context, 0.703 + Math.sin(time / 500) * 0.008, 0.717 + Math.sin(time / 500) * 0.008, 0.345, 0.365, '#f8e060');

	if (time % 1300 < 300) {
		const [x, y] = right(along(shelves[lit].x + 17), levels[1] + 0.15).map(Math.round);
		rect(context, x - 1, y, 3, 1, '#ffffff');
		rect(context, x, y - 1, 1, 3, '#ffffff');
	}

	if (to > from) {
		onLeft(context, from, to, 0.1, 0.24, '#c03028');
		onLeft(context, from, to, 0.24, 0.36, '#f0e8d0');
		onLeft(context, from, to, 0.27, 0.33, '#48587a');
	}
	onLeft(context, 0.515, 0.535, 0.03, 0.57, '#c8ccd4');
	onLeft(context, 0.48, 0.5, 0.22, 0.36, '#f4f4f8');
}
