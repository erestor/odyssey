import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { groundFloor, groundRoom, jungleExit, lightForest, paintForest, paintHotSky, paintPalm } from '../brazil.js';
import { pointAt } from '../maps.js';
import { paintOn, paintShadows, partPainter, plane, shadeOn } from '../view.js';

//the street is seen along its length: the huts run away on both sides, the overturned truck lies across the near end
const left = plane(0, groundFloor, 84, 116, 110, 24),
	right = plane(320, groundFloor, 84, 176, 110, 24),
	far = 106,
	//the huts from the far end of the street to the near one: the side, where the hut begins and ends along it, the colours of its wall
	//and roof, and whether the roof is thatched
	huts = [
		[left, 0.74, 0.92, '#c08c5c', '#946840', '#a08048', true], [right, 0.74, 0.92, '#6c9c94', '#4c746c', '#94583c', false],
		[left, 0.43, 0.67, '#78a0a8', '#54787c', '#a45c3c', false], [right, 0.43, 0.67, '#c88c60', '#98643c', '#a88850', true],
		[left, 0.02, 0.34, '#b88450', '#8c6038', '#b09058', true], [right, 0.02, 0.34, '#d0b070', '#a08048', '#9c5438', false]
	],
	//the washing between the huts and a palm: the colours along each line
	washing = [
		[[left(0.45, 0.94), [92, 85], [134, 84], [161, 74]], ['#e8e4d4', '#d04c40', '#4878b0', '#e8e4d4', '#e0b040']],
		[[left(0.76, 0.64), [128, 97], [160, 91]], ['#d04c40', '#e8e4d4', '#4878b0']]
	];

//the street of huts, with the truck that overturned last week; everybody takes its potatoes for free
export default {
	name: 'Street of huts',
	music: 'jungle',
	...groundRoom,
	background: paintBackground,
	entries: {
		market: { x: 30, y: 182, dir: 'E' }
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'hens',
			baseline: 158,
			draw: paintHens
		},
		jungleExit('market', 'Market', 'left', 'market', 'huts'),
		{
			id: 'truck',
			name: 'Overturned truck',
			x: 144,
			y: 86,
			width: 138,
			height: 69,
			draw: paintTruck,
			walkTo: { x: 170, y: 172, dir: 'E' },
			look: g => g.say('A truck that overturned last week. Nobody has cleared it, but everybody has cleared its potatoes.'),
			interact: g => g.say('It won\'t go back on its wheels for me.')
		},
		{
			id: 'potatoes',
			name: 'Potatoes',
			x: 170,
			y: 156,
			width: 30,
			height: 12,
			item: 'potatoes',
			draw: context => {
				for (const [x, y] of [[180, 159], [187, 160], [175, 164], [184, 165], [192, 164]])
					paintPotato(context, x, y, 4);
			},
			walkTo: { x: 166, y: 174, dir: 'E' },
			look: g => g.say('Potatoes from the truck. Five are enough.')
		},
		{
			id: 'locals',
			name: 'Locals',
			x: 60,
			y: 98,
			width: 78,
			height: 57,
			draw: paintLocals,
			look: g => g.say('A crowd of locals, each with a bag of free potatoes.'),
			interact: g => g.say('They smile, nod and go on carrying potatoes.')
		}
	]
};

function paintPotato(context, x, y, size) {
	ellipse(context, x, y, size, size - 1, '#80582c');
	ellipse(context, x, y - 1, size - 1, size - 2, '#cca05c');
	rect(context, x - 1, y - size + 2, 2, 1, '#e8c88c');
	rect(context, x + 1, y, 1, 1, '#80582c');
}

