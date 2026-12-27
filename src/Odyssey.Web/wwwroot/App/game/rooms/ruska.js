import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { closestPointOnSegment, distance } from '../../engine/geometry.js';
import { paintPerson, strolled } from '../people.js';
import {
	area, outline, paintChimneySmoke, paintDuskCloud, paintOn, paintShaded, paintShadows, shadeOn, smallLettering
} from '../view.js';
import { pointAt } from '../maps.js';

//the light: the low sun of a clear autumn afternoon on the left behind the camera. For every metre it falls, a ray goes 1.8 m to the right
//and 1.3 m away from the camera (right, away and down per step), so the houses on the left side of Ruská lay their shadow over the roadway
//and up the foot of the houses across
const sun = [0.8, 0.6, 0.45],
	sunlight = '#f8dcac',
	shadow = '#2a2448', //what the shadows lean towards
	sky = ['#4a5c8c', '#6c82b4', '#a4b0cc', '#d8c8b4', '#ecd4b0'];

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

//down the street on the left the terraced houses go on, and apartment houses under dark roofs rise after them, the farthest first.
//They turn their fronts away from the sun and throw the shadow over the street
const leftHouses = [
	[86, 120, { wall: '#a8a8a4', shade: '#9c9e9c', roof: '#86888a', floors: 2, columns: 4 }],
	[72, 86, { wall: '#a4a49a', shade: '#989a92', roof: '#6a6a6e', floors: 4, columns: 3 }],
	[58, 72, { wall: '#b4a888', shade: '#a69a7c', roof: '#5e5c60', floors: 4, columns: 3 }],
	[45, 58, { wall: '#9ca490', shade: '#8e9684', roof: '#545258', floors: 4, columns: 4, lit: 5 }],
	[37.5, 45, { wall: '#b89c80', shade: '#a88c70', roof: '#7a5448', floors: 2, columns: 2 }],
	[30.5, 37.5, { wall: '#b4b0a4', shade: '#a4a094', roof: '#7a5044', floors: 2, columns: 2, lit: 3 }],
	[24, 30.5, { wall: '#c0ac78', shade: '#b09c6a', roof: '#9a5238', floors: 2, columns: 2 }]
];

//the height of a storey, and of a house up to the top of its roof
const storeyOf = floors => floors > 2 ? 3.1 : 3.3,
	roofTop = ({ floors, rise = 2.2 }) => floors * storeyOf(floors) + 0.6 + rise;

//the cars of the time, in metres from the end the camera sees: where the cabin starts, where its roof starts and ends and where the cabin
//ends; the saloon has its engine under the louvres at the back, and the Trabant is seen from its nose
const saloon = { length: 4.1, cabin: [0.8, 1.25, 2.5, 3.1], paintEnd: paintTail, louvres: true },
	hatchback = { length: 3.8, cabin: [0.08, 0.5, 2.4, 3], paintEnd: paintTail },
	trabant = { length: 3.5, cabin: [1.05, 1.5, 2.85, 3.2], paintEnd: paintNose, roof: '#dcdcc4' },
	trabantAt = [4.45, 10.82],
	traffic = [[saloon, '#4a6a4a'], [hatchback, '#c8c4b4'], [saloon, '#3a4a7a']];

//Ruská, where Ted Johnson walks around all day
export default {
	name: 'rooms.ruska',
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
	//Ted stands at the corner across the road, except while he is on the way to Silver's with Marinel
	onEnter: g => {
		const ted = g.actor('ted');
		ted.room = g.flag('tedComing') && !g.flag('knowsDolphine') ? null : 'ruska';
		ted.x = ted.definition.x;
		ted.y = ted.definition.y;
		ted.dir = ted.definition.dir;
	},
	objects: [
		{
			id: 'map',
			name: 'ruska.map',
			side: 'left',
			polygon: [0, 178, 14, 172, 14, 199, 0, 199],
			walkTo: { x: 8, y: 188, dir: 'W' },
			exit: { room: 'brnoMap' }
		},
		//everything of the roadway nearer than the crossing; it is outside the walk area, so its script walks there
		{
			id: 'road',
			name: 'ruska.road',
			polygon: [149, 199, 165, 162, 162, 152, 227, 147, 240, 150, 320, 150, 320, 199],
			look: g => g.say('ruska.busyRoadThereAreTwo'), //A busy road. There are two zebra crossings, and the drivers stop at neither unless somebody stands on it.
			walkTo: false,
			interact: stepOnRoad
		},
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'traffic',
			baseline: 3,
			draw: paintTraffic
		},
		{
			id: 'bus',
			//nearer than Marinel until it has passed him
			baseline: g => busDistance(g.time - g.flag('ruskaBus').since, g.flag('ruskaBus')) > roadPlace(g.flag('ruskaBus')).z &&
				!g.flag('ruskaBus').stops ? 4 : 200,
			visible: g => !!g.flag('ruskaBus'),
			draw: (context, time, g) => paintBus(context, time - g.flag('ruskaBus').since, g.flag('ruskaBus'))
		},
		{
			id: 'sign',
			name: 'ruska.sign',
			x: 214,
			y: 101,
			width: 13,
			height: 37,
			walkTo: { x: 226, y: 143, dir: 'N' },
			look: g => g.say('ruska.oneWayStreetItLeads') //A one-way street. It leads away from the square and says nothing about coming back.
		},
		{
			id: 'houses',
			name: 'ruska.houses',
			polygon: [0, 58, 144, 58, 186, 86, 186, 107, 144, 125, 90, 132, 0, 132],
			look: g => g.say('ruska.greyHouseFrontsSomebodyPainted') //Grey house fronts. Somebody painted one of them pink, then gave up halfway.
		}
	]
};

