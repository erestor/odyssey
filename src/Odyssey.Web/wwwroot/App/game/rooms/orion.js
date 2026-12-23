import { ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { paintPerson } from '../people.js';
import { boxFaces, camera, paintBox, paintInFront, paintShaded, paintShadows, smallLettering } from '../view.js';

const dontLook = g => g.say('receptionist', 'orion.pleaseDontLookAtAnything'), //Please don't look at anything. Company policy.
	//Orion is seen from behind its reception desk, beside the glass door, by a camera turned to the right: the wall with the staff door and
	//the programmers runs away to the corner on its right, and the wall with the shelves comes from that corner towards the camera.
	//A place in the room is given as for camera in view.js, and what stands in it as boxes.
	view = camera([80, 54], 78, 300, 0.36),
	backZ = 300, //how far away the wall with the programmers is
	rightX = 300, //and how far to the right the one with the shelves
	ceiling = 90,
	floor = (...places) => places.flatMap(([right, away]) => view.spot(right, 0, away).map(Math.round)),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	//the rectangle of the screen that boxes take up, for a hotspot
	bounds = (...boxes) => {
		const corners = boxes.flatMap(faces).flat(),
			xs = corners.filter((_, index) => index % 2 === 0),
			ys = corners.filter((_, index) => index % 2 === 1),
			x = Math.floor(Math.min(...xs)),
			y = Math.floor(Math.min(...ys));

		return { x, y, width: Math.ceil(Math.max(...xs)) - x, height: Math.ceil(Math.max(...ys)) - y };
	},
	staffDoor = { left: 36, right: 66, high: 64 },
	cooler = { left: 71, right: 84, high: 30, far: 299, near: 287 },
	bottle = { left: 72, right: 83, low: 32, high: 47, far: 298, near: 288 },
	poster = { left: 124, right: 158, low: 46, high: 87 },
	//the desks of the programmers, in one row along the wall, and the three who sit behind them
	bench = { left: 162, right: 276, high: 23, far: 276, near: 258 },
	programmers = [
		{ left: 162, hair: '#5c3820', skin: '#e0b090', glow: '#58d878' },
		{ left: 200, hair: '#1c1a20', skin: '#d8a888', glow: '#68a8f0', glasses: true },
		{ left: 238, hair: '#c07838', skin: '#f0c0a0', glow: '#f0a048' }
	],
	//a monitor stands on the left of its desk, and who works at it sits behind it as the camera sees them
	monitorOf = ({ left }) => ({ left: left + 5, right: left + 21, low: 24.5, high: 40, far: 274, near: 262 }),
	seatOf = ({ left }) => [left + 24, 285],
	shelves = { right: 291, low: 0, high: 82, far: 281, near: 228 },
	stack = { left: 279, far: 298, near: 284 },
	//the reception desk is a round counter, and the camera looks over the far side of it from within
	counter = { right: -40, away: 50, inner: 92, outer: 112, high: 30, from: 0.2, to: 1.25 },
	//a place on the round of the counter, so far from its middle, and the round between two angles
	onCounter = (angle, reach, up = counter.high) => view.spot(counter.right + Math.cos(angle) * reach, up, counter.away + Math.sin(angle) * reach),
	round = (reach, from, to, up) => Array.from({ length: 17 }, (_, step) => onCounter(from + (to - from) * step / 16, reach, up)).flat(),
	phoneAt = onCounter(1, 98).map(Math.round),
	bookAt = onCounter(0.8, 96).map(Math.round),
	bellAt = onCounter(0.5, 102).map(Math.round),
	//the models that hang from the ceiling
	models = [
		{ right: 52, up: 70, away: 262, size: 9, pace: 5200, color: '#8c98a4', nose: '#c83838' },
		{ right: 150, up: 73, away: 216, size: 7, pace: 4100, color: '#586848', nose: '#d8c050' },
		{ right: 212, up: 71, away: 258, size: 10, pace: 6300, color: '#b8c4d0', nose: '#3060c0' },
		{ right: 246, up: 74, away: 196, size: 8, pace: 4700, color: '#3c4450', nose: '#e08030' }
	];

//inside Orion Systems: a woman at the door makes sure nobody sees anything, and gives away a display box just to be rid of Marinel
export default {
	name: 'rooms.orion',
	music: 'indoors',
	background: paintBackground,
	walkArea: [...floor([34, 282], [116, 282], [116, 270], [156, 270], [156, 252], [272, 252], [272, 232], [254, 226], [254, 176]), 310, 172,
		284, 180, 282, 199, 0, 199, 0, 142],
	scaling: { top: 126, topScale: 1.0, bottom: 199, bottomScale: 1.4 },
	entries: {
		door: { x: 206, y: 192, dir: 'N', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('receptionist', 'orion.welcomeToOrionSystemsHow'); //Welcome to Orion Systems! How can I help you? Please don't look at anything.
	},
	onUpdate: standInTheWay,
	objects: [
		{
			id: 'door',
			name: 'orion.door',
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 206, y: 194, dir: 'S' },
			look: g => g.say('orion.glassDoorBackToNamesti'), //The glass door. Back to Náměstí Republiky.
			exit: { room: 'orionOutside', entry: 'orion' }
		},
		{
			id: 'shelves',
			name: 'orion.shelves',
			polygon: view.along(shelves.right, shelves.low, shelves.high, shelves.far, shelves.near).map(Math.round),
			look: dontLook,
			interact: dontLook
		},
		{
			id: 'computers',
			name: 'orion.computers',
			...bounds({ ...bench, high: 50, far: 286 }),
			baseline: 1,
			draw: paintProgrammers,
			look: dontLook,
			interact: dontLook
		},
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			//the reception desk is nearer to the camera than anybody can come
			id: 'counter',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, counterShapes(), paintBackground)
		},
		{
			id: 'plant',
			baseline: 1001,
			draw: paintPlant
		}
	]
};

