import { clipped, ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { paintPerson, walked } from '../people.js';
import { area, outline, paintOn, paintShaded, plane, shadeOn, smallLettering } from '../view.js';

//the school corridor, seen down its length: chemistry on the left and physics on the right, the locked geography room at the end,
//the stairs and informatics near the camera, and the way out behind it
const left = plane(130, 110, 60, 0, 180, 200),
	right = plane(190, 110, 60, 320, 180, 200),
	end = plane(130, 110, 60, 190, 110, 60),
	//a place off the left wall: so far along it, so high, and so far out into the corridor, or behind the wall when out is negative;
	//up and out are parts of the height of the wall
	off = (along, up, out) => {
		const [x, y] = left(along, up);
		return [x + out * (left(along)[1] - left(along, 1)[1]), y];
	},
	beside = (wall, along, dir) => {
		const [x, y] = wall(along);
		return { x: Math.round(x + (wall === left ? 18 : wall === right ? -18 : 0)), y: Math.round(y + 6), dir };
	},
	door = (id, name, wall, from, to, look, exit) => ({
		id,
		name,
		...area(wall, from, to, 0, 0.72),
		walkTo: beside(wall, (from + to) / 2, wall === left ? 'W' : wall === right ? 'E' : 'N'),
		look: g => g.say(look),
		...exit ? { exit } : { interact: tryGeography }
	}),
	//a point of the floor, or of the ceiling when up, so many times nearer than the end wall: across goes from -1 at the left wall to 1
	level = (across, near, up = false) => [160 + across * 30 * near, up ? 66.2 - 16.2 * near : 93.8 + 16.2 * near],
	lamps = [1.25, 1.75, 2.5, 3.7],
	//the recess of the stairs, which climb away from the corridor to the left: where it is along the wall, its height, and the steps
	flight = { from: 0.68, to: 0.95, high: 0.82, tread: 0.068, rise: 0.056, steps: 9 },
	//the window on the far wall of the recess, high over the steps
	pane = { near: -0.05, far: -0.19, low: 0.5, high: 0.77 },
	//the glass case against the wall between the stairs and chemistry
	showcase = { from: 0.525, to: 0.655, deep: 0.055, high: 0.62 },
	//how tall somebody is whose feet are at y: the eyes of the camera are at 80, and the doors stand along the same lines
	tallAt = y => (y - 80) * 0.88;

export default {
	name: 'rooms.schoolCorridor',
	music: 'school',
	background: paintBackground,
	walkArea: [134, 114, 186, 114, 312, 184, 316, 199, 4, 199, 8, 184],
	scaling: { top: 114, topScale: tallAt(114) / 54, bottom: 199, bottomScale: tallAt(199) / 54 },
	entries: {
		entrance: { x: 160, y: 184, dir: 'N', sound: 'door' },
		chemistry: { ...beside(left, 0.36, 'E'), sound: 'door' },
		physics: { ...beside(right, 0.36, 'W'), sound: 'door' },
		informatics: { ...beside(right, 0.8, 'W'), sound: 'door' }
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'way',
			name: 'schoolCorridor.way',
			side: 'bottom',
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 160, y: 194, dir: 'S' },
			exit: { room: 'school', entry: 'corridor' }
		},
		door('chemistry', 'schoolCorridor.chemistry', left, 0.26, 0.46,
			'schoolCorridor.chemistrySomethingIsBoiling', { room: 'chemistry', entry: 'door' }), //Chemistry. Something is boiling in there.
		door('physics', 'schoolCorridor.physics', right, 0.26, 0.46,
			'schoolCorridor.physicsChatterOfStudentsWho', { room: 'physics', entry: 'door' }), //Physics. The chatter of students who think they know about gravity.
		door('geography', 'schoolCorridor.geography', end, 0.3, 0.7,
			'schoolCorridor.geographyProfessorGorodeckaSaysName'), //Geography. Professor Gorodecká, says the name plate.
		door('informatics', 'schoolCorridor.informatics', right, 0.7, 0.9,
			'schoolCorridor.informaticsOnlyRoomInSchool', { room: 'informatics', entry: 'door' }), //Informatics. The only room in the school with a future.
		{
			id: 'stairs',
			name: 'schoolCorridor.stairs',
			...area(left, flight.from, flight.to, 0, flight.high),
			look: g => g.say('schoolCorridor.stairsUpToStaffRoom') //Stairs up to the staff room. No, thank you.
		}
	]
};