//a hot late afternoon: the sun is low on the left beyond the huts, so the fronts on the left lie in their own shade and throw it
//across the street, while the fronts on the right look into the sun
function paintBackground(context, width, height) {
	paintHotSky(context, width, far);
	paintChurch(context);
	paintForest(context, width, far, 31);
	lightForest(context, width, far);
	for (const [x, foot, tall, lean] of [[134, 104, 52, -5], [160, 105, 44, 4]])
		paintPalm(context, x, foot, tall, lean, '#6c5840', '#2c6c34', '#a8bc58');

	paintStreet(context, width, height);
	paintHutShadows(context, width, height);
	for (const hut of huts)
		paintHut(context, ...hut);
	paintYards(context);
	finish(context, width, height, { light: '#ffe0a0', shade: '#1c2448', tone: 0.18, vignette: 0.3, colors: 192 });
}

//the tower of the church at the market
function paintChurch(context) {
	rect(context, 82, 60, 9, 26, '#fff2dc');
	rect(context, 89, 60, 2, 26, '#b8bcc8');
	polygon(context, [80, 61, 86, 52, 93, 61], '#b8603c');
	rect(context, 86, 47, 1, 5, '#4c4840');
	rect(context, 85, 48, 3, 1, '#4c4840');
	rect(context, 84, 64, 4, 5, '#3c4040');
}

//the ruts run down the street, and the marks of the truck run out of them
function paintStreet(context, width, height) {
	const random = seeded(37);
	paintEarth(context, width, height, random, [[66, 188, 25, 4], [242, 182, 19, 3], [140, 121, 6, 1]]);
	for (const rut of [[[140, 108], [128, 130], [104, 162], [82, 200]], [[152, 108], [156, 130], [164, 162], [172, 200]]]) {
		track(context, rut, '#8c6038', 3);
		track(context, rut.map(([x, y]) => [x + 2, y]), '#cca068', 1);
	}

	for (const skid of [[[149, 110], [152, 124], [164, 138], [190, 148]], [[143, 110], [142, 128], [150, 146], [176, 156]]])
		track(context, skid, '#5c4028', 2);

	for (let stone = 0; stone < 34; stone++) {
		const x = Math.round(random() * width),
			y = Math.round(120 + random() * 78),
			wide = y > 160 ? 3 : 2;

		rect(context, x, y, wide, wide - 1, '#8c7c68');
		rect(context, x, y, wide - 1, 1, '#b8a890');
	}

	for (const side of [left, right]) {
		for (let along = 0; along < 1; along += 0.018 + random() * 0.02)
			paintGrass(context, side(along), 5 - along * 3);
	}

	for (let tuft = 0; tuft < 16; tuft++)
		paintGrass(context, [random() * width, 186 + random() * 14], 5);
}

//trodden earth, pale in the haze far off and deeper near us, with puddles given as x, y and the two radii that mirror the sky;
//a smooth version of paintEarth in brazil.js
function paintEarth(context, width, height, random, puddles) {
	blend(context, 0, far, width, height - far, ['#dcb684', '#cc9e68', '#bc8854', '#a87244'], 24);
	glow(context, 0, far + 20, 170, 60, '#ffd8a0', 0.35, 14);
	for (let patch = 0; patch < 46; patch++) {
		const y = far + 14 + random() * (height - far - 14);
		ellipse(context, Math.round(random() * width), Math.round(y), Math.round(8 + random() * 22), Math.round(1 + random() * 4),
			patch % 2 ? '#94683c38' : '#e0b47838');
	}

	for (const [x, y, wide, tall] of puddles) {
		ellipse(context, x, y, wide + 2, tall + 1, '#7c5834');
		ellipse(context, x, y, wide, tall, '#5c8cb8');
		ellipse(context, x - wide * 0.2 | 0, y - 1, wide * 0.6 | 0, Math.max(1, tall - 2), '#a8c8d8');
		rect(context, x - wide + 3, y + tall - 1, wide, 1, fade('#f8e0a8', 0.6));
	}
}

