import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, speckle, track } from '../../engine/paint.js';
import { sideExit } from '../brno.js';
import {
	area, lettering, outline, paintDuskCloud, paintFigure, paintOn, paintShaded, paintShadows, partPainter, shadeOn, smallLettering,
	stepAside
} from '../view.js';

//The bar stands on a corner: its front runs away to the right, a lane to the left, up to the street with the trams. Places are given
//from the foot of the corner: how far along the front, how far down the lane (less than 0 is out on the pavement) and how high up.
//The eye is 42 high, and a man is 48 tall.
const scaleAt = (along, down) => 264 / (264 + 0.403 * along + 0.915 * down),
	at = (along, down, up = 0) => {
		const scale = scaleAt(along, down);
		return [160 + (0.915 * along - 0.402 * down - 48) * scale, 116 + (42 - up) * scale];
	},
	front = (along, up) => at(along, 0, up),
	side = (down, up) => at(0, down, up),
	otherSide = (down, up) => at(-128, down, up),
	//the houses behind the trams, and the side of the tram itself
	acrossStreet = (along, up) => at(along, 1000, up),
	tramSide = (along, up) => at(along, 800, up),
	laneEnd = 742,
	frontEnd = 250,
	gap = [-121, 3], //between these places along their street the trams can be seen
	tramEvery = 27000,
	deliveryEvery = 40000,
	neon = ['#ff58b0', '#48e8f0', '#f8e850'];

//the street in front of Peter Lee's bar on Anděl
export default {
	name: 'Peter Lee\'s bar',
	music: 'prague',
	walkArea: [0, 166, 110, 168, 172, 167, 198, 167, 212, 157, 320, 157, 320, 199, 0, 199],
	scaling: { top: 157, topScale: 0.9, bottom: 199, bottomScale: 1.08 },
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 212, y: 160, dir: 'S', sound: 'door' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'tram',
			baseline: 1,
			draw: paintTram
		},
		{
			id: 'houses',
			name: 'Houses',
			polygon: [0, 50, 26, 86, 63, 86, 112, 8, 112, 158, 63, 128, 26, 128, 0, 144],
			look: g => g.say('Old houses around Anděl. Everybody is at work, except the bar.')
		},
		{
			id: 'sign',
			name: 'Sign',
			...area(front, 14, 236, 70, 94),
			baseline: 2,
			draw: paintSign,
			look: g => g.say('A colourful sign. Half the letters light up. The other half are resting.')
		},
		{
			id: 'door',
			name: 'Door',
			...area(front, 104, 136, 0, 66),
			walkTo: { x: 212, y: 158, dir: 'N' },
			look: g => g.say('The door of the bar. It smells of beer from out here.'),
			exit: { room: 'bar', entry: 'door' }
		},
		{
			id: 'barman',
			baseline: 3,
			draw: paintBarman
		},
		{
			id: 'delivery',
			baseline: g => deliveryAt(g.time).y,
			draw: paintDelivery
		},
		{
			id: 'pigeons',
			baseline: 178,
			draw: paintPigeons
		}
	]
};

//a piece of the ground between two places along the front and two down the lane, as a flat list of its corners
function ground(from, to, near, far) {
	return [...at(from, near), ...at(to, near), ...at(to, far), ...at(from, far)];
}

function onGround(context, from, to, near, far, color) {
	polygon(context, ground(from, to, near, far), color);
}

//The light: a clear autumn afternoon, with the sun low on the left behind the camera. It falls full on the side of the bar's house
//along the lane and more aslant on its front, leaves the houses across the lane in shade, which throw their shadow over the far end
//of the lane, and the street with the church at the end of the lane is warm and hazy. What stands on the pavement casts its shadow
//to the right, and the windows of the bar glow warm from inside.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 132, ['#4a5c8c', '#7a8cb4', '#b4b4c4', '#e8c8a4', '#f4d8b0'], 40);
	glow(context, 44, 122, 80, 30, '#f8e0b8', 0.6, 12);
	for (const [x, y, length] of [[-4, 22, 52], [38, 38, 40], [282, 10, 44]])
		paintDuskCloud(context, x, y, length, -60);

	paintStreet(context);
	paintGround(context, width, height);
	paintLane(context);
	paintNeighbour(context);
	paintHouse(context);
	paintBar(context);
	paintCastShadows(context, width, height);
	paintHatch(context);
	paintThings(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.36, colors: 192 });
}

//the shadows the low sun throws: of the houses across the lane over its far end and the foot of the houses on this side, and of the
//board, the barrel, the crates and the sign against parking over the pavement
function paintCastShadows(context, width, height) {
	//where the things stand, how wide and how tall they are
	const things = [[57, -27, 20, 31], [85, -14, 14, 25], [160, -12, 12, 30], [175, -12, 12, 20], [204, -47, 2, 58]],
		shapes = [
			[...at(-128, 200), ...at(0, 293), ...at(0, laneEnd), ...at(-128, laneEnd)],
			[...side(293, 0), ...side(293, 27), ...side(563, 27), ...side(563, 45), ...side(laneEnd, 45), ...side(laneEnd, 0)],
			...things.flatMap(([along, down, wide, tall]) => castShadow(along, down, wide, tall))
		];

	paintShadows(context, width, height, shapes, '#2a2440', 0.4);
}

//the shadow of a thing standing on the pavement at along, down, so wide along the front and so tall: it falls away from the sun over the
//stones, and where it reaches the front of the bar it climbs it
function castShadow(along, down, wide, tall) {
	const length = tall * 1.3,
		reach = Math.min(length, -down / 0.58),
		left = along - wide / 2 + reach * 0.8,
		right = along + wide / 2 + reach * 0.8,
		end = down + reach * 0.58,
		shapes = [[...at(along - wide / 2, down), ...at(along + wide / 2, down), ...at(right, end), ...at(left, end)]];

	if (reach < length)
		shapes.push(outline(front, left, right, 0, tall - reach / 1.3));

	return shapes;
}

