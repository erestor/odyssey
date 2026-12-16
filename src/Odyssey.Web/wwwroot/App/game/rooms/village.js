import { ellipse, polygon, rect, seeded } from '../../engine/paint.js';
import { groundRoom, jungleExit, paintEarth, paintForest, paintPalm, paintPalms, paintSky } from '../brazil.js';
import { track } from '../maps.js';
import { salts } from './lab.js';

//the village: fresh river fish buys ordinary wood, and a carmine red fire the wood of the rare tree. A wrong salt only colours the fire.
const colours = {
	lithiumSulphate: { line: 'The fire burns carmine red.', colour: '#d02040' },
	copperSulphate: { line: 'The fire burns green.', colour: '#30c040' },
	tableSalt: { line: 'The fire burns yellow.', colour: '#f0d020' },
	potassiumChloride: { line: 'The fire burns violet.', colour: '#a050e0' }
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
	straw = ['#5c4420', '#7c5c2c', '#9c783c', '#b89450', '#d4b068'],
	oldStraw = ['#4c3420', '#6c4c2c', '#8c6838', '#a88048', '#c49c5c'];

export default {
	name: 'Village',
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
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 1,
			draw: paintLife
		},
		jungleExit('map', 'Jungle', 'left'),
		{
			id: 'chiefHut',
			name: 'Chief\'s hut',
			x: 196,
			y: 52,
			width: 84,
			height: 106,
			walkTo: { x: 236, y: 164, dir: 'N' },
			look: g => g.say('The chief\'s hut, the biggest of the three.'),
			exit: { room: 'chiefHouse', entry: 'village' }
		},
		{
			id: 'huts',
			name: 'Huts',
			polygon: [66, 70, 112, 116, 122, 94, 144, 62, 174, 98, 164, 124, 124, 124, 104, 156, 28, 156, 22, 116],
			look: g => g.say('Huts of wood and leaves. Hero\'s style, if you ask me.'),
			interact: g => g.say('Somebody lives there. I\'d rather knock on the chief\'s.')
		},
		{
			id: 'newHut',
			name: 'Half-built hut',
			x: 280,
			y: 90,
			width: 40,
			height: 72,
			visible: building,
			draw: paintNewHut,
			look: g => g.say('A half-built hut, from what was left of my wood.')
		},
		{
			id: 'fire',
			name: 'Campfire',
			x: 160,
			y: 160,
			width: 30,
			height: 16,
			baseline: 176,
			visible: building,
			walkTo: { x: 150, y: 182, dir: 'E' },
			draw: paintFire,
			look: g => g.say(g.flag('redFire') ? 'The fire still burns a little red.' : 'A campfire the villagers lit by the new hut.'),
			interact: g => g.say('Warm. A fire needs something to make it interesting.'),
			useItem: Object.fromEntries(salts.map(salt => [salt, g => burn(g, salt)]))
		},
		{
			id: 'stones',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 177,
			draw: context => paintStones(context, true)
		},
		{
			id: 'canoe',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 200,
			draw: paintCanoe
		}
	]
};

export async function tradeFish(g) {
	g.take('fish');
	await g.say('villagers', 'Fresh from the river! You are brave. Take wood.');
	g.sound('wood');
	g.give('ordinaryWood');
	g.setFlag('hutStarted');
	await g.narrate('With the wood that is left, the villagers start building a hut, and light a fire beside it.');
}

async function burn(g, salt) {
	if (g.flag('redFire')) {
		await g.say('The fire has done its job.');
		return;
	}

	const { line, colour } = colours[salt];
	g.sound('fireFlare');
	g.take(salt);
	g.setFlag('fireColour', colour);
	await g.narrate(line);
	if (salt !== 'lithiumSulphate') {
		await g.say('villagers', 'Pretty.');
		await g.say('A shrug. Wrong colour. Back to the lab, then. By plane.');
		return;
	}

	g.setFlag('redFire');
	await g.say('villagers', 'A man whose fire burns red! Bring him the wood of the rare tree!');
	g.sound('wood');
	await g.narrate('The villagers fetch wood from the rare tree.');
	g.give('rareWood');
}