//wherever Marinel stops, the woman comes and stands between him and whatever he could be looking at
function standInTheWay(g) {
	const woman = g.actor('receptionist'),
		{ player } = g;

	if (player.walking) {
		if (woman.walking)
			woman.stop();

		return;
	}

	if (woman.walking)
		return;

	const left = woman.x < player.x ? player.x > 60 : player.x > 236,
		x = player.x + (left ? -28 : 28),
		y = player.y > 184 ? 170 : Math.max(146, player.y);

	if (Math.abs(woman.x - x) > 8 || Math.abs(woman.y - y) > 8)
		g.walk(x, y, 'receptionist');
	else
		g.face(player.y > 184 ? 'S' : player, 'receptionist');
}

//a rectangle that faces along the room, one that runs along it and one that lies flat, as for camera in view.js
function facing(context, from, to, low, high, away, color) {
	polygon(context, view.facing(from, to, low, high, away), color);
}

function along(context, right, far, near, low, high, color) {
	polygon(context, view.along(right, low, high, far, near), color);
}

function lying(context, left, right, up, far, near, color) {
	polygon(context, view.flat(left, right, up, far, near), color);
}

//The light: the low afternoon sun comes in through the glass front behind the camera, from the left, and lays warm slanting stripes
//on the carpet and warms the wall with the shelves; the strip lights in the ceiling wash the top of the back wall, and the monitors
//light the wall behind the programmers.
function paintBackground(context, width, height) {
	paintShell(context, width, height);
	paintCast(context, width, height);
	paintDoor(context);
	paintCooler(context);
	paintWhiteboard(context);
	paintPoster(context);
	paintChair(context);
	paintShelves(context);
	paintStack(context);
	paintWorkstations(context);
	paintSheet(context);
	paintReception(context);
	finish(context, width, height, { light: '#f8e8c8', shade: '#1c1c2c', tone: 0.18, vignette: 0.42, colors: 192 });
}

//the ceiling of square panels with strip lights, the walls with a blue stripe, and the floor of carpet tiles with the sun on it
function paintShell(context, width, height) {
	const [cornerX, cornerTop] = view.spot(rightX, ceiling, backZ).map(Math.round),
		cornerFoot = Math.round(view.spot(rightX, 0, backZ)[1]),
		lights = [],
		walls = [(low, high, color) => facing(context, -20, rightX, low, high, backZ, color),
			(low, high, color) => along(context, rightX, backZ, 130, low, high, color)];

	rect(context, 0, 0, width, 70, '#8c94a0');
	for (let row = 0; row < 8; row++) {
		for (let column = -3; column < 10; column++) {
			const left = column * 30,
				far = backZ - row * 30,
				light = row % 2 === 0 && (column + row) % 4 === 1;

			lying(context, left + 0.6, left + 29.4, ceiling, far - 0.6, far - 29.4, light ? '#fcfcf4' : ['#b4b8c4', '#bcc0ca', '#c4c8d0'][row % 3]);
			if (light) {
				lying(context, left + 13, left + 17, ceiling, far - 0.6, far - 29.4, '#d0d8e4');
				lights.push(view.spot(left + 15, ceiling, far - 15));
			}
		}
	}
	for (const [x, y] of lights)
		glow(context, x, y, 34, 10, '#f8fcff', 0.4, 12);

	paintShaded(context, view.facing(-20, rightX, 0, ceiling, backZ), ['#f4ece0', '#e4e0dc', '#cacad0', '#aeb2bc'], 16);
	paintShaded(context, view.along(rightX, 0, ceiling, backZ, 130), ['#fff4dc', '#f4e8d0', '#dcd4c4', '#c0bab0'], 16);
	for (const right of [60, 150, 240])
		glow(context, ...view.spot(right, ceiling - 1, backZ), 46, 34, '#fffcf0', 0.45, 14);

	for (const wall of walls) {
		wall(44, 48.6, '#3060b0');
		wall(47.7, 48.6, '#5884cc');
		wall(44, 44.9, '#24489a');
		wall(42, 43, '#3060b0');
		wall(0, 4, '#8c949e');
		wall(3.2, 4, '#b4bcc6');
	}
	rect(context, cornerX, cornerTop, 1, cornerFoot - cornerTop, fade('#3a3c4c', 0.25));
	facing(context, -20, rightX, ceiling - 1, ceiling, backZ, fade('#3a3c4c', 0.2));

	paintShaded(context, [...view.spot(-20, 0, backZ), ...view.spot(rightX, 0, backZ), ...view.spot(rightX, 0, 130), width, height, 0, height],
		['#949aa4', '#7c828e', '#5e636e'], 14);

	for (let row = 0; row < 9; row++) {
		for (let column = -2; column < 13; column++) {
			if ((row + column) % 2)
				lying(context, column * 24, Math.min(rightX, column * 24 + 24), 0, backZ - row * 24, backZ - row * 24 - 24, fade('#ffffff', 0.05));
		}
	}

	//the sun through the panes of the front, between the shadows of their frames, fading out as it reaches into the room
	for (let pane = 0; pane < 5; pane++) {
		paintSun(context, 66 + pane * 34, 26, 150, fade('#f8d898', 0.24));
		paintSun(context, 70 + pane * 34, 18, 84, fade('#fff0c0', 0.12));
	}
}