//Marinel walks off the kerb to where the road was clicked, and a bus comes. The first one just misses him and he goes back to the kerb,
//the second one does not miss
async function stepOnRoad(g, definition, { x, y }) {
	const warned = g.flag('warnedRoad'),
		fromRight = g.player.x > 195 && g.player.y < 152,
		//in front of the Trabant, not through it
		spot = { x, y: x > 250 ? Math.max(y, 160) : y },
		//the kerb of the pavement he is on, away from the zebra crossing, and the way round the nose of the Trabant
		kerb = closestPointOnLine(spot, fromRight ? [[228, 145], [240, 147], [248, 147]] : [[162, 158], [163, 162], [147, 199]]),
		round = fromRight && x > 250 ? [{ x: 246, y: 160 }] : [];

	g.setFlag('warnedRoad');
	await g.cutscene(async () => {
		if (warned)
			await g.say('ruska.itsOnlyFewStepsWhat'); //It's only a few steps. What could happen?

		await g.walk(kerb.x, kerb.y);
		await walkOnRoad(g, [...round, spot]);
		g.sound('busHorn');
		g.setFlag('ruskaBus', { since: g.time, stops: !!warned, ...spot });
		if (!warned) {
			await g.wait(2600);
			g.setFlag('ruskaBus', null);
			await g.say('ruska.thatWasCloseBusesHere'); //That was close! The buses here don't brake for anybody.
			await walkOnRoad(g, [...round, kerb]);
			await g.say('ruska.oneMoreStepAndIm'); //One more step and I'm dead. I'd better use the zebra crossing.
			return;
		}

		//the front of the bus is on him while its back, which is what is seen, still hides him
		await g.wait(busTime(roadPlace(spot).z * 0.8));
		g.sound('thud');
		g.player.visible = false;
		await g.wait(1800);
		if (g.actor('ted').room === 'ruska') {
			g.face(spot, 'ted');
			await g.say('ted', 'ruska.inLucasArtsGameBusWould'); //In a LucasArts game the bus would have missed.
		}

		await g.gameOver('ruska.marinelSmithCrossedRoadTen'); //Marinel Smith crossed the road ten metres from a zebra crossing. The bus was on time, for once.
	});
}

//straight along the points, also where the walk area would not let him go
async function walkOnRoad(g, path) {
	g.player.walk(path);
	do
		await g.wait(100);
	while (g.player.walking);
}

function closestPointOnLine(point, line) {
	const points = line.map(([x, y]) => ({ x, y }));
	return points.slice(1).map((end, index) => closestPointOnSegment(point, points[index], end))
		.sort((a, b) => distance(point, a) - distance(point, b))[0];
}

//the place on the ground, in metres, of a point of the screen: at turned round
function roadPlace({ x, y }) {
	const z = 170 * eye / (y - horizon);
	return { x: (x - 190) * z / 170, z };
}