async function tryGeography(g) {
	g.sound('locked');
	await g.say('schoolCorridor.lockedGeographyIsNot'); //Locked. Geography is not on today.
}

//The light: the same autumn afternoon as outside. The low sun comes in through the window of the stairs on the left, near the camera,
//and lays a slanting shaft and a warm patch across the floor; the lamps of milk glass are on, light the ceiling round them and are
//mirrored in the polished floor. The far end, away from the window, is dimmer and cooler, and the walls darken towards the camera.
function paintBackground(context, width, height) {
	//the ceiling with its lamps of milk glass, the walls with their green dado and skirting board, and the passage across the far end
	rect(context, 0, 0, width, height, '#e4dcc6');
	paintShaded(context, [...left(5 / 7, 1), ...right(5 / 7, 1), ...right(0, 1), ...left(0, 1)],
		['#a49882', '#d2c8b0', '#dcd2ba', '#cac0a8'], 16);

	for (const near of lamps) {
		const [x, y] = level(0, near, true).map(Math.round);
		glow(context, x, y, Math.round(near * 16), Math.round(near * 6), '#fff4d4', 0.55, 12);
		ellipse(context, x, y, Math.round(near * 8), Math.max(2, Math.round(near * 3)), '#f4eed8');
		ellipse(context, x, y, Math.round(near * 3.4), Math.max(1, Math.round(near * 1.5)), '#a89c80');
		ellipse(context, x, y + 1, Math.round(near * 3), Math.max(2, Math.round(near * 1.6)), '#fffce8');
	}

	shadeOn(context, left, 0, 1, 0.3, 1, ['#b89c74', '#e0cca4', '#e8d8b2', '#d6c8a4'], 16, true);
	shadeOn(context, right, 0, 1, 0.3, 1, ['#d6c8a4', '#e8d8b2', '#e0cca4', '#b89c74'], 16, true);
	shadeOn(context, left, 0, 1, 0, 0.3, ['#46664a', '#6a946a', '#749a70', '#668a64'], 16, true);
	shadeOn(context, right, 0, 1, 0, 0.3, ['#668a64', '#749a70', '#6a946a', '#46664a'], 16, true);
	paintShaded(context, outline(end, 0, 1, 0.3, 1), ['#ccc4a8', '#bab29a'], 8);
	paintOn(context, end, 0, 1, 0, 0.3, '#62806a');
	for (const wall of [left, right, end]) {
		paintOn(context, wall, 0, 1, 0.94, 1, fade('#f8f0dc', 0.6));
		paintOn(context, wall, 0, 1, 0.3, 0.315, '#3c5c44');
		paintOn(context, wall, 0, 1, 0, 0.035, '#5c4030');
	}

	paintFloor(context, width, height);
	for (const wall of [left, right]) {
		paintOn(context, wall, 0.02, 0.15, 0, 0.74, '#a89c80');
		paintOn(context, wall, 0.035, 0.135, 0, 0.72, '#8c9c88');
		paintOn(context, wall, 0.035, 0.135, 0.28, 0.72, '#b8b094');
	}

	for (const [wall, from, to] of [[left, 0.26, 0.46], [right, 0.26, 0.46], [end, 0.3, 0.7], [right, 0.7, 0.9]])
		paintDoor(context, wall, from, to);

	paintGeography(context);
	paintStairs(context);
	paintCase(context);
	paintNotices(context);

	//the signs that stick out over the doors
	paintSign(context, 'CHEMIE', 71, 39, 1);
	paintSign(context, 'FYZIKA', 249, 39, -1);
	paintSign(context, 'INFORMATIKA', 285, 24, -1);
	paintSunlight(context);
	finish(context, width, height, { light: '#f8dca8', shade: '#1c1418', tone: 0.2, vignette: 0.42, colors: 192 });
}