//the huts on the left throw their shade across the street towards us, each as far as it is tall
function paintHutShadows(context, width, height) {
	const shapes = huts.filter(([side]) => side === left).map(([, from, to]) => {
		const corner = along => {
			const [x, y] = left(along),
				tall = y - left(along, 0.9)[1];

			return [x + tall * 0.62, y + tall * 0.3];
		};

		return [...left(from - 0.03), ...left(to + 0.02), ...corner(to + 0.02), ...corner(from - 0.03)];
	});

	paintShadows(context, width, height, shapes, '#241c40', 0.4);
}

function paintGrass(context, [x, y], tall) {
	for (const [dx, up] of [[-2, 0.6], [0, 1], [2, 0.7]])
		track(context, [[x, y + 1], [x + dx, y - tall * up]], dx ? '#6c8c3c' : '#8ca84c', 1);
}

//a hut on one side of the street: its end looks at us, its front at the street
function paintHut(context, side, from, to, wall, shade, roof, thatched) {
	const random = seeded(from * 100 + (side === left ? 1 : 2)),
		out = side === left ? -1 : 1,
		lit = side === right,
		at = part => from + (to - from) * part,
		[x, foot] = side(from),
		[, eaves] = side(from, 0.64),
		[, ridge] = side(from, 1),
		tall = foot - eaves,
		deep = tall * 0.9,
		cool = color => ramp([color, '#28304c'], 4)[1];

	//the end, with its gable, turned away from the sun
	polygon(context, [x, foot, x, eaves, x + out * deep / 2, ridge + tall * 0.12, x + out * deep, eaves, x + out * deep, foot],
		cool(shade));

	for (let board = 4; board < deep; board += 5)
		rect(context, Math.round(x + out * board), Math.round(eaves), 1, Math.round(tall), '#00000024');

	//the front: mud that has come off in places, or boards and tin, warm in the sun on the right and cool in the shade on the left
	shadeOn(context, side, from, to, 0, 0.66, lit ? [ramp([wall, '#ffe0a8'], 3)[1], wall] : [cool(wall), cool(shade)], 10);
	for (let mark = 0; mark < 16; mark++) {
		const along = at(random() * 0.94),
			up = random() * 0.56;

		paintOn(context, side, along, along + 0.02, up, up + (thatched ? 0.03 : 0.12), mark % 3 ? shade : '#ffffff30');
	}

	if (!thatched) {
		for (let board = 0.12; board < 1; board += 0.16)
			track(context, [side(at(board)), side(at(board), 0.64)], shade, 1);
	}

	paintOn(context, side, from, to, 0, 0.05, '#5c4028');
	paintOn(context, side, from, to, 0.58, 0.66, '#00000050');

	//a doorway with a curtain, and a window with a shutter
	paintOn(context, side, at(0.5), at(0.78), 0, 0.5, '#4c3420');
	paintOn(context, side, at(0.53), at(0.75), 0, 0.47, '#1c140c');
	paintOn(context, side, at(0.53), at(0.66), 0.05, 0.47, thatched ? '#b84840' : '#d8a840');
	for (const stripe of [0.14, 0.26, 0.38])
		paintOn(context, side, at(0.53), at(0.66), stripe, stripe + 0.03, '#f0e0b8');
	paintOn(context, side, at(0.14), at(0.36), 0.24, 0.46, '#4c3420');
	paintOn(context, side, at(0.17), at(0.33), 0.27, 0.43, '#241c14');
	paintOn(context, side, at(0.04), at(0.15), 0.23, 0.47, thatched ? '#48806c' : '#b85c3c');

	//the roof hangs over both
	const up = thatched ? 1.04 : 1,
		start = from - 0.025,
		end = to + 0.02,
		[nearX, nearY] = side(start, 0.6),
		[topX, topY] = side(start, up),
		[backX, backY] = side(end, up);

	polygon(context, [...side(start, 0.58), ...side(end, 0.58), backX + out * deep * 0.3, backY, topX + out * deep * 0.4, topY],
		lit ? ramp([roof, '#ffd8a0'], 5)[1] : cool(roof));

	track(context, [[nearX, nearY], [topX + out * deep * 0.45, topY], [nearX + out * deep * 1.1, nearY]],
		thatched ? '#80643c' : '#6c3c28', thatched ? 4 : 2);
	for (let line = 0; line <= 1; line += thatched ? 0.05 : 0.1) {
		const along = start + (end - start) * line,
			[footX, footY] = side(along, 0.58 - (thatched ? random() * 0.06 : 0)),
			[, highY] = side(along, up);

		track(context, [[footX, footY], [footX + out * deep * 0.33, highY + 2]], line * 100 % 20 < 5 ? '#00000038' : '#ffffff24', 1);
	}

	if (lit)
		track(context, [[topX + out * deep * 0.4, topY], [backX + out * deep * 0.3, backY]], fade('#ffe0a0', 0.6), 1);
}

