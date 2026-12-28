import { fade, finish, polygon, rect, seeded, speckle } from '../../engine/paint.js';
import { area, boxFaces, camera, nearExit, paintBox, paintInFront, paintOn, paintShaded, shadeOn, smallLettering } from '../view.js';

//The rental is seen from its door by a camera that looks straight at the wall with the shelves: the low racks stand in the room
//between the door and the shelves, the counter is at the right and the television hangs in the left corner. A place is given as for
//camera in view.js, and what stands in the room is a box.
const view = camera([160, 46], 72, 260),
	backZ = 250, //how far away the wall with the shelves is
	shelfZ = 238, //and their fronts
	leftX = -150, //the side walls
	rightX = 150,
	ceiling = 92,
	back = (right, up) => view.spot(right, up, backZ),
	onShelf = (right, up) => view.spot(right, up, shelfZ),
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	at = (right, away, dir) => ({ x: place(right, away)[0], y: place(right, away)[1], dir }),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	//the shelves of the rental, by genre; only the cyberpunk one matters
	shelves = [
		{ id: 'scifi', name: 'videoBoss.scifi', left: -96, color: '#3060c0', look: 'videoBoss.sciFiSpaceshipsRobots' }, //Sci-fi. Spaceships, robots, and one film about a very large ant.
		{ id: 'cyberpunk', name: 'videoBoss.cyberpunk', left: -48, color: '#30c0a0', look: 'videoBoss.cyberpunkRainNeonAndMen' }, //Cyberpunk. Rain, neon, and men in sunglasses at night.
		{ id: 'horror', name: 'videoBoss.horror', left: 0, color: '#a02020', look: 'videoBoss.horrorHalfOfBoxesHave' }, //Horror. Half of the boxes have a hand coming out of something.
		{ id: 'action', name: 'videoBoss.action', left: 48, color: '#e0a020', look: 'videoBoss.actionEveryCoverHasExplosion' } //Action. Every cover has an explosion and a man walking away from it.
	],
	shelfWide = 44,
	shelfHigh = 78,
	//the pictures on the signs of the shelves, 7 by 8: a rocket, a city in neon, a hand coming out of something and an explosion
	pictures = {
		scifi: [[3, 0, 1, 1, '#d8e0e8'], [2, 1, 3, 4, '#d8e0e8'], [3, 2, 1, 1, '#4868c8'], [1, 4, 1, 2, '#c83828'], [5, 4, 1, 2, '#c83828'],
			[3, 5, 1, 2, '#f8c030']],
		cyberpunk: [[0, 3, 2, 5, '#30c0a0'], [3, 1, 2, 7, '#ff40a0'], [6, 4, 1, 4, '#30c0a0']],
		horror: [[2, 3, 3, 5, '#98b878'], [1, 1, 1, 3, '#98b878'], [3, 0, 1, 3, '#98b878'], [5, 1, 1, 3, '#98b878']],
		action: [[1, 2, 5, 4, '#e86820'], [2, 3, 3, 2, '#f8e060'], [3, 0, 1, 2, '#e86820'], [0, 3, 1, 1, '#e86820'], [6, 4, 1, 1, '#e86820'],
			[3, 6, 1, 2, '#e86820']]
	},
	films = ['#4868c8', '#e8a030', '#f0f0e0', '#c83828', '#38a878', '#8848a8'],
	//the low racks that stand in the room, each with the word on its card, and the one nearest to the camera, which has none
	racks = [
		{ word: 'KIDS', left: -104, right: -34, high: 28, far: 200, near: 184 },
		{ word: 'SALE', left: 14, right: 70, high: 28, far: 188, near: 172 }
	],
	nearRack = { left: -120, right: -30, high: 28, far: 136, near: 120 },
	counter = { left: 84, right: rightX, high: 32, far: 228, near: 208 },
	counterFoot = place(counter.left, counter.far)[1],
	onCounter = (right, up) => view.spot(right, up, counter.near),
	rewinder = { left: 97, right: 107, low: 32, high: 37, far: 224, near: 214 },
	cards = { left: 87, right: 94, low: 32, high: 36, far: 222, near: 214 },
	till = { left: 122, right: 131, low: 32, high: 41, far: 224, near: 213 },
	television = { left: -138, right: -110, low: 64, high: 88, far: 246, near: 222 },
	onTelevision = (right, up) => view.spot(right, up, television.near),
	popcorn = { left: -130, right: -112, high: 42, far: backZ, near: 236 };

