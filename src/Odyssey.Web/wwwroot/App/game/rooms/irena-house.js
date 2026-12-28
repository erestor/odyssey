import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { sideExit } from '../brno.js';
import { irenaCostume } from '../irena.js';
import { paintPerson } from '../people.js';
import { area, camera, outline, paintBox, paintChimneySmoke, paintOn, paintShaded, paintShadows, shadeOn } from '../view.js';

//The house is seen at an angle from the street by its gate: its front runs away to the left, towards a point far beyond the left edge,
//while the path from the gate to the porch, like everything square to the front, runs towards a point at the right edge. The camera
//stands higher than a man, so it looks over the fence into the garden.
const view = camera([125, 64], 100, 345, -0.5),
	wall = 381, //how far away the front of the house stands
	house = { left: -262, right: 40, high: 146 },
	door = -110, //the middle of the porch with the door, and of the path to it
	porch = { left: door - 36, right: door + 36, high: 78, far: wall, near: wall - 26 },
	fence = { away: 262, high: 20 },
	gate = [door - 16, door + 16], //the gap in the fence
	room = { left: -132, right: -80, low: 98, high: 136 }, //Irena's window
	balcony = { left: -240, right: -160, low: 86, high: 90, far: wall, near: wall - 24 },
	hedge = { left: -302, right: -290, high: 24, far: 520, near: fence.away },
	neighbour = { left: -640, right: -430, high: 80, ridge: 135, far: 570, near: 410 },
	bins = [[-52, 246], [-24, 240]],
	front = (right, up = 0) => view.spot(right, up, wall),
	glazed = (right, up = 0) => view.spot(right, up, porch.near), //the front of the porch
	floor = (...places) => places.flatMap(([right, away]) => view.spot(right, 0, away).map(Math.round)),
	//a round thing lying on the ground, so wide and so deep
	pool = (right, away, wide, deep) => Array.from({ length: 16 }, (_, step) =>
		view.spot(right + Math.cos(step * Math.PI / 8) * wide, 0, away + Math.sin(step * Math.PI / 8) * deep)).flat(),
	pane = area(front, room.left, room.right, room.low, room.high), //her window on the screen, the bar between its wings and its sill
	bar = Math.round(front((room.left + room.right) / 2)[0]),
	sill = pane.y + pane.height,
	gnome = floor([-186, 338]),
	post = floor([gate[0], fence.away]), //the foot of the gate post that the cat sits on
	posts = [gate[0] - 8, gate[1]], //the left sides of both gate posts
	leaves = ['#8a5a28', '#b0742c', '#c8983c'],
	frame = '#f4f0e4', //the white of the window frames in the sun
	shadow = '#263050', //what the shadows of the low morning sun lean to
	calls = g => g.flag('irenaCalls');

//Irena's family house by Skalka: ring, and she calls down that it's open
export default {
	name: 'rooms.irenaHouse',
	music: 'prague',
	//the pavement along the fence, and through the gate the path up to the slabs before the porch
	walkArea: [...floor([-289, 256], [door - 14, 256], [door - 14, 322], [door - 40, 322], [door - 40, 341], [door + 52, 341], [door + 52, 322],
		[door + 14, 322], [door + 14, 256], [-66, 256]), 0, 199],
	scaling: view.scaling(155, 199),
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: floor([door, 340])[0], y: floor([door, 340])[1], dir: 'S', sound: 'door' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'fence',
			baseline: 3,
			draw: context => paintFence(context, -420, gate[0] - 8)
		},
		{
			//the far post of the gate with its open wing, which whoever comes up the path passes in front of
			id: 'gate',
			baseline: floor([door - 14, 322])[1],
			draw: paintGate
		},
		{
			//the near post, and the fence with the letter box beside it, stand in front of who is on the path but not on the pavement
			id: 'nearPost',
			baseline: floor([gate[1], fence.away])[1],
			draw: context => {
				paintPost(context, posts[1]);
				paintFence(context, gate[1] + 8, 80);
				paintLetterBox(context);
			}
		},
		{
			//the dustbins stand in front of everybody
			id: 'bins',
			baseline: 1000,
			draw: context => {
				for (const [right, away] of bins)
					paintBin(context, right, away);
			}
		},
		sideExit('map', 'irenaHouse.prague', 'left', 'pragueMap'),
		{
			id: 'house',
			name: 'irenaHouse.house',
			polygon: [...front(house.left, 0), ...front(house.left, 170), 320, 0, 320, 168].map(Math.round),
			look: g => g.say('irenaHouse.ordinaryFamilyHouseGardenGnome') //An ordinary family house. A garden gnome, a satellite dish, and adventure posters in the upstairs window.
		},
		{
			id: 'door',
			name: 'irenaHouse.door',
			...area(glazed, door - 15, door + 15, 0, 66),
			walkTo: { x: floor([door, 340])[0], y: floor([door, 340])[1], dir: 'N' },
			look: g => g.say('irenaHouse.frontDoor'), //The front door.
			interact: async g => {
				if (!g.flag('irenaOpen')) {
					g.sound('locked');
					await g.say('irenaHouse.lockedThereIsBell'); //Locked. There is a bell.
					return;
				}

				await g.goTo('irenaRoom', 'door');
			}
		},
		{
			id: 'bell',
			name: 'irenaHouse.bell',
			...area(front, -65, -52, 36, 57),
			walkTo: { x: floor([-70, 338])[0], y: floor([-70, 338])[1], dir: 'N' },
			look: g => g.say('irenaHouse.bellNoNameOnIt'), //A bell. No name on it.
			interact: ring
		}
	]
};

async function ring(g) {
	g.sound('doorbell');
	await g.say('irenaHouse.ring'); //(ring)
	await g.wait(800);
	g.setFlag('irenaCalls', { since: g.time });
	await g.say('irena', 'irenaHouse.itsOpenUpstairsDoor'); //It's open! Upstairs, the door with the posters!
	g.setFlag('irenaCalls', null);
	g.setFlag('irenaOpen');
	await g.goTo('irenaRoom', 'door');
}

