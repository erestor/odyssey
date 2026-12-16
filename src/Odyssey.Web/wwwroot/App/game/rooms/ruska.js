import { dither, ellipse, gradient, polygon, rect, seeded } from '../../engine/paint.js';
import { paintFigure, paintOn, smallLettering } from '../view.js';
import { pointAt, track } from '../maps.js';

//the place on the screen of a point of the street, in metres: to the right of where the street vanishes, away from the camera and up
const eye = 3.5,
	horizon = 100,
	at = (x, z, up = 0) => [190 + 170 * x / z, horizon + 170 * (eye - up) / z];

//Ruská is seen from Slovanské náměstí, laid out as in Brno: the park with its round corner is on the left, the road along the park leaves
//to the left at a right angle, and another street to the right, where the corner stands nearer. A row of houses is a surface in metres
//along and up: the fronts face the square, and the sides run down the street, where along is the distance
const leftFront = (along, up = 0) => at(along - 16.5, 24, up),
	rightFront = (along, up = 0) => at(along + 4, 16.5, up),
	leftSide = (along, up = 0) => at(-6.5, along, up),
	rightSide = (along, up = 0) => at(4, along, up);

//the kerbs: round the corner on the left, round the one on the right, and round the wide pavement along the park, where people stand.
//The park itself ends in a round corner of its own, given by how far inside its edge it is
const leftKerb = [[-30, 22], [-8.5, 22], [-6.6, 22.4], [-5.4, 23.6], [-5, 25.5], [-5, 120]],
	rightKerb = [[2.2, 120], [2.2, 15.6], [2.5, 14], [3.2, 12.9], [4.6, 12.3], [16, 12.3]],
	quarter = (x, z, radius) => [90, 80, 70, 60, 50, 40, 30, 20, 10, 0].map(angle =>
		[x + radius * Math.cos(angle * Math.PI / 180), z + radius * Math.sin(angle * Math.PI / 180)]),
	parkKerb = [[-30, 14.5], ...quarter(-6.5, 9.5, 5), [-1.5, 5]],
	parkEdge = inside => [[-30, 14.5 - inside], ...quarter(-13.5, 8.5, 6 - inside), [-7.5 - inside, 5]];

//the zebra crossings, each given by the two ends of its first stripe and of its last one: over the road along the park,
//and over the one that runs on into Ruská
const zebras = [
	[[-9.5, 15], [-6.5, 15], [-9.5, 21.6], [-6.5, 21.6]],
	[[-1.9, 11.8], [-3, 13.4], [2.6, 13.4], [1.8, 15.4]]
];

//Ruská, where Ted Johnson walks around all day
export default {
	name: 'Ruská',
	music: 'brno',
	background: paintBackground,
	//the pavements, joined only by the zebra crossings
	walkArea: [
		0, 199, 0, 180, 14, 174, 44, 160, 47, 151, 44, 146, 62, 142, 79, 141, 117, 127, 117, 125, 142, 125, 140, 127, 114, 141, 138, 143, 149, 145,
		214, 139, 216, 137, 256, 137, 256, 147, 240, 147, 227, 145, 160, 150, 163, 162, 147, 199
	],
	scaling: { top: 125, topScale: 0.3, bottom: 199, bottomScale: 1.05 },
	entries: {
		map: { x: 30, y: 186, dir: 'E' }
	},
	//Ted walks here, except while he is on the way to Silver's with Marinel
	onEnter: g => {
		const ted = g.actor('ted');
		ted.room = g.flag('tedComing') && !g.flag('knowsDolphine') ? null : 'ruska';
	},
	objects: [
		{
			id: 'map',
			name: 'Brno',
			polygon: [0, 178, 14, 172, 14, 199, 0, 199],
			walkTo: { x: 8, y: 188, dir: 'W' },
			exit: { room: 'brnoMap' }
		},
		//everything of the roadway nearer than the crossing; a click walks to the kerb, as the road is no place to walk
		{
			id: 'road',
			name: 'Road',
			polygon: [149, 199, 165, 162, 162, 152, 227, 147, 240, 150, 320, 150, 320, 199],
			look: g => g.say('A busy road. There are two zebra crossings, and the drivers stop at neither unless somebody stands on it.'),
			interact: stepOnRoad
		},
		{
			id: 'life',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'traffic',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 3,
			draw: paintTraffic
		},
		{
			id: 'bus',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 200,
			visible: g => !!g.flag('ruskaBus'),
			draw: (context, time, g) => paintBus(context, time - g.flag('ruskaBus').since, g.flag('ruskaBus'))
		},
		{
			id: 'sign',
			name: 'Road sign',
			x: 214,
			y: 101,
			width: 13,
			height: 37,
			walkTo: { x: 226, y: 143, dir: 'N' },
			look: g => g.say('A one-way street. It leads away from the square and says nothing about coming back.')
		},
		{
			id: 'houses',
			name: 'House fronts',
			polygon: [0, 58, 144, 58, 186, 86, 186, 107, 144, 125, 90, 132, 0, 132],
			look: g => g.say('Grey house fronts. Somebody painted one of them pink, then gave up halfway.')
		}
	]
};