//a stripe of sun on the floor, slanting to the right as it goes into the room
function paintSun(context, left, wide, reach, color) {
	const from = 96,
		lean = 0.42;

	polygon(context, [...view.spot(left, 0, from), ...view.spot(left + wide, 0, from), ...view.spot(left + wide + reach * lean, 0, from + reach),
		...view.spot(left + reach * lean, 0, from + reach)], color);
}

//the sun comes from the left of the camera, so everything throws its shadow to the right and away, on the floor and on the wall behind
function paintCast(context, width, height) {
	paintShadows(context, width, height, [
		view.facing(staffDoor.right, staffDoor.right + 2, 0, staffDoor.high, backZ),
		view.facing(cooler.right, cooler.right + 4, 0, 44, backZ),
		view.flat(cooler.left, cooler.right + 3, 0, cooler.near, cooler.near - 3),
		view.facing(92, 126, 22, 60, backZ),
		view.flat(90, 124, 0, 297, 284),
		view.facing(poster.right, poster.right + 2, poster.low - 1.5, poster.high - 2, backZ),
		view.facing(poster.left + 2, poster.right, poster.low - 1.5, poster.low, backZ),
		view.flat(bench.left, bench.right, 0, bench.near, bench.near - 4),
		view.flat(282, shelves.right, 0, shelves.far, shelves.near - 4),
		view.flat(stack.left - 2, stack.left + 22, 0, stack.near, stack.near - 4),
		view.flat(254, 262, 0, 213, 164)
	], '#1c1c2c', 0.3);
}

//nobody has asked what is behind it, as the sign answers that; over it the three stars of Orion's belt
function paintDoor(context) {
	const { left, right, high } = staffDoor,
		[x, y] = view.spot(left + 6, 58, backZ).map(Math.round);

	facing(context, left - 2, right + 2, 0, high + 2, backZ, '#6c7682');
	paintShaded(context, view.facing(left, right, 0, high, backZ), ['#b8c4d0', '#a4b0bc', '#8c98a6'], 8, true);
	facing(context, left, right, high - 1, high, backZ, '#d8e0e8');
	facing(context, left, left + 1, 0, high, backZ, fade('#2a2c3c', 0.25));
	facing(context, right - 5, right - 3, 28, 32, backZ, '#505860');
	facing(context, right - 5, right - 4, 31, 32, backZ, '#c8d0d8');
	rect(context, x, y, 18, 21, '#f4f0e4');
	rect(context, x, y + 21, 18, 1, fade('#2a2c3c', 0.3));
	rect(context, x, y, 18, 1, '#c83030');
	for (const [line, text] of ['DO', 'NOT', 'LOOK'].entries())
		smallLettering(context, text, x + 9 - text.length * 2, y + 2 + line * 6, '#c83030');

	paintShaded(context, view.facing(left + 3, right - 3, 70, 84, backZ), ['#3466b0', '#1a3464'], 6);
	for (const [star, up] of [[left + 8, 74], [left + 15, 77], [left + 22, 80]]) {
		const [starX, starY] = view.spot(star, up, backZ).map(Math.round);
		glow(context, starX + 0.5, starY + 0.5, 5, 5, '#f8f0c0', 0.4, 8);
		rect(context, starX - 2, starY, 5, 1, '#f8f0c0');
		rect(context, starX, starY - 2, 1, 5, '#f8f0c0');
		rect(context, starX - 1, starY - 1, 3, 3, '#ffffff');
	}
}

