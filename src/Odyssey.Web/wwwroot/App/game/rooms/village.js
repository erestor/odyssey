import { blend, clipped, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { groundRoom, jungleExit, paintForest, paintPalm, paintPalms, paintTufts } from '../brazil.js';
import { paintPerson } from '../people.js';
import { paintShaded, paintShadows } from '../view.js';
import { salts } from './lab.js';

//the village: fresh river fish buys ordinary wood, and a carmine red fire the wood of the rare tree. A wrong salt only colours the fire.
const colours = {
	lithiumSulphate: { line: 'village.fireBurnsCarmineRed', colour: '#d02040' }, //The fire burns carmine red.
	copperSulphate: { line: 'village.fireBurnsGreen', colour: '#30c040' }, //The fire burns green.
	tableSalt: { line: 'village.fireBurnsYellow', colour: '#f0d020' }, //The fire burns yellow.
	potassiumChloride: { line: 'village.fireBurnsViolet', colour: '#a050e0' } //The fire burns violet.
};

const building = g => g.flag('hutStarted');

//what the huts are made of, outside and inside
export const reed = ['#5c4428', '#806038', '#a07c48', '#bc985c', '#d0b074'],
	skin = '#a46840',
	ink = '#24180c',
	doorColors = ['#c83c28', '#f0e4c8', ink];

//the far edge of the clearing, and the middle of the ring of stones
const far = 98,
	hearth = [175, 170],
	//the same in the low sun: violet in the shade, gold where it catches the light
	walls = ramp(['#3a2a30', '#5c4428', '#806038', '#a88450', '#e4c07c'], 12),
	straw = ramp(['#3c2c30', '#5c4420', '#7c5c2c', '#9c783c', '#c49c4c', '#f4d07c'], 12),
	oldStraw = ramp(['#34262c', '#4c3420', '#6c4c2c', '#8c6838', '#b48c50', '#e4bc70'], 12),
	//where the low sun on the left throws the shadow of a thing as high as one pixel
	sun = [0.85, -0.12];

export default {
	name: 'rooms.village',
	music: 'jungle',
	...groundRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		chief: { x: 236, y: 170, dir: 'S' }
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		jungleExit('map', 'village.jungle', 'left'),
		{
			id: 'chiefHut',
			name: 'village.chiefHut',
			x: 196,
			y: 52,
			width: 84,
			height: 106,
			walkTo: { x: 236, y: 164, dir: 'N' },
			look: g => g.say('village.chiefsHutBiggestOfThree'), //The chief's hut, the biggest of the three.
			exit: { room: 'chiefHouse', entry: 'village' }
		},
		{
			id: 'huts',
			name: 'village.huts',
			polygon: [66, 70, 112, 116, 122, 94, 144, 62, 174, 98, 164, 124, 124, 124, 104, 156, 28, 156, 22, 116],
			look: g => g.say('village.hutsOfWoodAndLeaves'), //Huts of wood and leaves. Hero's style, if you ask me.
			interact: g => g.say('village.somebodyLivesThereIdRather') //Somebody lives there. I'd rather knock on the chief's.
		},
		{
			id: 'newHut',
			name: 'village.newHut',
			x: 280,
			y: 90,
			width: 40,
			height: 72,
			visible: building,
			draw: paintNewHut,
			look: g => g.say('village.halfBuiltHutFromWhat') //A half-built hut, from what was left of my wood.
		},
		{
			id: 'fire',
			name: 'village.fire',
			x: 160,
			y: 160,
			width: 30,
			height: 16,
			baseline: 176,
			visible: building,
			walkTo: { x: 150, y: 182, dir: 'E' },
			draw: paintFire,
			look: g => g.say(g.flag('redFire') ? 'village.fireStillBurnsLittleRed' : 'village.campfireVillagersLitByNew'), //The fire still burns a little red. | A campfire the villagers lit by the new hut.
			interact: g => g.say('village.warmFireNeedsSomething'), //Warm. A fire needs something to make it interesting.
			useItem: Object.fromEntries(salts.map(salt => [salt, g => burn(g, salt)]))
		},
		{
			id: 'stones',
			baseline: 177,
			draw: context => paintStones(context, true)
		},
		{
			id: 'canoe',
			baseline: 200,
			draw: paintCanoe
		}
	]
};

export async function tradeFish(g) {
	g.take('fish');
	await g.say('villagers', 'village.freshFromRiverYou'); //Fresh from the river! You are brave. Take wood.
	g.sound('wood');
	g.give('ordinaryWood');
	g.setFlag('hutStarted');
	await g.narrate('village.withWoodThatIsLeft'); //With the wood that is left, the villagers start building a hut, and light a fire beside it.
}

