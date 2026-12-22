import { blend, ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { leaning, outline, paintOn, paintShaded, paintShadows, shadeOn, smallLettering } from '../view.js';

//the villa is seen square on from the foot of the drive, so its columns rise and lean in
const front = leaning(74, 246, 156, 36, 1100);

//Kennedy's villa: columns, lawn, bushes and a trash can with the empty cola can Cpt. Vlada will need
export default {
	name: 'Kennedy\'s villa',
	music: 'newYork',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		taxi: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('Columns. Lawn. Bushes trimmed into joysticks. Writing about games pays better in New York.');
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'Door',
			x: 146,
			y: 96,
			width: 28,
			height: 60,
			walkTo: { x: 160, y: 168, dir: 'N' },
			look: g => g.say('A double door with brass handles. The bell plays a tune from a game. A good one.'),
			exit: { room: 'kennedyHall', entry: 'door' }
		},
		{
			id: 'trash',
			name: 'Trash can',
			x: 230,
			y: 140,
			width: 14,
			height: 18,
			baseline: 160,
			draw: context => {
				rect(context, 230, 142, 14, 16, '#c8c8c8');
				rect(context, 230, 142, 4, 16, '#a0a0a0');
				rect(context, 240, 143, 2, 14, '#f0f0f0');
				rect(context, 229, 140, 16, 3, '#a8a8a8');
				rect(context, 235, 138, 4, 2, '#8a8a8a');
			},
			walkTo: { x: 226, y: 168, dir: 'E' },
			look: g => g.say('A trash can, polished. Even the trash is rich here.'),
			interact: async g => {
				if (g.flag('tookCan')) {
					await g.say('Only rich people\'s rubbish left. Caviar tins, mostly.');
					return;
				}

				g.sound('can');
				g.give('colaCan');
				g.setFlag('tookCan');
				await g.say('An empty Coca-Cola can. Even millionaires drink it.');
			}
		},
		{
			id: 'bushes',
			name: 'Bushes',
			x: 30,
			y: 120,
			width: 80,
			height: 36,
			look: g => g.say('Bushes, trimmed into joysticks. Even the buttons.')
		},
		{
			id: 'limousine',
			name: 'Limousine',
			x: 250,
			y: 150,
			width: 70,
			height: 22,
			baseline: 172,
			visible: g => g.flag('kennedyDone'),
			draw: context => {
				ellipse(context, 286, 171, 38, 3, fade('#101010', 0.4));
				rect(context, 250, 156, 70, 12, '#1a1a1a');
				rect(context, 250, 157, 70, 1, '#6a6a70');
				rect(context, 264, 150, 40, 7, '#1a1a1a');
				rect(context, 268, 151, 14, 5, '#5a6a7a');
				rect(context, 286, 151, 14, 5, '#5a6a7a');
				rect(context, 269, 152, 5, 1, '#a8b8c8');
				rect(context, 250, 160, 2, 3, '#f8f0a0');
				rect(context, 250, 166, 70, 1, '#a8a8a8');
				for (const wheel of [263, 307]) {
					ellipse(context, wheel, 168, 6, 4, '#2a2a2a');
					ellipse(context, wheel, 168, 2, 2, '#c8c8c8');
				}
			},
			walkTo: { x: 246, y: 176, dir: 'E' },
			look: g => g.say('Kennedy\'s limousine, to take me to the airport. First class, on him.'),
			interact: flyHome
		}
	]
};

//the flight home is on Kennedy, but Marinel will not leave without the can
async function flyHome(g) {
	if (!g.has('colaCan')) {
		await g.say('Something tells me I shouldn\'t walk past a perfectly good empty can.');
		return;
	}

	await g.cutscene(async () => {
		g.sound('car');
		await g.narrate('Kennedy\'s limousine takes Marinel to the airport, and Kennedy\'s money takes him home. First class.');
		await g.say('First class. Even the smoke is better here.');
	});
	await g.goTo('airport', 'plane');
}