//the street at the end of the lane in the warm haze: a church with two towers lit on the side of the sun, a row of houses,
//and the rails of the tram
function paintStreet(context) {
	for (const x of [34, 48]) {
		polygon(context, [x, 60, x + 3.5, 42, x + 3.5, 60], '#c4bcc0');
		polygon(context, [x + 3.5, 42, x + 7, 60, x + 3.5, 60], '#9ca4bc');
		rect(context, x, 60, 7, 30, '#b4b6c4');
		rect(context, x, 60, 2, 30, '#d4c8c4');
		rect(context, x + 5, 60, 2, 30, '#a0a6bc');
		rect(context, x + 3, 64, 1, 5, '#8c96b0');
		rect(context, x + 2, 73, 3, 3, '#dcd8dc');
		rect(context, x + 3, 38, 1, 4, '#9ca4bc');
	}
	polygon(context, [41, 72, 44.5, 66, 48, 72], '#a4aabc');
	rect(context, 41, 72, 7, 18, '#b4b6c4');
	rect(context, 41, 72, 1, 18, '#d4c8c4');

	for (const [from, to, tall, walls, roof] of [
		[-260, -120, 190, ['#d8c8b4', '#c4b4a4'], '#a8807a'],
		[-120, -44, 168, ['#e4d0a8', '#ccb898'], '#a87866'],
		[-44, 60, 204, ['#d4c0bc', '#bcaaac'], '#987c80']
	]) {
		shadeOn(context, acrossStreet, from, to, tall, tall + 16, [roof, '#806064'], 4);
		shadeOn(context, acrossStreet, from, to, 0, tall, walls, 8);
		paintOn(context, acrossStreet, from, to, 40, 44, '#ece0cc');
		for (let floor = 54; floor < tall - 30; floor += 44) {
			for (let window = from + 10; window < to - 10; window += 26)
				shadeOn(context, acrossStreet, window, window + 12, floor, floor + 25, ['#a8b4c8', '#7c88a4'], 4);
		}
		for (let window = from + 8; window < to - 14; window += 32)
			paintOn(context, acrossStreet, window, window + 20, 6, 34, '#706c84');
	}

	polygon(context, [0, 125, 70, 125, 70, 134, 0, 134], '#a49ea0');
	for (const down of [770, 800, 850, 885])
		track(context, [at(-160, down), at(30, down)], down === 770 ? '#e4d8c4' : '#6c6874', 1);

	for (const up of [128, 134])
		track(context, [at(-160, 800, up), at(30, 840, up)], '#505868', 1);
}

//cobbles all over the road, and the pavement of little dark and light cubes laid in patterns, as everywhere in Prague
function paintGround(context, width, height) {
	const random = seeded(52),
		//the four tones of the cobbles, each from far off, where the sun warms them, to near, where they are cooler and darker
		cobbles = [['#aca290', '#88807c', '#64606c'], ['#a09884', '#7c7674', '#5a5864'], ['#b4aa98', '#908886', '#6c6874'],
			['#a89c8c', '#847c7a', '#605e6a']].map(colors => ramp(colors, 10));

	paintShaded(context, [0, 128, 64, 128, 320, 138, 320, height, 0, height], ['#8a8278', '#5a5660', '#484656'], 10);
	for (let y = 129; y < height;) {
		const size = 1.5 + (y - 116) / 17,
			tall = Math.max(1, Math.round(size * 0.65)),
			depth = Math.min(9, Math.floor((y - 129) / (height - 129) * 10));

		for (let x = random() * -size; x < width; x += size) {
			if (y > 137 || x < 66)
				rect(context, Math.round(x), Math.round(y), Math.max(1, Math.round(size) - 1), Math.max(1, tall - 1),
					cobbles[Math.floor(random() * 4)][depth]);
		}
		y += tall;
	}

	//the kerb in three stripes: its shadow, its edge and the pavement within, which the sun warms far off
	for (const [out, color] of [[0, '#3c3a48'], [2, '#e4d8c0']]) {
		onGround(context, out - 30, 400, out - 79, 0, color);
		onGround(context, out - 30, 0, out - 79, laneEnd, color);
	}

	paintShaded(context, ground(-23, 400, -72, 0), ['#d0c2a8', '#b4aa9c', '#9c968e'], 10);
	paintShaded(context, ground(-23, 0, -72, laneEnd), ['#d4c6ac', '#c0b4a0', '#a49c92'], 10);

	for (let along = -22; along < 400; along += 4) {
		for (let down = -69; down < (along < 0 ? 120 : 0); down += 4) {
			const [x, y] = at(along, down).map(Math.round),
				//lines crossing each other askew, with a dark square between them
				u = (along + down + 400) % 48,
				v = (along - down + 400) % 48,
				dark = u < 4 || v < 4 || u > 20 && u < 33 && v > 20 && v < 33;

			if (x < width)
				rect(context, x, y, random() < 0.5 ? 2 : 1, 1,
					dark ? fade('#3a3448', 0.3) : random() < 0.5 ? fade('#fff4dc', 0.2) : fade('#8a6c58', 0.15));
		}
	}

	//joints of the kerb, a drain at its foot and a manhole
	for (let along = -20; along < 330; along += 34)
		track(context, [at(along, -77), at(along, -71)], '#8c8880', 1);

	onGround(context, 96, 118, -92, -82, '#2c2c30');
	for (let along = 98; along < 118; along += 5)
		onGround(context, along, along + 2, -91, -83, '#6c6c70');

	ellipse(context, 66, 180, 13, 4, '#3c3a48');
	ellipse(context, 66, 179, 12, 3, '#66646e');
	ellipse(context, 63, 178, 8, 1, fade('#e8d8c0', 0.25));
	ellipse(context, 66, 179, 5, 1, '#84828a');
}

