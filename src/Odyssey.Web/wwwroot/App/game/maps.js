import { logicalWidth } from '../engine/config.js';
import { ellipse, fade, glow, paintDots, polygon, rect, seeded, track } from '../engine/paint.js';
import { measureText } from '../engine/text.js';
import en from './translations/en.js';
import { lettering } from './view.js';

//What the maps of the cities share: a picture map of the city in a display case, with the lines of its transport drawn on the glass.
//A line is { color, stations, path }, the stations being points of the screen and the path all the points it runs through with its ends at
//the first and the last station; without a path it runs straight from station to station.
//The lamp over the case shines from the upper left, so what stands up out of the map, and what is drawn on the glass, casts its shadow
//down and to the right.

const ink = '#20180c', //the colour of those shadows
	iconWide = 26,
	iconTall = 20,
	plateTall = 10,
	arrow = [
		'ooooooooo...',
		'ollllllo....',
		'olrrrro.....',
		'olrrro......',
		'olrrrro.....',
		'olrorrro....',
		'olo.orrro...',
		'oo...orrdo..',
		'o.....ordo..',
		'.......oo...'
	],
	grounds = { old: '#bcae8e', town: '#bab092', works: '#aca48e', villas: '#a2ac6c', estate: '#aab274' },
	fieldColors = ['#b4b070', '#a2ac66', '#c0b676', '#98a660', '#aca468', '#a8b06c'],
	treeColors = ['#4e7a3a', '#5c8a40', '#6a9648', '#547e36'],
	//The houses of each part of a city: how wide one is at least and by how much more at most, how tall its wall and its roof,
	//how much of the part is built up, the gap to the next house at least and by how much more at most, and the colours.
	fabrics = {
		old: {
			wide: [3, 3], wall: 3, roof: 2, built: 0.97, gap: [0, 2], trees: 0,
			roofs: ['#b4583a', '#c06a44', '#a84e34', '#c87a50', '#9c4830', '#b86040'],
			walls: ['#ecdcb4', '#e0cc9c', '#f0e4c4', '#e4d0a8']
		},
		town: {
			wide: [6, 7], wall: 3, roof: 2, built: 0.94, gap: [1, 2], trees: 0.3,
			roofs: ['#8c5a44', '#7a6658', '#9a7050', '#6c6660', '#a8644a', '#84786a', '#946048'],
			walls: ['#d8c8a0', '#c8b890', '#d0c0a8', '#c4b49c', '#dcd0b0', '#ccb898']
		},
		villas: {
			wide: [3, 2], wall: 2, roof: 2, built: 0.7, gap: [1, 3], trees: 0.6,
			roofs: ['#a8503a', '#8a4a3a', '#b46a48', '#7a5a4a'],
			walls: ['#f0e8d8', '#e8dcc0', '#f4ecd4']
		},
		estate: {
			wide: [5, 4], wall: 7, roof: 1, built: 0.36, gap: [4, 4], trees: 0.5,
			roofs: ['#dcdcd4', '#d0d0c8'],
			walls: ['#c4c4bc', '#b8bcc0', '#ccc8bc', '#bcc0b8']
		},
		works: {
			wide: [8, 6], wall: 3, roof: 2, built: 0.6, gap: [2, 4], trees: 0.1,
			roofs: ['#8a8a88', '#9a9488', '#7c8084', '#a49c8c'],
			walls: ['#b8b0a0', '#a8a498', '#c0b4a0']
		},
		fields: {
			wide: [3, 2], wall: 2, roof: 2, built: 0.035, gap: [4, 6], trees: 0.12,
			roofs: ['#a8503a', '#8a4a3a'],
			walls: ['#f0e8d8', '#e8dcc0']
		}
	};

//A destination: its picture (26x20) stands with its middle at x and its top at y, over a plate with its label.
//The look is a line to say, the place is as wide as its English label; the object takes up the picture and the plate.
export function destination({ x, label, picture, look, ...rest }) {
	const width = Math.max(iconWide, measureText(en[label]) + 6);
	return {
		...rest,
		label,
		x: x - Math.round(width / 2),
		width,
		height: iconTall + plateTall + 1,
		picture: context => {
			context.translate(Math.round(width / 2) - iconWide / 2, 0);
			picture(context);
		},
		look: g => g.say(look)
	};
}

