import { getGlyph } from '../../engine/font.js';
import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { hotlineBooth, paintBoothBox, paintPuddles, rainOver, sideExit } from '../brno.js';
import { paintPerson } from '../people.js';
import { buyPaper, lookUpPirate, pawnPistol, pawnshop, phone } from '../pirate.js';
import { isRentalOpen, paintBicycle, paintBoy, paintClosedNote, paintRental, paintRentalLife } from '../rental.js';
import {
	area, boxFaces, camera, lettering, outline, paintBox, paintDuskCloud, paintInFront, paintOn, paintShaded, paintShadows, partPainter, passers,
	plane, shadeOn
} from '../view.js';

//the passers-by who walk along the pavement now and then: speed in pixels per millisecond, the time of one round and when it starts
const walkers = [
		{ speed: 0.052, period: 34000, offset: 6000, dir: 1, coat: '#6a4a3a', top: 'coat', hat: '#2a2a2a' },
		{ speed: 0.046, period: 47000, offset: 7000, dir: -1, coat: '#3a5a4a', top: 'jacket', hat: '#8a6a3a' },
		{ speed: 0.058, period: 61000, offset: 31000, dir: 1, coat: '#7a3a4a', top: 'coat', build: 'woman', cut: 'bob', skirt: true, hat: '#c8c0b0' },
		{ speed: 0.045, period: 73000, offset: 51000, dir: -1, coat: '#8c4c3c', hair: '#c8a050', basket: '#d8c040' }
	],
	roomWidth = 640,
	bend = 320, //how far from the left side of the room the part of the street with the shop and the pawnshop starts
	//The row of shop fronts is seen from the pavement at a light angle, from little above the height of a man: the camera looks a little
	//to the right, so the cornices, the signs, the rows of windows and of the paving and the kerb run away gently to one point far off
	//the right edge, towards the corner with Shadow's house, and what stands on the pavement shows its left side.
	//At its left end the street bends: the wing with the Video-Boss rental runs away to the left, seen by the same camera turned to the left.
	turns = [0.315, 0.25],
	view = camera([bend + 100, 112], 58, 294, turns[0]),
	wing = camera([bend + 100, 112], 58, 294, -turns[1]),
	wall = 310, //how far away the fronts stand
	wingWall = 253.2, //and how far those of the wing, whose near end is so far to the right
	wingEnd = -179.6,
	//the roofs: from the eaves, which jut out over the pavement, up to the ridge, so high over the walls and so far behind the fronts
	ridge = 32,
	ridgeBack = 36,
	eavesOut = 4,
	kerbOut = 142, //and how far out of them the kerb is
	tall = 150, //the height of the first house
	houses = [
		{ from: -430, to: -268, top: 1, lit: '#e8a888', wall: '#c88468', shade: '#9c6458', trim: '#f0dcc4', windows: 6, chimneys: [-318] },
		{ from: -268, to: -190, top: 0.92, lit: '#d4d8b0', wall: '#b4bc9c', shade: '#8c947c', trim: '#ececd4', windows: 3, chimneys: [-206] },
		{ from: -190, to: -10, top: 0.94, lit: '#f4e4b4', wall: '#dcc898', shade: '#b09c78', trim: '#f8ecd0', windows: 6, ground: 0.68, floors: 1,
			dormers: [-167, -107, -47], chimneys: [-128] },
		{ from: -10, to: 88, top: 0.98, lit: '#f8c888', wall: '#e4b070', shade: '#bc8c66', trim: '#f8e8c4', windows: 5, gable: true, chimneys: [76] },
		{ from: 88, to: 158, top: 0.92, lit: '#bcd094', wall: '#94ac80', shade: '#788c74', trim: '#e8e8cc', windows: 3 },
		{ from: 158, to: 224, top: 1.04, lit: '#f8aa88', wall: '#d48a76', shade: '#a8706c', trim: '#f4dcc4', windows: 3, chimneys: [172] },
		{ from: 224, to: 262, top: 0.95, lit: '#ccc4cc', wall: '#a0a2b8', shade: '#82869c', trim: '#e8e4e4', windows: 2 }
	],
	along = x => (x + 10) / 340,
	//places along the row are given by their x in a flat layout of it, 340 wide, and those on the wing by an x left of its end at -10:
	//how far to the right of the camera such a place is
	place = x => -16.1 + along(x) * 412.9,
	wingPlace = x => wingEnd + along(x) * 412.9,
	front = (part, up = 0) => part < 0 ? wing.spot(wingEnd + part * 412.9, up * tall, wingWall) : view.spot(-16.1 + part * 412.9, up * tall, wall),
	//a point so far out of the fronts over the pavement and so high, how big things are there, a box that stands on the pavement between
	//two x, from so far out of the fronts to so far, and where somebody stands on the pavement
	out = (x, depth, up = 0) => x < -10 ? wing.spot(wingPlace(x), up, wingWall - depth) : view.spot(place(x), up, wall - depth),
	sizeAt = (x, depth) => x < -10 ? wing.scale(wingWall - depth, wingPlace(x)) : view.scale(wall - depth, place(x)),
	standing = (from, to, far, near, high, low = 0) => ({ left: place(from), right: place(to), low, high, far: wall - far, near: wall - near }),
	wingStanding = (from, to, far, near, high, low = 0) =>
		({ left: wingPlace(from), right: wingPlace(to), low, high, far: wingWall - far, near: wingWall - near }),
	stand = (x, depth, dir) => ({ x: Math.round(out(x, depth)[0]), y: Math.round(out(x, depth)[1]), dir }),
	//where what is so far out of the fronts goes round the bend, as how far to the right of the camera
	bendAt = depth => place(-10) - Math.tan((turns[0] + turns[1]) / 2) * depth,
	atBend = depth => view.spot(bendAt(depth), 0, wall - depth),
	//the front of the rental, with its sign as its top; the wall with the door of its house is between it and the bend
	onRental = part => -182 + part * 137,
	rental = {
		front: (part, up = 0) => front(along(onRental(part)), up * 0.68),
		out: (part, depth, up = 0) => out(onRental(part), depth, up),
		size: (part, depth) => sizeAt(onRental(part), depth)
	},
	//the lane of the passers-by, so far out of the fronts, from beyond one side of the room round the bend and out at the other;
	//somebody there is as big as Marinel is, who is 54 tall where they are 50
	laneOut = 66,
	laneStart = wingPlace(-374),
	laneBend = wingEnd + Math.tan((turns[0] + turns[1]) / 2) * laneOut,
	laneLength = laneBend - laneStart + place(330) - bendAt(laneOut),
	lane = part => {
		const right = laneStart + part * laneLength,
			[camera, at, away] = right < laneBend ? [wing, right, wingWall - laneOut] : [view, bendAt(laneOut) + right - laneBend, wall - laneOut];

		return [...camera.spot(at, 0, away), camera.scale(away, at) * 54 / 50];
	},
	walking = passers(walkers, lane, laneLength - 40),
	strip = 40, //how wide the pieces are in which the passers-by can be pointed at
	crates = [53, 64, 75].map(x => standing(x, x + 10, 0, 10, 8)),
	rack = standing(141, 150, 2, 16, 28),
	kiosk = standing(155, 193, 2, 32, 60),
	bench = standing(203, 228, 4, 16, 14, 12),
	desk = standing(236, 248, 6, 16, 30),
	bin = standing(251, 259, 4, 14, 24),
	booth = [place(268), wall - 30], //how far to the right the booth stands and how far away
	//the lamp near the camera and the one at the corner: the x of each post, how far out it stands and how far its arm reaches along the street
	lamps = [[16, 52, 16], [322, 22, -14]],
	lampBase = (x, depth) => standing(x - 2, x + 5, depth - 2.5, depth + 5.5, 12),
	lampPost = (x, depth) => view.facing(place(x), place(x) + 3.6, 12, 118, wall - depth - 3),
	lampFoot = out(17.5, 53.5).map(Math.round),
	hatch = { from: 117, to: 136, low: 0.21, high: 0.4 }, //the opening in the bars of the pawnshop
	//the pigeons: where each walks about, and its size
	pigeons = [[104, 176, 1], [122, 181, 1], [262, 170, 0.9], [84, 193, 1.3], [118, 195, 1.3], [-150, 178, 1], [-134, 183, 1]]
		.map(([home, ...rest]) => [bend + home, ...rest]),
	//on the wing: the tree in its grate and the tram stop, each by its x and how far out it stands
	tree = [-276, 36],
	stop = [-164, 84],
	trunk = wing.facing(wingPlace(tree[0]) - 3, wingPlace(tree[0]) + 3, 0, 84, wingWall - tree[1]),
	pole = wing.facing(wingPlace(stop[0]) - 1, wingPlace(stop[0]) + 1, 0, 96, wingWall - stop[1]);

