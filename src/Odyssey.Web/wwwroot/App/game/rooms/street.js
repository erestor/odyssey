import { getGlyph } from '../../engine/font.js';
import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { hotlineBooth, paintBoothBox, paintPuddles, rain, sideExit } from '../brno.js';
import { paintPerson } from '../people.js';
import { buyPaper, lookUpPirate, pawnPistol, pawnshop, phone } from '../pirate.js';
import {
	area, boxFaces, camera, lettering, outline, paintBox, paintDuskCloud, paintInFront, paintOn, paintShaded, paintShadows, partPainter, passers,
	plane, shadeOn
} from '../view.js';

//the passers-by who walk along the pavement now and then: speed in pixels per millisecond, the time of one round and when it starts
const walkers = [
		{ speed: 0.052, period: 16000, offset: 0, dir: 1, coat: '#6a4a3a', top: 'coat', hat: '#2a2a2a' },
		{ speed: 0.046, period: 23000, offset: 7000, dir: -1, coat: '#3a5a4a', top: 'jacket', hat: '#8a6a3a' },
		{ speed: 0.058, period: 31000, offset: 15000, dir: 1, coat: '#7a3a4a', top: 'coat', build: 'woman', cut: 'bob', skirt: true, hat: '#c8c0b0' }
	],
	//The row of shop fronts is seen from the pavement at a light angle, from little above the height of a man: the camera looks a little
	//to the right, so the cornices, the signs, the rows of windows and of the paving and the kerb run away gently to one point far off
	//the right edge, towards the corner with Shadow's house, and what stands on the pavement shows its left side.
	view = camera([100, 112], 58, 294, 0.315),
	wall = 310, //how far away the fronts stand
	kerb = 168,
	tall = 150, //the height of the first house
	houses = [
		{ from: -10, to: 88, top: 1, lit: '#f8c888', wall: '#e4b070', shade: '#bc8c66', trim: '#f8e8c4', windows: 5, gable: true },
		{ from: 88, to: 158, top: 0.93, lit: '#bcd094', wall: '#94ac80', shade: '#788c74', trim: '#e8e8cc', windows: 3 },
		{ from: 158, to: 224, top: 1.06, lit: '#f8aa88', wall: '#d48a76', shade: '#a8706c', trim: '#f4dcc4', windows: 3 },
		{ from: 224, to: 262, top: 0.96, lit: '#ccc4cc', wall: '#a0a2b8', shade: '#82869c', trim: '#e8e4e4', windows: 2 }
	],
	along = x => (x + 10) / 340,
	//places along the row are given by their x in a flat layout of it, 340 wide: how far to the right of the camera such a place is
	place = x => -16.1 + along(x) * 412.9,
	front = (part, up = 0) => view.spot(-16.1 + part * 412.9, up * tall, wall),
	//a point so far out of the fronts over the pavement and so high, a box that stands on the pavement between two x,
	//from so far out of the fronts to so far, and where somebody stands on the pavement
	out = (x, depth, up = 0) => view.spot(place(x), up, wall - depth),
	standing = (from, to, far, near, high, low = 0) => ({ left: place(from), right: place(to), low, high, far: wall - far, near: wall - near }),
	stand = (x, depth, dir) => ({ x: Math.round(out(x, depth)[0]), y: Math.round(out(x, depth)[1]), dir }),
	//the lane of the passers-by, so far out of the fronts: its two ends beyond the edges of the screen, each with the size of somebody
	//as big there as Marinel is, who is 54 tall where they are 50
	lane = [-22, 322].map(x => [...out(x, 66), view.scale(wall - 66, place(x)) * 54 / 50]),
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
	pigeons = [[104, 176, 1], [122, 181, 1], [262, 170, 0.9], [84, 193, 1.3], [118, 195, 1.3]];