//one of the colours, from the darkest to the lightest
export function shade(colors, light) {
	return colors[Math.max(0, Math.min(colors.length - 1, Math.round(light)))];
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

			rect(context, x + column, y, 1, 1, shade(colors, light));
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

			rect(context, x + column, y, 1, 1, shade(colors, light));
		}
	}

	for (const lean of [-3, 0, 3])
		track(context, [[x, top + 4], [x + lean, top - 5]], colors[3], 1);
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
	//seen from above: the huts stand in a ring round the trodden middle of the village, the chief's hut on the right
	const random = seeded(58);
	paintSky(context, width, far);
	paintMountains(context);
	paintPalms(context, far);
	paintForest(context, width, far, 63);
	paintEarth(context, width, height, far, random, [[268, 178, 15, 2]]);
	paintMiddle(context, random, width);
	paintRareTree(context);

	paintShadow(context, 144, 123, 36);
	paintWall(context, random, 144, 120, 22, 26, reed);
	paintDoor(context, 144, 121, 12, 20, '#b0884c');
	paintThatch(context, random, 144, 60, 31, 36, oldStraw);

	paintPalm(context, 10, 134, 106, 8, '#6c5840', '#2c6c34', '#4c9440');
	paintPalm(context, 316, 128, 98, -6, '#6c5840', '#2c6c34', '#4c9440');

	paintShadow(context, 68, 155, 50);
	paintWall(context, random, 66, 150, 33, 40, reed);
	paintDoor(context, 66, 152, 17, 32, '#c09854');
	paintThatch(context, random, 66, 68, 45, 46, straw);
	paintGourds(context);

	paintChiefHut(context, random);
	paintRack(context);
	paintThings(context);
	paintStones(context, false);
}

//the mountains of the map, the smoking one on the left
export function paintMountains(context) {
	for (const [x, top, half, light, dark] of [[258, 34, 40, '#8ca8b4', '#6c8c9c'], [222, 26, 38, '#98b0b8', '#7494a4'],
		[186, 38, 30, '#8ca8b4', '#6c8c9c'],
		[44, 22, 46, '#8498a4', '#647c8c']]) {
		polygon(context, [x - half, 74, x - half * 0.4, top + 18, x, top, x + half * 0.45, top + 20, x + half, 74], light);
		polygon(context, [x, top, x + half * 0.45, top + 20, x + half, 74, x + 4, 74, x - 3, top + 26, x + 3, top + 12], dark);
	}

	polygon(context, [38, 25, 44, 21, 51, 26, 46, 28, 42, 27], '#4c5c68');
	rect(context, 43, 24, 4, 1, '#e8784c');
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

	for (let tuft = 0; tuft < 60; tuft++) {
		const near = tuft % 3 === 0,
			x = Math.round(random() * width),
			y = Math.round(near ? 192 + random() * 8 : far + 1 + random() * 9),
			tall = near ? 6 : 3;

		for (const lean of [-2, 0, 2])
			track(context, [[x, y], [x + lean, y - tall + Math.abs(lean) / 2]], lean ? '#4c7c34' : '#74a044', 1);
	}
}

function paintShadow(context, x, y, half) {
	ellipse(context, x + 4, y, half, Math.round(half / 6), '#5c3c2060');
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
	paintShadow(context, x, 158, 50);
	for (let board = 0; board < 5; board++)
		rect(context, x - 44 + board, 149 + board, 88 - board * 2, 1, board % 2 ? '#a07844' : '#b88c54');
	rect(context, x - 41, 153, 82, 2, '#5c3c20');
	for (const leg of [-40, -22, 18, 37]) {
		rect(context, x + leg, 153, 4, 6, '#4c3018');
		rect(context, x + leg, 153, 1, 6, '#94703c');
	}

	paintWall(context, random, x, 147, 34, 42, reed);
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
	ellipse(context, x, 157, 20, 3, '#5c3c2060');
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
			color + Math.round((1 - rise) * 110).toString(16).padStart(2, '0'));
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