async function burn(g, salt) {
	if (g.flag('redFire')) {
		await g.say('village.fireHasDoneItsJob'); //The fire has done its job.
		return;
	}

	const { line, colour } = colours[salt];
	g.sound('fireFlare');
	g.take(salt);
	g.setFlag('fireColour', colour);
	await g.narrate(line);
	if (salt !== 'lithiumSulphate') {
		await g.say('villagers', 'village.pretty'); //Pretty.
		await g.say('village.shrugWrongColourBack'); //A shrug. Wrong colour. Back to the lab, then. By plane.
		return;
	}

	g.setFlag('redFire');
	await g.say('villagers', 'village.manWhoseFireBurnsRed'); //A man whose fire burns red! Bring him the wood of the rare tree!
	g.sound('wood');
	await g.narrate('village.villagersFetchWoodFromRare'); //The villagers fetch wood from the rare tree.
	g.give('rareWood');
}

//one of the colours, from the darkest to the lightest
export function shade(colors, light) {
	return colors[Math.max(0, Math.min(colors.length - 1, Math.round(light)))];
}

//one of the colours for a light from 0 to 4, however many colours there are
export function lit(colors, light) {
	return shade(colors, light * (colors.length - 1) / 4);
}

//a round wall of woven reed between poles, lit from the left
function paintWall(context, random, x, foot, half, tall, colors) {
	for (let column = -half; column <= half; column++) {
		const side = column / half,
			round = Math.round(Math.sqrt(1 - side * side) * 4),
			pole = (column + half) % 11 === 0;

		for (let y = foot - tall; y < foot + round; y++) {
			const weave = (column + half + Math.floor(y / 2) * 3) % 6 < 3 ? 0.5 : -0.5,
				light = 2.2 - side * 1.5 + (pole ? 0.9 : weave) + (random() - 0.5) * 0.5 - (y < foot - tall + 9 ? 1.5 : 0);

			rect(context, x + column, y, 1, 1, lit(colors, light));
		}
	}
}

//a cone of thatch in layers, whose edge hangs lower in the middle; only the columns for which has is true are covered
function paintThatch(context, random, x, top, half, tall, colors, has = () => true) {
	const layer = Math.round(tall / 5);
	for (let column = -half; column <= half; column++) {
		const side = column / half,
			round = Math.sqrt(1 - side * side) * 6,
			fringe = random() * 3,
			streak = (random() - 0.5) * 1.1;

		if (!has(column))
			continue;

		for (let y = Math.round(top + Math.max(0, Math.abs(side) - 0.05) * tall); y < top + tall + round + fringe; y++) {
			const down = (y - top) / tall,
				row = (y - top - round * down + Math.abs(column) % 3) % layer,
				light = 2.3 - side * 1.5 + streak + (row < 1.5 ? -1.4 : row > layer - 3 ? 0.7 : 0);

			rect(context, x + column, y, 1, 1, lit(colors, light));
		}
	}

	for (const lean of [-3, 0, 3])
		track(context, [[x, top + 4], [x + lean, top - 5]], lit(colors, 3), 1);
	rect(context, x - 3, top + 3, 7, 2, colors[0]);
}

//a dark doorway with a mat rolled up over it and another one on the ground
function paintDoor(context, x, foot, wide, tall, mat) {
	const left = Math.round(x - wide / 2);
	rect(context, left - 2, foot - tall - 1, wide + 4, tall + 4, '#4c3018');
	rect(context, left, foot - tall + 1, wide, tall + 2, '#140c08');
	rect(context, left, foot - tall + 1, wide, 5, mat);
	for (let stripe = 1; stripe < wide; stripe += 3)
		rect(context, left + stripe, foot - tall + 1, 1, 5, '#00000040');
	rect(context, left, foot - tall + 5, wide, 1, '#5c3c20');
	polygon(context, [left, foot + 3, left + wide, foot + 3, left + wide + 3, foot + 7, left - 3, foot + 7], mat);
	for (let stripe = 1; stripe < wide; stripe += 4)
		rect(context, left + stripe, foot + 4, 2, 2, '#a83c2c');
}

function paintBackground(context, width, height) {
	//seen from above: the huts stand in a ring round the trodden middle of the village, the chief's hut on the right.
	//A hot late afternoon: the sun is low on the left, the far hills drown in damp haze and everything throws its shadow to the right.
	const random = seeded(58);
	paintSky(context, width);
	paintMountains(context);
	paintHaze(context, width, 36, far - 20, 0.5);
	paintPalms(context, far);
	paintForest(context, width, far, 63);
	paintWash(context, 0, far - 48, 170, 48, '#ffd890', 0.3);
	paintEarth(context, width, height, random, [[268, 178, 15, 2]]);
	paintMiddle(context, random, width);
	paintShadows(context, width, height, castShadows(), '#2c2440', 0.42);
	paintRareTree(context);

	paintShadow(context, 144, 121, 24);
	paintWall(context, random, 144, 120, 22, 26, walls);
	paintDoor(context, 144, 121, 12, 20, '#b0884c');
	paintThatch(context, random, 144, 60, 31, 36, oldStraw);

	paintPalm(context, 10, 134, 106, 8, '#6c5840', '#2c6c34', '#4c9440');
	paintPalm(context, 316, 128, 98, -6, '#6c5840', '#2c6c34', '#4c9440');
	for (const [x, foot, lean] of [[10, 134, 8], [316, 128, -6]])
		track(context, [[x - 1, foot], [x + lean * 0.3 - 1, foot - 50]], '#c8a878', 1);

	paintShadow(context, 66, 151, 36);
	paintWall(context, random, 66, 150, 33, 40, walls);
	paintDoor(context, 66, 152, 17, 32, '#c09854');
	paintThatch(context, random, 66, 68, 45, 46, straw);
	paintGourds(context);

	paintChiefHut(context, random);
	paintRack(context);
	paintThings(context);
	paintStones(context, false);
	finish(context, width, height, { light: '#ffe0a0', shade: '#1c2448', tone: 0.18, vignette: 0.3, colors: 192 });
}