//the first step off the kerb is stopped by a bus that just misses Marinel, the second one ends under the next
async function stepOnRoad(g) {
	if (!g.flag('warnedRoad')) {
		g.setFlag('warnedRoad');
		await g.cutscene(async () => {
			g.sound('busHorn');
			g.setFlag('ruskaBus', { since: g.time });
			await g.wait(2600);
			g.setFlag('ruskaBus', null);
			await g.say('That was close! The buses here don\'t brake for anybody.');
			await g.say('One more step and I\'m dead. I\'d better use the zebra crossing.');
		});
		return;
	}

	await g.cutscene(async () => {
		const [x, y] = at(0.6, 8.4).map(Math.round);
		await g.say('It\'s only a few steps. What could happen?');
		//straight over the kerb, where the walk area would not let him go
		g.player.walk([{ x, y }]);
		await g.wait(1000);
		g.sound('busHorn');
		g.setFlag('ruskaBus', { since: g.time, stops: true, x, y });
		await g.wait(500);
		g.sound('thud');
		g.player.visible = false;
		await g.wait(1800);
		if (g.actor('ted').room === 'ruska') {
			g.face('E', 'ted');
			await g.say('ted', 'In a LucasArts game the bus would have missed.');
		}

		await g.gameOver('Marinel Smith crossed the road ten metres from a zebra crossing. The bus was on time, for once.');
	});
}