//before Act 2 Marinel has no film to rent and nobody to rent it for
const notNow = 'videoBoss.notNowMacrosporeDoesntPay'; //Not now. Macrospore doesn't pay me to watch films.

//inside Video-Boss: the film for Fuk is rented here, once Bob has named Fuk
export default {
	name: 'rooms.videoBoss',
	music: 'indoors',
	background: paintBackground,
	//the carpet between the shelves and the door, round the racks: he walks between them and behind them
	walkArea: {
		outer: [42, 127, 253, 127, 256, 138, 320, 138, 320, 199, 108, 199, 106, 180, 0, 180, 0, 132, 40, 132],
		//wide enough for nobody to be half hidden by the rack beside him
		holes: racks.map(({ left, right, far, near }) => [...place(left - 10, far + 3), ...place(right + 10, far + 3),
			...place(right + 10, near - 3), ...place(left - 10, near - 3)])
	},
	scaling: { top: 127, topScale: 1.08, bottom: 199, bottomScale: 1.55 },
	entries: {
		door: { x: 160, y: 190, dir: 'N', sound: 'shopDoor' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		...racks.map(rack => ({
			//he walks behind the rack
			id: `rack${rack.word}`,
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: place(rack.left, rack.near)[1],
			picture: (context, width, height) => paintInFront(context, width, height, rackShapes(rack), paintBackground)
		})),
		{
			...nearExit('door', 'videoBoss.door', { room: 'videoBossOutside', entry: 'door' }),
			polygon: [108, 190, 320, 190, 320, 199, 108, 199],
			walkTo: { x: 170, y: 194, dir: 'S' },
			look: g => g.say('videoBoss.wayOutToCentre') //The way out, to the centre of Brno.
		},
		...shelves.map(shelf => ({
			id: shelf.id,
			name: shelf.name,
			...area(onShelf, shelf.left, shelf.left + shelfWide, 0, shelfHigh + 11),
			walkTo: at(shelf.left + shelfWide / 2, 231, 'N'),
			look: g => g.say(shelf.look),
			interact: shelf.id === 'cyberpunk' ? rentFilm : g => g.say(g.flag('knowsFuk') ? 'videoBoss.notThisOneFuk' : notNow) //Not this one. Fuk is a cyberpunk man.
		})),
		{
			id: 'counter',
			name: 'videoBoss.counter',
			...area(onCounter, counter.left, counter.right, 0, counter.high + 6),
			baseline: counterFoot + 1,
			draw: paintRewinder,
			look: g => g.say('videoBoss.counterWithRewinderAndSign') //The counter, with a rewinder and a sign: "Be kind, rewind."
		},
		{
			//the counter is in front of the clerk, but not of who stands at its end
			id: 'counterFront',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: counterFoot,
			picture: (context, width, height) => paintInFront(context, width, height,
				[...faces(counter), ...faces(rewinder), ...faces(cards), ...faces(till)], paintBackground)
		},
		{
			//the rack by the door is in front of everybody
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, faces(nearRack), paintBackground)
		}
	]
};

//Marinel rents the film for Fuk with the money from the wallet
async function rentFilm(g) {
	if (!g.flag('knowsFuk')) {
		await g.say(notNow);
		return;
	}

	if (g.flag('rentedFilm')) {
		await g.say('videoBoss.oneFilmIsEnoughFuk'); //One film is enough. Fuk has all of them anyway, probably.
		return;
	}

	await g.say('videoBoss.thisOneNeonRain'); //This one. "Neon Rain".
	await g.say('videoClerk', 'videoBoss.neonRainGoodChoiceOne'); //Neon Rain. Good choice. One day, and rewind it.
	g.sound('coins');
	await g.narrate('videoBoss.marinelPaysFromWallet'); //Marinel pays from the wallet.
	g.give('film');
	g.setFlag('rentedFilm');
}

//the card that stands on a rack, as a shape
function cardOf({ left, right, high, far, near }) {
	const middle = (left + right) / 2;
	return view.facing(middle - 8, middle + 8, high, high + 7, (far + near) / 2);
}

function rackShapes(rack) {
	const card = cardOf(rack);
	return [...faces(rack), [card[6], card[7], card[4], card[5], card[2], card[3], card[0], card[1]]];
}

