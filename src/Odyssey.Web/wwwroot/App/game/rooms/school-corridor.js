import { blend, ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { paintPerson, strolled } from '../people.js';
import {
	area, boxFaces, camera, outline, paintBox, paintInFront, paintOn, paintShaded, shadeOn, smallLettering
} from '../view.js';

//The school corridor, seen from beside its windows at an angle: the long wall runs away to the right, with the stairs, informatics,
//chemistry and physics along it, and the locked geography room is in the end wall at the far right. The way out is to the left.
const view = camera([60, 50], 92, 313, 0.279),
	back = 250, //how far away the long wall stands
	end = 264, //how far to the right of the camera the end wall is
	ceiling = 120,
	wide = 34, //the width of a door
	//a point of the long wall so far to the right and so high, and one of the end wall so far out of the corner
	onBack = (right, up = 0) => view.spot(right, up, back),
	onEnd = (out, up = 0) => view.spot(end, up, back - out),
	//the wall each door is in and where along it the door begins
	doors = { informatics: [onBack, 76], chemistry: [onBack, 148], physics: [onBack, 216], geography: [onEnd, 12] },
	//where somebody stands on the floor: so far to the right and so far out of the long wall
	stand = (right, out, dir) => {
		const [x, y] = view.spot(right, 0, back - out);
		return { x: Math.round(x), y: Math.round(y), dir };
	},
	//before a door, turned to it or coming out of it
	before = (id, leaving = false) => {
		const [wall, from] = doors[id];
		return wall === onEnd ?
			stand(end - 16, from + wide / 2, leaving ? 'W' : 'E') :
			stand(from + wide / 2, 14, leaving ? 'S' : 'N');
	},
	door = (id, name, look, exit) => ({
		id,
		name,
		...area(doors[id][0], doors[id][1], doors[id][1] + wide, 0, 81),
		walkTo: before(id),
		look: g => g.say(look),
		...exit ? { exit } : { interact: tryGeography }
	}),
	//the stairs go up to the left in a recess of the long wall: where the recess is, where the lowest step ends, and the steps
	flight = { left: -14, right: 66, far: back + 44, near: back + 3, foot: 56, tread: 8, rise: 7, steps: 9 },
	//the lamps: how far to the right each hangs, and how far away
	lamps = [40, 106, 172, 238].map(right => [right, 195]),
	//the bench by the windows, with a satchel left on it
	seat = { left: 166, right: 216, low: 13, high: 15.5, far: 158, near: 146 },
	legs = [168, 211].map(left => ({ left, right: left + 3, high: 13, far: 157, near: 147 })),
	satchel = { left: 183, right: 201, low: 15.5, high: 28, far: 155.5, near: 149.5 },
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean);

export default {
	name: 'rooms.schoolCorridor',
	music: 'school',
	background: paintBackground,
	walkArea: [0, 171, 245, 144, 299, 163, 298, 182, 234, 194, 232, 199, 0, 199],
	scaling: { top: 144, topScale: 1.02, bottom: 199, bottomScale: 1.5 },
	entries: {
		entrance: { x: 22, y: 188, dir: 'E', sound: 'door' },
		chemistry: { ...before('chemistry', true), sound: 'door' },
		physics: { ...before('physics', true), sound: 'door' },
		informatics: { ...before('informatics', true), sound: 'door' }
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			//the bench, which stands in front of whoever walks behind it
			id: 'bench',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 199,
			picture: (context, width, height) => paintInFront(context, width, height,
				[seat, ...legs, satchel].flatMap(faces), paintBackground)
		},
		{
			id: 'way',
			name: 'schoolCorridor.way',
			polygon: [0, 168, 12, 167, 12, 199, 0, 199],
			walkTo: { x: 6, y: 188, dir: 'W' },
			exit: { room: 'school', entry: 'corridor' }
		},
		door('chemistry', 'schoolCorridor.chemistry', 'schoolCorridor.chemistrySomethingIsBoiling', { room: 'chemistry', entry: 'door' }), //Chemistry. Something is boiling in there.
		door('physics', 'schoolCorridor.physics', 'schoolCorridor.physicsChatterOfStudentsWho', { room: 'physics', entry: 'door' }), //Physics. The chatter of students who think they know about gravity.
		door('geography', 'schoolCorridor.geography', 'schoolCorridor.geographyProfessorGorodeckaSaysName'), //Geography. Professor Gorodecká, says the name plate.
		door('informatics', 'schoolCorridor.informatics', 'schoolCorridor.informaticsOnlyRoomInSchool', { room: 'informatics', entry: 'door' }), //Informatics. The only room in the school with a future.
		{
			id: 'stairs',
			name: 'schoolCorridor.stairs',
			...area(onBack, 23, flight.right, 0, 100),
			look: g => g.say('schoolCorridor.stairsUpToStaffRoom') //Stairs up to the staff room. No, thank you.
		}
	]
};