function paintBackground(context, width, height) {
	const random = seeded(13);

	//an overcast autumn sky, and over the far end of the street the trees and the chimney of the engineering works in the haze
	gradient(context, 0, 0, width, 110, ['#8a94a4', '#a4acb8', '#c4c8ca']);
	for (const [x, y, half] of [[96, 18, 50], [176, 34, 34], [130, 42, 24]])
		ellipse(context, x, y, half, 4, '#b4bac4', '#a4acb8', 0.5);

	rect(context, 188, 72, 3, 34, '#a09a9c');
	rect(context, 188, 74, 3, 2, '#b8b4b4');
	ellipse(context, 190, 101, 12, 7, '#8a9080', '#9a9a8a', 0.5);

	//the roadway of setts round the park and into the street, with its patches, joints and puddles
	dither(context, 0, 104, width, height - 104, '#6e6c6a', '#625f5e', 0.4);
	for (let z = 5.8; z < 40; z *= 1.028) {
		const [, y] = at(0, z),
			gap = 170 * 0.22 / z;

		if (gap < 1.6)
			break;

		for (let x = random() * gap; x < width; x += gap * (0.8 + random() * 0.5))
			rect(context, Math.round(x), Math.round(y), Math.max(1, Math.round(gap * 0.55)), 1, random() < 0.5 ? '#7e7c78' : '#565452');
	}

	for (const [x, y, wide, tall] of [[246, 184, 24, 4], [284, 166, 16, 3], [186, 158, 9, 2]]) {
		ellipse(context, x, y, wide, tall, '#848c98', '#767c86', 0.4);
		rect(context, x - Math.round(wide / 2), y - 1, wide, 1, '#a4acb8');
	}

	ellipse(context, 196, 176, 10, 4, '#4a4846');
	ellipse(context, 196, 176, 8, 3, '#5e5c5a', '#4a4846', 0.5);
	zebras.forEach(zebra => paintZebra(context, ...zebra));

	//the pavements with their kerbs
	paintPavement(context, [...leftKerb, [-6.5, 120], [-6.5, 24], [-30, 24]], leftKerb);
	paintPavement(context, [...rightKerb, [16, 16.5], [4, 16.5], [4, 120]], rightKerb);

	//down the street on the left the terraced houses go on, and apartment houses under dark roofs rise after them; on the right apartment
	//houses under red roofs follow the dark one at the corner, one of them with a gable. The farthest come first
	paintHouse(context, leftSide, 86, 120, { wall: '#a8a8a4', shade: '#9c9e9c', roof: '#86888a', floors: 2, columns: 4 });
	paintHouse(context, leftSide, 72, 86, { wall: '#a4a49a', shade: '#989a92', roof: '#6a6a6e', floors: 4, columns: 3 });
	paintHouse(context, leftSide, 58, 72, { wall: '#b4a888', shade: '#a69a7c', roof: '#5e5c60', floors: 4, columns: 3 });
	paintHouse(context, leftSide, 45, 58, { wall: '#9ca490', shade: '#8e9684', roof: '#545258', floors: 4, columns: 4, lit: 5 });
	paintHouse(context, leftSide, 37.5, 45, { wall: '#b89c80', shade: '#a88c70', roof: '#7a5448', floors: 2, columns: 2 });
	paintHouse(context, leftSide, 30.5, 37.5, { wall: '#b4b0a4', shade: '#a4a094', roof: '#7a5044', floors: 2, columns: 2, lit: 3 });
	paintHouse(context, leftSide, 24, 30.5, { wall: '#c0ac78', shade: '#b09c6a', roof: '#9a5238', floors: 2, columns: 2 });
	paintHouse(context, rightSide, 66, 120, { wall: '#9a9c9a', shade: '#8e908e', roof: '#7a7c7e', floors: 3, columns: 6 });
	paintHouse(context, rightSide, 44, 66, { wall: '#a89c84', shade: '#988c76', roof: '#8e4438', floors: 3, columns: 5, rise: 2.4 });
	paintHouse(context, rightSide, 36, 44, { wall: '#a49080', shade: '#948070', roof: '#8e4438', floors: 3, columns: 2 });
	polygon(context, [...rightSide(36, 9.9), ...rightSide(40, 13.6), ...rightSide(44, 9.9)], '#a49080');
	paintHouse(context, rightSide, 27, 36, { wall: '#a8a890', shade: '#989880', roof: '#a05a3c', floors: 3, columns: 3, rise: 2.4 });
	paintHouse(context, rightSide, 16.5, 27, { wall: '#968e78', shade: '#88806c', roof: '#4e4a50', floors: 4, columns: 4, door: -1, lit: 9, rise: 0.9 });
	for (const [x, z, tall] of [[-5.6, 52, 5], [3.3, 46, 5], [-5.6, 39, 5]])
		paintStreetTree(context, x, z, tall);

	//facing the square: the long row along the park with the house somebody began to paint pink at its end, and the apartment house
	paintHouse(context, leftFront, -13, 0, { wall: '#b8b08c', shade: '#a8a07e', roof: '#a85c3c', floors: 2, columns: 6, door: 4, lit: 9 });
	paintHouse(context, leftFront, 0, 10, { wall: '#a8a498', shade: '#98948a', roof: '#a25638', floors: 2, columns: 5, door: 3, lit: 7 });
	paintPink(context);
	paintHouse(context, rightFront, 0, 10, { wall: '#bcb294', shade: '#aca286', roof: '#4e4a50', floors: 4, columns: 5, door: 2, lit: 11, rise: 0.9 });
	paintStucco(context);
	paintCorner(context);
	paintPark(context);

	//leaves blown into the gutters
	for (let leaf = 0; leaf < 90; leaf++) {
		const [x, y] = pointAt([parkKerb, leftKerb.slice(0, 5), rightKerb.slice(1)][leaf % 3].map(([right, away]) => at(right, away)), random());
		rect(context, Math.round(x + random() * 6 - 3), Math.round(y + random() * 4), 2, 1, leaf % 4 ? '#c87a30' : '#a05a28');
	}

	for (let leaf = 0; leaf < 24; leaf++)
		rect(context, Math.floor(random() * width), Math.floor(164 + random() * 34), 2, 1, leaf % 2 ? '#b87a38' : '#8a5a30');
}

//a pavement of small stones over the given ground, with the kerb along one edge of it
function paintPavement(context, ground, kerb) {
	polygon(context, ground.flatMap(([x, z]) => at(x, z)), '#9a968c', '#8a867c', 0.35);
	const edge = kerb.map(([x, z]) => at(x, z));
	track(context, edge.map(([x, y]) => [x, y + 1]), '#4e4c4a', 1);
	track(context, edge, '#b8b4a8', 1);
}