//a hot afternoon sky that pales into haze over the forest, the sun low on the left, and three heaps of cloud
function paintSky(context, width) {
	blend(context, 0, 0, width, far, ['#3068b4', '#548cc8', '#8cb4d0', '#c8d4c4', '#f0dcac'], 40);
	glow(context, -20, 52, 190, 76, '#fff0c4', 0.9, 16);
	for (const [x, y, size] of [[64, 34, 13], [176, 26, 16], [288, 38, 10]])
		paintCloud(context, x, y, size);

	//two ridges of hills, the farther the paler
	for (const [points, colors] of [[[0, 56, 34, 44, 66, 54, 104, 38, 140, 52, 178, 46, 214, 34, 250, 50, 290, 42, width, 52],
		['#9cb4c0', '#bcccc8', '#d8d8c0']],
		[[0, 62, 46, 54, 92, 60, 150, 52, 200, 58, 262, 50, width, 60], ['#7c9c9c', '#a8bcb0', '#d0d4bc']]])
		paintShaded(context, [...points, width, far, 0, far], colors, 12);
}

//the puffs of a cloud in three layers: grey-blue on the far side, white, and warm where the sun touches them on the left
function paintCloud(context, x, y, size) {
	const puffs = [[0, 2, 1.1], [-0.9, 4, 0.8], [1, 4, 0.9], [-0.4, -4, 0.9], [0.5, -7, 0.8], [0.1, -13, 0.6], [-0.9, 0, 0.6]];
	rect(context, x - size * 2, y + size * 0.7, size * 4, 3, fade('#b8c8d0', 0.4));
	for (const [layer, color] of [[0, '#a4b4c8'], [1, '#e0e4e0'], [2, '#fff4d8']]) {
		for (const [dx, dy, part] of puffs) {
			const wide = size * part * 0.82 ** layer;
			ellipse(context, Math.round(x + dx * size - layer * size * part * 0.16), Math.round(y + dy - layer * 1.4), Math.round(wide),
				Math.round(wide * 0.7), color);
		}
	}
}

//the mountains of the map, the smoking one on the left: the low sun on the left warms their left faces, and haze swallows their feet
export function paintMountains(context) {
	for (const [x, top, half, light, dark] of [[258, 34, 40, '#8ca8b4', '#6c8c9c'], [222, 26, 38, '#98b0b8', '#7494a4'],
		[186, 38, 30, '#8ca8b4', '#6c8c9c'],
		[44, 22, 46, '#8498a4', '#647c8c']]) {
		const ridge = [[x - half * 0.4, top + 18], [x, top]];
		paintShaded(context, [x - half, 74, x - half * 0.4, top + 18, x, top, x + half * 0.45, top + 20, x + half, 74],
			['#c8bcac', light, '#b4c4c4'], 12);
		paintShaded(context, [x, top, x + half * 0.45, top + 20, x + half, 74, x + 4, 74, x - 3, top + 26, x + 3, top + 12],
			['#5c6c90', dark, '#a0b4bc'], 12);
		track(context, [[x - half, 74], ...ridge], fade('#fff0c8', 0.55), 1);
		for (const gully of [-0.6, -0.25])
			track(context, [[x + half * gully, top + 30], [x + half * gully * 0.5, top + 12 - gully * 6]], fade('#5c6c88', 0.3), 1);
	}

	polygon(context, [38, 25, 44, 21, 51, 26, 46, 28, 42, 27], '#4c5c68');
	glow(context, 45, 24, 7, 4, '#f08850', 0.8, 10);
	rect(context, 43, 24, 4, 1, '#e8784c');
}

//damp air, thickest towards the horizon
function paintHaze(context, width, from, to, alpha) {
	for (let y = from; y < to; y++)
		rect(context, 0, y, width, 1, fade('#f0e4c4', alpha * (y - from) / (to - from)));
}

//a warm glaze that fades out from the left, where the sun is
function paintWash(context, x, y, width, height, color, alpha) {
	for (let column = 0; column < width; column++)
		rect(context, x + column, y, 1, height, fade(color, alpha * (1 - column / width)));
}