//the old houses on both sides of the lane, the farthest first: those across it are in shade, those on this side in the sun, and all
//of them get hazier towards the end of the lane (the colours run from the screen's left to its right)
function paintLane(context) {
	for (const [surface, from, to, tall, walls, floors, columns] of [
		[otherSide, 470, laneEnd, 168, ['#a49084', '#b8aca8'], 3, 5],
		[otherSide, 200, 470, 150, ['#949882', '#a4a898'], 3, 5],
		[side, 450, laneEnd, 176, ['#d4c4b8', '#dcbc9c'], 3, 5],
		[side, 205, 450, 160, ['#c8c8b0', '#c0c49c'], 3, 4]
	]) {
		shadeOn(context, surface, from, to, 0, tall, walls, 8, true);
		paintOn(context, surface, from, to, tall - 6, tall, '#ece0c4');
		paintOn(context, surface, from, to, tall - 9, tall - 6, fade('#3a2838', 0.18));
		paintOn(context, surface, from, to, tall, tall + 3, '#a05c50');
		paintOn(context, surface, from, to, 0, 12, '#8c8078');
		for (let floor = 0; floor < floors; floor++) {
			const low = 20 + floor * (tall - 18) / floors;
			for (let column = 0; column < columns; column++) {
				const start = from + (to - from) * (column + 0.28) / columns,
					end = start + (to - from) * 0.45 / columns;

				paintOn(context, surface, start - 3, end + 3, low - 2, low + 33, '#e8dcc0');
				shadeOn(context, surface, start, end, low, low + 30, ['#a8b4cc', '#5e6c8c', '#424c68'], 4);
			}
		}

		if (surface === otherSide)
			paintOn(context, surface, from, to, 0, tall + 3, fade('#2a2c50', 0.42));
	}

	//the side of the bar's own house, full in the sun: plaster that has not been painted for years, two rows of windows and a drainpipe
	shadeOn(context, side, 0, 205, 0, 152, ['#d4ac70', '#e4bc7c', '#ecc484'], 12, true);
	shadeOn(context, side, 0, 205, 0, 14, ['#8c8070', '#a09080'], 8, true);
	paintOn(context, side, 0, 205, 14, 15, fade('#fff0d0', 0.3));
	paintOn(context, side, 0, 205, 96, 100, '#f4dca4');
	paintOn(context, side, 0, 205, 94, 96, fade('#4a3028', 0.18));
	paintOn(context, side, 0, 205, 143, 152, '#f4dca4');
	paintOn(context, side, 0, 205, 141, 143, fade('#4a3028', 0.35));
	paintOn(context, side, 0, 205, 136, 141, fade('#4a3028', 0.12));
	for (const start of [32, 92, 152]) {
		for (const low of [34, 105]) {
			paintOn(context, side, start - 5, start + 33, low - 3, low + 36, '#f4dca4');
			shadeOn(context, side, start, start + 28, low, low + 32, ['#b0bcd4', '#62708e', '#3c4660'], 8);
			paintOn(context, side, start + 12, start + 16, low, low + 32, '#f0e4c4');
			paintOn(context, side, start, start + 28, low + 20, low + 22, '#f0e4c4');
			paintOn(context, side, start, start + 28, low + 29, low + 32, fade('#1a1428', 0.3));
			paintOn(context, side, start + 2, start + 8, low - 18, low - 3, '#00000018');
		}
	}
	paintOn(context, side, 197, 204, 0, 148, '#5c6c64');
	paintOn(context, side, 202, 204, 0, 148, '#8ca494');

	//patches where the plaster has fallen off the bricks
	for (const [from, to, low, high] of [[4, 26, 18, 30], [8, 20, 30, 35], [68, 88, 74, 84]]) {
		paintOn(context, side, from, to, low, high, '#b8664a');
		paintOn(context, side, from, to, low, low + 2, fade('#3a1810', 0.3));
	}

	//a lantern on a bracket over the lane
	const [x, y] = at(-20, 8, 92).map(Math.round),
		[wallX, wallY] = side(8, 96).map(Math.round);

	track(context, [[wallX, wallY], [x, y - 8]], '#28302c', 1);
	track(context, [[wallX, wallY + 9], [wallX - 8, wallY + 3], [x + 6, y - 8]], '#28302c', 1);
	polygon(context, [x - 5, y - 3, x - 2, y - 7, x + 3, y - 7, x + 6, y - 3], '#28302c');
	polygon(context, [x - 4, y - 3, x + 5, y - 3, x + 3, y + 7, x - 2, y + 7], '#d8dcc8');
	rect(context, x, y - 3, 1, 10, '#28302c');
	rect(context, x - 2, y + 7, 5, 1, '#28302c');
}

