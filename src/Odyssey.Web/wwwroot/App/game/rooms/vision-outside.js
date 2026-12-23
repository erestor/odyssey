import { getGlyph } from '../../engine/font.js';
import { blend, ellipse, fade, finish, glow, polygon, rect, seeded } from '../../engine/paint.js';
import { sideExit } from '../brno.js';
import {
	area, boxFaces, camera, outline, oval, paintBox, paintDuskCloud, paintInFront, paintOn, paintShadows, partPainter, shadeOn, smallLettering,
	stepAside
} from '../view.js';
import { sky } from './penguin-house.js';

//The shop is seen from the tram rails by a camera turned to the left: its front runs away to the left as far as the corner of the house,
//past which the embankment, the river and the Castle show. A place is given as for camera in view.js: how far to the right of the
//camera it is (everything here is to its left), how high and how far away.
const view = camera([120, 88], 72, 250, -0.7),
	wall = 225, //how far away the front of the house stands
	kerb = 165,
	corner = -280, //where the house ends on the left
	bank = -440, //and where the wall of the embankment runs across the end of the street
	front = (right, up = 0) => view.spot(right, up, wall),
	recess = (right, up = 0) => view.spot(right, up, wall + 5), //the glass of the windows and of the door is set back in the wall
	ground = (...places) => places.flatMap(([right, away]) => view.spot(right, 0, away).map(Math.round)),
	//the two shop windows on either side of the door, from where to where along the front, and how high they reach
	windows = [[-252, -188], [-112, -30]],
	door = [-166, -134],
	sill = 20,
	lintel = 72,
	lamp = { left: -244, right: -236, high: 20, far: 172, near: 164 },
	lampFoot = view.spot(-240, 0, lamp.near).map(Math.round),
	boy = [-228, wall - 9],
	sun = 1.13, //how far to the right a shadow falls for each step away from the camera
	walkers = [
		{ speed: 0.03, period: 29000, offset: 12000, dir: -1, lane: 186, coat: '#34446c', hat: '#20242c', bag: '#6c3c2c' },
		{ speed: 0.036, period: 37000, offset: 2000, dir: 1, lane: 202, coat: '#9c8454', hair: '#2c2420' }
	],
	//the panes that mirror a passing tram
	panes = [[...windows[0], sill, lintel], [...windows[1], sill, lintel], [door[0] + 5, door[1] - 5, 14, 58]],
	shelf = 48, //the glass step in a window
	//the boxes in a window with their prices: how far from its left edge, how high, the colours of the box and its picture
	boxes = [
		[[2, shelf, '#c03028', '#f8c030', '1490'], [33, shelf, '#28489c', '#60c0ff', '1690'], [2, sill, '#38783c', '#d8e0a0', '1290'],
			[33, sill, '#6c3c8c', '#f0a0c0', '1390']],
		[[5, shelf, '#c03028', '#f8c030', '1490'], [48, shelf, '#28489c', '#60c0ff', '1690']]
	],
	month = -70, //where the game of the month stands in the right window
	tramEvery = 26000;

//the street in front of the Vision game shop at Národní třída
export default {
	name: 'Vision',
	music: 'prague',
	walkArea: [...ground([-302, wall - 14], [-10, wall - 14]), 319, 199, ...ground([-57, kerb + 11], [-302, kerb + 11])],
	scaling: view.scaling(138, 199),
	background: paintBackground,
	entries: {
		map: { x: 44, y: 142, dir: 'E' },
		door: { x: 142, y: 162, dir: 'S', sound: 'shopDoor' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'boy',
			baseline: Math.round(view.spot(boy[0], 0, boy[1])[1]),
			draw: paintBoy
		},
		...walkers.map((walker, index) => ({
			id: `walker${index + 1}`,
			baseline: g => Math.round(view.spot(walkerAt(walker, g.time) ?? 0, 0, walker.lane)[1]),
			visible: g => walkerAt(walker, g.time) !== null,
			draw: (context, time, g) => paintWalker(context, walker, time, g)
		})),
		{
			...sideExit('map', 'Prague', 'left', 'pragueMap'),
			polygon: [0, 92, 68, 92, 68, 137, 30, 150, 0, 150],
			walkTo: { x: 40, y: 143, dir: 'W' }
		},
		{
			id: 'sign',
			name: 'Sign',
			...area(front, -218, -82, 84, 106),
			look: g => g.say('"VISION. Original games only." They say it like a virtue.')
		},
		...windows.map(([from, to], index) => ({
			id: `window${index + 1}`,
			name: 'Shop window',
			...area(front, from, to, sill, lintel),
			look: g => g.say('Game boxes in the window. Every price tag is bigger than the box art.')
		})),
		{
			id: 'door',
			name: 'Door',
			...area(recess, door[0], door[1], 0, 68),
			walkTo: { x: 142, y: 162, dir: 'N' },
			look: g => g.say('The door of the Vision shop.'),
			exit: { room: 'vision', entry: 'door' }
		},
		{
			//the street lamp at the kerb stands in front of whoever walks behind it
			id: 'lamp',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: lampFoot[1],
			picture: (context, width, height) => paintInFront(context, width, height, lampShapes(), paintBackground)
		}
	]
};

