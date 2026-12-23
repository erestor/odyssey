import { createCanvas } from '../../engine/canvas.js';
import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { area, boxFaces, camera, oval, paintBox, paintInFront, paintShaded } from '../view.js';

const warning = 'irenaRoom.irenaItsOldaMan'; //Irena, it's Olda. A man with a Macrospore briefcase is coming. Tell him nothing.

//The room is seen from inside it by a camera a little above the heads, turned to the right: the wall with the door, the bed under
//the posters, the chest of drawers and the window runs away to the right, the desk reaches out from it under the window, and the wall
//with the shelf comes back towards the camera on the right. A place in the room is given as for camera in view.js, the furniture as boxes.
const view = camera([222, 40], 72, 360, 0.316),
	backZ = 335, //how far away the long wall is
	rightX = 132, //and how far to the right the short one
	ceiling = 80,
	back = (right, up = 0) => view.spot(right, up, backZ),
	side = (away, up = 0) => view.spot(rightX, up, away),
	at = (right, up, away) => view.spot(right, up, away).map(Math.round),
	floor = (...places) => places.flatMap(([right, away]) => at(right, 0, away)),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	door = [-74, -48, 58],
	posters = [-44, 30, 36, 60.4],
	pane = [84, 126, 33, 74],
	bed = { left: -42, right: 18, high: 15, far: backZ, near: 307 },
	drawers = { left: 26, right: 58, high: 27, far: backZ, near: 319 },
	machine = { left: 40, right: 49, low: 27, high: 31, far: 331, near: 322 },
	desk = { left: 94, right: 122, low: 21, high: 23, far: backZ, near: 275 },
	tower = { left: 99, right: 121, low: 23, high: 28, far: 323, near: 295 },
	//the monitor is turned on its case towards her chair: the corners of its plan, from the far end of the screen round by the near one
	monitor = [[97, 311], [109, 297], [121, 307], [109, 321]],
	glass = [28, 45], //the heights between which the monitor stands on its case
	seat = at(83, 0, 305), //where Irena sits, see her place in actors.js
	paneArea = area(back, pane[0], pane[1], pane[2], pane[3]),
	leaves = ['#b0742c', '#c8983c', '#8a5a28'],
	//what stands nearest to us, cut by the corner of the picture: a white chest with Irena's bear and her cassette player on it
	chest = { left: 62, right: 150, high: 22, far: 170, near: 96 },
	player = { left: 86, right: 128, low: 22, high: 38, far: 166, near: 154 },
	aerial = [at(89, 38, 163), at(89, 38, 163).map((value, index) => value + [5, -32][index])],
	//the bear as it was first painted, moved to where it sits on the chest
	bearAt = at(68, 22, 152).map((value, index) => value - [259, 191][index]),
	bear = {
		head: [259, 155, 8, 8],
		ears: [[252, 147, 4, 4], [266, 147, 4, 4]],
		body: [259, 174, 11, 11],
		legs: [[251, 187, 5, 4], [267, 185, 5, 4]]
	},
	nearShapes = [...faces(chest), ...faces(player),
		[aerial[0][0] - 1, aerial[0][1], aerial[0][0] + 2, aerial[0][1], aerial[1][0] + 3, aerial[1][1] - 2, aerial[1][0] - 1,
			aerial[1][1] - 2],
		...[bear.head, ...bear.ears, bear.body, ...bear.legs]
			.map(([x, y, wide, high]) => oval(x + bearAt[0], y + bearAt[1], wide + 1, high + 1))];

//Irena's room, where Act 2 opens: the answering machine plays Olda's warning as Marinel walks in
export default {
	name: 'rooms.irenaRoom',
	music: 'indoors',
	background: paintBackground,
	walkArea: floor([-78, 329], [-49, 329], [-49, 301], [24, 301], [24, 312], [64, 312], [66, 270], [90, 262], [90, 205], [58, 198],
		[58, 170], [0, 184], [-44, 198], [-58, 250]),
	//he grows more slowly than the floor does, so that he is not a giant beside the camera
	scaling: { top: 120, topScale: 1.13, bottom: 190, bottomScale: 1.5 },
	entries: {
		door: { x: 39, y: 127, dir: 'S', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.cutscene(opening);
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'chair',
			baseline: seat[1] - 1,
			draw: paintChair
		},
		{
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes, paintBackground)
		},
		{
			id: 'door',
			name: 'irenaRoom.door',
			...area(back, door[0], door[1], 0, door[2]),
			walkTo: { x: 39, y: 127, dir: 'N' },
			exit: { room: 'irenaHouse', entry: 'door' }
		},
		{
			id: 'posters',
			name: 'irenaRoom.posters',
			...area(back, ...posters),
			look: g => g.say('irenaRoom.adventureGamePostersPiratesCastles') //Adventure game posters. Pirates, castles, a tentacle. Not one of them is Macrospore's.
		},
		{
			id: 'computer',
			name: 'irenaRoom.computer',
			...area((right, up) => view.spot(right, up, 300), 96, 121, tower.low, glass[1]),
			walkTo: { x: 177, y: 125, dir: 'E' },
			look: g => g.say('irenaRoom.walkthroughHalfWrittenStep14'), //A walkthrough, half written. "Step 14: if you are stuck, try everything on everything."
			interact: g => g.say('irena', 'irenaRoom.handsOffMyWalkthrough') //Hands off my walkthrough! It's not finished. Neither are you, from the look of it.
		},
		{
			id: 'answeringMachine',
			name: 'irenaRoom.answeringMachine',
			...area((right, up) => view.spot(right, up, machine.near), machine.left - 1, machine.right + 1, machine.low - 1, machine.high + 2),
			walkTo: { x: 158, y: 123, dir: 'N' },
			look: g => g.say('irenaRoom.answeringMachineOneMessagePlayed'), //An answering machine. One message, played many times.
			interact: async g => {
				await g.say('olda', warning);
				await g.say('irena', 'irenaRoom.dontIveHeardItEleven'); //Don't. I've heard it eleven times.
			}
		}
	]
};