//what stands in front of the huts: a bicycle, a water barrel, a pot over a fire and a hammock
function paintYards(context) {
	const rim = [[0, -6], [4, -4], [6, 0], [4, 4], [0, 6], [-4, 4], [-6, 0], [-4, -4], [0, -6]];
	for (const x of [20, 38]) {
		track(context, rim.map(([dx, dy]) => [x + dx, 148 + dy]), '#242424', 1);
		rect(context, x, 148, 1, 1, '#b0b0b0');
	}

	track(context, [[20, 148], [26, 139], [35, 139], [29, 148], [20, 148]], '#c83830', 1);
	track(context, [[26, 139], [29, 148]], '#c83830', 1);
	track(context, [[38, 148], [34, 136], [37, 135]], '#c83830', 1);
	rect(context, 23, 137, 6, 2, '#3c2818');

	rect(context, 48, 135, 12, 18, '#3c6c90');
	rect(context, 57, 135, 3, 18, '#28506c');
	for (const y of [140, 146])
		rect(context, 48, y, 12, 1, '#28506c');
	ellipse(context, 54, 135, 6, 2, '#28506c');
	ellipse(context, 54, 135, 5, 1, '#88b8cc');

	for (const x of [283, 318])
		rect(context, x, 112, 2, 42, '#6c4c2c');
	polygon(context, [284, 122, 290, 130, 300, 134, 311, 130, 318, 122, 314, 136, 301, 142, 289, 136], '#d86c3c');
	for (const [from, to] of [[288, 292], [296, 300], [304, 308]])
		rect(context, from, 130, to - from, 8, '#f0d8a0');
	polygon(context, [290, 129, 300, 132, 311, 128, 308, 124, 292, 125], '#4c7c9c');
	rect(context, 286, 121, 6, 6, '#a06c40');
	rect(context, 285, 119, 7, 3, '#e0c878');
	rect(context, 310, 121, 3, 5, '#a06c40');

	track(context, [[296, 154], [302, 139], [308, 154]], '#5c4028', 1);
	ellipse(context, 302, 147, 5, 4, '#28282c');
	rect(context, 297, 144, 11, 1, '#606068');
	rect(context, 300, 143, 4, 1, '#e0c070');
	rect(context, 296, 153, 13, 2, '#4c3420');
}

//somebody from the side or from behind, as tall as size says (1 is 48 pixels), with a sack, a basket or nothing
function paintLocal(context, x, feet, size, { skin = '#9c6840', hair = '#201814', top, bottom, hat, load, dir = 1, skirt }, step) {
	const part = partPainter(context, x, feet, dir, size);
	part(-4 - step, 16, 4, 15, bottom);
	part(1 + step, 16, 4, 15, bottom);
	part(-4 - step, 2, 5, 2, '#3c2818');
	part(1 + step, 2, 5, 2, '#3c2818');
	if (skirt)
		part(-6, 22, 12, 14, bottom);
	part(-5, 37, 10, 19, top);
	part(-5, 37, 2, 19, '#00000030');
	part(-3, 47, 7, 10, skin);
	part(-4, 48, 6, 5, hair);
	part(-4, 48, 2, 8, hair);
	if (hat) {
		part(-4, 51, 8, 4, hat);
		part(-6, 48, 12, 1, hat);
	}

	if (load === 'sack') {
		part(-9, 59, 17, 10, '#b89860');
		part(-9, 51, 17, 2, '#8c7040');
		part(-6, 62, 4, 3, '#b89860');
		part(4, 51, 3, 15, skin);
	} else if (load === 'basket') {
		part(3, 30, 4, 8, skin);
		part(3, 24, 13, 7, '#a87c44');
		part(4, 27, 11, 3, '#d0a460');
	} else
		part(-1 + step, 34, 3, 13, skin);
}