//the house next door, with stucco over its windows and a tiled roof
function paintNeighbour(context) {
	const from = frontEnd,
		to = 400;

	paintShaded(context, [...at(from, 45, 176), ...at(to, 45, 176), ...front(to, 132), ...front(from, 132)],
		['#b86450', '#9a4c3c', '#7c4034'], 8);

	shadeOn(context, front, from, to, 0, 132, ['#d4b4a4', '#c0a49a', '#a89088'], 10, true);
	paintOn(context, front, from, to, 0, 12, '#8c8480');
	paintOn(context, front, from, to, 124, 132, '#ecdccc');
	paintOn(context, front, from, to, 122, 124, '#806c68');
	paintOn(context, front, from, to, 118, 122, fade('#3a2838', 0.14));
	paintOn(context, front, from, to, 70, 75, '#ecdccc');
	for (const start of [264, 300, 336]) {
		for (const [low, tall] of [[24, 36], [84, 28]]) {
			paintOn(context, front, start - 3, start + 23, low - 3, low + tall + 3, '#ecdccc');
			paintOn(context, front, start + 23, start + 25, low - 3, low + tall + 1, fade('#3a2838', 0.2));
			shadeOn(context, front, start, start + 20, low, low + tall, ['#b0bcd4', '#62708e', '#3c4660'], 8);
			paintOn(context, front, start, start + 7, low, low + tall, fade('#f8f4ec', 0.55));
			paintOn(context, front, start + 9, start + 11, low, low + tall, '#ece0d4');
			paintOn(context, front, start - 4, start + 24, low - 5, low - 3, '#94807c');
		}
	}
}

//the upper floor of the bar's house: yellow plaster gone grey with soot, windows with cornices, and tiles with two chimneys
function paintHouse(context) {
	const random = seeded(8);
	for (const along of [84, 196]) {
		const [x, y] = at(along, 50, 196).map(Math.round);
		rect(context, x, y - 12, 15, 24, '#90543e');
		rect(context, x, y - 12, 3, 24, '#b87058');
		rect(context, x + 11, y - 12, 4, 24, '#744434');
		rect(context, x - 1, y - 13, 17, 3, '#d4c4a8');
	}

	paintShaded(context, [...at(50, 50, 197), ...at(frontEnd, 50, 197), ...front(frontEnd, 152), ...front(0, 152)],
		['#c46a4a', '#a4583c', '#7e4434'], 10);

	for (let tile = 5; tile < 50; tile += 7)
		track(context, [at(tile, tile, 152 + tile * 0.9), at(frontEnd, tile, 152 + tile * 0.9)], fade('#5a2820', 0.5), 1);

	shadeOn(context, front, 0, frontEnd, 0, 152, ['#e4bc78', '#d8b070', '#c49c64'], 12, true);
	paintOn(context, front, 0, frontEnd, 143, 152, '#f4dca4');
	paintOn(context, front, 0, frontEnd, 141, 143, fade('#4a3028', 0.35));
	paintOn(context, front, 0, frontEnd, 136, 141, fade('#4a3028', 0.12));
	for (let along = 4; along < frontEnd; along += 9)
		paintOn(context, front, along, along + 4, 143, 146, '#c4a46c');

	for (const start of [18, 64, 110, 156, 202]) {
		paintOn(context, front, start - 4, start + 28, 101, 104, '#f4dca4');
		paintOn(context, front, start - 4, start + 28, 99.5, 101, fade('#4a3028', 0.35));
		paintOn(context, front, start - 3, start + 27, 104, 135, '#f4dca4');
		paintOn(context, front, start + 27, start + 30, 102, 133, fade('#4a3028', 0.18));
		paintOn(context, front, start - 5, start + 29, 135, 138, '#fce8b8');
		shadeOn(context, front, start, start + 24, 104, 132, ['#b0bcd4', '#62708e', '#3c4660'], 8);
		paintOn(context, front, start + 1, start + 8, 104, 132, fade('#f8f4ec', 0.55));
		paintOn(context, front, start + 16, start + 23, 104, 132, fade('#f8f4ec', 0.55));
		paintOn(context, front, start + 11, start + 13, 104, 132, '#f4e8d0');
		paintOn(context, front, start, start + 24, 122, 124, '#f4e8d0');
		paintOn(context, front, start, start + 24, 130, 132, fade('#1a1428', 0.3));
	}

	//soot between the windows
	for (const [along, up] of [[52, 118], [98, 128], [144, 112], [190, 126]]) {
		const [x, y] = front(along, up).map(Math.round);
		speckle(context, x - 4, y - 8, 8, 22, '#9c8050', 22, Math.floor(random() * 100));
	}
}