async function opening(g) {
	const irena = g.actor('irena');
	await g.walk(96, 137);
	g.sound('answeringMachine');
	await g.narrate('irenaRoom.answeringMachineClicks'); //The answering machine clicks.
	await g.say('olda', warning);
	irena.attend(g.player);
	await g.wait(700);
	await g.narrate('irenaRoom.irenaLooksAtMarinelThen'); //Irena looks at Marinel. Then at the briefcase.
	await g.say('irena', 'irenaRoom.youBustedPirateISaw'); //You busted the Pirate? I saw you in the papers. That's the coolest thing ever.
	await g.say('irena', 'irenaRoom.imNotSupposedToTell'); //I'm not supposed to tell you anything... but I don't know anything anyway.
	irena.attend(null);
}

//The light: the clear autumn morning of the street outside, with the sun still low beyond the window. It shines in pale over
//the desk and lays a patch of light, crossed by the shadow of the window's bars, on the floor in front of it; it brightens the wall and
//the ceiling round the window, puts a rim on what stands on the desk against it, and leaves the near end of the room, with the door and
//the bed, in the shade. The desk lamp is on.
function paintBackground(context, width, height) {
	paintShell(context);

	polygon(context, view.facing(door[0] - 2, door[1] + 2, 0, door[2] + 2, backZ), '#e0d0c0');
	hang(context, back, door[0], door[1], 0, door[2], 31, 71, paintDoor);
	for (const [index, paint] of [paintShip, paintCastle, paintTentacle, paintExplorer].entries())
		hang(context, back, posters[0] + index * 19, posters[0] + index * 19 + 17, posters[2], posters[3], 23, 33, paint);

	hang(context, back, 56, 76, 42, 66, 24, 28, paintCorkboard);
	hang(context, back, pane[0], pane[1], pane[2], pane[3], 46, 48, paintWindow);
	hang(context, side, 326, 258, 38, 66, 52, 41, paintShelf);
	paintBed(context);
	paintDrawers(context);
	paintDesk(context);
	paintScreen(context, 400); //for the credits, which show the room without its objects

	//the round rug
	for (const [wide, high, color] of [[46, 13, '#b87088'], [43, 12, '#f4e4dc'], [36, 10, '#d8a0b0'], [29, 8, '#f4e4dc'], [17, 4, '#b87088']])
		ellipse(context, ...at(-12, 0, 262), wide, high, color);

	//a ball of paper for a lamp, switched off, lit from below by the window
	rect(context, 152, 0, 1, 4, '#b8a8a0');
	ellipse(context, 152, 13, 13, 11, '#e8d8c4');
	ellipse(context, 154, 15, 10, 8, '#fcf0dc');
	for (const [y, half] of [[6, 9], [10, 12], [15, 12], [20, 9]])
		rect(context, 152 - half, y, half * 2, 1, fade('#a88868', 0.3));

	paintLight(context);
	paintMobile(context);
	paintNear(context);
	finish(context, width, height, { light: '#f8f0dc', shade: '#22203a', tone: 0.15, vignette: 0.4, colors: 192 });
}

//paper birds on their threads, hung from a hoop under the ceiling
function paintMobile(context) {
	rect(context, 96, 0, 1, 4, '#b8a8a0');
	track(context, Array.from({ length: 17 }, (_, corner) =>
		[96 + Math.cos(corner * Math.PI / 8) * 16, 5 + Math.sin(corner * Math.PI / 8) * 3]), '#d8b890', 1);

	for (const [x, length, color, shade] of [[82, 18, '#f890a8', '#c85878'], [91, 30, '#f8d868', '#c89c38'], [100, 12, '#90d0f0', '#5890c0'],
		[108, 23, '#a8e098', '#68a860']]) {
		const y = 7 + length;
		rect(context, x, 6, 1, length - 4, '#d8c8c0');
		polygon(context, [x - 7, y + 3, x + 8, y, x + 1, y + 6], shade);
		polygon(context, [x - 3, y + 3, x, y - 6, x + 5, y + 2], color);
		rect(context, x + 7, y, 3, 1, color);
	}
}

