import { clamp } from '../engine/canvas.js';
import { ellipse, fade, finish, glow, polygon, rect, track } from '../engine/paint.js';
import { measureText } from '../engine/text.js';
import { lettering } from './view.js';

//What the journeys over an old map share, the train between Prague and Brno and the flights: how far the journey has got,
//the marks printed on the map, its worn paper, and the red line that creeps from city to city.
export const ink = '#3a2a1c';

const red = '#d01818';

//the leg of the journey under way: how far along the line it starts and ends (0-1), when it started and how long it takes,
//how it changes its speed (a function of the part of the time, nothing at full speed), and how long a train had been rolling before it.
//It only places what is painted, so it is not kept in the saved game
let leg = start(0);

//puts the journey back at its start, before its map fades in
export function setOut(g) {
	leg = start(g.time);
}

function start(since) {
	return { from: 0, to: 0, since, ms: 1, rolled: 0 };
}

//goes on from where it is now
export function ride(g, to, ms, speed) {
	leg = { from: progressAt(g.time), to, since: g.time, ms, speed, rolled: rolledAt(g.time) };
}

function legPart(time) {
	return clamp((time - leg.since) / leg.ms, 0, 1);
}

export function progressAt(time) {
	const part = legPart(time);
	return leg.from + (leg.to - leg.from) * (leg.speed?.(part) ?? part);
}

//how long a train would have been rolling at full speed to get where it is, for its wheels and what goes by; at full speed it rolls on
//after the end of the leg too
export function rolledAt(time) {
	return leg.rolled + (leg.speed ? leg.speed(legPart(time)) * leg.ms / 2 : time - leg.since);
}

//a little hill as on old maps, lit from the left
export function paintHill(context, x, y, size) {
	polygon(context, [x - size, y, x, y - size, x + size + 1, y], '#dcbc84');
	polygon(context, [x, y - size, x + size + 1, y, x + 1, y], '#a47c50');
	track(context, [[x - size, y], [x, y - size]], '#b48c5c', 1);
}

export function paintTown(context, x, y, size) {
	rect(context, x - size - 1, y - size - 1, size * 2 + 2, size * 2 + 2, ink);
	rect(context, x - size, y - size, size * 2, size * 2, '#f8f0d8');
}

//the name of a land in letters far from each other
export function spaced(context, text, x, y, step) {
	[...text].forEach((letter, index) => lettering(context, letter, x + index * step, y, '#a8885c'));
}

export function paintCompass(context, x, y) {
	ellipse(context, x, y, 12, 12, '#a8885c');
	ellipse(context, x, y, 11, 11, '#ecdcae');
	for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
		polygon(context, [x + dx * 15, y + dy * 15, x + dy * 3, y + dx * 3, x, y], '#7a5838');
		polygon(context, [x + dx * 15, y + dy * 15, x - dy * 3, y - dx * 3, x, y], '#f8ecc8');
	}

	lettering(context, 'N', x - 2, y - 24, '#7a5838');
}

//the folds of the paper, stains, and the printed edge with its degrees, over everything else on the map
export function paintPaper(context, width, height) {
	for (const x of [107, 213]) {
		rect(context, x, 0, 1, height, fade(ink, 0.16));
		rect(context, x + 1, 0, 1, height, fade('#fff8e0', 0.35));
	}

	rect(context, 0, 100, width, 1, fade(ink, 0.16));
	rect(context, 0, 101, width, 1, fade('#fff8e0', 0.35));
	glow(context, 292, 60, 26, 20, '#a87c48', 0.3, 5);
	glow(context, 40, 178, 40, 24, '#a87c48', 0.3, 5);
	paintEdge(context, width, height);
	finish(context, width, height, { light: '#fce8b8', shade: '#4a3020', tone: 0.15, vignette: 0.45, colors: 192 });
}

function paintEdge(context, width, height) {
	rect(context, 0, 0, width, 5, '#ecdcb4');
	rect(context, 0, height - 5, width, 5, '#ecdcb4');
	rect(context, 0, 0, 5, height, '#ecdcb4');
	rect(context, width - 5, 0, 5, height, '#ecdcb4');
	for (let x = 5; x < width - 5; x += 20) {
		rect(context, x, 2, 10, 2, ink);
		rect(context, x, height - 4, 10, 2, ink);
	}

	for (let y = 5; y < height - 5; y += 20) {
		rect(context, 2, y, 2, 10, ink);
		rect(context, width - 4, y, 2, 10, ink);
	}

	rect(context, 4, 4, width - 8, 1, ink);
	rect(context, 4, height - 5, width - 8, 1, ink);
	rect(context, 4, 4, 1, height - 8, ink);
	rect(context, width - 5, 4, 1, height - 8, ink);
}

//the red line with its shadow, as far as the journey has got, and its blinking head. Along gives the point of the screen so far (0-1)
//along the whole way, and every city is [name, point, side], see paintCity
export function paintRoute(context, time, along, cities) {
	const progress = progressAt(time),
		[headX, headY] = along(progress).map(Math.round),
		size = Math.floor(time / 200) % 2 + 2;

	for (const [shift, color] of [[1, fade(ink, 0.25)], [0, red]]) {
		for (let part = 0; part <= progress; part += 0.004) {
			const [x, y] = along(part);
			rect(context, Math.round(x) - 1 + shift, Math.round(y) - 1 + shift, 2, 2, color);
		}
	}

	for (const city of cities) {
		paintTown(context, ...city[1], 2);
		paintCity(context, ...city);
	}

	ellipse(context, headX, headY, size + 1, size + 1, '#5c0808');
	ellipse(context, headX, headY, size, size, '#f03020');
	rect(context, headX - 1, headY - 1, 1, 1, '#ffc0a0');
}

//the name of a city on a plate to the left (-1) or right (1) of it
function paintCity(context, name, [x, y], side) {
	const wide = measureText(name) + 5,
		left = side < 0 ? x - 7 - wide : x + 7;

	rect(context, left + 1, y - 4, wide, 10, fade(ink, 0.4));
	rect(context, left, y - 5, wide, 10, '#f8f0d8');
	rect(context, left, y + 4, wide, 1, '#b8a880');
	lettering(context, name, left + 3, y - 4, ink);
}