//the sun through the window of the stairs: a faint shaft of dust, and its patch on the floor crossed by the shadows of the window's bars
function paintSunlight(context) {
	const corners = [[66, 160], [108, 151], [170, 175], [122, 188]],
		//a point of the patch: along runs down its long sides, across goes from the one on the left to the one on the right
		at = (along, across) => [0, 1].map(axis => {
			const near = corners[0][axis] + (corners[3][axis] - corners[0][axis]) * along,
				far = corners[1][axis] + (corners[2][axis] - corners[1][axis]) * along;

			return near + (far - near) * across;
		});

	polygon(context, [...off(flight.from, pane.high, pane.near), 108, 151, 170, 175, 122, 188, 66, 160, ...off(flight.from, pane.low, pane.near)],
		fade('#f8e4b8', 0.1));
	for (const [from, to] of [[0, 0.46], [0.54, 1]]) {
		for (const [near, far] of [[0, 0.6], [0.66, 1]])
			polygon(context, [...at(from, near), ...at(from, far), ...at(to, far), ...at(to, near)], fade('#ffdc98', 0.5));
	}
}

//polished terrazzo in squares with a darker border along the walls, which mirrors the lamps and the doors
function paintFloor(context, width, height) {
	paintShaded(context, [...left(0), ...right(0), ...right(1), width, height, 0, height, ...left(1)],
		['#967a60', '#866a54', '#6a5040', '#4e3a32'], 24);

	const rows = Array.from({ length: 12 }, (_, row) => 6.6 / (1 + (11 - row) * 0.51));
	for (let row = 0; row < 11; row++) {
		for (let column = 0; column < 8; column++) {
			const from = -0.84 + column * 0.21,
				to = from + 0.21,
				odd = (row + column) % 2;

			polygon(context, [...level(from, rows[row]), ...level(to, rows[row]), ...level(to, rows[row + 1]), ...level(from, rows[row + 1])],
				odd ? fade('#f8e4c0', 0.42) : fade('#ecd4b0', 0.3));
		}
	}

	for (const side of [-0.84, 0.84])
		track(context, [level(side, 1), level(side, 6.6)], '#5c4c40', 1);
	speckle(context, 30, 140, 260, 60, '#c8bca4', 130, 4);
	speckle(context, 30, 140, 260, 60, '#7c6c5c', 130, 9);

	for (const near of lamps) {
		const [x, y] = level(0, near).map(Math.round);
		glow(context, x, y, Math.round(near * 12), Math.round(near * 3), '#fff4d0', 0.45);
	}

	for (const [wall, from, to, deep] of [[left, 0.26, 0.46, 24], [right, 0.26, 0.46, 24], [right, 0.7, 0.9, 34], [end, 0.3, 0.7, 14]]) {
		const [[x1, y1], [x2, y2]] = [wall(from), wall(to)],
			inward = wall === left ? deep * 0.5 : wall === right ? -deep * 0.5 : 0;

		polygon(context, [x1, y1, x2, y2, x2 + inward, y2 + deep, x1 + inward, y1 + deep], '#4c281020');
	}
}