//Minská, the shopping street in Brno: the Video-Boss rental, the shop, the pawnshop window, the newsstand, a phone booth and the phone
//directory. In Act 2 Marinel comes back only for the rental; the booth is out of order then, as the train is the only way to Brno and back.
//Shadow's and the Pirate's houses are round the corner, once Marinel has Shadow's address.
export default {
	name: 'rooms.street',
	music: 'brno',
	width: roomWidth,
	background: paintBackground,
	walkArea: {
		outer: [0, 162, ...atBend(16).map(Math.round), ...out(129, 15).map(Math.round), ...out(129, 41).map(Math.round), roomWidth, 157,
			roomWidth, 182, bend + 196, 196, 130, 196, 0, 180],
		holes: [around(lampFoot, 7), around(out(...tree).map(Math.round), 8), around(out(...stop).map(Math.round), 4)]
	},
	scaling: view.scaling(155, 199),
	entries: {
		map: { x: 34, y: 174, dir: 'E' },
		videoBoss: { ...stand(onRental(0.5), 22, 'S'), sound: 'shopDoor' },
		booth: stand(279, 47, 'S'),
		shop: { ...stand(40, 20, 'S'), sound: 'shopDoor' },
		houses: { x: bend + 302, y: 170, dir: 'W' }
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'front',
			baseline: 3,
			draw: paintFront
		},
		...pigeons.map(([home, floor, size], index) => ({
			id: `pigeon${index}`,
			baseline: floor,
			draw: (context, time) => paintPigeon(context, time, index, home, floor, size)
		})),
		{
			//the lamp post near the camera, which stands in front of whoever walks behind it
			id: 'lamp',
			x: 0,
			y: 0,
			width: roomWidth,
			height: 200,
			baseline: lampFoot[1],
			picture: (context, width, height) => paintInFront(context, width, height,
				[lampPost(...lamps[0]), ...Object.values(boxFaces(view, lampBase(...lamps[0]))).filter(Boolean)], paintBackground)
		},
		...[[tree, trunk, 'tree'], [stop, pole, 'stop']].map(([place, shape, id]) => ({
			//so do the tree and the tram stop
			id,
			x: 0,
			y: 0,
			width: roomWidth,
			height: 200,
			baseline: Math.round(out(...place)[1]),
			picture: (context, width, height) => paintInFront(context, width, height, [shape], paintBackground)
		})),
		{
			id: 'boy',
			baseline: Math.round(rental.out(0.2, 8)[1]),
			draw: (context, time) => paintBoy(context, time, rental)
		},
		{
			id: 'walkers',
			baseline: walking.baseline,
			visible: walking.visible,
			draw: walking.draw
		},
		//they can be pointed at only where somebody is, so that they leave the pavement free to walk on
		...Array.from({ length: roomWidth / strip }, (_, index) => ({
			id: `passersBy${index}`,
			name: 'street.passersBy',
			x: index * strip,
			y: 114,
			width: strip,
			height: 76,
			visible: g => walking.near(g, index * strip, (index + 1) * strip),
			look: g => g.say('street.brnoGoingAboutItsBusiness'), //Brno, going about its business.
			interact: g => g.say('street.theyreInHurryEverybody') //They're in a hurry. Everybody in Brno is, except Ted.
		})),
		{
			...sideExit('map', 'street.brno', 'left'),
			polygon: [0, 158, 12, 158, 12, 199, 0, 199],
			walkTo: { x: 7, y: 172, dir: 'W' }
		},
		{
			id: 'sign',
			name: 'street.sign',
			...area(rental.front, 0.03, 0.97, 0.77, 0.96),
			look: g => g.say('street.videoBossOIsFilm') //"VIDEO-BOSS". The O is a film reel. Somebody was proud of that.
		},
		{
			id: 'posters',
			name: 'street.posters',
			...area(rental.front, 0.64, 0.94, 0.16, 0.62),
			look: g => g.say('street.postersInWindowExplosionsSpaceships') //Posters in the window. Explosions, spaceships, and a man in sunglasses standing in the rain.
		},
		{
			id: 'videoBoss',
			name: 'street.videoBoss',
			...area(rental.front, 0.43, 0.57, 0, 0.62),
			walkTo: stand(onRental(0.5), 20, 'N'),
			draw: (context, time, g) => isRentalOpen(g) || paintClosedNote(context, rental),
			look: g => g.say(isRentalOpen(g) ? 'street.doorOfRentalRewindBefore' : 'street.backInMinutePaperHas'), //The door of the rental. "Rewind before returning." | "Back in a minute." The paper has gone yellow.
			interact: async g => {
				if (isRentalOpen(g)) {
					await g.goTo('videoBoss', 'door');
					return;
				}

				g.sound('locked');
				await g.say('street.lockedJustAsWellMacrospore'); //Locked. Just as well. Macrospore doesn't pay me to watch films.
			}
		},
		{
			...sideExit('houses', 'street.shadowsHouse', 'right', 'houses', 'street'),
			polygon: [roomWidth - 12, 150, roomWidth, 149, roomWidth, 186, roomWidth - 12, 187],
			walkTo: { x: roomWidth - 7, y: 169, dir: 'E' },
			visible: g => g.flag('knowsShadow') && !g.flag('act2')
		},
		{
			id: 'shop',
			name: 'street.shop',
			...area(front, 0.12, 0.265, 0, 0.5),
			walkTo: stand(40, 19, 'N'),
			look: g => g.say('street.shopGroceriesBatteriesAndWhatever'), //A shop. Groceries, batteries and whatever came in this week.
			exit: { room: 'shop', entry: 'street' }
		},
		{
			id: 'pawnshop',
			name: 'street.pawnshop',
			...area(front, 0.32, 0.47, 0.16, 0.47),
			walkTo: stand(114, 19, 'N'),
			look: g => g.say('street.pawnshopWindowPawnbrokerBehind'), //A pawnshop window. A pawnbroker behind it, and tear gas and a police badge on the shelf. Charming town.
			interact: pawnshop,
			useItem: { waterPistol: pawnPistol }
		},
		{
			id: 'newsstand',
			name: 'street.newsstand',
			...area((across, up) => view.spot(kiosk.left + across, up, kiosk.near), -12, kiosk.right - kiosk.left, 0, 78),
			walkTo: stand(174, 46, 'N'),
			look: g => g.say('street.newsstandScoreExcaliburAndDaily'), //A newsstand. Score, Excalibur and the daily papers.
			interact: buyPaper
		},
		{
			id: 'directory',
			name: 'street.directory',
			...area((across, up) => view.spot(desk.left + across, up, desk.near), -2, desk.right - desk.left + 2, 16, 40),
			walkTo: stand(242, 46, 'N'),
			look: g => g.say('street.brnoPhoneDirectoryChained'), //The Brno phone directory, chained to a stand. Somebody has torn out the pizzerias.
			interact: lookUp
		},
		{
			...hotlineBooth(0),
			...area((across, up) => view.spot(booth[0] + across, up, booth[1]), -14, 26, 0, 70),
			walkTo: stand(279, 46, 'N'),
			draw: (context, time, g) => g.flag('act2') && paintOutOfOrder(context),
			look: g => g.say(g.flag('act2') ? 'street.outOfOrderAndDolphinMask' : 'brno.macrosporeHotlineBoothItCalls'), //"Out of order." And the dolphin mask is gone. Somebody is having a nice carnival. | A Macrospore hotline booth. It calls straight to the safe house.
			interact: g => g.flag('act2') ? g.say('street.outOfOrderAndDolphinMask') : phone(g) //"Out of order." And the dolphin mask is gone. Somebody is having a nice carnival.
		},
		rainOver(roomWidth)
	]
};

//the corners of the foot of something thin that stands in the way, for a hole in the walk area
function around([x, y], half) {
	return [x - half, y - 4, x + half, y - 4, x + half, y + 2, x - half, y + 2];
}

async function lookUp(g) {
	if (g.flag('readPirateBell') && !g.flag('knowsPirateNumber')) {
		await lookUpPirate(g);
		return;
	}

	if (!g.flag('kleinertDead')) {
		await g.say('street.thousandsOfNamesIDont'); //Thousands of names. I don't know whom to look for.
		return;
	}

	if (g.flag('knowsHaquel')) {
		await g.say('street.haquelPTickwaIHave'); //Haquel P. Tickwa. I have his address already.
		return;
	}

	await g.say('street.tickTickTicketTickleTickwa'); //"Tick... Tick..." Ticket? Tickle? Tickwa!
	await g.say('street.tickwaHaquelPJustOne'); //Tickwa, Haquel P. Just one. A villa, by the look of the street.
	g.setFlag('knowsHaquel');
}