//The light: a clear autumn afternoon going to evening, with the sun low behind the camera on the left. It lights the front of the house
//and the Castle across the river warmly and throws the shadows of the lamp, the box trees and the balcony to the right, across the
//pavement and up the wall. The lamp at the kerb has just come on, and the shop windows are lit from inside.
function paintBackground(context, width, height) {
	paintRiver(context, width, height);
	paintHouse(context);
	paintFront(context);
	for (const [index, [from, to]] of windows.entries())
		paintWindow(context, from, to, index);

	paintDoor(context);
	paintCast(context, width, height);
	paintThings(context);
	paintLamp(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.36, colors: 192 });
}

//past the corner of the house: the sky, the Castle on its hill over the far bank, a bridge, the river and the wall of the embankment
//with a tree in its last leaves
function paintRiver(context, width, height) {
	const [treeX, treeY] = view.spot(bank + 8, 0, 178).map(Math.round),
		random = seeded(7);

	blend(context, 0, 0, width, 90, sky, 40);
	glow(context, 0, 84, 110, 36, '#f8e0b8', 0.5, 12);
	for (const [x, y, length] of [[-6, 14, 46], [30, 30, 34]])
		paintDuskCloud(context, x, y, length, -80);

	//the hill with the long front of the Castle and the towers of the cathedral, hazy, lit from the left
	polygon(context, [0, 77, 12, 73, 40, 72, 70, 76, 100, 80, 100, 90, 0, 90], '#8680a0');
	polygon(context, [0, 77, 12, 73, 40, 72, 70, 76, 70, 77, 40, 73, 12, 74, 0, 78], '#b8a8b0');
	for (const [x, top, wide] of [[31, 55, 2], [35, 57, 2], [43, 51, 3]]) {
		rect(context, x, top, wide, 67 - top, '#6c6488');
		rect(context, x, top, 1, 67 - top, '#e0c8b8');
		rect(context, x, top - 2, 1, 2, '#6c6488');
	}

	rect(context, 31, 61, 16, 7, '#7a7090');
	rect(context, 31, 61, 16, 1, '#c8b0b0');
	rect(context, 10, 67, 54, 6, '#e8d0b4');
	rect(context, 10, 66, 54, 2, '#9c6c64');
	rect(context, 10, 72, 54, 1, '#a898a8');
	for (let x = 12; x < 63; x += 3)
		rect(context, x, 69, 1, 2, '#8c80a0');

	for (const [x, wide, tall, roof] of [[0, 9, 5, '#b07860'], [10, 7, 4, '#a87058'], [18, 10, 6, '#b88468'], [29, 8, 4, '#a87058'],
		[38, 11, 5, '#b07860'], [50, 9, 4, '#b88468'], [60, 12, 6, '#a87058']]) {
		rect(context, x, 87 - tall, wide, tall + 1, '#dcc8b0');
		rect(context, x, 86 - tall, wide, 2, roof);
		rect(context, x + wide - 2, 88 - tall, 2, tall, '#b0a4ac');
	}

	//the river, bright with the sky, a bridge on its arches and the light on the water
	blend(context, 0, 88, 100, 60, ['#f0d8b4', '#b8bccc', '#7888ac', '#5c6c94', '#56648c'], 16);
	rect(context, 0, 85, 26, 2, '#8c8494');
	rect(context, 0, 85, 26, 1, '#d8c8b8');
	for (let x = 2; x < 26; x += 8)
		rect(context, x, 87, 2, 3, '#7c7488');

	for (let glint = 0; glint < 34; glint++) {
		const y = 90 + Math.floor(random() * random() * 30);
		rect(context, Math.floor(random() * 76), y, 2 + Math.floor((y - 88) / 6), 1, fade('#fff0d0', 0.5));
	}

	//the embankment: its stone wall with a rail, and the tree
	paintBox(context, view, { left: bank - 6, right: bank, high: 20, far: 520, near: 60 }, { top: '#e8dcc4', side: '#8c8894' });
	for (let away = 80; away < 520; away += 24)
		polygon(context, view.along(bank, 0, 20, away + 1.5, away), fade('#3a3448', 0.3));

	polygon(context, view.along(bank, 28, 29.5, 520, 60), '#3a3a44');
	for (let away = 70; away < 520; away += 12)
		polygon(context, view.along(bank, 20, 28, away + 1, away), '#3a3a44');

	paintStreet(context, width, height);
	rect(context, treeX - 1, 40, 4, treeY - 40, '#4a3a2a');
	rect(context, treeX + 2, 40, 1, treeY - 40, '#2e241c');
	for (const [x, y, wide, tall, color] of [[2, 30, 17, 14, '#9c5426'], [-4, 18, 13, 12, '#b86a2c'], [9, 14, 12, 11, '#a85c28'],
		[4, 6, 11, 9, '#c87a30'], [-2, 26, 8, 6, '#d89038'], [10, 22, 6, 5, '#d08434'], [3, 12, 5, 4, '#e8a848'], [14, 34, 5, 4, '#c87a30']])
		ellipse(context, treeX + x, y, wide, tall, color);
}