//a zebra crossing between its first and its last stripe, each given by two ends
function paintZebra(context, from1, from2, to1, to2) {
	const between = (a, b, part) => at(a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part);
	for (let stripe = 0; stripe < 7; stripe++) {
		const start = stripe / 6.5,
			end = (stripe + 0.5) / 6.5;

		polygon(context, [
			...between(from1, to1, start), ...between(from2, to2, start), ...between(from2, to2, end), ...between(from1, to1, end)
		], '#dcdad0', '#c0beb4', 0.25);
	}
}

//the corner of the park: its wide pavement of slabs, the lawn behind the clipped hedge, and a lime tree turning yellow
function paintPark(context) {
	const random = seeded(17),
		hedge = parkEdge(1.4),
		high = 1.1;

	paintPavement(context, [...parkKerb, [-30, 5]], parkKerb);
	for (let z = 5.4; z < 14.2; z += 0.8) {
		const end = z < 9.5 ? -1.6 : -6.6 + Math.sqrt(25 - (z - 9.5) ** 2);
		track(context, [at(-16, z), at(end, z)], '#7e7a70', 1);
	}

	for (let x = -14; x < -1.6; x += 0.8)
		track(context, [at(x, 5), at(x, x < -6.5 ? 14.4 : 9.4 + Math.sqrt(25 - (x + 6.5) ** 2))], '#7e7a70', 1);

	polygon(context, [...parkEdge(2.2), [-30, 5]].flatMap(([x, z]) => at(x, z, high * 0.6)), '#6a8a48', '#5a7a3c', 0.4);
	rect(context, 18, 66, 5, 84, '#4a3a2a');
	rect(context, 21, 66, 1, 84, '#5e4c38');
	for (const [x, y, wide, tall] of [[20, 44, 30, 22], [2, 58, 22, 18], [38, 60, 20, 14], [16, 26, 20, 14]])
		ellipse(context, x, y, wide, tall, '#b8862e', '#8a7a34', 0.4);

	for (let leaf = 0; leaf < 150; leaf++) {
		const angle = random() * Math.PI * 2,
			far = Math.sqrt(random());

		rect(context, Math.round(18 + Math.cos(angle) * far * 34), Math.round(46 + Math.sin(angle) * far * 28), 3, 1, leaf % 3 ? '#d8a840' : '#6e6a2c');
	}

	for (let i = 1; i < hedge.length; i++) {
		const [[x1, z1], [x2, z2]] = [hedge[i - 1], hedge[i]];
		polygon(context, [...at(x1, z1), ...at(x2, z2), ...at(x2, z2, high), ...at(x1, z1, high)], '#3e5a2c', '#2e4622', 0.45);
	}

	const inner = parkEdge(2.2).reverse();
	polygon(context, [...hedge, ...inner].flatMap(([x, z]) => at(x, z, high)), '#5c7c3c', '#74883c', 0.35);
}

//a small tree in the strip along the pavement
function paintStreetTree(context, x, z, tall) {
	const [foot, ground] = at(x, z).map(Math.round),
		size = Math.round(170 * tall / z / 3),
		top = Math.round(at(x, z, tall)[1]);

	rect(context, foot, top + size, 1, ground - top - size, '#4a3a2a');
	ellipse(context, foot, top + size, Math.round(size * 0.8), size, '#a8843a', '#6e7a3a', 0.45);
}

//a house: its stone base, plaster, bands between the floors, cornice and roof, and the windows in as many columns.
//lit is the number of the window with a light, door the column that has the house door instead of a window
function paintHouse(context, surface, from, to, { wall, shade, roof, floors, columns, door = 0, lit = -1, rise = 2.2 }) {
	const paint = (a, b, low, high, color, ditherColor, amount) => paintOn(context, surface, a, b, low, high, color, ditherColor, amount),
		storey = floors > 2 ? 3.1 : 3.3,
		top = floors * storey + 0.6,
		column = (to - from) / columns;

	//two chimneys behind the roof
	for (const along of [0.2, 0.75])
		paint(from + (to - from) * along, from + (to - from) * along + 0.7, top, top + rise + 0.9, '#7a5a50');

	paint(from, to, top, top + rise, roof);
	if (floors === 2) {
		for (let row = 0.4; row < rise; row += 0.45)
			paint(from, to, top + row, top + row + 0.07, '#5e3830');
	}

	paint(from, to, 0, top, wall, shade, 0.35);
	paint(from, to, 0, 0.7, '#86807a', '#78726c', 0.3);
	for (let floor = 1; floor < floors; floor++)
		paint(from, to, floor * storey + 0.35, floor * storey + 0.5, shade);

	paint(from, to, top - 0.4, top, '#d4ccb8');
	paint(from, to, top - 0.5, top - 0.4, '#7a766c');
	paint(to - 0.1, to, 0, top, '#6a6e6a');
	for (let floor = 0; floor < floors; floor++) {
		for (let index = 0; index < columns; index++) {
			const middle = from + (index + 0.5) * column,
				half = Math.min(0.55, column * 0.28),
				sill = floor * storey + 1.3;

			if (floor === 0 && index === door)
				paintDoor(paint, middle, Math.min(0.75, column * 0.36));
			else
				paintWindow(paint, middle, half, sill, floor * columns + index === lit ? '#f0d890' : '#465470');
		}
	}
}