async function tryGeography(g) {
	g.sound('locked');
	await g.say('schoolCorridor.lockedGeographyIsNot'); //Locked. Geography is not on today.
}

//The light: the same autumn afternoon as outside. The low sun comes in through the window of the stairs on the left and lays a slanting
//shaft and a warm patch across the floor; the lamps of milk glass are on, light the ceiling round them and are mirrored in the polished
//floor. The far end, away from the window, is dimmer and cooler.
function paintBackground(context, width, height) {
	//the ceiling, and the two walls with their green dado and skirting board
	blend(context, 0, 0, width, 40, ['#948a76', '#aca28c', '#bcb29c'], 12);
	shadeOn(context, onBack, -40, end, 36, ceiling, ['#f0e0b8', '#e8d8b2', '#dccaa4', '#ccbc9c'], 16, true);
	shadeOn(context, onBack, -40, end, 0, 36, ['#7aa276', '#6a946a', '#5e8862', '#507858'], 16, true);
	shadeOn(context, onEnd, 0, 90, 36, ceiling, ['#c4bca4', '#d4caae'], 8, true);
	shadeOn(context, onEnd, 0, 90, 0, 36, ['#567a62', '#648a6c'], 8, true);
	for (const [wall, from, to] of [[onBack, -40, end], [onEnd, 0, 90]]) {
		paintOn(context, wall, from, to, ceiling - 7, ceiling, fade('#f8f0dc', 0.6));
		paintOn(context, wall, from, to, ceiling - 8.5, ceiling - 7, fade('#5c4c38', 0.3));
		paintOn(context, wall, from, to, 36, 37.5, '#3c5c44');
		paintOn(context, wall, from, to, 0, 4, '#5c4030');
	}

	paintOn(context, onEnd, 0, 2, 0, ceiling, fade('#3a2a20', 0.22));
	paintFloor(context, width, height);
	paintStairs(context);
	for (const id of Object.keys(doors))
		paintDoor(context, id);

	paintGeography(context);
	paintCase(context);
	paintNotices(context);
	paintSign(context, 'INFORMATIKA', 'informatics');
	paintSign(context, 'CHEMIE', 'chemistry');
	paintSign(context, 'FYZIKA', 'physics');
	paintSign(context, 'A101', 'geography');
	paintLamps(context);
	paintBench(context);
	paintSunlight(context);
	finish(context, width, height, { light: '#f8dca8', shade: '#1c1418', tone: 0.2, vignette: 0.42, colors: 192 });
}

//the sun through the window of the stairs: a faint shaft of dust, and its patch on the floor crossed by the shadows of the window's bars
function paintSunlight(context) {
	const corners = [[76, 18], [108, 12], [148, 56], [116, 62]].map(([right, out]) => view.spot(right, 0, back - out)),
		//a point of the patch: along runs down its long sides, across goes from the one on the left to the one on the right
		at = (along, across) => [0, 1].map(axis => {
			const near = corners[0][axis] + (corners[3][axis] - corners[0][axis]) * along,
				far = corners[1][axis] + (corners[2][axis] - corners[1][axis]) * along;

			return near + (far - near) * across;
		}),
		window = [96, 54].map(up => view.spot(22, up, flight.far));

	polygon(context, [...window[0], ...corners[1], ...corners[2], ...corners[3], ...corners[0], ...window[1]], fade('#f8e4b8', 0.1));

	for (const [from, to] of [[0, 0.46], [0.54, 1]]) {
		for (const [near, far] of [[0, 0.6], [0.66, 1]])
			polygon(context, [...at(from, near), ...at(from, far), ...at(to, far), ...at(to, near)], fade('#ffdc98', 0.5));
	}
}