//the water cooler; its bubbles are in paintLife
function paintCooler(context) {
	const { left, right, high, near } = cooler,
		on = (from, to, low, top, color) => facing(context, from, to, low, top, near, color);

	paintBox(context, view, cooler, { top: '#f8f8f8', side: '#a8b0ba', front: '#eceff2' });
	on(left, left + 1, 0, high, '#ffffff');
	on(right - 5.5, right - 2.5, 0, high, '#d8dce2');
	on(right - 2.5, right, 0, high, '#b0b8c2');
	on(left + 2, right - 3, 19, 25.6, '#a0a8b0');
	on(left + 2, right - 3, 24.7, 25.6, '#7c848e');
	on(left + 3, left + 5, 22, 25, '#3070d0');
	on(left + 7, left + 9, 22, 25, '#d04040');
	on(left, right, 0, 1, '#8c949c');
	paintBox(context, view, { left: left + 4, right: right - 4, low: high, high: bottle.low, far: 295, near: 291 },
		{ side: '#5c9cd0', front: '#70b0e0' });

	paintBox(context, view, bottle, { top: '#c8e4f8', side: '#5c9cd0', front: '#a8d4f0' });
	facing(context, bottle.left, bottle.right, bottle.low, bottle.high - 4, bottle.near, '#78b8e8');
	facing(context, bottle.left + 1, bottle.left + 2, bottle.low + 2, bottle.high - 1, bottle.near, '#f0fcff');
	facing(context, bottle.right - 2, bottle.right, bottle.low + 1, bottle.high - 1, bottle.near, '#5c9cd0');
}

//on wheels, with its written side to the wall; one corner of a drawing on paper hangs over the edge
function paintWhiteboard(context) {
	const away = 291,
		[x, y] = view.spot(121, 60, away).map(Math.round);

	for (const post of [93, 121]) {
		lying(context, post - 1, post + 3, 1.6, away + 6, away - 6, '#586068');
		for (const wheel of [away + 5, away - 6])
			facing(context, post, post + 2, 0, 1.6, wheel, '#24262a');

		facing(context, post, post + 2, 1.6, 60, away, '#70787f');
		facing(context, post, post + 0.8, 1.6, 60, away, '#a8b0b8');
	}

	facing(context, 91, 125, 22, 60, away, '#d0d4d8');
	facing(context, 91, 125, 59, 60, away, '#eef0f2');
	paintShaded(context, view.facing(93, 123, 24, 58, away), ['#c09468', '#a8845c', '#8c6c4c'], 8);
	for (const seam of [36, 47])
		facing(context, 93, 123, seam, seam + 0.8, away, fade('#4a3020', 0.3));

	facing(context, 107, 109, 24, 58, away, '#b8b8b8');
	polygon(context, [x - 9, y - 3, x + 1, y - 3, x + 1, y + 5, x - 5, y + 3], '#f8f8f0');
	polygon(context, [x - 5, y + 3, x + 1, y + 5, x + 1, y + 6, x - 5, y + 4], fade('#2a2c3c', 0.3));
	rect(context, x - 4, y - 1, 4, 1, '#3060c0');
	rect(context, x - 2, y + 1, 2, 1, '#3060c0');
}

//the jet over a sunset, in a frame, with the day the game came out; it is painted in its own dots, so many to a unit of the wall
function paintPoster(context) {
	const { left, right, low, high } = poster,
		dot = view.scale(backZ, (left + right) / 2),
		on = (x, y, wide, tall) => view.facing(left + x / dot, left + (x + wide) / dot, high - (y + tall) / dot, high - y / dot, backZ),
		at = (x, y) => view.spot(left + x / dot, high - y / dot, backZ).map(Math.round),
		wide = Math.round((right - left) * dot),
		tall = Math.round((high - low) * dot),
		[sunX, sunY] = at(wide / 2, 23),
		[jetX, jetY] = at(wide / 2, 19);

	polygon(context, on(0, 0, wide, tall), '#2c3038');
	polygon(context, on(0, 0, wide, 1), '#5c6270');
	paintShaded(context, on(2, 2, wide - 4, 22), ['#283c78', '#6c4878', '#c85848', '#f8b848'], 16);
	glow(context, sunX, sunY, 12, 5, '#f8e8a0', 0.8, 10);
	ellipse(context, sunX, sunY, 7, 4, '#f8e8a0');
	polygon(context, on(2, 24, wide - 4, tall - 26), '#18244c');
	polygon(context, on(2, 24, wide - 4, 1), '#f0a050');
	smallLettering(context, 'STRIKE', ...at(4, 3), '#f8f0d0');
	smallLettering(context, 'CAPTAIN', ...at(2, 9), '#f8d048');

	//the jet, climbing to the right with its burner on
	polygon(context, [jetX - 10, jetY + 4, jetX + 2, jetY - 3, jetX + 9, jetY - 6, jetX + 6, jetY - 2, jetX - 4, jetY + 5], '#20242c');
	polygon(context, [jetX - 4, jetY + 1, jetX - 7, jetY - 4, jetX - 5, jetY - 4, jetX + 2, jetY - 2], '#343a44');
	polygon(context, [jetX - 1, jetY + 2, jetX + 5, jetY + 6, jetX + 8, jetY + 5, jetX + 4, jetY - 1], '#343a44');
	glow(context, jetX - 12, jetY + 6, 5, 3, '#f8d070', 0.8, 8);
	rect(context, jetX - 13, jetY + 5, 4, 2, '#f8f0a0');
	rect(context, jetX + 4, jetY - 4, 2, 1, '#78c0f0');
	smallLettering(context, '11', ...at(3, 26), '#f8f0d0');
	smallLettering(context, 'MAR', ...at(13, 26), '#f8f0d0');
	smallLettering(context, '1994', ...at(8, 32), '#f8d048');
	polygon(context, on(2, 2, 1, tall - 4), '#ffffff30');
}