//the cobbles with the tram rails, darker nearer the camera, the kerb and the pavement of small stones with its dark pattern
function paintStreet(context, width, height) {
	const random = seeded(4),
		stones = 5;

	context.save();
	context.beginPath();
	context.moveTo(-200, height);
	for (const [x, y] of [view.spot(bank, 0, 20), view.spot(bank, 0, 520), [width, 100], [width, height]])
		context.lineTo(x, y);

	context.clip();
	blend(context, 0, 100, width, 100, ['#9c9498', '#8a8288', '#6a6474', '#4c4a60'], 16);
	context.restore();
	for (let cobble = 0; cobble < 300; cobble++) {
		const away = 40 + random() * 200,
			right = -430 + random() * 420,
			[x, y] = view.spot(right, 0, away).map(Math.round),
			size = Math.max(1, Math.round(view.scale(away, right) * 2));

		rect(context, x, y, size, 1, fade('#d8c4a8', 0.26));
		rect(context, x, y + 1, size, 1, fade('#1a1828', 0.28));
	}

	for (const away of [124, 80]) {
		polygon(context, view.flat(-600, 60, 0, away + 3, away), '#dcd0c0');
		polygon(context, view.flat(-600, 60, 0, away, away - 2), '#2a2834');
	}

	//the pavement of the street and of the embankment round the corner
	shadeOn(context, (right, away) => view.spot(right, 0, away), -310, 60, kerb, wall, ['#cfc6b4', '#c4baa8', '#a8a094'], 12);
	polygon(context, view.flat(-310, corner, 0, 700, wall), '#c8bea8');
	for (let right = -310; right < 20; right += stones) {
		for (let away = kerb + 6; away < wall - 1; away += stones) {
			const column = Math.round(right / stones),
				row = Math.round(away / stones);

			if ((column + row) % 6 === 0 || (column - row + 600) % 6 === 0)
				polygon(context, view.flat(right, right + stones - 1.4, 0, away + stones - 1.4, away), fade('#3c3a44', 0.7));
		}
	}

	polygon(context, view.flat(-316, 60, 0, kerb + 6, kerb), '#e4d8c0');
	polygon(context, view.flat(-316, 60, 0, kerb, kerb - 2.5), '#4a4650');
	polygon(context, view.flat(-316, -310, 0, 700, kerb), '#e4d8c0');
	for (let right = -300; right < 20; right += 34)
		polygon(context, view.flat(right, right + 1, 0, kerb + 6, kerb), fade('#4a4038', 0.35));

	//the stripes of a crossing in front of the shop
	for (let away = kerb - 12; away > 60; away -= 15)
		polygon(context, view.flat(-126, -78, 0, away, away - 8), fade('#f0e8d8', 0.75));

	//a drain at the kerb, a manhole and the leaves the wind has brought from the embankment
	polygon(context, view.flat(-190, -176, 0, kerb - 3, kerb - 12), '#2a2834');
	for (let bar = -188; bar < -177; bar += 3.4)
		polygon(context, view.flat(bar, bar + 1.3, 0, kerb - 4, kerb - 11), '#6a6670');

	polygon(context, oval(...view.spot(-236, 0, 104), 13, 4), '#5c5866');
	polygon(context, oval(...view.spot(-236, 0, 104), 10, 3), '#787482');
	for (let leaf = 0; leaf < 40; leaf++) {
		const [x, y] = view.spot(-420 + random() * 330, 0, 120 + random() * 100).map(Math.round);
		rect(context, x, y, 2, 1, leaf % 3 ? '#d88a38' : '#a05a28');
	}
}