//the labels of the places that show, each on a plate under its picture, in the language of the game; those of the places the player
//is done with are greyed out like their pictures
export function paintLabels(context, g, places) {
	for (const place of places) {
		if (!place.label || place.visible && !place.visible(g))
			continue;

		const done = place.done?.(g),
			text = g.translate(place.label),
			wide = measureText(text) + 5,
			x = place.x + Math.round((place.width - wide) / 2),
			y = place.y + iconTall + 1;

		rect(context, x + 1, y + 1, wide, plateTall, fade(ink, 0.45));
		rect(context, x, y, wide, plateTall, done ? '#c0bcb0' : '#f4ecd4');
		rect(context, x, y + plateTall - 1, wide, 1, done ? '#98948a' : '#b8a880');
		lettering(context, text, x + 3, y + 1, done ? '#78746a' : '#3a2a1c');
	}
}

//The rectangle a place's picture stands on, a little wider than the picture: left, top, width, height. A city keeps it free of houses.
export function plotOf({ x, y, width }) {
	return [x + Math.round(width / 2) - iconWide / 2 - 2, y + 4, iconWide + 5, iconTall - 1];
}

//A building of a picture map seen from the front and a little from the right and above: its front with the left bottom corner
//at x, y, its side running back to the upper right in the shade, its flat roof and its shadow on the ground.
export function paintSolid(context, x, y, wide, tall, deep, wall, roof) {
	paintGroundShadow(context, x, y, wide, deep);
	polygon(context, [x + wide, y, x + wide + deep, y - deep, x + wide + deep, y - deep - tall, x + wide, y - tall], wall);
	polygon(context, [x + wide, y, x + wide + deep, y - deep, x + wide + deep, y - deep - tall, x + wide, y - tall], fade(ink, 0.35));
	polygon(context, [x, y - tall, x + deep, y - tall - deep, x + wide + deep, y - tall - deep, x + wide, y - tall], roof);
	rect(context, x, y - tall, wide, tall, wall);
	rect(context, x, y - tall, wide, 1, fade('#fff8e0', 0.5));
}

//the same with a gable to the front and the ridge of its roof running back; rise is the height of the gable
export function paintGabled(context, x, y, wide, tall, deep, rise, wall, roof) {
	const ridge = x + Math.floor(wide / 2);
	paintGroundShadow(context, x, y, wide, deep);
	polygon(context, [x + wide, y, x + wide + deep, y - deep, x + wide + deep, y - deep - tall, x + wide, y - tall], wall);
	polygon(context, [x + wide, y, x + wide + deep, y - deep, x + wide + deep, y - deep - tall, x + wide, y - tall], fade(ink, 0.35));
	polygon(context, [ridge, y - tall - rise, ridge + deep, y - tall - rise - deep, x + wide + deep + 1, y - tall - deep, x + wide + 1, y - tall],
		roof);
	polygon(context, [x, y - tall, ridge, y - tall - rise, x + wide, y - tall], wall);
	track(context, [[x - 1, y - tall], [ridge, y - tall - rise - 1]], roof, 1);
	track(context, [[ridge, y - tall - rise - 1], [x + wide, y - tall]], roof, 1);
	rect(context, x, y - tall, wide, tall, wall);
}

//windows in rows on a front, each of the given width and height, columns and rows apart by the steps
export function paintWindows(context, x, y, columns, rows, [wide, tall], [stepX, stepY], color) {
	for (let row = 0; row < rows; row++) {
		for (let column = 0; column < columns; column++)
			rect(context, x + column * stepX, y + row * stepY, wide, tall, color);
	}
}

//a round tree of a picture map with its shadow, its foot at x, y
export function paintTree(context, x, y, color = treeColors[1]) {
	rect(context, x, y - 1, 3, 2, fade(ink, 0.3));
	rect(context, x - 1, y - 3, 3, 3, color);
	rect(context, x - 1, y - 3, 2, 1, '#9cc070');
}