//for visitors, with its back to the room: it faces the wall
function paintChair(context) {
	const left = 132,
		right = 149,
		near = 284;

	for (const leg of [left, right - 1.5]) {
		facing(context, leg, leg + 1.5, 0, 13, near + 13, '#50565e');
		facing(context, leg, leg + 1.5, 0, 13, near, '#50565e');
		facing(context, leg, leg + 0.7, 0, 13, near, '#8c949e');
	}

	along(context, left, near + 14, near, 11.5, 13.5, '#8c2c24');
	facing(context, left, right, 11.5, 13.5, near, '#8c2c24');
	along(context, left, near + 1.5, near, 13.5, 31, '#8c2c24');
	paintShaded(context, view.facing(left, right, 15, 31, near), ['#e8705c', '#d05040', '#b84034'], 6);
	facing(context, left, right, 30.2, 31, near, '#f08068');
}

//the three desks in a row, whose fronts hide the legs of who sits behind them, and what lies on them; the monitors and the programmers
//are in paintProgrammers, and their screens light the wall behind them
function paintWorkstations(context) {
	const { left, right, high, far, near } = bench;
	for (const programmer of programmers) {
		const [seat, away] = seatOf(programmer);
		glow(context, ...view.spot(seat - 6, 44, backZ), 22, 18, programmer.glow, 0.5, 12);

		//the back of his chair
		facing(context, seat - 10, seat + 10, 20, 41, away + 5, '#3a3e4a');
		facing(context, seat - 10, seat + 10, 40, 41, away + 5, '#5c6270');
	}

	along(context, left, far, near, 0, high, '#585e68');
	paintShaded(context, view.facing(left, right, 0, high - 2, near), ['#9aa2ac', '#868e98', '#6c727c'], 8);
	facing(context, left, right, high - 2.6, high - 2, near, '#585e68');
	facing(context, left, right, 0, 1.6, near, '#4c525c');
	lying(context, left, right, high, far, near, '#e0d0b0');
	along(context, left, far, near, high - 2, high, '#b8a888');
	facing(context, left, right, high - 2, high, near, '#c8b898');
	track(context, [view.spot(left, high, near), view.spot(right, high, near)], '#f4e8cc', 1);

	for (const programmer of programmers) {
		const from = programmer.left,
			[stickX, stickY] = view.spot(from + 30, high, near + 4).map(Math.round);

		if (from > left) {
			facing(context, from - 0.5, from, 0, high - 2, near, '#5c626c');
			facing(context, from, from + 0.8, 0, high - 2, near, '#a8b0b8');
		}

		//a joystick, and headphones that hang from a hook on the desk
		rect(context, stickX - 2, stickY - 2, 5, 2, '#24262c');
		rect(context, stickX, stickY - 7, 1, 5, '#24262c');
		rect(context, stickX - 1, stickY - 9, 3, 2, '#c83030');
		rect(context, stickX - 1, stickY - 9, 1, 1, '#f07068');
		facing(context, from + 26, from + 32, 17, 18, near, '#24262c');
		facing(context, from + 25, from + 27, 13, 17, near, '#24262c');
		facing(context, from + 31, from + 33, 13, 17, near, '#24262c');
	}
}

//a monitor from behind, turned a little, so that one edge of its glass can be seen from the door, and nothing more
function paintMonitor(context, programmer, light) {
	const box = monitorOf(programmer),
		{ left, right, low, high, far, near } = box;

	paintBox(context, view, { left: left + 3, right: right - 3, low: bench.high, high: low, far: far - 2, near: near + 3 },
		{ side: '#8c8474', front: '#b0a894' });

	paintBox(context, view, box, { top: '#e8e0cc', side: '#a8a08c', front: '#d0c8b4' });
	facing(context, left, right, high - 0.8, high, near, '#e8e0cc');
	facing(context, left + 3, right - 3, low + 2, high - 3, near, '#b8b09c');
	for (let up = low + 3.5; up < high - 4; up += 2)
		facing(context, left + 5, right - 5, up, up + 0.9, near, '#807a6c');

	track(context, [view.spot(left, high, far), view.spot(right, high, far)], light, 1);
	track(context, [view.spot(left, low + 1, far), view.spot(left, high, far)], light, 1);
}

//The programmers look over their monitors at whoever has come, and one by one go down behind them when he comes near. Each is painted
//behind his desk and his monitor is painted over him, so that he really sits behind it.
function paintProgrammers(context, time, g) {
	for (const [index, programmer] of [...programmers.entries()].reverse()) {
		const [stepX, stepY] = floor([seatOf(programmer)[0], bench.near - 8]),
			gap = Math.hypot(g.player.x - stepX, (g.player.y - stepY) * 1.6),
			down = Math.min(1, Math.max(0, (50 - gap) / 16)) * 15,
			peeps = (time + index * 2300) % 7000 < 2600;

		paintProgrammer(context, programmer, (peeps ? 51 : 47) - down, time % 3700 > 160 + index * 50);
		paintMonitor(context, programmer, Math.floor(time / 240 + index * 3) % 5 ? programmer.glow : '#f0f4f8');
	}
}