//trodden earth, bright where it lies far off in the sun and browner towards the camera, with puddles that hold the sky
function paintEarth(context, width, height, random, puddles) {
	blend(context, 0, far, width, height - far, ['#d8b07c', '#c4945c', '#a87848', '#8c5c3c'], 24);
	for (let patch = 0; patch < 46; patch++) {
		const y = far + 14 + random() * (height - far - 14);
		ellipse(context, Math.round(random() * width), Math.round(y), Math.round(8 + random() * 22), Math.round(1 + random() * 4),
			patch % 2 ? '#94683c38' : '#e0b47838');
	}

	paintWash(context, 0, far, 200, height - far, '#ffd890', 0.22);
	for (const [x, y, wide, tall] of puddles) {
		ellipse(context, x, y, wide + 2, tall + 1, '#6c4c30');
		ellipse(context, x, y, wide, tall, '#8cacbc');
		ellipse(context, x - wide * 0.2 | 0, y - 1, wide * 0.6 | 0, Math.max(1, tall - 2), '#f0e4c0');
	}
}

//the long shadows of the huts, the palm, the rare tree and its fence, the rack, the logs and the pots, thrown to the right over the ground
function castShadows() {
	//each hut by its middle, its foot, the half width of its wall, the height and half width of its eaves, and its full height
	const huts = [[144, 120, 22, 26, 31, 60], [66, 150, 33, 36, 45, 82], [238, 158, 44, 52, 44, 104]].map(hut => hutShadow(...hut)),
		pots = [[19, 152, 6], [30, 156, 5], [10, 157, 5], [99, 157, 6]].map(([x, foot, size]) =>
			hull([...ring(x, foot, size, 0), ...ring(x, foot, size, size * 2)])),
		posts = [101, 109, 138, 146, ...Array.from({ length: 6 }, (_, post) => 170 + post * 6)].map(x =>
			upright(x, x + 1, x < 160 ? 148 : 118, 0, x < 160 ? 30 : 10));

	return [...huts, ...pots, ...posts, upright(101, 146, 148, 26, 28), upright(101, 146, 148, 15, 17), upright(168, 206, 118, 6, 7),
		upright(134, 158, 157, 0, 8), upright(190, 210, 159, 0, 8), upright(9, 11, 134, 0, 100), hull(ring(18, 134, 18, 100)),
		upright(185, 188, 115, 0, 60), hull(ring(187, 115, 16, 60))];
}

function hutShadow(x, foot, half, eaves, roof, high) {
	return hull([...ring(x, foot, half, 0), ...ring(x, foot, roof, eaves), cast(x, foot, high)]);
}

//the shadow of a thing that stands between two x on the ground at the foot, from a height to another
function upright(left, right, foot, low, high) {
	return hull([cast(left, foot, low), cast(right, foot, low), cast(left, foot, high), cast(right, foot, high)]);
}

//points round a ring of the given radius as high above the ground at the foot, where the sun throws them
function ring(x, foot, half, high) {
	return Array.from({ length: 16 }, (_, step) => {
		const angle = step / 16 * Math.PI * 2;
		return cast(x + Math.cos(angle) * half, foot + Math.sin(angle) * half / 5, high);
	});
}

function cast(x, foot, high) {
	return [x + high * sun[0], foot + high * sun[1]];
}

//the smallest convex polygon round the points, as a flat list
function hull(points) {
	const sorted = [...points].sort(([ax, ay], [bx, by]) => ax - bx || ay - by),
		turn = ([ax, ay], [bx, by], [cx, cy]) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax),
		half = list => list.reduce((chain, point) => {
			while (chain.length > 1 && turn(chain.at(-2), chain.at(-1), point) <= 0)
				chain.pop();
			chain.push(point);
			return chain;
		}, []);

	const lower = half(sorted),
		upper = half(sorted.reverse());

	return [...lower.slice(0, -1), ...upper.slice(0, -1)].flat();
}

//bare feet have trodden the earth smooth, and left their marks on the way in
function paintMiddle(context, random, width) {
	ellipse(context, 172, 158, 122, 36, '#c89c6448');
	ellipse(context, 174, 164, 84, 25, '#d4ac7450');
	const ways = [[[20, 184], [80, 178], [146, 178]], [[200, 174], [236, 166]], [[146, 132], [160, 158]], [[70, 160], [96, 172]]];
	for (const way of ways) {
		const [[startX, startY]] = way,
			[endX, endY] = way.at(-1),
			steps = Math.round(Math.hypot(endX - startX, endY - startY) / 7);

		for (let step = 0; step <= steps; step++) {
			const x = Math.round(startX + (endX - startX) * step / steps),
				y = Math.round(startY + (endY - startY) * step / steps + step % 2 * 3);

			rect(context, x, y, 3, 1, '#8c6038');
			rect(context, x + 3, y - 1, 1, 1, '#8c6038');
		}
	}

	paintTufts(context, random, width, 60, () => far + 1 + random() * 9, { nearY: 192 });
}

function paintShadow(context, x, y, half) {
	ellipse(context, x + 3, y, half, Math.round(half / 6), fade('#2c2030', 0.4));
}