//The light: the clear autumn afternoon of Napoleon's street, with the sun low on the left behind the camera. It lights the row of houses
//warmly, the upper floors and the near end most, and the left sides of what stands on the pavement, throws the shadows of the crates,
//the kiosk, the bench, the booth, the tree and the lamps to the right and up the fronts, and leaves the square round the corner and the
//cathedral over it hazy against the warm sky. The lamps have just come on.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 128, ['#4a5c8c', '#7a8cb4', '#b4b4c4', '#e8c8a4', '#f4d8b0'], 40);
	glow(context, bend + 296, 102, 90, 40, '#f8e0b8', 0.6, 12);
	for (const [x, y, length] of [[-306, 12, 64], [-196, 6, 50], [-70, 3, 44], [124, 4, 56], [196, 10, 76], [252, 22, 44], [288, 38, 36]])
		paintDuskCloud(context, bend + x, y, length, bend - 60);

	blend(context, 0, 116, width, height - 116, ['#c8bcac', '#b4a89c', '#98908c', '#7c7478', '#62606e', '#56546a'], 16);
	paintCorner(context);
	paintPaving(context, width, view, wall, place(256));
	paintPaving(context, 0, wing, wingWall);
	//from both ends towards the bend, so that a nearer house covers the side of the one behind it
	[...houses.filter(house => house.from < -10), ...houses.filter(house => house.from >= -10).reverse()].forEach(house => {
		paintRoof(context, house);
		paintHouse(context, house);
	});
	paintEntrances(context);
	shadeFrontage(context, 16, 19, 0.02, 0.96, ['#9c8c7c', '#5c5048'], 4, true);
	paintFrontage(context, 19, 20.5, 0.02, 0.96, fade('#3a2838', 0.2));
	glow(context, bend + 20, 30, 170, 110, '#f8d8a0', 0.2, 12);
	glow(context, bend - 220, 40, 150, 90, '#f8d8a0', 0.16, 12);
	paintRental(context, rental);
	paintWindow(context, 2, 0.22, 0.46, 0.26, 1, 0, '#f8e8c4');
	paintBicycle(context, (part, up) => out(-3 + part * 20, 6, up), sizeAt(7, 6));
	paintShop(context);
	paintPawnshop(context);
	paintPosters(context);
	paintCastShadows(context, width, height);
	paintStands(context);
	paintTree(context);
	paintStop(context);
	for (const [x, depth, reach] of lamps) {
		const size = view.scale(wall - depth, place(x));
		glow(context, ...out(x + 1.5 + reach, depth, 122).map(Math.round), Math.round(24 * size), Math.round(18 * size), '#f8e0a0', 0.8, 12);
		glow(context, ...out(x + 1.5 + reach, depth).map(Math.round), Math.round(30 * size), Math.round(6 * size), '#f8d890', 0.3, 12);
	}

	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.36, colors: 192 });
}

//a piece of the row of houses between two x of the screen
function paintFrontage(context, from, to, low, high, color) {
	paintOn(context, front, along(from), along(to), low, high, color);
}

//such a piece shaded through the colors, from its top down or from its left to its right when across
function shadeFrontage(context, from, to, low, high, colors, count, across = false) {
	shadeOn(context, front, along(from), along(to), low, high, colors, count, across);
}

//letters from one point of the screen towards another, each of them upright, so that they follow the lines of what they are written on
function paintLetters(context, text, [x, y], [toX, toY], color) {
	let at = Math.round(x);
	for (const letter of text) {
		lettering(context, letter, at, Math.round(y + (at - x) * (toY - y) / (toX - x)), color);
		at += getGlyph(letter).width + 1;
	}
}

//letters on the row of houses
function paintSign(context, text, x, up, color) {
	paintLetters(context, text, front(along(x), up), front(along(x + 60), up), color);
}

//round the corner the street opens into a square: the houses at its far side, the cathedral on its hill over their roofs with its towers
//lit on the side of the sun, all of it paler and cooler in the haze, and the paving of the square
function paintCorner(context) {
	const width = 320;

	context.save();
	context.translate(bend, 24);
	paintShaded(context, [244, 96, 270, 82, width, 86, width, 104, 244, 104], ['#a4aca8', '#98a09c', '#a8a8a4'], 8);
	for (const [x, y, wide] of [[252, 92, 8], [264, 86, 9], [300, 87, 10], [314, 88, 8]]) {
		ellipse(context, x, y, wide, 5, '#949e9a');
		ellipse(context, x - 2, y - 2, wide - 4, 2, '#b0b8ae');
	}

	shadeOn(context, plane(274, 88, 18, 308, 88, 18), 0, 1, 0, 1, ['#c4beba', '#a4a6b4', '#8c94a8'], 8, true);
	polygon(context, [272, 72, 280, 60, 310, 60, 314, 72], '#8a90a4');
	rect(context, 272, 71, 42, 1, '#b8b0b4');
	rect(context, 280, 60, 30, 1, '#c8c0bc');
	for (const x of [273, 285]) {
		shadeOn(context, plane(x, 86, 40, x + 8, 86, 40), 0, 1, 0, 1, ['#d0c4bc', '#a8aab8', '#8890a8'], 6, true);
		polygon(context, [x - 1, 47, x + 4, 12, x + 4, 47], '#a8a4b0');
		polygon(context, [x + 4, 12, x + 9, 47, x + 4, 47], '#7c84a0');
		rect(context, x - 1, 46, 1, 1, '#e0d0c0');
		rect(context, x + 3, 10, 2, 4, '#7c84a0');
		rect(context, x + 3, 10, 1, 4, '#b4aeb4');
		rect(context, x + 3, 52, 2, 6, '#6c748c');
		rect(context, x, 46, 1, 40, fade('#f8e0c0', 0.35));
	}

	for (const [from, to, top, colors, roof] of [[246, 290, 71, ['#d8c4a8', '#b8ac9c'], '#a07468'],
		[290, width, 67, ['#e0cc9c', '#c4b494'], '#a86c5c']]) {
		shadeOn(context, plane(from, 101, 101 - top, to, 101, 101 - top), 0, 1, 0, 1, colors, 8, true);
		polygon(context, [from - 1, top, from + 3, top - 5, to - 2, top - 5, to + 1, top], roof);
		rect(context, from + 3, top - 5, to - from - 5, 1, '#d09880');
		rect(context, from, top, to - from, 1, fade('#3a3048', 0.2));
		for (let y = top + 4; y < 92; y += 9) {
			for (let x = from + 4; x < to - 3; x += 7) {
				rect(context, x - 1, y - 1, 5, 6, '#ece0cc');
				rect(context, x, y, 3, 4, '#8490ac');
				rect(context, x, y, 1, 4, fade('#2a2440', 0.25));
			}
		}
	}

	context.restore();
	for (const away of [40, 90, 150, 240, 380, 620])
		polygon(context, view.flat(place(256), 1400, 0, wall + away + 3, wall + away), fade('#5a5468', 0.14));
}

//a point over the row of houses, so far behind the fronts and so high; at the bend the houses meet in the line that halves its angle
function behind(x, back, up) {
	const slant = x === -10 ? Math.tan((turns[0] + turns[1]) / 2) * back : 0;
	return [view.spot(place(x) + slant, up, wall + back), wing.spot(wingPlace(x) - slant, up, wingWall + back)];
}