//The light: a clear autumn morning, the morning after the arrest. The sun is still low, on the right behind the camera, its light pale
//and cool except where it falls straight on the front of the house; a mist lies over the neighbourhood and the lawn, and the long blue
//shadows fall to the left and away from the camera, those of the porch, the balcony and the dish up the wall.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 76, ['#6c8cc0', '#94b0d4', '#bccce0', '#e0e0dc', '#f4e8cc'], 30);
	glow(context, 30, 66, 130, 44, '#fff4d8', 0.6, 14);
	for (const [x, y, length] of [[4, 8, 44], [58, 22, 30], [100, 5, 26]])
		paintWisp(context, x, y, length);

	paintSkalka(context, width);
	paintGarden(context, width, height);
	paintHouse(context, width, height);
	paintPorch(context);
	paintGnome(context);
	paintTree(context);
	paintStreet(context, width, height);
	finish(context, width, height, { light: '#f8f0dc', shade: '#22304c', tone: 0.18, vignette: 0.3, colors: 192 });
}

//a thin morning cloud, grey-blue, with its belly lit by the low sun
function paintWisp(context, x, y, length) {
	const half = Math.round(length / 2);
	ellipse(context, x + half, y + 1, half, 3, '#fff0dc');
	ellipse(context, x + half - 3, y - 1, half - 4, 3, '#c4cce0');
	ellipse(context, x + Math.round(length * 0.35), y - 2, Math.round(half / 2), 2, '#d4dae8');
}

//the morning mist between two heights, thickest in the middle
function paintMist(context, width, top, bottom, strength) {
	for (let y = top; y < bottom; y++)
		rect(context, 0, y, width, 1, fade('#e8ecf0', strength * Math.sin((y - top) / (bottom - top) * Math.PI)));
}

//the neighbourhood beyond the far end of the house: blocks of flats in the mist, the trees of the gardens, and the house next door,
//which shows its gable, with a smoking chimney
function paintSkalka(context, width) {
	const random = seeded(50),
		{ left, right, high, ridge, far, near } = neighbour,
		middle = (far + near) / 2,
		side = (away, up = 0) => view.spot(right, up, away);

	for (const [x, y, wide, lit] of [[0, 18, 24, 3], [28, 30, 18, 2], [54, 12, 22, 3], [82, 26, 14, 2]]) {
		blend(context, x, y, wide, 70 - y, ['#d0d4dc', '#bcc4d0', '#b0b8c8'], 10);
		rect(context, x, y, wide, 1, fade('#fff0d8', 0.5));
		for (let row = y + 3; row < 66; row += 5) {
			for (let column = x + 2; column < x + wide - 2; column += 4)
				rect(context, column, row, 2, 2, fade('#4a5878', 0.3));
		}

		//the side the sun is on
		rect(context, x + wide, y + 1, lit, 69 - y, '#e4e0d8');
	}

	blend(context, 0, 64, width, 136, ['#8c9478', '#7c9068', '#6c8a5c', '#587a48'], 14);
	for (let x = -4; x < 110; x += 8) {
		const y = Math.round(62 + random() * 4),
			tall = Math.round(6 + random() * 5);

		ellipse(context, x, y, 7, tall, ['#8c8458', '#a08048', '#7c7c58'][(x + 4) / 8 % 3]);
		ellipse(context, x + 2, y - Math.round(tall / 3), 4, Math.round(tall / 2), fade('#f8e8c0', 0.22));
	}

	paintMist(context, width, 44, 84, 0.55);

	//the house next door: its front and the slope of its roof run away like ours, its gable faces the sun
	shadeOn(context, (across, up) => view.spot(across, up, near), left, right, 0, high, ['#e0d0b0', '#c8b898'], 8);
	shadeOn(context, side, far, near, 0, high, ['#f0e0c0', '#dccca8'], 8);
	polygon(context, [...side(far, high), ...side(middle, ridge), ...side(near, high)], '#ecdcbc');
	paintOn(context, side, far, near, 0, 7, '#a09888');
	paintShaded(context, [...view.spot(left, high, near - 6), ...view.spot(right + 4, high, near - 6), ...view.spot(right + 4, ridge + 2, middle),
		...view.spot(left, ridge + 2, middle)], ['#80483c', '#a8604c'], 8);

	track(context, [view.spot(right + 4, high, near - 6), view.spot(right + 4, ridge + 2, middle)], '#f0a47c', 1);
	track(context, [view.spot(right + 4, ridge + 2, middle), view.spot(right + 4, high, far + 6)], '#7c3a2e', 1);
	for (const [from, to, low, top] of [[452, 478, 34, 62], [512, 536, 34, 62], [476, 504, 86, 110]]) {
		paintOn(context, side, to + 2, from - 2, low - 2, top + 2, frame);
		shadeOn(context, side, to, from, low, top, ['#4c5c80', '#8494b4'], 6);
	}

	paintBox(context, view, { left: right - 22, right: right - 12, low: ridge - 6, high: ridge + 16, far: middle + 5, near: middle - 5 },
		{ side: '#e0a080', front: '#b47058' });

	paintMist(context, width, 96, 136, 0.3);
}