//the tree everybody here guards: red bark, branches like a candlestick, and a fence with a charm on it
function paintRareTree(context) {
	const bark = '#b84830',
		dark = '#742418';

	ellipse(context, 187, 115, 15, 4, '#5c3c2060');
	for (const [points, size] of [[[[186, 114], [184, 92], [187, 72], [186, 50]], 6], [[[186, 92], [174, 84], [172, 66]], 3],
		[[[187, 86], [199, 78], [201, 60]], 3], [[[186, 72], [179, 64], [179, 48]], 2], [[[187, 68], [194, 60], [194, 44]], 2]]) {
		track(context, points, dark, size + 1);
		track(context, points.map(([x, y]) => [x - 1, y]), bark, Math.max(1, size - 1));
	}

	for (const y of [60, 69, 78, 88, 97, 106])
		rect(context, 183, y, 5, 1, '#e88458');
	polygon(context, [179, 115, 184, 102, 189, 102, 195, 115], dark);
	polygon(context, [181, 114, 184, 104, 187, 104, 188, 114], bark);
	for (const [x, y, half] of [[172, 64, 10], [201, 58, 10], [179, 46, 9], [194, 42, 9], [186, 49, 8]]) {
		ellipse(context, x, y, half, 4, '#5c2450');
		ellipse(context, x - 1, y - 1, half - 1, 3, '#94387c');
		ellipse(context, x - 2, y - 2, half - 4, 1, '#d06cac');
	}

	for (let x = 170; x < 206; x += 6) {
		rect(context, x, 108, 2, 10, '#5c3c20');
		rect(context, x, 108, 1, 9, '#b08850');
	}

	rect(context, 168, 111, 38, 1, '#c09c60');
	rect(context, 168, 115, 38, 1, '#8c6838');
	rect(context, 186, 110, 4, 5, '#f0e4c8');
	rect(context, 187, 112, 1, 1, ink);
	rect(context, 189, 112, 1, 1, ink);
}

//on its platform, with everything a visitor should notice before he knocks
function paintChiefHut(context, random) {
	const x = 238;
	paintShadow(context, x, 158, 46);
	for (let board = 0; board < 5; board++)
		rect(context, x - 44 + board, 149 + board, 88 - board * 2, 1, board % 2 ? '#a07844' : '#b88c54');
	rect(context, x - 41, 153, 82, 2, '#5c3c20');
	for (const leg of [-40, -22, 18, 37]) {
		rect(context, x + leg, 153, 4, 6, '#4c3018');
		rect(context, x + leg, 153, 1, 6, '#94703c');
	}

	paintWall(context, random, x, 147, 34, 42, walls);
	rect(context, x - 13, 112, 26, 39, '#4c3018');
	for (let y = 113; y < 150; y += 3) {
		for (const side of [-12, 9])
			rect(context, x + side, y, 3, 3, doorColors[(y - 113) / 3 % 3]);
	}

	for (let column = -12; column < 12; column += 3)
		rect(context, x + column, 112, 3, 3, doorColors[(column + 12) / 3 % 3]);
	rect(context, x - 9, 115, 18, 36, '#140c08');
	for (let bead = -8; bead < 9; bead += 3)
		rect(context, x + bead, 115, 1, 9 + Math.abs(bead) * 2, bead % 2 ? '#d8a838' : '#c83c28');
	rect(context, x - 9, 151, 18, 4, '#7c5430');
	rect(context, x - 11, 155, 22, 4, '#a07844');
	rect(context, x - 11, 158, 22, 1, '#4c3018');

	for (const [shieldX, first, second] of [[x - 24, '#c83c28', '#f0e4c8'], [x + 24, '#e0a838', '#3c6c84']]) {
		ellipse(context, shieldX, 130, 6, 11, ink);
		ellipse(context, shieldX, 130, 5, 10, first);
		ellipse(context, shieldX, 130, 2, 8, second);
		rect(context, shieldX - 5, 129, 10, 2, second);
		rect(context, shieldX - 1, 129, 2, 2, ink);
	}

	paintThatch(context, random, x, 54, 44, 52, oldStraw);
	for (const side of [-1, 1]) {
		const postX = x + side * 17;
		rect(context, postX - 3, 100, 6, 51, '#4c2c18');
		rect(context, postX - 3, 100, 4, 51, '#a0683c');
		for (const [y, color] of [[102, '#c83c28'], [118, '#e0a838'], [134, '#3c8484'], [146, '#c83c28']]) {
			rect(context, postX - 3, y, 6, 2, color);
			if (y > 140)
				continue;

			rect(context, postX - 2, y + 4, 2, 2, '#f0e4c8');
			rect(context, postX + 1, y + 4, 2, 2, '#f0e4c8');
			rect(context, postX - 2, y + 9, 4, 2, ink);
		}

		const horn = [[x + side * 4, 100], [x + side * 13, 98], [x + side * 18, 88]];
		track(context, horn, ink, 4);
		track(context, horn, '#f0e4c8', 2);
	}

	ellipse(context, x, 101, 5, 5, ink);
	ellipse(context, x, 101, 4, 4, '#f0e4c8');
	rect(context, x - 3, 100, 2, 2, ink);
	rect(context, x + 1, 100, 2, 2, ink);
	rect(context, x - 2, 105, 4, 4, '#f0e4c8');
}