//the town house: plaster over a stone base, quoins at the corner, the cornice over the shop, tall windows and the balcony with flowers
function paintHouse(context) {
	const balcony = { left: -200, right: -100, low: 117, high: 122, far: wall, near: wall - 16 };

	shadeOn(context, front, corner, 40, 0, 330, ['#e6d4b0', '#f0dcb0', '#f4dca8'], 16, true);
	for (let up = 124; up < 330; up += 13)
		paintOn(context, front, corner, 40, up, up + 0.8, fade('#8a7450', 0.16));

	for (let block = 0; block < 26; block++) {
		const up = block * 13,
			wide = block % 2 ? 12 : 18;

		paintOn(context, front, corner, corner + wide, up, up + 12, '#f8ecd0');
		paintOn(context, front, corner + wide, corner + wide + 1.5, up, up + 12, fade('#6a5840', 0.3));
		paintOn(context, front, corner, corner + wide, up, up + 1.2, fade('#6a5840', 0.3));
	}

	paintOn(context, front, corner, corner + 1.6, 0, 330, '#fff8e4');
	paintOn(context, front, corner, 40, 108, 116, '#f8ecd0');
	paintOn(context, front, corner, 40, 114.6, 116, '#fff8e4');
	paintOn(context, front, corner, 40, 106.4, 108, '#a8946c');
	paintOn(context, front, -8, -4, 0, 330, '#5c6068');
	paintOn(context, front, -8, -7, 0, 330, '#9ca0a8');
	paintOn(context, front, -4, -1, 0, 330, fade('#3a2838', 0.2));
	for (const [from, to] of [[-262, -226], [-88, -48]])
		paintTallWindow(context, from, to, 134);

	//the balcony over the door: its consoles, the slab seen from below, the glass door behind and the rail with a box of geraniums
	paintTallWindow(context, -168, -132, 122);
	for (const right of [-192, -112])
		paintBox(context, view, { left: right, right: right + 5, low: 108, high: 117, far: wall, near: wall - 12 },
			{ side: '#c8b48c', front: '#e0cca4' });

	polygon(context, view.flat(balcony.left, balcony.right, balcony.low, balcony.far, balcony.near), '#a89470');
	paintBox(context, view, balcony, { side: '#d4c098', front: '#f4e4c0' });
	polygon(context, view.along(balcony.right, 122, 141, wall, balcony.near), fade('#20242c', 0.5));
	for (let bar = balcony.left; bar <= balcony.right; bar += 4)
		polygon(context, view.facing(bar, bar + 1, 122, 141, balcony.near), '#20242c');

	polygon(context, view.facing(balcony.left, balcony.right, 140, 142, balcony.near), '#20242c');
	polygon(context, view.facing(balcony.left + 4, balcony.right - 4, 136, 144, balcony.near), '#3c6c34');
	polygon(context, view.facing(balcony.left + 4, balcony.right - 4, 142, 146, balcony.near), '#4c8038');
	for (let flower = balcony.left + 6; flower < balcony.right - 6; flower += 7)
		polygon(context, view.facing(flower, flower + 3.5, 144 + flower % 3, 148 + flower % 3, balcony.near), flower % 2 ? '#d03838' : '#e85048');
}

//a tall window of the first floor from its sill up, set back in its surround, with the sky in the glass
function paintTallWindow(context, from, to, low) {
	paintOn(context, front, from - 5, to + 5, low - 4, 330, '#f8ecd0');
	paintOn(context, front, to + 5, to + 7.5, low - 4, 330, fade('#6a5840', 0.25));
	paintOn(context, front, from - 7, to + 7, low - 8, low - 4, '#fff4dc');
	paintOn(context, front, from - 7, to + 9, low - 11, low - 8, fade('#6a5840', 0.3));
	paintOn(context, front, from, to, low, 330, '#3a3448');
	shadeOn(context, recess, from + 3, to, low, 210, ['#5a6c98', '#8094bc', '#b4bcd0'], 10);
	paintOn(context, recess, from + 3, to, 172, 174.5, '#f8ecd0');
	paintOn(context, recess, (from + to) / 2 + 0.5, (from + to) / 2 + 3, low, 330, '#f8ecd0');
	paintOn(context, recess, from + 3, from + 8, low, 330, fade('#1a1428', 0.3));
	polygon(context, view.along(from, low, 330, wall + 5, wall), '#d4c098');
}