//the lawn with the last leaves, the hedge towards the neighbour, the pond, the path of slabs from the gate and the slabs before the porch
function paintGarden(context, width, height) {
	const random = seeded(7),
		path = [gate[0], gate[1]],
		slabs = { left: door - 46, right: door + 58, far: porch.near, near: 318 },
		joint = fade('#4a4038', 0.4);

	for (let tuft = 0; tuft < 260; tuft++) {
		const [tuftX, tuftY] = view.spot(-290 + random() * 330, 0, 264 + random() * 114);
		rect(context, Math.floor(tuftX), Math.floor(tuftY), 1, 2, fade(tuft % 2 ? '#c8d8c4' : '#3c5c3c', 0.6));
	}

	for (let leaf = 0; leaf < 90; leaf++) {
		const [leafX, leafY] = view.spot(leaf % 3 ? -285 + random() * 90 : -285 + random() * 320, 0, 266 + random() * 110);
		rect(context, Math.floor(leafX), Math.floor(leafY), 2, 1, leaves[leaf % 3]);
	}

	//the hedge, the sun on its top and on the side turned to us
	paintBox(context, view, hedge, { top: '#8c9c58', side: '#5c7040' });
	for (let leaf = 0; leaf < 70; leaf++) {
		const [leafX, leafY] = view.spot(hedge.right, random() * hedge.high, hedge.near + random() * 160);
		rect(context, Math.floor(leafX), Math.floor(leafY), 1, 1, fade(leaf % 2 ? '#e0e4b8' : '#2c4028', 0.5));
	}

	//the pond with the sky in it and the stones round it
	polygon(context, pool(-224, 340, 25, 15), '#b8b0a4');
	polygon(context, pool(-224, 340, 21, 11), '#7c98b8');
	polygon(context, pool(-227, 342, 15, 7), '#b0c4d8');
	for (let stone = 0; stone < 16; stone += 3) {
		const [stoneX, stoneY] = pool(-224, 340, 24, 14).slice(stone * 2, stone * 2 + 2).map(Math.round);
		rect(context, stoneX - 2, stoneY - 1, 4, 2, '#c8bca8');
		rect(context, stoneX - 2, stoneY - 1, 4, 1, '#ece0c8');
	}

	//the slabs, their joints running with the front and square to it
	paintShaded(context, view.flat(path[0], path[1], 0, slabs.near, fence.away), ['#c8c0b0', '#b4ac9c'], 8);
	paintShaded(context, view.flat(slabs.left, slabs.right, 0, slabs.far, slabs.near), ['#c8c0b0', '#bcb4a4'], 6);
	polygon(context, view.flat(porch.right, slabs.right, 0, wall, slabs.far), '#c4bcac');
	for (let away = fence.away + 14; away < slabs.near; away += 14) {
		polygon(context, view.flat(path[0], path[1], 0, away + 0.8, away), joint);
		polygon(context, view.flat(door + (away % 28 ? -5 : 6), door + (away % 28 ? -4 : 7), 0, away + 14, away), joint);
	}

	for (let away = slabs.near; away < wall; away += 12)
		polygon(context, view.flat(away < slabs.far ? slabs.left : porch.right, slabs.right, 0, away + 0.8, away), joint);

	for (let right = slabs.left + 13; right < slabs.right; right += 13)
		polygon(context, view.flat(right, right + 0.8, 0, right > porch.right ? wall : slabs.far, slabs.near), joint);

	paintMist(context, width, 140, 172, 0.16);
	paintShadows(context, width, height, [
		//of the porch on the slabs, of the hedge on the lawn next door, and of the gate posts on the lawn
		floor([porch.left, porch.near], [porch.left - 43, wall], [porch.left, wall]),
		floor([hedge.left, hedge.near], [hedge.left, hedge.far], [hedge.left - 24, hedge.far], [hedge.left - 24, hedge.near + 14]),
		...[gate[0] - 8, gate[1]].map(right => floor([right, fence.away + 8], [right + 8, fence.away + 8], [right - 22, fence.away + 26],
			[right - 30, fence.away + 26]))
	], shadow, 0.26);
}

//the gnome who fishes in the pond by lantern light, with his rod, his float and his shadow to the left
function paintGnome(context) {
	const [x, y] = gnome;
	ellipse(context, x - 8, y - 1, 9, 2, fade(shadow, 0.3));
	glow(context, x + 9, y - 6, 8, 6, '#f8e080', 0.3, 10);
	track(context, [[x - 5, y - 9], [x - 16, y - 20], [x - 24, y - 17]], '#6c4828', 1);
	rect(context, x - 24, y - 17, 1, 12, '#d8d8d8');
	rect(context, x - 25, y - 6, 3, 2, '#e03030');
	polygon(context, [x - 5, y - 17, x, y - 31, x + 5, y - 17], '#d02c24');
	track(context, [[x + 4, y - 18], [x, y - 30]], fade('#f8b090', 0.6), 1);
	rect(context, x - 4, y - 17, 8, 5, '#ecc098');
	rect(context, x - 3, y - 16, 1, 1, '#202020');
	rect(context, x - 4, y - 14, 8, 4, '#f4f4f0');
	rect(context, x - 5, y - 11, 10, 7, '#3460b8');
	rect(context, x - 5, y - 7, 10, 1, '#2c2418');
	rect(context, x - 6, y - 10, 2, 3, '#ecc098');
	rect(context, x - 4, y - 4, 8, 4, '#5c4028');
	rect(context, x - 5, y - 17, 3, 17, fade(shadow, 0.25));
	rect(context, x + 7, y - 10, 4, 1, '#2c2c30');
	rect(context, x + 6, y - 9, 6, 7, '#2c2c30');
	rect(context, x + 7, y - 8, 4, 5, '#f8d868');
	rect(context, x + 8, y - 7, 2, 2, '#fff8d0');
}