//a clear afternoon, the sun high on the right and in front of the house: the front is lit and warm, its columns, cornice and
//window reveals throw short shadows to the left and down, the trees are lit on their right, and the far trees fade into haze
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 80, ['#3e70b8', '#6c9cd4', '#a8c8e4', '#d0e0e8'], 32);
	glow(context, 330, -10, 120, 70, '#fff8d8', 0.3, 16);
	for (let x = -10; x < width; x += 22) {
		ellipse(context, x + 8, 76 - x % 3 * 2, 16, 12, x % 44 ? '#5a7c64' : '#54765e');
		ellipse(context, x + 11, 73 - x % 3 * 2, 10, 6, '#6a8c6e');
	}

	rect(context, 0, 74, width, 6, fade('#b8d0d8', 0.3));
	blend(context, 0, 80, width, 76, ['#7aa456', '#5a943e', '#468432', '#3a7a2a'], 24);
	for (let stripe = -6; stripe < 6; stripe += 2) {
		const from = 160 + stripe * 40,
			to = from + 40;

		polygon(context, [160 + (from - 160) * 0.5, 84, 160 + (to - 160) * 0.5, 84, to, 156, from, 156], fade('#c8f090', 0.12));
	}

	paintVilla(context);
	paintDoor(context);
	paintFacadeShadows(context, width, height);
	paintGarden(context);
	blend(context, 0, 156, width, height - 156, ['#d8c4a0', '#c4b08c', '#ac9a7a'], 16);
	speckle(context, 0, 158, width, 42, '#ecdcb8', 260, 81);
	speckle(context, 0, 158, width, 42, '#8a7a60', 260, 82);
	for (let x = 0; x < width; x += 9) {
		rect(context, x, 155, 8, 3, '#e8dcc8');
		rect(context, x, 157, 8, 1, '#a89c88');
		rect(context, x, 155, 1, 3, '#b8ac98');
	}

	track(context, [[0, 186], [120, 180], [250, 184], [320, 180]], fade('#6a5a40', 0.35), 2);
	track(context, [[0, 194], [120, 188], [250, 192], [320, 188]], fade('#6a5a40', 0.35), 2);
	finish(context, width, height, { light: '#fff0d0', shade: '#1a2a48', tone: 0.15, vignette: 0.3, colors: 192 });
}

//the shadows the sun throws on the front, to the left of and below what stands out of it: the columns, the cornice, the flagpole
function paintFacadeShadows(context, width, height) {
	const shapes = [outline(front, 0, 1, 0.86, 0.92), [204, 62, 206, 62, 206, 156, 204, 156]];
	for (const along of columns())
		shapes.push(outline(front, along - 0.035, along, 0.02, 0.88));

	paintShadows(context, width, height, shapes, '#3a2a50', 0.4);
}

//the places along the front where the columns stand, in pairs either side of the door
function columns() {
	const places = [];
	for (let along = 0.04; along < 0.95; along += 0.145) {
		if (along <= 0.36 || along >= 0.6)
			places.push(along);
	}

	return places;
}

//the villa: a pediment with Kennedy's crest, a cornice, tall windows with curtains, and fluted columns on their bases
function paintVilla(context) {
	shadeOn(context, front, 0, 1, 0, 1, ['#f4e8cc', '#eadcc0', '#dccdb0'], 12);
	paintOn(context, front, 0, 0.06, 0, 1, fade('#7a6a7a', 0.25));
	paintOn(context, front, 0.96, 1, 0, 1, fade('#fff8e0', 0.3));
	polygon(context, [...front(-0.05, 0.98), 160, 4, ...front(1.05, 0.98)], '#d8ccb4');
	paintShaded(context, [...front(0.06, 0.98), 160, 12, ...front(0.94, 0.98)], ['#c4b6a0', '#dccfb6', '#e8dcc4'], 10);
	track(context, [[160, 4], front(1.05, 0.98)], '#fffaec', 1);
	track(context, [front(-0.05, 0.98), [160, 4]], '#b0a490', 1);
	ellipse(context, 160, 27, 8, 7, '#b0a48e');
	ellipse(context, 160, 27, 6, 5, '#e8d8a0');
	ellipse(context, 161, 26, 4, 3, '#f8ecc0');
	smallLettering(context, 'K', 159, 25, '#6a5020');
	paintOn(context, front, -0.05, 1.05, 0.93, 0.98, '#fcf6e8');
	paintOn(context, front, -0.05, 1.05, 0.92, 0.93, '#a0948a');
	rect(context, 222, 20, 8, 16, '#c0644a');
	rect(context, 222, 20, 3, 16, '#8a4434');
	rect(context, 221, 18, 10, 3, '#8a4030');
	ellipse(context, 104, 30, 6, 4, '#d0d0d0');
	ellipse(context, 102, 31, 3, 2, '#a0a0a8');
	rect(context, 104, 30, 1, 8, '#6a6a6a');
	for (let along = 0.17; along < 0.9; along += 0.19) {
		for (const [low, high] of [[0.6, 0.84], [0.2, 0.5]]) {
			if (low < 0.5 && along > 0.3 && along < 0.6)
				continue;

			paintOn(context, front, along - 0.01, along + 0.1, low - 0.02, high + 0.02, '#fcf6e8');
			shadeOn(context, front, along, along + 0.09, low, high, ['#8cacd4', '#4a6a9a', '#30487a'], 8);
			paintOn(context, front, along, along + 0.02, low, high, '#e0d8ec');
			paintOn(context, front, along + 0.07, along + 0.09, low, high, '#f0ecf8');
			paintOn(context, front, along, along + 0.09, high - 0.02, high, fade('#1a2040', 0.35));
			paintOn(context, front, along, along + 0.008, low, high - 0.02, fade('#1a2040', 0.3));
			paintOn(context, front, along + 0.042, along + 0.048, low, high, '#f8f2e4');
			paintOn(context, front, along - 0.02, along + 0.11, low - 0.04, low - 0.02, '#c8bca8');
			paintOn(context, front, along - 0.02, along + 0.11, low - 0.02, low - 0.025, '#fffaec');
		}
	}

	for (const along of columns()) {
		paintOn(context, front, along, along + 0.05, 0, 0.92, '#f4ecdc');
		paintOn(context, front, along, along + 0.016, 0, 0.92, '#cec0ac');
		paintOn(context, front, along + 0.04, along + 0.05, 0, 0.92, '#fffaee');
		paintOn(context, front, along + 0.025, along + 0.03, 0.03, 0.88, '#dcd0bc');
		paintOn(context, front, along - 0.01, along + 0.06, 0.88, 0.92, '#ece4d4');
		paintOn(context, front, along - 0.01, along + 0.06, 0.87, 0.88, fade('#7a6a7a', 0.3));
		paintOn(context, front, along - 0.01, along + 0.06, 0, 0.035, '#dcd2c0');
	}
}