//the shop front in marble on a base of dark granite, with its sign, the line under it and the brass plate
function paintFront(context) {
	const random = seeded(11),
		unit = 2.4;

	let right = -193;
	shadeOn(context, front, -262, -14, 0, 108, ['#efe4d0', '#f4e8d0', '#f8ead0'], 12, true);
	for (let vein = 0; vein < 46; vein++) {
		const from = -260 + random() * 236,
			up = 12 + random() * 92;

		paintOn(context, front, from, from + 5 + random() * 12, up, up + 0.9, fade('#b0a084', 0.45));
	}

	for (const joint of [-262, -178, -122, -14])
		paintOn(context, front, joint, joint + 1, 0, 108, fade('#6a5c48', 0.35));

		shadeOn(context, front, corner, 40, 0, 10, ['#5c5854', '#4a4648'], 8, true);
	paintOn(context, front, corner, 40, 9.2, 10, '#8a8680');

	shadeOn(context, front, -218, -82, 84, 106, ['#3466bc', '#2050a0', '#1a4288'], 8);
	paintOn(context, front, -218, -82, 105, 106, '#6c98e0');
	paintOn(context, front, -218, -82, 84, 85, '#103068');
	paintOn(context, front, -82, -80, 82, 106, fade('#3a2838', 0.3));
	paintOn(context, front, -216, -80, 82, 84, fade('#3a2838', 0.3));
	for (const letter of 'VISION') {
		const glyph = getGlyph(letter);
		for (const [column, row] of glyph.pixels)
			paintOn(context, front, right + column * unit, right + (column + 1) * unit, 104.6 - (row + 1) * unit, 104.6 - row * unit, '#f8f8f8');

		right += (glyph.width + 1) * unit;
	}

	write(context, front, 'ORIGINAL GAMES ONLY', -193, 82, '#806020');
	paintOn(context, front, -126, -114, 48, 58, '#c8a848');
	paintOn(context, front, -126, -114, 57, 58, '#f0d880');
	paintOn(context, front, -124, -116, 54, 55, '#6c5420');
	paintOn(context, front, -124, -118, 51, 52, '#6c5420');
}

//small capitals on a surface, from a place on it to the right: the letters stand upright, each where the surface puts it
function write(context, surface, text, right, up, color) {
	const [x, y] = surface(right, up),
		[nextX, nextY] = surface(right + 10, up),
		slope = (nextY - y) / (nextX - x);

	for (const [index, letter] of [...text].entries())
		smallLettering(context, letter, Math.round(x) + index * 4, Math.round(y + index * 4 * slope), color);
}

//a shop window in its brass frame: game boxes on glass steps, each with a price tag bigger than its picture; the right one has
//the game of the month on a velvet stand under a spotlight, and the cards the shop takes
function paintWindow(context, from, to, index) {
	const inside = wall + 3,
		on = (left, right, low, high, color) => polygon(context, view.facing(left, right, low, high, inside), color);

	paintOn(context, front, from - 3, to + 3, sill - 3, lintel + 3, '#c8a848');
	paintOn(context, front, from - 3, to + 3, lintel + 2, lintel + 3, '#f0d880');
	paintOn(context, front, to + 3, to + 5, sill - 3, lintel + 3, fade('#3a2838', 0.25));
	paintOn(context, front, from, to, sill, lintel, '#141a30');
	shadeOn(context, recess, from + 3, to, sill, lintel, ['#2c3a64', '#1c2440', '#161c34'], 8);
	polygon(context, view.along(from, sill, lintel, wall + 5, wall), '#8a7030');
	polygon(context, view.flat(from, to, sill, wall + 5, wall), '#e8cc78');
	for (const [left, low, color, picture] of boxes[index]) {
		const box = { left: from + left, right: from + left + 13, low, high: low + 21, far: wall + 6, near: inside };
		paintBox(context, view, box, { top: '#f0f0e8', side: '#0a0c14', front: color });
		polygon(context, view.along(box.right, low, box.high, wall + 6, inside), fade(color, 0.5));
		on(box.left + 1.6, box.right - 1.6, low + 8.6, box.high - 1.6, picture);
		on(box.left + 3.6, box.right - 3.6, low + 11, box.high - 4, fade('#ffffff', 0.35));
		on(box.left + 2.4, box.right - 2.4, low + 4.6, low + 6.4, '#f0f0f0');
	}

	for (const [left, low, , , price] of boxes[index])
		paintTag(context, from + left + 5, low + 0.6 + 8 / view.scale(wall, from + left), price);

	on(from + 2, to - 1, shelf - 1.2, shelf, '#a8c4d4');

	if (index === 1) {
		polygon(context, [...view.spot(month - 2, lintel - 2, inside), ...view.spot(month + 2, lintel - 2, inside),
			...view.spot(month + 17, sill + 4, inside), ...view.spot(month - 17, sill + 4, inside)], fade('#fff8d0', 0.2));
		on(month - 2, month + 2, lintel - 3, lintel, '#d8d8e0');
		paintBox(context, view, { left: month - 14, right: month + 14, low: sill, high: sill + 4, far: wall + 7, near: wall + 1 },
			{ top: '#a02848', side: '#4a0c1c', front: '#7a1830' });
		paintBox(context, view, { left: month - 8, right: month + 8, low: sill + 4, high: sill + 26, far: wall + 6, near: inside },
			{ top: '#3a3a44', side: '#08080c', front: '#101018' });
		on(month - 6.4, month + 6.4, sill + 12, sill + 24.4, '#e86820');
		on(month - 3.6, month + 3.6, sill + 14.4, sill + 22.4, '#f8e060');
		on(month - 5, month + 5, sill + 7, sill + 8.6, '#f0f0f0');
		paintTag(context, from + 5, sill + 12, '1990');
		for (const [card, color] of ['#28489c', '#c03028', '#e8a030'].entries())
			on(to - 17 + card * 5, to - 13 + card * 5, sill + 2, sill + 4.6, color);
	}

	paintOn(context, recess, from + 3, from + 7, sill, lintel, fade('#0a0c1c', 0.35));
	paintOn(context, recess, from + 3, to, lintel - 4, lintel, fade('#0a0c1c', 0.35));
}

