import { ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { area, boxFaces, camera, lettering, oval, paintBox, paintInFront, paintShaded, paintShadows, smallLettering } from '../view.js';

//The shack is seen from its door by a camera that looks straight at the wall with the fireplace, from a little to the right of
//the middle: the desk with the computer stands against that wall at the left, the window is in the left wall and the bunk runs
//along the right one. A place in the room is given as for camera in view.js, and the furniture as boxes.
const view = camera([175, 46], 70, 240),
	backZ = 250, //how far away the wall with the fireplace is
	leftX = -110, //the side walls
	rightX = 72,
	ceiling = 86,
	back = (right, up = 0) => view.spot(right, up, backZ),
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	floor = (...places) => places.flatMap(([right, away]) => place(right, away)),
	at = (right, away, dir) => ({ x: place(right, away)[0], y: place(right, away)[1], dir }),
	face = (context, from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color),
	lay = (context, left, right, up, far, near, color) => polygon(context, view.flat(left, right, up, far, near), color),
	run = (context, right, low, high, far, near, color) => polygon(context, view.along(right, low, high, far, near), color),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	desk = { left: -108, right: -46, low: 21, high: 24, far: backZ, near: 230 },
	crate = { left: -98, right: -68, low: 24, high: 29, far: 248, near: 232 },
	computer = { left: -96, right: -70, low: 29, high: 52, far: 247, near: 233 },
	monitor = area((right, up) => view.spot(right, up, computer.near), -93, -73, 33, 49), //its screen
	//Bob's chair, seen from behind: the seat, and the back with its posts and rails
	seat = { left: -74, right: -58, low: 11, high: 13, far: 227, near: 213 },
	chairBack = [
		{ left: -74, right: -72, high: 29, far: 215, near: 213 },
		{ left: -60, right: -58, high: 29, far: 215, near: 213 },
		{ left: -72, right: -60, low: 25, high: 29, far: 215, near: 213 },
		{ left: -72, right: -60, low: 17, high: 20, far: 215, near: 213 }
	],
	chairFoot = place(seat.left, seat.near)[1],
	breast = { left: -10, right: 46, high: 42, far: backZ, near: 236 },
	chimney = { left: -2, right: 38, low: 42, high: ceiling, far: backZ, near: 240 },
	mantel = { left: -14, right: 50, low: 42, high: 46, far: backZ, near: 231 },
	hearth = { left: -14, right: 50, high: 2, far: 236, near: 224 },
	firebox = [2, 34, 30], //from where to where the opening is, and how high
	fire = view.spot(18, 2, 242).map(Math.round), //the middle of the fire, on the hearth
	candle = view.spot(-103.5, 44, 238.5).map(Math.round), //its flame
	frame = back(-42, 62).map(Math.round), //the corner of the frame for something worth framing
	bunk = { left: 44, right: rightX, high: 12, far: 214, near: 150 },
	//nearest to the camera: a crate with the guitar leaning on it at the left, and the basket of logs at the right
	trunk = { left: -86, right: -56, high: 18, far: 136, near: 112 },
	mug = { left: -75, right: -70.6, low: 18, high: 23, far: 127.4, near: 123 },
	guitarFoot = view.spot(-49, 0, 116),
	guitarSize = view.scale(116),
	//a place on the guitar: how far across from its middle and how far up from its foot; it leans to the left
	onGuitar = (across, up) => [guitarFoot[0] + (across - up * 0.2) * guitarSize, guitarFoot[1] - up * guitarSize],
	basket = view.spot(56, 0, 122).map(Math.round),
	basketRim = Math.round(view.spot(56, 16, 122)[1]);

//inside Bob's shack: the computer and the fireplace that heats instead of the power
export default {
	name: 'rooms.bobInside',
	music: 'indoors',
	background: paintBackground,
	walkArea: floor([-46, 221], [34, 221], [34, 150], [26, 116], [-36, 116], [-42, 146], [-98, 146], [-98, 206], [-46, 206]),
	scaling: { top: 122, topScale: 1.08, bottom: 191, bottomScale: 1.55 },
	entries: {
		door: { ...at(-6, 119, 'N'), sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (!firstVisit)
			return;

		g.actor('bob').face(g.player);
		await g.say('bob', [
			'bobInside.oldaSaysTalkToNobody', //Olda says talk to nobody. I talk to pilots.
			'bobInside.recommendationsCanBeForged' //Recommendations can be forged. Are you a pilot?
		]);
	},
	onUpdate: fly,
	objects: [
		{
			id: 'invitation',
			visible: g => g.flag('bobDone'),
			draw: paintInvitation
		},
		{
			id: 'door',
			name: 'bobInside.door',
			polygon: [100, 191, 230, 191, 230, 199, 100, 199],
			walkTo: at(-6, 117, 'S'),
			look: g => g.say('bobInside.plankDoorBackToRadlicka'), //The plank door, back to Radlická.
			exit: { room: 'bobShack', entry: 'door' }
		},
		{
			id: 'computer',
			name: 'bobInside.computer',
			...area((right, up) => view.spot(right, up, computer.near), computer.left, computer.right, crate.low, computer.high),
			walkTo: at(-84, 204, 'N'),
			draw: paintComputer,
			look: g => g.say('bobInside.zephyr30Paused'), //Zephyr 3.0, paused in the middle of a loop. Bob flies upside down to relax.
			interact: g => g.say('bob', 'bobInside.dontTouchJoystick') //Don't touch the joystick.
		},
		{
			id: 'fireplace',
			name: 'bobInside.fireplace',
			...area((right, up) => view.spot(right, up, breast.near), mantel.left, mantel.right, 0, mantel.high),
			walkTo: at(18, 219, 'N'),
			draw: paintFire,
			look: g => g.say('bobInside.fireplaceOnlyHeatingInShack'), //A fireplace. The only heating in the shack. The power is for the computer.
			interact: g => g.say('bobInside.warmBobsElectricityBillMust') //Warm. Bob's electricity bill must be the lowest in Prague.
		},
		{
			//the back of the chair is in front of Bob, who sits on it with his back to the room
			id: 'chair',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: chairFoot,
			picture: (context, width, height) => paintInFront(context, width, height, chairShapes(), paintBackground)
		},
		{
			//the crate with the guitar and the basket of logs stand in front of everybody
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes(), paintBackground)
		}
	]
};

//Spectral Software's invitation moves Bob, and he names the next two people
export async function giveInvitation(g) {
	g.take('invitation');
	await g.say('bob', [
		'bobInside.spectralSoftware', //Spectral Software...
		'bobInside.dearElitePilotPleaseAccept' //"Dear elite pilot, please accept our invitation to tour our headquarters."
	]);
	await g.say('bob', 'bobInside.theirHeadquartersIveDreamt'); //Their headquarters. I've dreamt of it since Zephyr 1.0.
	await g.say('bobInside.keepItItHasNo'); //Keep it. It has no name on it.
	await g.say('bob', [
		'bobInside.itSaysElitePilotThats', //It says "elite pilot". That's my name now.
		'bobInside.yourePilotAsk' //You're a pilot. Ask.
	]);
	await g.say('bobInside.whereDoesMrOldaLive'); //Where does Mr. Olda live?
	await g.say('bob', [
		'bobInside.dontKnowNobodyDoes', //Don't know. Nobody does. But two people might know more.
		'bobInside.kennedyHeWentToNew', //Kennedy. He went to New York and got rich, nobody knows how. Sends his articles by fax.
		'bobInside.andFukLivesInBunker' //And Fuk. Lives in a bunker by Českomoravská. Films and Spectrums, day and night.
	]);
	g.setFlag('knowsKennedy');
	g.setFlag('knowsFuk');
	g.setFlag('bobDone');
}

let flown = -Infinity; //when Bob last flew, see fly

//nobody talks to Bob: he turns back to his loop
function fly(g) {
	g.actor('bob').face('N');
	flown = g.time;
}

//a shape turned so that it runs clockwise: shapes that run against each other would cut holes into each other where they overlap
function clockwise(shape) {
	let twice = 0;
	for (let i = 0; i < shape.length; i += 2)
		twice += shape[i] * shape[(i + 3) % shape.length] - shape[(i + 2) % shape.length] * shape[i + 1];

	if (twice >= 0)
		return shape;

	const turned = [];
	for (let i = shape.length - 2; i >= 0; i -= 2)
		turned.push(shape[i], shape[i + 1]);

	return turned;
}

//what of the chair is in front of the one who sits on it: the front of the seat, and the back; he sits on the top of the seat
function chairShapes() {
	const { side, front } = boxFaces(view, seat);
	return [side, front, ...chairBack.flatMap(faces)].map(clockwise);
}

//the bouts of the guitar with its neck and head, as shapes
function guitarShapes() {
	const [lowX, lowY] = onGuitar(0, 6.2),
		[highX, highY] = onGuitar(0, 14.6);

	return [oval(lowX, lowY, 6.6 * guitarSize, 6.2 * guitarSize), oval(highX, highY, 5 * guitarSize, 4.6 * guitarSize),
		[...onGuitar(-1.6, 34.5), ...onGuitar(1.6, 34.5), ...onGuitar(1.6, 30), ...onGuitar(1, 30), ...onGuitar(1, 17), ...onGuitar(-1, 17),
			...onGuitar(-1, 30), ...onGuitar(-1.6, 30)]];
}

function nearShapes() {
	const [x, y] = basket;
	return [...faces(trunk), ...faces(mug), ...guitarShapes(), oval(x, basketRim, 30, 13), oval(x, basketRim - 8, 27, 15),
		[x - 30, basketRim, x + 30, basketRim, x + 25, y + 4, x + 14, y + 13, x - 14, y + 13, x - 25, y + 4]].map(clockwise);
}

//the shack is lit by its fire, which throws its light on the floor and the shadows away from itself; the monitor lights the desk
//and a little grey daylight comes in through the grimy window
function paintBackground(context, width, height) {
	paintShell(context, width, height);
	paintFloor(context, width, height);
	paintPilotsWall(context);
	paintFireplace(context);
	paintDesk(context);
	paintHome(context);
	glow(context, fire[0], fire[1] - 8, 116, 66, '#f08830', 0.5, 14);
	glow(context, monitor.x + 10, monitor.y + 8, 32, 24, '#80b0f0', 0.45, 12);
	glow(context, ...view.spot(leftX, 48, 201).map(Math.round), 30, 30, '#b8c8e0', 0.16, 12);
	paintNear(context);
	finish(context, width, height, { light: '#f8c070', shade: '#1a1428', tone: 0.22, vignette: 0.42, colors: 192 });
}

//rough planks all round, beams under the roof and boards on the floor, lit round the fire and darker towards the camera
function paintShell(context, width, height) {
	const random = seeded(58),
		woods = ['#8c6c48', '#94744e', '#6c5036', '#80603e', '#5c4630'],
		floorY = Math.round(back(0)[1]);

	rect(context, 0, 0, width, height, '#1c120c');
	paintShaded(context, view.flat(leftX, rightX, ceiling, backZ, 70), ['#1c120c', '#2c1e14', '#3c2a1c'], 8);
	paintShaded(context, [0, floorY, width, floorY, width, height, 0, height], ['#7c5c3c', '#6c5034', '#58412c', '#463422'], 14);
	paintShaded(context, view.facing(leftX, rightX, 0, ceiling, backZ), ['#6c5036', '#7c5e40', '#8c6a46', '#8c6a46', '#765838'], 16, true);
	paintShaded(context, view.along(leftX, 0, ceiling, backZ, 140), ['#463422', '#5e4830', '#6c5036'], 10, true);
	paintShaded(context, view.along(rightX, 0, ceiling, backZ, 112), ['#765838', '#5e4830', '#3e2e1e'], 10, true);
	for (let up = 0; up < ceiling; up += 7) {
		let from = leftX;
		while (from < rightX) {
			const to = Math.min(rightX, from + 40 + Math.floor(random() * 70));
			face(context, from, to, up, up + 7, backZ, fade(woods[Math.floor(random() * woods.length)], 0.45));
			face(context, from, from + 1, up, up + 7, backZ, fade('#2c1c10', 0.6));
			if (random() < 0.5)
				face(context, from + 8, from + 11, up + 2.6, up + 4.4, backZ, fade('#2c1c10', 0.5));

			from = to;
		}
		face(context, leftX, rightX, up, up + 1, backZ, fade('#2c1c10', 0.65));
		run(context, leftX, up, up + 1, backZ, 140, fade('#1c120c', 0.55));
		run(context, rightX, up, up + 1, backZ, 112, fade('#1c120c', 0.55));
	}

	//the beams run along the room, each seen from below and from the side turned to the camera
	for (const right of [-88, -40, 8, 52]) {
		lay(context, right, right + 6, ceiling - 6, backZ, 70, '#5c4228');
		run(context, right < 0 ? right + 6 : right, ceiling - 6, ceiling, backZ, 70, '#2c1c10');
	}

	face(context, leftX, rightX, ceiling - 4, ceiling, backZ, '#5c4228');
	face(context, leftX, rightX, ceiling - 4.8, ceiling - 4, backZ, '#281a10');
	for (let right = leftX; right <= rightX; right += 13)
		track(context, [view.spot(right, 0, backZ), view.spot(right, 0, 96)], fade('#2c1c10', 0.5), 1);

	for (const [right, away] of [[-84, 200], [-45, 168], [-19, 226], [7, 150], [33, 204], [-58, 132], [20, 122], [46, 138]])
		lay(context, right, right + 13, 0, away + 1, away, fade('#2c1c10', 0.5));
}

//the shadows that the fire throws on the floor, its light, and a rag rug in front of it
function paintFloor(context, width, height) {
	const [rugX, rugY] = place(14, 190);
	paintShadows(context, width, height, [
		view.flat(desk.left, desk.right, 0, backZ, desk.near - 4),
		view.flat(seat.left - 8, seat.right - 2, 0, seat.far, seat.near - 12),
		view.flat(-46, -20, 0, backZ, 232),
		view.flat(bunk.left - 2, bunk.right, 0, bunk.far, bunk.near - 8),
		view.flat(trunk.left - 6, trunk.right + 4, 0, trunk.far, trunk.near - 10),
		oval(basket[0], basket[1] + 2, 36, 15)
	], '#140c08', 0.4);
	glow(context, fire[0], place(18, 206)[1], 70, 13, '#f8a040', 0.3, 12);
	ellipse(context, rugX, rugY, 46, 8, '#6c3c34');
	for (const [wide, high, color] of [[42, 7, '#8c5c40'], [34, 6, '#586c58'], [26, 4, '#a07848'], [16, 3, '#6c3c34'], [8, 1, '#8c5c40']])
		ellipse(context, rugX, rugY, wide, high, color);
}

//a wall of fieldstone on a wall, laid in courses
function paintStones(context, left, right, low, high, away, random) {
	const stones = ['#7c7870', '#8c877c', '#6c6862', '#989084', '#746c60'];
	face(context, left, right, low, high, away, '#3c3834');
	for (let up = low, course = 0; up < high - 1; up += 5.4, course++) {
		const top = Math.min(high, up + 5.4);
		for (let from = left - (course % 2 ? 3 : 0); from < right - 1;) {
			const wide = 6 + Math.floor(random() * 6),
				start = Math.max(left + 0.6, from),
				end = Math.min(right - 0.6, from + wide);

			if (end > start) {
				face(context, start, end, up + 0.8, top, away, stones[Math.floor(random() * stones.length)]);
				face(context, start, end, top - 1, top, away, '#a8a094');
			}

			from += wide + 1;
		}
	}
}

//fieldstone up to the roof, standing out of the wall, with a mantel of one beam, socks drying on it, the hook for the kettle,
//the firedogs and the poker
function paintFireplace(context) {
	const random = seeded(11),
		[from, to, high] = firebox,
		[hubX, hubY] = view.spot(18, 62, chimney.near).map(Math.round);

	for (const [edge, wide] of [[breast.left - 6, 6], [breast.right, 6]])
		face(context, edge, edge + wide, 0, mantel.low, backZ, fade('#1c120c', 0.4));

	paintStones(context, chimney.left, chimney.right, chimney.low, chimney.high, chimney.near, random);
	paintStones(context, breast.left, breast.right, 0, breast.high, breast.near, random);
	for (let band = 0; band < 4; band++)
		face(context, chimney.left, chimney.right, 56 + band * 7, chimney.high, chimney.near, fade('#1c120c', 0.14));

	face(context, from - 2, to + 2, high, mantel.low, breast.near, fade('#140c0a', 0.3));
	polygon(context, [...view.spot(from, 0, breast.near), ...view.spot(from, high - 5, breast.near), ...view.spot(from + 5, high, breast.near),
		...view.spot(to - 5, high, breast.near), ...view.spot(to, high - 5, breast.near), ...view.spot(to, 0, breast.near)], '#140c0a');
	face(context, from + 3, to - 3, 2, high - 4, 248, '#2c1a12');
	lay(context, from, to, 2, 248, breast.near, '#241610');
	face(context, from - 1, to + 1, high + 0.6, high + 3, breast.near, '#5c5852');
	paintBox(context, view, hearth, { top: '#8c877c', front: '#5c5852' });
	lay(context, from - 6, to + 6, hearth.high + 0.1, hearth.far, hearth.near, fade('#f8a040', 0.3));
	face(context, breast.left, breast.right, mantel.low - 2.4, mantel.low, breast.near, fade('#140c0a', 0.5));
	paintBox(context, view, mantel, { top: '#b08848', front: '#6c4c2c' });
	face(context, mantel.left, mantel.right, mantel.high - 0.9, mantel.high, mantel.near, '#94703c');
	face(context, mantel.left, mantel.right, mantel.low, mantel.low + 0.9, mantel.near, '#281a10');

	//the hook and the firedogs
	face(context, from, 19, 26, 26.9, 242, '#3c3c40');
	face(context, 18, 18.9, 22, 26, 242, '#3c3c40');
	for (const dog of [7, 28]) {
		face(context, dog, dog + 1.8, 2, 11, 240, '#3c3c40');
		face(context, dog - 1, dog + 2.8, 11, 13, 240, '#5c5c60');
	}

	for (const [right, color, stripe] of [[-11, '#e8e4d8', '#5878a0'], [-4, '#8c8c94', '#6c6c74'], [43, '#e8e4d8', '#5878a0']]) {
		const [x, y] = view.spot(right, mantel.low, mantel.near).map(Math.round);
		rect(context, x, y, 4, 10, color);
		rect(context, x, y + 8, 7, 3, color);
		for (const row of [3, 6])
			rect(context, x, y + row, 4, 1, stripe);

		rect(context, x, y, 4, 2, '#c83c30');
		rect(context, x + 1, y - 1, 1, 2, '#c8a060');
	}

	face(context, 52, 52.9, 4, 36, backZ - 1, '#3c3c40');
	face(context, 50.6, 54.3, 2, 6, backZ - 1, '#3c3c40');

	//a propeller over the mantel
	polygon(context, [hubX - 24, hubY, hubX - 11, hubY - 4, hubX - 2, hubY - 1, hubX - 11, hubY + 3], '#a87840');
	polygon(context, [hubX + 24, hubY, hubX + 11, hubY + 4, hubX + 2, hubY + 1, hubX + 11, hubY - 3], '#94683c');
	rect(context, hubX - 24, hubY - 1, 5, 2, '#d8b040');
	rect(context, hubX + 19, hubY, 5, 2, '#d8b040');
	ellipse(context, hubX, hubY, 5, 5, '#5c4028');
	ellipse(context, hubX, hubY, 2, 2, '#a8a8ac');
}

//the desk with the computer on a crate, the sign, the only socket with the only cable, the bulb that is not screwed in, the candle
//and the chair
function paintDesk(context) {
	const wood = { top: '#94703c', side: '#3c2616', front: '#6c4c2c' },
		[socketX, socketY] = back(-12, 32).map(Math.round),
		[wireX, wireY] = back(rightX, ceiling - 7).map(Math.round),
		[signX, signY] = back(-103, 77).map(Math.round),
		[bulbX, bulbY] = view.spot(54, 60, 200).map(Math.round),
		[stickX, stickY] = view.spot(-53, 26, 237).map(Math.round),
		[waxX, waxY] = view.spot(-103.5, 33, 238.5).map(Math.round);

	track(context, [[wireX, wireY], [socketX + 3, wireY], [socketX + 3, socketY]], '#181818', 1);
	for (let x = socketX + 20; x < wireX; x += 22)
		rect(context, x, wireY - 1, 2, 3, '#8c9094');

	rect(context, socketX, socketY, 8, 8, '#d8d4c8');
	rect(context, socketX + 1, socketY + 1, 6, 6, '#b8b4a8');
	rect(context, socketX + 3, socketY + 3, 2, 2, '#181818');
	track(context, [[socketX + 4, socketY + 4], [socketX + 2, socketY + 24], [socketX - 8, socketY + 29], [socketX - 34, socketY + 27],
		[socketX - 40, socketY + 12]], '#181818', 1);

	rect(context, bulbX, 0, 1, bulbY, '#181818');
	rect(context, bulbX - 2, bulbY, 5, 4, '#30302c');
	polygon(context, [bulbX - 1, bulbY + 5, bulbX + 3, bulbY + 5, bulbX + 5, bulbY + 10, bulbX + 2, bulbY + 13, bulbX - 2, bulbY + 12], '#58585c');
	rect(context, bulbX, bulbY + 7, 1, 2, '#8c8c90');

	face(context, desk.left, desk.right, 0, desk.low, backZ, fade('#1c120c', 0.45));
	for (const [legX, legZ] of [[desk.left, backZ - 3], [desk.right - 3, backZ - 3], [desk.left, desk.near], [desk.right - 3, desk.near]])
		paintBox(context, view, { left: legX, right: legX + 3, high: desk.low, far: legZ + 3, near: legZ }, wood);

	paintBox(context, view, desk, wood);
	face(context, desk.left, desk.right, desk.high - 0.9, desk.high, desk.near, '#b08848');
	paintBox(context, view, crate, { top: '#c0a468', side: '#6c5430', front: '#a08450' });
	for (let slat = crate.left + 6; slat < crate.right - 2; slat += 7)
		face(context, slat, slat + 0.9, crate.low, crate.high, crate.near, '#7c6438');

	paintBox(context, view, computer, { top: '#e4e0d4', side: '#8c8474', front: '#c8c0b0' });
	face(context, computer.left, computer.right, computer.low, computer.low + 3, computer.near, '#a8a090');
	rect(context, monitor.x - 1, monitor.y - 1, monitor.width + 2, monitor.height + 2, '#181c20');

	//the joystick, and the candle in a bottle
	paintBox(context, view, { left: -56, right: -50, low: 24, high: 26, far: 241, near: 234 }, { top: '#48484c', side: '#1c1c1c', front: '#2a2a2a' });
	rect(context, stickX, stickY - 8, 2, 8, '#2a2a2a');
	rect(context, stickX - 1, stickY - 11, 4, 4, '#c02020');
	paintBox(context, view, { left: -106, right: -101, low: 24, high: 33, far: 241, near: 236 }, { top: '#5a9a6a', side: '#1e4a2e', front: '#3c6c48' });
	rect(context, waxX - 1, waxY - 4, 3, 4, '#3c6c48');
	rect(context, waxX - 1, waxY - 9, 3, 6, '#e8e0c8');

	//the sign over the monitor
	polygon(context, [signX, signY + 1, signX + 36, signY, signX + 36, signY + 19, signX, signY + 20], '#e8dcb8');
	rect(context, signX + 17, signY + 1, 1, 1, '#c03028');
	lettering(context, 'DON\'T', signX + 3, signY + 2, '#a02820');
	lettering(context, 'TOUCH', signX + 3, signY + 11, '#a02820');
	paintChair(context);
}

//the chair at the desk: its far legs, the seat, and the back, whose posts are its near legs
function paintChair(context) {
	const wood = { top: '#9c7444', side: '#3c2616', front: '#5c4028' };
	for (const leg of [seat.left, seat.right - 2])
		paintBox(context, view, { left: leg, right: leg + 2, high: seat.low, far: seat.far, near: seat.far - 2 }, wood);

	paintBox(context, view, seat, wood);
	for (const part of chairBack)
		paintBox(context, view, part, wood);
}

//his manoeuvres drawn in pencil, and the frame that waits for something worth framing
function paintPilotsWall(context) {
	const [x0, y0] = back(-62, 74).map(Math.round),
		[x1, y1] = back(46, 72).map(Math.round),
		[frameX, frameY] = frame;

	for (const [x, y, wide, high, figure] of [[x0, y0, 15, 19, 0], [frameX + 2, frameY - 20, 17, 15, 1], [x1, y1, 15, 19, 2], [x0 + 2, y0 + 24, 14, 12, 3]]) {
		rect(context, x, y, wide, high, '#e0d8c0');
		rect(context, x + wide - 1, y, 1, high, '#b8b098');
		rect(context, x + Math.round(wide / 2), y, 1, 1, '#c03028');
		const cx = x + wide / 2,
			cy = y + high / 2 + 1,
			line = [];

		for (let part = 0; part <= 24; part++) {
			const turn = part / 24 * Math.PI * 2;
			line.push(figure === 0 ? [cx + Math.sin(turn) * 4 + part / 5 - 2, cy - Math.cos(turn) * 5 + 1] :
				figure === 1 ? [cx + Math.sin(turn * 2) * 5, cy + 5 - part * 0.45] :
				figure === 2 ? [cx + Math.sin(turn) * 3, cy + Math.sin(turn * 2) * 5] : [x + 2 + part * 0.4, cy + Math.sin(turn) * 3]);
		}
		track(context, line, '#585450', 1);
		rect(context, ...line.at(-1).map(Math.round), 2, 1, '#c03028');
	}

	rect(context, frameX, frameY, 23, 21, '#c8a040');
	rect(context, frameX, frameY, 23, 1, '#e8c868');
	rect(context, frameX + 2, frameY + 2, 19, 17, '#5c4630');
	rect(context, frameX + 11, frameY - 3, 1, 3, '#30302c');
}

//where he lives: the stack of his simulators, the window with a sack for a curtain, the bunk and a shelf of tins and jars
function paintHome(context) {
	const versions = [['30', '#2c5c9c'], ['25', '#b03c30'], ['20', '#d8a830'], ['15', '#3c7c54'], ['10', '#6c4c8c']],
		wood = { top: '#7c5a36', side: '#74563a', front: '#4a3220' },
		tin = '#a8acb0',
		jar = '#a8c0b0';

	for (const [row, [name, color]] of versions.entries()) {
		const left = -42 + [0, 1, -1, 0.6, -0.4][row],
			box = { left, right: left + 22, low: (4 - row) * 7, high: (5 - row) * 7, far: 249, near: 237 },
			[x, y] = view.spot(left, box.high, box.near).map(Math.round);

		paintBox(context, view, box, { top: '#e8e4d8', side: '#1c1c24', front: color });
		rect(context, x, y, 22, 1, '#ffffff50');
		rect(context, x, y + 6, 22, 1, '#00000050');
		rect(context, x + 2, y + 1, 9, 6, '#f0ece0');
		smallLettering(context, name, x + 3, y + 2, '#282c34');
		polygon(context, [x + 14, y + 5, x + 20, y + 2, x + 21, y + 4], '#f0ece0');
	}

	//the window to the slope, grimy, in the left wall
	run(context, leftX, 30, 64, 224, 178, '#5c4228');
	paintShaded(context, view.along(leftX, 46, 62, 222, 180), ['#8c9cb0', '#b8c0c4'], 6);
	run(context, leftX, 33, 46, 222, 180, '#4c6838');
	run(context, leftX, 40, 49, 222, 206, '#587440');
	run(context, leftX, 38, 45, 204, 184, '#587440');
	run(context, leftX, 33, 35, 222, 180, '#6c6c54');
	run(context, leftX, 33, 62, 202, 200, '#5c4228');
	run(context, leftX, 46, 47.4, 222, 180, '#5c4228');
	polygon(context, [...view.spot(leftX, 62, 199), ...view.spot(leftX, 62, 180), ...view.spot(leftX, 35, 180), ...view.spot(leftX, 40, 186),
		...view.spot(leftX, 36, 192), ...view.spot(leftX, 39, 199)], '#a8946c');
	run(context, leftX, 36, 62, 190, 188, fade('#6c5a3c', 0.6));
	paintBox(context, view, { left: leftX, right: leftX + 4, low: 30, high: 32, far: 226, near: 176 }, { top: '#94744e', side: '#74583c', front: '#4c3622' });

	//the bunk along the right wall, its side turned to the fire
	paintBox(context, view, { left: bunk.left, right: bunk.right, high: 26, far: bunk.far + 2, near: bunk.far }, wood);
	paintBox(context, view, bunk, wood);
	run(context, bunk.left, 5.6, 6.6, bunk.far, bunk.near, fade('#1c120c', 0.5));
	paintBox(context, view, { left: bunk.left + 1, right: bunk.right, low: 12, high: 15, far: bunk.far, near: bunk.near + 2 },
		{ top: '#7c8454', side: '#6c7448', front: '#4c5434' });
	lay(context, bunk.left + 1, bunk.right, 15.1, 197, 193, '#98a068');
	lay(context, bunk.left + 1, bunk.right, 15.1, 176, 174.6, fade('#3c4428', 0.6));
	paintBox(context, view, { left: 50, right: 68, low: 15, high: 18, far: 211, near: 199 }, { top: '#e0d8c0', side: '#c8c0a8', front: '#a8a088' });
	paintBox(context, view, { left: bunk.left, right: bunk.right, high: 20, far: bunk.near + 2, near: bunk.near }, wood);
	face(context, bunk.left, bunk.right, 19, 20, bunk.near, '#74563a');
	face(context, bunk.left, bunk.right, 9.4, 10.4, bunk.near, fade('#1c120c', 0.5));

	//the shelf on the right wall, with what stands on it from the far end to the near one
	paintBox(context, view, { left: 64, right: rightX, low: 39, high: 40.5, far: 206, near: 158 }, { top: '#94744e', side: '#74563a', front: '#4c3420' });
	for (const [away, wide, tall, color, label] of [[199, 5, 8, tin, '#c03028'], [192, 5, 8, tin, '#3c7c54'], [185, 5, 8, tin, '#c03028'],
		[178, 4.4, 10, jar, '#c8a040'], [171, 4.4, 10, jar, '#804830'], [163, 6, 6, tin, '#e0c040']]) {
		const box = { left: 65.5, right: 65.5 + wide, low: 40.5, high: 40.5 + tall, far: away + wide, near: away };
		paintBox(context, view, box, { top: '#d0d4d8', side: color, front: color });
		run(context, box.left, box.low + 2, box.high - 2, box.far, box.near, label);
		face(context, box.left, box.right, box.low + 2, box.high - 2, box.near, label);
		face(context, box.left + wide * 0.6, box.right, box.low, box.high, box.near, fade('#1c120c', 0.35));
	}
}

//nearest to the camera: a plank crate with a mug on it and the guitar leaning on it, with the two strings it has left,
//and the basket of logs
function paintNear(context) {
	const [x, y] = basket,
		rim = basketRim;

	paintBox(context, view, trunk, { top: '#a07c4c', side: '#8c6a40', front: '#6c5030' });
	for (const up of [6, 12]) {
		face(context, trunk.left, trunk.right, up - 0.5, up + 0.5, trunk.near, '#2c1c10');
		run(context, trunk.right, up - 0.5, up + 0.5, trunk.far, trunk.near, '#3c2616');
	}

	face(context, trunk.right - 4, trunk.right, 0, trunk.high, trunk.near, '#7c5c38');
	face(context, trunk.right - 4, trunk.right - 3.5, 0, trunk.high, trunk.near, '#2c1c10');
	face(context, trunk.left, trunk.right, trunk.high - 0.8, trunk.high, trunk.near, '#c09858');
	for (const board of [-76, -66])
		lay(context, board, board + 0.6, trunk.high + 0.1, trunk.far, trunk.near, '#6c5030');

	for (const up of [3, 9, 15])
		face(context, trunk.right - 2.4, trunk.right - 1.6, up - 0.4, up + 0.4, trunk.near, '#2c1c10');

	paintBox(context, view, mug, { top: '#d8d4c8', side: '#a8a49c', front: '#d8d4c8' });
	lay(context, mug.left + 0.7, mug.right - 0.7, mug.high + 0.1, mug.far - 0.7, mug.near + 0.7, '#3c2a1c');
	face(context, mug.left, mug.right, mug.high - 0.8, mug.high, mug.near, '#3858a0');
	face(context, mug.right, mug.right + 1.8, mug.low + 1.2, mug.high - 1.4, mug.near, '#a8a49c');
	face(context, mug.right, mug.right + 0.9, mug.low + 2, mug.high - 2.2, mug.near, '#8c6a40');
	paintGuitar(context);

	//the basket: its far rim, the logs in it, and its woven side with the near rim
	ellipse(context, x, rim, 30, 13, '#6c4c28');
	ellipse(context, x, rim + 1, 27, 11, '#2c1c10');
	for (const [dx, dy, wide, high] of [[-15, -9, 8, 7], [2, -14, 9, 8], [17, -8, 8, 7], [-5, -2, 9, 8], [12, 1, 8, 7]]) {
		rect(context, x + dx - wide, rim + dy, wide * 2, 20, '#5c4028');
		rect(context, x + dx - wide, rim + dy, 2, 20, '#3c2a1c');
		ellipse(context, x + dx, rim + dy, wide, high, '#6c4c30');
		ellipse(context, x + dx, rim + dy, wide - 1, high - 1, '#d8ac70');
		ellipse(context, x + dx, rim + dy, wide - 4, high - 4, '#b88c54');
		ellipse(context, x + dx, rim + dy, 1, 1, '#7c5c34');
	}

	polygon(context, [x - 30, rim, x - 26, rim + 7, x - 14, rim + 12, x, rim + 13, x + 14, rim + 12, x + 26, rim + 7, x + 30, rim,
		x + 25, y + 4, x + 14, y + 13, x - 14, y + 13, x - 25, y + 4], '#a07840');
	for (let row = rim + 12; row < 200; row += 4) {
		const half = Math.round(30 - (row - rim) / 8);
		rect(context, x - half, row, half * 2, 1, '#7c5c30');
		for (let stake = x - half + (row % 8 ? 2 : 6); stake < x + half - 1; stake += 8)
			rect(context, stake, row - 3, 4, 3, '#b88c4c');
	}

	for (let turn = 0; turn <= 16; turn++) {
		const angle = turn / 16 * Math.PI,
			[rimX, rimY] = [Math.round(x + Math.cos(angle) * 29), Math.round(rim + Math.sin(angle) * 12)];

		rect(context, rimX - 2, rimY, 5, 3, turn % 2 ? '#c09850' : '#8c6834');
	}
}

function paintGuitar(context) {
	const size = guitarSize,
		[lowX, lowY] = onGuitar(0, 6.2).map(Math.round),
		[highX, highY] = onGuitar(0, 14.6).map(Math.round),
		[holeX, holeY] = onGuitar(0, 12.6).map(Math.round);

	polygon(context, [...onGuitar(-1.6, 34.5), ...onGuitar(1.6, 34.5), ...onGuitar(1.6, 30), ...onGuitar(-1.6, 30)], '#3c2a1c');
	for (const [across, up] of [[-2.2, 33], [1.6, 33], [-2.2, 31], [1.6, 31]])
		rect(context, ...onGuitar(across, up).map(Math.round), 2, 2, '#c8c0a8');

	ellipse(context, lowX, lowY, Math.round(6.6 * size), Math.round(6.2 * size), '#7c4c20');
	ellipse(context, highX, highY, Math.round(5 * size), Math.round(4.6 * size), '#7c4c20');
	ellipse(context, lowX - 1, lowY, Math.round(6.6 * size) - 2, Math.round(6.2 * size) - 1, '#c88c48');
	ellipse(context, highX - 1, highY, Math.round(5 * size) - 2, Math.round(4.6 * size) - 1, '#c88c48');
	ellipse(context, lowX - 3, lowY - 2, Math.round(4 * size), Math.round(3.6 * size), '#d8a058');
	ellipse(context, holeX, holeY, Math.round(2.1 * size), Math.round(2.1 * size), '#8c5c28');
	ellipse(context, holeX, holeY, Math.round(1.7 * size), Math.round(1.7 * size), '#2c1c10');
	polygon(context, [...onGuitar(-1, 30), ...onGuitar(1, 30), ...onGuitar(1, 14.4), ...onGuitar(-1, 14.4)], '#5c4028');
	for (let fret = 16; fret < 30; fret += 2.4)
		track(context, [onGuitar(-1, fret), onGuitar(0.8, fret)], '#a89870', 1);

	polygon(context, [...onGuitar(-3, 6), ...onGuitar(3, 6), ...onGuitar(3, 4.8), ...onGuitar(-3, 4.8)], '#3c2a1c');
	track(context, [onGuitar(-0.5, 5.4), onGuitar(-0.5, 33)], '#e0d8b8', 1);
	track(context, [onGuitar(0.5, 5.4), onGuitar(0.5, 31)], '#e0d8b8', 1);
}

//Zephyr 3.0 on the screen: the horizon goes round while Bob flies his loop, and stops upside down when he is disturbed
function paintComputer(context, time, g) {
	const flies = g.time - flown < 200,
		turn = flies ? time / 1400 : Math.PI,
		{ x: left, y: top, width: wide, height: high } = monitor,
		middle = left + Math.floor(wide / 2),
		across = Math.sin(turn),
		down = Math.cos(turn);

	for (let y = 0; y < high; y++) {
		for (let x = 0; x < wide; x++) {
			const below = (x - wide / 2 + 0.5) * -across + (y - high / 2 + 0.5) * down;
			rect(context, left + x, top + y, 1, 1, Math.abs(below) < 0.6 ? '#e8f0e0' : below > 0 ? '#5a8a3a' : '#5a8ac8');
		}
	}
	rect(context, middle - 4, top + 7, 3, 1, '#f0d040');
	rect(context, middle + 1, top + 7, 3, 1, '#f0d040');
	rect(context, middle - 1, top + 7, 2, 2, '#f0d040');
	if (!flies && Math.floor(time / 500) % 2)
		smallLettering(context, 'PAUSE', left + 1, top + 10, '#f4f4f4');
}

//the fire with its sparks, the kettle that steams over it, the light it throws on the floor, and the flame of the candle
function paintFire(context, time) {
	const flicker = Math.sin(time / 130) + Math.sin(time / 57) * 0.6,
		[x, y] = fire;

	rect(context, x - 13, y - 3, 27, 3, '#5a3a20');
	rect(context, x - 9, y - 6, 19, 3, '#6c4424');
	for (let i = 0; i < 8; i++) {
		const tall = 8 + Math.sin(time / 90 + i * 2.1) * 3 + Math.sin(time / 37 + i) * 2,
			flame = Math.round(x - 13 + i * 3.2);

		rect(context, flame, Math.round(y - 3 - tall), 4, Math.round(tall), i % 2 ? '#e8a020' : '#d04010');
		rect(context, flame + 1, Math.round(y - 3 - tall * 0.6), 2, Math.round(tall * 0.6), '#f8d850');
	}
	for (let spark = 0; spark < 5; spark++) {
		const rise = (time / 28 + spark * 37) % 100;
		if (rise < 22) {
			const sparkX = Math.round(x - 10 + spark * 5 + Math.sin(rise / 4 + spark) * 3);
			rect(context, sparkX, Math.round(y - 12 - rise), 1, 1, rise < 14 ? '#f8d850' : '#d06020');
		}
	}

	rect(context, x - 5, y - 21, 11, 7, '#2c2c30');
	rect(context, x - 4, y - 22, 9, 1, '#48484c');
	rect(context, x - 6, y - 19, 2, 2, '#2c2c30');
	track(context, [[x - 4, y - 21], [x, y - 24], [x + 4, y - 21]], '#48484c', 1);
	rect(context, x - 3, y - 20, 1, 4, '#58585c');
	for (let puff = 0; puff < 3; puff++) {
		const age = (time / 1500 + puff / 3) % 1;
		ellipse(context, Math.round(x - 8 - age * 3), Math.round(y - 20 - age * 9), Math.round(1 + age * 3), Math.round(1 + age * 2),
			fade('#e8e8e8', 0.5 * (1 - age)));
	}

	ellipse(context, x, place(18, 206)[1], Math.round(46 + flicker * 3), 8, fade('#f09030', 0.1 + flicker * 0.02));
	rect(context, candle[0], candle[1] - (flicker > 0.4 ? 1 : 0), 1, 3, '#f8d850');
	rect(context, candle[0], candle[1] + 2, 1, 1, '#f08030');
}

//Spectral Software's invitation, framed
function paintInvitation(context) {
	const [x, y] = frame;
	rect(context, x + 3, y + 3, 17, 15, '#f4f0e0');
	rect(context, x + 5, y + 5, 13, 2, '#2c5c9c');
	for (const row of [9, 11, 13])
		rect(context, x + 5, y + row, row === 13 ? 8 : 13, 1, '#8c8c84');

	rect(context, x + 14, y + 14, 4, 3, '#c8a040');
}