//the chest in the near corner with the bear and the cassette player, in the light that comes over the desk from the window
function paintNear(context) {
	const fur = '#cc9054',
		pale = '#f0c890',
		dark = '#2c1c14',
		front = (right, low, high) => view.facing(right[0], right[1], low, high, player.near);

	paintBox(context, view, chest, { top: '#fffaf0', side: '#e4d6c8' });
	polygon(context, view.along(chest.left, 21, 22, chest.far, chest.near), '#ffffff');
	polygon(context, view.along(chest.left, 17, 18, chest.far, chest.near), '#b8a494');
	for (const far of [167, 133]) {
		polygon(context, view.along(chest.left, 3, 15, far, far - 32), '#cdbcb0');
		polygon(context, view.along(chest.left, 4, 14, far - 1.5, far - 31), '#f4eadc');
		polygon(context, view.along(chest.left, 8, 10, far - 14, far - 18), '#d8a850');
	}

	paintBox(context, view, player, { top: '#e8ecf4', side: '#7c84a0', front: '#b4bccc' });
	polygon(context, view.flat(player.left, player.right, player.high, player.near + 1, player.near), '#ffffff');
	polygon(context, front([player.left, player.right], player.low, player.low + 2), '#8c94ac');
	polygon(context, front([player.left + 2, player.right - 2], 34, 36.5), '#f8f0d0');
	polygon(context, front([105, 106], 34, 36.5), '#e83040');
	polygon(context, front([103, 115], 25, 32), '#30343c');
	polygon(context, front([104, 114], 28, 31), '#f8d868');
	for (const [index, [wide, color]] of [[12, '#586078'], [11, '#262a38'], [7, '#404860'], [3, '#7c84a0']].entries()) {
		const [x, y] = at(95, 29, player.near);
		ellipse(context, x, y, wide, wide, color);
		if (index === 3)
			rect(context, x - 4, y - 4, 2, 2, '#e8ecf4');
	}

	for (let button = 0; button < 5; button++)
		polygon(context, view.flat(94 + button * 5, 97 + button * 5, player.high + 1, 164, 161), button ? '#586078' : '#e83040');

	track(context, aerial, '#e8ecf4', 1);
	rect(context, aerial[1][0], aerial[1][1] - 1, 2, 2, '#ffffff');

	context.save();
	context.translate(...bearAt);
	ellipse(context, 259, 191, 14, 3, '#dcccc0');
	for (const [x, y, wide, high] of bear.legs) {
		ellipse(context, x, y, wide, high, fur);
		ellipse(context, x + (x < 259 ? -1 : 1), y + 1, 3, 2, pale);
	}
	ellipse(context, ...bear.body, fur);
	ellipse(context, 259, 176, 6, 7, pale);
	for (const x of [250, 268])
		ellipse(context, x, 173, 2, 6, '#a87040');

	for (const [x, y, wide, high] of bear.ears) {
		ellipse(context, x, y, wide, high, fur);
		ellipse(context, x, y, 2, 2, pale);
	}
	ellipse(context, ...bear.head, fur);
	ellipse(context, 259, 158, 4, 3, pale);
	rect(context, 258, 156, 3, 2, dark);
	rect(context, 255, 152, 2, 2, dark);
	rect(context, 262, 152, 2, 2, dark);
	rect(context, 254, 163, 11, 3, '#e83040');
	rect(context, 258, 166, 3, 3, '#b82030');
	context.restore();
}

//the near end of the room in the shade, a glow round the window, the patch of the sun on the floor with the shadow of the window's
//cross in it, and the pool of the desk lamp
function paintLight(context) {
	const [x, y] = back(105, 54),
		[lampX, lampY] = at(113, 30, 326);

	glow(context, 30, 200, 170, 80, '#262446', 0.4, 14);
	glow(context, x, y, 40, 36, '#fff8e8', 0.4, 12);
	polygon(context, [...back(pane[0], pane[3]), ...back(pane[1], pane[3]), ...at(78, 0, 262), ...at(8, 0, 246)], fade('#f8f8f0', 0.06));
	polygon(context, floor([36, 302], [80, 298], [78, 262], [56, 232], [8, 246]), fade('#fcecd0', 0.3));
	polygon(context, floor([40, 297], [76, 294], [72, 262], [54, 239], [16, 250]), fade('#fffcf0', 0.2));
	polygon(context, floor([58, 300], [60, 300], [34, 240], [31, 240]), fade('#2c2438', 0.2));
	polygon(context, floor([24, 276], [77, 271], [77, 269], [23, 274]), fade('#2c2438', 0.2));
	glow(context, lampX, lampY, 12, 6, '#fff0b0', 0.6, 12);
}

//a picture painted flat, so many pixels wide and high, and hung on a surface between two places along it and two heights: each column
//of the screen takes the column of the picture that the perspective puts there
function hang(context, surface, from, to, low, high, width, height, paint) {
	const flat = createCanvas(width, height),
		ends = [surface(from)[0], surface(to)[0]];

	paint(flat.getContext('2d'), width, height);
	context.save();
	context.imageSmoothingEnabled = false;
	for (let column = Math.round(Math.min(...ends)); column < Math.round(Math.max(...ends)); column++) {
		let near = 0,
			far = 1;

		for (let step = 0; step < 12; step++) {
			const middle = (near + far) / 2;
			if (surface(from + (to - from) * middle)[0] < column + 0.5 === ends[0] < ends[1])
				near = middle;
			else
				far = middle;
		}

		const place = from + (to - from) * near,
			top = Math.round(surface(place, high)[1]);

		context.drawImage(flat, Math.min(width - 1, Math.floor(near * width)), 0, 1, height,
			column, top, 1, Math.round(surface(place, low)[1]) - top);
	}
	context.restore();
}

//the ceiling, the striped wallpaper, lighter towards the window and darker on the wall beside it, white skirting boards,
//and the floorboards along the long wall, lighter in the back
function paintShell(context) {
	const across = away => [at(-0.25 * away, 0, away), at(Math.min(rightX, 0.67 * away), 0, away)];
	blend(context, 0, 0, 320, 40, ['#d4c8cc', '#ece4e0'], 8);
	paintShaded(context, view.along(rightX, 0, ceiling, backZ, 90), ['#ecccc4', '#d0aaa8'], 8, true);
	paintShaded(context, view.facing(-140, rightX, 0, ceiling, backZ), ['#d4a4a4', '#e8bab4', '#f4cac0', '#fcd8cc'], 16, true);
	paintShaded(context, [...back(-140), ...back(rightX), ...side(90), -100, 250], ['#cc985c', '#b07c48', '#8c6038', '#6c4828'], 16);
	for (let right = -136; right < rightX - 4; right += 9) {
		polygon(context, view.facing(right, right + 4, 4, 77, backZ), fade('#c88c84', 0.16));
		polygon(context, view.facing(right + 1.5, right + 2.4, 4, 77, backZ), fade('#fff4e8', 0.3));
	}

	for (let away = backZ - 5; away > 110; away -= 9) {
		polygon(context, view.along(rightX, 4, 77, away, away - 4), fade('#b47c78', 0.2));
		polygon(context, view.along(rightX, 4, 77, away - 1.5, away - 2.4), fade('#fff4e8', 0.2));
	}

	polygon(context, view.facing(-140, rightX, 0, 4, backZ), '#f8ecdc');
	polygon(context, view.facing(-140, rightX, 4, 4.8, backZ), fade('#5a3a30', 0.25));
	polygon(context, view.facing(-140, rightX, 77, ceiling, backZ), '#f8ece0');
	polygon(context, view.facing(-140, rightX, 75.4, 77, backZ), fade('#5a3a30', 0.12));
	polygon(context, view.along(rightX, 0, 4, backZ, 90), '#dcc8b8');
	polygon(context, view.along(rightX, 77, ceiling, backZ, 90), '#e4d4c8');
	for (let away = backZ - 8, index = 0; away > 100; away -= 9, index++) {
		const [from, to] = across(away);
		track(context, [from, to], fade('#4a2a14', 0.4), 1);
		track(context, [[from[0], from[1] + 1], [to[0], to[1] + 1]], fade('#f8e8cc', 0.12), 1);
		for (let right = -0.25 * away + index * 37 % 50; right < Math.min(rightX, 0.67 * away); right += 62)
			track(context, [at(right, 0, away), at(right, 0, away - 9)], fade('#4a2a14', 0.4), 1);
	}
}