//a door of two panels in its frame, with frosted glass in it and a window above
function paintDoor(context, wall, from, to) {
	const wide = to - from,
		part = (left, right, low, high, color) => paintOn(context, wall, from + wide * left, from + wide * right, low, high, color);

	part(-0.1, 1.1, 0, 0.75, '#4c2e18');
	paintShaded(context, outline(wall, from - wide * 0.04, to + wide * 0.04, 0, 0.735), ['#9c6a3c', '#8c5c34', '#70462a'], 8);
	part(0.04, 0.96, 0.61, 0.71, '#8c9c98');
	part(0.48, 0.52, 0.61, 0.71, '#8c5c34');
	paintShaded(context, outline(wall, from + wide * 0.04, to - wide * 0.04, 0, 0.58), ['#8a5630', '#7a4a28', '#5c361e'], 8);
	part(0.04, 0.96, 0.565, 0.58, '#3c2412');
	part(0.16, 0.84, 0.31, 0.54, '#4c2e18');
	part(0.2, 0.8, 0.32, 0.53, '#b4c0b4');
	part(0.2, 0.44, 0.43, 0.53, '#ccd4c8');
	for (const [from, to] of [[0.16, 0.46], [0.54, 0.84]]) {
		part(from, to, 0.05, 0.24, '#5c3820');
		part(from + 0.04, to - 0.04, 0.06, 0.225, '#8c5830');
	}

	part(0.06, 0.12, 0.24, 0.32, '#c8a850');
	part(0.06, 0.24, 0.28, 0.295, '#e8d080');
}

//a sign on a bracket, read by whoever comes down the corridor; it starts at the wall and goes to the right (1) or to the left (-1)
function paintSign(context, text, x, y, dir) {
	const wide = text.length * 4 + 3,
		start = dir > 0 ? x + 2 : x - 2 - wide;

	rect(context, Math.min(x, x + dir * 8), y - 2, 9, 1, '#4c4c4c');
	rect(context, start + 1, y + 9, wide, 2, fade('#3a2a20', 0.2));
	rect(context, start, y - 1, wide, 10, '#3c4c44');
	rect(context, start + 1, y, wide - 2, 8, '#f4f0e0');
	smallLettering(context, text, start + 2, y + 1, '#203028');
}

//the end wall: the room of geography, dark inside, its number over the door, the name plate of its professor on it and the map of the world beside it
function paintGeography(context) {
	paintOn(context, end, 0.32, 0.68, 0.62, 0.7, '#2c3438');
	paintOn(context, end, 0.4, 0.6, 0.33, 0.52, '#3c484c');
	paintOn(context, end, 0.41, 0.59, 0.245, 0.3, '#f4f0e0');
	paintOn(context, end, 0.44, 0.56, 0.265, 0.285, '#50585c');
	rect(context, 150, 54, 21, 10, '#3c4c44');
	rect(context, 151, 55, 19, 8, '#f4f0e0');
	smallLettering(context, 'A101', 153, 57, '#203028');

	rect(context, 131, 69, 15, 12, '#5c4028');
	rect(context, 132, 70, 13, 10, '#88b4cc');
	for (const [x, y, wide, tall, color] of [[133, 71, 3, 3, '#c8a850'], [135, 75, 2, 4, '#78a050'], [138, 71, 3, 2, '#c87858'], [139, 74, 2, 3, '#d0b860'],
		[140, 71, 4, 3, '#78a050'], [143, 76, 2, 2, '#c87858']])
		rect(context, x, y, wide, tall, color);
	rect(context, 176, 69, 11, 12, '#5c4028');
	rect(context, 177, 70, 9, 10, '#e8e0c8');
	ellipse(context, 181, 75, 3, 3, '#6898b8');
	rect(context, 180, 73, 2, 3, '#78a050');
}