function paintBackground(context, width, height) {
	paintShell(context, width, height);
	paintCorner(context);
	paintBackRoom(context);
	paintShelves(context);
	paintCarpet(context);
	for (const rack of racks)
		paintRack(context, rack);

	paintCounter(context);
	paintRack(context, nearRack);
	finish(context, width, height, { light: '#f8f0d0', shade: '#2a2438', tone: 0.15, vignette: 0.3, colors: 192 });
}

//the ceiling with its strip lights, the walls with their panelling, and the floor
function paintShell(context, width, height) {
	rect(context, 0, 0, width, height, '#6c6c74');
	paintShaded(context, [...back(leftX, 0), ...back(rightX, 0), width + 80, height, -80, height], ['#50242c', '#5c2c34', '#64323a'], 12);
	for (const wall of [leftX, rightX]) {
		polygon(context, view.along(wall, 30, ceiling, backZ, 90), '#4a4238', '#403830', 0.3);
		polygon(context, view.along(wall, 0, 30, backZ, 90), '#5c4028');
		polygon(context, view.along(wall, 30, 32, backZ, 90), '#7c5c38');
		for (let away = 240; away > 100; away -= 12)
			polygon(context, view.along(wall, 0, 30, away, away - 1), '#4a3020');
	}
	shadeOn(context, back, leftX, rightX, 30, ceiling, ['#585044', '#5c5448'], 6);
	paintOn(context, back, leftX, rightX, 0, 30, '#6c4c30');
	for (let right = leftX + 4; right < rightX; right += 10)
		paintOn(context, back, right, right + 1, 0, 30, '#543820');

	paintOn(context, back, leftX, rightX, 30, 32, '#8c6840');
	paintOn(context, back, leftX, rightX, 0, 1, '#2c2018');
	for (const [left, far] of [[-84, 236], [26, 236], [-30, 170]]) {
		polygon(context, view.flat(left, left + 58, ceiling, far, far - 12), '#b0b0b8');
		polygon(context, view.flat(left + 2, left + 56, ceiling, far - 3, far - 10), '#f4f4e0');
	}
	for (const left of [-84, 26])
		polygon(context, [...back(left, ceiling), ...back(left + 58, ceiling), ...back(left + 74, 44), ...back(left - 16, 44)], '#ffffff10');
}

//in the corner under the television: the offer of a membership, a cardboard stand for a new film and the popcorn machine
function paintCorner(context) {
	const [clubX, clubY] = back(-146, 61).map(Math.round),
		[standX, standY] = view.spot(-148, 0, 246).map(Math.round),
		onMachine = (right, up) => view.spot(right, up, popcorn.near),
		{ left, right, high } = popcorn;

	rect(context, clubX, clubY, 36, 22, '#f0e8d0');
	rect(context, clubX, clubY, 36, 7, '#c03028');
	smallLettering(context, 'CLUB', clubX + 10, clubY + 1, '#ffffff');
	rect(context, clubX + 4, clubY + 10, 14, 8, '#28489c');
	rect(context, clubX + 6, clubY + 12, 5, 1, '#f8e060');
	for (const [y, wide] of [[11, 10], [14, 8], [17, 10]])
		rect(context, clubX + 22, clubY + y, wide, 1, '#605848');

	rect(context, standX, standY - 44, 15, 44, '#e8e0d0');
	rect(context, standX + 1, standY - 43, 13, 30, '#7a1810');
	rect(context, standX + 3, standY - 39, 9, 9, '#e86820');
	rect(context, standX + 5, standY - 37, 5, 5, '#f8c030');
	rect(context, standX + 6, standY - 25, 4, 11, '#101010');
	rect(context, standX + 7, standY - 28, 2, 3, '#101010');
	rect(context, standX + 1, standY - 12, 13, 8, '#f8e040');
	smallLettering(context, 'NEW', standX + 2, standY - 11, '#c03028');
	rect(context, standX - 2, standY - 2, 19, 2, '#b8b0a0');

	paintBox(context, view, { ...popcorn, high: 20 }, { side: '#8c1c18', front: '#c03028' });
	paintOn(context, onMachine, left, right, 18, 20, '#e86058');
	for (const stripe of [left + 3, left + 8, left + 13])
		paintOn(context, onMachine, stripe, stripe + 2, 1, 17, '#f4f0e0');

	paintBox(context, view, { ...popcorn, low: 20 }, { side: '#7c98a8', front: '#a8c4d4' });
	paintOn(context, onMachine, left, right, high - 3, high, '#c03028');
	paintOn(context, onMachine, left + 7, left + 11, 34, 38, '#888c94');
	paintOn(context, onMachine, left + 1.4, right - 1.4, 20, 28, '#f8e8a0');
	paintOn(context, onMachine, left + 1, left + 2, 21, 39, '#ffffff60');
	for (const [dx, dy] of [[3, 2], [7, 4], [11, 1], [14, 5], [5, 6], [9, 7], [13, 3]]) {
		const [x, y] = onMachine(left + dx, 20 + dy).map(Math.round);
		rect(context, x, y, 1, 1, '#fffce8');
	}
}