//polished terrazzo in squares with a darker border along the walls, which mirrors the lamps and the doors
function paintFloor(context, width, height) {
	const tile = 22;
	paintShaded(context, [...onBack(-40), ...onBack(end), ...onEnd(90), width, height, 0, height],
		['#967a60', '#866a54', '#6a5040', '#4e3a32'], 24);

	for (let out = 0, row = 0; out < 132; out += tile, row++) {
		for (let right = -36, column = 0; right < end; right += tile, column++)
			polygon(context, view.flat(right, Math.min(end, right + tile), 0, back - out, back - out - tile),
				(row + column) % 2 ? fade('#f8e4c0', 0.42) : fade('#ecd4b0', 0.3));
	}

	polygon(context, view.flat(-40, end, 0, back, back - 5), fade('#4c3a30', 0.5));
	polygon(context, view.flat(end - 5, end, 0, back, back - 132), fade('#4c3a30', 0.5));
	speckle(context, 0, 168, 320, 32, '#c8bca4', 130, 4);
	speckle(context, 0, 168, 320, 32, '#7c6c5c', 130, 9);

	for (const [right, away] of lamps) {
		const [x, y] = view.spot(right, 0, away).map(Math.round),
			size = view.scale(away, right);

		glow(context, x, y, Math.round(size * 22), Math.round(size * 5), '#fff4d0', 0.45);
	}

	for (const [wall, from] of Object.values(doors)) {
		const inward = wall === onEnd ?
			[...view.spot(end - 22, 0, back - from - wide), ...view.spot(end - 22, 0, back - from)] :
			[...view.spot(from + wide, 0, back - 22), ...view.spot(from, 0, back - 22)];

		polygon(context, [...wall(from), ...wall(from + wide), ...inward], '#4c281020');
	}
}

//a rectangle on a door: across it from 0 to 1 and up it in parts of the 110 that a door with the wall over it is high
function paintOnDoor(context, id, left, right, low, high, color) {
	const [wall, from] = doors[id];
	paintOn(context, wall, from + wide * left, from + wide * right, low * 110, high * 110, color);
}