//stone stairs that climb to the left in their recess, seen from the corridor over their risers, with an iron banister along the far wall
//and the window of the landing over them
function paintStairs(context) {
	const { from, to, high, tread, rise, steps } = flight,
		opening = outline(left, from, to, 0, high),
		behind = (out, up) => off(from, up, out), //the far wall of the recess, which faces the camera
		foot = 0.02; //how far behind the wall the lowest step begins

	paintOn(context, left, from - 0.015, to + 0.015, 0, high + 0.02, '#b8ac8c');
	context.save();
	context.beginPath();
	for (let i = 0; i < opening.length; i += 2)
		context.lineTo(opening[i], opening[i + 1]);

	context.clip();
	paintShaded(context, outline(behind, -0.5, 0, 0.3, high), ['#c8bc9c', '#d8ccac', '#ccc0a0'], 10);
	paintOn(context, behind, -0.5, 0, 0, 0.3, '#5e8862');
	paintOn(context, behind, -0.5, 0, 0.3, 0.315, '#3c5c44');

	//the window, with the daylight round it
	glow(context, ...behind((pane.near + pane.far) / 2, (pane.low + pane.high) / 2).map(Math.round), 26, 38, '#f8e0b0', 0.7, 12);
	paintOn(context, behind, pane.far - 0.015, pane.near + 0.015, pane.low - 0.02, pane.high + 0.015, '#f0ece0');
	paintShaded(context, outline(behind, pane.far, pane.near, pane.low, pane.high), ['#a8c8e8', '#d8e4ec', '#fff0d0'], 10);
	paintOn(context, behind, -0.126, -0.114, pane.low, pane.high, '#f0ece0');
	paintOn(context, behind, pane.far, pane.near, 0.63, 0.643, '#f0ece0');

	//the steps from the highest down, each a tread and the riser before it
	const floor = [off(from, 0, 0), off(from, 0, -foot), off(to, 0, -foot), off(to, 0, 0)];
	polygon(context, floor.flat(), '#6e5c4c');
	for (let step = steps - 1; step >= 0; step--) {
		const out = -foot - step * tread,
			up = step * rise,
			top = up + rise,
			band = (low, high) => [off(from, high, out), off(to, high, out), off(to, low, out), off(from, low, out)].flat();

		polygon(context, [off(from, top, out - tread), off(from, top, out), off(to, top, out), off(to, top, out - tread)].flat(), '#d0cabc');
		paintShaded(context, band(up, top), ['#9c9688', '#888274', '#6c665c'], 6, true);
		polygon(context, band(top - 0.009, top), '#e4dece');
	}

	//the banister: a bar on every step, the post at the foot and the rail
	const rail = up => [off(from + 0.02, rise + up, -foot), off(from + 0.02, rise * steps + up, -foot - tread * (steps - 1))];
	for (let step = 0; step < steps; step++) {
		const out = -foot - (step + 0.5) * tread,
			up = (step + 1) * rise;

		track(context, [off(from + 0.02, up, out), off(from + 0.02, up + 0.22, out)], '#2c3034', 1);
	}

	track(context, [off(from + 0.02, 0, -foot), off(from + 0.02, rise + 0.24, -foot)], '#5c3820', 3);
	track(context, rail(0.22), '#7c4c28', 3);
	track(context, rail(0.23), '#b47c48', 1);
	context.restore();
}

//the glass case between chemistry and the stairs, which stands out from the wall: birds above, minerals below
function paintCase(context) {
	const { from, to, deep, high } = showcase,
		front = (along, up) => off(from + (to - from) * along, up, deep),
		end = (across, up) => off(to, up, deep * across), //its end that faces the camera
		on = (along, up) => front(along, up).map(Math.round);

	polygon(context, [off(from, 0, 0), off(from, 0, deep * 1.7), off(to, 0, deep * 1.7), off(to, 0, 0)].flat(), fade('#2a1c18', 0.3));

	//the end: a wooden frame with its own glass
	paintOn(context, end, 0, 1, 0, high, '#8c6038');
	paintOn(context, end, 0.2, 0.8, 0.2, 0.595, '#a8b09c');
	paintOn(context, end, 0.2, 0.8, 0.05, 0.17, '#74492a');
	for (const shelf of [0.33, 0.46])
		paintOn(context, end, 0.2, 0.8, shelf, shelf + 0.01, '#8c5c34');

	//the front
	paintOn(context, front, 0, 1, 0, high, '#4c2e18');
	paintOn(context, front, 0.08, 0.92, 0.2, 0.6, '#d8dcc8');
	paintOn(context, front, 0.08, 0.92, 0.05, 0.17, '#7c4c28');
	paintOn(context, front, 0.47, 0.53, 0.05, 0.17, '#4c2e18');
	for (const shelf of [0.33, 0.46])
		paintOn(context, front, 0.08, 0.92, shelf, shelf + 0.012, '#8c5c34');

	for (const [along, color] of [[0.2, '#8c58b0'], [0.5, '#d8b040'], [0.8, '#58a878']]) {
		const [x, y] = on(along, 0.2);
		polygon(context, [x - 2, y, x - 1, y - 5, x + 1, y - 6, x + 2, y], color);
		rect(context, x - 1, y - 4, 1, 2, '#ffffffa0');
	}

	for (const [along, color] of [[0.2, '#a0a0a8'], [0.5, '#c86850'], [0.8, '#4c5058']]) {
		const [x, y] = on(along, 0.342);
		ellipse(context, x, y - 2, 2, 2, color);
	}

	//an owl and a jay
	const [owlX, owlY] = on(0.76, 0.472),
		[jayX, jayY] = on(0.38, 0.472);

	ellipse(context, owlX, owlY - 5, 3, 5, '#8c6840');
	rect(context, owlX - 2, owlY - 9, 2, 2, '#f0d860');
	rect(context, owlX + 1, owlY - 9, 2, 2, '#f0d860');
	ellipse(context, jayX, jayY - 4, 3, 3, '#b88c74');
	rect(context, jayX - 1, jayY - 9, 3, 3, '#b88c74');
	rect(context, jayX + 2, jayY - 8, 2, 1, '#202020');
	rect(context, jayX - 3, jayY - 4, 3, 2, '#4080c8');
	polygon(context, [...front(0.6, 0.59), ...front(0.88, 0.59), ...front(0.75, 0.22), ...front(0.6, 0.22)], '#ffffff30');
}