//a few at the huts with what they have got, and others on the way down the street with theirs
function paintLocals(context, time) {
	for (const [offset, look] of [[0, { top: '#c87040', bottom: '#40405c', load: 'sack' }],
		[0.36, { top: '#e0d8c0', bottom: '#5c3c28', load: 'sack', hat: '#d8c070' }],
		[0.7, { top: '#58905c', bottom: '#883c50', load: 'sack', skirt: true }]]) {
		const part = (time / 21000 + offset) % 1,
			[x, y] = pointAt([[141, 152], [134, 132], [146, 110]], part);

		paintLocal(context, x, y, 0.86 - part * 0.56, look, Math.floor(time / 260 + offset * 5) % 2);
	}

	const nod = Math.floor(time / 900) % 2;
	paintLocal(context, 70, 150, 0.84, { top: '#e8e4d8', bottom: '#6c5840', hair: '#d8d8d0', hat: '#c8a860', skin: '#8c5c38' }, 0);
	track(context, [[76, 124], [79, 150]], '#5c4028', 1);
	paintLocal(context, 90, 151, 0.9, { top: '#d04868', bottom: '#384c80', skirt: true, load: 'sack', dir: -1 }, 0);
	paintLocal(context, 104, 153 - nod, 0.58, { top: '#e8c040', bottom: '#3c6480', load: 'basket', dir: -1 }, 0);

	//a wheelbarrow holds more than a sack
	paintLocal(context, 132, 153, 0.9, { top: '#4878a8', bottom: '#4c4438', hat: '#8c3c30', dir: -1 }, 0);
	track(context, [[130, 133], [124, 139], [112, 143]], '#5c4028', 2);
	polygon(context, [110, 138, 125, 138, 122, 147, 113, 147], '#5c7c50');
	rect(context, 110, 138, 15, 1, '#88a878');
	for (const [px, py] of [[113, 137], [118, 136], [122, 137], [116, 133]])
		paintPotato(context, px, py, 3);
	ellipse(context, 112, 150, 3, 3, '#242424');
	rect(context, 121, 146, 1, 7, '#5c4028');
}

//the truck is laid out the right way up, 112 long from its tail to its bumper and 52 high from the ground, and lies rolled over
//on the roof of its cab and the top of its bed, a little aslant
function onTruck([x, y]) {
	const turn = -0.106,
		size = 1.2;

	return [146 + (x * Math.cos(turn) - y * Math.sin(turn)) * size, 101 + (x * Math.sin(turn) + y * Math.cos(turn)) * size];
}