//The tiled roof of a house, which leans back from its eaves to the ridge, with its chimneys and dormers, and over a lower neighbour the
//end wall on the side of the camera. The roofs run along the row like the fronts and meet at the bend.
function paintRoof(context, { from, to, top, wall: plaster, shade, trim, chimneys = [], dormers = [] }) {
	const part = from < -10 ? 1 : 0, //of the wing or of the other part of the street
		eaves = top * tall + 2,
		at = (x, back, up) => behind(x, back, up)[part],
		slope = (x, up) => at(x, -eavesOut + up * (ridgeBack + eavesOut), eaves + up * ridge),
		//how high the roof is so far behind the front
		height = back => eaves + (back + eavesOut) / (ridgeBack + eavesOut) * ridge,
		//between the two ends, which are not parallel at the bend
		roof = (along, up) => {
			const [left, right] = [slope(from, up), slope(to, up)];
			return left.map((value, index) => value + (right[index] - value) * along);
		},
		end = part ? to : from;

	polygon(context, [...at(end, 0, 0), ...at(end, 0, height(0)), ...at(end, ridgeBack, eaves + ridge), ...at(end, 2 * ridgeBack, eaves),
		...at(end, 2 * ridgeBack, 0)], part ? shade : plaster);

	shadeOn(context, roof, 0, 1, 0, 1, ['#8c4438', '#a8523e', '#c06a4a'], 10);
	for (let row = 0.1; row < 0.95; row += 0.14) {
		paintOn(context, roof, 0, 1, row, row + 0.05, fade('#3a1410', 0.35));
		paintOn(context, roof, 0, 1, row + 0.05, row + 0.09, fade('#f8b888', 0.16));
	}

	//the ridge, the gutter, and the wall between two roofs
	paintOn(context, roof, 0, 1, 0.94, 1, '#d08860');
	polygon(context, [...slope(from, 0), ...slope(to, 0), ...at(to, -eavesOut, eaves - 2.5), ...at(from, -eavesOut, eaves - 2.5)], '#5c4844');
	paintOn(context, roof, 0, 3 / (to - from), 0, 1, '#c8a890');
	paintOn(context, roof, 1 - 2 / (to - from), 1, 0, 1, '#7c4a40');

	const brick = (left, right, low, high, near, far) => paintBox(context, part ? wing : view, {
		left: (part ? wingPlace : place)(left), right: (part ? wingPlace : place)(right), low, high,
		near: (part ? wingWall : wall) + near, far: (part ? wingWall : wall) + far
	}, { side: part ? '#7c4a40' : '#c8805c', front: '#a05c48' });

	for (const x of chimneys) {
		brick(x, x + 10, height(ridgeBack - 12), eaves + ridge + 7, ridgeBack - 12, ridgeBack - 3);
		brick(x - 1, x + 11, eaves + ridge + 7, eaves + ridge + 9, ridgeBack - 13, ridgeBack - 2);
	}

	for (const x of dormers)
		paintDormer(context, x, at, height, { plaster, shade, trim });
}

//a dormer that stands on a roof with its window towards the street, under a small roof of its own that runs back into the big one
function paintDormer(context, x, at, height, { plaster, shade, trim }) {
	const near = 5,
		low = height(near),
		high = low + 15,
		back = near + 15 / ridge * (ridgeBack + eavesOut),
		face = (from, to, bottom, top, color) =>
			polygon(context, [...at(from, near, bottom), ...at(to, near, bottom), ...at(to, near, top), ...at(from, near, top)], color);

	polygon(context, [...at(x + 14, near, low), ...at(x + 14, near, high), ...at(x + 14, back, high)], shade);
	polygon(context, [...at(x - 1.5, near - 2, high), ...at(x + 7, near - 2, high + 6), ...at(x + 7, back + 7, high + 6),
		...at(x + 15.5, back, high), ...at(x + 15.5, near - 2, high)], '#a04c3a');
	face(x, x + 14, low, high, plaster);
	polygon(context, [...at(x, near, high), ...at(x + 7, near, high + 5), ...at(x + 14, near, high)], trim);
	face(x + 2, x + 12, low + 1.5, high - 1, trim);
	face(x + 3.2, x + 10.8, low + 3, high - 2, '#5e6e94');
	face(x + 6.5, x + 7.5, low + 3, high - 2, trim);
}

//a house of the row: its plaster, the floors of windows with ledges, and a cornice
function paintHouse(context, { from, to, top, lit, wall, shade, trim, windows, gable, ground = 0.6, floors = 2 }) {
	shadeFrontage(context, from, to, 0, top, [lit, wall, shade], 14);
	paintFrontage(context, to - 2, to, 0, top, fade('#2a2234', 0.18));
	shadeFrontage(context, from, to, 0, 0.09, ['#a49888', '#7c7468'], 6);
	paintFrontage(context, from, to, 0.09, 0.1, fade('#f8e8c8', 0.25));
	paintFrontage(context, from, to, top - 0.02, top + 0.015, trim);
	paintFrontage(context, from, to, top - 0.045, top - 0.02, shade);
	paintFrontage(context, from, to, top - 0.08, top - 0.045, fade('#3a2838', 0.14));
	paintFrontage(context, from, to, ground, ground + 0.015, trim);
	paintFrontage(context, from, to, ground - 0.025, ground, fade('#3a2838', 0.16));
	for (let x = from + 3; x < to - 3; x += 6)
		paintFrontage(context, x, x + 3, top - 0.045, top - 0.02, trim);

	const gap = (to - from) / windows;
	for (let window = 0; window < windows; window++) {
		const x = from + gap * (window + 0.5) - 5,
			step = (top - ground - 0.05) / floors;

		for (let floor = 0; floor < floors; floor++) {
			const low = ground + 0.05 + floor * step;
			paintWindow(context, x, low, low + step * 0.68, step, Math.abs(window + floor + from) % 3, floor, trim);
		}
	}

	//a round gable over the middle of the first house
	if (gable) {
		const [x, y] = front(along(40), top);
		polygon(context, [x - 16, y + 1, x - 12, y - 9, x - 5, y - 11, x, y - 17, x + 5, y - 11, x + 12, y - 8, x + 16, y + 4], trim);
		polygon(context, [x - 13, y, x - 10, y - 7, x - 4, y - 9, x, y - 14, x + 4, y - 9, x + 10, y - 6, x + 13, y + 2], lit);
		polygon(context, [x, y - 14, x + 4, y - 9, x + 10, y - 6, x + 13, y + 2, x + 13, y + 4, x, y + 2], fade('#3a2838', 0.12));
		ellipse(context, x, y - 4, 3, 3, '#5e6e94');
		rect(context, x - 2, y - 6, 2, 2, '#aab8d4');
	}
}

//a window of a house: its surround and sill, the glass with the sky in it behind a cross bar and a curtain at one side, the shadow
//that the surround throws into the recess on the side of the sun, and the one it throws on the plaster to its right
function paintWindow(context, x, low, high, step, curtain, floor, trim) {
	paintFrontage(context, x - 2, x + 12, low - 0.015, high + 0.015, trim);
	paintFrontage(context, x + 12, x + 13.5, low - 0.03, high, fade('#3a2838', 0.2));
	shadeFrontage(context, x, x + 10, low, high, ['#aab8d4', '#5e6e94', '#38425e'], 8);
	if (curtain)
		paintFrontage(context, curtain > 1 ? x : x + 7, curtain > 1 ? x + 3 : x + 10, low, high, fade('#f8f4ec', 0.7));
	paintFrontage(context, x + 4.5, x + 5.5, low, high, trim);
	paintFrontage(context, x, x + 10, low + step * 0.42, low + step * 0.45, trim);
	paintFrontage(context, x, x + 1.5, low, high, fade('#1a1428', 0.3));
	paintFrontage(context, x, x + 10, high - 0.015, high, fade('#1a1428', 0.3));
	paintFrontage(context, x - 3, x + 13, low - 0.03, low - 0.015, trim);
	paintFrontage(context, x - 3, x + 13, low - 0.045, low - 0.03, fade('#3a2838', 0.18));
	if (!floor)
		paintFrontage(context, x - 2, x + 12, high + 0.02, high + 0.035, trim);
}

//the door of the house of the rental, the doors and the ground floor windows of the two houses next to it, and a plate with the number over
//each door
function paintEntrances(context) {
	for (const [door, color, light, ...windows] of [[-37, '#5c3c2c', '#7c543c'], [-232, '#6c4430', '#8c5c40', -258, -207],
		[-332, '#3c5446', '#54705c', -402, -379, -356, -308, -287]]) {
		paintFrontage(context, door - 2, door + 20, 0, 0.47, '#d8ccb4');
		paintFrontage(context, door, door + 18, 0, 0.45, '#241c1c');
		paintFrontage(context, door + 0.5, door + 17.5, 0.01, 0.38, color);
		for (const leaf of [door + 2, door + 10.5]) {
			paintFrontage(context, leaf, leaf + 5.5, 0.05, 0.16, light);
			paintFrontage(context, leaf, leaf + 5.5, 0.19, 0.35, '#5e6e94');
		}
		paintFrontage(context, door + 8.6, door + 9.4, 0.01, 0.38, '#241c1c');
		paintFrontage(context, door + 1, door + 17, 0.395, 0.44, '#8494b4');
		paintFrontage(context, door + 6, door + 12, 0.49, 0.53, '#b02828');
		paintFrontage(context, door + 7.5, door + 10.5, 0.5, 0.52, '#f0e8e0');
		for (const x of windows)
			paintWindow(context, x, 0.2, 0.44, 0.26, 1, 0, '#e4dcc8');
	}
}