//a door of two panels in its frame, with frosted glass in it and a window above
function paintDoor(context, id) {
	const [wall, from] = doors[id],
		part = (left, right, low, high, color) => paintOnDoor(context, id, left, right, low, high, color),
		shaded = (inset, high, colors) =>
			paintShaded(context, outline(wall, from + wide * inset, from + wide * (1 - inset), 0, high * 110), colors, 8);

	part(-0.1, 1.1, 0, 0.75, '#4c2e18');
	shaded(-0.04, 0.735, ['#9c6a3c', '#8c5c34', '#70462a']);
	part(0.04, 0.96, 0.61, 0.71, '#8c9c98');
	part(0.48, 0.52, 0.61, 0.71, '#8c5c34');
	shaded(0.04, 0.58, ['#8a5630', '#7a4a28', '#5c361e']);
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

//a plate over a door with what is taught behind it
function paintSign(context, text, id) {
	const [wall, from] = doors[id],
		[x, y] = wall(from + wide / 2, 97).map(Math.round),
		width = text.length * 4 + 3,
		start = x - Math.round(width / 2);

	rect(context, start + 1, y + 10, width, 1, fade('#3a2a20', 0.2));
	rect(context, start, y, width, 10, '#3c4c44');
	rect(context, start + 1, y + 1, width - 2, 8, '#f4f0e0');
	smallLettering(context, text, start + 2, y + 2, '#203028');
}

//the end wall: the room of geography, dark inside, the name plate of its professor on the door and the map of the world beside it
function paintGeography(context) {
	const [x, y] = onEnd(64, 62).map(Math.round);
	paintOnDoor(context, 'geography', 0.05, 0.95, 0.62, 0.7, '#2c3438');
	paintOnDoor(context, 'geography', 0.25, 0.75, 0.33, 0.52, '#3c484c');
	paintOnDoor(context, 'geography', 0.28, 0.72, 0.245, 0.3, '#f4f0e0');
	paintOnDoor(context, 'geography', 0.35, 0.65, 0.265, 0.285, '#50585c');
	paintOn(context, onEnd, 52, 78, 44, 80, '#5c4028');
	paintOn(context, onEnd, 53.5, 78, 46, 78, '#88b4cc');
	for (const [dx, dy, width, height, color] of [[-11, -8, 5, 5, '#c8a850'], [-8, -2, 3, 7, '#78a050'], [-2, -9, 5, 4, '#c87858'],
		[0, -4, 4, 6, '#d0b860'], [4, -9, 6, 5, '#78a050'], [8, 0, 3, 4, '#c87858']])
		rect(context, x + dx, y + dy, width, height, color);
}

//stone stairs that go up to the left in their recess, seen from the side, with an iron banister and the window of the landing
function paintStairs(context) {
	const { left, right, far, near, foot, tread, rise, steps } = flight;
	polygon(context, view.flat(left, right, 0, far, back), '#84705c');
	paintShaded(context, view.facing(left, right, 36, 100, far), ['#d8ccac', '#c8bc9c'], 8);
	polygon(context, view.facing(left, right, 0, 36, far), '#5e8862');
	polygon(context, view.facing(left, right, 36, 37.5, far), '#3c5c44');
	polygon(context, view.along(right, 36, 100, far, back), '#b0a486');
	polygon(context, view.along(right, 0, 36, far, back), '#4a6e54');
	polygon(context, view.flat(left, right, 100, far, back), '#a89c80');

	//the window, with the daylight round it
	glow(context, ...view.spot(34, 76, far).map(Math.round), 36, 46, '#f8e0b0', 0.7, 12);
	polygon(context, view.facing(18, 52, 52, 98, far), '#f0ece0');
	paintShaded(context, view.facing(20, 50, 54, 96, far), ['#a8c8e8', '#d8e4ec', '#fff0d0'], 10);
	polygon(context, view.facing(34, 36, 54, 96, far), '#f0ece0');
	polygon(context, view.facing(20, 50, 76, 78, far), '#f0ece0');

	//each step lies on the ones under it
	for (let step = 0; step < steps; step++) {
		const edge = foot - step * tread,
			up = (step + 1) * rise;

		polygon(context, view.flat(left, edge, up, far, near), step % 2 ? '#b8b2a2' : '#c4beae');
		polygon(context, view.facing(left, edge, up - rise, up, near), step % 2 ? '#a09a8c' : '#a8a294');
		polygon(context, view.facing(left, edge, up - 1.5, up, near), '#d4cebe');
		polygon(context, view.facing(edge - 1, edge, up - rise, up - 1.5, near), '#7c766a');
	}

	paintBanister(context);
}

//the banister on the near side of the stairs: an iron bar on every step, the rail and the post at the foot
function paintBanister(context) {
	const { left, near, foot, tread, rise, steps } = flight,
		rail = up => [view.spot(foot + 2, rise + up, near), view.spot(left, rise + up + (foot + 2 - left) * rise / tread, near)];

	for (let step = 0; step < steps; step++) {
		const right = foot - (step + 0.5) * tread,
			up = (step + 1) * rise;

		track(context, [view.spot(right, up, near), view.spot(right, up + 31, near)], '#2c3034', 1);
	}

	track(context, rail(31), '#7c4c28', 3);
	track(context, rail(32), '#b47c48', 1);
	paintBox(context, view, { left: foot + 1, right: foot + 5, high: 42, far: near + 2, near: near - 2 },
		{ side: '#8c5c34', front: '#5c3820' });

	ellipse(context, ...view.spot(foot + 3, 45, near).map(Math.round), 3, 3, '#7c4c28');
	rect(context, ...view.spot(foot + 2, 47, near).map(Math.round), 2, 1, '#c89058');
}

//the glass case between informatics and chemistry: birds above, minerals below
function paintCase(context) {
	const box = { left: 118, right: 140, high: 76, far: back, near: back - 9 },
		on = (right, up) => view.spot(right, up, box.near),
		spot = (right, up) => on(right, up).map(Math.round),
		[owlX, owlY] = spot(124, 55.5),
		[jayX, jayY] = spot(134, 55.5);

	polygon(context, view.flat(box.left, box.right + 12, 0, back, box.near - 3), fade('#2a1c18', 0.25));
	paintBox(context, view, box, { top: '#7c5430', side: '#8c6038', front: '#4c2e18' });
	polygon(context, view.along(box.left, 26, 72, back - 1.5, box.near + 1.5), '#c8d0bc');
	paintOn(context, on, 120.5, 137.5, 24, 73, '#d8dcc8');
	paintOn(context, on, 120.5, 137.5, 5, 20, '#7c4c28');
	paintOn(context, on, 128.5, 129.5, 5, 20, '#4c2e18');
	for (const shelf of [38, 54])
		paintOn(context, on, 120.5, 137.5, shelf, shelf + 1.5, '#8c5c34');

	for (const [right, color] of [[124, '#8c58b0'], [129, '#d8b040'], [134, '#58a878']]) {
		const [x, y] = spot(right, 24);
		polygon(context, [x - 2, y, x - 1, y - 5, x + 1, y - 6, x + 2, y], color);
		rect(context, x - 1, y - 4, 1, 2, '#ffffffa0');
	}

	for (const [right, color] of [[123, '#a0a0a8'], [130, '#c86850'], [135, '#4c5058']]) {
		const [x, y] = spot(right, 39.5);
		ellipse(context, x, y - 2, 2, 2, color);
	}

	//an owl and a jay
	ellipse(context, owlX, owlY - 5, 3, 5, '#8c6840');
	rect(context, owlX - 2, owlY - 9, 2, 2, '#f0d860');
	rect(context, owlX + 1, owlY - 9, 2, 2, '#f0d860');
	ellipse(context, jayX, jayY - 4, 3, 3, '#b88c74');
	rect(context, jayX - 1, jayY - 9, 3, 3, '#b88c74');
	rect(context, jayX + 2, jayY - 8, 2, 1, '#202020');
	rect(context, jayX - 3, jayY - 4, 3, 2, '#4080c8');
	polygon(context, [...on(121, 72), ...on(126, 72), ...on(123, 26), ...on(121, 26)], '#ffffff30');
}

//the notice board with the timetable between chemistry and physics, and photos of the classes by the corner
function paintNotices(context) {
	paintOn(context, onBack, 189, 210, 42, 80, '#6c4424');
	paintOn(context, onBack, 190, 209, 43.5, 78.5, '#4c7c58');
	paintOn(context, onBack, 191, 201.5, 47, 76, '#f8f4e8');
	for (let hour = 0; hour < 5; hour++) {
		for (let day = 0; day < 4; day++)
			paintOn(context, onBack, 191.8 + day * 2.4, 193.6 + day * 2.4, 48.5 + hour * 5.2, 52 + hour * 5.2,
				['#d88868', '#7898c0', '#e0c060', '#88b078', '#d8d4c8'][(hour * 3 + day * 2) % 5]);
	}

	paintOn(context, onBack, 202.5, 208, 62, 76, '#f0e080');
	paintOn(context, onBack, 203.2, 207.3, 68, 69.5, '#8c7c30');
	paintOn(context, onBack, 203.2, 206.3, 72, 73.5, '#8c7c30');
	paintOn(context, onBack, 202.8, 207.6, 46, 59, '#f4d0d0');
	paintOn(context, onBack, 203.6, 206.8, 49.5, 51, '#a05858');
	paintOn(context, onBack, 203.6, 206.8, 54, 55.5, '#a05858');

	for (const low of [48, 66]) {
		paintOn(context, onBack, 253, 262, low, low + 14, '#4c2e18');
		paintOn(context, onBack, 254, 261, low + 1.5, low + 12.5, '#c8bca0');
		paintOn(context, onBack, 254.8, 260.2, low + 2.5, low + 7, '#50545c');
	}
}

//the lamps of milk glass under the ceiling, and their light on it
function paintLamps(context) {
	for (const [right, away] of lamps) {
		const size = view.scale(away, right),
			[x, y] = view.spot(right, ceiling - 9, away).map(Math.round),
			top = Math.round(view.spot(right, ceiling, away)[1]);

		glow(context, x, y - 2, Math.round(size * 30), Math.round(size * 14), '#fff4d4', 0.55, 12);
		rect(context, x, top, 1, y - top, '#6c6458');
		ellipse(context, x, top + 1, 3, 1, '#8c8470');
		ellipse(context, x, y, Math.round(size * 6), Math.round(size * 5), '#c8bc98');
		ellipse(context, x, y - 1, Math.round(size * 6), Math.round(size * 5) - 1, '#f4eed8');
		ellipse(context, x - 1, y - 2, Math.round(size * 4), Math.round(size * 3), '#fffce8');
	}
}

//the bench by the windows: a board on two legs, and a leather satchel that somebody has left on it
function paintBench(context) {
	const { left, right, low, high, near } = satchel,
		middle = (left + right) / 2;

	polygon(context, view.flat(seat.left - 2, seat.right + 8, 0, seat.far + 4, seat.near), fade('#2a1c18', 0.3));
	for (const leg of legs)
		paintBox(context, view, leg, { side: '#a87844', front: '#6c4420' });

	paintBox(context, view, seat, { top: '#d8a868', side: '#b88448', front: '#8c5c30' });
	polygon(context, view.flat(seat.left, seat.right, seat.high, seat.far, seat.far - 1.5), '#ecc488');
	paintBox(context, view, satchel, { top: '#c07c3c', side: '#b47034', front: '#8c5024' });
	polygon(context, view.facing(left, right, low + 5.5, high, near), '#a86430');
	polygon(context, view.facing(left, right, low + 5.5, low + 6.5, near), '#6c3c18');
	for (const strap of [left + 3, right - 5.5]) {
		polygon(context, view.facing(strap, strap + 2.5, low + 2, high, near), '#70421c');
		polygon(context, view.facing(strap, strap + 2.5, low + 3.5, low + 6, near), '#e8d080');
	}

	track(context, [[-4, 0], [-3, 4], [3, 4], [4, 0]].map(([right, up]) => view.spot(middle + right, high + up, near + 3)), '#70421c', 2);
}

//somebody behind frosted glass
const shadow = { coat: '#8c8468' };

//the pupils with their bags: one who leaves and one who comes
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

//where the pupil is, his size, how he is turned and how far away he is, so far along his way down the stairs, out of the recess
//and off to the left
function pupilAt(part) {
	const { near, foot, tread, rise } = flight,
		ways = [[foot + 5, near + 14, foot - 10, back - 7, -1], [foot - 10, back - 7, foot - 58, back - 7, -1]];

	if (part < 0.5) {
		const right = foot - 54 + 58 * part * 2,
			step = Math.max(-1, Math.floor((foot - right) / tread));

		return [...view.spot(right, (step + 1) * rise, near + 14), view.scale(near + 14, right), 1, near + 14];
	}

	const [fromRight, fromAway, toRight, toAway, dir] = ways[part < 0.66 ? 0 : 1],
		along = part < 0.66 ? (part - 0.5) / 0.16 : (part - 0.66) / 0.34,
		right = fromRight + (toRight - fromRight) * along,
		away = fromAway + (toAway - fromAway) * along;

	return [...view.spot(right, 0, away), view.scale(away, right), dir, away];
}

//what goes on behind the doors, a pupil on the stairs, and the clock
function paintLife(context, time, g) {
	//something is boiling in chemistry: a green glow and steam from under the door
	const glow = 0.5 + Math.sin(time / 700) * 0.3 + Math.sin(time / 170) * 0.1,
		from = doors.chemistry[1],
		[x, y] = onBack(from + wide / 2).map(Math.round);

	paintOnDoor(context, 'chemistry', 0.02, 0.98, 0, 0.02, '#b8f890');
	paintOnDoor(context, 'chemistry', 0.2, 0.8, 0.32, 0.53, fade('#70e050', glow * 0.47));
	paintOnDoor(context, 'chemistry', 0.04, 0.96, 0.61, 0.71, fade('#70e050', glow * 0.59));
	polygon(context, [...onBack(from), ...onBack(from + wide), ...view.spot(from + wide + 5, 0, back - 20),
		...view.spot(from + 5, 0, back - 20)], fade('#90f070', glow * 0.275));

	for (let puff = 0; puff < 6; puff++) {
		const age = (time / 2600 + puff / 6) % 1;
		ellipse(context, Math.round(x + (puff % 3 - 1) * 9 + age * 8 + Math.sin(time / 500 + puff) * 2), Math.round(y + 2 - age * 26),
			2 + Math.round(age * 4), 1 + Math.round(age * 3), fade('#f0f8e8', (1 - age) * 0.43));
	}

	//the students of physics, seen through the frosted glass
	paintOnDoor(context, 'physics', 0.04, 0.96, 0.61, 0.71, '#f0e4b0');
	paintOnDoor(context, 'physics', 0.2, 0.8, 0.32, 0.53, '#e8dcb0');
	for (const [speed, offset, tall] of [[2300, 0, 0.14], [3100, 2, 0.17]]) {
		const along = 0.5 + Math.sin(time / speed + offset) * 0.2;
		const [wall, from] = doors.physics,
			[x, low] = wall(from + wide * along, 0.32 * 110),
			[, high] = wall(from + wide * along, (0.36 + tall) * 110);

		//only as much of him as fits into the pane
		paintPerson(context, x, low + 20, (low - high) + 20, shadow, { low, tint: '#8c8468' });
	}

	//the monitors of informatics
	const blue = ['#88a8e8', '#7898dc', '#9cb8f0', '#80a4e4'][Math.floor(time / 180 + Math.sin(time / 900) * 3) & 3];
	paintOnDoor(context, 'informatics', 0.04, 0.96, 0.61, 0.71, blue);
	paintOnDoor(context, 'informatics', 0.2, 0.8, 0.32, 0.53, blue);
	paintOnDoor(context, 'informatics', 0.48, 0.52, 0.61, 0.71, '#8c5c34');
	paintOnDoor(context, 'informatics', 0.05, 0.95, 0, 0.012, blue);

	//now and then a pupil comes down the stairs and leaves, and the next time one comes in and goes up
	const walk = time % 16000 / 3800;
	if (walk < 1) {
		const up = Math.floor(time / 16000) % 2,
			[pupilX, pupilY, size, dir, away] = pupilAt(up ? 1 - walk : walk);

		paintPerson(context, pupilX, pupilY, 50 * size, pupils[up], { dir: (up ? -dir : dir) > 0 ? 'E' : 'W', walk: strolled(time, 0.75) });

		//on the stairs he is behind the banister
		if (away > flight.near)
			paintBanister(context);
	}

	paintClock(context, time, g.flag('afternoon'));
}

//the clock over the glass case; it starts at ten past ten, or at ten past four once Marinel has waited on the bench
function paintClock(context, time, afternoon) {
	const minutes = (afternoon ? 250 : 610) + time / 60000,
		[x, y] = onBack(129, 96).map(Math.round),
		hand = (part, length, color) =>
			track(context, [[x, y], [x + Math.sin(part * Math.PI * 2) * length, y - Math.cos(part * Math.PI * 2) * length]], color, 1);

	ellipse(context, x, y, 9, 9, '#3c3c3c');
	ellipse(context, x, y, 8, 8, '#f8f6ec');
	for (const [dx, dy] of [[0, -7], [6, 0], [0, 6], [-7, 0]])
		rect(context, x + dx, y + dy, 1, 1, '#202020');

	hand(minutes / 720, 4, '#202020');
	hand(minutes / 60, 6, '#202020');
	hand(Math.floor(time / 1000) / 60, 6, '#c83030');
}