//the truck as it has lain for a week: hens have moved in, and somebody dries his washing on it
function paintTruck(context, time) {
	const part = (flat, color) => {
			const points = [];
			for (let index = 0; index < flat.length; index += 2)
				points.push(...onTruck([flat[index], flat[index + 1]]));
			polygon(context, points, color);
		},
		box = (x, y, wide, tall, color) => part([x, y, x + wide, y, x + wide, y + tall, x, y + tall], color),
		line = (points, color, size) => track(context, points.map(onTruck), color, size);

	ellipse(context, 212, 154, 68, 4, '#4c342470');

	//the bed with its wooden sides; the load has run out between the boards
	box(1, 20, 60, 24, '#2c2018');
	for (const [x, y] of [[150, 148], [158, 146], [167, 148], [176, 146], [186, 148], [195, 147], [204, 148], [162, 139], [181, 139], [171, 141]])
		paintPotato(context, x, y, 4);
	for (const y of [21, 28, 35, 41]) {
		box(0, y, 62, 4, '#c08c48');
		box(0, y, 62, 1, '#e0b470');
	}

	for (const x of [0, 19, 39, 59])
		box(x, 18, 3, 27, '#8c5c2c');
	box(0, 16, 62, 4, '#6c4824');

	//the cab: a door with its window, the windscreen and the roof it lies on
	part([64, 14, 87, 14, 88, 33, 84, 49, 80, 52, 67, 52, 64, 49], '#2c6cb4');
	part([64, 14, 66, 14, 66, 52, 64, 49], '#1c4c88');
	box(64, 29, 24, 3, '#f0ecdc');
	part([67, 34, 80, 34, 80, 47, 67, 47], '#1c3448');
	part([68, 35, 79, 35, 79, 46, 68, 46], '#9cc8d4');
	part([82, 34, 88, 34, 84, 47, 82, 47], '#c4e4ec');
	line([[70, 35], [74, 40], [71, 46]], '#f8fcfc', 1);
	line([[74, 40], [79, 42]], '#f8fcfc', 1);
	line([[81, 16], [81, 48]], '#1c4c88', 1);
	line([[67, 16], [67, 33]], '#1c4c88', 1);
	box(76, 26, 4, 1, '#f0f0e8');
	part([64, 49, 84, 49, 80, 52, 67, 52], '#f0ecdc');

	//the bonnet with the mudguard, the lamp, the grille and the bumper
	part([87, 14, 109, 14, 110, 29, 106, 33, 87, 34], '#2c6cb4');
	part([87, 31, 108, 30, 106, 33, 87, 34], '#5c98d4');
	part([80, 14, 83, 22, 89, 25, 96, 25, 102, 22, 105, 14], '#1c4c88');
	for (const y of [17, 20, 23])
		box(107, y, 4, 1, '#d8dce0');
	box(90, 28, 10, 1, '#1c4c88');
	box(104, 10, 9, 5, '#d8dce0');
	box(104, 10, 9, 1, '#8c9094');
	const lamp = onTruck([109, 27]).map(Math.round);
	ellipse(context, lamp[0], lamp[1], 4, 4, '#d8dce0');
	ellipse(context, lamp[0], lamp[1], 3, 3, '#fcf0a8');

	//the frame with what is never seen from the street: the tank, the shaft and the pipe
	box(0, 12, 108, 4, '#34302c');
	box(44, 8, 14, 6, '#8c8880');
	box(44, 8, 14, 1, '#c0bcb0');
	line([[36, 10], [92, 10]], '#706860', 2);
	line([[62, 12], [66, 6], [78, 6]], '#a08468', 2);

	for (const [x, turn] of [[13, 0.4], [35, 1.1], [93, time / 1900]]) {
		const [wheelX, wheelY] = onTruck([x, 10]).map(Math.round);
		paintWheel(context, wheelX, wheelY, turn);
	}

	//the washing from the bumper to the roof of the hut
	const wind = Math.round(Math.sin(time / 700));
	track(context, [[281, 99], [299, 97], [319, 86]], '#e8e0c8', 1);
	polygon(context, [288, 98, 296, 97, 296 + wind, 108, 288 + wind, 109], '#f0ece0');
	polygon(context, [302, 96, 309, 92, 309 + wind, 104, 302 + wind, 107], '#d04c40');

	//the hen at home between the back wheels
	track(context, [[172, 100], [186, 99]], '#c8a458', 2);
	paintHen(context, 178, 99, '#f0ece0', time % 5000 < 400 ? 1 : 0, false);

	//a burst sack at the tail, and grass that has had a week to grow
	polygon(context, [143, 155, 139, 148, 143, 142, 148, 141, 152, 146, 150, 155], '#d8bc84');
	polygon(context, [143, 142, 148, 141, 147, 146], '#2c2418');
	for (const x of [156, 192, 222, 236])
		paintGrass(context, [x, 155], 5 + x % 3);

	//the dog has the shade under the bonnet
	const breath = Math.round(Math.sin(time / 1000) * 0.5 + 0.5);
	ellipse(context, 260, 151, 8, 3 + breath, '#e8dcc0');
	ellipse(context, 258, 150, 3, 2, '#8c5c34');
	rect(context, 266, 148, 6, 5, '#e8dcc0');
	rect(context, 271, 150, 3, 3, '#e8dcc0');
	rect(context, 273, 150, 1, 1, '#202020');
	rect(context, 266, 148, 2, 5, '#8c5c34');
	rect(context, 269, 150, 2, 1, '#302014');
	track(context, [[253, 152], [249, 153], [247, 151]], '#e8dcc0', 2);
}