//rough plaster over a stone base under a tiled roof, of which the camera sees the slope above the gutter, and the windows of everybody
//who lives here: the kitchen and the parlour downstairs, the balcony, the bathroom and Irena's room upstairs
function paintHouse(context, width, height) {
	const random = seeded(19),
		{ left, right, high } = house,
		eaves = wall - 12,
		slope = part => [high + 66 * part, eaves + 122 * part]; //how high and how far away the roof is that far up its slope

	//the roof with its rows of tiles, the verge at its far end, the boards under the eaves and the gutter
	paintShaded(context, [...view.spot(left - 8, high, eaves), ...view.spot(right, high, eaves), ...view.spot(right, high + 66, eaves + 122),
		...view.spot(left - 8, high + 66, eaves + 122)], ['#cc6c50', '#b45a44', '#9c4c40'], 12);

	for (let row = 1; row < 16; row++) {
		const [up, away] = slope(row / 16),
			[above, beyond] = slope((row + 1) / 16);

		track(context, [view.spot(left - 8, up, away), view.spot(right, up, away)], fade('#3a1410', 0.45), 1);
		for (let tile = left - 8 + row % 2 * 5; tile < right; tile += 10)
			track(context, [view.spot(tile, up, away), view.spot(tile, above, beyond)], fade('#3a1410', 0.22), 1);
	}

	track(context, [view.spot(left - 8, high, eaves), view.spot(left - 8, high + 66, eaves + 122)], '#7c3a2e', 2);
	polygon(context, view.flat(left - 8, right, high - 3, wall, eaves), '#8a7a68');
	paintOn(context, (across, up) => view.spot(across, up, eaves), left - 8, right, high - 3, high + 1, '#8c9c9c');
	paintOn(context, (across, up) => view.spot(across, up, eaves), left - 8, right, high, high + 1, '#e0e4d8');

	//the plaster in the sun, cooler towards the far end, with its grains, the base, and the shadows of the eaves, the porch,
	//the balcony with its railing and the dish
	shadeOn(context, front, left, right, 0, high - 3, ['#d8d0c0', '#e4d8c0', '#f0dcb8', '#f8e4bc'], 16, true);
	for (let grain = 0; grain < 420; grain++) {
		const [x, y] = front(left + random() * (right - left), 10 + random() * 128);
		rect(context, Math.floor(x), Math.floor(y), 1, 1, grain % 2 ? '#fff4dc80' : '#6a544040');
	}

	shadeOn(context, front, left, right, 0, 9, ['#aca08a', '#948a7a'], 6);
	paintOn(context, front, left, right, 9, 10, '#d8c8a8');
	for (let stone = left + 4; stone < right; stone += 13) {
		paintOn(context, front, stone, stone + 9, 5 - stone % 2 * 3, 6 - stone % 2 * 3, fade('#f0e0c0', 0.3));
		paintOn(context, front, stone, stone + 9, 4 - stone % 2 * 3, 5 - stone % 2 * 3, fade('#3a3028', 0.25));
	}

	paintShadows(context, width, height, [
		outline(front, left, right, high - 19, high - 3),
		[...front(porch.left, porch.high + 4), ...front(porch.left - 45, porch.high - 41), ...front(porch.left - 45, 0), ...front(porch.left, 0)],
		[...front(balcony.left, balcony.low), ...front(balcony.right, balcony.low), ...front(balcony.right - 40, balcony.low - 40),
			...front(balcony.left - 40, balcony.low - 40)],
		Array.from({ length: 12 }, (_, step) => front(-40 + Math.cos(step * Math.PI / 6) * 8, 114 + Math.sin(step * Math.PI / 6) * 10)).flat()
	], shadow, 0.22);

	paintShadows(context, width, height, [[...front(balcony.left, balcony.high), ...front(balcony.left, 122), ...front(balcony.left - 40, 82),
		...front(balcony.left - 40, 46)]], shadow, 0.1);

	//the downpipe
	paintOn(context, front, -172, -170, 0, high - 3, fade(shadow, 0.25));
	paintOn(context, front, -170, -167, 0, high - 3, '#7c8c90');
	paintOn(context, front, -168, -167, 0, high - 3, '#c8d4d0');

	//the kitchen with its plants and pans, and the parlour with the blue light of a television between its curtains
	paintWindow(context, [-238, -182, 34, 72], ['#f0c880', '#d8a464']);
	paintOn(context, front, -238, -182, 68, 72, fade('#fff8e8', 0.8));
	for (let lace = -238; lace < -182; lace += 6)
		paintOn(context, front, lace, lace + 3, 66, 68, fade('#fff8e8', 0.8));

	for (const [pan, color] of [[-226, '#8c9098'], [-216, '#b06c38'], [-204, '#8c9098']]) {
		paintOn(context, front, pan, pan + 1.4, 60, 66, '#4c4034');
		paintOn(context, front, pan - 2, pan + 4, 55, 60, color);
	}

	paintOn(context, front, -211.5, -208.5, 34, 72, frame);
	for (const [pot, color] of [[-234, '#4c7c3c'], [-222, '#588848'], [-201, '#4c7c3c'], [-191, '#6c9450']]) {
		const [x, y] = front(pot + 3, 40).map(Math.round);
		paintOn(context, front, pot, pot + 6, 34, 39, '#b86040');
		ellipse(context, x, y - 2, 3, 3, color);
		rect(context, x, y - 4, 2, 2, fade('#f8e8a8', 0.35));
	}

	paintWindow(context, [-36, 12, 34, 72], ['#2c3858', '#4a5c84'], '#d0c0a0');
	glow(context, ...front(-12, 50).map(Math.round), 9, 8, '#a0c0f0', 0.35, 10);
	paintOn(context, front, -13.5, -10.5, 34, 72, frame);

	//the bathroom, and Irena's room
	paintWindow(context, [-154, -140, 108, 130], ['#e0e8e4', '#b8c4cc']);
	paintRoom(context);
	paintBalcony(context);
	paintDish(context);

	//the bell over a name plate that nobody has filled in
	paintOn(context, front, -63.5, -62, 40, 54, fade(shadow, 0.25));
	paintOn(context, front, -62, -55, 40, 54, '#e0d8c8');
	paintOn(context, front, -56, -55, 40, 54, '#f8f0e0');
	paintOn(context, front, -62, -55, 40, 41, '#9c988c');
	paintOn(context, front, -60, -57, 48, 52, '#c02c24');
	paintOn(context, front, -60, -59, 51, 52, '#f07060');
	paintOn(context, front, -61, -56, 42, 46, '#fcfcf4');

	//the roses along the wall, wrapped in sacking and tied round, with their shadows to the left
	const roses = [[-254, 13], [-240, 11], [-226, 14], [-212, 12], [-198, 11], [-184, 13], [-58, 12], [-42, 14], [-26, 11]],
		sack = (rose, up) => view.spot(rose, up, wall - 6);

	paintShadows(context, width, height, roses.map(([rose, tall]) => [...sack(rose - 3, 0), ...sack(rose - 9, 0), ...front(rose - 8, tall - 2),
		...front(rose - 3, tall - 2)]), shadow, 0.25);

	for (const [rose, tall] of roses) {
		paintShaded(context, [...sack(rose - 4, 0), ...sack(rose + 4, 0), ...sack(rose + 2.5, tall), ...sack(rose - 2.5, tall)],
			['#84683e', '#ac8c58', '#d8b478'], 6, true);

		paintOn(context, sack, rose - 3.5, rose + 3.5, tall / 2, tall / 2 + 1, '#5c4828');
		track(context, [sack(rose - 1, tall), sack(rose - 3, tall + 5)], '#4c5c34', 1);
		track(context, [sack(rose + 1, tall), sack(rose + 3, tall + 4)], '#4c5c34', 1);
	}
}