//a tree in its iron grate, its leaves turning with the autumn, lit from the left
function paintTree(context) {
	const [x, depth] = tree,
		size = sizeAt(x, depth),
		[footX, footY] = out(x, depth);

	polygon(context, wing.flat(wingPlace(x) - 13, wingPlace(x) + 13, 0, wingWall - depth + 11, wingWall - depth - 11), '#3c3a40');
	polygon(context, wing.flat(wingPlace(x) - 9, wingPlace(x) + 9, 0, wingWall - depth + 7, wingWall - depth - 7), '#5c4a3c');
	polygon(context, trunk, '#54402e');
	polygon(context, wing.facing(wingPlace(x) - 3, wingPlace(x) - 1, 0, 84, wingWall - depth), '#8c6c4a');
	for (const [reach, up] of [[-16, 104], [14, 108]])
		track(context, [out(x, depth, 76), [footX + reach * size, footY - up * size]], '#54402e', 3);

	for (const [across, up, wide, high, color] of [[0, 118, 27, 22, '#7c6430'], [-17, 104, 17, 12, '#8c6c2c'], [18, 108, 16, 13, '#6c5c30'],
		[-6, 128, 19, 13, '#b08434'], [-20, 110, 10, 7, '#c89c40'], [8, 116, 11, 7, '#a07830'], [-12, 134, 10, 6, '#d8b050']])
		ellipse(context, Math.round(footX + across * size), Math.round(footY - up * size), Math.round(wide * size), Math.round(high * size), color);

	const random = seeded(23);
	for (let leaf = 0; leaf < 70; leaf++) {
		const turn = random() * Math.PI * 2,
			far = Math.sqrt(random());

		rect(context, Math.round(footX + Math.cos(turn) * far * 30 * size), Math.round(footY - (116 + Math.sin(turn) * far * 24) * size), 2, 1,
			['#e0bc60', '#5c4c28', '#c07830'][leaf % 3]);
	}
	for (let leaf = 0; leaf < 16; leaf++)
		rect(context, ...out(x - 26 + random() * 60, depth - 22 + random() * 50).map(Math.round), 2, 1, ['#c89c40', '#a07830'][leaf % 2]);
}

//the tram stop: its pole with the sign and the timetable
function paintStop(context) {
	const [x, depth] = stop,
		at = wingPlace(x),
		plate = (left, right, low, high, color) => polygon(context, wing.facing(at + left, at + right, low, high, wingWall - depth), color);

	polygon(context, wing.flat(at - 5, at + 5, 0, wingWall - depth + 4, wingWall - depth - 4), '#4c4a52');
	polygon(context, pole, '#70787c');
	plate(-1, 0, 0, 96, '#a8b0b4');
	plate(-8, 8, 84, 101, '#a82420');
	plate(-6.5, 6.5, 85.5, 99.5, '#f0ece0');
	plate(-4.5, 4.5, 89, 96, '#c03028');
	plate(-3.5, 3.5, 92, 95, '#f0ece0');
	plate(-3.5, -1.5, 87.5, 89, '#202020');
	plate(1.5, 3.5, 87.5, 89, '#202020');
	plate(-5, 5, 48, 64, '#70787c');
	plate(-4, 4, 49, 63, '#f0ece0');
	for (const up of [51, 54, 57, 60])
		plate(-3, 3, up, up + 1, '#5c6468');
}

//the paper on the glass of the booth in Act 2
function paintOutOfOrder(context) {
	const paper = (from, to, low, high, color) => polygon(context, view.facing(booth[0] + from, booth[0] + to, low, high, booth[1]), color);
	paper(7, 19, 44, 56, '#f0e8d0');
	paper(9, 17, 52, 53.5, '#a02820');
	paper(9, 17, 48, 49.5, '#a02820');
}

//groceries: the door at the left, the window beside it, a striped awning and crates of fruit
function paintShop(context) {
	shadeFrontage(context, 27, 84, 0, 0.51, ['#3a6a48', '#2c5438', '#22402e'], 8, true);
	shadeFrontage(context, 27, 84, 0.5, 0.59, ['#2a5c3c', '#1e4a30', '#183a28'], 8, true);
	paintFrontage(context, 27, 84, 0.585, 0.595, '#e8d070');
	paintSign(context, 'POTRAVINY', 30, 0.575, '#f8f0d0');

	//the door stands open a little
	paintFrontage(context, 31, 49, 0, 0.43, '#1a1c20');
	paintFrontage(context, 34, 49, 0.02, 0.42, '#3c6c4c');
	paintFrontage(context, 36, 47, 0.14, 0.39, '#e0c888');
	paintFrontage(context, 36, 47, 0.25, 0.26, '#3c6c4c');
	paintFrontage(context, 37, 46, 0.28, 0.33, '#c03030');
	paintFrontage(context, 35, 36, 0.17, 0.22, '#e8d070');

	//shelves of groceries, batteries, and the masks of the carnival
	shadeFrontage(context, 52, 82, 0.11, 0.43, ['#f4e4b4', '#dcc898', '#c8b088'], 8);
	const random = seeded(8);
	for (const up of [0.12, 0.21]) {
		for (let x = 53; x < 80; x += 4) {
			const tall = 0.04 + random() * 0.03;
			paintFrontage(context, x, x + 3, up, up + tall, ['#c04030', '#3060a0', '#e8a030', '#f0f0f0', '#408050'][Math.floor(random() * 5)]);
		}

		paintFrontage(context, 52, 82, up - 0.01, up, '#8c6c40');
	}

	//a clown, a cat and a devil
	const [clown, cat, devil] = [57, 67, 77].map(x => front(along(x), 0.35).map(Math.round));
	ellipse(context, clown[0], clown[1], 3, 4, '#f8e8d8');
	for (const side of [-4, 2])
		rect(context, clown[0] + side, clown[1] - 4, 3, 4, '#e87828');
	rect(context, clown[0], clown[1], 2, 2, '#e02020');
	rect(context, clown[0] - 1, clown[1] + 3, 4, 1, '#c02020');
	ellipse(context, cat[0], cat[1], 4, 4, '#e8a838');
	polygon(context, [cat[0] - 4, cat[1], cat[0] - 4, cat[1] - 6, cat[0], cat[1] - 3], '#e8a838');
	polygon(context, [cat[0] + 5, cat[1], cat[0] + 5, cat[1] - 6, cat[0] + 1, cat[1] - 3], '#e8a838');
	rect(context, cat[0], cat[1] + 1, 1, 1, '#d05060');
	ellipse(context, devil[0], devil[1], 3, 4, '#c82828');
	rect(context, devil[0] - 4, devil[1] - 6, 1, 4, '#f0e0b0');
	rect(context, devil[0] + 3, devil[1] - 6, 1, 4, '#f0e0b0');
	polygon(context, [devil[0] - 1, devil[1] + 3, devil[0] + 2, devil[1] + 3, devil[0], devil[1] + 7], '#301818');
	for (const [x, y] of [clown, cat, devil]) {
		rect(context, x - 2, y - 2, 1, 2, '#201810');
		rect(context, x + 2, y - 2, 1, 2, '#201810');
	}

	polygon(context, [...front(along(53), 0.43), ...front(along(60), 0.43), ...front(along(54), 0.2), ...front(along(53), 0.2)], '#ffffff30');

	//the awning comes out over the pavement and shades the top of the window and the door; its end is turned to the sun
	polygon(context, outline(front, along(27), along(88), 0.33, 0.5), fade('#1a1630', 0.3));
	for (let stripe = 0; stripe < 10; stripe++) {
		const from = 27 + stripe * 5.7,
			to = from + 5.7,
			edge = [...out(to, 15, 65), ...out(from, 15, 65)];

		polygon(context, [...front(along(from), 0.5), ...front(along(to), 0.5), ...edge], stripe % 2 ? '#f0ead8' : '#b83830');
		polygon(context, [...out(from, 15, 61), ...out(to, 15, 61), ...edge], stripe % 2 ? '#d0c8b4' : '#982c28');
	}

	polygon(context, [...out(27, 8, 70), ...out(84, 8, 70), ...out(84, 15, 65), ...out(27, 15, 65)], fade('#3a1830', 0.12));
	polygon(context, [...front(along(27), 0.5), ...out(27, 15, 65), ...out(27, 15, 61), ...front(along(27), 0.44)], '#d8604c');
}

//the crates of fruit under the window of the shop
function paintCrates(context) {
	for (const [index, [color, light]] of [['#c83028', '#f06850'], ['#e89828', '#f8c060'], ['#58902c', '#90c058']].entries()) {
		const crate = crates[index];
		paintBox(context, view, crate, { top: color, side: '#d0a868', front: '#a07844' });
		polygon(context, view.facing(crate.left, crate.right, 3.5, 4.5, crate.near), '#6c4c28');
		polygon(context, view.facing(crate.right - 2.5, crate.right, 0, 8, crate.near), fade('#2a1820', 0.3));
		polygon(context, view.facing(crate.left + 1, crate.right - 1, 8, 11, crate.near + 5), color);
		for (let fruit = 0; fruit < 4; fruit++) {
			const [x, y] = view.spot(crate.left + 2 + fruit * 2.6, 10.5 - fruit % 2 * 1.5, crate.near + 5).map(Math.round);
			rect(context, x, y, 1, 1, light);
		}
	}
}