function paintDoor(context, width, height) {
	rect(context, 0, 0, width, height, '#fffaf0');
	rect(context, 2, 3, width - 4, height - 3, '#f0e4d4');
	for (const [y, tall] of [[8, 24], [38, 27]]) {
		rect(context, 5, y, width - 10, tall, '#d4c4b0');
		rect(context, 6, y + 1, width - 11, tall - 1, '#fff6e8');
		rect(context, 7, y + 2, width - 14, tall - 4, '#ecdfcc');
	}

	rect(context, width - 6, 34, 2, 4, '#c8a040');
	rect(context, width - 7, 35, 2, 1, '#f0d070');
}

//four adventures: a pirate ship under the moon, a castle, a tentacle, and a man with a hat and a whip; each over a strip with its title
function paintPoster(context, width, height, sky, title) {
	rect(context, 0, 0, width, height, '#fcf8ec');
	rect(context, 1, 1, width - 2, height - 2, sky);
	rect(context, 1, height - 6, width - 2, 5, '#181420');
	rect(context, 4, height - 4, width - 8, 1, title);
}

function paintShip(context, width, height) {
	paintPoster(context, width, height, '#1c2c64', '#f0c048');
	blend(context, 1, 1, width - 2, 20, ['#141c48', '#1c2c64', '#40508c'], 8);
	ellipse(context, 16, 7, 4, 4, '#f8f0b8');
	for (const [x, y] of [[3, 4], [8, 2], [5, 10], [20, 14]])
		rect(context, x, y, 1, 1, '#f8f8f0');

	rect(context, 1, 21, width - 2, 6, '#2c6490');
	for (const [x, y] of [[2, 23], [14, 22], [8, 25], [17, 25]])
		rect(context, x, y, 4, 1, '#78b0c8');

	polygon(context, [3, 18, 18, 18, 16, 23, 6, 23], '#583018');
	rect(context, 3, 18, 15, 1, '#a06838');
	rect(context, 8, 6, 1, 12, '#301810');
	rect(context, 13, 8, 1, 10, '#301810');
	polygon(context, [5, 8, 12, 8, 13, 14, 4, 14], '#e8e4d8');
	polygon(context, [12, 10, 16, 10, 17, 16, 12, 16], '#ccc8c0');
	rect(context, 8, 4, 4, 2, '#181420');
	rect(context, 9, 4, 1, 1, '#f8f8f0');
}

function paintCastle(context, width, height) {
	paintPoster(context, width, height, '#e88c70', '#f8e8c0');
	blend(context, 1, 1, width - 2, 12, ['#985c90', '#e88c70'], 6);
	polygon(context, [1, 27, 1, 23, 7, 18, 17, 18, 22, 22, 22, 27], '#386048');
	rect(context, 7, 12, 10, 8, '#80809c');
	for (const [x, top] of [[5, 9], [15, 8], [10, 5]]) {
		rect(context, x, top, 4, 20 - top, '#a0a0b8');
		rect(context, x + 3, top, 1, 20 - top, '#68688c');
		polygon(context, [x - 1, top, x + 2, top - 5, x + 5, top], '#b83848');
		rect(context, x + 1, top + 2, 1, 2, '#f8d868');
	}

	rect(context, 10, 16, 3, 4, '#402028');
	track(context, [[11, 20], [8, 23], [12, 26]], '#e0c890', 2);
}

function paintTentacle(context, width, height) {
	paintPoster(context, width, height, '#58b8a0', '#f070c0');
	ellipse(context, 11, 24, 10, 4, '#309080');
	for (let y = 5; y < 25; y++) {
		const wide = Math.round(3 + (y - 5) * 0.3),
			x = Math.round(11 + Math.sin(y / 3.4) * 3 - wide / 2);

		rect(context, x, y, wide, 1, '#a03c98');
		rect(context, x, y, 1, 1, '#d070c4');
		if (y % 4 === 1)
			rect(context, x + wide - 2, y, 2, 2, '#f0b0dc');
	}

	rect(context, 12, 7, 3, 3, '#f8f8f0');
	rect(context, 13, 8, 1, 1, '#181420');
	rect(context, 1, height - 6, width - 2, 5, '#181420');
	rect(context, 4, height - 4, width - 8, 1, '#f070c0');
}

function paintExplorer(context, width, height) {
	paintPoster(context, width, height, '#e07830', '#f8d058');
	ellipse(context, 11, 10, 8, 8, '#f8c848');
	polygon(context, [1, 27, 6, 21, 13, 23, 18, 20, 22, 22, 22, 27], '#80381c');
	rect(context, 8, 5, 6, 3, '#3c2414');
	rect(context, 6, 8, 10, 1, '#3c2414');
	rect(context, 9, 9, 4, 4, '#e0a878');
	rect(context, 9, 12, 4, 1, '#805030');
	rect(context, 7, 13, 8, 9, '#603c20');
	rect(context, 10, 13, 2, 8, '#e8d8b0');
	rect(context, 8, 22, 2, 5, '#b09060');
	rect(context, 12, 22, 2, 5, '#b09060');
	track(context, [[15, 14], [18, 11], [19, 6], [16, 3], [13, 3]], '#24140c', 1);
}