//behind the counter: the chart of the ten most rented films, the returned cassettes and the curtain to the back room
function paintBackRoom(context) {
	const [chartX, chartY] = back(101, 88).map(Math.round);

	paintOn(context, back, 126, rightX, 0, 74, '#6c1c28');
	for (let right = 128; right < rightX; right += 4)
		paintOn(context, back, right, right + 1, 0, 74, '#501420');

	paintOn(context, back, 124, rightX, 74, 76, '#c8a848');
	rect(context, chartX, chartY, 31, 28, '#8c6840');
	rect(context, chartX + 1, chartY + 1, 29, 26, '#28303c');
	smallLettering(context, 'TOP10', chartX + 5, chartY + 3, '#f8e040');
	for (let line = 0; line < 5; line++) {
		rect(context, chartX + 4, chartY + 11 + line * 3, 2, 1, '#f8e040');
		rect(context, chartX + 8, chartY + 11 + line * 3, 12 + line * 7 % 9, 1, '#d0d0d0');
	}
	for (const [index, up] of [52, 42, 32].entries()) {
		paintBox(context, view, { left: 101, right: 114, low: up, high: up + 1.6, far: backZ, near: 243 }, { top: '#9c8058', front: '#7c6448' });
		for (let tape = 0; tape < 3 - index % 2; tape++) {
			paintOn(context, (right, high) => view.spot(right, high, 244), 102 + tape % 2, 112 + tape % 2,
				up + 1.6 + tape * 2.6, up + 3.8 + tape * 2.6,
				films[(index * 2 + tape) % films.length]);
		}
	}
}

//the shelves with their genre signs and rows of cassettes: some turned with the cover out, some rented and only a tag left
function paintShelves(context) {
	const random = seeded(4),
		[rainX, rainY] = onShelf(-26, 62).map(Math.round);

	for (const shelf of shelves) {
		const { left, color } = shelf,
			[signX, signY] = onShelf(left, shelfHigh + 10).map(Math.round),
			unit = { left, right: left + shelfWide, high: shelfHigh, far: backZ, near: shelfZ };

		paintBox(context, view, unit, { side: '#2c2218', front: '#3c3024' });
		paintOn(context, onShelf, left + 1, left + shelfWide - 1, 2, shelfHigh - 1, '#241c18');
		rect(context, signX, signY, 48, 10, '#181820');
		rect(context, signX, signY + 9, 48, 1, color);
		for (const [x, y, wide, tall, paint] of pictures[shelf.id])
			rect(context, signX + 2 + x, signY + 1 + y, wide, tall, paint);

		smallLettering(context, shelf.id.toUpperCase(), signX + 11, signY + 3, color);
		for (let up = 2; up < shelfHigh - 10; up += 12.5) {
			paintOn(context, onShelf, left + 1, left + shelfWide - 1, up, up + 2, '#7c6448');
			for (let box = 0; box < 9; box++) {
				const from = left + 2 + box * 4.5,
					pick = random();

				if (pick < 0.1)
					paintOn(context, onShelf, from + 1, from + 3, up + 5, up + 8, '#f4f0e0');
				else if (pick < 0.22 && box < 8) {
					paintOn(context, onShelf, from, from + 8.4, up + 2, up + 12, color);
					paintOn(context, onShelf, from + 1, from + 7.4, up + 6.4, up + 11, films[Math.floor(random() * films.length)]);
					paintOn(context, onShelf, from + 2, from + 6.4, up + 3.6, up + 4.6, '#f0f0e0');
					box++;
				}
				else {
					paintOn(context, onShelf, from, from + 3.7, up + 2, up + 12, pick < 0.6 ? '#1a1a1e' : pick < 0.85 ? color : '#d8d4c8');
					paintOn(context, onShelf, from, from + 0.9, up + 2, up + 12, '#ffffff28');
					paintOn(context, onShelf, from + 1, from + 2.8, up + 9, up + 10, '#f0f0e0');
				}
			}
		}
	}

	//"Neon Rain", with its cover out: the man in sunglasses from the poster in the window
	rect(context, rainX, rainY, 9, 11, '#102830');
	rect(context, rainX + 1, rainY + 1, 3, 1, '#ff40a0');
	rect(context, rainX + 3, rainY + 3, 4, 4, '#b89078');
	rect(context, rainX + 3, rainY + 2, 4, 1, '#181818');
	rect(context, rainX + 3, rainY + 4, 4, 1, '#000000');
	rect(context, rainX + 2, rainY + 7, 6, 4, '#0c1418');
	rect(context, rainX + 1, rainY + 9, 7, 1, '#ff40a0');
}