const coders = new Map(programmers.map(({ hair, skin, glasses }, index) => {
	const look = open => ({
		coat: ['#4c5870', '#5c4c5c', '#4c6058'][index],
		top: 'sweater',
		hair,
		skin,
		cut: ['tousled', 'short', 'long'][index],
		wear: context => {
			if (glasses) {
				rect(context, 4.6, 5.4, 3, 2.4, '#b8e0f8');
				rect(context, 8.4, 5.4, 3, 2.4, '#b8e0f8');
			}
			if (glasses && open) {
				rect(context, 5.8, 6, 1, 1.4, '#202028');
				rect(context, 9.4, 6, 1, 1.4, '#202028');
			}
			if (!open && !glasses) {
				rect(context, 5, 5.4, 2.6, 2, skin);
				rect(context, 8.4, 5.4, 2.6, 2, skin);
			}
			rect(context, 3.6, -1.4, 8.8, 1.2, '#24262c');
			for (const ear of [2.2, 11.6])
				rect(context, ear, 3.4, 2.2, 5, '#24262c');
		}
	});

	return [programmers[index], { ...look(true), blinking: look(false) }];
}));

//one of them in his headphones, the top of his head so high above the floor, with his eyes open or shut; what of him is below
//the top of the desk is not painted
function paintProgrammer(context, programmer, high, awake) {
	const [seat, away] = seatOf(programmer),
		size = view.scale(away, seat),
		[x, foot] = view.spot(seat, 0, away),
		look = coders.get(programmer);

	paintPerson(context, x, foot + (54 - high) * size, 54 * size, awake ? look : look.blinking,
		{ low: view.spot(seat, bench.high, bench.far)[1], tint: `${programmer.glow}38` });
}

//four shelves of games along the right wall, each with a cover of its own, though hardly anybody has seen one this close
function paintShelves(context) {
	const random = seeded(54),
		{ right, high, far, near } = shelves,
		covers = [['#182850', '#f0c040'], ['#a83028', '#f8e0b0'], ['#287048', '#d8f0a0'], ['#68307c', '#f0a0d0'], ['#e0a030', '#402010'],
			['#3078b8', '#f8f8f8'], ['#282830', '#e05030']],
		on = (from, to, low, top, color) => along(context, right, from, to, low, top, color),
		long = (far - near - 4) / 5;

	paintShaded(context, view.facing(right, rightX, 0, high, near), ['#a8b0ba', '#8c949e', '#6c737c'], 8);
	on(far, near, 0, high, '#6c737c');
	paintShaded(context, view.along(right, 2, high - 2, far - 2, near + 2), ['#343a42', '#4c525a'], 8);
	for (let shelf = 0; shelf < 4; shelf++) {
		const foot = 6 + shelf * 19;
		for (let box = 0; box < 5; box++) {
			const from = far - 2.5 - box * long,
				to = from - long + 1.4,
				[color, sign] = covers[Math.floor(random() * covers.length)],
				kind = Math.floor(random() * 4),
				spot = (part, up) => view.spot(right, foot + up, from + (to - from) * part);

			on(from, to, foot, foot + 15, color);
			on(from, from - 0.8, foot, foot + 15, '#ffffff28');
			on(to + 0.8, to, foot, foot + 15, '#00000040');
			on(from - 1, from - 1 - (long - 3) * (0.7 + kind % 2 * 0.2), foot + 11.5, foot + 13.5, sign);
			if (kind === 0)
				polygon(context, [...spot(0.5, 9), ...spot(0.8, 6), ...spot(0.5, 3), ...spot(0.2, 6)], sign);
			else if (kind === 1)
				polygon(context, [...spot(0.1, 2), ...spot(0.8, 9), ...spot(0.6, 2)], sign);
			else if (kind === 2) {
				//a plane from above
				polygon(context, [...spot(0.45, 10), ...spot(0.55, 10), ...spot(0.55, 2), ...spot(0.45, 2)], sign);
				polygon(context, [...spot(0.1, 5), ...spot(0.5, 8.5), ...spot(0.9, 5)], sign);
			}
			else
				polygon(context, [...spot(0.1, 1.5), ...spot(0.4, 8), ...spot(0.6, 5), ...spot(0.9, 1.5)], sign);
		}

		//the board above throws its shadow on the tops of the boxes
		on(far - 2, near + 2, foot + 15, foot + 17, fade('#101420', 0.35));
		on(far - 2, near + 2, foot + 12.5, foot + 15, fade('#101420', 0.18));
		on(far - 2, near + 2, foot - 2, foot, '#8c949e');
		on(far - 2, near + 2, foot - 0.7, foot, '#b4bcc6');
	}

	on(far, near, high - 2, high, '#a8b0ba');
}