//a window in the front, between two places along it and two heights: a white frame whose left side the sun is on, the colour
//of the room, maybe curtains, and a sill, which throw their shadow to the left and down
function paintWindow(context, [left, right, low, high], glass, curtain) {
	const fifth = (right - left) / 5;
	paintOn(context, front, left - 5, left - 2.5, low - 3, high, fade(shadow, 0.2));
	paintOn(context, front, left - 2.5, right + 2.5, low - 2.5, high + 2.5, frame);
	shadeOn(context, front, left, right, low, high, glass, 8);
	if (curtain) {
		paintOn(context, front, left, right, high - 4, high, curtain);
		paintOn(context, front, left, left + fifth, low, high, curtain);
		paintOn(context, front, right - fifth, right, low, high, curtain);
	}
	paintOn(context, front, left, right, high - 1.2, high, fade(shadow, 0.3));
	paintOn(context, front, right - 1.2, right, low, high, fade(shadow, 0.2));
	paintOn(context, front, left - 4, right + 4, low - 5, low - 2.5, '#b4ac9c');
	paintOn(context, front, left - 4, right + 4, low - 3.6, low - 2.5, '#f0e8d4');
	paintOn(context, front, left - 6, right + 2, low - 7.5, low - 5, fade(shadow, 0.2));
}

//Irena's room through her window, lit by her lamp: the posters of her adventures on the wall, a ship under the moon and a man with
//a hat and a whip, and the lamp over her desk
function paintRoom(context) {
	const { x, y } = pane;
	paintWindow(context, [room.left, room.right, room.low, room.high], ['#f0d0a0', '#d8a874']);
	glow(context, bar + 14, sill - 10, 10, 8, '#fff0c0', 0.5, 10);
	rect(context, x + 5, y + 5, 11, 15, '#f4f0e0');
	rect(context, x + 6, y + 6, 9, 13, '#1c2c64');
	rect(context, x + 11, y + 7, 3, 3, '#f4f0b0');
	rect(context, x + 6, y + 16, 9, 3, '#2c5c8c');
	polygon(context, [x + 7, y + 15, x + 14, y + 15, x + 13, y + 17, x + 8, y + 17], '#100c14');
	rect(context, x + 10, y + 9, 1, 6, '#100c14');
	rect(context, x + 8, y + 10, 2, 4, '#c8ccd8');
	rect(context, x + 11, y + 11, 2, 3, '#c8ccd8');

	rect(context, bar + 5, y + 4, 11, 15, '#f4f0e0');
	rect(context, bar + 6, y + 5, 9, 13, '#d87830');
	rect(context, bar + 6, y + 5, 9, 3, '#f0c048');
	rect(context, bar + 9, y + 9, 4, 2, '#3c2414');
	rect(context, bar + 8, y + 11, 6, 1, '#3c2414');
	rect(context, bar + 9, y + 12, 3, 2, '#e0a878');
	rect(context, bar + 8, y + 14, 5, 4, '#5c3c20');
	track(context, [[bar + 13, y + 14], [bar + 14, y + 11]], '#24140c', 1);

	rect(context, bar + 19, sill - 18, 1, 12, '#34343c');
	polygon(context, [bar + 13, sill - 9, bar + 19, sill - 19, bar + 21, sill - 17, bar + 17, sill - 7], '#c03038');
	paintOn(context, front, (room.left + room.right) / 2 - 1.2, (room.left + room.right) / 2 + 1.2, room.low, room.high, frame);
}

//the balcony with its door, a deck chair folded for the winter, and the railing round it
function paintBalcony(context) {
	const { left, right, low, high, near } = balcony,
		rail = high + 32,
		edge = (across, up) => view.spot(across, up, near),
		end = (away, up) => view.spot(right, up, away);

	paintOn(context, front, -217, -183, high, 142, frame);
	shadeOn(context, front, -214, -186, high, 140, ['#5c7094', '#90a4c4'], 8);
	paintOn(context, front, -214, -208, high, 140, fade('#f8f8f0', 0.7));
	paintOn(context, front, -192, -186, high, 140, fade('#f8f8f0', 0.7));
	paintOn(context, front, -201.5, -198.5, high, 140, frame);
	paintOn(context, front, -214, -186, 138.5, 140, fade(shadow, 0.3));
	track(context, [view.spot(-172, high, wall - 8), view.spot(-169, high + 36, wall - 1)], '#a8743c', 2);
	polygon(context, [...view.spot(-176, high + 3, wall - 7), ...view.spot(-170, high + 3, wall - 7), ...view.spot(-168, high + 32, wall - 2),
		...view.spot(-174, high + 32, wall - 2)], '#e08040');

	track(context, [view.spot(-170.5, high + 3, wall - 7), view.spot(-168.5, high + 32, wall - 2)], '#f8b070', 1);

	paintBox(context, view, { left, right, low, high, far: wall, near }, { top: '#e8dcc4', side: '#d0c4ac', front: '#b8ac98' });
	paintOn(context, edge, left, right, low, low + 1, '#6c6458');
	for (let bar = wall - 4; bar > near; bar -= 6)
		track(context, [end(bar, high), end(bar, rail)], '#4c5c54', 1);

	for (let bar = left + 1; bar < right; bar += 5.5)
		track(context, [edge(bar, high), edge(bar, rail)], '#4c5c54', 1);

	paintOn(context, end, wall, near, rail - 1.5, rail + 1, '#a0b098');
	paintOn(context, edge, left, right, rail - 1.5, rail + 1, '#4c5c54');
	paintOn(context, edge, left, right, rail, rail + 1, '#a0b098');
}