//a window in its surround with curtains, a frame and a sill
function paintWindow(paint, middle, half, sill, glass) {
	paint(middle - half - 0.15, middle + half + 0.15, sill - 0.05, sill + 1.8, '#d8d0bc');
	paint(middle - half - 0.2, middle + half + 0.2, sill - 0.18, sill - 0.02, '#8e8a80');
	paint(middle - half, middle + half, sill, sill + 1.65, glass);
	paint(middle - half, middle - half * 0.55, sill, sill + 1.1, '#a4acb8');
	paint(middle + half * 0.55, middle + half, sill, sill + 1.1, '#a4acb8');
	paint(middle - 0.05, middle + 0.05, sill, sill + 1.15, '#e4dcc8');
	paint(middle - half, middle + half, sill + 1.1, sill + 1.2, '#e4dcc8');
}

//a house door with its fanlight, panels, handle and step
function paintDoor(paint, middle, half) {
	paint(middle - half - 0.2, middle + half + 0.2, 0, 3, '#d8d0bc');
	paint(middle - half, middle + half, 0.15, 2.75, '#4e3420');
	paint(middle - half * 0.85, middle + half * 0.85, 2.3, 2.65, '#6a7a96');
	paint(middle - half * 0.75, middle - half * 0.15, 1.25, 2.05, '#6a4a30');
	paint(middle + half * 0.15, middle + half * 0.75, 1.25, 2.05, '#6a4a30');
	paint(middle - half * 0.75, middle - half * 0.15, 0.35, 1.05, '#6a4a30');
	paint(middle + half * 0.15, middle + half * 0.75, 0.35, 1.05, '#6a4a30');
	paint(middle - 0.04, middle + 0.04, 0.15, 2.25, '#2e1e12');
	paint(middle + 0.08, middle + 0.2, 1.1, 1.2, '#c8a848');
	paint(middle - half - 0.3, middle + half + 0.3, 0, 0.15, '#b4b0a4');
}

//the pink that covers half of the house on the corner, put on in strokes of a roller between the windows and ending in the middle of the wall,
//and what was left there: a ladder and a pot of paint
function paintPink(context) {
	const random = seeded(8),
		pink = (from, to, low, high) => paintOn(context, leftFront, from, to, low, high, '#d0929c', '#c4848e', 0.3);

	for (const [low, high] of [[0.7, 1], [3.15, 3.6], [3.85, 4.35], [6.45, 6.65]]) {
		for (let y = low; y < high; y += 0.15)
			pink(0, 5.1 + random() * 0.9, y, Math.min(high, y + 0.16));
	}

	for (let index = 0; index < 3; index++) {
		const from = index ? index * 2 - 0.2 : 0,
			to = index * 2 + 0.2;

		pink(from, to, 1, 3.16);
		pink(from, to, 4.3, 6.5);
	}

	pink(5.8, 5.95, 1, 2.2);
	for (const along of [5, 5.45])
		polygon(context, [...leftFront(along, 0), ...leftFront(along + 0.1, 0), ...leftFront(along + 0.5, 4.6), ...leftFront(along + 0.4, 4.6)], '#8a6a3a');

	for (let rung = 0.4; rung < 4.5; rung += 0.42)
		paintOn(context, leftFront, 5 + rung * 0.09, 5.55 + rung * 0.09, rung, rung + 0.09, '#a8844a');

	const [x, y] = leftFront(4.5);
	rect(context, Math.round(x), Math.round(y) - 3, 5, 5, '#9a9ca4');
	rect(context, Math.round(x), Math.round(y) - 4, 5, 1, '#d0929c');
	rect(context, Math.round(x) + 1, Math.round(y) - 1, 1, 3, '#d0929c');
}

