import { ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { paintPerson } from '../people.js';
import { area, boxFaces, camera, paintBox, paintInFront, paintShaded, paintShadows } from '../view.js';

const sun = '#fff0c0';

//The hall is seen from beside the door by a camera turned a little to the left: the long wall with the statues, the portrait, the clock
//and the fax runs away to the left, to the corner with the wall of the tall window, and the palm stands nearest to the camera.
//A place in the hall is given as for camera in view.js, and the furniture as boxes.
const view = camera([185, 46], 72, 270, -0.2),
	backZ = 270, //how far away the long wall is
	leftX = -150, //and how far to the left the one with the window
	ceiling = 100,
	back = (right, up = 0) => view.spot(right, up, backZ),
	side = (away, up = 0) => view.spot(leftX, up, away),
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	floor = (...places) => places.flatMap(([right, away]) => place(right, away)),
	face = (context, from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color),
	lay = (context, left, right, up, far, near, color) => polygon(context, view.flat(left, right, up, far, near), color),
	onSide = (context, from, to, low, high, color) => polygon(context, view.along(leftX, low, high, to, from), color),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	niches = [-125, -85], //the middles of the two niches, each 30 wide
	plinth = middle => ({ left: middle - 12, right: middle + 12, high: 16, far: 276, near: 258 }),
	table = { left: -56, right: -12, low: 21, high: 23.5, far: backZ, near: 254 },
	candles = [-48, -20],
	candleZ = 262,
	clock = { left: -4, right: 12, high: 60, far: backZ, near: 260 },
	stand = { left: 34, right: 60, high: 26, far: backZ, near: 250 },
	fax = { left: 38, right: 56, low: 26, high: 33, far: 267, near: 254 },
	chandelier = [-70, 86, 170], //the middle of its arms
	pot = { left: -136, right: -116, high: 20, far: 150, near: 132 },
	crown = [-126, 40, 141], //where the fronds of the palm part
	//the fronds: how far right and up from the crown each one's tip is
	leaflets = 14, //along each edge of a frond
	fronds = [[-34, -2], [-30, 17], [-18, 31], [-3, 37], [11, 34], [25, 23], [33, 5], [28, -14], [-24, -15]].map(frond);

//the hall of Kennedy's villa: statues, candlesticks and the fax that brings Kennedy his money
export default {
	name: 'rooms.kennedyHall',
	music: 'newYork',
	background: paintBackground,
	walkArea: [...floor([-141, 244], [64, 244]), 319, 176, 66, 176, 34, 150],
	scaling: { top: 119, topScale: 1, bottom: 176, bottomScale: 1.55 },
	entries: {
		door: { x: 178, y: 170, dir: 'N', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (!firstVisit)
			return;

		g.actor('kennedy').face(g.player);
		await g.cutscene(async () => {
			await g.say('kennedy', [
				'kennedyHall.macrosporeOldaFaxedMeAbout', //Macrospore. Olda faxed me about you. "Tell him nothing."
				'kennedyHall.andYetHereYou' //And yet here you are. All the way from Prague?
			]);
			await g.say('kennedyHall.byWayOfNewYork'); //By way of a New York jail. It's a long story. It starts with a ticket.
			await g.say('kennedy', [
				'kennedyHall.fromPragueThroughJailNobody', //From Prague, through a jail... Nobody ever came that far to see me. Not even my accountant, and he lives on Fifth Avenue.
				'kennedyHall.imTouchedAsk' //I'm touched. Ask.
			]);
		});
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'kennedyHall.door',
			polygon: [0, 190, 320, 190, 320, 199, 0, 199],
			walkTo: { x: 178, y: 174, dir: 'S' },
			look: g => g.say('kennedyHall.doorOutToLawn'), //The door out to the lawn.
			exit: { room: 'kennedyVilla', entry: 'door' }
		},
		{
			id: 'statues',
			name: 'kennedyHall.statues',
			...area(back, niches[0] - 15, niches[1] + 22, 0, 80),
			look: g => g.say('kennedyHall.marbleStatuesOfGameHeroes') //Marble statues of game heroes. One of them is ours, and we never licensed him.
		},
		{
			id: 'candlesticks',
			name: 'kennedyHall.candlesticks',
			...area((right, up) => view.spot(right, up, candleZ), candles[0] - 4, candles[1] + 4, table.high, 52),
			draw: paintFlames,
			look: g => g.say('kennedyHall.silverCandlesticksLitInMiddle') //Silver candlesticks, lit in the middle of the afternoon. Rich people.
		},
		{
			id: 'fax',
			name: 'kennedyHall.fax',
			...area((right, up) => view.spot(right, up, fax.near), fax.left, fax.right, fax.low, 42),
			look: g => g.say('kennedyHall.faxMachineOnMarbleStand'), //A fax machine on a marble stand. Kennedy's articles go to Prague by fax, and money comes back.
			interact: g => g.say('kennedy', 'kennedyHall.dontTouchFax') //Don't touch the fax. It's my whole career.
		},
		{
			//the palm nearest to the camera stands in front of everybody
			id: 'palm',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, [...faces(pot), palmTrunk(), ...fronds], paintBackground)
		}
	]
};