//the front of the bar: dark green panels, the board of the sign, two windows and the door between them
function paintBar(context) {
	const green = '#24483c',
		light = '#3c6854',
		dark = '#16302a',
		brass = '#c8a050';

	shadeOn(context, front, 0, frontEnd, 0, 96, ['#2e5a48', green, '#1c3c32'], 10, true);
	shadeOn(context, front, 0, frontEnd, 0, 7, ['#8c8278', '#6c645e'], 8, true);
	paintOn(context, front, 0, frontEnd, 7, 8, fade('#fff0d0', 0.2));
	paintOn(context, front, 0, frontEnd, 95, 99, light);
	paintOn(context, front, 0, frontEnd, 98, 99, fade('#f8e0b0', 0.3));
	paintOn(context, front, 0, frontEnd, 94, 95, dark);
	for (const along of [2, 92, 141, 228]) {
		paintOn(context, front, along, along + 9, 8, 69, light);
		paintOn(context, front, along + 2, along + 7, 12, 64, green);
		paintOn(context, front, along + 7, along + 9, 8, 64, fade('#0a1a14', 0.3));
		paintOn(context, front, along - 1, along + 10, 64, 69, light);
	}
	for (const [from, to] of [[14, 50], [54, 90], [154, 188], [192, 226]]) {
		paintOn(context, front, from, to, 10, 28, dark);
		paintOn(context, front, from + 2, to, 10, 26, light);
		paintOn(context, front, from + 3, to - 2, 12, 25, green);
	}

	paintOn(context, front, 14, 236, 70, 94, '#1c1420');
	paintOn(context, front, 14, 236, 93, 94, brass);
	paintOn(context, front, 14, 236, 70, 71, brass);
	paintPane(context, 14, 90);
	paintPane(context, 154, 226);

	//the door: planks, a round window, a brass handle and plate, and the stickers of three breweries
	paintOn(context, front, 102, 139, 0, 69, dark);
	shadeOn(context, front, 104, 136, 3, 66, ['#7c4028', '#6c3424', '#56281c'], 8, true);
	for (const along of [112, 120, 128])
		paintOn(context, front, along, along + 1, 3, 66, '#4c2018');

	paintOn(context, front, 104, 136, 3, 10, brass);
	paintOn(context, front, 104, 136, 3, 5, fade('#3a2010', 0.3));
	paintOn(context, front, 104, 136, 9, 10, '#f0d088');
	const [x, y] = front(120, 47).map(Math.round);
	ellipse(context, x, y, 8, 8, brass);
	ellipse(context, x, y, 6, 6, '#f0b450');
	ellipse(context, x - 1, y - 1, 4, 4, '#f8d078');
	rect(context, x - 6, y, 12, 1, brass);
	rect(context, x, y - 6, 1, 12, brass);
	paintOn(context, front, 130, 133, 24, 38, brass);
	paintOn(context, front, 129, 133, 30, 32, '#f8e0a0');
	for (const [along, up, color, inner] of [[110, 30, '#f0ece0', '#c03030'], [117, 24, '#48884c', '#f0e8c0'],
		[123, 31, '#e8c040', '#303c68']]) {
		const [left, top] = front(along, up).map(Math.round);
		ellipse(context, left, top, 3, 2, color);
		rect(context, left - 1, top, 3, 1, inner);
	}

	//the opening hours
	paintOn(context, front, 140.5, 151.5, 34, 54, brass);
	paintOn(context, front, 142, 150, 35.5, 52.5, '#f0e8d0');
	for (let line = 38; line < 52; line += 3)
		paintOn(context, front, 143, line % 2 ? 149 : 147, line, line + 1, '#605044');

	//the worn step, hollow in the middle
	polygon(context, [...at(100, 0, 3), ...at(141, 0, 3), ...at(141, -11, 3), ...at(100, -11, 3)], '#c4bcac');
	polygon(context, [...at(100, -11, 3), ...at(141, -11, 3), ...at(141, -11), ...at(100, -11)], '#8c8478');
	polygon(context, [...at(112, -3, 3), ...at(130, -3, 3), ...at(132, -11, 2), ...at(110, -11, 2)], '#a8a090');
}

//a window of the bar: bottoms of bottles in the top row, the warm room behind the glass, and half curtains on a brass rod
function paintPane(context, from, to) {
	paintOn(context, front, from - 2, to + 2, 29, 69, '#3c6854');
	paintOn(context, front, from, to, 31, 67, '#b87830');
	shadeOn(context, front, from, to, 40, 58, ['#f8d480', '#f0b450', '#e49c40'], 8);
	for (let along = from + 5; along < to; along += 9) {
		const [x, y] = front(along, 62.5).map(Math.round);
		ellipse(context, x, y, 4, 4, along % 2 ? '#88a850' : '#c89840');
		ellipse(context, x, y, 2, 2, along % 2 ? '#c8d880' : '#f8d880');
		rect(context, x - 1, y - 1, 1, 1, '#ffffe8');
	}

	//a shelf of bottles across the back of the room
	paintOn(context, front, from, to, 47, 48, '#8c5424');
	const random = seeded(from);
	for (let along = from + 3; along < to - 3; along += 5) {
		const tall = 5 + random() * 3,
			color = ['#4c7c3c', '#8c3c24', '#d8d0b0', '#5c4828'][Math.floor(random() * 4)];

		paintOn(context, front, along, along + 3, 48, 48 + tall * 0.7, color);
		paintOn(context, front, along + 1, along + 2, 48 + tall * 0.7, 48 + tall, color);
	}

	shadeOn(context, front, from, to, 31, 42, ['#b83c38', '#a03030'], 6);
	for (let along = from; along < to; along += 6) {
		paintOn(context, front, along, along + 2, 31, 42, '#e8d8c0');
		paintOn(context, front, along + 4, along + 5, 31, 42, '#802424');
	}
	paintOn(context, front, from, to, 34, 35, '#e8d8c0');
	paintOn(context, front, from, to, 42, 43.5, '#e8c868');
	paintOn(context, front, from, to, 57, 59, '#24483c');
	for (const along of [from + (to - from) / 3, from + (to - from) * 2 / 3])
		paintOn(context, front, along - 1, along + 1, 31, 67, '#24483c');
}

//the cellar hatch in the pavement, with its flap thrown open and steps going down
function paintHatch(context) {
	onGround(context, 6, 46, -48, -10, '#5c5c60');
	onGround(context, 9, 43, -45, -13, '#18161a');
	for (const [down, color] of [[-20, '#2c2826'], [-28, '#3c3632'], [-36, '#544c44']])
		onGround(context, 14, 38, down - 5, down, color);

	paintShaded(context, [...at(9, -13), ...at(43, -13), ...at(43, -9, 18), ...at(9, -9, 18)], ['#848890', '#64686e'], 6, true);
	track(context, [at(9, -9, 18), at(43, -9, 18)], '#d0ccc4', 1);
	const [x, y] = at(26, -11, 10).map(Math.round);
	rect(context, x - 2, y, 4, 1, '#2c2c30');
}