//two boards: the boxes of her games and a globe, and below a row of magazines, boxes of floppies and a trailing plant
function paintShelf(context, width) {
	let x = 2;
	for (const [wide, tall, color, stripe] of [[5, 15, '#283c80', '#f0c048'], [4, 14, '#a02c30', '#f8e8c0'], [5, 16, '#307050', '#f0f0e0'],
		[4, 15, '#181420', '#f070c0'], [5, 14, '#e08838', '#402010']]) {
		rect(context, x, 18 - tall, wide, tall, color);
		rect(context, x, 18 - tall, 1, tall, '#ffffff50');
		rect(context, x + 2, 21 - tall, 1, tall - 6, stripe);
		x += wide;
	}

	//the best of them shows its cover
	rect(context, 27, 4, 11, 14, '#e0b860');
	rect(context, 28, 5, 9, 12, '#30508c');
	ellipse(context, 32, 10, 3, 3, '#f8f0b8');
	polygon(context, [29, 16, 32, 10, 36, 16], '#183058');

	rect(context, 43, 16, 6, 2, '#805028');
	rect(context, 45, 14, 2, 2, '#c89850');
	ellipse(context, 46, 9, 5, 5, '#4c98c8');
	rect(context, 43, 6, 4, 3, '#78b058');
	rect(context, 46, 10, 3, 3, '#78b058');

	for (let issue = 0; issue < 14; issue++) {
		rect(context, 2 + issue * 1.5 | 0, 25 + (issue === 11 ? 1 : 0), 2, 13, ['#d83038', '#f0c838', '#3070b0', '#e8e8e0'][issue % 4]);
		rect(context, 2 + issue * 1.5 | 0, 27, 1, 2, '#ffffff');
	}

	for (const [left, color, lid] of [[26, '#d0a8c8', '#e8c8e0'], [34, '#a8c0d8', '#c8dcec']]) {
		rect(context, left, 31, 7, 7, color);
		rect(context, left, 30, 7, 2, lid);
		rect(context, left + 2, 34, 3, 2, '#ffffff');
	}

	rect(context, 44, 33, 5, 5, '#d87858');
	ellipse(context, 46, 31, 4, 3, '#5c9c50');
	for (const [left, tall] of [[42, 6], [49, 9], [50, 5]])
		rect(context, left, 31, 1, tall, '#5c9c50');

	for (const y of [18, 38]) {
		rect(context, 0, y, width, 2, '#fffaf0');
		rect(context, 0, y + 2, width, 1, '#c0a490');
	}
}

//the cutting about the Pirate with his photograph, a photo of friends, a postcard of the sea and her map of a maze
function paintCorkboard(context, width, height) {
	rect(context, 0, 0, width, height, '#fffaf0');
	blend(context, 1, 1, width - 2, height - 2, ['#d8a870', '#c09058'], 6);
	rect(context, 3, 3, 10, 13, '#f0ece0');
	rect(context, 4, 4, 8, 2, '#282828');
	rect(context, 4, 7, 4, 5, '#707070');
	rect(context, 5, 8, 2, 2, '#d0d0d0');
	for (let y = 7; y < 15; y += 2)
		rect(context, 9, y, 3, 1, '#909088');

	rect(context, 4, 13, 4, 1, '#909088');
	rect(context, 15, 3, 7, 6, '#ffffff');
	rect(context, 16, 4, 5, 2, '#80c0e8');
	rect(context, 16, 6, 5, 2, '#3878a8');
	rect(context, 15, 11, 7, 7, '#ffffff');
	rect(context, 16, 12, 5, 4, '#a8c890');
	rect(context, 17, 13, 1, 3, '#a03a1a');
	rect(context, 19, 13, 1, 3, '#604020');
	rect(context, 4, 18, 12, 8, '#fcf8e4');
	track(context, [[5, 24], [5, 20], [9, 20], [9, 23], [13, 23], [13, 20]], '#5060a8', 1);
	rect(context, 14, 19, 1, 1, '#d03040');
	for (const [x, y, color] of [[7, 2, '#d03040'], [18, 2, '#3070c0'], [18, 10, '#f0c030'], [9, 17, '#40a060']])
		rect(context, x, y, 2, 2, color);
}