//the double door under its fanlight, between two lanterns and two urns, at the top of three steps
function paintDoor(context) {
	rect(context, 142, 88, 36, 68, '#fcf6e8');
	rect(context, 142, 88, 2, 68, '#d8ccb8');
	ellipse(context, 160, 96, 14, 8, '#e8c860');
	ellipse(context, 162, 95, 8, 4, '#f8e8a0');
	rect(context, 146, 96, 28, 60, '#6a3a1a');
	for (const ray of [-8, 0, 8])
		track(context, [[160, 96], [160 + ray, 89]], '#fcf6e8', 1);

	for (const x of [148, 162]) {
		rect(context, x, 100, 10, 22, '#7e4e28');
		rect(context, x, 128, 10, 24, '#7e4e28');
		rect(context, x, 100, 10, 1, '#4a2a10');
		rect(context, x, 128, 10, 1, '#4a2a10');
		rect(context, x + 9, 100, 1, 22, '#9a6436');
		rect(context, x + 9, 128, 1, 24, '#9a6436');
	}

	rect(context, 159, 96, 2, 60, '#4a2a10');
	rect(context, 146, 96, 28, 3, fade('#1a1020', 0.4));
	rect(context, 146, 99, 3, 57, fade('#1a1020', 0.3));
	rect(context, 154, 124, 3, 4, '#e0c040');
	rect(context, 163, 124, 3, 4, '#e0c040');
	rect(context, 155, 124, 1, 1, '#fff0a0');
	rect(context, 164, 124, 1, 1, '#fff0a0');
	for (const x of [136, 181]) {
		rect(context, x, 106, 4, 7, '#1a1a1a');
		rect(context, x + 1, 107, 2, 4, '#f8e8a0');
		rect(context, x + 1, 104, 2, 2, '#1a1a1a');
	}

	for (const [step, y] of [[0, 150], [4, 152], [8, 154]]) {
		rect(context, 134 - step, y, 52 + step * 2, 2, '#f8f2e4');
		rect(context, 134 - step, y + 1, 52 + step * 2, 1, '#b4a898');
	}

	rect(context, 152, 148, 16, 2, '#8a3030');
	for (const x of [122, 192]) {
		rect(context, x, 142, 7, 10, '#e0d6c4');
		rect(context, x, 142, 2, 10, '#b4a898');
		rect(context, x - 1, 141, 9, 2, '#f8f2e4');
		rect(context, x + 2, 152, 3, 4, '#b4a898');
		ellipse(context, x + 3, 137, 5, 5, '#2a6a2a');
		ellipse(context, x + 4, 136, 3, 3, '#4a9a3a');
		rect(context, x + 2, 134, 2, 2, '#f080a0');
	}
}