//the pawnshop; what stands on its shelf and who stands behind it is left to paintLife
function paintPawnshop(context) {
	shadeFrontage(context, 91, 156, 0, 0.53, ['#5e4c44', '#4a3c38', '#3a302e'], 8, true);
	paintFrontage(context, 91, 156, 0.49, 0.585, '#28201e');
	paintFrontage(context, 91, 156, 0.58, 0.59, '#c89c3c');
	paintSign(context, 'ZASTAVÁRNA', 93, 0.57, '#f0c858');
	shadeFrontage(context, 97, 152, 0.14, 0.48, ['#e0c080', '#c0a068', '#9c8058'], 8, true);
	shadeFrontage(context, 99, 150, 0.16, 0.465, ['#3a2c20', '#4e3c2a', '#5c4630'], 8);
	paintFrontage(context, 99, 150, 0.42, 0.465, fade('#1a1020', 0.3));
	paintFrontage(context, 94, 154, 0.11, 0.14, '#a8987c');
	paintFrontage(context, 94, 154, 0.11, 0.12, fade('#2a2030', 0.3));
	paintFrontage(context, 94, 154, 0, 0.02, '#6c6058');
}

//bills on the wall by the bench: the year, a concert, a circus, and one torn off
function paintPosters(context) {
	paintFrontage(context, 226, 240, 0.28, 0.5, '#e8e0c0');
	paintFrontage(context, 227, 239, 0.4, 0.49, '#c03838');
	paintFrontage(context, 228, 238, 0.3, 0.38, '#284878');
	paintSign(context, '94', 228.5, 0.485, '#ffffff');
	paintFrontage(context, 242, 251, 0.36, 0.52, '#f0c040');
	const [x, y] = front(along(246.5), 0.45).map(Math.round);
	ellipse(context, x, y, 2, 3, '#f0e0d0');
	rect(context, x, y, 1, 1, '#e02020');
	rect(context, x - 2, y - 3, 5, 1, '#3060c0');
	paintFrontage(context, 253, 261, 0.36, 0.49, '#d8d4cc');
	polygon(context, [...front(along(257), 0.36), ...front(along(261), 0.36), ...front(along(261), 0.44)], '#9498a8');

	//the plate with the name of the street, on the last corner
	paintFrontage(context, 249, 261, 0.54, 0.595, '#b02828');
	paintFrontage(context, 250, 260, 0.56, 0.575, '#f0e8e0');
}

//Small paving stones in two colours with a pattern of bigger squares, in rows that run along the fronts; they go on over the square
//round the corner. The stones are warm where the sun falls on them far off and darker and cooler nearer the camera. The kerb and
//the road show in the corners. Each part of the street has rows of its own, which meet at the bend; the side is the x of the edge of the
//room its part reaches to, and past the end of the fronts, if any, the paving goes on away from the camera.
function paintPaving(context, side, view, wall, end = null) {
	const random = seeded(17),
		pale = ramp(['#d4c4a4', '#b8aa98', '#9a9290'], 12),
		dark = ramp(['#b0a498', '#948a8a', '#767080'], 12),
		size = 6,
		deep = kerbOut,
		near = wall - deep;

	context.save();
	context.beginPath();
	for (const [x, y] of [atBend(0), atBend(110), [side, 260], [side, 0], [atBend(0)[0], 0]])
		context.lineTo(x, y);

	context.clip();
	for (let depth = end === null ? 0 : -240, row = depth / size; depth < deep - 7; depth += size, row++) {
		for (let right = (depth < 0 ? end : -698) + (row & 1) * size / 2; right < 800; right += size) {
			if (view.scale(wall - depth, right) < 0 || view.scale(wall - depth - size, right) < 0)
				continue;

			const [x, y] = view.spot(right, 0, wall - depth);
			if (x < -12 || x > roomWidth + 12 || y > 204)
				continue;

			const light = Math.abs((right % 56 + 56) % 56 - 28) + Math.abs(depth - 66) < 24,
				shade = Math.min(11, Math.max(0, Math.floor(depth / deep * 11)) + (random() > 0.5 ? 1 : 0));

			polygon(context, view.flat(right, right + size - 0.8, 0, wall - depth, wall - depth - size + 1.1), (light ? pale : dark)[shade]);
		}
	}

	const [from, to] = side ? [-200, 600] : [-700, 60];
	polygon(context, view.flat(from, to, 0, near, near - 7), '#dcd0b8');
	polygon(context, view.facing(from, to, -4, 0, near - 7), '#8a8478');
	paintShaded(context, view.flat(from, to, -4, near - 7, near - 48), ['#5a5664', '#46445a'], 6);
	for (let cobble = 0; cobble < 40; cobble++) {
		const [x, y] = view.spot(side ? 150 + random() * 130 : -430 - random() * 160, -4, near - 9 - random() * 24).map(Math.round);
		rect(context, x, y, 3, 1, fade('#d8c4a8', 0.25));
		rect(context, x, y + 1, 3, 1, fade('#1a1828', 0.3));
	}
	context.restore();
}

//The shadow of a box that stands on the pavement, as a flat list. The low sun, on the left behind the camera, throws the shadow of a point
//on the pavement, or on the fronts when it reaches them; for each unit up it falls so far to the right and so far away.
function shadowOf({ left, right, high, far, near }, view, wall, [across, back]) {
	const shade = (right, up, away) => {
		const reach = up ? Math.min(1, (wall - away) / (up * back)) : 1;
		return view.spot(right + up * across * reach, up * (1 - reach), away + up * back * reach);
	};

	return [...view.spot(left, 0, near), ...view.spot(right, 0, near), ...shade(right, high, near), ...shade(right, high, far),
		...shade(left, high, far), ...view.spot(left, 0, far)];
}

//the shadows the low sun throws to the right, on the pavement and up the fronts: of the crates, the rack, the kiosk, the bench,
//the stand of the directory, the bin, the booth and the lamps
function paintCastShadows(context, width, height) {
	paintShadows(context, width, height, [
		...crates, rack, kiosk, { ...bench, high: 31 }, desk, bin,
		{ left: booth[0], right: booth[0] + 26, high: 70, far: booth[1] + 26, near: booth[1] },
		...lamps.map(([x, depth]) => standing(x, x + 3, depth, depth + 3, 124))
	].map(box => shadowOf(box, view, wall, [1.1, 0.4])).concat([
		wingStanding(tree[0] - 2.5, tree[0] + 2.5, tree[1] - 3, tree[1] + 3, 100),
		wingStanding(stop[0] - 1, stop[0] + 1, stop[1] - 1, stop[1] + 1, 98),
		wingStanding(onRental(0.635), onRental(0.695), 2, 12, 32)
	].map(box => shadowOf(box, wing, wingWall, [0.72, 0.92]))), '#2a2440', 0.4);
}

//what stands on the pavement before the houses, each thing lit on its left side by the low sun
function paintStands(context) {
	const [left, near] = booth;
	paintCrates(context);
	paintRack(context);
	paintKiosk(context);
	paintBench(context);
	paintDirectory(context);

	//a bin with a paper in it
	paintBox(context, view, bin, { side: '#6c8c74', front: '#3c5848' });
	polygon(context, view.facing(bin.right - 3, bin.right, 0, bin.high, bin.near), '#2c4436');
	paintBox(context, view, { ...bin, left: bin.left - 0.6, right: bin.right + 0.6, low: bin.high, high: bin.high + 3, near: bin.near - 0.6 },
		{ top: '#22342a', side: '#84a48c', front: '#587864' });

	polygon(context, view.facing(bin.left + 3, bin.left + 7, bin.high + 3, bin.high + 6, bin.near + 5), '#d8d0b8');

	//the booth, whose side is turned to the sun
	paintBoothBox(context, view, left, near);
	polygon(context, view.along(left, 0, 70, near + 26, near), '#d84834');
	polygon(context, view.along(left, 20, 58, near + 22.5, near + 3.5), '#a4c4dc');
	polygon(context, view.along(left, 50, 58, near + 22.5, near + 3.5), '#d0dce4');
	polygon(context, view.along(left, 20, 58, near + 13.5, near + 12.5), '#d84834');
	polygon(context, view.along(left, 0, 4, near + 26, near), '#a82420');
	lamps.forEach(lamp => paintLamp(context, ...lamp));
}