//the satellite dish on its bracket under the eaves, turned to the south
function paintDish(context) {
	const [x, y] = view.spot(-24, 128, wall - 12).map(Math.round);
	track(context, [front(-28, 122), view.spot(-25, 122, wall - 10), view.spot(-25, 130, wall - 10)], '#7c8088', 2);
	track(context, [front(-28, 132), view.spot(-25, 126, wall - 10)], '#4c5058', 1);
	ellipse(context, x - 2, y, 10, 11, '#8c9098');
	ellipse(context, x, y, 9, 11, '#f0f0ec');
	ellipse(context, x + 1, y, 7, 9, '#c4c8cc');
	ellipse(context, x + 2, y + 1, 4, 6, '#acb0b8');
	track(context, [[x + 1, y + 9], [x + 11, y + 2]], '#4c5058', 1);
	track(context, [[x + 2, y - 9], [x + 11, y + 1]], '#6c7078', 1);
	rect(context, x + 9, y - 1, 4, 4, '#303438');
	rect(context, x + 9, y - 1, 4, 1, '#8c9098');
	track(context, [front(-28, 122), front(-30, 118), front(-30, house.high - 3)], '#24242c', 1);
}

//the glazed porch: a flat roof on white posts, panes on both sides of the door, a step with a mat and the shoes left outside
function paintPorch(context) {
	const { left, right, high, far, near } = porch,
		side = (away, up) => view.spot(right, up, away),
		glass = (from, to) => {
			shadeOn(context, glazed, from, to, 24, 72, ['#4c5c80', '#7c90a8'], 8);
			polygon(context, [...glazed(from + 1, 52), ...glazed(to - 1, 64), ...glazed(to - 1, 58), ...glazed(from + 1, 46)], fade('#f0f4f8', 0.35));
			paintOn(context, glazed, from, to, 47, 48.4, frame);
		};

	shadeOn(context, side, far, near, 0, high, ['#fffaf0', '#f0e4cc'], 6);
	paintOn(context, side, far - 4, near + 4, 24, 72, '#90a4bc');
	shadeOn(context, glazed, left, right, 0, high, [frame, '#ecdcc0'], 8);
	glass(left + 4, door - 19);
	glass(door + 19, right - 4);
	shadeOn(context, glazed, door - 15, door + 15, 0, 66, ['#7c5030', '#6c4426', '#583820'], 8);
	paintOn(context, glazed, door + 14, door + 15, 0, 66, '#b07850');
	paintOn(context, glazed, door - 16.5, door - 15, 0, 67, fade(shadow, 0.3));
	paintOn(context, glazed, door - 12, door + 12, 32, 62, '#4c2e18');
	shadeOn(context, glazed, door - 10.5, door + 10.5, 33.5, 60.5, ['#6c7c98', '#a8b4c4'], 8);
	polygon(context, [...glazed(door - 9, 48), ...glazed(door + 9, 58), ...glazed(door + 9, 54), ...glazed(door - 9, 44)], fade('#f0f4f8', 0.3));
	paintOn(context, glazed, door - 0.7, door + 0.7, 33.5, 60.5, '#4c2e18');
	paintOn(context, glazed, door - 10.5, door + 10.5, 46.4, 47.6, '#4c2e18');
	paintOn(context, glazed, door - 11, door + 11, 6, 27, '#845634');
	paintOn(context, glazed, door - 11, door + 11, 25.8, 27, fade('#1e0e04', 0.4));
	paintOn(context, glazed, door - 11, door + 11, 6, 7.2, fade('#f8c890', 0.3));
	paintOn(context, glazed, door + 10.5, door + 13, 30, 35, '#e0c060');
	paintOn(context, glazed, door + 10.5, door + 11.8, 33.6, 35, '#fff0a0');
	paintOn(context, glazed, left, right, high - 6, high, fade(shadow, 0.2));

	paintBox(context, view, { left: left - 3, right: right + 3, low: high, high: high + 5, far, near: near - 4 },
		{ top: '#ece4d0', side: '#d8d0bc', front: '#aca89c' });

	paintOn(context, (across, up) => view.spot(across, up, near - 4), left - 3, right + 3, high, high + 1.2, '#4c4850');
	paintOn(context, (across, up) => view.spot(across, up, near - 4), left - 3, right + 3, high + 4, high + 5, '#e8e0cc');

	//the step, its shadow, the mat and the shoes
	polygon(context, floor([door - 22, near - 12], [door - 22, near], [door - 34, near], [door - 30, near - 10]), fade(shadow, 0.3));
	paintBox(context, view, { left: door - 22, right: door + 22, high: 5, far: near, near: near - 12 },
		{ top: '#e8dcc4', side: '#c8bca8', front: '#9c9486' });

	polygon(context, view.flat(door - 11, door + 11, 5.2, near - 2, near - 10), '#4c5c48');
	polygon(context, view.flat(door - 11, door + 11, 5.2, near - 9, near - 10), '#6c7c60');
	for (const [shoe, color] of [[door - 31, '#8c5c34'], [door - 26, '#8c5c34'], [door + 25, '#c03868'], [door + 30, '#c03868']]) {
		paintBox(context, view, { left: shoe, right: shoe + 3.4, high: 3.4, far: near - 1, near: near - 5 }, { top: color, side: color, front: color });
		paintOn(context, (across, up) => view.spot(across, up, near - 5), shoe, shoe + 3.4, 0, 1.2, '#f0f0f0');
	}
}

//the bare apple tree in the garden, lit along its right, with its last apples and leaves; one branch reaches across the roof
function paintTree(context) {
	const place = ([right, up]) => view.spot(right - 18, up, 296).map(Math.round),
		branch = (points, size) => {
			track(context, points.map(place), '#54402c', size);
			if (size > 1)
				track(context, points.map(place).map(([x, y]) => [x + Math.floor(size / 2), y]), fade('#f0d0a0', 0.55), 1);
		};

	polygon(context, floor([-261, 296], [-255, 296], [-318, 336], [-324, 336]), fade(shadow, 0.26));
	branch([[-240, 0], [-241, 34], [-238, 66]], 5);
	branch([[-238, 66], [-222, 96], [-200, 118]], 3);
	branch([[-200, 118], [-172, 132], [-140, 138], [-112, 150]], 2);
	branch([[-240, 50], [-262, 84], [-276, 122]], 3);
	branch([[-276, 122], [-284, 150], [-280, 176]], 2);
	branch([[-238, 66], [-244, 110], [-238, 152]], 3);
	branch([[-238, 152], [-230, 178]], 2);
	branch([[-222, 96], [-214, 138], [-220, 170]], 2);
	for (const twig of [[[-172, 132], [-160, 152]], [[-140, 138], [-128, 132]], [[-200, 118], [-186, 108]], [[-214, 138], [-198, 152]],
		[[-262, 84], [-282, 88]], [[-276, 122], [-296, 132]], [[-244, 110], [-258, 132]], [[-238, 152], [-250, 168]], [[-112, 150], [-98, 148]],
		[[-284, 150], [-300, 160]], [[-220, 170], [-208, 180]], [[-241, 34], [-226, 50]]])
		branch(twig, 1);

	for (const [right, up, color] of [[-128, 130, '#c03828'], [-186, 106, '#c03828'], [-296, 130, '#c03828'], [-258, 130, '#c03828'],
		[-160, 152, '#c8983c'], [-198, 152, '#c8983c'], [-98, 147, '#b0742c'], [-282, 88, '#c8983c'], [-226, 50, '#b0742c']]) {
		const [x, y] = place([right, up]),
			apple = color === '#c03828';

		rect(context, x - 1, y, apple ? 3 : 2, apple ? 3 : 1, color);
		rect(context, x + (apple ? 1 : 0), y, 1, 1, fade('#fff0d0', 0.5));
	}
}