//trees, the bushes trimmed into joysticks, flower beds, a sprinkler, the flagpole and the letter box,
//all lit from the right and throwing their shadows on the lawn to the left
function paintGarden(context) {
	for (const [x, top] of [[20, 80], [296, 76]]) {
		ellipse(context, x - 12, 152, 22, 4, fade('#1a3a28', 0.4));
		rect(context, x - 2, top + 20, 5, 156 - top - 20, '#4a2e16');
		rect(context, x + 1, top + 20, 2, 156 - top - 20, '#7a5230');
		ellipse(context, x, top, 19, 31, '#2a6a2a');
		ellipse(context, x - 7, top + 10, 11, 18, '#1e5222');
		ellipse(context, x + 5, top - 8, 11, 16, '#3e8434');
		ellipse(context, x + 8, top - 12, 6, 8, '#5a9c40');
		speckle(context, x - 4, top - 26, 22, 44, '#6aac48', 30, x);
		speckle(context, x - 16, top - 10, 14, 40, '#1a4a1e', 20, x + 1);
	}

	for (const x of [40, 74]) {
		polygon(context, [x - 5, 156, x + 15, 156, x + 8, 151, x - 14, 151], fade('#1a3a28', 0.4));
		rect(context, x - 5, 146, 20, 10, '#2a7a2a');
		rect(context, x - 5, 146, 20, 2, '#4a9a3a');
		rect(context, x - 5, 148, 5, 8, '#1e5e1e');
		rect(context, x + 3, 122, 4, 24, '#2a7a2a');
		rect(context, x + 3, 122, 1, 24, '#1e5e1e');
		rect(context, x + 6, 122, 1, 24, '#4a9a3a');
		ellipse(context, x + 5, 120, 5, 5, '#2a7a2a');
		ellipse(context, x + 5, 120, 4, 3, '#c02020');
		rect(context, x + 5, 118, 2, 1, '#f8a0a0');
		ellipse(context, x - 1, 145, 2, 1, '#c02020');
	}

	for (const [from, to] of [[84, 118], [200, 244]]) {
		rect(context, from, 150, to - from, 6, '#5a3a20');
		speckle(context, from, 146, to - from, 8, '#f8e040', 12, from);
		speckle(context, from, 146, to - from, 8, '#e84060', 12, to);
		speckle(context, from, 148, to - from, 6, '#3a8a34', 30, from + to);
	}

	rect(context, 108, 138, 2, 4, '#8a8a90');
	rect(context, 210, 56, 2, 100, '#c8c8c8');
	rect(context, 211, 56, 1, 100, '#f8f8f8');
	ellipse(context, 211, 55, 2, 2, '#e0c040');
	polygon(context, [255, 156, 262, 156, 254, 152, 247, 152], fade('#1a3a28', 0.4));
	rect(context, 260, 140, 2, 16, '#5a3a1a');
	rect(context, 255, 132, 12, 8, '#f4eee0');
	rect(context, 255, 132, 12, 2, '#c8c0b0');
	rect(context, 255, 134, 2, 6, '#c8c0b0');
	rect(context, 266, 130, 1, 5, '#c02020');
	rect(context, 266, 130, 3, 2, '#c02020');
	smallLettering(context, 'K', 259, 134, '#3a5a8a');
}

//clouds drift, the flag flies, the sprinkler sweeps the lawn, the lanterns glow and a butterfly visits the joysticks
function paintLife(context, time) {
	const sweep = Math.sin(time / 1300),
		flutter = Math.floor(time / 120) % 2;

	//the clouds pass behind the house and its chimney
	context.save();
	context.beginPath();
	context.rect(0, 0, 320, 80);
	context.moveTo(...front(-0.05, 0.98));
	context.lineTo(160, 4);
	context.lineTo(...front(1.05, 0.98));
	context.lineTo(front(1.05, 0.98)[0], 80);
	context.lineTo(front(-0.05, 0.98)[0], 80);
	context.closePath();
	context.rect(221, 18, 10, 8);
	context.clip('evenodd');
	for (const [speed, offset, y, wide] of [[420, 0, 18, 26], [640, 220, 34, 18]]) {
		const x = (time / speed + offset) % 400 - 40;
		ellipse(context, x, y, wide, 5, fade('#ffffff', 0.7));
		ellipse(context, x + wide / 2, y - 3, wide / 2, 4, fade('#ffffff', 0.7));
	}
	context.restore();

	for (let column = 0; column < 16; column++) {
		const y = 58 + Math.round(Math.sin(time / 260 + column / 2.5) * 1.5);
		for (let row = 0; row < 9; row++)
			rect(context, 212 + column, y + row, 1, 1, column < 7 && row < 5 ? '#2a3a8a' : row % 2 ? '#f0f0f0' : '#c02020');
	}

	for (let drop = 1; drop < 9; drop++)
		rect(context, Math.round(109 + sweep * drop * 4), Math.round(138 - drop * 3 + drop * drop * 0.36), 1, 1, '#e0f4ff');

	for (const x of [138, 183])
		glow(context, x, 109, 6, 6, '#f8e8a0', 0.35 + (Math.floor(time / 700 + x) % 3) * 0.08);

	const x = 58 + Math.round(Math.sin(time / 1700) * 18),
		y = 128 + Math.round(Math.sin(time / 600) * 6);

	rect(context, x - 1 - flutter, y, 1 + flutter, 2, '#f8c040');
	rect(context, x + 1, y, 1 + flutter, 2, '#f8c040');
	rect(context, x, y, 1, 2, '#2a2a2a');
}