//The light: the sun is low on the left behind the camera. It lights the fronts that face the square, warmly the houses on the right side
//of the street and the tops of the farthest ones, while the houses on the left turn away from it and lay their shadow over the roadway.
//The lamp, the sign, the lime tree and the hedge throw theirs to the right, and the far end of the street fades into the haze.
function paintBackground(context, width, height) {
	const random = seeded(13);

	//a clear autumn sky, warmer towards the sun, and over the far end of the street the trees and the chimney of the engineering works
	blend(context, 0, 0, width, 110, sky, 40);
	glow(context, 0, 70, 150, 90, '#f8dcb0', 0.5, 12);
	for (const [x, y, half] of [[70, 20, 40], [140, 34, 24], [180, 46, 14]])
		paintDuskCloud(context, x - half, y, half * 2, 40);

	rect(context, 188, 72, 3, 34, '#b4aaa8');
	rect(context, 188, 72, 1, 34, '#d8c8b8');
	rect(context, 188, 74, 3, 2, '#c8c0bc');
	ellipse(context, 190, 101, 12, 7, '#9ca08c');
	ellipse(context, 188, 99, 8, 4, '#b4b494');

	//the roadway of setts round the park and into the street, hazy far away, with its patches, joints and puddles
	blend(context, 0, 104, width, height - 104, ['#aca29a', '#8c8682', '#76706e', '#625e60'], 24);
	glow(context, 90, 196, 200, 46, sunlight, 0.3, 12);
	for (let z = 5.8; z < 40; z *= 1.028) {
		const [, y] = at(0, z),
			gap = 170 * 0.22 / z;

		if (gap < 1.6)
			break;

		for (let x = random() * gap; x < width; x += gap * (0.8 + random() * 0.5))
			rect(context, Math.round(x), Math.round(y), Math.max(1, Math.round(gap * 0.55)), 1, fade(random() < 0.5 ? '#e8dcc8' : '#2a2430', 0.3));
	}

	//puddles from the morning's rain, with the blue of the sky in them
	for (const [x, y, wide, tall] of [[246, 184, 24, 4], [284, 166, 16, 3], [186, 158, 9, 2]]) {
		ellipse(context, x, y, wide, tall, '#7c8cb0');
		ellipse(context, x, y + 1, wide - 2, tall - 1, '#8e9cbc');
		rect(context, x - Math.round(wide / 2), y - 1, wide, 1, '#c4ccdc');
	}

	ellipse(context, 196, 176, 10, 4, '#4a4846');
	ellipse(context, 196, 176, 8, 3, '#5a5654');
	rect(context, 189, 174, 12, 1, fade('#e8dcc8', 0.3));
	zebras.forEach(zebra => paintZebra(context, ...zebra));

	//the pavements with their kerbs
	paintPavement(context, [...leftKerb, [-6.5, 120], [-6.5, 24], [-30, 24]], leftKerb);
	paintPavement(context, [...rightKerb, [16, 16.5], [4, 16.5], [4, 120]], rightKerb);

	//on the right apartment houses under red roofs follow the dark one at the corner, one of them with a gable, the farthest first,
	//their sides warm in the sun. Then the trees along the kerbs and the cars parked by them
	for (const [from, to, look] of leftHouses)
		paintHouse(context, leftSide, from, to, look);

	paintHouse(context, rightSide, 66, 120, { wall: '#a8a49a', shade: '#968e88', roof: '#7a7c7e', floors: 3, columns: 6 });
	paintHouse(context, rightSide, 44, 66, { wall: '#bca88a', shade: '#9c8c78', roof: '#9a4a38', floors: 3, columns: 5, rise: 2.4 });
	paintHouse(context, rightSide, 36, 44, { wall: '#b89a82', shade: '#988070', roof: '#9a4a38', floors: 3, columns: 2 });
	paintShaded(context, [...rightSide(36, 9.9), ...rightSide(40, 13.6), ...rightSide(44, 9.9)], ['#dcbc9c', '#b89a82'], 6);
	track(context, [rightSide(36, 9.9), rightSide(40, 13.6), rightSide(44, 9.9)], '#ecd4b4', 1);
	paintHouse(context, rightSide, 27, 36, { wall: '#bcb898', shade: '#9c9884', roof: '#b0623e', floors: 3, columns: 3, rise: 2.4 });
	paintHouse(context, rightSide, 16.5, 27, { wall: '#aca080', shade: '#8c826e', roof: '#4e4a50', floors: 4, columns: 4, door: -1, lit: 9, rise: 0.9 });
	for (const [x, z, tall] of [[-5.6, 52, 5], [3.3, 46, 5], [-5.6, 39, 5]])
		paintStreetTree(context, x, z, tall);

	for (const [x, z, model, color] of [[1.3, 52, saloon, '#8a8a7a'], [-4.1, 48, hatchback, '#7a3a3a'], [1.3, 40, hatchback, '#5a7a9a'],
		[-4.1, 37, saloon, '#c0bca8'], [1.3, 29, saloon, '#b0542c']]) {
		paintStreetCar(context, () => x, z, model, color);
	}

	paintCastShadows(context, width, height);
	glow(context, 190, 99, 44, 26, '#d8d0cc', 0.55, 14);

	//facing the square: the long row along the park with the house somebody began to paint pink at its end, and the apartment house
	paintHouse(context, leftFront, -13, 0, { wall: '#c4b890', shade: '#a49a7c', roof: '#b0603c', floors: 2, columns: 6, door: 4, lit: 9 });
	paintHouse(context, leftFront, 0, 10, { wall: '#b4ac9c', shade: '#968e86', roof: '#aa5a3a', floors: 2, columns: 5, door: 3, lit: 7 });
	paintPink(context);
	paintHouse(context, rightFront, 0, 10, { wall: '#c8bc98', shade: '#a49a82', roof: '#4e4a50', floors: 4, columns: 5, door: -1, lit: 11, rise: 0.9 });
	paintStucco(context);
	paintShadows(context, width, height, [
		outline(rightFront, 6.1, 6.9, 3.05, 11.45),
		...[5, 5.45].map(along => [...leftFront(along + 1.4, 0), ...leftFront(along + 1.5, 0), ...leftFront(along + 0.55, 4.6),
			...leftFront(along + 0.45, 4.6)])
	], shadow, 0.5);
	paintCorner(context);
	paintPark(context, width, height);

	//leaves blown into the gutters
	for (let leaf = 0; leaf < 90; leaf++) {
		const [x, y] = pointAt([parkKerb, leftKerb.slice(0, 5), rightKerb.slice(1)][leaf % 3].map(([right, away]) => at(right, away)), random());
		rect(context, Math.round(x + random() * 6 - 3), Math.round(y + random() * 4), 2, 1, leaf % 4 ? '#c87a30' : '#a05a28');
	}

	for (let leaf = 0; leaf < 24; leaf++)
		rect(context, Math.floor(random() * width), Math.floor(164 + random() * 34), 2, 1, leaf % 2 ? '#c8843c' : '#8a5a30');

	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//where the ray of the sun through a point of the street ends: on the ground, or on the houses along the right side if it gets there first
function shadowAt(x, z, up) {
	const [right, away, down] = sun,
		reach = Math.min(up / down, x < 4 ? (4 - x) / right : Infinity);

	return at(x + right * reach, z + away * reach, up - down * reach);
}

//the shadow of something upright between two heights, a pole or a trunk, as thick as given: over the ground and up the houses across
function poleShadow(x, z, low, up, thick = 1) {
	const bend = sun[2] * (4 - x) / sun[0],
		line = [low, ...(bend > low && bend < up ? [bend] : []), up].map(height => shadowAt(x, z, height));

	return [...line.flat(), ...[...line].reverse().flatMap(([px, py]) => [px + thick, py + thick])];
}

//the shadow of a ball, such as the crown of a tree, round the circle on it where the light grazes it
function ballShadow(x, z, up, radius) {
	const [right, away, down] = sun,
		across = Math.hypot(right, away),
		length = Math.hypot(across, down),
		//two directions square to the rays: level, and the other one up and towards the light
		level = [away / across, 0, -right / across],
		raised = [right * down / across / length, across / length, away * down / across / length];

	return Array.from({ length: 16 }, (_, step) => {
		const a = Math.cos(step * Math.PI / 8) * radius,
			b = Math.sin(step * Math.PI / 8) * radius;

		return shadowAt(x + a * level[0] + b * raised[0], z + a * level[2] + b * raised[2], up + b * raised[1]);
	}).flat();
}

//what is in the street's shadow, for what drives through it
function inShadow(x, z) {
	return x > -6.5 && z > 24 + (x + 6.5) * sun[1] / sun[0];
}

//the shadows the sun lays on one layer: the houses on the left over the street, from their corner on the square down to its end, and
//their own fronts turned away; the lamp, the sign with its plate, the crown of the lime tree and its trunk above the hedge, the Trabant
//and the dustbins on the square
function paintCastShadows(context, width, height) {
	const edge = leftHouses.flatMap(([from, to, look]) => [...shadowAt(-6.5, to, roofTop(look)), ...shadowAt(-6.5, from, roofTop(look))]),
		plate = [[2.37, 3.4], [3.41, 3.4], [3.41, 2.36], [2.37, 2.36]].flatMap(([x, up]) => shadowAt(x, 16.1, up));

	//from the corner on the square the shadow runs over the roadway to the foot of the houses across, then up them
	const corner = shadowAt(-6.5, 24, sun[2] * 10.5 / sun[0]),
		[nose, near] = trabantAt,
		tail = nose + trabant.length;

	paintShadows(context, width, height, [
		[...at(-6.5, 24), ...at(-6.5, 120), ...edge, ...corner],
		...leftHouses.map(([from, to, look]) => outline(leftSide, from, to, 0, roofTop(look))),
		poleShadow(-5.86, 22.9, 0, 6.7),
		poleShadow(2.89, 16.1, 0, 2.36),
		plate,
		ballShadow(-11.9, 11.9, 7.3, 2.6),
		poleShadow(-11.9, 11.9, 2, 5, 2),
		[...at(nose, near), ...at(tail, near), ...shadowAt(tail, near, 0.85), ...shadowAt(tail - 0.6, near + 1.4, 1.4), ...at(nose, near + 1.6)],
		[298, 139, 313, 139, 321, 136, 306, 136]
	], shadow, 0.5);
}

//a pavement of small stones over the given ground, hazy far away, with the kerb along one edge of it
function paintPavement(context, ground, kerb) {
	paintShaded(context, ground.flatMap(([x, z]) => at(x, z)), ['#bcb2a2', '#aaa294', '#98928a'], 10);
	const edge = kerb.map(([x, z]) => at(x, z));
	track(context, edge.map(([x, y]) => [x, y + 1]), '#4e4c4a', 1);
	track(context, edge, '#d4ccb8', 1);
}

//a zebra crossing between its first and its last stripe, each given by two ends
function paintZebra(context, from1, from2, to1, to2) {
	const between = (a, b, part) => at(a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part);
	for (let stripe = 0; stripe < 7; stripe++) {
		const start = stripe / 6.5,
			end = (stripe + 0.5) / 6.5;

		polygon(context, [
			...between(from1, to1, start), ...between(from2, to2, start), ...between(from2, to2, end), ...between(from1, to1, end)
		], '#e0dace');
	}
}

//the corner of the park: its wide pavement of slabs, the lawn behind the clipped hedge, and a lime tree turning yellow, lit from the left.
//The hedge and the trunk throw their shadows over the pavement to the right
function paintPark(context, width, height) {
	const random = seeded(17),
		hedge = parkEdge(1.4),
		high = 1.1,
		greens = ramp(['#1e3018', '#34502a', '#5a7c3a', '#86a04a'], 9),
		leaves = ramp(['#4a3a1c', '#7e5c22', '#b8842c', '#e8b444', '#f8d468'], 8),
		crown = [[20, 44, 30, 22], [2, 58, 22, 18], [38, 60, 20, 14], [16, 26, 20, 14]];

	paintPavement(context, [...parkKerb, [-30, 5]], parkKerb);
	for (let z = 5.4; z < 14.2; z += 0.8) {
		const end = z < 9.5 ? -1.6 : -6.6 + Math.sqrt(25 - (z - 9.5) ** 2);
		track(context, [at(-16, z), at(end, z)], fade('#3e3630', 0.3), 1);
	}

	for (let x = -14; x < -1.6; x += 0.8)
		track(context, [at(x, 5), at(x, x < -6.5 ? 14.4 : 9.4 + Math.sqrt(25 - (x + 6.5) ** 2))], fade('#3e3630', 0.3), 1);

	paintShadows(context, width, height, [
		[...hedge.flatMap(([x, z]) => at(x, z)), ...[...hedge].reverse().flatMap(([x, z]) => shadowAt(x, z, high))],
		poleShadow(-11.9, 11.9, 0, 2, 2)
	], shadow, 0.5);
	paintShaded(context, [...parkEdge(2.2), [-30, 5]].flatMap(([x, z]) => at(x, z, high * 0.6)), ['#94a85a', '#74904a', '#5a7a3e'], 8);
	rect(context, 18, 66, 5, 84, '#3a2c20');
	rect(context, 18, 66, 2, 84, '#7a5e40');
	for (const [x, y, wide, tall] of crown)
		ellipse(context, x, y, wide, tall, '#5a4620');

	//clumps of leaves over it, laid from those in shade to those that face the sun on the upper left
	const clumps = Array.from({ length: 60 }, () => {
		const angle = random() * Math.PI * 2,
			far = Math.sqrt(random()),
			[across, down] = [Math.cos(angle) * far, Math.sin(angle) * far];

		return [Math.round(18 + across * 30), Math.round(46 + down * 24), 3 + Math.round(random() * 4), random() * 0.8 - across - down];
	});

	for (const [x, y, size, light] of clumps.sort((a, b) => a[3] - b[3]))
		ellipse(context, x, y, size + 1, size, leaves[Math.min(7, Math.max(0, Math.round((light + 1) * 2.4)))]);

	for (let leaf = 0; leaf < 150; leaf++) {
		const angle = random() * Math.PI * 2,
			far = Math.sqrt(random()),
			lit = Math.cos(angle) + Math.sin(angle) < 0;

		rect(context, Math.round(18 + Math.cos(angle) * far * 34), Math.round(46 + Math.sin(angle) * far * 28), 3, 1,
			leaf % 3 ? (lit ? '#f0c050' : '#8a6a28') : '#6e6a2c');
	}

	//the side of the hedge that faces the camera, lit by how much it turns to the sun
	for (let i = 1; i < hedge.length; i++) {
		const [[x1, z1], [x2, z2]] = [hedge[i - 1], hedge[i]],
			[dx, dz] = [x2 - x1, z2 - z1],
			turn = dz * (x1 + x2) - dx * (z1 + z2) < 0 ? 1 : -1,
			light = -turn * (dz * sun[0] - dx * sun[1]) / Math.hypot(dx, dz) / Math.hypot(sun[0], sun[1]);

		polygon(context, [...at(x1, z1), ...at(x2, z2), ...at(x2, z2, high), ...at(x1, z1, high)], greens[Math.round((light + 1) * 4)]);
	}

	const inner = parkEdge(2.2).reverse();
	paintShaded(context, [...hedge, ...inner].flatMap(([x, z]) => at(x, z, high)), ['#a0ac58', '#7a9644'], 6);
}

//a small tree in the strip along the pavement, its crown lit on the left
function paintStreetTree(context, x, z, tall) {
	const [foot, ground] = at(x, z).map(Math.round),
		size = Math.round(170 * tall / z / 3),
		top = Math.round(at(x, z, tall)[1]);

	rect(context, foot, top + size, 1, ground - top - size, '#4a3a2a');
	ellipse(context, foot, top + size, Math.round(size * 0.8), size, '#7a7236');
	ellipse(context, foot - 1, top + size - 1, Math.round(size * 0.5), Math.round(size * 0.6), '#c09a40');
}

//a house: its stone base, plaster, bands between the floors, cornice and roof, and the windows in as many columns.
//lit is the number of the window with a light, door the column that has the house door instead of a window
function paintHouse(context, surface, from, to, { wall, shade, roof, floors, columns, door = 0, lit = -1, rise = 2.2 }) {
	const paint = (a, b, low, high, color) => paintOn(context, surface, a, b, low, high, color),
		storey = storeyOf(floors),
		top = floors * storey + 0.6,
		column = (to - from) / columns;

	//two chimneys behind the roof
	for (const along of [0.2, 0.75])
		paint(from + (to - from) * along, from + (to - from) * along + 0.7, top, top + rise + 0.9, '#7a5a50');

	paint(from, to, top, top + rise, roof);
	paint(from, to, top + rise - 0.12, top + rise, fade(sunlight, 0.35));
	if (floors === 2) {
		for (let row = 0.4; row < rise; row += 0.45)
			paint(from, to, top + row, top + row + 0.07, '#5e3830');
	}

	//the plaster warmest high up, where the sun comes over the houses across
	shadeOn(context, surface, from, to, 0, top, [ramp([wall, sunlight], 3)[1], wall, shade], 10);
	paint(from, to, 0, 0.7, '#86807a');
	for (let floor = 1; floor < floors; floor++)
		paint(from, to, floor * storey + 0.35, floor * storey + 0.5, shade);

	paint(from, to, top - 0.4, top, '#e0d6c0');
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

//a window in its surround with curtains, a frame and a sill; the upper pane mirrors the sky, and the jamb nearer the sun and the lintel
//shade the glass, which along every surface here is the side where along is smaller
function paintWindow(paint, middle, half, sill, glass) {
	paint(middle - half - 0.15, middle + half + 0.15, sill - 0.05, sill + 1.8, '#e0d8c4');
	paint(middle - half - 0.2, middle + half + 0.2, sill - 0.18, sill - 0.02, '#8e8a80');
	paint(middle - half, middle + half, sill, sill + 1.65, glass);
	paint(middle - half, middle + half, sill + 1.2, sill + 1.65, fade('#b4c4e0', 0.3));
	paint(middle - half, middle - half * 0.55, sill, sill + 1.1, '#a4acb8');
	paint(middle + half * 0.55, middle + half, sill, sill + 1.1, '#a4acb8');
	paint(middle - 0.05, middle + 0.05, sill, sill + 1.15, '#e4dcc8');
	paint(middle - half, middle + half, sill + 1.1, sill + 1.2, '#e4dcc8');
	paint(middle - half, middle - half + 0.14, sill, sill + 1.65, fade(shadow, 0.4));
	paint(middle - half + 0.14, middle + half, sill + 1.52, sill + 1.65, fade(shadow, 0.4));
}

//a house door with its fanlight, panels, handle and step, in a shaded recess
function paintDoor(paint, middle, half) {
	paint(middle - half - 0.2, middle + half + 0.2, 0, 3, '#e0d8c4');
	paint(middle - half, middle + half, 0.15, 2.75, '#4e3420');
	paint(middle - half * 0.85, middle + half * 0.85, 2.3, 2.65, '#6a7a96');
	paint(middle - half * 0.75, middle - half * 0.15, 1.25, 2.05, '#6a4a30');
	paint(middle + half * 0.15, middle + half * 0.75, 1.25, 2.05, '#6a4a30');
	paint(middle - half * 0.75, middle - half * 0.15, 0.35, 1.05, '#6a4a30');
	paint(middle + half * 0.15, middle + half * 0.75, 0.35, 1.05, '#6a4a30');
	paint(middle - 0.04, middle + 0.04, 0.15, 2.25, '#2e1e12');
	paint(middle + 0.08, middle + 0.2, 1.1, 1.2, '#c8a848');
	paint(middle - half, middle - half + 0.2, 0.15, 2.75, fade(shadow, 0.4));
	paint(middle - half - 0.3, middle + half + 0.3, 0, 0.15, '#c4bcac');
}

//the pink that covers half of the house on the corner, put on in strokes of a roller between the windows and ending in the middle of the wall,
//and what was left there: a ladder and a pot of paint
function paintPink(context) {
	const random = seeded(8),
		pink = (from, to, low, high) => paintOn(context, leftFront, from, to, low, high, '#da98a0');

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
//an oriel in the middle and wreaths beside it
function paintStucco(context) {
	const paint = (from, to, low, high, color) => paintOn(context, rightFront, from, to, low, high, color);

	for (const [from, to] of [[0, 0.25], [1.75, 2.25], [3.75, 4], [6, 6.25], [7.75, 8.25], [9.75, 10]]) {
		for (let y = 1; y < 3.2; y += 0.5)
			paint(from, to, y, y + 0.1, '#948a70');
	}

	for (let along = 0.2; along < 10; along += 0.5)
		paint(along, along + 0.22, 11.95, 12.25, '#6e7a68');

	shadeOn(context, rightFront, 3.9, 6.1, 3.5, 11.9, ['#e0d0ac', '#c4b494'], 8, true);
	paint(3.9, 4.02, 3.5, 11.9, '#f0e4c4');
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
		paint(from, to, low, high, '#a0684e');

	paint(6.5, 7.5, 6.95, 7.6, '#e8e8f0');
	paint(6.5, 7.5, 7.15, 7.25, '#a8b8d8');
}

//what stands at the corner: the plate with the name of the street, the sign of the one-way street, a lamp, the dustbins
//and the car on the square
function paintCorner(context) {
	rect(context, 118, 92, 23, 9, '#e8e8e0');
	rect(context, 119, 93, 21, 7, '#2a4a8a');
	smallLettering(context, 'RUSKA', 120, 94, '#f0f0f0');
	rect(context, 138, 93, 1, 1, '#f0f0f0');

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

	//the Trabant, whose nose is turned to the park
	const [nose, near] = trabantAt;
	paintCar(context, (along, across, up) => at(nose + along, near + 0.8 + across * halfWidth(up), up), -1, trabant, '#a8b898');
}

//half the width of a car at a height: above the waist its sides lean in
function halfWidth(up) {
	return 0.8 - Math.max(0, up - 0.55) * 0.2;
}

//a car in the street, seen from behind, darkened while it drives in the shadow of the houses; the middle is where it is across the street
//at a distance
function paintStreetCar(context, middle, z, model, color, { shaded = false, driven = false } = {}) {
	const { length } = model,
		start = middle(z),
		turn = (middle(z + length) - start) / length,
		place = (along, across, up) => at(start + turn * along + across * halfWidth(up), z + along, up);

	paintCar(context, place, start > 0 ? -1 : 1, model, color, { shaded, driven });
}

//A car in perspective. The place turns how far along the car something is from the end the camera sees, how far across it (-1 to 1) and
//how high up into a point of the screen; the side is the one the camera sees (-1 or 1). The left side is lit by the sun, the right one is not
function paintCar(context, place, side, model, color, { shaded = false, driven = false } = {}) {
	const { length, cabin: [back, roofBack, roofFront, front], roof = color } = model,
		tone = (shade, towards = shade, amount = 0) => {
			const mixed = ramp([shade, towards], 11)[Math.round(amount * 10)];
			return shaded ? ramp([mixed, shadow], 3)[1] : mixed;
		},
		light = tone(color, '#fff0d4', 0.4),
		dark = tone(color, '#1c1a2c', 0.5),
		flank = side < 0 ? tone(color, '#1c1a2c', 0.1) : tone(color, '#1c1a2c', 0.3),
		glass = tone('#34425a'),
		shine = tone('#8ea2bc'),
		chrome = tone('#b4b8bc'),
		tyre = '#18181c',
		wall = (along, up) => place(along, side, up),
		end = (across, up) => place(0, across, up),
		between = (from, to, part) => from + (to - from) * part,
		//the window over the end, and those of the side, by how far across or along them and how high up them something is
		screen = (across, part) => place(between(back, roofBack, part), across, between(0.85, 1.38, part)),
		windows = (along, part) => wall(between(between(back, front, along), between(roofBack, roofFront, along), part), between(0.85, 1.38, part)),
		level = (from, to, up, shade) =>
			polygon(context, [...place(from, -1, up), ...place(from, 1, up), ...place(to, 1, up), ...place(to, -1, up)], shade);

	polygon(context, [...place(-0.15, -1.15, 0), ...place(-0.15, 1.15, 0), ...place(length + 0.1, 1.15, 0), ...place(length + 0.1, -1.15, 0)],
		fade('#1c1a2c', 0.55));

	//the wheels under the end, then the side with its sill, its lit shoulder, the wheels in their arches and the doors
	paintOn(context, end, -0.94, -0.68, 0, 0.35, tyre);
	paintOn(context, end, 0.68, 0.94, 0, 0.35, tyre);
	paintOn(context, wall, 0, length, 0.22, 0.85, flank);
	paintOn(context, wall, 0, length, 0.22, 0.32, dark);
	paintOn(context, wall, 0, length, 0.72, 0.85, side < 0 ? light : tone(color));
	for (const axle of [0.7, length - 0.75]) {
		paintDisc(context, wall, axle, 0.32, 0.38, dark);
		paintDisc(context, wall, axle, 0.29, 0.29, tyre);
		paintDisc(context, wall, axle, 0.29, 0.16, chrome);
		paintDisc(context, wall, axle, 0.29, 0.06, dark);
	}

	const door = between(back, front, 0.5);
	for (const seam of [back + 0.35, door, front - 0.1])
		paintOn(context, wall, seam, seam + 0.05, 0.32, 0.84, dark);

	for (const handle of [door - 0.3, front - 0.4])
		paintOn(context, wall, handle, handle + 0.18, 0.66, 0.72, chrome);

	//the bonnet and the boot, and the cabin on them with its windows and pillars
	level(0, length, 0.85, light);
	paintOn(context, windows, 0, 1, 0, 1, flank);
	paintOn(context, windows, 0.06, 0.47, 0.1, 0.88, glass);
	paintOn(context, windows, 0.53, 0.94, 0.1, 0.88, glass);
	paintOn(context, windows, 0.12, 0.2, 0.3, 0.88, shine);
	paintOn(context, windows, 0.6, 0.68, 0.3, 0.88, shine);
	paintOn(context, screen, -1, 1, 0, 1, tone(color));
	paintOn(context, screen, -0.86, 0.86, 0.12, 0.9, glass);
	paintOn(context, screen, -0.8, 0.8, 0.8, 0.9, shine);
	if (driven) {
		//the seats and the back of the driver's head
		paintOn(context, screen, -0.62, -0.16, 0.12, 0.42, '#20242e');
		paintOn(context, screen, 0.16, 0.62, 0.12, 0.42, '#20242e');
		paintDisc(context, screen, -0.39, 0.52, 0.15, '#4a342a', 0.24);
	}

	polygon(context, [...screen(0.3, 0.12), ...screen(0.42, 0.12), ...screen(0.66, 0.9), ...screen(0.54, 0.9)], fade('#c8d8e8', 0.35));
	level(roofBack, roofFront, 1.38, tone(roof, '#fff0d4', 0.4));
	paintOn(context, screen, -1, 1, 0.94, 1.02, tone(roof));

	paintOn(context, end, -1, 1, 0.24, 0.85, tone(color));
	paintOn(context, end, -1, 1, 0.24, 0.34, dark);
	paintOn(context, end, -0.98, 0.98, 0.8, 0.85, light);
	model.paintEnd(context, end, { dark, chrome, tone, louvres: model.louvres });
}

//a disc on a surface, with its radius along the surface and, if it differs, the one up it
function paintDisc(context, surface, along, up, radius, color, tall = radius) {
	polygon(context, Array.from({ length: 16 }, (_, corner) =>
		surface(along + Math.cos(corner * Math.PI / 8) * radius, up + Math.sin(corner * Math.PI / 8) * tall)).flat(), color);
}

//the back of a car: the lid with its handle or the louvres of the engine, the lamps, the number plate, the bumper and the exhaust.
//The lamps are at least a pixel big, so that they are seen far down the street
function paintTail(context, end, { dark, chrome, tone, louvres }) {
	if (louvres) {
		for (const slat of [0.62, 0.68, 0.74])
			paintOn(context, end, -0.5, 0.5, slat, slat + 0.03, dark);
	} else {
		paintOn(context, end, -0.62, 0.62, 0.74, 0.77, dark);
		paintOn(context, end, -0.12, 0.12, 0.66, 0.7, chrome);
	}

	for (const [from, to, color] of [[-0.94, -0.64, '#c82420'], [0.64, 0.94, '#c82420']]) {
		const { x, y, width, height } = area(end, from, to, 0.54, 0.72);
		rect(context, x, y, Math.max(1, width), Math.max(1, height), color);
	}

	for (const lamp of [-0.72, 0.64])
		paintOn(context, end, lamp, lamp + 0.08, 0.54, 0.72, '#e89030');

	paintOn(context, end, -0.3, 0.3, 0.45, 0.57, tone('#e8e8dc'));
	for (const sign of [-0.24, -0.14, 0.02, 0.12])
		paintOn(context, end, sign, sign + 0.06, 0.48, 0.54, tone('#3a3a44'));

	paintOn(context, end, -1.02, 1.02, 0.32, 0.42, chrome);
	paintOn(context, end, -1.02, 1.02, 0.32, 0.35, tone('#5a5e64'));
	paintOn(context, end, 0.42, 0.54, 0.2, 0.26, '#2a2a2e');
}

//the nose of the Trabant: the grille with its badge between the round headlamps, the blinkers and the bumper
function paintNose(context, end, { dark, chrome }) {
	paintOn(context, end, -0.5, 0.5, 0.5, 0.72, dark);
	paintOn(context, end, -0.5, 0.5, 0.6, 0.66, chrome);
	for (const lamp of [-0.72, 0.72]) {
		paintDisc(context, end, lamp, 0.62, 0.24, chrome, 0.15);
		paintDisc(context, end, lamp, 0.62, 0.17, '#f4ecc8', 0.1);
	}

	paintOn(context, end, -1.02, 1.02, 0.32, 0.42, chrome);
}

//where what drives down into Ruská is across it at a distance: off the middle of the near road and between the parked cars
function lane(z) {
	return 1.2 - 2.6 * Math.min(1, Math.max(0, (z - 9) / 12));
}

//cars that pass from behind the camera over the crossing and away down the one-way street. They are not seen near while somebody crosses
//or stands on the road
function paintTraffic(context, time, g) {
	const passing = time % 17000,
		z = 3.6 * Math.exp(passing / 900),
		ted = g.actor('ted'),
		crossing = [g.player, ...(ted.room === 'ruska' ? [ted] : [])].some(({ x, y }) => x > 163 && (x < 228 || y > 150));

	if (z < 110 && (z > 17 || !crossing))
		paintStreetCar(context, lane, z, ...traffic[Math.floor(time / 17000) % 3], { shaded: inShadow(lane(z), z), driven: true });
}

//how far the back of the bus is after so many milliseconds, and when it gets that far; it stops just past whoever it hits
function busDistance(elapsed, { stops, x, y }) {
	return Math.min(0.7 * Math.exp(Math.max(0, elapsed) / 600), stops ? roadPlace({ x, y }).z + 1.2 : 200);
}

function busTime(z) {
	return 600 * Math.log(z / 0.7);
}

//where the bus is across the street: over the one it hits, or close by the one it misses, on the side with more room, and then into its lane
function busLane(z, { stops, x, y }) {
	const place = roadPlace({ x, y }),
		past = Math.min(1, Math.max(0, (z - place.z) / 8)),
		beside = place.x < 1.5 ? place.x + 1.7 : Math.min(3, place.x - 1.7);

	return stops ? place.x : beside + (lane(z) - beside) * past;
}

//the bus from behind, since it came past the camera: it drives away down the street, or stops over whoever stood in its way,
//of whom only the shoes are left
function paintBus(context, elapsed, bus) {
	const { stops, x, y } = bus,
		z = busDistance(elapsed, bus),
		middle = busLane(z, bus),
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
	if (inShadow(middle, z))
		box(-1.25, 1.25, 0.35, 3.1, fade(shadow, 0.5));

	if (stops && z > roadPlace(bus).z) {
		rect(context, x - 6, y - 2, 5, 2, '#402818');
		rect(context, x + 2, y - 1, 5, 2, '#402818');
	}
}

//what moves here: smoke over the roofs, somebody who comes out of a house far down the street and goes into another,
//a neighbour smoking at the window of the apartment house, a cat on a sill, pigeons on the ridge, and leaves on the wind
function paintLife(context, time) {
	for (const [x, y, delay] of [[...leftSide(29, 10.3), 0], [...leftSide(55, 14.9), 1440]])
		paintChimneySmoke(context, time + delay, x, y, '#dcdcdc', { alpha: 0.45, drift: [12, -14] });

	const walk = time % 34000 / 22000;
	if (walk < 1) {
		const z = 58 - walk * 30,
			[x, y] = at(-5.8, z);

		paintPerson(context, x, y, 170 * 1.75 / z, passer, { walk: strolled(time) });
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

const passer = { coat: '#5a3a4a', top: 'coat', build: 'woman', cut: 'bob', skirt: true },
	smoker = {
		coat: '#e0e0e0',
		top: 'tee',
		skin: '#d8a080',
		hair: '#6a6a6a',
		cut: 'receding',
		poses: { draws: { hands: [[3.4, 11.4], [14, 21]] }, leans: { hands: [[-1, 17.6], [14, 21]] } }
	};

//the neighbour leans on the sill of an open window, and the cigarette glows when drawn on
function paintSmoker(context, time) {
	const [x, y] = rightFront(3, 7.5).map(Math.round),
		drawing = time % 6000 < 1200;

	rect(context, x - 4, y - 8, 9, 8, '#2a2a34');
	paintPerson(context, x + 1, y + 18, 28, smoker, { pose: drawing ? 'draws' : 'leans', time, low: y + 1 });
	rect(context, drawing ? x - 3 : x - 6, drawing ? y - 5 : y - 2, 2, 1, '#f0f0f0');
	rect(context, drawing ? x - 4 : x - 7, drawing ? y - 5 : y - 2, 1, 1, drawing ? '#ff8030' : '#b05030');
	if (!drawing) {
		const age = time % 6000 / 6000;
		rect(context, x - 7 - Math.round(age * 3), y - 4 - Math.round(age * 12), 2, 2, fade('#e0e0e0', 0.5 * (1 - age)));
	}
}