//the neighbour's roof and the flats of Skalka in the morning mist between lilac curtains, lit from behind and tied back with ribbons,
//and pots on the sill
function paintWindow(context) {
	rect(context, 4, 2, 38, 42, '#fffaf0');
	blend(context, 6, 4, 34, 36, ['#88acdc', '#bcd0e4', '#eceee8'], 12);
	for (const [x, y, wide] of [[7, 14, 10], [27, 11, 12]]) {
		rect(context, x, y, wide, 26, '#c4c4cc');
		rect(context, x + wide - 1, y, 1, 26, '#f8f0e0');
		for (let row = y + 2; row < 34; row += 4) {
			for (let column = x + 1; column < x + wide - 1; column += 3)
				rect(context, column, row, 1, 2, '#9ca4b8');
		}
	}

	for (let y = 18; y < 34; y++)
		rect(context, 6, y, 34, 1, fade('#eef0f4', (y - 18) / 16 * 0.55));

	polygon(context, [12, 33, 18, 25, 33, 25, 39, 33], '#b85c44');
	track(context, [[33, 25], [39, 33]], '#f0a070', 1);
	rect(context, 28, 21, 3, 6, '#8c5c4c');
	rect(context, 30, 21, 1, 6, '#e0a080');
	rect(context, 14, 33, 24, 7, '#e8d4b0');
	rect(context, 6, 37, 34, 3, '#6c8050');
	rect(context, 22, 4, 2, 36, '#fffaf0');
	rect(context, 6, 15, 34, 1, '#fffaf0');

	for (const right of [false, true]) {
		for (let y = 1; y < 46; y++) {
			const wide = y < 28 ? Math.round(10 - y * 0.2) : Math.round(4 + (y - 28) * 0.12);
			rect(context, right ? 45 - wide : 1, y, wide, 1, '#c8a0d0');
			rect(context, right ? 45 - wide : wide, y, 1, 1, '#f0dcf0');
			rect(context, right ? 43 : 2, y, 1, 1, '#e0c4e4');
			if (wide > 5)
				rect(context, right ? 40 : 5, y, 1, 1, '#b088bc');
		}
		rect(context, right ? 40 : 1, 28, 5, 2, '#e07898');
	}

	rect(context, 0, 0, 46, 2, '#b88858');
	rect(context, 2, 43, 42, 3, '#fffaf0');
	rect(context, 2, 46, 42, 1, '#c0a490');
	for (const [x, color] of [[12, '#e86088'], [31, '#f0a030']]) {
		rect(context, x, 39, 5, 4, '#d8e4ec');
		ellipse(context, x + 2, 37, 4, 3, '#5c9c50');
		for (const [dx, y] of [[0, 35], [3, 34], [4, 37]])
			rect(context, x + dx, y, 2, 2, color);
	}
}

//the cover with roses as it hangs down the side of the bed, the sheet at the head and the white frame under them
function paintCover(context, width, height) {
	blend(context, 0, 0, width, height, ['#e0a0b4', '#c47c96'], 6);
	rect(context, 0, 0, 20, height, '#f0e4e4');
	rect(context, 20, 0, 3, height, '#ffffff');
	rect(context, 0, 0, width, 1, '#fff4f4');
	for (const [x, y] of [[28, 4], [36, 9], [45, 3], [52, 8], [60, 4], [66, 10], [31, 11]]) {
		rect(context, x, y, 2, 2, '#c04068');
		rect(context, x + 2, y + 1, 1, 1, '#609050');
	}

	for (let x = 21; x < width; x += 2)
		rect(context, x, height - 5, 1, 1, '#fff4f4');

	rect(context, 0, height - 4, width, 4, '#fffaf0');
	rect(context, 0, height - 1, width, 1, '#ccb8a8');
}

//the bed is made: a cover with roses, two pillows and a cushion, a plush tentacle, and the magazine she reads before she sleeps
function paintBed(context) {
	const random = seeded(7),
		ends = { top: '#ffffff', side: '#dccabc', front: '#fffaf0' },
		[plushX, plushY] = at(-8, bed.high, 326);

	paintBox(context, view, { left: bed.left - 3, right: bed.left, high: 29, far: bed.far, near: bed.near }, ends);
	paintShaded(context, view.flat(bed.left, bed.right, bed.high, bed.far, bed.near), ['#f4c8d0', '#e8b0c0'], 6);
	polygon(context, view.flat(bed.left, -24, bed.high, bed.far, bed.near), '#f8f0f0');
	polygon(context, view.flat(-24, -21, bed.high, bed.far, bed.near), '#ffffff');
	hang(context, (right, up) => view.spot(right, up, bed.near), bed.left, bed.right, 0, bed.high, 70, 18, paintCover);
	for (let rose = 0; rose < 9; rose++) {
		const [x, y] = at(-17 + random() * 31, bed.high, bed.near + 3 + random() * 22);
		rect(context, x, y, 2, 2, '#c04068');
		rect(context, x + 2, y + 1, 1, 1, '#609050');
	}

	paintBox(context, view, { left: bed.right, right: bed.right + 3, low: bed.high, high: 22, far: bed.far, near: bed.near }, ends);
	polygon(context, view.facing(bed.right, bed.right + 3, 0, 22, bed.near), ends.front);
	polygon(context, view.facing(bed.right + 2.2, bed.right + 3, 0, 22, bed.near), '#ccb8a8');

	for (const away of [328, 316]) {
		const [x, y] = at(-34, bed.high + 2, away);
		ellipse(context, x, y, 9, 4, '#ffffff');
		rect(context, x - 6, y + 3, 12, 1, '#dccccc');
	}
	polygon(context, [...at(-27, bed.high + 6, 324), ...at(-21, bed.high + 7, 322), ...at(-20, bed.high, 320), ...at(-27, bed.high, 322)],
		'#9c68b8');

	rect(context, ...at(-24, bed.high + 4, 322), 2, 2, '#f0d070');

	for (let y = 0; y < 13; y++) {
		const wide = 3 + Math.round(y * 0.4);
		rect(context, Math.round(plushX + Math.sin(y / 2.4) * 2 - wide / 2), plushY - 13 + y, wide, 1, y % 4 === 2 ? '#a8e080' : '#68b858');
	}
	rect(context, plushX, plushY - 11, 1, 1, '#182018');
	rect(context, plushX + 3, plushY - 11, 1, 1, '#182018');
	rect(context, plushX - 2, plushY - 7, 5, 1, '#e07898');

	polygon(context, view.flat(3, 9, bed.high, 322, 313), '#fcfcf4');
	polygon(context, view.flat(9, 15, bed.high, 322, 313), '#ece8e0');
	polygon(context, view.flat(4, 8, bed.high, 321, 318), '#d83038');
	polygon(context, view.flat(10, 14, bed.high, 318, 315), '#4878b0');
}

//the fronts of the four drawers
function paintDrawerFronts(context, width, height) {
	rect(context, 0, 0, width, height, '#f0e4d8');
	rect(context, 0, 0, width, 1, '#c8b4a4');
	for (const y of [3, 16]) {
		for (const x of [2, 20]) {
			rect(context, x, y, 16, 11, '#d0bcac');
			rect(context, x, y, 15, 10, '#fff6ec');
			rect(context, x + 6, y + 4, 3, 2, '#d8a850');
		}
	}
	rect(context, 0, height - 2, width, 2, '#b8a494');
}

