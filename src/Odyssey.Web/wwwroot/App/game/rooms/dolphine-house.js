import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { area, boxFaces, camera, outline, oval, paintBox, paintDuskCloud, paintInFront, paintOn, paintShaded, paintShadows, partPainter,
	shadeOn } from '../view.js';

//The shack is seen from its corner by a camera turned to the left: the end wall with the window that was runs away gently to the left
//of the corner, the wall with the door steeply to the right of it. A place in the yard is given by how far it is to the right of that
//corner, how high above the mud and how far behind the corner, in the pixels of a figure drawn at scale 1.
const view = camera([240, 89], 70, 260, -0.5),
	corner = [-196, 131], //how far to the left of the camera the near corner of the shack stands, and how far away
	endWide = 116, //the end wall
	sideLong = 220, //the wall with the door
	eaves = 90,
	railY = 82, //the track on the embankment behind the house
	spot = (right, up, away) => view.spot(corner[0] + right, up, corner[1] + away),
	place = (right, up, away) => spot(right, up, away).map(Math.round),
	size = (right, away) => view.scale(corner[1] + away, corner[0] + right),
	end = (across, up = 0) => spot(-across, up, 0),
	side = (along, up = 0) => spot(0, up, along),
	inset = (along, up = 0) => spot(-3, up, along), //the door is set back in its wall
	slope = (along, up = 0) => spot(6 - 64 * up, 87 + 31 * up, along), //the roof over the door, from its eaves (0) up to the ridge (1)
	box = (left, right, far, near, high, low = 0) =>
		({ left: corner[0] + left, right: corner[0] + right, low, high, far: corner[1] + far, near: corner[1] + near }),
	door = [34, 62, 58], //from where to where along its wall the door is, and how tall
	sun = [1.2, 1.8], //how far to the right and how far away a shadow falls for each pixel of height
	fenceRight = -11, //the broken fence nearest to the camera runs away from it beside the shack
	slats = [[-66, 50, 1], [-59, 45, -1], [-52, 26, 1.2], [-44, 53, 0.8], [-37.5, 21, -0.6]], //how far away, how tall, how much it leans
	slatWide = 5.5,
	drum = [106, 14],
	rainBarrel = [8, 228],
	cart = box(128, 160, 66, 38, 26, 14),
	monitor = box(136, 154, 60, 44, 43, 24),
	wheel = [144, 37],
	pole = [39, 265],
	stove = slope(150, 0.6).map(Math.round);