//the pavement of concrete tiles along the fence, with the leaves the wind left on it
function paintStreet(context) {
	const random = seeded(21),
		joint = fade('#4a4038', 0.35);

	paintShaded(context, view.flat(-700, 200, 0, fence.away, 150), ['#c4c0b4', '#b0aca0', '#9c988c'], 12);
	for (let away = fence.away - 16; away > 160; away -= 16)
		polygon(context, view.flat(-700, 200, 0, away + 0.8, away), joint);

	for (let right = -688; right < 120; right += 16) {
		polygon(context, view.flat(right, right + 0.8, 0, fence.away, 150), joint);
		polygon(context, view.flat(right + 0.8, right + 1.6, 0, fence.away, 150), fade('#f8e8c8', 0.2));
	}

	for (let leaf = 0; leaf < 40; leaf++) {
		const [x, y] = view.spot(-420 + random() * 440, 0, fence.away - 4 - random() * random() * 60);
		rect(context, Math.floor(x), Math.floor(y), 2, 1, leaves[leaf % 3]);
	}
}

//a stretch of the low fence between two places along it: wire mesh between green posts on a concrete base, lit from the right
function paintFence(context, from, to) {
	const { away, high } = fence,
		wire = (right, up) => view.spot(right, up, away + 1);

	paintBox(context, view, { left: from, right: to, high: 5, far: away + 4, near: away }, { top: '#e8dcc4', front: '#b8ae9c' });
	paintOn(context, (right, up) => view.spot(right, up, away), from, to, 0, 1, '#8c8474');
	for (let right = from; right + 12 <= to; right += 6) {
		track(context, [wire(right, 5), wire(right + 12, high)], '#4c705890', 1);
		track(context, [wire(right + 12, 5), wire(right, high)], '#4c705890', 1);
	}

	track(context, [wire(from, high), wire(to, high)], '#5c7c64', 1);
	for (let right = from + 36; right < to; right += 44) {
		paintBox(context, view, { left: right, right: right + 2.4, high: high + 2, far: away + 3, near: away + 0.6 },
			{ top: '#9cb89c', side: '#7c9c7c', front: '#2c4434' });
	}
}

//the far post of the gate, its wing, which stands open into the garden, and the cat on the post
function paintGate(context, time) {
	const { away, high } = fence,
		wing = (along, up) => view.spot(gate[0] + 1, up, along);

	polygon(context, outline(wing, away + 38, away + 7, 2, high + 1), '#3c5c48');
	polygon(context, outline(wing, away + 35, away + 10, 5, high - 2), '#6c8c4c');
	for (let bar = away + 13; bar < away + 35; bar += 4)
		track(context, [wing(bar, 5), wing(bar, high - 2)], '#3c5c48', 1);

	paintPost(context, posts[0]);
	paintCat(context, time);
}

//a post of the gate with its cap
function paintPost(context, left) {
	const { away } = fence;
	paintBox(context, view, { left, right: left + 8, high: 30, far: away + 8, near: away }, { side: '#ece4d4', front: '#c8bca4' });
	paintBox(context, view, { left: left - 1, right: left + 9, low: 30, high: 33, far: away + 9, near: away - 1 },
		{ top: '#f4ecd8', side: '#e0d4bc', front: '#a89c88' });
}

//the letter box, which hangs on the fence by the gate
function paintLetterBox(context) {
	const { away } = fence,
		box = (right, up) => view.spot(right, up, away - 5);

	paintBox(context, view, { left: gate[1] + 10, right: gate[1] + 26, low: 8, high: 20, far: away, near: away - 5 },
		{ top: '#6c98d0', side: '#5080b8', front: '#3c68a0' });

	paintOn(context, box, gate[1] + 10, gate[1] + 26, 18, 20, '#6c98d0');
	paintOn(context, box, gate[1] + 12, gate[1] + 24, 14, 15.2, '#182c48');
	paintOn(context, box, gate[1] + 14, gate[1] + 22, 9.5, 12.5, '#f4f4ec');
}

//a dustbin of zinc with its lid and handles, that far to the right and that far away
function paintBin(context, right, away) {
	const size = view.scale(away, right),
		[x, foot] = view.spot(right, 0, away).map(Math.round),
		top = Math.round(foot - 30 * size),
		wide = Math.round(11 * size),
		deep = Math.round(wide * 0.3);

	paintShaded(context, [x - wide, top, x + wide, top, x + wide - 1, foot, x - wide + 1, foot], ['#6c7078', '#8c9094', '#b4b4ac', '#c8c8c0'],
		8, true);

	for (const rib of [0.3, 0.62])
		rect(context, x - wide, Math.round(top + (foot - top) * rib), wide * 2, 1, '#6c7074');

	rect(context, x - wide - 1, top + 6, 2, 5, '#54585c');
	rect(context, x + wide - 1, top + 6, 2, 5, '#54585c');
	ellipse(context, x, top + 1, wide + 1, deep + 1, '#74787c');
	ellipse(context, x, top - 1, wide + 1, deep + 1, '#a4a8a8');
	ellipse(context, x + 3, top - 2, wide - 4, deep - 1, '#c8c8c0');
	rect(context, x - 3, top - deep - 2, 7, 2, '#54585c');
	rect(context, x - 3, top - deep - 2, 7, 1, '#8c9094');
}