//photos of the classes near the far end, and the notice board with the timetable between physics and informatics
function paintNotices(context) {
	for (const wall of [left, right]) {
		for (const low of [0.4, 0.53]) {
			paintOn(context, wall, 0.165, 0.235, low, low + 0.1, '#4c2e18');
			paintOn(context, wall, 0.175, 0.225, low + 0.015, low + 0.085, '#c8bca0');
			paintOn(context, wall, 0.18, 0.22, low + 0.02, low + 0.045, '#50545c');
		}
	}

	paintOn(context, right, 0.5, 0.66, 0.34, 0.62, '#6c4424');
	paintOn(context, right, 0.508, 0.652, 0.352, 0.608, '#4c7c58');
	paintOn(context, right, 0.515, 0.595, 0.38, 0.59, '#f8f4e8');
	for (let hour = 0; hour < 5; hour++) {
		for (let day = 0; day < 4; day++)
			paintOn(context, right, 0.521 + day * 0.018, 0.535 + day * 0.018, 0.39 + hour * 0.034, 0.412 + hour * 0.034,
				['#d88868', '#7898c0', '#e0c060', '#88b078', '#d8d4c8'][(hour * 3 + day * 2) % 5]);
	}

	paintOn(context, right, 0.603, 0.645, 0.49, 0.59, '#f0e080');
	paintOn(context, right, 0.608, 0.64, 0.53, 0.54, '#8c7c30');
	paintOn(context, right, 0.608, 0.632, 0.56, 0.57, '#8c7c30');
	paintOn(context, right, 0.606, 0.642, 0.375, 0.465, '#f4d0d0');
	paintOn(context, right, 0.612, 0.636, 0.4, 0.41, '#a05858');
	paintOn(context, right, 0.612, 0.636, 0.43, 0.44, '#a05858');
}

//somebody behind frosted glass
const shadow = { coat: '#8c8468' };

//the pupils with their bags, one who goes to the right and one who comes back
const pupils = ['#4c70a8', '#b84c4c'].map((coat, index) => ({
	coat,
	pants: '#384868',
	shoes: '#f0f0f0',
	hair: '#4c3018',
	top: 'sweater',
	cut: index ? 'long' : 'tousled',
	build: index ? 'woman' : 'man',
	backpack: '#c89038'
}));