//what stands in front of the bar: the board with the drinks, a barrel with an ashtray, crates, a bicycle and a sign against parking
function paintThings(context) {
	//warm light from the windows on the stones
	onGround(context, 14, 90, -40, -2, '#f0b45018');
	onGround(context, 154, 226, -40, -2, '#f0b45028');

	let [x, y] = at(57, -27).map(Math.round);
	polygon(context, [x - 9, y + 1, x + 12, y - 1, x + 14, y + 1, x - 7, y + 3], '#00000040');
	polygon(context, [x + 8, y - 28, x + 13, y - 2, x + 11, y - 2, x + 6, y - 28], '#5c3820');
	rect(context, x - 10, y - 30, 19, 31, '#8c5c34');
	rect(context, x - 8, y - 28, 15, 25, '#28302c');
	rect(context, x - 8, y - 1, 15, 2, '#a8a49c');
	smallLettering(context, 'PIVO', x - 8, y - 27, '#f8e080');
	for (const [line, wide, color] of [[0, 8, '#e8e4dc'], [1, 9, '#e8e4dc'], [2, 6, '#e8e4dc'], [3, 8, '#88e078']]) {
		for (let dot = 0; dot < wide; dot++)
			rect(context, x - 7 + dot, y - 19 + line * 4 + (dot * 7 + line) % 3 % 2, 1, 1, color);

		rect(context, x + 4, y - 19 + line * 4, 2, 1, '#f8e080');
	}

	[x, y] = at(85, -14).map(Math.round);
	ellipse(context, x + 1, y, 9, 2, '#00000040');
	paintShaded(context, [x - 6, y, x - 8, y - 12, x - 6, y - 24, x + 6, y - 24, x + 8, y - 12, x + 6, y],
		['#c08048', '#946034', '#6c4428'], 8, true);

	for (const stave of [-4, 0, 4])
		rect(context, x + stave, y - 23, 1, 23, '#70442494');

	for (const up of [4, 9, 17, 21])
		rect(context, x - 7, y - up, 14, 1, '#54545c');

	ellipse(context, x, y - 24, 6, 2, '#b07c48');
	ellipse(context, x, y - 25, 3, 1, '#c8ccd0');
	rect(context, x, y - 27, 3, 1, '#f4f0e8');
	rect(context, x + 3, y - 27, 1, 1, '#f08040');

	//crates of empty bottles
	for (const [along, level, color, top] of [[160, 0, '#c03c30'], [160, 1, '#3c6cb0'], [160, 2, '#c03c30', true],
		[175, 0, '#d8a030'], [175, 1, '#c03c30', true]]) {
		[x, y] = at(along, -12, level * 10).map(Math.round);
		rect(context, x - 6, y - 8, 12, 8, color);
		rect(context, x - 6, y - 8, 12, 1, '#ffffff50');
		rect(context, x - 6, y - 1, 12, 1, '#00000050');
		rect(context, x - 2, y - 6, 4, 2, '#00000060');
		for (let hole = -5; hole < 5; hole += 3) {
			rect(context, x + hole, y - 3, 2, 1, '#00000050');
			if (top) {
				rect(context, x + hole, y - 11, 2, 3, '#4c6c34');
				rect(context, x + hole, y - 12, 1, 1, '#7c9c5c');
			}
		}
	}

	paintBicycle(context);

	//no parking, and not a car has dared
	[x, y] = at(204, -47).map(Math.round);
	rect(context, x, y - 58, 2, 58, '#a0a4a8');
	rect(context, x + 1, y - 58, 1, 58, '#6c7074');
	ellipse(context, x + 1, y - 56, 7, 7, '#c83030');
	ellipse(context, x + 1, y - 56, 5, 5, '#3058a8');
	for (let step = -4; step < 5; step++)
		rect(context, x + step, y - 56 + step, 2, 1, '#c83030');
}

//a bicycle leaning on the panels, chained to the drainpipe
function paintBicycle(context) {
	paintOn(context, front, 244, 249, 0, 150, '#6c7c74');
	paintOn(context, front, 244, 245, 0, 150, '#94a49c');
	for (const up of [30, 90, 130])
		paintOn(context, front, 243, 250, up, up + 2, '#4c5c54');

	const place = (along, up) => at(along, -7, up),
		back = place(200, 9),
		fore = place(234, 9);

	for (const [x, y] of [back, fore]) {
		for (let part = 0; part < 28; part++) {
			const angle = part * Math.PI / 14;
			rect(context, Math.round(x + Math.cos(angle) * 6), Math.round(y + Math.sin(angle) * 7), 1, 1, '#18181c');
		}
		rect(context, Math.round(x), Math.round(y) - 6, 1, 12, '#a0a4a880');
		rect(context, Math.round(x) - 5, Math.round(y), 11, 1, '#a0a4a880');
	}
	for (const line of [[back, place(208, 23), place(228, 24), place(215, 9), back], [place(215, 9), place(207, 27)], [fore, place(227, 29)]])
		track(context, line, '#48a0b8', 1);

	track(context, [place(224, 30), place(230, 30)], '#d0d4d8', 1);
	track(context, [place(203, 27), place(211, 27)], '#2c2020', 2);
	track(context, [place(234, 14), place(247, 18)], '#d8a030', 1);
}