function paintGourds(context) {
	for (const [x, y, size, color] of [[38, 119, 3, '#d0943c'], [46, 122, 4, '#b87830'], [86, 121, 3, '#c88c38'], [94, 118, 4, '#d8a44c']]) {
		rect(context, x, y - 4, 1, 5, ink);
		ellipse(context, x, y + 2, size - 1, size - 1, color);
		ellipse(context, x, y + 6, size, size, color);
		rect(context, x - 2, y + 4, 1, 3, '#f0d08c');
	}
}

//for drying fish, if there were any
function paintRack(context) {
	ellipse(context, 124, 148, 21, 2, '#5c3c2060');
	for (const x of [105, 142]) {
		for (const lean of [-4, 4]) {
			track(context, [[x + lean, 148], [x - lean * 0.3, 118]], ink, 2);
			track(context, [[x + lean, 148], [x - lean * 0.3, 118]], '#a07844', 1);
		}
	}

	for (const y of [120, 131]) {
		rect(context, 101, y, 45, 2, '#b88c54');
		rect(context, 101, y + 2, 45, 1, ink);
		for (let x = 109; x < 142; x += 6) {
			rect(context, x, y + 3, 1, 3, '#e4d8b8');
			rect(context, x + 1, y + 5, 1, 1, '#e4d8b8');
		}
	}
}

//logs to sit on, the drum and the pots
function paintThings(context) {
	for (const [x, y, wide] of [[134, 153, 24], [190, 155, 20]]) {
		ellipse(context, x + wide / 2, y + 4, wide / 2 + 2, 2, '#5c3c2060');
		rect(context, x, y - 4, wide, 8, '#4c3018');
		rect(context, x, y - 4, wide, 6, '#80582c');
		rect(context, x + 1, y - 4, wide - 2, 2, '#a88048');
		ellipse(context, x + wide, y, 3, 4, '#4c3018');
		ellipse(context, x + wide, y, 2, 3, '#d8b478');
		rect(context, x + wide - 1, y - 1, 2, 2, '#94683c');
	}

	for (const [x, y, size, color, band] of [[19, 152, 6, '#b86838', '#f0dcb0'], [30, 156, 5, '#94482c', '#e0a838'],
		[10, 157, 5, '#c87c48', '#7c3420']]) {
		ellipse(context, x + 1, y, size + 1, 2, '#5c3c2060');
		ellipse(context, x, y - size + 1, size, size, ink);
		ellipse(context, x, y - size + 1, size - 1, size - 1, color);
		rect(context, x - size + 1, y - size, size * 2 - 2, 1, band);
		rect(context, x - size + 2, y - size + 2, size * 2 - 4, 1, band);
		rect(context, x - 3, y - size * 2 - 1, 6, 3, ink);
		rect(context, x - 2, y - size * 2 - 1, 4, 1, color);
	}

	polygon(context, [93, 144, 105, 144, 103, 157, 95, 157], '#7c3420');
	polygon(context, [93, 144, 98, 144, 98, 157, 95, 157], '#b85c34');
	ellipse(context, 99, 144, 6, 2, '#f0e4c8');
	for (const x of [94, 98, 102])
		track(context, [[x, 146], [x + 1, 151], [x - 1, 156]], '#f0e4c8', 1);
}

//the stones round the fire, those in front of it or those behind it; cold and sooty until somebody lights it
function paintStones(context, front) {
	const [x, y] = hearth;
	if (!front) {
		ellipse(context, x, y, 17, 6, '#4c382860');
		ellipse(context, x, y, 12, 4, '#3c342c');
		for (const [dx, dy] of [[-6, 0], [2, 1], [5, -1], [-2, -2]])
			rect(context, x + dx, y + dy, 3, 1, '#8c8478');
	}

	for (let stone = 0; stone < 12; stone++) {
		const angle = stone * Math.PI / 6 + 0.2,
			stoneX = Math.round(x + Math.cos(angle) * 16),
			stoneY = Math.round(y + Math.sin(angle) * 6);

		if (stoneY > y === front) {
			ellipse(context, stoneX, stoneY, 4, 3, '#3c3834');
			ellipse(context, stoneX, stoneY - 1, 3, 2, stone % 3 ? '#8c8880' : '#a49c8c');
			rect(context, stoneX - 2, stoneY - 2, 2, 1, '#c8c0b0');
		}
	}
}

//flames in the colour of what was thrown in last
function paintFire(context, time, g) {
	const [x, y] = hearth,
		color = g.flag('fireColour') || '#f08020';

	for (const [from, to] of [[[-10, 2], [8, -3]], [[10, 2], [-8, -3]], [[-2, 4], [2, -4]]]) {
		track(context, [[x + from[0], y + from[1]], [x + to[0], y + to[1]]], ink, 4);
		track(context, [[x + from[0], y + from[1] - 1], [x + to[0], y + to[1] - 1]], '#7c4c28', 2);
	}

	paintFlames(context, time, x, y, color);
	for (let spark = 0; spark < 7; spark++) {
		const rise = (time / 1500 + spark / 7) % 1;
		rect(context, Math.round(x + Math.sin(spark * 4 + rise * 5) * (4 + rise * 8)), Math.round(y - 12 - rise * 34), 1, 1,
			rise < 0.5 ? '#fff4c0' : color);
	}
}