//smoke next door, Irena in her window with the light of her screen on the ceiling, and the neighbour with the rake
function paintLife(context, time, g) {
	const { right, ridge, far, near } = neighbour,
		[x, y] = view.spot(right - 17, ridge + 17, (far + near) / 2).map(Math.round),
		screen = ['#88b0e8', '#98c0e0', '#7ca0e0'][Math.floor(time / 430) * 5 % 3],
		middle = (room.left + room.right) / 2;

	paintChimneySmoke(context, time, x, y, '#e8e8e8', { period: 3800, drift: [-36, -8], size: [2, 1], growth: [5, 2] });
	if (calls(g))
		paintCalling(context, time - calls(g).since);
	else
		paintTyping(context, time);

	paintOn(context, front, room.left, middle - 1.2, room.high - 1.2, room.high, screen);
	paintOn(context, front, middle + 1.2, room.right, room.high - 1.2, room.high, screen);
	paintNeighbour(context, time);
}

//she types beside her window, and now and then gets up, comes to it and looks out at the leaves
function paintTyping(context, time) {
	const round = time % 18000,
		stands = round > 13000,
		rising = Math.min(1, Math.max(0, round - 13000) / 500, (18000 - round) / 500),
		top = stands ? Math.round(sill - 19 - rising * 6) : sill - 19;

	//she sits so much lower than she stands; the room behind the glass is dim
	paintPerson(context, pane.x + 10, top + (stands ? 55 : 45), 54, irenaCostume, { dir: stands && rising === 1 ? 'S' : 'E', sitting: !stands,
		pose: stands ? null : 'typing', time, low: sill + 1, tint: '#2418203c' });

	paintSill(context);
}

//the window's bar and sill in front of whoever is behind them, and the back of the monitor
function paintSill(context) {
	const { left, right, low, high } = room,
		middle = (left + right) / 2;

	paintOn(context, front, middle - 1.2, middle + 1.2, low, high, frame);
	rect(context, bar + 4, sill - 9, 9, 9, '#b8b0a0');
	rect(context, bar + 4, sill - 9, 9, 1, '#d8d0c0');
	rect(context, bar + 2, sill - 8, 2, 8, '#90a8c0');
	paintOn(context, front, left - 2.5, right + 2.5, low - 2.5, low, frame);
	paintOn(context, front, left - 4, right + 4, low - 5, low - 2.5, '#b4a890');
	paintOn(context, front, left - 4, right + 4, low - 3.6, low - 2.5, '#f0e4c8');
}

//Irena in the open window, a hand on the sill, waving and calling down
function paintCalling(context, elapsed) {
	const { left, right, low, high } = room,
		x = pane.x + 3;

	paintOn(context, front, left, (left + right) / 2 - 1.2, low, high, '#c89c70');
	polygon(context, view.along(left, low - 2, high + 2, wall, wall - 22), frame);
	polygon(context, view.along(left, low + 1, high - 1, wall - 3, wall - 19), '#7c98b0');

	paintPerson(context, x + 7, sill + 32, 54, irenaCostume, { talking: true, pose: 'calling', time: elapsed, low: sill + 1 });
	paintSill(context);
	rect(context, x - 1, sill - 2, 4, 2, '#f8d0ac');
}

//the cat sits on the post of the gate, its tail hanging down, and blinks
function paintCat(context, time) {
	const [x, y] = view.spot(gate[0] - 4, 33, fence.away + 4).map(Math.round),
		tail = Math.floor(time / 800) % 3;

	rect(context, x - 5, y - 8, 8, 8, '#34302c');
	rect(context, x - 1, y - 13, 7, 6, '#34302c');
	rect(context, x - 1, y - 15, 2, 2, '#34302c');
	rect(context, x + 4, y - 15, 2, 2, '#34302c');
	rect(context, x, y - 4, 3, 4, '#f0ece4');
	rect(context, x - 6 + tail % 2, y - 2, 2, 7 + tail, '#34302c');
	if (time % 4600 > 250) {
		rect(context, x + 1, y - 11, 1, 2, '#c8d040');
		rect(context, x + 3, y - 11, 1, 2, '#c8d040');
	}
}

const raker = {
	coat: '#5c7048',
	pants: '#34485c',
	cap: '#3c4c68',
	top: 'sweater',
	build: 'large',
	hair: '#a8a49c',
	poses: {
		rests: {
			side: true,
			hands: [[15.4, 17.4], [15.6, 18.6]],
			under: ({ line }) => line([[16, 15], [16, 54]], '#a87840', 1)
		},
		rakes: {
			frames: 4,
			fps: 3,
			side: true,
			lean: 0.2,
			hands: index => [[13 - index % 3, 24], [17 - index % 3, 28]],
			under: ({ line }, index) => {
				line([[9 - index % 3, 19], [33 - index % 3 * 2, 46]], '#a87840', 1);
				line([[31 - index % 3 * 2, 47.6], [35.6 - index % 3 * 2, 44.4]], '#6c7078', 1.2);
			}
		}
	}
};

//the neighbour drags his leaves together behind the hedge, which hides him from the knees down, and leans on the rake when his back
//has had enough
function paintNeighbour(context, time) {
	const rests = time % 11000 > 8200,
		[x, foot] = view.spot(-338, 0, 350).map(Math.round);

	context.save();
	context.beginPath();
	context.moveTo(0, 0);
	context.lineTo(120, 0);
	context.lineTo(...view.spot(hedge.left, hedge.high, hedge.far));
	context.lineTo(...view.spot(hedge.left, hedge.high, hedge.near - 40));
	context.lineTo(0, 200);
	context.clip();
	paintPerson(context, x + 2, foot, 46, raker, { dir: 'E', pose: rests ? 'rests' : 'rakes', time });
	ellipse(context, x + 16, foot, 9, 3, '#b0742c');
	ellipse(context, x + 17, foot - 1, 7, 2, '#c8983c');
	context.restore();
}