//the main station of a city, with its hall, its clock and the platforms behind
export function paintStation(context) {
	paintSolid(context, 1, 19, 20, 8, 4, '#dcccaa', '#7a4a38');
	paintGabled(context, 7, 19, 8, 9, 4, 4, '#e8d8b4', '#7a4a38');
	rect(context, 9, 13, 4, 6, '#3a3a5a');
	rect(context, 10, 9, 2, 2, '#f8f8f0');
	paintWindows(context, 2, 13, 2, 1, [2, 4], [3, 0], '#4a5a7a');
	paintWindows(context, 16, 13, 2, 1, [2, 4], [3, 0], '#4a5a7a');
}

//a shop with its sign in the given color and its window
export function paintShop(context, color) {
	paintSolid(context, 3, 19, 17, 10, 4, '#dccca8', '#8a7a68');
	rect(context, 3, 8, 17, 4, color);
	rect(context, 5, 9, 13, 2, fade('#fff8e0', 0.75));
	rect(context, 5, 13, 7, 4, '#b8d8e8');
	rect(context, 5, 13, 7, 1, '#e8f4f8');
	rect(context, 14, 13, 4, 6, '#3a3a4a');
}

//A city on a picture map, seen from the south and from above: rows of houses with their fronts to the viewer, denser and older
//towards the centre, the suburbs with their gardens, the estates of blocks of flats, the factories, and fields and woods beyond.
//The plan: seed; centre [x, y]; old, town and edge, the half-width and half-height of the old town, of the tenements round it
//and of the suburbs; waters, each { points, size }; bridges, each [x1, y1, x2, y2]; greens, the parks and wooded hills, each
//[x, y, halfWidth, halfHeight]; estates and works, rectangles [left, top, width, height] of blocks of flats and of factories;
//avenues and rails, each a line of points; plots, rectangles that stay free of houses.
export function paintCity(context, width, height, plan) {
	const random = seeded(plan.seed),
		[centreX, centreY] = plan.centre,
		within = ([left, top, wide, tall], x, y) => x >= left && x < left + wide && y >= top && y < top + tall,
		wobble = (x, y) => Math.sin(x * 0.11 + plan.seed) * Math.cos(y * 0.13 + plan.seed * 2) * 0.09 + Math.sin(x * 0.05 - y * 0.07) * 0.06,
		ring = ([halfWide, halfTall], x, y) => Math.hypot((x - centreX) / halfWide, (y - centreY) / halfTall) + wobble(x, y);

	//the part of the city a point is in
	function partAt(x, y) {
		if (ring(plan.old, x, y) < 1)
			return 'old';
		if (ring(plan.town, x, y) < 1)
			return 'town';
		if (plan.works.some(area => within(area, x, y)))
			return 'works';
		if (plan.estates.some(area => within(area, x, y)))
			return 'estate';

		return ring(plan.edge, x, y) < 1 ? 'villas' : 'fields';
	}

	//whether a point is taken by water, a park, an avenue or a plot
	function taken(x, y) {
		return plan.plots.some(plot => within(plot, x, y)) ||
			plan.greens.some(([greenX, greenY, halfWide, halfTall]) => Math.hypot((x - greenX) / (halfWide + 1), (y - greenY) / (halfTall + 1)) < 1) ||
			plan.waters.some(({ points, size }) => distanceTo(points, x, y) < size / 2 + 2) ||
			plan.avenues.some(points => distanceTo(points, x, y) < 1.8) || plan.rails.some(points => distanceTo(points, x, y) < 2);
	}

	//the ground: streets and yards in the city, lawns in the suburbs, and a patchwork of fields beyond
	for (let y = 0; y < height; y += 2) {
		for (let x = 0; x < width; x += 2) {
			const part = partAt(x, y),
				strip = Math.floor((x + y * 0.4 + Math.floor(y / 17) * 13) / 27) * 7 + Math.floor(y / 17) * 3;

			rect(context, x, y, 2, 2, grounds[part] ?? fieldColors[strip % fieldColors.length]);
			if (!grounds[part] && (x + y * 2 + strip * 3) % 6 === 0)
				rect(context, x, y, 2, 1, fade('#5a5a30', 0.12));
		}
	}

	for (const points of plan.avenues) {
		track(context, points.map(([x, y]) => [x, y + 1]), fade(ink, 0.18), 2);
		track(context, points, '#e6dec4', 2);
	}

	for (const points of plan.rails) {
		track(context, points, '#6a6660', 1);
		for (let sleeper = 0.01; sleeper < 1; sleeper += 4 / lengthOf(points)) {
			const [x, y] = pointAt(points, sleeper);
			rect(context, Math.round(x), Math.round(y) - 1, 1, 3, '#6a6660');
		}
	}

	for (const green of plan.greens)
		paintGreen(context, ...green, random);

	for (const { points, size } of plan.waters)
		paintRiver(context, points, size);

	for (const [x1, y1, x2, y2] of plan.bridges) {
		track(context, [[x1 + 1, y1 + 1], [x2 + 1, y2 + 1]], fade(ink, 0.4), 2);
		track(context, [[x1, y1], [x2, y2]], '#e8e0c8', 2);
	}

	//the rows of houses from the back to the front, each row with its street below it
	for (let y = 9; y < height - 2; y += 6) {
		let x = 3 + Math.floor(random() * 4);
		while (x < width - 6) {
			const part = partAt(x, y),
				fabric = fabrics[part],
				wide = fabric.wide[0] + Math.floor(random() * fabric.wide[1]),
				base = y + (part === 'old' ? Math.floor(random() * 3) - 1 : 0),
				free = !taken(x - 1, base) && !taken(x + wide, base) && !taken(x + wide / 2, base - fabric.wall - fabric.roof);

			if (free && random() < fabric.built)
				paintHouse(context, x, base, wide, fabric, random);
			else if (free && random() < fabric.trees)
				paintTree(context, x + 1, base, treeColors[Math.floor(random() * treeColors.length)]);

			x += wide + fabric.gap[0] + Math.floor(random() * fabric.gap[1]);
		}
	}
}