//the shopping street in Brno: the shop, the pawnshop window, the newsstand, a phone booth and the phone directory.
//Shadow's and the Pirate's houses are round the corner, once Marinel has Shadow's address.
export default {
	name: 'rooms.street',
	music: 'brno',
	background: paintBackground,
	walkArea: {
		outer: [0, 174, ...out(129, 15).map(Math.round), ...out(129, 41).map(Math.round), 320, 157, 320, 182, 196, 196, 0, 196],
		holes: [[lampFoot[0] - 7, lampFoot[1] - 4, lampFoot[0] + 7, lampFoot[1] - 4, lampFoot[0] + 7, lampFoot[1] + 2,
			lampFoot[0] - 7, lampFoot[1] + 2]]
	},
	scaling: view.scaling(155, 199),
	entries: {
		map: { x: 46, y: 190, dir: 'E' },
		booth: stand(279, 47, 'S'),
		shop: { ...stand(40, 20, 'S'), sound: 'shopDoor' },
		houses: { x: 302, y: 170, dir: 'W' }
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
			width: 320,
			height: 200,
			baseline: lampFoot[1],
			picture: (context, width, height) => paintInFront(context, width, height,
				[lampPost(...lamps[0]), ...Object.values(boxFaces(view, lampBase(...lamps[0]))).filter(Boolean)], paintBackground)
		},
		{
			id: 'passersBy',
			name: 'street.passersBy',
			...passers(walkers, lane),
			look: g => g.say('street.brnoGoingAboutItsBusiness'), //Brno, going about its business.
			interact: g => g.say('street.theyreInHurryEverybody') //They're in a hurry. Everybody in Brno is, except Ted.
		},
		{
			...sideExit('map', 'street.brno', 'left'),
			polygon: [0, 172, 12, 171, 12, 199, 0, 199],
			walkTo: { x: 7, y: 190, dir: 'W' }
		},
		{
			...sideExit('houses', 'street.shadowsHouse', 'right', 'houses', 'street'),
			polygon: [308, 150, 320, 149, 320, 186, 308, 187],
			walkTo: { x: 313, y: 169, dir: 'E' },
			visible: g => g.flag('knowsShadow')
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
			interact: phone
		},
		rain
	]
};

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
//the kiosk, the bench, the booth and the lamps to the right and up the fronts, and leaves the square round the corner and the cathedral
//over it hazy against the warm sky. The lamps have just come on.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 128, ['#4a5c8c', '#7a8cb4', '#b4b4c4', '#e8c8a4', '#f4d8b0'], 40);
	glow(context, 296, 102, 90, 40, '#f8e0b8', 0.6, 12);
	for (const [x, y, length] of [[124, 4, 56], [196, 10, 76], [252, 22, 44], [288, 38, 36]])
		paintDuskCloud(context, x, y, length, -60);

	blend(context, 0, 116, width, height - 116, ['#c8bcac', '#b4a89c', '#98908c', '#7c7478', '#62606e', '#56546a'], 16);
	paintCorner(context, width);
	paintPaving(context);
	houses.forEach(house => paintHouse(context, house));
	shadeFrontage(context, 16, 19, 0.02, 1, ['#9c8c7c', '#5c5048'], 4, true);
	paintFrontage(context, 19, 20.5, 0.02, 1, fade('#3a2838', 0.2));
	glow(context, 20, 30, 170, 110, '#f8d8a0', 0.2, 12);
	paintShop(context);
	paintPawnshop(context);
	paintPosters(context);
	paintCastShadows(context, width, height);
	paintStands(context);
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
function paintCorner(context, width) {
	context.save();
	context.translate(0, 24);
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

//a house of the row: its plaster, two floors of windows with ledges, a cornice and a strip of its roof
function paintHouse(context, { from, to, top, lit, wall, shade, trim, windows, gable }) {
	shadeFrontage(context, from + 1, to - 1, top, top + 0.08, ['#c46a4c', '#9a5040', '#7a3c34'], 6);
	paintFrontage(context, from + 1, to - 1, top + 0.03, top + 0.035, fade('#3a1410', 0.4));
	shadeFrontage(context, from, to, 0, top, [lit, wall, shade], 14);
	paintFrontage(context, to - 2, to, 0, top, fade('#2a2234', 0.18));
	shadeFrontage(context, from, to, 0, 0.09, ['#a49888', '#7c7468'], 6);
	paintFrontage(context, from, to, 0.09, 0.1, fade('#f8e8c8', 0.25));
	paintFrontage(context, from, to, top - 0.02, top + 0.015, trim);
	paintFrontage(context, from, to, top - 0.045, top - 0.02, shade);
	paintFrontage(context, from, to, top - 0.08, top - 0.045, fade('#3a2838', 0.14));
	paintFrontage(context, from, to, 0.6, 0.615, trim);
	paintFrontage(context, from, to, 0.575, 0.6, fade('#3a2838', 0.16));
	for (let x = from + 3; x < to - 3; x += 6)
		paintFrontage(context, x, x + 3, top - 0.045, top - 0.02, trim);

	const gap = (to - from) / windows;
	for (let window = 0; window < windows; window++) {
		const x = from + gap * (window + 0.5) - 5,
			step = (top - 0.65) / 2;

		for (const [floor, low] of [0.65, 0.65 + step].entries())
			paintWindow(context, x, low, low + step * 0.68, step, (window + floor + from) % 3, floor, trim);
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
//the road show in the corner.
function paintPaving(context) {
	const random = seeded(17),
		pale = ramp(['#d4c4a4', '#b8aa98', '#9a9290'], 12),
		dark = ramp(['#b0a498', '#948a8a', '#767080'], 12),
		size = 6,
		deep = wall - kerb;

	for (let depth = -240, row = 0; depth < deep - 7; depth += size, row++) {
		for (let right = (depth < 0 ? place(256) : -72) + row % 2 * size / 2; right < 800; right += size) {
			const [x, y] = view.spot(right, 0, wall - depth);
			if (x < -12 || x > 330 || y > 204)
				continue;

			const light = Math.abs((right % 56 + 56) % 56 - 28) + Math.abs(depth - 66) < 24,
				shade = Math.min(11, Math.max(0, Math.floor(depth / deep * 11)) + (random() > 0.5 ? 1 : 0));

			polygon(context, view.flat(right, right + size - 0.8, 0, wall - depth, wall - depth - size + 1.1), (light ? pale : dark)[shade]);
		}
	}

	polygon(context, view.flat(-200, 600, 0, kerb, kerb - 7), '#dcd0b8');
	polygon(context, view.facing(-200, 600, -4, 0, kerb - 7), '#8a8478');
	paintShaded(context, view.flat(-200, 600, -4, kerb - 7, 120), ['#5a5664', '#46445a'], 6);
	for (let cobble = 0; cobble < 40; cobble++) {
		const [x, y] = view.spot(150 + random() * 130, -4, kerb - 9 - random() * 24).map(Math.round);
		rect(context, x, y, 3, 1, fade('#d8c4a8', 0.25));
		rect(context, x, y + 1, 3, 1, fade('#1a1828', 0.3));
	}
}

//where the low sun, on the left behind the camera, throws the shadow of a point: on the pavement, or on the fronts when it reaches them
function shade(right, up, away) {
	const reach = up ? Math.min(1, (wall - away) / (up * 0.4)) : 1;
	return view.spot(right + up * 1.1 * reach, up * (1 - reach), away + up * 0.4 * reach);
}

//the shadow of a box that stands on the pavement, as a flat list
function shadowOf({ left, right, high, far, near }) {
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
	].map(shadowOf), '#2a2440', 0.4);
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
		paintPuddles(context, time, [[70, 188, 22], [150, 179, 16], [236, 178, 26], [200, 169, 10]]);
}

//what moves here: the pawnbroker polishing and his sign in the wind
function paintLife(context, time, g) {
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