function paintWheel(context, x, y, turn) {
	ellipse(context, x, y, 12, 12, '#1c1c1c');
	ellipse(context, x, y, 10, 10, '#343434');
	ellipse(context, x, y, 6, 6, '#c8c4b8');
	ellipse(context, x, y, 2, 2, '#54504c');
	for (let nut = 0; nut < 5; nut++) {
		const angle = turn + nut * Math.PI * 2 / 5;
		rect(context, Math.round(x + Math.cos(angle) * 4), Math.round(y + Math.sin(angle) * 4), 1, 1, '#302c28');
		rect(context, Math.round(x + Math.cos(angle) * 11), Math.round(y + Math.sin(angle) * 11), 1, 1, '#54504c');
	}
}

//a hen with its feet at the given place, its head down when it pecks
function paintHen(context, x, y, color, pecks, legs = true) {
	ellipse(context, x, y - 4, 4, 3, color);
	polygon(context, [x - 3, y - 5, x - 7, y - 9, x - 4, y - 3], color);
	const [headX, headY] = pecks ? [x + 5, y - 2] : [x + 3, y - 9];
	rect(context, headX, headY, 3, 3, color);
	rect(context, headX + 3, headY + 1, 1, 1, '#e8a030');
	rect(context, headX, headY - 1, 2, 1, '#d83028');
	rect(context, headX + 1, headY, 1, 1, '#202020');
	if (legs) {
		rect(context, x - 1, y - 1, 1, 2, '#e8a030');
		rect(context, x + 1, y - 1, 1, 2, '#e8a030');
	}
}

function paintHens(context, time) {
	for (const [index, [x, y, color]] of [[34, 158, '#b86030'], [252, 163, '#f0ece0'], [282, 168, '#483830']].entries())
		paintHen(context, x + Math.round(Math.sin(time / 2300 + index * 2) * 4), y, color, Math.floor(time / 300 + index * 3) % 7 < 2);
}

function paintLife(context, time) {
	for (const [line, colors] of washing) {
		track(context, line, '#5c4c38', 1);
		for (const [index, color] of colors.entries()) {
			const [x, y] = pointAt(line, (index + 0.7) / (colors.length + 0.4)),
				size = line === washing[0][0] ? 1 : 0.6,
				wind = Math.sin(time / 600 + index) * 1.5;

			polygon(context, [x - 4 * size, y, x + 4 * size, y, x + 4 * size + wind, y + 11 * size,
				x - 4 * size + wind, y + (10 + index % 3) * size], color);
		}
	}

	//the fire under the pot, and the smell of potatoes
	for (const x of [298, 302, 305])
		rect(context, x, 151 - Math.floor(time / 130 + x) % 3, 2, 3 + Math.floor(time / 130 + x) % 3, x === 302 ? '#f8d848' : '#f08030');
	for (let puff = 0; puff < 4; puff++) {
		const rise = (time / 3600 + puff / 4) % 1;
		ellipse(context, Math.round(302 + Math.sin(rise * 5 + puff) * 4), Math.round(140 - rise * 46),
			Math.round(1 + rise * 4), Math.round(1 + rise * 2),
			rise < 0.5 ? '#f0f0f058' : '#f0f0f02c');
	}
}