//a price tag in a window, from its left end and its foot: a card wide enough for the digits, which follow the slope of the front
function paintTag(context, right, up, price) {
	const size = view.scale(wall, right),
		tag = (along, high) => view.spot(along, high, wall + 2),
		wide = 18 / (tag(right + 1)[0] - tag(right)[0]); //the card is 18 pixels wide wherever it stands

	paintOn(context, tag, right, right + wide, up - 8 / size, up, '#fffce8');
	paintOn(context, tag, right, right + wide, up - 8 / size, up - 7 / size, '#c8c0a0');
	write(context, tag, price, right + wide / 12, up - 1.4 / size, '#c03028');
}

//the glass door in its brass frame, set back in the wall: a brass handle, the opening hours, the sticker of the alarm, a mat,
//and the two box trees in their pots
function paintDoor(context) {
	const [from, to] = door;
	paintOn(context, front, from - 3, to + 3, 0, 73, '#c8a848');
	paintOn(context, front, from - 3, to + 3, 72, 73, '#f0d880');
	paintOn(context, front, to + 3, to + 5, 0, 73, fade('#3a2838', 0.25));
	paintOn(context, front, from, to, 0, 70, '#141a30');
	paintOn(context, recess, from + 3, to, 0, 70, '#24304c');
	shadeOn(context, recess, from + 6, to - 3, 14, 58, ['#56709c', '#3c4e6c', '#34445e'], 8);
	paintOn(context, recess, from + 3, to, 60, 62, '#c8a848');
	shadeOn(context, recess, from + 6, to - 3, 63, 69, ['#56709c', '#3c4e6c'], 4);
	paintOn(context, recess, from + 3, to, 0, 11, '#c8a848');
	paintOn(context, recess, from + 3, to, 10, 11, '#f0d880');
	paintOn(context, recess, to - 8, to - 6, 26, 42, '#f0d880');
	paintOn(context, recess, from + 9, from + 20, 34, 47, '#f4f0e0');
	for (const line of [37, 39.5, 42, 44.5])
		paintOn(context, recess, from + 10.5, from + 18.5, line, line + 1, '#605848');

	paintOn(context, recess, from + 9, from + 15, 22, 28, '#f8e040');
	paintOn(context, recess, from + 10.4, from + 13.6, 23.4, 26.6, '#c03028');
	paintOn(context, recess, from + 3, from + 7, 0, 70, fade('#0a0c1c', 0.35));
	polygon(context, view.along(from, 0, 70, wall + 5, wall), '#8a7030');
	polygon(context, view.flat(from, to, 0, wall + 5, wall), '#a8a498');
	polygon(context, view.flat(from - 3, to + 3, 0, wall - 2, wall - 14), '#30383c');
	polygon(context, view.flat(from - 1, to + 1, 0, wall - 4, wall - 12), '#48545c');
}

//the shadows the low sun throws to the right: of the lamp across the pavement and up the wall, of the box trees, the bin and the boy,
//and of the balcony over the sign
function paintCast(context, width, height) {
	const reach = (wall - lamp.near) * sun,
		//the shadow of something standing so far out from the wall, between two places along it and so high
		cast = (from, to, out, high) => [
			[...view.spot(from, 0, wall - out), ...view.spot(to, 0, wall - out), ...front(to + out * sun), ...front(from + out * sun)],
			outline(front, from + out * sun, to + out * sun, 0, high - out * 0.6)
		];

	paintShadows(context, width, height, [
		[...view.spot(-242, 0, lamp.near), ...view.spot(-238, 0, lamp.near), ...front(-238 + reach), ...front(-242 + reach)],
		[...front(-242 + reach), ...front(-238 + reach), ...front(-238 + reach, 92), ...front(-242 + reach, 92)],
		oval(...front(-240 + reach, 90), 7, 9),
		...[door[0] - 14, door[1] + 14].flatMap(tree => cast(tree - 6, tree + 6, 8, 44)),
		...cast(boy[0] - 4, boy[0] + 4, wall - boy[1], 40),
		...cast(-26, -12, 7, 26),
		[...front(-182, 104), ...front(-80, 104), ...front(-80, 117), ...front(-200, 117)]
	], '#2a2440', 0.32);
}