//the white chest of drawers under its mirror: the telephone and the answering machine, flowers, and what belongs in front of a mirror
function paintDrawers(context) {
	const [x, y] = back(42, 49).map(Math.round),
		[perfumeX, perfumeY] = at(52, drawers.high, 324),
		[vaseX, vaseY] = at(54, drawers.high, 331);

	ellipse(context, x, y, 9, 14, '#d8a850');
	ellipse(context, x, y, 7, 12, '#c8dce4');
	ellipse(context, x - 2, y - 3, 4, 6, '#e0eef2');
	track(context, [[x - 4, y + 2], [x + 2, y - 7]], '#ffffff', 1);

	paintBox(context, view, drawers, { top: '#fffaf0', side: '#cdbaaa' });
	hang(context, (right, up) => view.spot(right, up, drawers.near), drawers.left, drawers.right, 0, drawers.high, 38, 31, paintDrawerFronts);

	//the telephone
	paintBox(context, view, { left: 29, right: 37, low: 27, high: 30, far: 331, near: 324 },
		{ top: '#d84858', side: '#902030', front: '#c83848' });

	polygon(context, view.flat(31, 35, 30, 330, 326), '#f8f0e8');
	paintBox(context, view, { left: 28, right: 38, low: 30.5, high: 32, far: 329, near: 327 }, { top: '#f06070', front: '#e05060' });

	//the machine with the cassette behind its lid
	paintBox(context, view, machine, { top: '#60606c', side: '#24242c', front: '#383840' });
	polygon(context, view.facing(41.5, 46, 28, 30.3, machine.near), '#a0a8b0');
	polygon(context, view.facing(42.3, 43, 28.5, 29.8, machine.near), '#282828');
	polygon(context, view.facing(44.5, 45.2, 28.5, 29.8, machine.near), '#282828');

	//perfume, a lipstick, a brush and asters in a vase
	rect(context, perfumeX, perfumeY - 4, 4, 4, '#f0a8c8');
	rect(context, perfumeX + 1, perfumeY - 6, 2, 2, '#f0d070');
	rect(context, perfumeX - 3, perfumeY - 3, 1, 3, '#d03050');
	rect(context, perfumeX - 3, perfumeY - 2, 1, 2, '#d8b050');
	rect(context, vaseX - 9, vaseY - 1, 5, 2, '#a06040');
	rect(context, vaseX, vaseY - 6, 4, 6, '#70a8c0');
	rect(context, vaseX, vaseY - 6, 1, 6, '#b0d8e4');
	for (const [dx, dy, color] of [[-2, -11, '#b070d0'], [2, -13, '#f0f0f8'], [5, -10, '#e880a8'], [0, -9, '#e880a8'], [3, -9, '#b070d0']]) {
		rect(context, vaseX + dx, vaseY + dy, 3, 3, color);
		rect(context, vaseX + dx + 1, vaseY + dy + 1, 1, 1, '#f8d848');
	}
	rect(context, vaseX - 1, vaseY - 7, 6, 1, '#609050');
}

//a wall of the monitor between two corners of its plan
function monitorWall(from, to, low, high) {
	return [...view.spot(from[0], high, from[1]), ...view.spot(to[0], high, to[1]),
		...view.spot(to[0], low, to[1]), ...view.spot(from[0], low, from[1])];
}

//a place on the glass of the monitor: how far across it, from its far end, and how high
function onScreen(across, up) {
	const [far, near] = monitor;
	return view.spot(far[0] + (near[0] - far[0]) * across, up, far[1] + (near[1] - far[1]) * across);
}