export function paintFlames(context, time, x, y, color) {
	for (const [part, light] of [[1, null], [0.66, '#ffffff60'], [0.34, '#ffffffb0']]) {
		for (const [index, [dx, tall, wide]] of [[-6, 15, 4], [6, 13, 4], [0, 24, 6]].entries()) {
			const sway = Math.sin(time / 130 + index * 2) * 2,
				high = (tall + Math.sin(time / 90 + index * 3) * 3) * part,
				half = wide * part;

			polygon(context, [x + dx - half, y, x + dx - half * 0.8, y - high * 0.4, x + dx + sway * part, y - high,
				x + dx + half * 0.9, y - high * 0.45, x + dx + half, y], light ?? color);
		}
	}
}

//bare rafters on one side, thatch on the other, and what is left of the wood
function paintNewHut(context) {
	const x = 300;
	ellipse(context, x + 10, 156, 26, 3, fade('#2c2440', 0.4));
	for (const post of [-17, -9, 0, 9, 17]) {
		const foot = 157 - Math.abs(post) / 8;
		rect(context, x + post - 1, 122, 3, foot - 122, '#4c3018');
		rect(context, x + post - 1, 122, 2, foot - 122, '#b08850');
		track(context, [[x + post, 122], [x, 94]], '#4c3018', 2);
		track(context, [[x + post - 1, 122], [x - 1, 94]], '#b08850', 1);
	}

	for (const [half, y] of [[19, 122], [13, 113], [7, 104], [17, 140]]) {
		rect(context, x - half, y, half * 2, 2, '#c8a064');
		rect(context, x - half, y + 2, half * 2, 1, '#4c3018');
	}

	paintThatch(context, seeded(8), x, 94, 20, 27, straw, column => column < -1);

	track(context, [[312, 159], [306, 108]], '#4c3018', 1);
	track(context, [[318, 159], [311, 108]], '#4c3018', 1);
	for (let rung = 0; rung < 8; rung++)
		rect(context, Math.round(311.5 - rung * 0.8), 154 - rung * 6, 6, 1, '#e0c080');

	for (const [logX, logY] of [[284, 158], [290, 158], [296, 158], [287, 154], [293, 154], [290, 150]]) {
		ellipse(context, logX, logY, 3, 3, '#4c3018');
		ellipse(context, logX, logY, 2, 2, '#d8b478');
		rect(context, logX, logY, 1, 1, '#80582c');
	}
}

//a dugout with its paddle, waiting for somebody braver
function paintCanoe(context) {
	ellipse(context, 266, 199, 46, 3, '#5c3c2060');
	polygon(context, [216, 184, 226, 188, 300, 188, 312, 182, 306, 194, 294, 199, 232, 199, 222, 194], ink);
	polygon(context, [218, 186, 227, 190, 300, 190, 310, 184, 304, 193, 293, 198, 233, 198, 223, 193], '#80542c');
	polygon(context, [227, 189, 300, 189, 294, 192, 233, 192], '#3c2414');
	track(context, [[220, 187], [228, 192], [299, 192], [308, 186]], '#b88450', 1);
	for (let x = 236; x < 294; x += 8)
		polygon(context, [x, 197, x + 3, 194, x + 6, 197], '#e0c080');
	track(context, [[246, 192], [286, 183]], '#c8a064', 2);
	ellipse(context, 290, 182, 6, 3, '#c8a064');
	rect(context, 287, 182, 6, 1, '#8c6838');
}

export function paintSmoke(context, time, x, y, high, color) {
	for (let puff = 0; puff < 6; puff++) {
		const rise = (time / 5200 + puff / 6) % 1,
			size = Math.round(2 + rise * 5);

		ellipse(context, Math.round(x + Math.sin(rise * 4 + puff) * 3 + rise * 9), Math.round(y - rise * high), size, size - 1,
			fade(color, (1 - rise) * 0.43));
	}
}

function paintLife(context, time, g) {
	paintSmoke(context, time, 45, 20, 18, '#e4e4e0');
	paintSmoke(context, time + 1300, 239, 50, 40, '#dcd8cc');

	if (building(g)) {
		const [x, y] = hearth,
			color = g.flag('fireColour') || '#f08020',
			flicker = Math.floor(time / 110) % 3;

		ellipse(context, x, y, 44 + flicker, 15, color + '24');
		ellipse(context, x, y, 29 - flicker, 10, color + '38');
		paintSmoke(context, time, x, y - 26, 70, '#d0ccc4');
	}

	paintChild(context, time);
	paintPounder(context, time);
	paintCarver(context, time);
	paintParrot(context, time);
	paintDog(context, time);
}