//a street lamp on its post, with its arm reaching so far along the street
function paintLamp(context, x, depth, reach) {
	const thick = Math.max(2, Math.round(2.6 * view.scale(wall - depth, place(x)))),
		head = place(x + 1.5 + reach);

	paintBox(context, view, lampBase(x, depth), { top: '#84a48c', side: '#587864', front: '#34483c' });
	polygon(context, view.facing(place(x - 2), place(x - 2) + 2.4, 0, 12, wall - depth - 5.5), '#587864');
	polygon(context, lampPost(x, depth), '#3c5446');
	polygon(context, view.facing(place(x), place(x) + 1.3, 12, 118, wall - depth - 3), '#84a48c');
	polygon(context, view.facing(place(x) - 0.8, place(x) + 4.4, 12, 15, wall - depth - 3), '#587864');
	polygon(context, view.facing(place(x) - 0.8, place(x) + 4.4, 70, 73, wall - depth - 3), '#587864');
	track(context, [out(x + 1.5, depth + 1.5, 116), out(x + 1.5 + reach * 0.3, depth + 1.5, 126), out(x + 1.5 + reach, depth + 1.5, 126)],
		'#34403c', thick);

	polygon(context, view.facing(head - 6, head + 6, 124, 129, wall - depth - 1.5), '#28322e');
	polygon(context, view.facing(head - 5, head + 5, 121.5, 124, wall - depth - 1.5), '#f0ecd0');
}

//the dailies on a rack outside the kiosk, in three steps
function paintRack(context) {
	const { left, right } = rack;
	polygon(context, [...view.spot(left, 0, wall - 2), ...view.spot(left, 30, wall - 2), ...view.spot(left, 30, wall - 4),
		...view.spot(left, 4, wall - 16), ...view.spot(left, 0, wall - 16)], '#70787c');

	for (const [step, low] of [20, 11, 2].entries()) {
		const away = wall - 4 - step * 5;
		polygon(context, view.flat(left, right, low, away + 5, away), '#404448');
		polygon(context, view.facing(left + 0.5, right - 0.5, low, low + 8, away), '#e8e4d8');
		polygon(context, view.facing(left + 1.5, right - 1.5, low + 5.5, low + 7, away), '#303030');
		polygon(context, view.facing(left + 1.5, left + 5, low + 1.5, low + 4.5, away), '#9c9890');
		polygon(context, view.facing(left + 6, right - 1.5, low + 3, low + 4.5, away), '#9c9890');
	}
}

//a point of the front of the kiosk, given as on a flat picture of it 40 by 52 from its top left corner, and a rectangle painted there
function onKiosk(x, y) {
	return view.spot(kiosk.left + x * (kiosk.right - kiosk.left) / 40, (52 - y) * kiosk.high / 52, kiosk.near);
}

function paintOnKiosk(context, x, y, width, height, color) {
	polygon(context, [...onKiosk(x, y), ...onKiosk(x + width, y), ...onKiosk(x + width, y + height), ...onKiosk(x, y + height)], color);
}

//the newsagent's kiosk, a box under a roof that juts out with a board on it, and magazines all over it
function paintKiosk(context) {
	const { left, right, far, near, high } = kiosk,
		side = (from, low, color, deep = 8, up = 12) => polygon(context, view.along(left, low, low + up, near + from + deep, near + from), color),
		covers = ['#f0c828', '#6c2c70', '#3878b0', '#f0c828', '#c83848', '#6c2c70', '#48905c', '#f0f0f0', '#6c2c70', '#f0c828'];

	paintBox(context, view, kiosk, { side: '#d86c50', front: '#a84030' });
	side(0, 0, '#a84030', far - near, 3);
	for (const [index, [from, low]] of [[4, 34], [16, 34], [4, 16], [16, 16]].entries()) {
		side(from, low, covers[index + 1]);
		side(from, low + 9, '#ffffff', 8, 1.5);
	}

	paintOnKiosk(context, 0, 0, 2, 52, '#cc5c44');
	paintOnKiosk(context, 36, 0, 4, 52, '#843024');
	paintOnKiosk(context, 4, 3, 32, 22, '#2c2420');

	//magazines hang at both sides and lie under the counter: the yellow ones are Score, the purple ones Excalibur with its sword
	paintOnKiosk(context, 2, 25, 36, 2, '#d8a070');
	for (const [index, color] of covers.entries()) {
		const x = 2 + index % 5 * 7,
			y = 29 + Math.floor(index / 5) * 11;

		paintOnKiosk(context, x, y, 6, 9, color);
		paintOnKiosk(context, x, y + 8, 6, 1, '#00000040');
		paintOnKiosk(context, x + 1, y + 1, 4, 1, color === '#f0f0f0' ? '#303030' : '#ffffff');
		if (color === '#6c2c70') {
			paintOnKiosk(context, x + 2.6, y + 3, 1, 5, '#e0e0f0');
			paintOnKiosk(context, x + 2, y + 4, 3, 1, '#f0d060');
		}
		else
			paintOnKiosk(context, x + 2, y + 4, 2, 3, '#402c20');
	}

	for (const y of [4, 14]) {
		paintOnKiosk(context, 5, y, 6, 9, covers[y % 4 + 4]);
		paintOnKiosk(context, 6, y + 1, 4, 1, '#ffffff');
		paintOnKiosk(context, 29, y, 6, 9, covers[y % 4]);
		paintOnKiosk(context, 30, y + 1, 4, 1, '#ffffff');
	}

	paintBox(context, view, { left: left - 4, right: right + 4, low: high, high: high + 4, far: far + 2, near: near - 5 },
		{ top: '#e07c60', side: '#d86c50', front: '#70281e' });

	polygon(context, view.facing(left + 1, right - 1, high + 4, high + 16, near - 3), '#f0e8d0');
	polygon(context, view.facing(left + 1, right - 1, high + 15, high + 16, near - 3), '#a84030');
	paintLetters(context, 'NOVINY', view.spot(left + 3.5, high + 14.6, near - 3), view.spot(right, high + 14.6, near - 3), '#a03020');
}

const newsagent = {
		coat: '#4c6048',
		top: 'sweater',
		hair: '#b0b0b0',
		moustache: true,
		cut: 'receding',
		build: 'large',
		poses: { browses: { hands: [[2, 19], [14, 19]] } }
	},
	pawnbroker = {
		coat: '#38445c',
		inner: '#e8e0d0',
		tie: '#c09030',
		top: 'jacket',
		skin: '#d8a888',
		hair: '#d8d8d8',
		cut: 'bald',
		//he polishes a watch
		poses: { polishes: { frames: 5, hands: index => [[4.6, 24.4], [8.6 + index, 23]] } },
		wear: context => {
			for (const glass of [4.8, 8.6]) {
				rect(context, glass, 5, 2.8, 2.8, '#807060');
				rect(context, glass + 0.6, 5.6, 1.8, 1.8, '#f0f0c0');
			}
		}
	};

//the newsagent behind his counter, who turns the pages of a paper of his own
function paintNewsagent(context, time) {
	const turning = time % 5200 > 4800,
		page = turning ? [20, 17, 22, 12, 22, 21, 20, 25] : [20, 17, 28, 15, 28, 23, 20, 25],
		sheet = flat => flat.flatMap((x, index) => index % 2 ? [] : onKiosk(x, flat[index + 1])),
		[x, top] = onKiosk(20, 3),
		[, chin] = onKiosk(20, 15);

	paintPerson(context, x, top + (chin - top) * 4.5, (chin - top) * 4.5, newsagent, { pose: 'browses', time, low: onKiosk(20, 25)[1] });
	polygon(context, sheet([12, 15, 20, 17, 20, 25, 12, 23]), '#f0ecdc');
	polygon(context, sheet(page), turning ? '#ffffff' : '#dcd8c8');
	for (let line = 0; line < 3; line++)
		paintOnKiosk(context, 14, 18 + line * 2, 4, 1, '#8c8880');
}

//a bench against the wall: its back on two posts and its seat
function paintBench(context) {
	const { left, right, low, high } = bench;
	for (const post of [left + 1, right - 3]) {
		const iron = { side: '#4c5050', front: '#2c3030' };
		paintBox(context, view, { left: post, right: post + 2, high: 31, far: wall - 3, near: wall - 5 }, iron);
		paintBox(context, view, { left: post, right: post + 2, high: low, far: wall - 5, near: wall - 15 }, iron);
	}

	for (const plank of [19, 25]) {
		polygon(context, view.facing(left, right, plank, plank + 5, wall - 5), '#9c6c3c');
		polygon(context, view.facing(left, right, plank + 4, plank + 5, wall - 5), '#c8945c');
	}

	paintBox(context, view, bench, { top: '#c8945c', side: '#d8a870', front: '#6c4824' });
	polygon(context, view.flat(left, right, high, bench.near + 5, bench.near + 4), '#9c6c3c');
}