//looks out of the doorway at the stranger, and hides again
function paintChild(context, time) {
	const phase = time % 7000;
	if (phase > 4600)
		return;

	const out = Math.round(Math.min(1, phase / 300, (4600 - phase) / 300) * 7),
		x = 56 + out;

	context.save();
	context.beginPath();
	context.rect(58, 120, 17, 35);
	context.clip();
	rect(context, x - 7, 142, 6, 13, '#c83c28');
	rect(context, x - 8, 133, 8, 9, skin);
	rect(context, x - 8, 131, 8, 4, ink);
	rect(context, x - 8, 133, 2, 5, ink);
	if (phase % 1700 > 120) {
		rect(context, x - 5, 137, 2, 2, '#f4ecd8');
		rect(context, x - 2, 137, 2, 2, '#f4ecd8');
		rect(context, x - 4, 137, 1, 2, ink);
		rect(context, x - 1, 137, 1, 2, ink);
	}

	rect(context, x - 4, 140, 3, 1, '#7c3c24');
	context.restore();
}

//a woman pounding something in the mortar
function paintPounder(context, time) {
	const beat = time % 1100 / 1100,
		lift = Math.round((beat < 0.65 ? beat / 0.65 : (1 - beat) / 0.35) * 9),
		x = 158,
		foot = 146;

	ellipse(context, x + 4, foot, 14, 2, '#5c3c2060');
	rect(context, x - 4, foot - 2, 3, 2, skin);
	rect(context, x + 1, foot - 2, 3, 2, skin);
	polygon(context, [x - 4, foot - 18, x + 4, foot - 18, x + 6, foot - 2, x - 6, foot - 2], '#3c7c84');
	rect(context, x - 5, foot - 7, 11, 2, '#f0dca0');
	rect(context, x - 4, foot - 30, 8, 13, '#d8a038');
	rect(context, x - 4, foot - 30, 2, 13, '#a87428');
	rect(context, x - 3, foot - 39, 7, 8, skin);
	rect(context, x - 5, foot - 41, 8, 4, ink);
	rect(context, x - 6, foot - 39, 4, 10, ink);
	rect(context, x + 2, foot - 36, 1, 1, ink);
	rect(context, x - 1, foot - 31, 3, 1, '#c83c28');

	rect(context, x + 11, foot - 33 - lift, 2, 27, '#c8a064');
	rect(context, x + 10, foot - 12 - lift, 4, 6, '#94683c');
	for (const hand of [-25, -20])
		track(context, [[x + 1, foot - 27], [x + 6, foot + hand - lift / 2 + 1], [x + 11, foot + hand - lift]], hand < -22 ? skin : '#8c5430', 2);
	polygon(context, [x + 6, foot - 12, x + 18, foot - 12, x + 15, foot - 5, x + 17, foot, x + 7, foot, x + 9, foot - 5], '#5c3c20');
	polygon(context, [x + 7, foot - 11, x + 11, foot - 11, x + 11, foot - 1, x + 9, foot - 1, x + 10, foot - 5], '#a07844');
}

//an old man on a log, sharpening a stick
function paintCarver(context, time) {
	const stroke = Math.round(Math.abs(Math.sin(time / 420)) * 5),
		x = 202,
		seat = 151;

	rect(context, x - 11, seat - 3, 13, 4, '#7c5430');
	rect(context, x - 11, seat - 3, 4, 12, skin);
	rect(context, x - 13, seat + 8, 6, 2, '#8c5430');
	rect(context, x - 6, seat - 17, 9, 16, skin);
	rect(context, x + 1, seat - 17, 2, 16, '#7c4c2c');
	rect(context, x - 6, seat - 14, 8, 1, '#f0e4c8');
	rect(context, x - 5, seat - 26, 7, 8, skin);
	rect(context, x - 4, seat - 28, 8, 4, '#d8d4c8');
	rect(context, x + 1, seat - 26, 3, 6, '#d8d4c8');
	rect(context, x - 4, seat - 23, 1, 1, ink);
	rect(context, x - 5, seat - 19, 3, 2, '#d8d4c8');
	track(context, [[x - 18, seat - 13], [x - 2, seat - 5]], '#e0c080', 2);
	track(context, [[x, seat - 14], [x - 4, seat - 8], [x - 9 - stroke, seat - 10 - stroke / 2]], '#8c5430', 2);
	rect(context, x - 12 - stroke, Math.round(seat - 12 - stroke / 2), 3, 1, '#d8e0e4');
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