//the display boxes of Strike Captain for the shops in the corner, empty and a little crooked
function paintStack(context) {
	for (let box = 0; box < 5; box++)
		paintDisplayBox(context, stack.left + [0, 2, -1, 1, 3][box] * 0.6, box * 10);
}

//one of them, with the name of the game and its jet on the front
function paintDisplayBox(context, left, low) {
	const { far, near } = stack,
		on = (from, to, bottom, top, color) => facing(context, left + from, left + to, low + bottom, low + top, near, color),
		[x, y] = view.spot(left + 11, low + 4, near).map(Math.round);

	paintBox(context, view, { left, right: left + 20, low, high: low + 10, far, near }, { top: '#7098e8', side: '#1c3c80' });
	paintShaded(context, view.facing(left, left + 20, low, low + 10, near), ['#3c6cc8', '#2c58b0'], 4);
	on(0, 20, 0, 0.8, '#1c3c80');
	on(2, 12, 7, 8.6, '#f8d048');
	on(2, 9, 4.6, 5.4, '#f0f0f0');
	polygon(context, [x, y + 3, x + 7, y - 3, x + 5, y, x + 8, y + 2, x + 3, y + 2], '#f0f0f0');
}

//something big under a sheet by the right wall, with a tail fin and a pilot's seat by the look of it
function paintSheet(context) {
	const shape = points => points.flatMap(([right, up, away]) => view.spot(right, up, away));

	//the seat with its headrest at the far end, the body and the fin at the near one, which the sun catches
	paintShaded(context, shape([[260, 0, 213], [260, 26, 212], [264, 45, 208], [271, 47, 202], [274, 36, 196], [275, 31, 188], [277, 35, 182],
		[281, 69, 178], [288, 70, 171], [292, 42, 166], [300, 36, 163], [300, 0, 161], [262, 0, 165]]), ['#f4e2b4', '#e4ce9c', '#ccb484'], 10, true);

	polygon(context, shape([[264, 45, 208], [271, 47, 202], [274, 36, 196], [273, 0, 195], [266, 0, 205]]), '#d4bc8c');
	polygon(context, shape([[274, 36, 196], [275, 31, 188], [277, 35, 182], [278, 0, 181], [273, 0, 195]]), '#c4aa7c');
	polygon(context, shape([[281, 69, 178], [288, 70, 171], [292, 42, 166], [291, 0, 165], [284, 0, 175], [283, 34, 177]]), '#b89c6c');
	polygon(context, shape([[260, 0, 213], [260, 26, 212], [264, 45, 208], [265, 20, 209], [263, 0, 210]]), '#fff0c8');
	for (const [right, up, away, foot] of [[264, 45, 208, 203], [271, 47, 202, 194], [277, 35, 182, 179], [281, 69, 178, 171]])
		track(context, [view.spot(right, up, away), view.spot(right - 1, 1, foot)], '#fff4d0', 1);

	for (const [right, away] of [[268, 199], [279, 177]])
		track(context, [view.spot(right, 22, away), view.spot(right - 1, 1, away - 4)], '#a48c60', 1);
}

//the round reception desk, over which the camera looks into the room: on it a telephone, a visitors' book nobody has signed, and a bell
function paintReception(context) {
	const { inner, outer, high, from, to } = counter,
		shades = ramp(['#1a3464', '#264c88', '#3466b0', '#4c84d0'], 16),
		[phoneX, phoneY] = phoneAt,
		[bookX, bookY] = bookAt,
		[bellX, bellY] = bellAt;

	//its inner side, with the edge of the top over it
	for (let part = 0; part < 16; part++) {
		const start = from + (to - from) * part / 16,
			end = start + (to - from) / 16;

		polygon(context, [...onCounter(start, inner), ...onCounter(end, inner), ...onCounter(end, inner, 0), ...onCounter(start, inner, 0)],
			shades[part]);
	}

	polygon(context, [...round(outer, from, to), ...round(inner, to, from)], '#ece0c4');
	polygon(context, [...round(inner, from, to), ...round(inner, to, from, high - 1.4)], '#c0a474');
	polygon(context, [...round(inner, from, to, high - 1.4), ...round(inner, to, from, high - 2.4)], fade('#101830', 0.3));
	polygon(context, [...round(outer, from, to), ...round(outer - 1.6, to, from)], '#f8ecd0');

	//the telephone
	rect(context, phoneX - 2, phoneY - 1, 30, 2, fade('#2a2c3c', 0.25));
	rect(context, phoneX, phoneY - 10, 26, 9, '#d0d0c8');
	rect(context, phoneX, phoneY - 2, 26, 2, '#888880');
	rect(context, phoneX + 12, phoneY - 8, 9, 5, '#70706c');
	for (let key = 0; key < 6; key++)
		rect(context, phoneX + 13 + key % 3 * 3, phoneY - 7 + Math.floor(key / 3) * 2, 2, 1, '#d0d0c8');

	rect(context, phoneX - 2, phoneY - 15, 30, 4, '#e0e0d8');
	rect(context, phoneX - 2, phoneY - 15, 7, 6, '#b0b0a8');
	rect(context, phoneX + 21, phoneY - 15, 7, 6, '#b0b0a8');
	rect(context, phoneX - 2, phoneY - 15, 30, 1, '#f8f8f0');

	//the book, open at an empty page, with a pen beside it
	polygon(context, [bookX, bookY, bookX + 4, bookY - 12, bookX + 20, bookY - 10, bookX + 19, bookY + 2], '#fcfcf4');
	polygon(context, [bookX + 19, bookY + 2, bookX + 20, bookY - 10, bookX + 36, bookY - 11, bookX + 39, bookY + 1], '#e4e4dc');
	polygon(context, [bookX, bookY, bookX + 19, bookY + 2, bookX + 39, bookY + 1, bookX + 39, bookY + 3, bookX + 19, bookY + 4, bookX, bookY + 2],
		'#3a5a9c');

	for (const line of [-8, -5, -2]) {
		rect(context, bookX + 5, bookY + line, 11, 1, '#c0c8d8');
		rect(context, bookX + 23, bookY + line, 11, 1, '#c0c8d8');
	}
	track(context, [[bookX + 43, bookY - 9], [bookX + 47, bookY + 2]], '#2048a0', 2);

	//the bell
	ellipse(context, bellX, bellY - 1, 11, 3, '#4c3c20');
	ellipse(context, bellX, bellY - 5, 8, 6, '#e0b840');
	rect(context, bellX - 8, bellY - 5, 17, 4, '#e0b840');
	rect(context, bellX - 8, bellY - 2, 17, 1, '#a07c20');
	rect(context, bellX - 5, bellY - 9, 3, 3, '#fff4c0');
	rect(context, bellX - 1, bellY - 13, 3, 3, '#806020');
}