//the ornament of the apartment house, from the years before the Great War: grooves in the ground floor, a band of squares under the cornice,
//an oriel over the door and wreaths beside it
function paintStucco(context) {
	const paint = (from, to, low, high, color, ditherColor, amount) =>
		paintOn(context, rightFront, from, to, low, high, color, ditherColor, amount);

	for (const [from, to] of [[0, 0.25], [1.75, 2.25], [3.75, 4], [6, 6.25], [7.75, 8.25], [9.75, 10]]) {
		for (let y = 1; y < 3.2; y += 0.5)
			paint(from, to, y, y + 0.1, '#948a70');
	}

	for (let along = 0.2; along < 10; along += 0.5)
		paint(along, along + 0.22, 11.95, 12.25, '#6e7a68');

	paint(3.9, 6.1, 3.5, 11.9, '#c8bea2', '#bcb294', 0.3);
	paint(3.9, 4.02, 3.5, 11.9, '#8e8670');
	paint(5.98, 6.1, 3.5, 11.9, '#8e8670');
	paint(4.1, 5.9, 3.2, 3.5, '#8e8670');
	paint(3.8, 6.2, 11.8, 12.1, '#d8d0bc');
	for (let floor = 1; floor < 4; floor++) {
		paintWindow(paint, 4.55, 0.33, floor * 3.1 + 1.3, '#465470');
		paintWindow(paint, 5.45, 0.33, floor * 3.1 + 1.3, floor === 2 ? '#f0d890' : '#465470');
		paint(4.2, 5.8, floor * 3.1 + 0.6, floor * 3.1 + 0.95, '#a89e80');
		for (const along of [4.35, 4.85, 5.35])
			paint(along, along + 0.28, floor * 3.1 + 0.68, floor * 3.1 + 0.88, '#6e7a68');
	}

	for (const along of [2, 8]) {
		const [x, y] = rightFront(along, 10.4);
		ellipse(context, Math.round(x), Math.round(y), 3, 3, '#d8d0bc');
		ellipse(context, Math.round(x), Math.round(y), 1, 1, '#8e8670');
	}

	//plaster that fell off and left the bricks bare, a duvet airing on a sill
	for (const [from, to, low, high] of [[8.1, 8.9, 0.8, 1.05], [0.05, 0.3, 4, 5.2], [7.8, 8.15, 6.7, 7.2]])
		paint(from, to, low, high, '#a0684e', '#8a5640', 0.4);

	paint(6.5, 7.5, 6.95, 7.6, '#e8e8f0');
	paint(6.5, 7.5, 7.15, 7.25, '#a8b8d8');
}

//what stands at the corner: the plate with the name of the street, the sign of the one-way street, a lamp, the dustbins
//and the cars, one by the square and the others along both kerbs of the street
function paintCorner(context) {
	rect(context, 118, 92, 23, 9, '#e8e8e0');
	rect(context, 119, 93, 21, 7, '#2a4a8a');
	smallLettering(context, 'RUSKA', 120, 94, '#f0f0f0');
	rect(context, 138, 93, 1, 1, '#f0f0f0');

	for (const [x, z, color] of [[1.3, 52, '#8a8a7a'], [-4.1, 48, '#7a3a3a'], [1.3, 40, '#5a7a9a'], [-4.1, 37, '#c0bca8'], [1.3, 29, '#b0542c']])
		paintCar(context, x, z, color);

	//the sign, a white arrow on blue
	rect(context, 220, 109, 1, 28, '#8a8e92');
	rect(context, 215, 101, 11, 11, '#e8e8e8');
	rect(context, 216, 102, 9, 9, '#2050a8');
	rect(context, 220, 104, 1, 6, '#f0f0f0');
	rect(context, 219, 104, 3, 1, '#f0f0f0');
	rect(context, 218, 105, 5, 1, '#f0f0f0');

	//the lamp on its arm over the road along the park
	rect(context, 146, 76, 1, 50, '#4a524e');
	rect(context, 145, 121, 3, 5, '#3a423e');
	rect(context, 138, 75, 9, 1, '#4a524e');
	rect(context, 134, 75, 5, 2, '#5a625e');
	rect(context, 134, 77, 4, 1, '#e8e4c8');

	for (const x of [298, 306]) {
		rect(context, x, 129, 7, 10, '#6a7270');
		rect(context, x - 1, 128, 9, 2, '#8a9290');
		rect(context, x + 2, 131, 1, 7, '#565e5c');
	}

	paintTrabant(context, 264, 155);
}