//what stands on the pavement: the box trees on either side of the door, cut into balls, and the litter bin by the drainpipe
function paintThings(context) {
	for (const tree of [door[0] - 14, door[1] + 14]) {
		const [x, y] = view.spot(tree, 36, wall - 8).map(Math.round),
			size = view.scale(wall - 8, tree),
			[footX, footY] = view.spot(tree, 15, wall - 8).map(Math.round);

		paintBox(context, view, { left: tree - 6, right: tree + 6, high: 15, far: wall - 2, near: wall - 14 },
			{ top: '#6a6a72', side: '#2c2c34', front: '#44444c' });
		polygon(context, view.facing(tree - 6, tree + 6, 13.4, 15, wall - 14), '#7c7c84');
		rect(context, footX, y, 1, footY - y, '#5c4430');
		ellipse(context, x, y, Math.round(10 * size), Math.round(11 * size), '#2c5426');
		ellipse(context, x - 1, y - 1, Math.round(8 * size), Math.round(9 * size), '#3a6a2e');
		ellipse(context, x - 2, y - 3, Math.round(5 * size), Math.round(5 * size), '#56903e');
	}

	for (const leg of [-25, -14])
		polygon(context, view.facing(leg, leg + 1.6, 0, 6, wall - 11), '#1c2c24');

	paintBox(context, view, { left: -26, right: -12, low: 5, high: 27, far: wall - 2, near: wall - 11 },
		{ top: '#1c2c24', side: '#22382c', front: '#3a5c48' });
	polygon(context, view.facing(-26, -12, 25, 27, wall - 11), '#5a8468');
	polygon(context, view.facing(-23.5, -14.5, 18, 22, wall - 11), '#101a14');
}

//the parts of the lamp that somebody can walk behind, as shapes: its foot and its post up to the cross bar
function lampShapes() {
	return [...Object.values(boxFaces(view, lamp)).filter(Boolean), view.facing(-243, -237, lamp.high, 96, lamp.near)];
}

//the cast-iron lamp at the kerb, just lit: its fluted foot, the post with its rings and cross bar, and the lantern
function paintLamp(context) {
	const on = (left, right, low, high, color) => polygon(context, view.facing(-240 + left, -240 + right, low, high, lamp.near), color),
		iron = '#20242c',
		lit = '#6c6458',
		[x, y] = view.spot(-240, 117, lamp.near).map(Math.round);

	glow(context, x, y, 22, 22, '#f8e0a0', 0.7, 12);
	paintBox(context, view, lamp, { top: '#3c4048', side: '#14161c', front: iron });
	on(-4, -2.6, 0, lamp.high, lit);
	on(-5, 5, 0, 3, iron);
	on(-1.6, 1.6, lamp.high, 106, iron);
	on(-1.6, -0.6, lamp.high, 106, lit);
	for (const ring of [lamp.high, 58, 90])
		on(-3, 3, ring, ring + 3, iron);

	on(-9, 9, 94, 96, iron);
	on(-4, 4, 104, 107, iron);
	polygon(context, [...view.spot(-245, 107, lamp.near), ...view.spot(-235, 107, lamp.near), ...view.spot(-231, 127, lamp.near),
		...view.spot(-249, 127, lamp.near)], '#f8e090');
	polygon(context, [...view.spot(-243, 109, lamp.near), ...view.spot(-237, 109, lamp.near), ...view.spot(-235, 124, lamp.near),
		...view.spot(-245, 124, lamp.near)], '#fffce0');
	on(-0.6, 0.6, 107, 127, iron);
	polygon(context, [...view.spot(-251, 127, lamp.near), ...view.spot(-229, 127, lamp.near), ...view.spot(-237, 135, lamp.near),
		...view.spot(-243, 135, lamp.near)], iron);
	on(-1, 1, 135, 140, iron);
}