//the points of a road round a place, such as the ring round an old town
export function ringRoad(x, y, halfWide, halfTall) {
	return Array.from({ length: 25 }, (_, corner) => [Math.round(x + Math.cos(corner * Math.PI / 12) * halfWide),
		Math.round(y + Math.sin(corner * Math.PI / 12) * halfTall)]);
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

//the length of a line through the points
export function lengthOf(points) {
	return points.slice(1).reduce((sum, [x, y], index) => sum + Math.hypot(x - points[index][0], y - points[index][1]), 0);
}

//the glass of the case over the view: a light haze, the lamp mirrored in it and the reflections of the lights
export function paintCase(context, width, height) {
	rect(context, 0, 0, width, height, '#e8f0f814');
	glow(context, 42, 22, 48, 22, '#fffcf0', 0.6, 12);
	polygon(context, [200, 0, 236, 0, 116, 200, 80, 200], '#ffffff1a');
	polygon(context, [250, 0, 258, 0, 138, 200, 130, 200], '#ffffff1a');
}

//the lines drawn on the glass with their stations, the larger stations where lines meet (interchanges, points of the screen), and the
//name of each line (one character) in its colour beyond both its ends, all of them casting their shadows on the view below
export function paintLines(context, lines, names, interchanges = []) {
	paintGlassShadows(context, lines, interchanges);
	for (const line of lines)
		track(context, line.path ?? line.stations, line.color, 2);

	for (const line of lines) {
		for (const [x, y] of line.stations) {
			rect(context, x - 2, y - 2, 4, 4, '#2a2a2a');
			rect(context, x - 1, y - 1, 2, 2, '#f0f0f0');
		}
	}

	for (const [x, y] of interchanges) {
		rect(context, x - 3, y - 3, 6, 6, '#2a2a2a');
		rect(context, x - 2, y - 2, 4, 4, '#f0f0f0');
	}

	for (let index = 0; index < lines.length; index++) {
		const path = lines[index].path ?? lines[index].stations;
		paintEnd(context, path[0], path[1], lines[index].color, names[index]);
		paintEnd(context, path[path.length - 1], path[path.length - 2], lines[index].color, names[index]);
	}
}

//the legend of a map: its title over the colours and names of the lines
export function paintLegend(context, x, y, title, lines, names) {
	rect(context, x + 1, y + 1, 68, 24, fade(ink, 0.35));
	rect(context, x - 1, y - 1, 68, 24, '#5a4030');
	rect(context, x, y, 66, 22, '#f0e8d0');
	lettering(context, title, x + 4, y + 2, '#3a2a1c');
	for (let index = 0; index < lines.length; index++) {
		rect(context, x + 4 + index * 21, y + 15, 8, 2, lines[index].color);
		lettering(context, names[index], x + 14 + index * 21, y + 12, '#3a2a1c');
	}
}

//the wooden frame of the case, its outer edges lit at the top and left and its inner edges at the bottom and right,
//and its shadow on the glass
export function paintFrame(context, width, height) {
	rect(context, 0, 0, width, 3, '#5a4030');
	rect(context, 0, height - 3, width, 3, '#5a4030');
	rect(context, 0, 0, 3, height, '#5a4030');
	rect(context, width - 3, 0, 3, height, '#5a4030');
	rect(context, 3, 3, width - 6, 1, '#3a2a1c');
	rect(context, 3, 3, 1, height - 6, '#3a2a1c');
	rect(context, 0, 0, width, 1, '#7a5a40');
	rect(context, 0, 0, 1, height, '#7a5a40');
	rect(context, 0, height - 1, width, 1, '#3a2a1c');
	rect(context, width - 1, 0, 1, height, '#3a2a1c');
	rect(context, 3, height - 3, width - 6, 1, '#7c5c3e');
	rect(context, width - 3, 3, 1, height - 6, '#7c5c3e');
	rect(context, 4, 4, width - 7, 2, fade(ink, 0.22));
	rect(context, 4, 6, 2, height - 10, fade(ink, 0.22));
}

//a red arrow that nudges towards the place of a map the player has come from; the place may be missing. It points at the side of
//the picture, over the label, or at the door of a place without one, and stays inside the frame.
export function paintHere(context, time, place) {
	if (!place)
		return;

	const nudge = Math.round(1 + Math.sin(time / 250)),
		x = Math.min(place.x + Math.round(place.width / 2) + (place.label ? 8 : 0), logicalWidth - 18) + nudge,
		y = place.y + (place.label ? 6 : Math.round(place.height * 0.7)) + nudge;

	paintDots(context, arrow, x + 1, y + 1, { o: fade(ink, 0.35), l: fade(ink, 0.35), r: fade(ink, 0.35), d: fade(ink, 0.35) });
	paintDots(context, arrow, x, y, { o: '#3c0808', l: '#ff8870', r: '#e82020', d: '#a81018' });
}

//one house of a city, its foot at x, y: the roof lit from the left, the wall with its windows when it is tall enough, and its
//shadow to the right; a block of flats shows a window for each flat, a factory may have a chimney
function paintHouse(context, x, y, wide, fabric, random) {
	const roof = fabric.roofs[Math.floor(random() * fabric.roofs.length)],
		wall = fabric.walls[Math.floor(random() * fabric.walls.length)],
		top = y - fabric.wall - fabric.roof;

	rect(context, x + 1, y - fabric.wall + 1, wide + 1, fabric.wall, fade(ink, 0.3));
	rect(context, x, top, wide, fabric.roof, roof);
	rect(context, x, top, wide, 1, fade('#fff0d0', 0.22));
	rect(context, x, y - fabric.wall, wide, fabric.wall, wall);
	rect(context, x + wide - 1, top, 1, fabric.wall + fabric.roof, fade(ink, 0.22));
	if (fabric.wall > 2) {
		for (let row = y - fabric.wall + 1; row < y - 1; row += 2) {
			for (let column = x + 1; column < x + wide - 1; column += 2)
				rect(context, column, row, 1, 1, fade('#2a3a5a', 0.55));
		}
	}

	if (fabric === fabrics.works && random() < 0.4) {
		rect(context, x + 2, top - 5, 2, 5, '#8a5a4a');
		rect(context, x + 2, top - 5, 1, 5, '#b07860');
	}
}

//a park or a wooded hill, lit from the upper left: the slope in shadow, the lit slope and its trees
function paintGreen(context, x, y, halfWide, halfTall, random) {
	ellipse(context, x + 1, y + 1, halfWide, halfTall, '#5a7a40');
	ellipse(context, x, y, halfWide - 1, halfTall - 1, '#7ea052');
	ellipse(context, x - 2, y - 1, Math.max(1, halfWide - 5), Math.max(1, halfTall - 3), '#94b464');
	for (let tree = 0; tree < halfWide * halfTall / 5; tree++) {
		const angle = random() * Math.PI * 2,
			distance = Math.sqrt(random()) * 0.85;

		paintTree(context, Math.round(x + Math.cos(angle) * distance * halfWide), Math.round(y + Math.sin(angle) * distance * halfTall) + 1,
			treeColors[Math.floor(random() * treeColors.length)]);
	}
}

//a river between its embankments, the water lighter towards the lit bank and the lamp glinting on it here and there
function paintRiver(context, points, size) {
	track(context, points, '#e0d8bc', size + 2);
	track(context, points.map(([x, y]) => [x - 1, y - 1]), '#8a8468', size + 1);
	track(context, points, '#4a729e', size);
	track(context, points.map(([x, y]) => [x + 1, y + 1]), '#5882ae', Math.max(1, size - 2));
	track(context, points.map(([x, y]) => [x + 1, y + 1]), '#6a92bc', Math.max(1, size - 4));
	for (let part = 0.02; part < 1; part += 0.045) {
		const [x, y] = pointAt(points, part);
		rect(context, Math.round(x) - 1, Math.round(y), 2, 1, '#a4c4dc');
	}
}

//the shadow on the ground of a building whose front has its left bottom corner at x, y
function paintGroundShadow(context, x, y, wide, deep) {
	polygon(context, [x + 2, y, x + wide, y, x + wide + deep, y - deep, x + wide + deep + 4, y - deep + 2, x + wide + 4, y + 2, x + 2, y + 2],
		fade(ink, 0.35));
}

//how far a point is from a line through the points
function distanceTo(points, x, y) {
	let nearest = Infinity;
	for (let index = 1; index < points.length; index++) {
		const [x1, y1] = points[index - 1],
			[x2, y2] = points[index],
			square = (x2 - x1) ** 2 + (y2 - y1) ** 2,
			part = square ? Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / square)) : 0;

		nearest = Math.min(nearest, Math.hypot(x - x1 - (x2 - x1) * part, y - y1 - (y2 - y1) * part));
	}

	return nearest;
}