//what goes on behind the doors, a pupil who crosses at the far end, and the clock
function paintLife(context, time, g) {
	//something is boiling in chemistry: a green glow and steam from under the door
	const glow = 0.5 + Math.sin(time / 700) * 0.3 + Math.sin(time / 170) * 0.1,
		[x, y] = left(0.36).map(Math.round);

	paintOn(context, left, 0.27, 0.45, 0, 0.02, '#b8f890');
	paintOn(context, left, 0.3, 0.42, 0.32, 0.53, fade('#70e050', glow * 0.47));
	paintOn(context, left, 0.268, 0.452, 0.61, 0.71, fade('#70e050', glow * 0.59));
	polygon(context, [...left(0.27), ...left(0.45), x + 2, y + 18, x + 22, y - 1], fade('#90f070', glow * 0.275));
	for (let puff = 0; puff < 6; puff++) {
		const age = (time / 2600 + puff / 6) % 1;
		ellipse(context, Math.round(x + 2 + (puff % 3 - 1) * 8 + age * 14 + Math.sin(time / 500 + puff) * 2), Math.round(y - 1 - age * 24),
			2 + Math.round(age * 4), 1 + Math.round(age * 3), fade('#f0f8e8', (1 - age) * 0.43));
	}

	//the students of physics, seen through the frosted glass
	paintOn(context, right, 0.268, 0.452, 0.61, 0.71, '#f0e4b0');
	paintOn(context, right, 0.3, 0.42, 0.32, 0.53, '#e8dcb0');
	const pane = area(right, 0.3, 0.42, 0.32, 0.53);
	clipped(context, [[pane.x, pane.y, pane.width, pane.height]], () => {
		for (const [speed, offset, tall] of [[2300, 0, 0.14], [3100, 2, 0.17]]) {
			const along = 0.36 + Math.sin(time / speed + offset) * 0.04,
				[x, low] = right(along, 0.32),
				[, high] = right(along, 0.36 + tall);

			//only as much of him as fits into the pane
			paintPerson(context, x, low + 20, low - high + 20, shadow, { low, tint: '#8c8468' });
		}
	});

	//the monitors of informatics
	const blue = ['#88a8e8', '#7898dc', '#9cb8f0', '#80a4e4'][Math.floor(time / 180 + Math.sin(time / 900) * 3) & 3];
	paintOn(context, right, 0.708, 0.892, 0.61, 0.71, blue);
	paintOn(context, right, 0.74, 0.86, 0.32, 0.53, blue);
	paintOn(context, right, 0.79, 0.81, 0.61, 0.71, '#8c5c34');
	paintOn(context, right, 0.71, 0.89, 0, 0.012, blue);

	const walk = time % 16000 / 45;
	if (walk < 130) {
		const way = Math.floor(time / 16000) % 2,
			x = Math.round(way ? 225 - walk : 95 + walk),
			tall = tallAt(114);

		clipped(context, [[112, 60, 96, 70]], () =>
			paintPerson(context, x, 114, tall, pupils[way], { dir: way ? 'W' : 'E', walk: walked(walk, tall) }));
	}

	paintClock(context, time, g.flag('afternoon'));
}

//the clock on its bracket over the glass case; it starts at ten past ten, or at ten past four once Marinel has waited on the bench
function paintClock(context, time, afternoon) {
	const minutes = (afternoon ? 250 : 610) + time / 60000,
		hand = (part, length, color) =>
			track(context, [[64, 26], [64 + Math.sin(part * Math.PI * 2) * length, 26 - Math.cos(part * Math.PI * 2) * length]], color, 1);

	rect(context, 52, 25, 5, 2, '#4c4c4c');
	ellipse(context, 64, 26, 9, 9, '#3c3c3c');
	ellipse(context, 64, 26, 8, 8, '#f8f6ec');
	for (const [dx, dy] of [[0, -7], [6, 0], [0, 6], [-7, 0]])
		rect(context, 64 + dx, 26 + dy, 1, 1, '#202020');
	hand(minutes / 720, 4, '#202020');
	hand(minutes / 60, 6, '#202020');
	hand(Math.floor(time / 1000) / 60, 6, '#c83030');
}