//with the jail behind him, Kennedy talks, but he does not know where Olda lives either
export async function thinkHard(g) {
	g.pose('ponders', 'kennedy');
	await g.wait(2500);
	g.pose(null, 'kennedy');
	await g.say('kennedy', [
		'kennedyHall.noIdeaOldaMoved', //No idea. Olda moved, and he didn't fax me the new address.
		'kennedyHall.askTwoAtTop', //Ask the two at the top of the masthead. Uvula lives in a cave under Vyšehrad.
		'kennedyHall.andCptVladaHasHouse', //And Cpt. Vlada has a house by Roztyly. He doesn't open the door for visitors. He opens it for his stomach.
		'kennedyHall.myLimousineWillTakeYou' //My limousine will take you to the airport. First class, on me.
	]);
	g.setFlag('kennedyDone');
}

//a frond of the palm as a shape: it arches up from the crown and droops to its tip, with leaflets down both edges
function frond([right, up]) {
	const [x, y] = view.spot(crown[0], crown[1], crown[2]),
		size = view.scale(crown[2], crown[0]),
		tip = [x + right * size, y - up * size],
		bend = [x + right * size * 0.4, y - (up * 0.6 + 16) * size],
		length = Math.hypot(tip[0] - x, tip[1] - y),
		normal = [-(tip[1] - y) / length, (tip[0] - x) / length],
		edges = [[], []];

	for (let step = 0; step <= leaflets; step++) {
		const t = step / leaflets,
			middle = [0, 1].map(i => (1 - t) * (1 - t) * [x, y][i] + 2 * t * (1 - t) * bend[i] + t * t * tip[i]),
			half = (0.5 + 4 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * size * (step % 2 ? 1 : 0.3);

		edges[0].push([middle[0] + normal[0] * half, middle[1] + normal[1] * half]);
		edges[1].unshift([middle[0] - normal[0] * half, middle[1] - normal[1] * half]);
	}

	return [...edges[0], ...edges[1]].flat();
}

//the stems of the palm between its pot and its crown
function palmTrunk() {
	const [x, y] = view.spot(crown[0], crown[1], crown[2]),
		[footX, footY] = view.spot(crown[0], pot.high, crown[2]);

	return [x - 3, y, x + 3, y, footX + 4, footY, footX - 4, footY];
}

function paintFlames(context, time) {
	const flicker = Math.floor(time / 150) % 2;
	for (const right of candles) {
		const [x, y] = view.spot(right, 48, candleZ).map(Math.round);
		rect(context, x - 1, y - 4 - flicker, 2, 4 + flicker, '#f0c040');
		rect(context, x - 1, y - 2, 1, 2, '#fff8d0');
		glow(context, x, y - 2, 10, 10, '#f8d880', 0.4 + flicker * 0.1);
	}
}

//the afternoon sun comes in through the tall window on the left: it lies across the floor in front of it and lights the long wall
//most near the window; the statues and the furniture are lit on their left and throw their shadows to the right, the wall around
//the window is in its own shade, and the chandelier and candles add warm spots
function paintBackground(context, width, height) {
	rect(context, 0, 0, width, height, '#5a4426');
	paintShaded(context, [0, 0, width, 0, ...back(230, ceiling), ...back(leftX, ceiling), ...side(120, ceiling)], ['#3a2a18', '#5a4426', '#8a6a3a'], 10);
	paintFloor(context, width, height);
	paintWalls(context);
	paintWindow(context);
	paintCastShadows(context, width, height);
	paintStatues(context);
	paintFurniture(context);
	polygon(context, [...side(244, 84), ...side(206, 6), ...view.spot(-50, 0, 150), ...view.spot(-50, 0, 196)], fade(sun, 0.07));
	paintChandelier(context);
	paintPalm(context);
	finish(context, width, height, { light: '#fff0c8', shade: '#2a1a1a', tone: 0.18, vignette: 0.4, colors: 192 });
}

//black and white marble with a red runner from the door, and the day from the window lying across it
function paintFloor(context, width, height) {
	paintShaded(context, [0, 100, width, 100, width, height, 0, height], ['#d4cab6', '#e8e0ce', '#dcd2c0', '#c8bca8'], 14);
	for (let row = 0; row < 8; row++) {
		for (let column = -7; column < 8; column++) {
			if ((row + column) % 2)
				continue;

			lay(context, column * 26, column * 26 + 26, 0, backZ - row * 26, backZ - row * 26 - 26, row < 2 ? '#56565e' : '#464650');
		}
	}

	lay(context, -46, -22, 0, table.near, 40, '#a42830');
	lay(context, -46, -44, 0, table.near, 40, '#c8a848');
	lay(context, -24, -22, 0, table.near, 40, '#c8a848');
	lay(context, leftX, 230, 0, backZ, backZ - 7, fade('#f8f4ec', 0.25));
	for (const [y, alpha] of [[178, 0.06], [188, 0.1]])
		rect(context, 0, y, width, height - y, fade('#2a1a1a', alpha));

	polygon(context, [...side(244), ...side(206), ...view.spot(-50, 0, 150), ...view.spot(-50, 0, 196)], fade('#fff4c8', 0.5));
	polygon(context, [...side(240), ...side(228), ...view.spot(-56, 0, 180), ...view.spot(-56, 0, 192)], fade('#fff8d8', 0.25));
	polygon(context, [...side(222), ...side(210), ...view.spot(-56, 0, 158), ...view.spot(-56, 0, 170)], fade('#fff8d8', 0.25));
}

//a niche or a window with a round head, standing on the floor of a wall that faces along the room
function arch(left, right, spring, top, away) {
	const points = [];
	for (let step = 0; step <= 8; step++) {
		const angle = Math.PI * step / 8;
		points.push(...view.spot((left + right) / 2 - Math.cos(angle) * (right - left) / 2, spring + Math.sin(angle) * (top - spring), away));
	}

	return [...points, ...view.spot(right, 0, away), ...view.spot(left, 0, away)];
}

//panelled walls with gilt mouldings, niches for the statues, Kennedy's portrait and a framed cover
function paintWalls(context) {
	const walls = [(low, high, color) => face(context, leftX, 230, low, high, backZ, color),
			(low, high, color) => onSide(context, 120, backZ, low, high, color)],
		[cornerX, cornerY] = back(leftX, ceiling).map(Math.round);

	paintShaded(context, view.facing(leftX, 230, 0, ceiling, backZ), ['#ecd8ac', '#e2cca0', '#d0ba90', '#c2ac84'], 16, true);
	paintShaded(context, view.along(leftX, 0, ceiling, backZ, 120), ['#7a6648', '#94805c', '#a8946e'], 10, true);
	paintShaded(context, view.facing(leftX, 230, 0, 28, backZ), ['#c8ae82', '#b49a74', '#a08866'], 12, true);
	onSide(context, 120, backZ, 0, 28, '#7e6a4c');
	glow(context, ...back(leftX + 10, 50).map(Math.round), 70, 70, sun, 0.18, 16);
	for (const wall of walls) {
		for (let band = 0; band < 3; band++)
			wall(76 + band * 6, ceiling, fade('#3a2a1a', 0.07));

		wall(93, ceiling, '#c8a848');
		wall(98.8, ceiling, '#e8cc70');
		wall(91, 93, '#6a4a2a');
		wall(28, 30, '#c8a848');
		wall(29.4, 30, '#f0d878');
		wall(0, 3, '#8a7250');
	}

	for (let right = leftX + 7; right < 220; right += 24) {
		face(context, right, right + 18, 6, 24, backZ, fade('#5a4028', 0.14));
		face(context, right, right + 18, 23.2, 24, backZ, fade('#fff0c8', 0.4));
		face(context, right, right + 0.9, 6, 24, backZ, fade('#fff0c8', 0.3));
	}

	for (const right of [-148, -66, 18, 68]) {
		face(context, right, right + 6, 30, 91, backZ, '#ece0c4');
		face(context, right, right + 1, 30, 91, backZ, '#fff8e4');
		face(context, right + 4.4, right + 6, 30, 91, backZ, '#b4a080');
		face(context, right - 1, right + 7, 87, 91, backZ, '#c8a848');
	}

	rect(context, cornerX, cornerY, 1, Math.round(back(leftX)[1]) - cornerY, fade('#3a2a1a', 0.3));

	//the niches: their left side shades the inside, their right edge catches the light
	for (const middle of niches) {
		paintShaded(context, arch(middle - 15, middle + 15, 64, 80, backZ), ['#8e7a5a', '#a89474', '#b8a482'], 8, true);
		polygon(context, view.along(middle - 15, 0, 66, backZ + 10, backZ), '#75613f');
		face(context, middle + 14.2, middle + 15, 0, 64, backZ, '#f0e4c8');
		face(context, middle + 6, middle + 12, 16, 58, backZ, fade('#3a2a1a', 0.2));
	}

	face(context, -50, -18, 52, 92, backZ, '#c8a848');
	face(context, -50, -18, 91, 92, backZ, '#f0d878');
	face(context, -50, -49, 52, 92, backZ, '#f0d878');
	face(context, -48, -20, 54, 90, backZ, '#8a6a20');
	face(context, -46.5, -21.5, 55.5, 88.5, backZ, '#3a4a5a');
	const [chestX, frameY] = back(-34, 55.5);
	paintPerson(context, chestX, frameY + 62, 92, kennedy, { low: frameY });

	face(context, 38, 58, 46, 74, backZ, '#2a2a2a');
	face(context, 39.4, 56.6, 47.4, 72.6, backZ, '#c83030');
	face(context, 41, 55, 67.5, 71, backZ, '#f8e040');
	face(context, 42.5, 53.5, 54, 65, backZ, '#3a5a9a');
	face(context, 45.5, 50.5, 57, 62, backZ, '#f0f0f0');
	face(context, 41, 55, 51, 51.8, backZ, '#f0f0f0');
	face(context, 41, 51, 49, 49.8, backZ, '#f0f0f0');
}

//the tall window in the left wall: the lawn and the sky in the afternoon, the light round it on the wall, its curtains,
//and a landscape in a gilt frame nearer to the camera
function paintWindow(context) {
	glow(context, ...side(225, 46).map(Math.round), 30, 64, sun, 0.3, 14);
	onSide(context, 203, 245, 4, 86, '#fcf6e0');
	paintShaded(context, view.along(leftX, 46, 84, 243, 205), ['#9cc8ec', '#d8ecf4'], 8);
	paintShaded(context, view.along(leftX, 6, 46, 243, 205), ['#8ac05a', '#5a9a40'], 8);
	onSide(context, 205, 243, 44, 50, '#3a7a3a');
	onSide(context, 223.2, 224.8, 6, 84, '#fcf6e0');
	onSide(context, 205, 243, 45, 46.6, '#fcf6e0');
	onSide(context, 205, 243, 65, 66.4, '#fcf6e0');
	paintShaded(context, view.along(leftX, 3, 90, 206, 192), ['#7a2232', '#9a3242', '#6a1a2a'], 8, true);
	paintShaded(context, view.along(leftX, 3, 90, 254, 241), ['#b04a5a', '#8a2a3a'], 6, true);
	onSide(context, 188, 258, 90, 92.4, '#c8a848');
	onSide(context, 188, 258, 91.6, 92.4, '#f0d878');

	onSide(context, 150, 184, 42, 76, '#c8a848');
	onSide(context, 150, 184, 75, 76, '#f0d878');
	onSide(context, 152.5, 181.5, 44.5, 73.5, '#3a6a4a');
	onSide(context, 152.5, 181.5, 44.5, 56, '#5a8a3a');
	onSide(context, 152.5, 181.5, 64, 73.5, '#6a9ab8');
}

//the shadows the window light throws to the right: of the statues' plinths, the console table, the tall clock, the fax stand and the palm
function paintCastShadows(context, width, height) {
	paintShadows(context, width, height, [
		...niches.map(middle => view.flat(middle + 12, middle + 24, 0, 272, 254)),
		view.flat(table.left + 4, table.right + 12, 0, table.far, table.near - 5),
		view.flat(clock.right, clock.right + 14, 0, clock.far, clock.near - 5),
		view.facing(clock.right, clock.right + 5, 0, 60, backZ),
		view.flat(stand.right, stand.right + 16, 0, stand.far, stand.near - 6),
		view.flat(pot.right, pot.right + 30, 0, pot.far - 2, pot.near - 12)
	], '#3a2a28', 0.35);
}

//what all of a statue is made of
const marble = { coat: '#e0e0d8', pants: '#d4d4cc', skin: '#ecece4', hair: '#c4c4bc', shoes: '#c8c8c0', belt: '#a8a8a0', build: 'large' },
	marbleKnight = {
		...marble,
		wear: context => {
			//the helmet with its slit
			context.shape([[3.6, 9], [3.4, 1], [6, -1.6], [10, -1.6], [12.6, 1], [12.4, 9], [8, 12]], '#dcdcd4');
			rect(context, 4.4, 5, 7.2, 1.4, '#707068');
			rect(context, 7.4, 6, 1.2, 5, '#8c8c84');
		},
		poses: {
			stands: {
				hands: [[-1, 25], [17, 7]],
				paint: ({ fill, line }) => {
					line([[17.6, 8], [19.6, -14]], '#f8f8f0', 1.8);
					line([[14.6, 5.4], [20.6, 6]], '#b0b0a8', 1.4);
					fill([[-6, 17], [4, 17], [4, 26], [-1, 33], [-6, 26]], '#d8d8d0');
					line([[-1, 19], [-1, 30]], '#a8a8a0', 1);
				}
			}
		}
	},
	marblePilot = {
		...marble,
		wear: context => {
			context.shape([[2.6, 8], [2.6, 1], [5, -2.4], [11, -2.4], [13.4, 1], [13.4, 8], [11, 12], [5, 12]], '#dcdcd4');
			context.shape([[4.4, 3.4], [11.6, 3.4], [12, 7], [10, 8.6], [6, 8.6], [4, 7]], '#80807a');
		},
		poses: {
			stands: {
				hands: [[0, 30], [20, 17]],
				paint: ({ line }) => {
					line([[19, 15.6], [27, 14.8]], '#c0c0b8', 2.4);
					line([[20.4, 16], [20.8, 19.6]], '#a8a8a0', 1.8);
				}
			}
		}
	},
	kennedy = { coat: '#2a2a3a', inner: '#f0f0f0', tie: '#c02020', top: 'jacket', skin: '#d8b090', hair: '#c8c8c8' };

//two game heroes in marble on their plinths: a knight with his sword up and a shield, and a pilot with a helmet and a blaster
function paintStatues(context) {
	const size = view.scale(268, niches[0]),
		[knight, pilot] = niches;

	for (const middle of niches) {
		paintBox(context, view, plinth(middle), { top: '#d8d8d0', side: '#84847e', front: '#b0b0a8' });
		face(context, middle - 12, middle + 12, 15, 16, 258, '#f8f8f0');
		face(context, middle - 12, middle - 11, 0, 16, 258, '#d0d0c8');
		face(context, middle - 7, middle + 7, 5, 10, 258, '#c8a848');
	}

	for (const [middle, statue] of [[knight, marbleKnight], [pilot, marblePilot]])
		paintPerson(context, ...view.spot(middle, 16, 266), 54 * size, statue, { pose: 'stands', tint: '#e4e4dcb0' });
}

//the console table with its runner and candlesticks, the tall clock, and the fax on its marble stand
function paintFurniture(context) {
	const [dialX, dialY] = view.spot(4, 53, 258).map(Math.round),
		wood = { top: '#7a5a30', side: '#3a2210', front: '#5a3a1a' },
		silver = { top: '#f0f0f8', side: '#8a8a90', front: '#c8c8d0' };

	for (const [left, near] of [[table.left + 2, 267], [table.right - 5, 267], [table.left + 2, table.near + 1], [table.right - 5, table.near + 1]]) {
		paintBox(context, view, { left, right: left + 3, high: table.low, far: near + 3, near }, { side: '#2e1a0a', front: '#4a2a10' });
		paintBox(context, view, { left: left - 0.6, right: left + 3.6, high: 2, far: near + 3.6, near: near - 0.6 }, { top: '#e0c060', side: '#8a6a20', front: '#c8a848' });
	}

	paintBox(context, view, table, wood);
	lay(context, -44, -24, table.high + 0.1, 268, table.near, '#f0ece0');
	face(context, -44, -24, 18, table.high, table.near, '#f0ece0');
	face(context, -44, -24, 18, 18.9, table.near, '#c8a848');
	face(context, -44, -24, 18, table.high, table.near, fade('#3a2a1a', 0.08));
	for (const right of candles) {
		paintBox(context, view, { left: right - 2.6, right: right + 2.6, low: table.high, high: 25, far: candleZ + 2.6, near: candleZ - 2.6 }, silver);
		paintBox(context, view, { left: right - 1, right: right + 1, low: 25, high: 41, far: candleZ + 1, near: candleZ - 1 }, silver);
		face(context, right - 1, right - 0.3, 25, 41, candleZ - 1, '#f0f0f8');
		paintBox(context, view, { left: right - 2, right: right + 2, low: 40.4, high: 41.6, far: candleZ + 2, near: candleZ - 2 }, silver);
		face(context, right - 0.8, right + 0.8, 41.6, 47.5, candleZ, '#f0ece0');
	}

	paintBox(context, view, clock, { top: '#6a4420', front: '#5a3418' });
	paintBox(context, view, { left: clock.left - 2, right: clock.right + 2, low: 60, high: 68, far: backZ, near: 258 }, { top: '#8a5c2c', front: '#6a4420' });
	face(context, clock.left - 2, clock.right + 2, 67, 68, 258, '#8a5c2c');
	face(context, clock.right - 1.6, clock.right, 0, 60, clock.near, '#3a2010');
	face(context, clock.left, clock.left + 1, 0, 60, clock.near, '#7a4c24');
	face(context, clock.left + 3, clock.right - 3, 8, 44, clock.near, '#2a1808');
	ellipse(context, dialX, dialY, 6, 6, '#f0e8d0');
	rect(context, dialX, dialY - 4, 1, 4, '#1a1a1a');
	rect(context, dialX, dialY, 3, 1, '#1a1a1a');

	paintBox(context, view, stand, { top: '#f8f8f0', side: '#ecece4', front: '#d0d0c8' });
	face(context, stand.left - 1, stand.right + 1, stand.high - 2, stand.high, stand.near - 1, '#f8f8f0');
	track(context, [view.spot(40, 22, stand.near), view.spot(46, 12, stand.near), view.spot(43, 3, stand.near)], '#b8b8b0', 1);
	track(context, [view.spot(54, 20, stand.near), view.spot(51, 9, stand.near)], '#b8b8b0', 1);
	track(context, [view.spot(55, 30, 262), view.spot(63, 22, 266), back(64, 0)], '#1a1a1a', 1);
	paintBox(context, view, fax, { top: '#5a5a5a', side: '#4a4a4a', front: '#3a3a3a' });
	face(context, fax.left, fax.right, fax.high - 1, fax.high, fax.near, '#6a6a6a');
	face(context, 42, 52, fax.high, 41, 264, '#f0f0f0');
	face(context, 43.5, 49, 38, 38.8, 264, '#8a8a8a');
	face(context, 43.5, 50.5, 35.8, 36.6, 264, '#8a8a8a');
	face(context, 39.5, 45, 28, 31, fax.near, '#1a2a1a');
	for (let key = 0; key < 6; key++)
		face(context, 47 + key % 3 * 2.6, 48.8 + key % 3 * 2.6, 27.2 + Math.floor(key / 3) * 2.4, 28.8 + Math.floor(key / 3) * 2.4, fax.near, '#c8c8c8');
}

//the chandelier: gilt arms, candles and crystal drops
function paintChandelier(context) {
	const [x, y] = view.spot(...chandelier).map(Math.round),
		size = view.scale(chandelier[2], chandelier[0]),
		half = Math.round(24 * size);

	glow(context, x, y - 2, 70, 34, '#f8e8a0', 0.3, 14);
	rect(context, x - 1, 0, 2, y - 13, '#c8a848');
	for (const dir of [-1, 1])
		track(context, [[x, y - 12], [x + dir * half * 0.45, y - 5], [x + dir * (half - 1), y]], '#d8f0f8', 1);

	ellipse(context, x, y - 13, 4, 3, '#e0c060');
	rect(context, x - 2, y - 11, 4, 18, '#c8a848');
	rect(context, x - 2, y - 11, 1, 18, '#f0d878');
	ellipse(context, x, y + 9, 4, 4, '#e0c060');
	rect(context, x - 2, y + 7, 2, 2, '#f8f0c0');
	rect(context, x, y + 13, 1, 4, '#d8f0f8');
	rect(context, x - half, y, half * 2, 3, '#c8a848');
	rect(context, x - half, y, half * 2, 1, '#f0d878');
	rect(context, x - half, y + 2, half * 2, 1, '#8a6a20');
	for (let arm = 0; arm < 7; arm++) {
		const at = x - half + 2 + Math.round(arm * (half * 2 - 6) / 6);
		rect(context, at, y - 7, 2, 7, '#f0e8c0');
		rect(context, at, y - 10, 2, 3, '#f8d860');
		rect(context, at, y + 3, 1, 5 + arm % 3 * 2, '#d8f0f8');
		rect(context, at + 5, y + 3, 1, 9 - arm % 3 * 2, '#b8d8e8');
	}
}

//the palm in its brass pot, nearest to the camera: the fronds are lit from the window behind them
function paintPalm(context) {
	const [x, y] = view.spot(crown[0], crown[1], crown[2]),
		brim = { left: pot.left - 1.5, right: pot.right + 1.5, low: pot.high - 3, high: pot.high, far: pot.far + 1.5, near: pot.near - 1.5 };

	paintBox(context, view, pot, { top: '#3a2a1a', side: '#8a6a24' });
	paintShaded(context, view.facing(pot.left, pot.right, 0, pot.high, pot.near), ['#e8cc70', '#c8a848', '#a08030'], 8, true);
	paintBox(context, view, brim, { top: '#4a3a1e', side: '#a08030', front: '#e0c060' });
	face(context, brim.left, brim.right, pot.high - 0.8, pot.high, brim.near, '#f8e8a0');
	face(context, pot.left + 3, pot.left + 5, 2, pot.high - 4, pot.near, fade('#fff8d0', 0.5));
	polygon(context, palmTrunk(), '#5a4a2a');
	track(context, [[x - 2, y], view.spot(crown[0] - 2, pot.high, crown[2])], '#8a7440', 1);
	fronds.forEach((shape, index) => {
		const edge = step => [shape[step * 2], shape[step * 2 + 1]],
			rib = step => [0, 1].map(i => (edge(step)[i] + edge(leaflets * 2 + 1 - step)[i]) / 2);

		//the leaflets that look up catch the light, and so does the rib
		polygon(context, shape, index % 2 ? '#22642f' : '#1c5429');
		for (let step = 1; step < leaflets; step += 2) {
			const pair = [edge(step), edge(leaflets * 2 + 1 - step)].sort((a, b) => a[1] - b[1]);
			track(context, [rib(step), pair[0]], '#58a84e', 1);
			track(context, [rib(step), pair[1]], '#2f7c3c', 1);
		}

		track(context, Array.from({ length: leaflets + 1 }, (_, step) => rib(step)), '#9ccc6a', 1);
	});
}

//the crystals twinkle, the pendulum swings, the fax's lamp blinks and dust drifts in the light of the window
function paintLife(context, time) {
	const twinkle = Math.floor(time / 220),
		swing = Math.sin(time / 500) * 2.4,
		[x, y] = view.spot(...chandelier).map(Math.round),
		half = Math.round(24 * view.scale(chandelier[2], chandelier[0])),
		[bobX, bobY] = view.spot(4 + swing, 14, clock.near).map(Math.round),
		[lampX, lampY] = view.spot(40.5, 29.5, fax.near).map(Math.round),
		[moteX, moteY] = side(225).map(Math.round);

	rect(context, x - half + 2 + twinkle * 7 % (half * 2 - 4), y + 4 + twinkle % 4, 1, 1, '#ffffff');
	rect(context, x - half + 4 + twinkle * 13 % (half * 2 - 6), y + 6, 1, 1, '#ffffff');
	track(context, [view.spot(4, 42, clock.near), [bobX, bobY]], '#c8a848', 1);
	ellipse(context, bobX, bobY, 3, 3, '#e0c060');
	if (Math.floor(time / 800) % 2)
		rect(context, lampX, lampY, 2, 2, '#40f060');

	for (let mote = 0; mote < 7; mote++)
		rect(context, moteX + (mote * 13 + Math.floor(time / 300)) % 70, moteY - (mote * 29 + Math.floor(time / 170)) % 90, 1, 1, fade('#fff8d8', 0.6));
}