//a car in the street, seen from behind
function paintCar(context, x, z, color) {
	const [left, foot] = at(x - 0.8, z).map(Math.round),
		scale = 170 / z,
		wide = Math.round(1.6 * scale),
		tall = Math.round(1.4 * scale),
		half = Math.round(tall / 2);

	rect(context, left + 1, foot - tall, wide - 2, half, color);
	rect(context, left + 2, foot - tall + 1, wide - 4, half - 1, '#3a465a');
	rect(context, left, foot - tall + half, wide, tall - half - 1, color);
	rect(context, left, foot - 2, 2, 2, '#1a1a1a');
	rect(context, left + wide - 2, foot - 2, 2, 2, '#1a1a1a');
	rect(context, left, foot - tall + half + 1, 2, 1, '#d02020');
	rect(context, left + wide - 2, foot - tall + half + 1, 2, 1, '#d02020');
}

//the Trabant on the square, from its side
function paintTrabant(context, x, foot) {
	rect(context, x - 1, foot - 1, 42, 2, '#4a4846');
	polygon(context, [x + 9, foot - 11, x + 13, foot - 18, x + 28, foot - 18, x + 33, foot - 11], '#c8d0b8');
	polygon(context, [x + 11, foot - 11, x + 14, foot - 16, x + 20, foot - 16, x + 20, foot - 11], '#3a465a');
	polygon(context, [x + 22, foot - 11, x + 22, foot - 16, x + 27, foot - 16, x + 31, foot - 11], '#3a465a');
	rect(context, x + 1, foot - 11, 38, 8, '#a8b898');
	rect(context, x, foot - 9, 40, 5, '#a8b898');
	rect(context, x + 1, foot - 7, 38, 1, '#c8d0b8');
	rect(context, x, foot - 4, 40, 1, '#8a8e92');
	rect(context, x + 21, foot - 11, 1, 7, '#8a9a7a');
	rect(context, x + 17, foot - 9, 2, 1, '#e0e0e0');
	rect(context, x, foot - 9, 1, 2, '#f0e8c0');
	rect(context, x + 39, foot - 9, 1, 2, '#d02020');
	for (const wheel of [x + 7, x + 32]) {
		ellipse(context, wheel, foot - 2, 4, 4, '#1a1a1a');
		ellipse(context, wheel, foot - 2, 2, 2, '#b0b4b8');
	}
}

//where what drives down into Ruská is across it at a distance: off the middle of the near road and between the parked cars
function lane(z) {
	return 1.2 - 2.6 * Math.min(1, Math.max(0, (z - 9) / 12));
}

//cars that pass from behind the camera over the crossing and away down the one-way street. They are not seen near while somebody crosses
function paintTraffic(context, time, g) {
	const passing = time % 17000,
		z = 3.6 * Math.exp(passing / 900),
		{ x, y } = g.player,
		crossing = x > 160 && x < 228 && y < 152;

	if (z < 110 && (z > 17 || !crossing))
		paintCar(context, lane(z), z, ['#4a6a4a', '#c8c4b4', '#3a4a7a'][Math.floor(time / 17000) % 3]);
}

//the bus from behind, since it came past the camera: it drives away down the street, or stops over whoever stood in its way,
//of whom only the shoes are left
function paintBus(context, elapsed, { stops, x, y }) {
	const z = Math.min(0.7 * Math.exp(Math.max(0, elapsed) / 600), stops ? 10 : 200),
		middle = lane(z),
		box = (from, to, low, high, color) => {
			const [left, top] = at(middle + from, z, high).map(Math.round),
				[right, bottom] = at(middle + to, z, low).map(Math.round);

			rect(context, left, top, Math.max(1, right - left), Math.max(1, bottom - top), color);
		};

	box(-1.2, 1.2, 0, 0.15, '#3a3836');
	box(-1.1, -0.7, 0, 0.5, '#161616');
	box(0.7, 1.1, 0, 0.5, '#161616');
	box(-1.25, 1.25, 0.35, 3, '#b82820');
	box(-1.15, 1.15, 3, 3.1, '#8a1c18');
	box(-1.25, 1.25, 1.35, 1.65, '#e8dcc0');
	box(-1.05, 1.05, 1.75, 2.6, '#2e3a4e');
	box(-0.9, -0.2, 2.2, 2.5, '#5a6c88');
	box(-0.7, 0.7, 0.65, 1.2, '#7a1a16');
	for (const slat of [0.75, 0.92, 1.09])
		box(-0.65, 0.65, slat, slat + 0.06, '#3a0e0c');

	box(-1.2, -0.9, 0.75, 1.15, stops ? '#ff5040' : '#d03020');
	box(0.9, 1.2, 0.75, 1.15, stops ? '#ff5040' : '#d03020');
	box(-0.3, 0.3, 0.42, 0.56, '#f0f0e0');
	box(-1.25, 1.25, 0.3, 0.38, '#4a4a4a');
	if (stops && elapsed > 1100) {
		rect(context, x - 6, y - 2, 5, 2, '#402818');
		rect(context, x + 2, y - 1, 5, 2, '#402818');
	}
}

