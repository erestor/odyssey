import { getGlyph } from '../engine/font.js';
import { ellipse, fade, polygon, rect, track } from '../engine/paint.js';
import { paintPerson } from './people.js';
import { lettering, paintOn as on } from './view.js';

//The front of the Video-Boss rental on Minská. The street gives the place it is painted on: the front as a surface, a point so far out of it
//over the pavement (out) and how big things are there (size), all by how far along the front they are (0-1).

const films = ['#4868c8', '#e8a030', '#f0f0e0', '#c83828', '#38a878'],
	posters = [0.66, 0.745, 0.83],
	//the sign, and its first O, which is a reel
	sign = 'VIDEO-BOSS',
	reel = sign.indexOf('O'),
	reelSize = 13,
	boy = {
		coat: '#d0a030',
		pants: '#3c4c6c',
		shoes: '#e8e8e8',
		hair: '#4c3020',
		build: 'child',
		backpack: '#c03838',
		poses: { presses: { away: true, hands: [[0.6, 13], [15.4, 13]] } }
	},
	//cut out of cardboard
	hero = {
		coat: '#c89068',
		pants: '#3c4c2c',
		skin: '#d8a078',
		hair: '#3a2418',
		build: 'large',
		top: 'tee',
		poses: { aims: { hands: [[3, 25], [14, 21]], paint: ({ line }) => line([[8, 21], [21, 19.4]], '#18181c', 2) } },
		wear: context => rect(context, 3.6, 1.6, 8.8, 1.6, '#d02020')
	},
	replicant = {
		coat: '#0c1418',
		skin: '#b89078',
		hair: '#181818',
		top: 'coat',
		wear: context => {
			rect(context, 4, 5, 8, 2.6, '#000000');
			rect(context, 5, 5.4, 2, 0.8, '#40e0d0');
		}
	};

//there is nothing to rent before Bob names Fuk
export const isRentalOpen = g => g.flag('knowsFuk');

//the shop front with the lit box of its sign, a window on each side of the door, and the rack before it; the reel that stands for the
//O is painted in paintRentalLife
export function paintRental(context, rental) {
	const { front } = rental;
	on(context, front, 0, 1, 0, 1, '#34384c');
	on(context, front, 0, 1, 0, 0.1, '#24283a');
	for (const along of [0, 0.96])
		on(context, front, along, along + 0.04, 0, 1, '#444a62');

	on(context, front, 0.02, 0.98, 0.765, 0.965, '#181828');
	on(context, front, 0.03, 0.97, 0.78, 0.95, '#b82830');
	on(context, front, 0.03, 0.97, 0.935, 0.95, '#e86058');
	for (const [index, { letter, x, y, slope }] of placeLetters(front, sign, 0.05, 0.95, 0.94, 2).entries()) {
		if (index === reel)
			continue;

		lettering(context, letter, x + 1, y + 1 - x * slope, '#601018', slope, 2);
		lettering(context, letter, x, y - x * slope, '#fff0a0', slope, 2);
	}
	paintWindow(context, rental);
	paintPosters(context, rental);
	paintDoor(context, rental);
	paintRack(context, rental);
}

//where the letters of a text go that fills the front between two places along it: the top left corner of each on the line at the given
//height, with the same gaps between all, and how far the line drops for each pixel across
function placeLetters(front, text, from, to, up, size) {
	const [left, top] = front(from, up),
		[right, end] = front(to, up),
		slope = (end - top) / (right - left),
		widths = [...text].map((letter, index) => size > 1 && index === reel ? reelSize : getGlyph(letter).width * size),
		gap = (right - left - widths.reduce((sum, width) => sum + width)) / (text.length - 1);

	let at = left;
	return [...text].map((letter, index) => {
		const x = Math.round(at);
		at += widths[index] + gap;
		return { letter, x, y: top + (x - left) * slope, slope };
	});
}

//the left window: a television, stacks of cassettes and a cardboard hero
function paintWindow(context, { front }) {
	on(context, front, 0.07, 0.37, 0.145, 0.635, '#1c1e2c');
	on(context, front, 0.08, 0.36, 0.16, 0.62, '#28304a', '#303a58', 0.3);
	on(context, front, 0.08, 0.36, 0.16, 0.2, '#584838');
	for (const [index, color] of films.entries()) {
		on(context, front, 0.09, 0.15, 0.2 + index * 0.025, 0.22 + index * 0.025, color);
		on(context, front, 0.1, 0.14, 0.205 + index * 0.025, 0.215 + index * 0.025, '#181820');
	}
	for (const [index, color] of films.slice(1, 4).entries())
		on(context, front, 0.215 + index * 0.014, 0.225 + index * 0.014, 0.52, 0.6, color);
	on(context, front, 0.19, 0.24, 0.2, 0.25, '#3c3c44');
	on(context, front, 0.165, 0.265, 0.24, 0.5, '#18181c');

	//the hero, cut out of cardboard
	on(context, front, 0.283, 0.349, 0.2, 0.55, '#e8e0d0');
	const [heroX, heroY] = front(0.316, 0.2),
		[, heroTop] = front(0.316, 0.545);

	paintPerson(context, heroX, heroY, heroY - heroTop, hero, { pose: 'aims' });
	on(context, front, 0.1, 0.115, 0.3, 0.6, '#ffffff20');
	on(context, front, 0.125, 0.132, 0.3, 0.6, '#ffffff20');
}