//the flag over the shop, the glint of the spotlight on the game of the month, and a tram that passes in the glass
function paintLife(context, time) {
	const tram = time % tramEvery / 5000 * 420 - 400,
		glint = Math.floor(time / 1500) % 3,
		[glintX, glintY] = view.spot(month - 4 + glint * 4, sill + 20 - glint * 3, wall + 3).map(Math.round);

	paintOn(context, front, -222, -202, 153, 154.5, '#20242c');
	for (let column = 0; column < 12; column++) {
		const drop = Math.sin(time / 400 + column * 0.7) * 1.6,
			from = -220 + column * 1.4;

		paintOn(context, front, from, from + 1.4, 130 - drop, 153, '#2050a0');
		if (column > 2 && column < 9)
			paintOn(context, front, from, from + 1.4, 138 + Math.abs(column - 5.5) * 2 - drop, 141 + Math.abs(column - 5.5) * 2 - drop, '#f8f8f8');
	}

	if (time % 1500 < 350) {
		rect(context, glintX - 1, glintY, 3, 1, '#ffffff');
		rect(context, glintX, glintY - 1, 1, 3, '#ffffff');
	}

	for (const [left, right, low, high] of panes) {
		const from = Math.max(left + 3, tram),
			to = Math.min(right, tram + 110),
			tall = Math.min(26, high - low - 8);

		if (to > from) {
			paintOn(context, recess, from, to, low + 4 + tall * 0.55, low + 4 + tall, fade('#f0e8d0', 0.22));
			paintOn(context, recess, from, to, low + 4, low + 4 + tall * 0.55, fade('#c03028', 0.28));
		}
	}
}

//a boy looks at the prices and counts the coins in his hand, again and again
function paintBoy(context, time) {
	const counting = Math.floor(time / 2600) % 2,
		pick = counting && Math.floor(time / 300) % 2,
		[x, y] = view.spot(boy[0], 0, boy[1]).map(Math.round),
		part = partPainter(context, x, y, 1, view.scale(boy[1], boy[0]) * 1.3, true);

	part(-2, 11, 5, 10, '#3c4c6c');
	part(-2, 1, 6, 1, '#e8e8e8');
	part(-3, 24, 7, 13, '#38a058');
	part(-3, 24, 2, 13, '#2c8044');
	part(-2, 31 - counting, 6, 7, '#e0b090');
	part(-3, 32 - counting, 6, 3, '#6c4420');
	part(-3, 29 - counting, 2, 3, '#6c4420');
	part(2, 28 - counting * 2, 1, 1, '#202020');
	part(1, 19, 6, 2, '#2c8044');
	part(7, 19, 2, 2, '#e0b090');
	part(7, 20, 2, 1, '#f8d040');
	if (counting)
		part(6 + pick, 22, 1, 2, '#e0b090');
}

//how far along the front a walker is at the time, or null while he is out of sight between his rounds
function walkerAt(walker, time) {
	const distance = (time + walker.offset) % walker.period * walker.speed;
	if (distance > 500)
		return null;

	return walker.dir > 0 ? distance - 480 : 20 - distance;
}

//somebody in a coat who walks along the pavement, growing as he comes nearer, and steps aside so as not to walk through the player
function paintWalker(context, walker, time, g) {
	const right = walkerAt(walker, time);
	if (right === null)
		return;

	const [x, y] = view.spot(right, 0, walker.lane).map(Math.round),
		step = Math.floor(time / 200) % 2,
		skin = '#e0b090',
		hair = walker.hair ?? '#4a3424',
		part = partPainter(context, x, y + stepAside(walker, g, x, y), walker.dir, view.scale(walker.lane, right) * 1.1, true);

	[
		[-4 - step, 16, 3, 14, '#22222c'], [step, 16, 3, 14, '#2e2e3a'], [-4 - step, 2, 5, 2, '#18141a'], [step, 2, 5, 2, '#18141a'],
		[-5, 38, 9, 25, walker.coat], [-5, 38, 2, 25, '#00000028'], [-2, 36, 3, 13, '#00000030'], [-2 + step, 24, 3, 3, skin],
		[1, 39, 2, 2, '#d8d0c0'], [-3, 48, 6, 10, skin], [3, 44, 1, 2, skin], [-4, 48, 4, 7, hair], [-3, 49, 6, 2, hair], [1, 45, 1, 2, '#202020'],
		...(walker.bag ? [[-17, 20, 10, 18, walker.bag], [-17, 20, 10, 1, '#ffffff40'], [-16, 2, 2, 2, '#18141a'], [-10, 2, 2, 2, '#18141a'],
			[-8, 25, 5, 1, '#404448']] : []),
		...(walker.hat ? [[-4, 51, 8, 4, walker.hat], [-5, 48, 11, 1, walker.hat]] : [])
	].forEach(piece => part(...piece));
}