//the desk reaches out from the wall under the window: its top with everything in its place, in the sun from behind it, the end that
//the camera sees, and the side where she sits, open for her knees and in its own shade
function paintDesk(context) {
	const [far, near, right, behind] = monitor,
		[lampX, lampY] = at(114, desk.high, 328),
		[cupX, cupY] = at(98, desk.high, 282),
		[mugX, mugY] = at(117, desk.high, 284);

	paintShaded(context, view.along(desk.left + 2, 0, desk.low, desk.far, desk.near), ['#8c5c3c', '#6c4428'], 6);
	paintShaded(context, view.facing(desk.left + 2, desk.right - 2, 0, desk.low, desk.near + 2), ['#b88450', '#946438'], 8);
	polygon(context, view.facing(desk.left + 5, desk.right - 5, 3, desk.low - 3, desk.near + 2), fade('#6c4428', 0.3));
	for (const left of [desk.left + 2, desk.right - 4])
		polygon(context, view.facing(left, left + 2, 0, desk.low, desk.near + 2), '#8c5a30');

	polygon(context, view.along(desk.left + 2, 0, desk.low, desk.near + 4, desk.near + 2), '#a87444');
	polygon(context, view.along(desk.left + 2, 0, desk.low, desk.far, desk.far - 2), '#7c5030');
	paintShaded(context, view.flat(desk.left, desk.right, desk.high, desk.far, desk.near), ['#f4d4a8', '#e0b888', '#d0a474'], 10);
	polygon(context, view.along(desk.left, desk.low, desk.high, desk.far, desk.near), '#a87444');
	polygon(context, view.facing(desk.left, desk.right, desk.low, desk.high, desk.near), '#c08850');
	polygon(context, view.facing(desk.left, desk.right, desk.high - 0.7, desk.high, desk.near), '#ecbc84');

	//the lamp from the window
	ellipse(context, lampX, lampY, 4, 2, '#901c28');
	track(context, [[lampX, lampY - 1], [lampX - 3, lampY - 11], [lampX + 2, lampY - 18]], '#504850', 1);
	polygon(context, [lampX - 1, lampY - 21, lampX + 5, lampY - 23, lampX + 9, lampY - 14, lampX, lampY - 12], '#d83040');
	polygon(context, [lampX - 1, lampY - 21, lampX + 1, lampY - 22, lampX + 2, lampY - 12, lampX, lampY - 12], '#f06068');
	rect(context, lampX + 1, lampY - 12, 7, 1, '#fff0a0');

	//the computer lies under its monitor, which has the sun along its top
	paintBox(context, view, tower, { top: '#f0e8d8', side: '#b8ac98', front: '#dcd0bc' });
	polygon(context, view.facing(tower.left + 2, tower.left + 10, 25, 26, tower.near), '#a09480');
	polygon(context, view.facing(tower.right - 4, tower.right - 3, 25, 26, tower.near), '#40e060');
	polygon(context, monitorWall(near, right, glass[0], glass[1]), '#a89c88');
	polygon(context, monitorWall(far, near, glass[0], glass[1]), '#cfc2ac');
	polygon(context, [...view.spot(far[0], glass[1], far[1]), ...view.spot(behind[0], glass[1], behind[1]),
		...view.spot(right[0], glass[1], right[1]), ...view.spot(near[0], glass[1], near[1])], '#f8f0e0');

	polygon(context, [...onScreen(0.1, 43.5), ...onScreen(0.9, 43.5), ...onScreen(0.9, 30.5), ...onScreen(0.1, 30.5)], '#142c58');
	track(context, [at(far[0], glass[1], far[1]), at(behind[0], glass[1], behind[1]), at(right[0], glass[1], right[1])], '#fffcf0', 1);

	//the keyboard, the mouse, her map with the pencil, a cup of tea and the mug of pencils
	polygon(context, view.flat(95.5, 100, desk.high, 314, 297), '#ece4d4');
	for (let key = 0; key < 18; key++)
		rect(context, ...at(96.3 + key % 3 * 1.3, desk.high, 312 - Math.floor(key / 3) * 2.6), 1, 1, '#887c6c');

	polygon(context, view.flat(96, 98, desk.high, 293, 290), '#ece4d4');
	polygon(context, view.flat(103, 115, desk.high, 291, 279), '#fcf8e4');
	track(context, [at(105, desk.high, 282), at(108, desk.high, 287), at(111, desk.high, 283), at(113, desk.high, 288)], '#5060a8', 1);
	rect(context, ...at(113, desk.high, 288), 1, 1, '#d03040');
	rect(context, cupX, cupY - 4, 5, 5, '#ffffff');
	rect(context, cupX + 5, cupY - 3, 1, 3, '#ffffff');
	rect(context, cupX, cupY - 2, 5, 1, '#e07898');
	rect(context, cupX + 1, cupY - 4, 3, 1, '#a86030');
	rect(context, mugX, mugY - 9, 1, 5, '#d03040');
	rect(context, mugX + 2, mugY - 10, 1, 6, '#e8b030');
	rect(context, mugX + 4, mugY - 8, 1, 4, '#3070c0');
	rect(context, mugX - 1, mugY - 5, 7, 5, '#78a8b8');
}

//the swivel chair turns with her, and throws its shadow towards the camera in the sun from the window
function paintChair(context, time, g) {
	const { dir } = g.actor('irena'),
		[x, y] = seat,
		pad = '#b05880',
		shade = '#883c60';

	ellipse(context, x - 7, y + 5, 11, 3, fade('#2c2438', 0.25));
	ellipse(context, x - 1, y + 1, 10, 2, '#504850');
	rect(context, x - 2, y - 8, 2, 9, '#504850');
	ellipse(context, x - 1, y - 8, 10, 3, shade);
	ellipse(context, x - 1, y - 9, 10, 2, pad);
	if (dir === 'E' || dir === 'W') {
		const left = dir === 'E' ? x - 11 : x + 7;
		rect(context, left, y - 27, 3, 15, pad);
		rect(context, dir === 'E' ? left : left + 2, y - 27, 1, 15, shade);
		rect(context, left + 1, y - 12, 1, 3, '#504850');
	}
	else {
		rect(context, x - 9, y - 27, 16, 14, pad);
		rect(context, x - 9, y - 14, 16, 1, shade);
	}
}

//leaves pass the window, the walkthrough grows on the screen with its cursor waiting at step 14, and the machine has a message
function paintLife(context, time) {
	const { x, y, width, height } = paneArea;
	for (let leaf = 0; leaf < 3; leaf++) {
		const age = (time / 5200 + leaf / 3) % 1,
			leafX = Math.round(x + 9 + (leaf * 11 + age * 20 + Math.sin(age * 9) * 3) % (width - 18));

		if (Math.abs(leafX - x - width / 2) > 1)
			rect(context, leafX, Math.round(y + 6 + age * (height - 22)), 1 + Math.floor(time / 300 + leaf) % 2, 1, leaves[leaf]);
	}

	paintScreen(context, time);
	rect(context, ...at(47.5, 29, machine.near), 2, 2, time % 1200 < 600 ? '#ff4040' : '#681820');
}

function paintScreen(context, time) {
	const typed = Math.floor(time / 400) % 20,
		line = (row, from, wide, color) => {
			for (let letter = from; letter < from + wide; letter++)
				rect(context, ...onScreen(0.16 + letter * 0.055, 42.6 - row * 1.7).map(Math.floor), 1, 1, color);
		};

	line(0, 0, 8, '#f8d868');
	for (const [row, wide] of [10, 7, 11, 9].entries())
		line(row + 1, 0, wide, '#a0d0f0');

	line(6, 0, 2, '#f8d868');
	line(6, 3, Math.min(9, typed), '#a0d0f0');
	if (time % 800 < 400)
		line(6, Math.min(12, 3 + typed), 1, '#ffffff');
}