//The shadows of the lines, their stations and names on the glass, thrown on the view below: all of it one path filled at once,
//so that where the shadows overlap they do not grow darker.
function paintGlassShadows(context, lines, interchanges) {
	const add = (x, y, width, height) => context.rect(x + 2, y + 2, width, height);
	context.beginPath();
	for (const line of lines) {
		const stations = line.stations,
			path = line.path ?? stations;

		for (let i = 1; i < path.length; i++) {
			const [x1, y1] = path[i - 1],
				[x2, y2] = path[i],
				steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));

			for (let step = 0; step <= steps; step++)
				add(Math.round(x1 + (x2 - x1) * step / steps - 1), Math.round(y1 + (y2 - y1) * step / steps - 1), 2, 2);
		}

		for (const [x, y] of stations)
			add(x - 2, y - 2, 4, 4);

		for (const [[x, y], [nextX, nextY]] of [[path[0], path[1]], path.slice(-2).reverse()]) {
			const length = Math.hypot(x - nextX, y - nextY);
			add(Math.round(x + (x - nextX) / length * 9) - 4, Math.round(y + (y - nextY) / length * 9) - 5, 8, 10);
		}
	}

	for (const [x, y] of interchanges)
		add(x - 3, y - 3, 6, 6);

	context.fillStyle = fade(ink, 0.35);
	context.fill();
}

function paintEnd(context, [x, y], [nextX, nextY], color, name) {
	const length = Math.hypot(x - nextX, y - nextY),
		centerX = Math.round(x + (x - nextX) / length * 9),
		centerY = Math.round(y + (y - nextY) / length * 9);

	rect(context, centerX - 4, centerY - 5, 8, 10, color);
	lettering(context, name, centerX - 2, centerY - 4, '#ffffff');
}