//Dolphine's shack: a windowless wall with a small door
export default {
	name: 'rooms.dolphineHouse',
	music: 'brno',
	background: paintBackground,
	walkArea: [0, 168, 34, 166, 100, 183, 110, 183, 140, 171, 165, 163, 180, 158, 196, 154, 300, 154, 320, 157, 320, 173, 278, 171, 262, 186,
		246, 188, 204, 188, 200, 199, 58, 199, 56, 187, 44, 185, 0, 195],
	scaling: view.scaling(154, 199),
	entries: {
		map: { x: 62, y: 188, dir: 'E' },
		door: { x: 164, y: 174, dir: 'S' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('dolphineHouse.bigShotLivesHereNot'); //The big shot lives here? Not a single window.
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'hen',
			baseline: 180,
			draw: paintHen
		},
		{
			id: 'map',
			name: 'dolphineHouse.map',
			side: 'left',
			polygon: [0, 150, 14, 150, 14, 199, 0, 199],
			walkTo: { x: 12, y: 184, dir: 'W' },
			exit: { room: 'brnoMap' }
		},
		{
			id: 'door',
			name: 'dolphineHouse.door',
			...area(inset, door[0], door[1], 0, door[2]),
			walkTo: { x: 160, y: 170, dir: 'N' },
			look: g => g.say('dolphineHouse.smallDoorWithPeephole'), //A small door with a peephole, in a wall with no windows at all.
			exit: { room: 'dolphineDoor' }
		},
		{
			//what is left of the fence, the oil drum and the cart nearest to the camera stand in front of everybody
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

//The light: the clear autumn afternoon of the Brno streets going to evening, with the sun low on the left behind the camera. The smoke
//of the factory makes the sky hazy and warm down at the horizon, and the far chimneys and halls pale in it. The sun lights the end
//wall warmly and leaves the wall with the door in the shade; the shack throws its long shadow away to the right across the yard,
//and so do the slats of the fence, the drum and the cart. The puddles in the mud hold the sky.
function paintBackground(context, width, height) {
	paintDistance(context, width);
	paintYard(context, width, height);
	paintFence(context);
	paintCast(context, width, height);
	paintPath(context);
	paintEndWall(context);
	paintDoorWall(context);
	paintDoor(context);
	paintRoof(context);
	paintNettles(context);
	paintDrum(context, rainBarrel, ['#8a8c88', '#c4c2b4', '#7c7e7c', '#55585c', '#3c3e46'], '#2a3644');
	paintNear(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.38, colors: 192 });
}

//paints only what falls into a shape, given as a flat coordinate list
function within(context, flat, paint) {
	context.save();
	context.beginPath();
	for (let i = 0; i < flat.length; i += 2)
		context.lineTo(flat[i], flat[i + 1]);

	context.clip();
	paint();
	context.restore();
}

//a sky hazy with the smoke of a factory, its chimneys, bare trees and the railway embankment
function paintDistance(context, width) {
	blend(context, 0, 0, width, 100, ['#5e6a8c', '#8c90a8', '#bcaeac', '#e0bc98', '#ecc89c'], 40);
	glow(context, 0, 78, 140, 56, '#f8dcb0', 0.6, 12);
	for (const [x, y, half] of [[40, 14, 60], [200, 8, 70], [292, 30, 44], [120, 26, 44]])
		paintDuskCloud(context, x - half, y, half * 2, -60);

	//the chimneys stand in the haze, lit on the left, and their smoke drifts to the right with its belly warm from the sun
	for (const [x, top, wide] of [[4, 30, 5], [150, 4, 6], [166, 14, 5], [262, 20, 6], [302, 42, 5]]) {
		blend(context, x, top, wide, railY - top, ['#9a8a8c', '#b4a4a2'], 8);
		rect(context, x, top, 1, railY - top, '#e0c4a8');
		rect(context, x + wide - 1, top, 1, railY - top, fade('#4a4064', 0.25));
		rect(context, x, top + 3, wide, 2, '#b8847a');
		rect(context, x, top + 8, wide, 2, '#b8847a');
		rect(context, x, top + 3, 1, 2, '#ecb49c');
		rect(context, x, top + 8, 1, 2, '#ecb49c');
		for (const [index, puff] of [3, 5, 7, 8].entries()) {
			ellipse(context, x + 6 + index * 10, top - 2 - index * 2, puff + 2, Math.round(puff / 2) + 1, '#a8a2b2');
			ellipse(context, x + 5 + index * 10, top - 1 - index * 2, puff, Math.round(puff / 2), '#c8b4b0');
		}
	}

	//the saw-toothed roofs of the halls, their glazed faces turned to the sun
	for (let x = -4; x < width; x += 18) {
		polygon(context, [x, railY, x, railY - 13, x + 18, railY - 7, x + 18, railY], '#948a96');
		track(context, [[x, railY - 13], [x + 17, railY - 7]], fade('#f0d0b0', 0.6), 1);
		rect(context, x, railY - 13, 1, 6, '#e0c8b4');
	}

	const random = seeded(16);
	for (const [x, tall] of [[12, 30], [252, 36], [288, 28], [316, 34]])
		paintTree(context, random, x, railY + 2, -Math.PI / 2, tall / 2.4, 3);

	blend(context, 0, railY, width, 24, ['#80785a', '#66623f', '#525034'], 12);
	speckle(context, 0, railY + 4, width, 20, fade('#a89c64', 0.6), 90, 2);
	rect(context, 0, railY - 1, width, 2, '#4e4a48');
	rect(context, 0, railY - 1, width, 1, '#a89080');
	rect(context, 0, railY + 1, width, 3, '#7c766e');
	for (let x = 0; x < width; x += 4)
		rect(context, x, railY + 1, 2, 1, '#4a4038');
}

//a bare branch that parts into two thinner ones
function paintTree(context, random, x, y, angle, length, forks) {
	const toX = x + Math.cos(angle) * length,
		toY = y + Math.sin(angle) * length;

	track(context, [[x, y], [toX, toY]], '#5a5450', forks > 2 ? 2 : 1);
	if (!forks)
		return;

	for (const turn of [-1, 1])
		paintTree(context, random, toX, toY, angle + turn * (0.3 + random() * 0.4), length * (0.6 + random() * 0.2), forks - 1);
}

//trodden mud, paler far away, with weeds at the foot of the embankment and tufts of grass
function paintYard(context, width, height) {
	blend(context, 0, 104, width, height - 104, ['#8c7c5c', '#8a7458', '#6c5844', '#4a3c32'], 20);
	rect(context, 0, 104, width, 2, '#5c5c38');
	speckle(context, 0, 103, width, 5, '#7a7a46', 120, 4);
	speckle(context, 0, 108, width, 91, fade('#a88e6a', 0.7), 320, 3);
	speckle(context, 0, 108, width, 91, fade('#2e2420', 0.5), 260, 8);
	for (let tuft = 0, random = seeded(5); tuft < 60; tuft++) {
		const y = 110 + Math.floor(random() * 89);
		rect(context, Math.floor(random() * width), y, y < 140 ? 2 : y < 172 ? 3 : 4, 1, '#7a7a46');
	}
}

//the fence at the back of the yard: boards of all heights nailed to two rails, some of them leaning, lit from the front
function paintFence(context) {
	const random = seeded(19),
		on = (right, up) => spot(right, up, 340);

	paintOn(context, on, -70, 140, 16, 19, '#5a4c3c');
	paintOn(context, on, -70, 140, 36, 39, '#5a4c3c');
	for (let right = -70; right < 140; right += 7) {
		const tall = 40 + random() * 14,
			lean = random() * 4 - 2;

		polygon(context, [...on(right + lean, tall), ...on(right + lean + 2.5, tall + 3), ...on(right + lean + 5, tall), ...on(right + 5, 0),
			...on(right, 0)], random() < 0.5 ? '#9a8a6e' : '#887860');

		track(context, [on(right + lean + 5, tall), on(right + 5, 0)], '#4e4236', 1);
	}
}

//the low sun throws the shadows of the shack and of everything that stands in the yard away to the right
function paintCast(context, width, height) {
	const cast = (right, away, tall) => spot(right + sun[0] * tall, 0, away + sun[1] * tall),
		lying = (left, right, away, tall) => [...spot(left, 0, away), ...spot(right, 0, away), ...cast(right, away, tall), ...cast(left, away, tall)];

	paintShadows(context, width, height, [
		[...spot(0, 0, 0), ...cast(0, 0, eaves), ...cast(0, sideLong, eaves), ...spot(0, 0, sideLong)],
		...slats.map(([away, tall]) => [...spot(fenceRight, 0, away), ...spot(fenceRight, 0, away + slatWide), ...cast(fenceRight, away + slatWide, tall),
			...cast(fenceRight, away, tall)]),
		lying(drum[0] - 9, drum[0] + 9, drum[1], 29),
		lying(rainBarrel[0] - 9, rainBarrel[0] + 9, rainBarrel[1], 29),
		lying(128, 160, 52, 26),
		lying(pole[0] - 2, pole[0] + 2, pole[1], 180)
	], '#221e3a', 0.34);
}

//puddles in the mud, and planks laid from the gap in the fence to the door
function paintPath(context) {
	//the far half of a puddle holds the warm haze, the near half the sky higher up
	for (const [x, y, wide, tall] of [[118, 194, 46, 5], [70, 177, 20, 3], [300, 147, 12, 2]]) {
		ellipse(context, x, y, wide + 2, tall + 1, '#3e3428');
		ellipse(context, x, y, wide, tall, '#8a90aa');
		ellipse(context, x, y - Math.floor(tall / 2), wide - 3, Math.ceil(tall / 2), '#c8b4a8');
		rect(context, x - Math.round(wide / 2), y - 1, Math.round(wide / 2), 1, '#f4dcc0');
	}

	for (const [from, to] of [[[-38, -52], [-6, -38]], [[-8, -34], [20, -14]], [[17, -12], [27, 20]], [[25, 22], [16, 44]]])
		paintPlank(context, from, to);
}

//a plank lying in the mud between two places of the yard
function paintPlank(context, [fromRight, fromAway], [toRight, toAway]) {
	const length = Math.hypot(toRight - fromRight, toAway - fromAway),
		half = [(toAway - fromAway) / length * 3.5, (fromRight - toRight) / length * 3.5],
		corners = up => [[fromRight - half[0], fromAway - half[1]], [toRight - half[0], toAway - half[1]], [toRight + half[0], toAway + half[1]],
			[fromRight + half[0], fromAway + half[1]]].flatMap(([right, away]) => spot(right, up, away));

	polygon(context, corners(0), '#3a3026');
	polygon(context, corners(1.8), '#a2885e');
	track(context, [spot(fromRight, 1.8, fromAway), spot(toRight, 1.8, toAway)], '#75603f', 1);
	track(context, [spot(fromRight - half[0], 1.8, fromAway - half[1]), spot(toRight - half[0], 1.8, toAway - half[1])], fade('#f8d8a8', 0.45), 1);
}

//the chevron of the roof's edge over the end wall, between two heights under the roof
function gable(low, high) {
	const edge = up => [spot(6, 87 + up, -5), spot(-endWide / 2, 118 + up, -5), spot(-endWide - 6, 87 + up, -5)];
	return [...edge(high), ...edge(low).reverse()].flat();
}

//bricks where the plaster has fallen off a wall: rows from a height up, each between two places along the wall. The edge of the plaster
//catches the sun where the wall is lit
function paintBrickwork(context, surface, low, rows, colors, lit = false) {
	const random = seeded(Math.round(low * 7 + rows[0][0] + rows[0][1]));
	for (const [row, [from, to]] of rows.entries()) {
		const up = low + row * 3.4;
		paintOn(context, surface, from, to, up, up + 3.4, '#a89a84');
		for (let brick = from - row % 2 * 4.5; brick < to; brick += 9) {
			const start = Math.max(from, brick),
				stop = Math.min(to, brick + 8);

			if (stop > start)
				paintOn(context, surface, start, stop, up + 0.9, up + 3.4, colors[Math.floor(random() * colors.length)]);
		}

		if (lit)
			paintOn(context, surface, from === 0 ? to : from - 1, from === 0 ? to + 1 : from, up, up + 3.4, '#f8e0b4');
	}
}

//the end wall in the sun: crumbling plaster, the damp that climbs it from the ground, and the outline of a window bricked up long ago
function paintEndWall(context) {
	const random = seeded(11),
		wall = [...end(endWide), ...end(endWide, eaves), ...end(endWide / 2, 118), ...end(0, eaves), ...end(0)],
		damp = Array.from({ length: 17 }, (_, index) => [Math.min(endWide, index * 7.5), 11 + random() * 9]),
		reds = ['#9a5a42', '#864c38', '#a8684c'],
		on = (from, to, low, high, color) => paintOn(context, end, from, to, low, high, color);

	paintShaded(context, wall, ['#dcb686', '#eac48e', '#f4ce98'], 16, true);
	within(context, wall, () => {
		speckle(context, 28, 34, 80, 146, fade('#fff0d0', 0.4), 150, 6);
		speckle(context, 28, 34, 80, 146, fade('#5a4630', 0.35), 150, 7);
		polygon(context, gable(-11, -3.5), fade('#221e3a', 0.22));
	});
	polygon(context, [...damp.flatMap(([across, up]) => end(across, up + 5)), ...end(endWide), ...end(0)], fade('#5a4a30', 0.25));
	polygon(context, [...damp.flatMap(([across, up]) => end(across, up)), ...end(endWide), ...end(0)], fade('#3a3020', 0.35));
	for (const [across, top, tall] of [[16, 94, 20], [34, 104, 13], [88, 100, 26], [104, 90, 16]])
		on(across, across + 2.6, top - tall, top, fade('#6a5434', 0.25));

	paintBrickwork(context, end, 5, [[0, 10], [0, 15], [0, 12], [0, 19], [0, 15], [0, 9], [0, 6]], reds, true);
	paintBrickwork(context, end, 66, [[108, endWide], [101, endWide], [104, endWide], [97, endWide], [103, endWide], [110, endWide]], reds, true);
	paintBrickwork(context, end, 8, [[104, endWide], [98, endWide], [102, endWide], [109, endWide]], reds, true);

	//the window that was, with its lintel and its sill, bricked up with whatever was at hand; the lintel and the left side
	//of the opening shade the bricks, and the sill throws its shadow on the wall
	on(40, 78, 72, 77, '#a08a64');
	on(40, 78, 76, 77, '#dcc498');
	paintBrickwork(context, end, 38, Array.from({ length: 10 }, () => [43, 75]), ['#8a6a54', '#a07a5c', '#907868', '#7a5c4a']);
	on(43, 75, 68.5, 72, fade('#1a1420', 0.35));
	on(71, 75, 38, 68.5, fade('#1a1420', 0.35));
	on(75, 76, 38, 72, '#6a5c40');
	on(42, 43, 38, 72, '#f6e2ba');
	on(39, 79, 34.5, 38, '#d4c4a0');
	on(39, 79, 37, 38, '#f8e8c4');
	on(39, 79, 33.5, 34.5, '#6a5c40');
	on(37, 79, 30.5, 33.5, fade('#221e3a', 0.25));
	on(37, 40, 72, 77, fade('#221e3a', 0.25));

	track(context, [end(42, 77), end(34, 84), end(31, 95), end(24, 101)], '#8a7048', 1);
	track(context, [end(92, 30), end(86, 37), end(84, 48), end(77, 52)], '#8a7048', 1);
	track(context, [end(84, 48), end(88, 56)], '#8a7048', 1);
}

//the wall with the door, in the shade: the same plaster with a strip of deeper shadow under the eaves, and the box where all
//the telephone lines of the district seem to end
function paintDoorWall(context) {
	const random = seeded(12),
		wall = outline(side, 0, sideLong, 0, eaves),
		damp = Array.from({ length: 23 }, (_, index) => [index * 10, 11 + random() * 9]),
		face = (along, up) => spot(3, up, along),
		reds = ['#7c4c40', '#6c4238', '#865646'];

	paintShaded(context, wall, ['#9a8676', '#a8927e', '#b29e8a'], 12, true);
	within(context, wall, () => {
		speckle(context, 104, 64, 134, 112, fade('#d8c4a8', 0.35), 150, 9);
		speckle(context, 104, 64, 134, 112, fade('#3a2c28', 0.35), 150, 10);
	});
	paintOn(context, side, 0, sideLong, eaves - 10, eaves, fade('#221e3a', 0.22));
	polygon(context, [...damp.flatMap(([along, up]) => side(along, up + 5)), ...side(sideLong), ...side(0)], fade('#4a3c30', 0.25));
	polygon(context, [...damp.flatMap(([along, up]) => side(along, up)), ...side(sideLong), ...side(0)], fade('#2e2620', 0.35));
	for (const [along, tall] of [[18, 24], [84, 16], [118, 34], [186, 20]])
		paintOn(context, side, along, along + 3, eaves - tall, eaves, fade('#4a3c30', 0.25));

	paintBrickwork(context, side, 5, [[0, 8], [0, 12], [0, 17], [0, 11], [0, 14], [0, 7], [0, 4]], reds);
	paintBrickwork(context, side, 50, [[204, sideLong], [194, sideLong], [186, sideLong], [190, sideLong], [198, sideLong], [208, sideLong]], reds);
	paintBrickwork(context, side, 8, [[206, sideLong], [198, sideLong], [202, sideLong], [210, sideLong]], reds);
	track(context, [side(98, 22), side(106, 30), side(108, 42), side(118, 48)], '#6a5644', 1);
	track(context, [side(108, 42), side(104, 52)], '#6a5644', 1);

	paintBox(context, view, box(0, 3, 162, 150, 75, 59), { top: '#7a7e82', side: '#b0b0ac', front: '#f0e8dc' });
	paintOn(context, face, 151, 152, 59, 75, '#e4dcd0');
	paintOn(context, face, 153, 159, 70, 71.5, '#6a7278');
	paintOn(context, face, 158, 160, 61.5, 64, '#30d050');
	paintOn(context, side, 162, 164, 57, 73, fade('#221e3a', 0.3));
}

//a low door of planks set back in the wall, with a peephole, a padlock bigger than it needs and a step worn hollow
function paintDoor(context) {
	const [from, to, tall] = door,
		on = (start, stop, low, high, color) => paintOn(context, inset, start, stop, low, high, color);

	paintOn(context, side, from - 3, to + 3, 0, tall + 4, '#3a2e22');
	paintOn(context, side, from - 3, to + 3, tall + 2.6, tall + 4, '#8a7254');
	on(from, to, 0, tall, '#5c452e');
	for (const [index, color] of ['#664e34', '#58422c', '#6a5238', '#5e4830'].entries()) {
		on(from + index * 7, from + index * 7 + 6, 0, tall, color);
		on(from + index * 7 + 6, from + index * 7 + 7, 0, tall, '#2e2218');
	}

	for (const up of [5, 49]) {
		on(from + 1, to - 1, up, up + 4.5, '#4a3624');
		on(from + 1, to - 1, up + 3.4, up + 4.5, '#7a6044');
		for (const nail of [3, 10, 17, 24])
			on(from + nail, from + nail + 1.3, up + 1.4, up + 2.6, '#c8bcac');
	}

	//the door sits deep in its frame: the near jamb and the lintel shade it, the far jamb catches the sun
	on(from, from + 5, 0, tall, fade('#140c10', 0.35));
	on(from, to, tall - 5, tall, fade('#140c10', 0.35));
	polygon(context, [...spot(-3, tall, to), ...spot(0, tall, to), ...spot(0, 0, to), ...spot(-3, 0, to)], '#e0c08c');
	paintSlide(context, '#8a9094');
	on(42, 54, 45.4, 46.5, '#c8c4bc');

	//the hasp with a padlock bigger than it needs, hanging open while he is at home, and the handle
	paintOn(context, side, from - 6, from + 5, 27, 30, '#8a9094');
	paintOn(context, side, from - 5, from - 3.8, 22, 29, '#b8c0c4');
	paintOn(context, side, from - 5, from - 0.5, 22, 23.2, '#b8c0c4');
	paintOn(context, side, from - 6, from + 1, 13, 21, '#c8a848');
	paintOn(context, side, from - 6, from + 1, 19.8, 21, '#f8e090');
	paintOn(context, side, from - 3.2, from - 1.8, 15, 18, '#2a2418');
	on(to - 6, to - 3.5, 24, 33, '#8a9094');
	on(to - 6, to - 5, 24, 33, '#d8d4cc');

	//the step, lit on the side that faces the sun
	paintBox(context, view, box(0, 10, to + 4, from - 4, 5), { top: '#8e887e', side: '#5e5a58', front: '#c4b8a2' });
	polygon(context, [...spot(2, 5.1, to - 6), ...spot(8, 5.1, to - 6), ...spot(8, 5.1, from + 6), ...spot(2, 5.1, from + 6)], '#7a746c');
}

//the peephole with its slide closed, or whatever is seen when it is open
function paintSlide(context, color) {
	paintOn(context, inset, 41, 55, 38, 48, '#2a2e32');
	paintOn(context, inset, 42, 54, 39.4, 46.6, color);
}

//a roof of two halves, tar paper and corrugated iron, with everything that keeps it from flying away, and what a big shot needs on it
function paintRoof(context) {
	const middle = 108,
		under = (along, up) => spot(6, up, along),
		[dishX, dishY] = slope(22, 0.7).map(Math.round),
		[pipeX, pipeY] = stove;

	shadeOn(context, slope, -5, middle, 0, 1, ['#625a5c', '#4c484e', '#3e3c44'], 12, true);
	paintOn(context, slope, 30, 56, 0.25, 0.7, '#6a625c');
	track(context, [slope(30, 0.7), slope(56, 0.7)], '#9a8a7c', 1);
	paintOn(context, slope, 70, 92, 0.1, 0.5, '#302e30');
	track(context, [slope(-5, 0.45), slope(middle, 0.45)], '#2a282a', 1);
	shadeOn(context, slope, middle - 2, sideLong + 5, 0, 1, ['#c4b49c', '#a8a094', '#86848a'], 12, true);
	for (let along = middle; along < sideLong + 5; along += 9) {
		track(context, [slope(along, 1), slope(along, 0)], fade('#3a3438', 0.4), 1);
		track(context, [slope(along + 2.4, 1), slope(along + 2.4, 0)], fade('#f8e4c4', 0.3), 1);
	}

	paintOn(context, slope, 124, 142, 0.15, 0.6, fade('#a45a30', 0.4));
	paintOn(context, slope, 128, 138, 0.25, 0.5, fade('#a45a30', 0.4));
	paintOn(context, slope, 180, 204, 0.4, 0.9, fade('#a45a30', 0.4));
	track(context, [slope(-5, 1), slope(sideLong + 5, 1)], '#2e2a30', 1);

	//the tyres and the bricks that hold the roof down, lit on the left, throw their shadows to the right
	for (const [along, up] of [[10, 0.3], [76, 0.66], [126, 0.4], [190, 0.62]]) {
		const [x, y] = slope(along, up).map(Math.round),
			big = size(-20, along);

		ellipse(context, x + 4, y + 1, Math.round(9 * big), Math.round(3 * big), fade('#1a1628', 0.35));
		ellipse(context, x, y, Math.round(9 * big), Math.round(4 * big), '#1c1c20');
		ellipse(context, x, y - 1, Math.round(8 * big), Math.round(3 * big), '#34343a');
		ellipse(context, x, y - 1, Math.round(4 * big), 1, '#121214');
		rect(context, x - Math.round(7 * big), y - 3, 4, 1, '#8a7670');
	}

	for (const [along, up] of [[48, 0.5], [100, 0.3], [160, 0.3], [212, 0.35]]) {
		const [x, y] = slope(along, up).map(Math.round),
			big = size(-20, along),
			wide = Math.round(9 * big);

		rect(context, x + wide, y - 2, 3, 3, fade('#1a1628', 0.35));
		rect(context, x, y - 3, wide, 4, '#8e5440');
		rect(context, x, y - 3, wide, 1, '#e09070');
		rect(context, x, y - 3, 1, 4, '#c47a5c');
	}

	//the board along the edge of the roof over the end wall, and the gutter that sags towards the rain barrel
	polygon(context, gable(-3.5, 0), '#a48a68');
	polygon(context, gable(-1, 0), '#3e3a40');
	polygon(context, [...under(-5, 87), ...under(sideLong + 7, 82), ...under(sideLong + 7, 78), ...under(-5, 83)], '#5c6266');
	track(context, [under(-5, 87), under(sideLong + 7, 82)], '#b8ac9c', 1);
	for (const along of [28, 92, 150, 204])
		paintOn(context, under, along, along + 1.6, 79, 88, '#3a3e42');

	paintOn(context, under, sideLong + 5, sideLong + 8, 60, 80, '#5c6266');
	paintOn(context, under, sideLong + 5, sideLong + 6, 60, 80, '#b8ac9c');

	//a crooked stovepipe with its hat
	polygon(context, [pipeX + 3, pipeY - 3, pipeX + 17, pipeY - 1, pipeX + 18, pipeY + 2, pipeX + 3, pipeY], fade('#1a1628', 0.3));
	polygon(context, [pipeX - 3, pipeY, pipeX - 3, pipeY - 10, pipeX - 5, pipeY - 16, pipeX, pipeY - 18, pipeX + 2, pipeY - 11, pipeX + 2, pipeY],
		'#4a4644');

	track(context, [[pipeX - 2, pipeY - 1], [pipeX - 2, pipeY - 10], [pipeX - 4, pipeY - 16]], '#a8907c', 1);
	rect(context, pipeX - 4, pipeY - 11, 7, 2, '#2e2a2a');
	rect(context, pipeX - 7, pipeY - 22, 9, 2, '#3a3634');
	rect(context, pipeX - 5, pipeY - 20, 1, 3, '#3a3634');
	rect(context, pipeX, pipeY - 20, 1, 3, '#3a3634');

	//the only new thing far and wide
	rect(context, dishX + 6, dishY - 2, 10, 2, fade('#1a1628', 0.35));
	rect(context, dishX, dishY - 16, 3, 16, '#8a9298');
	rect(context, dishX, dishY - 16, 1, 16, '#e0dcd4');
	rect(context, dishX - 3, dishY - 2, 9, 2, '#6a7278');
	rect(context, dishX - 1, dishY - 25, 8, 8, '#5a6268');
	ellipse(context, dishX - 2, dishY - 22, 10, 15, '#707a82');
	ellipse(context, dishX - 4, dishY - 22, 9, 15, '#fff8ec');
	ellipse(context, dishX - 4, dishY - 22, 8, 13, '#aab2be');
	ellipse(context, dishX - 3, dishY - 20, 6, 10, '#c4c8cc');
	ellipse(context, dishX - 2, dishY - 18, 5, 8, '#f0e8dc');
	track(context, [[dishX - 4, dishY - 8], [dishX - 20, dishY - 20]], '#3a4046', 2);
	track(context, [[dishX - 5, dishY - 35], [dishX - 20, dishY - 21]], '#4a5258', 1);
	rect(context, dishX - 24, dishY - 23, 6, 5, '#2a3036');
	rect(context, dishX - 19, dishY - 22, 2, 3, '#e8ecf0');
}

//stinging nettles along the walls
function paintNettles(context) {
	const random = seeded(21),
		nettle = (right, away) => {
			const [x, foot] = place(right, 0, away),
				tall = Math.round((6 + random() * 11) * size(right, away));

			rect(context, x, foot - tall, 1, tall, '#3c5228');
			for (let y = foot - tall; y < foot - 2; y += 3) {
				rect(context, x - 2, y + 1, 2, 1, '#7c9a48');
				rect(context, x + 1, y, 2, 1, '#4c6634');
			}
		};

	for (const [from, to] of [[22, 44], [82, 112]]) {
		for (let across = from; across < to; across += 3 + random() * 5)
			nettle(-across, -2);
	}

	for (const [from, to] of [[74, 98], [120, 146], [174, 210]]) {
		for (let along = from; along < to; along += 4 + random() * 6)
			nettle(2, along);
	}
}

//where a drum that stands so far to the right and so far away is on the screen: the middle of its foot, its top, half its width,
//and how deep the rounds of its foot and of its top look
function measureDrum([right, away]) {
	const [x, foot] = spot(right, 0, away),
		big = size(right, away),
		deep = up => (spot(right, up, away - 9.5)[1] - spot(right, up, away + 9.5)[1]) / 2;

	return { x, foot, big, top: foot - 29 * big, wide: 9.5 * big, deep: [deep(0), deep(29)] };
}

//the near half of a round lying flat, from its right end to its left
function arc(x, y, wide, deep) {
	return Array.from({ length: 9 }, (_, step) => [x + Math.cos(step * Math.PI / 8) * wide, y + Math.sin(step * Math.PI / 8) * deep]);
}

//the body of such a drum down to its rounded foot, and its top, as shapes
function drumShapes(drum) {
	const { x, foot, top, wide, deep } = measureDrum(drum);
	return [[x - wide, top, x + wide, top, ...arc(x, foot, wide, deep[0]).flat()], oval(x, top, wide, deep[1])];
}

//a drum lit from the left: its body with two hoops, rusty towards the ground, its rim and its lid, or what is in it
function paintDrum(context, drum, colors, lid) {
	const { x, foot, big, top, wide, deep } = measureDrum(drum),
		[body, round] = drumShapes(drum),
		tall = foot - top;

	paintShaded(context, body, colors, 10, true);
	within(context, body, () => {
		rect(context, Math.floor(x - wide), Math.round(foot - tall * 0.45), Math.ceil(wide * 2), Math.ceil(tall), fade('#6e3a22', 0.4));
		rect(context, Math.floor(x - wide), Math.round(foot - tall * 0.2), Math.ceil(wide * 2), Math.ceil(tall), fade('#6e3a22', 0.4));
	});
	for (const part of [0.32, 0.66]) {
		track(context, arc(x, top + tall * part, wide, deep[1] + (deep[0] - deep[1]) * part), fade('#141c26', 0.7), Math.max(1, Math.round(big * 1.4)));
		track(context, arc(x, top + tall * part - big, wide, deep[1] + (deep[0] - deep[1]) * part).slice(5), fade('#d8e4e8', 0.5), 1);
	}

	polygon(context, round, colors[1]);
	polygon(context, oval(x, top, wide - 1.6 * big, Math.max(0.5, deep[1] - 0.8 * big)), lid);
}

//nearest to the camera: what is left of the fence, an oil drum and the cart with a monitor that nobody will repair
function paintNear(context) {
	const { x, top, big } = measureDrum(drum);

	paintSlats(context);
	paintDrum(context, drum, ['#5a7a8e', '#9cbac8', '#4e6e82', '#2e4454', '#1e2a38'], '#42606e');
	ellipse(context, Math.round(x - 5 * big), Math.round(top), 3, 1, '#1e2a38');
	rect(context, Math.round(x + 2 * big), Math.round(top) - 1, 5, 1, '#c8dce4');
	paintCart(context);
}

//the two rails of the broken fence and its slats, whole ones with a point and broken ones with splinters, as shapes
function slatShapes() {
	const on = (away, up) => spot(fenceRight, up, away);
	return [
		...[13, 34].map(up => [...on(-74, up + 4.5), ...on(-33, up + 4.5), ...on(-33, up), ...on(-74, up)]),
		...slats.map(([away, tall, lean]) => [
			...on(away + lean, tall),
			...(tall < 35 ? [...on(away + lean + 1.5, tall - 6), ...on(away + lean + 3, tall + 3), ...on(away + lean + 4.4, tall - 4)] :
				on(away + lean + slatWide / 2, tall + 4)),
			...on(away + lean + slatWide, tall),
			...on(away + slatWide, 0),
			...on(away, 0)
		])
	];
}

//the fence is seen from its shaded side: weathered boards nailed to the rails, with the sun on their near edges
function paintSlats(context) {
	const [upper, lower, ...boards] = slatShapes();
	for (const rail of [upper, lower]) {
		polygon(context, rail, '#7a6850');
		track(context, [rail.slice(0, 2), rail.slice(2, 4)], '#c8b088', 1);
		track(context, [rail.slice(6, 8), rail.slice(4, 6)], '#4e4236', 1);
	}

	for (const [index, board] of boards.entries()) {
		const [away, tall, lean] = slats[index];
		polygon(context, board, index % 2 ? '#94805e' : '#867256');
		for (const grain of [1.8, 3.6])
			track(context, [spot(fenceRight, tall - 6, away + lean + grain), spot(fenceRight, 2, away + grain)], fade('#4e4032', 0.45), 1);

		track(context, [board.slice(-6, -4), board.slice(-4, -2)], '#4e4236', 2);
		track(context, [board.slice(0, 2), board.slice(-2)], '#f4dcb0', 1);
		for (const up of [15.5, 36.5].filter(rail => rail < tall - 6))
			rect(context, ...place(fenceRight, up, away + slatWide / 2), 2, 2, '#2e2620');
	}
}

//the cart: its bed and what lies on it, its wheel, the near shaft, the leg it rests on and the far shaft, as shapes
function cartShapes() {
	const bed = boxFaces(view, cart),
		screen = boxFaces(view, monitor),
		at = (right, up) => spot(right, up, 38),
		[x, y] = spot(wheel[0], 9.5, wheel[1]),
		big = size(...wheel);

	return [bed.top, screen.top, screen.front, bed.front, oval(x, y, 9 * big, 9.5 * big),
		[...at(106, 25), ...at(128, 25), ...at(128, 22), ...at(106, 22)], [...at(129, 14), ...at(132.5, 14), ...at(132.5, 0), ...at(129, 0)],
		[...spot(108, 25, 64), ...spot(128, 25, 64), ...spot(128, 22, 64), ...spot(108, 22, 64)]];
}

//a hand cart of boards on a wheel with a tyre, lit from the left, and on it a monitor with a smashed screen
function paintCart(context) {
	const [inside, , , boards, tyre, shaft, leg, farShaft] = cartShapes(),
		at = (from, to, low, high, color) => polygon(context, [...spot(from, high, 38), ...spot(to, high, 38), ...spot(to, low, 38), ...spot(from, low, 38)], color),
		glass = (right, up) => view.spot(monitor.left + right, monitor.low + up, monitor.near),
		[x, y] = spot(wheel[0], 9.5, wheel[1]),
		big = size(...wheel);

	polygon(context, farShaft, '#86683e');
	polygon(context, leg, '#7a6040');
	polygon(context, inside, '#3a2e22');
	paintBox(context, view, monitor, { top: '#f0e6cc', front: '#d6caa8' });
	polygon(context, [...glass(2, 17), ...glass(16, 17), ...glass(16, 5), ...glass(2, 5)], '#1c2420');
	for (const [right, up] of [[3, 15], [14, 16], [5, 6], [15, 7], [9, 17], [2, 10]])
		track(context, [glass(9, 11), glass(right, up)], '#8aa094', 1);

	polygon(context, [...glass(0, 4), ...glass(18, 4), ...glass(18, 2), ...glass(0, 2)], fade('#221e3a', 0.2));
	paintShaded(context, boards, ['#c8a26c', '#b08a54', '#8e6c42'], 8);
	at(128, 160, 25.2, 26, '#ecd0a0');
	at(128, 160, 21.6, 22.2, '#6a5034');
	at(128, 160, 17.6, 18.2, '#6a5034');
	at(128, 129.6, 14, 26, '#4a4038');
	at(157, 158.6, 14, 26, '#4a4038');
	polygon(context, shaft, '#b8945e');
	track(context, [shaft.slice(0, 2), shaft.slice(2, 4)], '#ecd0a0', 1);
	polygon(context, tyre, '#222226');
	polygon(context, oval(x, y, 6.4 * big, 6.8 * big), '#9a5a34');
	polygon(context, oval(x - big, y - big, 4.4 * big, 4.8 * big), '#b87044');
	polygon(context, oval(x, y, 1.9 * big, 2 * big), '#2a2a2e');
	track(context, arc(x, y, 8 * big, -8.4 * big).slice(4, 8), '#5a5a62', 1);
}

//everything that stands in front of the figures
function nearShapes() {
	return [...slatShapes(), ...drumShapes(drum), ...cartShapes()];
}

//what moves here: a train on the embankment, smoke, drops from the gutter, and Dolphine who checks who is there.
//The pole with the telephone lines stands in front of the train, so it is drawn here too
function paintLife(context, time) {
	const [pipeX, pipeY] = stove,
		[dropX, dropY] = place(6, 60, sideLong + 6.5),
		water = Math.round(measureDrum(rainBarrel).top),
		drop = time % 1500,
		check = time % 14000 - 10500;

	paintTrain(context, time % 34000);
	paintLines(context);
	for (let puff = 0; puff < 6; puff++) {
		const part = (time / 5200 + puff / 6) % 1;
		ellipse(context, Math.round(pipeX - 3 + part * 34 + Math.sin(part * 9 + puff) * 2), Math.round(pipeY - 24 - part * 26), Math.round(2 + part * 7),
			Math.round(2 + part * 4), fade('#6e6c6c', 0.6 * (1 - part)));
	}

	if (drop < 420)
		rect(context, dropX, dropY + Math.round((water - dropY) * (drop / 420) ** 2), 1, 2, '#c8d4dc');
	else if (drop < 800)
		ellipse(context, dropX, water, Math.round((drop - 420) / 120) + 1, 1, '#6a808c');

	//the slide opens, a pair of eyes looks left and right, and it shuts again
	if (check > 0 && check < 2800) {
		const look = Math.floor(check / 700) % 2;
		paintSlide(context, '#5a4434');
		paintOn(context, inset, 43, 53, 40.6, 45.4, '#b88a6a');
		for (const eye of [44, 49]) {
			paintOn(context, inset, eye, eye + 3.6, 42, 44.4, '#f4f0e8');
			paintOn(context, inset, eye + look * 1.8, eye + look * 1.8 + 1.8, 42, 44.4, '#181818');
		}
	}
}

//a goods train that passes behind the house: an engine and its wagons, seen only on both sides of it
function paintTrain(context, part) {
	const front = part * 0.085 - 20;
	if (front > 600)
		return;

	clipped(context, [[0, 0, 29, 100], [247, 0, 73, 100]], () => {
		for (const [index, color] of ['#8a4038', '#5e564c', '#5e564c', '#4e5c50', '#6a5a4a', '#5e564c', '#4e5c50'].entries()) {
			const x = Math.round(front - 36 - index * 38);
			rect(context, x, railY - 15, 35, 12, color);
			rect(context, x, railY - 15, 35, 1, '#9a948a');
			if (index === 0) {
				rect(context, x + 27, railY - 13, 6, 4, '#2a3038');
				rect(context, x + 4, railY - 13, 6, 4, '#2a3038');
				rect(context, x, railY - 7, 35, 2, '#d8c890');
			}
			else {
				for (let rib = 5; rib < 35; rib += 6)
					rect(context, x + rib, railY - 14, 1, 11, '#3e3a36');
			}

			rect(context, x - 3, railY - 4, 38, 1, '#26262a');
			for (const axle of [4, 9, 25, 30])
				rect(context, x + axle, railY - 3, 3, 2, '#1c1c20');
		}
	});
}

//the pole and a bundle of lines far too thick for a shack
function paintLines(context) {
	const [x, foot] = place(pole[0], 0, pole[1]),
		top = place(pole[0], 180, pole[1])[1],
		[boxX, boxY] = place(3, 75, 156);

	rect(context, x - 1, top, 3, foot - top, '#5a4a3a');
	rect(context, x - 1, top, 1, foot - top, '#78644e');
	rect(context, x - 8, top + 6, 17, 2, '#4a3c2e');
	for (const insulator of [-7, -3, 1, 7])
		rect(context, x + insulator, top + 3, 1, 3, '#d8dcd8');

	for (let line = 0; line < 3; line++) {
		track(context, [[x - 7 + line * 4, top + 4], [x - 22, top + 32 + line * 3], [x - 40, top + 52 + line * 3], [boxX + 1, boxY - 3 + line]], '#1e1e22', 1);
		track(context, [[x - 7 + line * 4, top + 4], [x + 24, top + 12 + line * 3], [320, top + 10 + line * 3]], '#1e1e22', 1);
	}
}

//a hen that walks to and fro in the mud and pecks at whatever she finds
function paintHen(context, time) {
	const round = time % 16000,
		out = round < 8000,
		way = Math.min(1, round % 8000 / 5200),
		walking = way < 1,
		x = Math.round(150 + 42 * (out ? way : 1 - way)),
		dir = out ? 1 : -1,
		peck = !walking && Math.floor(time / 260) % 3 === 1,
		step = walking ? Math.floor(time / 160) % 2 : 0,
		part = partPainter(context, x, 181, dir, 1.3, true);

	part(-2 + step, 4, 1, 4, '#d89030');
	part(1 - step, 4, 1, 4, '#d89030');
	part(-5, 10, 10, 5, '#e8e0d0');
	part(-4, 5, 8, 1, '#c0b8a8');
	part(-7, 13, 3, 5, '#e8e0d0');
	part(-3, 9, 5, 2, '#c8c0b0');
	const head = peck ? 6 : 15 - step;
	if (!peck)
		part(3, head - 2, 3, 4, '#e8e0d0');

	part(4, head, 3, 3, '#e8e0d0');
	part(4, head + 1, 2, 1, '#d02828');
	part(7, head - 1, 2, 1, '#e8a030');
	part(6, head - 1, 1, 1, '#181818');
}