//the neon letters: half of them rest, one of those cannot make up its mind, and the others light up one after another
function paintSign(context, time) {
	const step = Math.floor(time / 450) % 12;
	for (const [index, letter] of [...'BAR ANDĚL'].entries()) {
		if (letter === ' ')
			continue;

		const [x, y] = front(27 + index * 22.5, 91).map(Math.round),
			lit = index === 6 ? Math.sin(time / 90) + Math.sin(time / 37) > 1.2
				: ![2, 5, 8].includes(index) && step >= index / 2 && step !== 10,
			color = neon[index % 3];

		if (lit)
			rect(context, x - 2, y - 1, 14, 18, `${color}28`);

		const tube = lit ? color : '#5c4858';
		lettering(context, letter === 'Ě' ? 'E' : letter, x, y - x * 0.072, tube, 0.072, 2);

		//the hook over the letter is a tube of its own, bigger than the font would draw it
		if (letter === 'Ě')
			track(context, [[x + 1, y - 4], [x + 4, y - 1], [x + 8, y - 4]], tube, 1);
	}

	if (step >= 3 && step !== 10)
		onGround(context, 20, 226, -60, -6, '#ff58b014');

	paintGlass(context, time);
}

//a cocktail of neon on a bracket over the pavement, with a straw, an olive and bubbles
function paintGlass(context, time) {
	const x = Math.round(at(238, -26)[0]),
		[wallX, wallY] = front(240, 122).map(Math.round),
		top = wallY + 8;

	track(context, [[wallX, wallY], [x + 11, wallY]], '#28302c', 1);
	track(context, [[wallX, wallY + 8], [wallX + 8, wallY]], '#28302c', 1);
	rect(context, x - 11, wallY + 1, 23, 31, '#1c1420');
	rect(context, x - 11, wallY + 1, 23, 1, '#c8a050');
	track(context, [[x - 8, top], [x + 8, top], [x, top + 10], [x - 8, top]], '#48e8f0', 1);
	track(context, [[x, top + 10], [x, top + 19]], '#48e8f0', 1);
	track(context, [[x - 5, top + 19], [x + 5, top + 19]], '#48e8f0', 1);
	track(context, [[x - 1, top + 6], [x + 6, top - 5]], '#f8e850', 1);
	polygon(context, [x - 5, top + 3, x + 6, top + 3, x + 1, top + 9, x, top + 9], '#ff58b0');
	rect(context, x + 2, top + 2, 2, 2, '#70e060');
	for (let bubble = 0; bubble < 3; bubble++) {
		const rise = Math.floor(time / 160 + bubble * 4) % 11;
		rect(context, x - 3 + bubble * 3, top + 6 - rise, 1, 1, rise < 4 ? '#ffd0e8' : '#ff90c8');
	}
}

//the barman behind the right window. He polishes a glass, and now and then holds it up to the light.
function paintBarman(context, time) {
	const looks = time % 9000 > 6800,
		[x, y] = front(190, 43).map(Math.round),
		rub = Math.floor(time / 180) % 2,
		shirt = '#e8dcc0',
		skin = '#d09468';

	//from his shoulders up, as the curtain hides the rest
	rect(context, x - 5, y - 4, 11, 4, shirt);
	rect(context, x - 2, y - 4, 5, 4, '#54302c');
	rect(context, x, y - 4, 1, 2, '#c03030');
	rect(context, x - 2, y - 11, 5, 7, skin);
	rect(context, x - 2, y - 12, 5, 3, '#2c1c18');
	rect(context, x + 2, y - 10, 1, 3, '#2c1c18');
	rect(context, x - 2, y - 6, 3, 1, '#2c1c18');
	if (looks) {
		rect(context, x - 7, y - 6, 2, 5, shirt);
		rect(context, x - 7, y - 8, 2, 2, skin);
		rect(context, x - 8, y - 12, 4, 4, '#f4fcff');
	}
	else {
		rect(context, x - 7, y - 3, 2, 3, shirt);
		rect(context, x - 9, y - 6, 4, 4, '#f4fcff');
		rect(context, x - 9 + rub * 2, y - 4, 2, 2, skin);
	}
}

//a red and cream tram at the end of the lane. It comes, waits at the stop and goes on, the next one the other way.
function paintTram(context, time) {
	const round = time % tramEvery,
		long = 390,
		ease = part => part * part * (3 - 2 * part),
		stands = round > 4000 && round < 8500,
		travel = stands ? 0 : round < 4000 ? -520 * (1 - ease(round / 4000)) : 700 * ease((round - 8500) / 5000);

	if (round < 13500) {
		const left = -250 + (Math.floor(time / tramEvery) % 2 ? -travel : travel),
			part = (from, to, low, high, color) => {
				const start = Math.max(gap[0], left + from),
					end = Math.min(gap[1], left + to);

				if (end > start)
					paintOn(context, tramSide, start, end, low, high, color);
			};

		part(0, long, 8, 88, '#e8dcc0');
		part(0, long, 8, 46, '#b82c2c');
		part(0, long, 44, 47, '#f0ece0');
		part(0, long, 3, 9, '#3c3840');
		part(4, long - 4, 88, 93, '#a8a090');
		for (let window = 12; window < long - 20; window += 38) {
			part(window, window + 30, 52, 78, '#34405c');
			part(window + 2, window + 12, 66, 76, '#7c90ac');
			if (window % 3)
				part(window + 16, window + 24, 52, 66, '#5c4c48');
		}
		for (const door of [20, 172, 324]) {
			part(door, door + 34, 10, 80, stands ? '#f0d890' : '#8c2424');
			part(door + 16, door + 18, 10, 80, '#e8dcc0');
		}
		for (const wheel of [66, 100, 270, 304])
			part(wheel, wheel + 18, 0, 12, '#18181c');

		part(190, 194, 93, 128, '#34343c');
	}

	//the stop, and two people who wait there until the tram takes them: one walks up and down
	const [x, y] = at(-16, 762).map(Math.round);
	rect(context, x, y - 19, 1, 19, '#505868');
	rect(context, x - 2, y - 20, 5, 5, '#2860b8');
	rect(context, x - 1, y - 18, 3, 1, '#f4f0e8');
	if (round < 4600 || round > 15000) {
		paintFigure(context, x - 5, y, 12, '#4c6c94');
		paintFigure(context, x - 22 + Math.abs(Math.floor(time / 500) % 16 - 8), y + 1, 13, '#8c5c44');
	}
}