//a thick book chained to its stand, with its pages torn and sticking out
function paintDirectory(context) {
	const { left, right } = desk,
		//the desk slopes down towards the camera, and the book lies on it
		slope = (right, depth, up = 0) => view.spot(right, 30 + up - (depth - 6) * 0.7, wall - depth),
		[tornX, tornY] = slope(right - 3, 7, 2.5).map(Math.round),
		[chainX, chainY] = slope(right, 14).map(Math.round);

	paintBox(context, view, { left: left + 5.5, right: left + 9, high: 26, far: wall - 9, near: wall - 12 },
		{ side: '#5c6468', front: '#3c4044' });

	paintBox(context, view, { left: left + 2, right: right - 2, high: 1.5, far: wall - 7, near: wall - 15 },
		{ top: '#3c4044', side: '#4c5458', front: '#2c3034' });

	polygon(context, [...slope(left, 6), ...slope(right, 6), ...slope(right, 16), ...slope(left, 16)], '#5c6468');
	polygon(context, [...slope(left, 16), ...slope(right, 16), ...slope(right, 16, -2), ...slope(left, 16, -2)], '#2c3034');
	polygon(context, [...slope(left, 6), ...slope(left, 16), ...slope(left, 16, -2), ...slope(left, 6, -2)], '#70787c');
	polygon(context, [...slope(left + 1, 7, 2.5), ...slope(right - 1, 7, 2.5), ...slope(right - 1, 15, 2.5), ...slope(left + 1, 15, 2.5)],
		'#e0b838');

	polygon(context, [...slope(left + 1, 15, 2.5), ...slope(right - 1, 15, 2.5), ...slope(right - 1, 15), ...slope(left + 1, 15)], '#f8f0d8');
	polygon(context, [...slope(left + 1, 7, 2.5), ...slope(left + 1, 15, 2.5), ...slope(left + 1, 15), ...slope(left + 1, 7)], '#b0a88c');
	polygon(context, [...slope(left + 3.5, 9, 2.5), ...slope(right - 3.5, 9, 2.5), ...slope(right - 3.5, 12, 2.5), ...slope(left + 3.5, 12, 2.5)],
		'#3c3420');

	polygon(context, [tornX, tornY, tornX + 2, tornY - 5, tornX + 5, tornY - 2, tornX + 3, tornY + 2], '#f8f4e4');
	polygon(context, [tornX - 8, tornY, tornX - 9, tornY - 3, tornX - 5, tornY - 4, tornX - 4, tornY], '#e8e4d0');
	track(context, [[chainX, chainY], [chainX + 3, chainY + 7], [chainX - 1, chainY + 13], [chainX - 6, chainY + 11]], '#b8bcc0', 1);
}

//the newsagent in his kiosk, and puddles in the rain
function paintFront(context, time, g) {
	paintNewsagent(context, time);
	if (g.flag('raining'))
		paintPuddles(context, time, [[70, 188, 22], [150, 179, 16], [236, 178, 26], [200, 169, 10], [-90, 186, 24], [-190, 176, 18]]
			.map(([x, y, wide]) => [bend + x, y, wide]));
}

//what moves here: the film and the neon of the rental, the pawnbroker polishing and his sign in the wind
function paintLife(context, time, g) {
	paintRentalLife(context, time, g, rental);
	paintPawnbroker(context, time, g);

	//the three balls hang from a bar at the end of a bracket that comes out of the wall
	const [x, y] = out(92, 24, 0.7 * tall).map(Math.round),
		sway = Math.sin(time / 1100) * 1.6;

	track(context, [front(along(92), 0.7), [x - 4, y]], '#282420', 2);
	rect(context, x - 11, y, 14, 2, '#282420');
	for (const [dx, dy] of [[-8, 5], [0, 5], [-4, 11]]) {
		const ball = Math.round(x + dx + sway * dy / 6);
		rect(context, ball, y + 1, 1, dy, '#282420');
		ellipse(context, ball, y + dy + 1, 4, 4, '#5c3c10');
		ellipse(context, ball, y + dy + 1, 3, 3, '#f0b830');
		rect(context, ball - 2, y + dy - 1, 2, 2, '#fff4b0');
	}
}

//a pigeon that walks about its place and pecks
function paintPigeon(context, time, index, home, floor, size) {
	const walk = Math.round(Math.sin(time / 2300 + index * 2) * 7 * size),
		peck = (time / 260 + index * 5) % 9 < 3 ? 2 : 0,
		part = partPainter(context, home + walk, floor, Math.cos(time / 2300 + index * 2) > 0 ? 1 : -1, size, true),
		color = index % 2 ? '#9098a4' : '#78808e';

	part(-3, 4, 6, 3, color);
	part(-5, 4, 2, 1, '#50545e');
	part(-2, 3, 3, 1, '#50545e');
	part(2, 6 - peck, 2, 3, '#487868');
	part(4, 5 - peck, 1, 1, '#e0b070');
	part(-1, 1, 1, 1, '#d06848');
	part(1, 1, 1, 1, '#d06848');
}

//the shelf holds what Marinel has not taken yet, and his pistol while it is pledged
function paintPawnbroker(context, time, g) {
	const at = (x, up) => front(along(x), up).map(Math.round),
		[x, y] = at(126, 0.33),
		rub = Math.round(Math.sin(time / 180) * (time % 6000 < 4200 ? 2 : 0));

	paintPerson(context, x, y + 36, 47, pawnbroker, { pose: 'polishes', index: rub + 2, low: y + 14 });
	ellipse(context, x, y + 9, 3, 4, '#e8c048');
	rect(context, x - 1, y + 13, 3, 2, '#c09030');
	rect(context, x + 2 + rub, y + 7, 5, 4, '#f0f0e8');

	//the shelf with a clock, a guitar and the goods
	paintFrontage(context, 99, 150, 0.16, 0.2, '#8c6438');
	paintFrontage(context, 99, 150, 0.195, 0.21, '#b08850');
	const [clockX, clockY] = at(146, 0.21);
	rect(context, clockX - 4, clockY - 9, 8, 9, '#7c4824');
	ellipse(context, clockX, clockY - 5, 3, 3, '#f0ead0');
	rect(context, clockX, clockY - 7, 1, 3, '#202020');
	const [guitarX, guitarY] = at(142, 0.4);
	ellipse(context, guitarX, guitarY + 8, 3, 4, '#c07830');
	rect(context, guitarX, guitarY - 8, 1, 14, '#5c3820');
	ellipse(context, guitarX, guitarY + 7, 1, 1, '#301c10');

	const [gasX, gasY] = at(104, 0.21);
	if (!g.flag('pawned')) {
		rect(context, gasX - 2, gasY - 10, 5, 10, '#d8d8e0');
		rect(context, gasX - 2, gasY - 7, 5, 4, '#d03030');
		rect(context, gasX - 1, gasY - 12, 3, 2, '#303030');
	}
	else if (!g.flag('redeemed')) {
		rect(context, gasX - 3, gasY - 5, 9, 3, '#48c048');
		rect(context, gasX + 6, gasY - 5, 2, 3, '#f08030');
		rect(context, gasX - 2, gasY - 2, 3, 2, '#389838');
	}

	const [badgeX, badgeY] = at(113, 0.21);
	if (!g.flag('redeemed')) {
		rect(context, badgeX - 3, badgeY - 8, 7, 8, '#282c44');
		polygon(context, [badgeX, badgeY - 8, badgeX + 4, badgeY - 5, badgeX + 2, badgeY - 1, badgeX - 1, badgeY - 1, badgeX - 3, badgeY - 5], '#f0d050');
		rect(context, badgeX, badgeY - 5, 1, 2, '#3858a0');
	}

	//the bars are in front of everything, but for the opening the pawnbroker deals through, in a brass frame with a ledge under it
	for (let bar = 103; bar < 150; bar += 7) {
		const cut = bar >= hatch.from && bar < hatch.to;
		paintFrontage(context, bar, bar + 1, 0.16, cut ? hatch.low : 0.465, '#1c1c20');
		if (cut)
			paintFrontage(context, bar, bar + 1, hatch.high, 0.465, '#1c1c20');
	}

	paintFrontage(context, 99, hatch.from, 0.31, 0.318, '#1c1c20');
	paintFrontage(context, hatch.to, 150, 0.31, 0.318, '#1c1c20');
	paintFrontage(context, 99, 150, 0.45, 0.465, '#1c1c20');
	paintFrontage(context, hatch.from - 1, hatch.from + 0.5, hatch.low, hatch.high, '#c89c3c');
	paintFrontage(context, hatch.to - 0.5, hatch.to + 1, hatch.low, hatch.high, '#8c6828');
	paintFrontage(context, hatch.from - 1, hatch.to + 1, hatch.high - 0.007, hatch.high + 0.007, '#e8c060');
	paintFrontage(context, hatch.from - 3, hatch.to + 3, hatch.low - 0.014, hatch.low + 0.004, '#e8c060');
	paintFrontage(context, hatch.from - 3, hatch.to + 3, hatch.low - 0.024, hatch.low - 0.014, '#7c5820');
}