//the posters in the right window: an explosion, spaceships and a man in sunglasses in the rain
function paintPosters(context, { front }) {
	//a part of a poster, given in parts of its width and height from its top left corner
	const part = (poster, left, top, wide, tall, color) => on(context, front, posters[poster] + left * 0.07, posters[poster] + (left + wide) * 0.07,
		0.59 - (top + tall) * 0.4, 0.59 - top * 0.4, color);

	on(context, front, 0.63, 0.93, 0.145, 0.635, '#1c1e2c');
	on(context, front, 0.64, 0.92, 0.16, 0.62, '#28304a');
	for (const [poster, color] of ['#7a1810', '#101838', '#102830'].entries())
		part(poster, 0, 0, 1, 1, color);

	part(0, 0.1, 0.06, 0.5, 0.12, '#3a1410');
	part(0, 0.15, 0.15, 0.7, 0.45, '#e86820');
	part(0, 0.28, 0.22, 0.44, 0.3, '#f8c030');
	part(0, 0.4, 0.28, 0.2, 0.16, '#fff8c0');
	part(0, 0, 0.7, 1, 0.3, '#281010');
	part(0, 0.44, 0.6, 0.14, 0.22, '#080808');
	part(0, 0.46, 0.54, 0.1, 0.06, '#080808');

	for (const [left, top] of [[0.2, 0.08], [0.42, 0.2], [0.8, 0.32], [0.1, 0.56], [0.7, 0.74], [0.35, 0.78]])
		part(1, left, top, 0.06, 0.02, '#ffffff');
	part(1, 0.55, 0.1, 0.35, 0.14, '#c06838');
	part(1, 0.55, 0.19, 0.35, 0.05, '#8c4428');
	part(1, 0.12, 0.4, 0.6, 0.06, '#b8c0c8');
	part(1, 0.27, 0.36, 0.3, 0.04, '#d8e0e8');
	part(1, 0.04, 0.42, 0.08, 0.02, '#60c0ff');
	part(1, 0.6, 0.62, 0.3, 0.03, '#909aa8');
	part(1, 0.3, 0.52, 0.3, 0.012, '#ff4040');

	part(2, 0.06, 0.08, 0.28, 0.03, '#ff40a0');
	part(2, 0.68, 0.15, 0.24, 0.03, '#40e0d0');
	const [starX, starLow] = front(posters[2] + 0.035, 0.246),
		[, starTop] = front(posters[2] + 0.035, 0.49);

	paintPerson(context, starX, starTop + (starLow - starTop) * 2.4, (starLow - starTop) * 2.4, replicant, { low: starLow });
	for (let drop = 0; drop < 7; drop++)
		part(2, 0.06 + drop * 0.135, drop * 37 % 70 / 100, 0.02, 0.14, '#8ab0c0a0');

	for (const [poster, color] of ['#f8c030', '#60c0ff', '#ff40a0'].entries())
		part(poster, 0.15, 0.9, 0.7, 0.05, color);
}

//the door: a sticker and the opening hours on the glass, a slot for returned cassettes, a mat, and the dark pane over it for the neon
function paintDoor(context, { front, out }) {
	on(context, front, 0.42, 0.58, 0, 0.02, '#a8a498');
	on(context, front, 0.43, 0.57, 0, 0.62, '#1c1e2c');
	on(context, front, 0.44, 0.56, 0.015, 0.605, '#6c3428');
	on(context, front, 0.455, 0.545, 0.23, 0.58, '#3c4e6c', '#465a7a', 0.3);
	on(context, front, 0.47, 0.53, 0.48, 0.55, '#f0f0e8');
	on(context, front, 0.478, 0.522, 0.505, 0.522, '#c03030');
	on(context, front, 0.475, 0.525, 0.33, 0.43, '#e8e0c0');
	for (const up of [0.348, 0.372, 0.396])
		on(context, front, 0.485, 0.515, up, up + 0.01, '#3a3a40');

	on(context, front, 0.47, 0.53, 0.12, 0.17, '#c8a848');
	on(context, front, 0.478, 0.522, 0.138, 0.15, '#18181c');
	on(context, front, 0.537, 0.547, 0.26, 0.34, '#c8a848');
	on(context, front, 0.38, 0.62, 0.64, 0.75, '#141422');
	polygon(context, [...out(0.44, 2), ...out(0.56, 2), ...out(0.56, 14), ...out(0.44, 14)], '#6a2a24');
	polygon(context, [...out(0.45, 4), ...out(0.55, 4), ...out(0.55, 12), ...out(0.45, 12)], '#84382c');
}