//what of the picture the reception desk takes up, with the things on it
function counterShapes() {
	const { inner, outer, from, to } = counter,
		box = ([x, y], left, right, tall) => [x + left, y - tall, x + right, y - tall, x + right, y + 2, x + left, y + 2];

	return [[...round(outer, from, to), ...round(inner, to, from, 0)], box(phoneAt, -2, 28, 15), box(bookAt, 0, 48, 12), box(bellAt, -11, 11, 13)];
}

//the models turn on their threads, and the cooler bubbles
function paintLife(context, time) {
	for (const { right, up, away, size, pace, color, nose } of models) {
		const turn = Math.sin(time / pace) * 2.4,
			reach = size * view.scale(away, right),
			long = Math.cos(turn) * reach,
			wide = Math.sin(turn) * reach,
			[hookX, hookY] = view.spot(right, ceiling, away).map(Math.round),
			[x, y] = view.spot(right, up, away).map(Math.round),
			sway = Math.round(Math.sin(time / 1900 + x));

		track(context, [[hookX, hookY], [x + sway, y - 2]], '#8c98a4', 1);
		context.save();
		context.translate(sway, 0);
		track(context, [[x - wide, y + 2], [x + wide, y - 1]], color, 2);
		track(context, [[x - long, y], [x + long, y + 1]], color, 3);
		track(context, [[x - long, y - 4], [x - long * 0.8, y]], color, 2);
		rect(context, Math.round(x + long) - 1, y, 2, 2, nose);
		rect(context, Math.round(x + long * 0.4), y - 2, 2, 1, '#a8e0f8');
		context.restore();
	}

	const round0 = time % 6400,
		[x, y] = view.spot(bottle.left + 2, bottle.low + 2, bottle.near).map(Math.round);

	for (let bubble = 0; bubble < 4; bubble++) {
		const rise = (round0 - bubble * 260) / 900;
		if (rise > 0 && rise < 1)
			rect(context, x + bubble * 5 % 7 + Math.round(Math.sin(rise * 9)), Math.round(y - rise * 11), bubble % 2 + 1, 1, '#f0fcff');
	}
}

//the rubber plant by the glass door, nearest to the camera of all; a leaf nods now and then
function paintPlant(context, time) {
	const nod = time % 5300 < 500 ? 2 : 0;
	track(context, [[304, 178], [302, 156], [306, 140]], '#5c4428', 3);
	for (const [x, y, side, color] of [[304, 172, -1, '#1e5430'], [305, 166, 1, '#28683c'], [303, 158, -1, '#2c7444'], [303, 150, 1, '#1e5430'],
		[305, 144, -1, '#348450']]) {
		const drop = side < 0 ? nod : 0;
		polygon(context, [x, y, x + side * 8, y - 9 + drop, x + side * 20, y - 8 + drop, x + side * 25, y + drop, x + side * 14, y + 2 + drop], color);
		track(context, [[x, y], [x + side * 20, y - 3 + drop]], '#58a868', 1);
	}
	polygon(context, [306, 143, 302, 128, 306, 119, 311, 130], '#58a868');
	polygon(context, [288, 177, 320, 177, 318, 200, 292, 200], '#e0dcd0');
	polygon(context, [288, 177, 296, 177, 299, 200, 292, 200], '#f4f0e8');
	rect(context, 286, 174, 34, 6, '#f0ece4');
	rect(context, 290, 174, 27, 2, '#4c3420');
}