//what moves here: smoke over the roofs, somebody who comes out of a house far down the street and goes into another,
//a neighbour smoking at the window of the apartment house, a cat on a sill, pigeons on the ridge, and leaves on the wind
function paintLife(context, time) {
	for (const [x, y, delay] of [[...leftSide(29, 10.3), 0], [...leftSide(55, 14.9), 0.4]]) {
		for (let puff = 0; puff < 4; puff++) {
			const age = (time / 3600 + puff / 4 + delay) % 1;
			context.globalAlpha = 0.45 * (1 - age);
			ellipse(context, Math.round(x + age * 12), Math.round(y - age * 14), Math.round(1 + age * 3), Math.round(1 + age * 2), '#dcdcdc');
		}
	}

	context.globalAlpha = 1;
	const walk = time % 34000 / 22000;
	if (walk < 1) {
		const z = 58 - walk * 30,
			[x, y] = at(-5.8, z);

		paintFigure(context, Math.round(x), Math.round(y), Math.round(170 * 1.75 / z), '#5a3a4a');
	}

	paintSmoker(context, time);

	const [catX, catY] = leftFront(-1.2, 4.6).map(Math.round),
		tail = Math.floor(time / 700) % 3;

	rect(context, catX, catY - 5, 4, 5, '#2a2420');
	rect(context, catX + 2, catY - 8, 4, 3, '#2a2420');
	rect(context, catX + 2, catY - 9, 1, 1, '#2a2420');
	rect(context, catX + 5, catY - 9, 1, 1, '#2a2420');
	rect(context, catX - 1, catY - 1 + tail, 1, 4, '#2a2420');
	if (time % 5000 > 300)
		rect(context, catX + 4, catY - 7, 1, 1, '#c8d040');

	for (const [along, pace] of [[2.1, 900], [3, 1300], [6.2, 1100]]) {
		const [x, y] = leftFront(along, 9.3).map(Math.round),
			peck = Math.floor(time / pace) % 3 === 0 ? 1 : 0;

		rect(context, x, y - 3, 4, 3, '#5e6270');
		rect(context, x + 3, y - 5 + peck * 2, 2, 2, '#5e6270');
	}

	const random = seeded(31);
	for (let leaf = 0; leaf < 6; leaf++) {
		const x = (random() * 340 + time / 28) % 340 - 10,
			y = 150 + random() * 44 + Math.sin(time / 420 + leaf * 2) * 4;

		rect(context, Math.round(x), Math.round(y), 2, 1, leaf % 2 ? '#c87a30' : '#a05a28');
	}
}

//the neighbour leans on the sill of an open window, and the cigarette glows when drawn on
function paintSmoker(context, time) {
	const [x, y] = rightFront(3, 7.5).map(Math.round),
		drawing = time % 6000 < 1200;

	rect(context, x - 4, y - 8, 9, 8, '#2a2a34');
	rect(context, x - 4, y - 4, 8, 4, '#e0e0e0');
	rect(context, x - 2, y - 9, 5, 5, '#d8a080');
	rect(context, x - 2, y - 10, 5, 2, '#6a6a6a');
	rect(context, x - 5, y - 1, 10, 2, '#d8a080');
	rect(context, drawing ? x - 4 : x - 6, drawing ? y - 5 : y - 2, 2, 1, '#f0f0f0');
	rect(context, drawing ? x - 5 : x - 7, drawing ? y - 5 : y - 2, 1, 1, drawing ? '#ff8030' : '#b05030');
	if (!drawing) {
		const age = time % 6000 / 6000;
		context.globalAlpha = 0.5 * (1 - age);
		rect(context, x - 7 - Math.round(age * 3), y - 4 - Math.round(age * 12), 2, 2, '#e0e0e0');
		context.globalAlpha = 1;
	}
}