//a child, a woman at the mortar and an old man who carves
const villagers = [
	{ coat: '#c83c28', pants: '#c83c28', skirt: true, build: 'child', top: 'tee', cut: 'bob' },
	{
		coat: '#d8a038',
		pants: '#3c7c84',
		skirt: true,
		build: 'woman',
		top: 'tee',
		cut: 'long',
		poses: {
			pounds: {
				frames: 10,
				side: true,
				lean: 0.12,
				hands: index => {
					const beat = index / 10,
						lift = (beat < 0.65 ? beat / 0.65 : (1 - beat) / 0.35) * 10;

					return [[18, 23 - lift], [18, 28 - lift]];
				}
			}
		}
	},
	{
		coat: skin,
		pants: '#7c5430',
		top: 'tee',
		hair: '#d8d4c8',
		beard: '#d8d4c8',
		cut: 'receding',
		poses: {
			carves: {
				frames: 8,
				fps: 6,
				side: true,
				lean: 0.14,
				hands: index => [[14.6 + Math.abs(index - 4), 20.6 - Math.abs(index - 4) * 0.6], [12, 24]],
				under: ({ line }) => line([[8, 26.4], [24, 17]], '#e0c080', 1.8),
				paint: ({ line }, index) => line([[16 + Math.abs(index - 4), 19 - Math.abs(index - 4) * 0.6],
					[19 + Math.abs(index - 4), 17.6 - Math.abs(index - 4) * 0.6]], '#d8e0e4', 1)
			}
		}
	}
].map(look => ({ skin, hair: ink, shoes: skin, ...look }));

//looks out of the doorway at the stranger, and hides again
function paintChild(context, time) {
	const phase = time % 7000;
	if (phase > 4600)
		return;

	const out = Math.round(Math.min(1, phase / 300, (4600 - phase) / 300) * 7),
		x = 56 + out;

	clipped(context, [[58, 120, 17, 35]], () => {
		paintPerson(context, x - 5, 155, 27, villagers[0], { time });
	});
}

//a woman pounding something in the mortar
function paintPounder(context, time) {
	const index = Math.floor(time % 1100 / 110),
		beat = index / 10,
		lift = Math.round((beat < 0.65 ? beat / 0.65 : (1 - beat) / 0.35) * 9),
		x = 158,
		foot = 146;

	ellipse(context, x + 4, foot, 14, 2, '#5c3c2060');
	rect(context, x + 11, foot - 33 - lift, 2, 27, '#c8a064');
	rect(context, x + 10, foot - 12 - lift, 4, 6, '#94683c');
	paintPerson(context, x + 1, foot, 46, villagers[1], { dir: 'E', pose: 'pounds', index });
	polygon(context, [x + 6, foot - 12, x + 18, foot - 12, x + 15, foot - 5, x + 17, foot, x + 7, foot, x + 9, foot - 5], '#5c3c20');
	polygon(context, [x + 7, foot - 11, x + 11, foot - 11, x + 11, foot - 1, x + 9, foot - 1, x + 10, foot - 5], '#a07844');
}

//an old man on a log, sharpening a stick
function paintCarver(context, time) {
	const x = 202,
		seat = 151;

	rect(context, x - 11, seat - 3, 13, 4, '#7c5430');
	paintPerson(context, x, seat + 10, 52, villagers[2], { dir: 'W', sitting: true, pose: 'carves', time });
}

//on the empty rack, as if it were there for parrots
function paintParrot(context, time) {
	const bob = Math.floor(time / 900) % 4 === 0 ? 1 : 0,
		x = 133;

	polygon(context, [x - 1, 118, x + 2, 118, x + 1, 129, x - 1, 128], '#2c5ca0');
	ellipse(context, x, 115, 3, 5, '#c82c24');
	rect(context, x, 113, 3, 6, '#e8b830');
	rect(context, x + 1, 116, 2, 4, '#2c5ca0');
	ellipse(context, x - 1, 109 + bob, 3, 3, '#d83c2c');
	rect(context, x - 3, 108 + bob, 2, 2, '#f4ecd8');
	rect(context, x - 3, 108 + bob, 1, 1, ink);
	rect(context, x - 5, 109 + bob, 2, 3, ink);
}

function paintDog(context, time) {
	const breath = Math.floor(time / 1100) % 2,
		x = 46;

	ellipse(context, x, 163, 14, 2, '#5c3c2060');
	ellipse(context, x, 159 - breath, 11, 4 + breath, '#7c5430');
	ellipse(context, x, 158 - breath, 10, 3 + breath, '#b8844c');
	rect(context, x - 18, 161, 12, 2, '#d0a06c');
	ellipse(context, x - 11, 157, 5, 4, '#7c5430');
	ellipse(context, x - 11, 157, 4, 4, '#c89458');
	rect(context, x - 18, 157, 5, 3, '#c89458');
	rect(context, x - 19, 157, 2, 2, ink);
	rect(context, x - 14, 156, 2, 1, ink);
	polygon(context, [x - 10, 153, x - 6, 154, x - 6, 161, x - 9, 159], '#6c4424');
	track(context, [[x + 10, 160], [x + 14, 162], [x + 8, 163]], '#b8844c', 2);
	rect(context, x - 5, 162, 8, 1, '#d0a06c');
	if (time % 4000 < 160)
		rect(context, x - 9, 151, 2, 3, '#6c4424');
}