//the carpet, worn into a path from the door to the shelves, with the light of the shop window on it
function paintCarpet(context) {
	speckle(context, 0, 124, 320, 76, '#6c3840', 520, 3);
	speckle(context, 0, 124, 320, 76, '#44202a', 400, 8);
	polygon(context, view.flat(-100, 96, 0, 236, 222), fade('#c8a890', 0.14));
	polygon(context, view.flat(-28, 8, 0, 222, 110), fade('#c8a890', 0.14));
	polygon(context, view.flat(10, 70, 0, 160, 118), fade('#f8e8b0', 0.16));
	polygon(context, view.flat(38, 40, 0, 160, 118), '#00000030');
	for (const { left, right, far, near } of [...racks, counter])
		polygon(context, view.flat(left - 2, right + 2, 0, far, near - 5), '#00000030');
}

//a low rack as a box: two rows of cassettes with their covers out on its front, more of them lying on its top, and its card
function paintRack(context, rack) {
	const { left, right, high, far, near, word } = rack,
		random = seeded(Math.round(left + 200)),
		onRack = (across, up) => view.spot(across, up, near),
		card = cardOf(rack);

	if (word) {
		const [x, y] = [Math.round(card[0]), Math.round(card[1])],
			wide = Math.round(card[2] - card[0]);

		polygon(context, card, '#f8e040');
		smallLettering(context, word, x + Math.round(wide / 2) - word.length * 2, y + 2, '#c03028');
	}
	paintBox(context, view, rack, { top: '#9c7850', side: '#2c2218', front: '#3c3024' });
	paintOn(context, onRack, left + 1, right - 1, 1, high - 1, '#241c18');
	for (let across = left + 3; across < right - 7; across += 7.4) {
		polygon(context, view.flat(across, across + 6, high, far - 3, near + 3), films[Math.floor(random() * films.length)]);
		polygon(context, view.flat(across + 1, across + 5, high, far - 4, (far + near) / 2), films[Math.floor(random() * films.length)]);
	}
	for (const up of [2, 14.5]) {
		paintOn(context, onRack, left, right, up, up + 1.6, '#7c6448');
		for (let across = left + 3; across < right - 7; across += 7.4) {
			paintOn(context, onRack, across, across + 6.2, up + 1.6, up + 11.6, films[Math.floor(random() * films.length)]);
			paintOn(context, onRack, across + 1, across + 5.2, up + 6.4, up + 10.8, films[Math.floor(random() * films.length)]);
			paintOn(context, onRack, across + 1, across + 5.2, up + 3.2, up + 4.2, '#181820');
		}
	}
	paintOn(context, onRack, left, right, 0, 1.4, '#18120e');
	paintOn(context, onRack, left, right, high - 0.8, high, '#b89060');
	for (const up of [2, 14.5]) {
		const inner = left > 0 ? left : right;
		polygon(context, view.along(inner, up, up + 1.6, far, near), '#5c4830');
	}
}