//where the delivery man is in his round: part tells how much of the way to the cellar is behind him, less than 0 while he is away
function deliveryAt(time) {
	const round = time % deliveryEvery,
		rolling = round < 13000,
		leaving = round > 19000,
		part = rolling ? round / 13000 : leaving ? 1 - (round - 19000) / 9000 : 1,
		along = 262 - 226 * part,
		[x, y] = at(along, -50).map(Math.round);

	return { round, rolling, leaving, part, along, x, y };
}

//The delivery man rolls a barrel along the pavement, lets it down into the cellar, wipes his forehead and goes for another one.
function paintDelivery(context, time, g) {
	const { round, rolling, leaving, part, along, x, y: lane } = deliveryAt(time);
	if (part < 0)
		return;

	const bent = round < 15500,
		y = lane + stepAside('delivery', g, x, lane),
		size = scaleAt(along, -50) * 1.08,
		step = rolling || leaving ? Math.floor(time / 230) % 2 : 0,
		//a piece of him, given for a man walking to the left
		piece = partPainter(context, x, y, leaving ? -1 : 1, size, true);

	if (bent) {
		const radius = Math.round(8 * size),
			sunk = rolling ? 0 : (round - 13000) / 2500 * 20;

		paintBarrel(context, x - Math.round(17 * size) - (rolling ? 0 : 5), y - radius + sunk, radius, along / 9, y + 1);
	}

	piece(-4 + step * 2, 20, 4, 20, '#34406c');
	piece(1 - step * 2, 20, 4, 20, '#2c3460');
	piece(-5 + step * 2, 2, 5, 2, '#241c1c');
	piece(-step * 2, 2, 5, 2, '#241c1c');
	if (bent) {
		piece(-4, 24, 8, 6, '#34406c');
		piece(-7, 31, 9, 8, '#4c7c9c');
		piece(-10, 34, 8, 8, '#4c7c9c');
		piece(-13, 39, 7, 8, '#e0b090');
		piece(-13, 42, 8, 4, '#3c5c3c');
		piece(-15, 39, 2, 1, '#3c5c3c');
		piece(-14 - step, 29, 6, 3, '#e0b090');
		piece(-16 - step, 27, 4, 8, '#d0a080');
		return;
	}

	piece(-4, 37, 8, 18, '#4c7c9c');
	piece(-4, 28, 8, 12, '#34406c');
	piece(-4, 46, 7, 9, '#e0b090');
	piece(-4, 48, 8, 4, '#3c5c3c');
	piece(-6, 45, 2, 1, '#3c5c3c');
	if (!leaving && round % 1200 < 900) {
		piece(-6, 38, 3, 3, '#4c7c9c');
		piece(-7, 43, 2, 6, '#e0b090');
		piece(-7, 45, 4, 2, '#f4f0e8');
	}
	else
		piece(-2 + step * 2, 36, 3, 13, '#e0b090');
}

//a barrel seen from its end, turning as it rolls; nothing of it shows below the given line
function paintBarrel(context, x, y, radius, turn, line) {
	const top = Math.round(y);
	for (let row = -radius; row <= radius && top + row < line; row++) {
		const half = Math.round(Math.sqrt(radius * radius - row * row));
		rect(context, x - half, top + row, half * 2 + 1, 1, '#54545c');
		if (Math.abs(row) < radius)
			rect(context, x - half + 1, top + row, half * 2 - 1, 1, '#a87040');
	}
	for (let spot = 2 - radius; spot < radius - 1; spot++) {
		const spotY = Math.round(y - Math.sin(turn) * spot);
		if (spotY < line)
			rect(context, Math.round(x + Math.cos(turn) * spot), spotY, 1, 1, '#744824');
	}
}

//pigeons after the crumbs at the kerb. They fly up before the barrel comes and are back when the man has gone.
function paintPigeons(context, time) {
	const round = time % deliveryEvery;
	for (const [index, [x, y, body]] of [[104, 172, '#7c8494'], [118, 178, '#8c94a4'], [92, 181, '#6c7484'],
		[131, 174, '#a89c94']].entries()) {
		const flight = Math.min(round - 9500 - index * 160, 21500 + index * 300 - round) / 1500,
			left = x + Math.floor(time / 2300 + index * 1.7) % 3 * 3,
			peck = Math.floor(time / 260 + index * 3) % 5 < 2 ? 3 : 0;

		if (flight > 1)
			continue;

		if (flight > 0) {
			const birdX = Math.round(left - flight * 90),
				birdY = Math.round(y - Math.sin(flight * Math.PI / 2) * 150);

			rect(context, birdX, birdY, 5, 2, body);
			rect(context, birdX + 1, birdY + (Math.floor(time / 90 + index) % 2 ? -3 : 2), 2, 3, '#b4bcc8');
			continue;
		}

		rect(context, left + 1, y + 1, 5, 1, '#00000030');
		rect(context, left, y - 3, 5, 3, body);
		rect(context, left + 4, y - 2, 3, 1, '#4c5464');
		rect(context, left + 1, y - 2, 3, 1, '#b4bcc8');
		rect(context, left - 1, y - 5 + peck, 2, 2, '#4c7c74');
		rect(context, left - 2, y - 4 + peck, 1, 1, '#d8a050');
		rect(context, left + 2, y, 1, 1, '#c86050');
	}
}
