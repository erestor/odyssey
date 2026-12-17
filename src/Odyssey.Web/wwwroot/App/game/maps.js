import { polygon, rect, seeded, track } from '../engine/paint.js';
import { lettering } from './view.js';

//What the maps of the cities share: a view of the city from above in a display case, with the lines of its transport drawn on the glass.
//A line is { color, stations }, the stations being points of the screen.

//a destination with a picture, a look line and the screen it leads to
export function destination({ id, name, x, y, picture, visible, look, exit }) {
	return {
		id,
		name,
		x,
		y,
		width: 20,
		height: 16,
		picture,
		visible,
		look: g => g.say(look),
		exit
	};
}

export function paintStation(context) {
	rect(context, 0, 2, 24, 12, '#d8c8a8');
	rect(context, 0, 0, 24, 3, '#6a4030');
	rect(context, 4, 6, 4, 8, '#3a3a5a');
	rect(context, 16, 6, 4, 8, '#3a3a5a');
}

//a shop with its sign in the given color
export function paintShop(context, color) {
	rect(context, 2, 4, 16, 12, '#d8c8a8');
	rect(context, 3, 5, 14, 3, color);
	rect(context, 7, 10, 6, 6, '#3a3a4a');
}

//the point so far (0-1) along a line through the points
export function pointAt(points, part) {
	const lengths = points.slice(1).map((point, index) => Math.hypot(point[0] - points[index][0], point[1] - points[index][1]));
	let left = part * lengths.reduce((sum, length) => sum + length, 0);
	for (let index = 0; index < lengths.length; index++) {
		if (left <= lengths[index]) {
			return [points[index][0] + (points[index + 1][0] - points[index][0]) * left / lengths[index],
				points[index][1] + (points[index + 1][1] - points[index][1]) * left / lengths[index]];
		}

		left -= lengths[index];
	}

	return points[points.length - 1];
}

//blocks of flats scattered over the estates, each estate given as left, top, width, height and the number of its blocks
export function paintEstates(context, estates, seed) {
	const random = seeded(seed);
	for (const [left, top, wide, tall, blocks] of estates) {
		for (let block = 0; block < blocks; block++) {
			const x = Math.floor(left + random() * wide),
				y = Math.floor(top + random() * tall);

			rect(context, x, y, 5, 2, '#b0b0a8');
			rect(context, x, y + 2, 5, 1, '#8a8a84');
		}
	}
}

//the old roofs of a town, scattered over a rectangle
export function paintRoofs(context, left, top, wide, tall, roofs, seed) {
	const random = seeded(seed);
	for (let roof = 0; roof < roofs; roof++) {
		const x = Math.floor(left + random() * wide),
			y = Math.floor(top + random() * tall);

		rect(context, x, y, 3, 2, '#b06040');
		rect(context, x, y + 2, 3, 1, '#e8d8b0');
	}
}

//the glass of the case over the view: a haze and the reflections of the lights
export function paintCase(context, width, height) {
	rect(context, 0, 0, width, height, '#e8f0f829');
	polygon(context, [200, 0, 236, 0, 116, 200, 80, 200], '#ffffff1a');
	polygon(context, [250, 0, 258, 0, 138, 200, 130, 200], '#ffffff1a');
}

//the lines drawn on the glass with their stations, and the name of each line (one character) in its colour beyond both its ends
export function paintLines(context, lines, names) {
	for (const line of lines)
		track(context, line.stations, line.color, 2);

	for (const line of lines) {
		for (const [x, y] of line.stations) {
			rect(context, x - 2, y - 2, 4, 4, '#2a2a2a');
			rect(context, x - 1, y - 1, 2, 2, '#f0f0f0');
		}
	}

	for (let index = 0; index < lines.length; index++) {
		const stations = lines[index].stations;
		paintEnd(context, stations[0], stations[1], lines[index].color, names[index]);
		paintEnd(context, stations[stations.length - 1], stations[stations.length - 2], lines[index].color, names[index]);
	}
}

//the legend of a map: its title over the colours and names of the lines
export function paintLegend(context, x, y, title, lines, names) {
	rect(context, x - 1, y - 1, 68, 24, '#5a4030');
	rect(context, x, y, 66, 22, '#f0e8d0');
	lettering(context, title, x + 4, y + 2, '#3a2a1c');
	for (let index = 0; index < lines.length; index++) {
		rect(context, x + 4 + index * 21, y + 15, 8, 2, lines[index].color);
		lettering(context, names[index], x + 14 + index * 21, y + 12, '#3a2a1c');
	}
}

//the wooden frame of the case
export function paintFrame(context, width, height) {
	rect(context, 0, 0, width, 3, '#5a4030');
	rect(context, 0, height - 3, width, 3, '#5a4030');
	rect(context, 0, 0, 3, height, '#5a4030');
	rect(context, width - 3, 0, 3, height, '#5a4030');
	rect(context, 3, 3, width - 6, 1, '#3a2a1c');
	rect(context, 3, 3, 1, height - 6, '#3a2a1c');
}

//a blinking frame round the place of a map the player has come from; the place may be missing
export function paintHere(context, time, place) {
	if (!place || Math.floor(time / 400) % 2)
		return;

	rect(context, place.x - 3, place.y - 3, place.width + 6, 1, '#e02020');
	rect(context, place.x - 3, place.y + place.height + 2, place.width + 6, 1, '#e02020');
	rect(context, place.x - 3, place.y - 3, 1, place.height + 6, '#e02020');
	rect(context, place.x + place.width + 2, place.y - 3, 1, place.height + 6, '#e02020');
}

function paintEnd(context, [x, y], [nextX, nextY], color, name) {
	const length = Math.hypot(x - nextX, y - nextY),
		centerX = Math.round(x + (x - nextX) / length * 9),
		centerY = Math.round(y + (y - nextY) / length * 9);

	rect(context, centerX - 4, centerY - 5, 8, 10, color);
	lettering(context, name, centerX - 2, centerY - 4, '#ffffff');
}