//the counter: "Be kind, rewind" on its front, and on it the card file of the members, the rewinder and the till
function paintCounter(context) {
	const [signX, signY] = onCounter(counter.left + 2, 26).map(Math.round);

	paintBox(context, view, counter, { top: '#7a5a3a', side: '#44281c', front: '#5a3a2a' });
	paintOn(context, onCounter, counter.left, counter.right, counter.high - 1, counter.high, '#9c7850');
	paintOn(context, onCounter, counter.left, counter.right, counter.high - 3, counter.high - 1, '#7a5a3a');
	rect(context, signX, signY, 32, 14, '#f4f0e0');
	smallLettering(context, 'BE', signX + 3, signY + 2, '#28303c');
	smallLettering(context, 'KIND', signX + 13, signY + 2, '#28303c');
	smallLettering(context, 'REWIND', signX + 5, signY + 8, '#c03028');

	paintBox(context, view, cards, { top: '#f4f0e0', side: '#6c5030', front: '#8c6c44' });
	paintBox(context, view, rewinder, { top: '#70747c', side: '#18181c', front: '#28282c' });
	paintBox(context, view, till, { top: '#d8d4c8', side: '#888478', front: '#c8c4b8' });
	paintOn(context, (right, up) => view.spot(right, up, till.near), till.left + 1, till.right - 1, 37, 40, '#1c2c1c');
	paintOn(context, (right, up) => view.spot(right, up, till.near), till.left + 4, till.right - 2, 38, 39, '#60e060');
	paintOn(context, (right, up) => view.spot(right, up, till.near), till.left + 1, till.right - 1, 33, 35.6, '#888478');
}

//the rewinder on the counter turns a cassette back, and rests
function paintRewinder(context, time) {
	const spinning = time % 8000 < 5000,
		turn = spinning ? Math.floor(time / 90) % 2 : 0,
		[x, y] = view.spot(rewinder.left + 3, rewinder.high, 219).map(Math.round),
		[ledX, ledY] = view.spot(rewinder.right - 1.6, 34, rewinder.near).map(Math.round);

	rect(context, x, y, 2, 1, turn ? '#f0f0f0' : '#404044');
	rect(context, x + 5, y, 2, 1, turn ? '#404044' : '#f0f0f0');
	rect(context, ledX, ledY, 1, 1, spinning ? '#ff4030' : '#501818');
}

//the television in the corner, a deep box on its bracket; the film itself is in paintLife
function paintTelevision(context) {
	const { left, right, low, high, far, near } = television;

	paintOn(context, back, right - 12, right - 8, high - 8, ceiling, '#2c2c30');
	polygon(context, view.flat(right - 12, right - 8, low - 1, backZ, near + 4), '#2c2c30');
	polygon(context, view.along(right, low + 4, high - 3, far, near + 8), '#24242a');
	paintBox(context, view, { left, right, low, high, far: near + 9, near }, { side: '#3a3a44', front: '#1c1c20' });
	for (let vent = 0; vent < 4; vent++)
		polygon(context, view.along(right, high - 8 - vent * 3, high - 7 - vent * 3, far - 3, near + 11), '#0c0c10');

	paintOn(context, onTelevision, left + 2, right - 7, low + 3, high - 3, '#08080c');
	for (const up of [high - 7, high - 12])
		paintOn(context, onTelevision, right - 5, right - 2, up, up + 2.4, '#808088');
}

//the film on the television and its light on the wall, the strip light that blinks and the popcorn
function paintLife(context, time) {
	const film = films[Math.floor(time / 1600) % films.length],
		bar = Math.floor(time / 300) % 4,
		{ left, right, low, high } = television,
		line = low + 4 + Math.floor(time / 120) % 16;

	paintTelevision(context);
	paintOn(context, onTelevision, left + 3, right - 8, low + 4, high - 4, film);
	paintOn(context, onTelevision, left + 5 + bar * 2.6, left + 9 + bar * 2.6, low + 7, high - 8, '#ffffff50');
	paintOn(context, onTelevision, left + 3, right - 8, line, line + 0.9, '#ffffff30');
	polygon(context, [...onTelevision(left, low), ...onTelevision(right, low), ...back(right + 14, 20), ...back(left - 4, 20)], fade(film, 0.07));
	if (time % 7000 < 500 && Math.floor(time / 70) % 2)
		polygon(context, view.flat(28, 82, ceiling, 233, 226), '#8c8c94');

	for (let kernel = 0; kernel < 3; kernel++) {
		const phase = (time / 300 + kernel * 1.7) % 6,
			[x, y] = view.spot(popcorn.left + 4 + kernel * 4, 30 + Math.sin(phase * Math.PI) * 6, popcorn.near).map(Math.round);

		if (phase < 1)
			rect(context, x, y, 1, 1, '#fffce8');
	}
}