//while the rental is closed: no light behind the glass of the door, and a yellowed note on it
export function paintClosedNote(context, { front }) {
	on(context, front, 0.455, 0.545, 0.23, 0.58, fade('#0a0c1c', 0.5));
	on(context, front, 0.465, 0.535, 0.41, 0.52, '#e8d898');
	for (const up of [0.44, 0.475])
		on(context, front, 0.475, 0.525, up, up + 0.013, '#5c4c30');
}

//the rack of bargain cassettes between the door and the right window
function paintRack(context, { out }) {
	const face = (from, to, low, high, color) => polygon(context, [...out(from, 12, low), ...out(to, 12, low), ...out(to, 12, high), ...out(from, 12, high)],
		color);

	polygon(context, [...out(0.635, 2, 0), ...out(0.635, 2, 32), ...out(0.635, 12, 32), ...out(0.635, 12, 0)], '#5c626c');
	polygon(context, [...out(0.695, 2, 0), ...out(0.695, 2, 32), ...out(0.695, 12, 32), ...out(0.695, 12, 0)], '#2c3038');
	face(0.635, 0.695, 0, 26, '#40444c');
	face(0.635, 0.695, 26, 34, '#f8e040');
	face(0.645, 0.685, 29, 31, '#c03028');
	for (const [row, color] of films.slice(0, 4).entries()) {
		face(0.64, 0.663, 20 - row * 6, 25 - row * 6, color);
		face(0.667, 0.69, 20 - row * 6, 25 - row * 6, films[row + 1]);
	}
}

//a bicycle that leans on a house, given by a point so far along it and so high, and by how big things are there
export function paintBicycle(context, at, size) {
	const [back, hub, saddle, bars, fore] = [at(0, 9), at(0.37, 9), at(0.23, 23), at(0.83, 23), at(1, 9)],
		handle = at(0.81, 28).map(Math.round),
		radius = Math.round(9 * size);

	for (const [x, y] of [back, fore].map(point => point.map(Math.round))) {
		context.save();
		context.beginPath();
		context.rect(x - radius - 1, y - radius - 1, 2 * radius + 3, 2 * radius + 3);
		context.ellipse(x + 0.5, y + 0.5, radius - 1.5, radius - 1.5, 0, 0, Math.PI * 2, true);
		context.clip();
		ellipse(context, x, y, radius, radius, '#18181c');
		context.restore();
		rect(context, x, y, 1, 1, '#a0a4a8');
	}

	track(context, [back, saddle, bars, fore], '#c83828', 1);
	track(context, [back, hub, saddle], '#c83828', 1);
	track(context, [hub, bars], '#c83828', 1);
	track(context, [bars, handle], '#a0a4a8', 1);
	rect(context, Math.round(saddle[0]) - 3, Math.round(saddle[1]) - 2, 7, 2, '#18181c');
	rect(context, handle[0] - 2, handle[1], 5, 1, '#18181c');
}

//the film on the television and its light on the pavement, the neon over the door, which drops a letter now and then and is off
//while the rental is closed, and the turning reel
export function paintRentalLife(context, time, g, { front, out }) {
	const film = films[Math.floor(time / 1400) % films.length],
		dark = time % 9000 < 700 && Math.floor(time / 60) % 2 ? Math.floor(time / 9000) % 4 : -1,
		reelX = placeLetters(front, sign, 0.05, 0.95, 0.94, 2)[reel].x + (reelSize - 1) / 2,
		reelY = Math.round(placeLetters(front, sign, 0.05, 0.95, 0.865, 2)[reel].y);

	on(context, front, 0.175, 0.255, 0.27, 0.47, film);
	on(context, front, 0.185 + Math.floor(time / 250) % 4 * 0.012, 0.21 + Math.floor(time / 250) % 4 * 0.012, 0.3, 0.4, '#ffffff60');
	on(context, front, 0.175, 0.255, 0.27 + time / 2000 % 1 * 0.19, 0.28 + time / 2000 % 1 * 0.19, '#ffffff30');
	polygon(context, [...out(0.12, 1), ...out(0.32, 1), ...out(0.35, 12), ...out(0.09, 12)], fade(film, 0.16));
	//each letter is level, as it is too small to follow the line of the front
	for (const [index, { letter, x, y }] of placeLetters(front, 'OPEN', 0.4, 0.6, 0.735, 1).entries())
		lettering(context, letter, x, y, index === dark || !isRentalOpen(g) ? '#5c2444' : '#ff58b4');

	ellipse(context, reelX, reelY, 6, 6, '#f0d040');
	for (let hole = 0; hole < 3; hole++) {
		const angle = time / 700 + hole * Math.PI * 2 / 3;
		rect(context, Math.round(reelX + Math.cos(angle) * 4) - 1, Math.round(reelY + Math.sin(angle) * 4) - 1, 2, 2, '#b82830');
	}
	rect(context, reelX - 1, reelY - 1, 2, 2, '#181828');
}

//the boy with his nose on the glass, who now and then stands on his toes
export function paintBoy(context, time, { out, size }) {
	const [x, y] = out(0.2, 8).map(Math.round);
	paintPerson(context, x, time % 5000 < 700 ? y - 1 : y, Math.round(37 * size(0.2, 8)), boy, { dir: 'N', pose: 'presses' });
}
