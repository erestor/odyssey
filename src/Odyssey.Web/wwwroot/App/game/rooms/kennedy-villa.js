import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { area, outline, paintInFront, paintOn, paintShaded, paintShadows, plane, shadeOn, smallLettering } from '../view.js';

//the villa is seen from the foot of the drive and a little from the right. Whatever runs along its front (the cornice, the kerb,
//the limousine) runs to a point of the horizon far on the left, whatever comes out of the front (the side wall, the steps, the path)
//to a point just off the screen on the right, and every upright stays upright
const horizon = 100,
	leftPoint = -698,
	rightPoint = 346,
	wall = plane(78, 142, 98.6, 262, 152, 122),
	shrink = 98.6 / 122,
	//a place on the front, given by how far along the real wall it is: its far end takes up less of the screen
	front = (along, up = 0) => wall(along * shrink / (1 - (1 - shrink) * along), up),
	side = plane(262, 152, 122, 300, 128.5, 66.8),
	//the front moved out towards the camera by a part of its distance, for what stands before it
	forward = out => (along, up = 0) => {
		const [x, y] = front(along, up);
		return [rightPoint + (x - rightPoint) * (1 + out), horizon + (y - horizon) * (1 + out)];
	},
	//how low on the screen a line along the drive is at the x, when it is so many pixels under the horizon at the corner of the house
	level = (x, low) => horizon + low * (x - leftPoint) / (262 - leftPoint),
	kerb = x => level(x, 66),
	columns = [0.04, 0.2, 0.36, 0.64, 0.8, 0.96],
	windows = [0.12, 0.28, 0.72, 0.88],
	//the steps to the door, from the lowest: how far each comes out of the front and how high it is
	steps = [[0.13, 0.027], [0.09, 0.054], [0.05, 0.08]],
	door = [0.43, 0.57, 0.08, 0.71],
	chimney = [212, 221, 4],
	pole = 228,
	//the limousine stands along the drive with its nose to the left
	car = plane(128, level(128, 76), level(128, 76) - level(128, 28), 266, 176, 48),
	bar = (x, y, wide, tall) => [x, y, x + wide, y, x + wide, y + tall, x, y + tall],
	//nearest to the camera is the gate: its two pillars, each given by the x of its front and of the side turned to the drive, and
	//the clipped hedge between them, open in the middle
	pillars = [[0, 22], [298, 292]],
	hedges = [[30, 118], [202, 290]],
	hedgeTop = 183;

//Kennedy's villa: columns, lawn, bushes and a trash can with the empty cola can Cpt. Vlada will need
export default {
	name: 'rooms.kennedyVilla',
	music: 'newYork',
	background: paintBackground,
	//the drive between the kerb and the hedge of the gate, the path up to the steps, and no way through where the limousine parks
	walkArea: [30, 152, 104, 157, 118, 153, 140, 154, 136, 159, 128, 160, 128, 179, 290, 179, 290, 181, 204, 181, 198, 199, 122, 199,
		116, 181, 30, 181],
	scaling: { top: 152, topScale: 1.074, bottom: 199, bottomScale: 1.407 },
	entries: {
		taxi: { x: 60, y: 176, dir: 'E' },
		door: { x: 129, y: 157, dir: 'S', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('kennedyVilla.columnsLawnBushesTrimmedInto'); //Columns. Lawn. Bushes trimmed into joysticks. Writing about games pays better in New York.
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'kennedyVilla.door',
			...area(front, door[0], door[1], door[2], door[3] + 0.1),
			walkTo: { x: 129, y: 156, dir: 'N' },
			look: g => g.say('kennedyVilla.doubleDoorWithBrassHandles'), //A double door with brass handles. The bell plays a tune from a game. A good one.
			exit: { room: 'kennedyHall', entry: 'door' }
		},
		{
			id: 'trash',
			name: 'kennedyVilla.trash',
			x: 83,
			y: 125,
			width: 18,
			height: 29,
			baseline: 153,
			draw: context => {
				rect(context, 84, 131, 16, 20, '#c8c8c8');
				ellipse(context, 92, 151, 8, 2, '#c8c8c8');
				rect(context, 85, 131, 3, 20, '#f0f0f0');
				rect(context, 95, 131, 5, 21, '#a0a0a0');
				for (const y of [136, 144])
					rect(context, 84, y, 16, 1, '#8e8e8e');

				ellipse(context, 92, 130, 9, 3, '#a8a8a8');
				ellipse(context, 92, 129, 8, 2, '#d8d8d8');
				rect(context, 90, 126, 4, 2, '#8a8a8a');
			},
			walkTo: { x: 110, y: 158, dir: 'W' },
			look: g => g.say('kennedyVilla.trashCanPolishedEvenTrash'), //A trash can, polished. Even the trash is rich here.
			interact: async g => {
				if (g.flag('tookCan')) {
					await g.say('kennedyVilla.onlyRichPeoplesRubbishLeft'); //Only rich people's rubbish left. Caviar tins, mostly.
					return;
				}

				g.sound('can');
				g.give('colaCan');
				g.setFlag('tookCan');
				await g.say('kennedyVilla.emptyCocaColaCanEven'); //An empty Coca-Cola can. Even millionaires drink it.
			}
		},
		{
			id: 'bushes',
			name: 'kennedyVilla.bushes',
			x: 28,
			y: 106,
			width: 50,
			height: 44,
			look: g => g.say('kennedyVilla.bushesTrimmedIntoJoysticksEven') //Bushes, trimmed into joysticks. Even the buttons.
		},
		{
			id: 'limousine',
			name: 'kennedyVilla.limousine',
			x: 126,
			y: 122,
			width: 148,
			height: 58,
			baseline: 161, //only the way to the door is behind it, whoever comes round its nose is in front
			visible: g => g.flag('kennedyDone'),
			draw: paintLimousine,
			walkTo: { x: 120, y: 172, dir: 'E' },
			look: g => g.say('kennedyVilla.kennedysLimousineToTakeMe'), //Kennedy's limousine, to take me to the airport. First class, on him.
			interact: flyHome
		},
		{
			//the gate stands in front of everybody
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, gateShapes(), paintBackground)
		}
	]
};

//the pillars with their caps and lamps and the hedge, as shapes
function gateShapes() {
	return [...pillars.flatMap(([x, side]) => [bar(Math.min(x, side) - 2, 98, 32, 102), bar(Math.min(x, side) + 7, 74, 14, 24)]),
		...hedges.map(([from, to]) => bar(from, hedgeTop, to - from, 200 - hedgeTop))];
}

//the flight home is on Kennedy, but Marinel will not leave without the can
async function flyHome(g) {
	if (!g.has('colaCan')) {
		await g.say('kennedyVilla.somethingTellsMeIShouldnt'); //Something tells me I shouldn't walk past a perfectly good empty can.
		return;
	}

	await g.cutscene(async () => {
		g.sound('car');
		await g.narrate('kennedyVilla.kennedysLimousineTakesMarinel'); //Kennedy's limousine takes Marinel to the airport, and Kennedy's money takes him home. First class.
		await g.say('kennedyVilla.firstClassEvenSmoke'); //First class. Even the smoke is better here.
	});
	await g.goTo('airport', 'plane');
}

//a long black car seen from its side: the bonnet on the left, six windows, chrome along the sill, and the little of its back that shows
function paintLimousine(context) {
	const back = (up, away) => {
			const [x, y] = car(1, up);
			return [x + (rightPoint - x) * away, y + (horizon - y) * away];
		},
		glass = [[0.28, 0.37], [0.39, 0.5], [0.52, 0.63], [0.65, 0.76], [0.78, 0.85]];

	polygon(context, [122, level(122, 82), 274, level(274, 82), 278, level(278, 72), 126, level(126, 72)], fade('#101010', 0.4));
	polygon(context, [...back(0.14, 0), ...back(0.6, 0), ...back(0.6, 0.07), ...back(0.14, 0.07)], '#0c0c10');
	polygon(context, [...back(0.6, 0), ...back(1, 0.01), ...back(1, 0.05), ...back(0.6, 0.07)], '#2a3440');
	shadeOn(context, car, 0, 1, 0.14, 0.6, ['#3c3c46', '#1e1e24', '#121216'], 8);
	polygon(context, [...car(0.2, 0.6), ...car(0.255, 1), ...car(0.86, 1), ...car(0.9, 0.6)], '#1a1a1e');
	paintOn(context, car, 0.255, 0.86, 0.95, 1, '#4c4c58');
	paintOn(context, car, 0, 0.2, 0.56, 0.6, '#50505c');
	paintOn(context, car, 0.9, 1, 0.56, 0.6, '#50505c');
	polygon(context, [...car(0.215, 0.62), ...car(0.25, 0.92), ...car(0.265, 0.92), ...car(0.265, 0.62)], '#8a9cae');
	for (const [from, to] of glass) {
		shadeOn(context, car, from, to, 0.64, 0.92, ['#7a8c9e', '#4a5a6a'], 6);
		paintOn(context, car, from + 0.01, from + 0.035, 0.84, 0.88, '#c0d0e0');
	}

	paintOn(context, car, 0, 1, 0.48, 0.51, '#9a9aa6');
	paintOn(context, car, -0.012, 0.04, 0.18, 0.27, '#c8c8d0');
	paintOn(context, car, 0.96, 1, 0.18, 0.27, '#c8c8d0');
	paintOn(context, car, 0, 0.016, 0.36, 0.46, '#f8f0a0');
	paintOn(context, car, 0.984, 1, 0.36, 0.46, '#c02020');
	for (const at of [0.38, 0.51, 0.64, 0.77])
		paintOn(context, car, at, at + 0.025, 0.53, 0.55, '#c8c8d0');

	for (const at of [0.13, 0.84]) {
		const [x, y] = car(at, 0.17).map(Math.round);
		ellipse(context, x, y - 1, 10, 9, '#0c0c10');
		ellipse(context, x, y, 8, 8, '#1c1c20');
		ellipse(context, x, y, 4, 4, '#c8c8d0');
		ellipse(context, x, y, 2, 2, '#70707a');
	}
}

//a clear afternoon, the sun high on the left and in front of the house: the front is lit and warm, its columns and cornice throw short
//shadows to the right and down, the side wall is in shade, the trees are lit on their left, and the far trees fade into haze
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, horizon, ['#3e70b8', '#6c9cd4', '#a8c8e4', '#d0e0e8'], 32);
	glow(context, -10, -10, 120, 70, '#fff8d8', 0.3, 16);
	for (let x = -10; x < width; x += 22) {
		ellipse(context, x + 8, 94 - x % 3 * 2, 16, 12, x % 44 ? '#5a7c64' : '#54765e');
		ellipse(context, x + 5, 91 - x % 3 * 2, 10, 6, '#6a8c6e');
	}

	rect(context, 0, 90, width, 8, fade('#b8d0d8', 0.3));
	blend(context, 0, 98, width, height - 98, ['#7aa456', '#5a943e', '#468432', '#3a7a2a'], 24);

	//the mower went up and down the lawn, away from the house
	for (let stripe = -14; stripe < 6; stripe += 2)
		polygon(context, [rightPoint, horizon, stripe * 50, height, stripe * 50 + 50, height], fade('#c8f090', 0.12));

	paintTrees(context);
	paintVilla(context);
	paintDoor(context);
	paintFacadeShadows(context, width, height);
	paintSteps(context);
	paintGarden(context);
	paintDrive(context, width, height);
	paintGate(context);
	finish(context, width, height, { light: '#fff0d0', shade: '#1a2a48', tone: 0.15, vignette: 0.3, colors: 192 });
}

//the gravel drive runs along the front of the house, behind a kerb of pale stones
function paintDrive(context, width, height) {
	const edge = [0, kerb(0), width, kerb(width), width, height, 0, height];
	paintShaded(context, edge, ['#d8c4a0', '#c4b08c', '#ac9a7a'], 16);
	context.save();
	context.beginPath();
	context.moveTo(edge[0], edge[1]);
	for (let corner = 2; corner < edge.length; corner += 2)
		context.lineTo(edge[corner], edge[corner + 1]);

	context.clip();
	speckle(context, 0, 148, width, 52, '#ecdcb8', 300, 81);
	speckle(context, 0, 148, width, 52, '#8a7a60', 300, 82);
	for (const low of [82, 94])
		track(context, [[0, level(0, low)], [width, level(width, low)]], fade('#6a5a40', 0.22), 2);

	context.restore();
	for (let x = 0; x < width; x += 9) {
		//the path comes through the kerb
		if (x > 98 && x < 144)
			continue;

		polygon(context, [x, kerb(x) - 2, x + 8, kerb(x + 8) - 2, x + 8, kerb(x + 8) + 1, x, kerb(x) + 1], '#e8dcc8');
		track(context, [[x, kerb(x) + 1], [x + 8, kerb(x + 8) + 1]], '#a89c88', 1);
	}
}

//the gate at the foot of the drive: two stone pillars with a lamp on each, lit on the side turned to the sun, and between them
//a clipped hedge with small flowers in it
function paintGate(context) {
	for (const [x, side] of pillars) {
		const left = Math.min(x, side),
			lit = side < x;

		rect(context, x, 104, 22, 96, '#e8dcc4');
		rect(context, side, 104, 6, 96, lit ? '#fff8e4' : '#b4a694');
		for (let y = 116; y < 200; y += 14) {
			rect(context, left, y, 28, 1, '#b8ac98');
			rect(context, x + (y % 28 ? 7 : 15), y - 14, 1, 14, '#c8bca8');
		}

		rect(context, left - 2, 98, 32, 6, '#f8f2e4');
		rect(context, left - 2, 103, 32, 1, '#a89c88');
		rect(context, left - 2, 98, 32, 1, '#fffaec');
		rect(context, left + 12, 92, 4, 6, '#2a2a2e');
		rect(context, left + 8, 80, 12, 12, '#2a2a2e');
		rect(context, left + 10, 82, 8, 9, '#f8ecc0');
		rect(context, left + 13, 82, 2, 9, '#2a2a2e');
		rect(context, left + 10, 82, 2, 9, '#fffae0');
		polygon(context, [left + 6, 80, left + 22, 80, left + 16, 75, left + 12, 75], '#3a3a40');
		rect(context, left + 13, 73, 2, 2, '#c8a848');
	}

	for (const [from, to] of hedges) {
		rect(context, from, hedgeTop + 5, to - from, 200 - hedgeTop - 5, '#2a6a2a');
		rect(context, from, hedgeTop, to - from, 5, '#5a9c40');
		rect(context, from, hedgeTop + 5, to - from, 1, '#3e8434');
		speckle(context, from, hedgeTop + 6, to - from, 200 - hedgeTop - 6, '#1e5222', Math.round((to - from) * 0.8), from);
		speckle(context, from, hedgeTop, to - from, 5, '#8ac860', Math.round((to - from) * 0.3), to);
		speckle(context, from, hedgeTop + 6, to - from, 200 - hedgeTop - 6, '#f080a0', 8, from + to);
		rect(context, from < 160 ? to - 3 : from, hedgeTop + 5, 3, 200 - hedgeTop - 5, from < 160 ? '#1e5222' : '#4a9a3a');
	}
}

//the shadows the sun throws on the front, to the right of and below what stands out of it: the columns and the cornice
function paintFacadeShadows(context, width, height) {
	const shapes = [outline(front, 0, 1, 0.85, 0.9)];
	for (const along of columns)
		shapes.push(outline(front, along + 0.024, along + 0.05, 0.03, 0.88));

	paintShadows(context, width, height, shapes, '#3a2a50', 0.3);
}

//where the roof of the gable is at the x, to the right of its top
function rake(x) {
	const [topX, topY] = front(0.5, 1.28),
		[endX, endY] = front(1.03, 1);

	return topY + (x - topX) * (endY - topY) / (endX - topX);
}

//the shape of the house against the sky, with its chimney
function skyline() {
	const [from, to, top] = chimney;
	return [...front(-0.03, 0), ...front(-0.03, 1), ...front(0.5, 1.28), from, rake(from), from, top, to, top, to, rake(to),
		...front(1.03, 1), ...side(1, 1), ...side(1, 0)];
}

//the dish on the roof, which the clouds pass behind
function paintDish(context) {
	rect(context, 112, 17, 1, 12, '#6a6a6a');
	ellipse(context, 110, 17, 6, 4, '#d0d0d0');
	ellipse(context, 111, 18, 3, 2, '#a0a0a8');
}

//the villa: a gable with Kennedy's crest, a cornice on six round columns, tall windows with curtains between them, and the side wall
function paintVilla(context) {
	const [from, to, top] = chimney,
		crest = front(0.5, 1.1).map(Math.round);

	rect(context, from, top, to - from, 30, '#c0644a');
	rect(context, to - 3, top, 3, 30, '#8a4434');
	rect(context, from - 1, top - 2, to - from + 2, 3, '#8a4030');
	paintDish(context);

	//the side wall is in its own shade, and the cornice goes round the corner
	shadeOn(context, side, 0, 1, 0, 1, ['#b0a4a8', '#9c9098', '#887c8a'], 10);
	paintOn(context, side, 0, 1, 0, 0.035, '#7a7080');
	shadeOn(context, side, 0.3, 0.66, 0.2, 0.74, ['#5a6a8c', '#34446a'], 6);
	paintOn(context, side, 0.28, 0.68, 0.16, 0.2, '#c0b6b4');
	paintOn(context, side, 0.28, 0.68, 0.74, 0.77, '#c0b6b4');
	paintOn(context, side, 0.46, 0.5, 0.2, 0.74, '#c0b6b4');
	paintOn(context, side, 0, 1, 0.9, 1.01, '#c0b6b0');
	paintOn(context, side, 0, 1, 0.975, 1.01, '#d4ccc4');
	paintOn(context, side, 0, 1, 0.89, 0.9, '#6a6074');

	shadeOn(context, front, 0, 1, 0, 1, ['#f4e8cc', '#eadcc0', '#dccdb0'], 12);
	paintOn(context, front, 0, 1, 0, 0.03, '#cabda6');
	polygon(context, [...front(-0.03, 1), ...front(0.5, 1.28), ...front(1.03, 1)], '#fcf6e8');
	paintShaded(context, [...front(0.07, 1.01), ...front(0.5, 1.235), ...front(0.93, 1.01)], ['#c4b6a0', '#dccfb6', '#e8dcc4'], 10);
	track(context, [front(-0.03, 1), front(0.5, 1.28)], '#fffaec', 1);
	track(context, [front(0.5, 1.28), front(1.03, 1)], '#d8ccb4', 1);
	ellipse(context, crest[0], crest[1], 8, 7, '#b0a48e');
	ellipse(context, crest[0], crest[1], 6, 5, '#e8d8a0');
	ellipse(context, crest[0] - 1, crest[1] - 1, 4, 3, '#f8ecc0');
	smallLettering(context, 'K', crest[0] - 1, crest[1] - 2, '#6a5020');
	paintOn(context, front, -0.01, 1.01, 0.9, 1, '#f4ecdc');
	track(context, [front(-0.01, 0.93), front(1.01, 0.93)], '#cfc3ae', 1);
	paintOn(context, front, -0.03, 1.03, 0.97, 1.01, '#fffaee');
	track(context, [front(-0.03, 0.965), front(1.03, 0.965)], '#a0948a', 1);

	for (const along of windows) {
		paintOn(context, front, along - 0.05, along + 0.05, 0.16, 0.77, '#fcf6e8');
		shadeOn(context, front, along - 0.04, along + 0.04, 0.18, 0.75, ['#8cacd4', '#4a6a9a', '#30487a'], 8);
		paintOn(context, front, along - 0.04, along - 0.02, 0.18, 0.75, '#e0d8ec');
		paintOn(context, front, along + 0.02, along + 0.04, 0.18, 0.75, '#f0ecf8');
		paintOn(context, front, along - 0.04, along + 0.04, 0.72, 0.75, fade('#1a2040', 0.35));
		paintOn(context, front, along - 0.003, along + 0.003, 0.18, 0.75, '#f8f2e4');
		paintOn(context, front, along - 0.04, along + 0.04, 0.55, 0.56, '#f8f2e4');
		paintOn(context, front, along - 0.06, along + 0.06, 0.14, 0.165, '#c8bca8');
		paintOn(context, front, along - 0.06, along + 0.06, 0.16, 0.165, '#fffaec');
	}

	//round shafts, lit from the left, each on a base and under a capital
	for (const along of columns) {
		shadeOn(context, front, along - 0.022, along + 0.022, 0.05, 0.865, ['#fffaee', '#f6eede', '#e2d6c2', '#bcae9c'], 6, true);
		paintOn(context, front, along - 0.006, along - 0.002, 0.06, 0.85, '#e6dcc8');
		paintOn(context, front, along + 0.008, along + 0.011, 0.06, 0.85, '#cdbfaa');
		paintOn(context, front, along - 0.036, along + 0.036, 0, 0.03, '#e4dac8');
		paintOn(context, front, along + 0.02, along + 0.036, 0, 0.03, '#b8ac9a');
		paintOn(context, front, along - 0.029, along + 0.029, 0.03, 0.05, '#f6eede');
		paintOn(context, front, along - 0.029, along + 0.029, 0.03, 0.035, '#b8ac9a');
		paintOn(context, front, along - 0.028, along + 0.028, 0.86, 0.88, '#e6dcc8');
		paintOn(context, front, along - 0.036, along + 0.036, 0.875, 0.9, '#fffaee');
		paintOn(context, front, along - 0.036, along + 0.036, 0.875, 0.88, '#b8ac9a');
	}
}

//the double door under its fanlight, between two lanterns
function paintDoor(context) {
	const [from, to, low, high] = door,
		middle = (from + to) / 2,
		fan = [];

	for (let corner = 0; corner <= 8; corner++)
		fan.push(...front(middle + Math.cos(corner * Math.PI / 8) * (to - from) / 2, high + Math.sin(corner * Math.PI / 8) * 0.1));

	paintOn(context, front, from - 0.015, to + 0.015, low, high + 0.125, '#fcf6e8');
	paintOn(context, front, to + 0.008, to + 0.015, low, high + 0.125, '#d8ccb8');
	polygon(context, fan, '#e8c860');
	for (const ray of [0.25, 0.5, 0.75])
		track(context, [front(middle, high), front(from + (to - from) * ray, high + (ray === 0.5 ? 0.1 : 0.075))], '#fcf6e8', 1);

	shadeOn(context, front, from, to, low, high, ['#5a3016', '#6a3a1a', '#74421e'], 6);
	for (const leaf of [from + 0.012, middle + 0.008]) {
		for (const [bottom, top] of [[low + 0.03, low + 0.26], [low + 0.31, high - 0.04]]) {
			paintOn(context, front, leaf, leaf + 0.05, bottom, top, '#7e4e28');
			paintOn(context, front, leaf, leaf + 0.05, top - 0.012, top, '#4a2a10');
			paintOn(context, front, leaf, leaf + 0.006, bottom, top, '#9a6436');
		}
	}

	paintOn(context, front, middle - 0.004, middle + 0.004, low, high, '#4a2a10');
	paintOn(context, front, from, to, high - 0.03, high, fade('#1a1020', 0.4));
	paintOn(context, front, to - 0.012, to, low, high, fade('#1a1020', 0.3));
	for (const handle of [middle - 0.02, middle + 0.01]) {
		paintOn(context, front, handle, handle + 0.012, low + 0.27, low + 0.31, '#e0c040');
		paintOn(context, front, handle, handle + 0.006, low + 0.295, low + 0.31, '#fff0a0');
	}

	for (const lantern of lanterns()) {
		const [x, y] = lantern;
		rect(context, x - 2, y - 4, 4, 8, '#1a1a1a');
		rect(context, x - 1, y - 3, 2, 5, '#f8e8a0');
		rect(context, x - 1, y - 6, 2, 2, '#1a1a1a');
	}
}

//where the two lanterns by the door hang
function lanterns() {
	return [front(0.395, 0.52), front(0.605, 0.52)].map(place => place.map(Math.round));
}

//three steps come out of the front under the door, with a mat on the top one, and a paved path runs on from them to the drive
function paintSteps(context) {
	const foot = forward(steps[0][0]),
		far = forward(0.32);

	polygon(context, [...foot(0.41), ...foot(0.59), ...far(0.59), ...far(0.41)], '#f0e6d0');
	track(context, [foot(0.41), far(0.41)], '#b4a890', 1);
	track(context, [foot(0.59), far(0.59)], '#b4a890', 1);
	for (const out of [0.16, 0.19, 0.22, 0.25])
		track(context, [forward(out)(0.41), forward(out)(0.59)], '#c4b8a0', 1);

	for (const [out, high] of steps) {
		const edge = forward(out);
		polygon(context, [...front(0.4, high), ...front(0.6, high), ...edge(0.6, high), ...edge(0.4, high)], '#fcf6e8');
		polygon(context, [...front(0.6, high), ...edge(0.6, high), ...edge(0.6, 0), ...front(0.6, 0)], '#94887e');
		paintOn(context, edge, 0.4, 0.6, 0, high, '#c6baa4');
		track(context, [edge(0.4, high), edge(0.6, high)], '#fffaee', 1);
	}

	polygon(context, [...forward(0.01)(0.46, door[2]), ...forward(0.01)(0.54, door[2]), ...forward(0.035)(0.54, door[2]),
		...forward(0.035)(0.46, door[2])], '#8a3030');
}

//the trees at both ends of the lawn, lit from the left, with their shadows on the grass
function paintTrees(context) {
	for (const [x, top] of [[20, 80], [312, 62]]) {
		ellipse(context, x + 12, 150, 22, 4, fade('#1a3a28', 0.4));
		rect(context, x - 2, top + 20, 5, 150 - top - 20, '#4a2e16');
		rect(context, x - 2, top + 20, 2, 150 - top - 20, '#7a5230');
		ellipse(context, x, top, 19, 31, '#2a6a2a');
		ellipse(context, x + 7, top + 10, 11, 18, '#1e5222');
		ellipse(context, x - 5, top - 8, 11, 16, '#3e8434');
		ellipse(context, x - 8, top - 12, 6, 8, '#5a9c40');
		speckle(context, x - 18, top - 26, 22, 44, '#6aac48', 30, x);
		speckle(context, x + 2, top - 10, 14, 40, '#1a4a1e', 20, x + 1);
	}
}

//the bushes trimmed into joysticks, flower beds and urns along the front, a sprinkler, the flagpole and the letter box,
//all lit from the left and throwing their shadows on the lawn to the right
function paintGarden(context) {
	const bed = forward(0.03),
		random = seeded(7);

	for (const [from, to] of [[0.07, 0.17], [0.23, 0.33], [0.67, 0.77], [0.83, 0.93]]) {
		paintOn(context, bed, from, to, 0, 0.04, '#5a3a20');
		for (let flower = 0; flower < 26; flower++) {
			const [x, y] = bed(from + random() * (to - from), 0.02 + random() * 0.06);
			rect(context, Math.round(x), Math.round(y), 1, 1, ['#f8e040', '#e84060', '#3a8a34', '#3a8a34', '#f8f0f0'][flower % 5]);
		}
	}

	for (const along of [0.35, 0.65]) {
		const [x, y] = forward(0.07)(along).map(Math.round);
		rect(context, x - 3, y - 11, 7, 11, '#e0d6c4');
		rect(context, x + 2, y - 11, 2, 11, '#b4a898');
		rect(context, x - 4, y - 12, 9, 2, '#f8f2e4');
		rect(context, x - 4, y, 9, 1, '#b4a898');
		ellipse(context, x, y - 17, 6, 6, '#2a6a2a');
		ellipse(context, x - 1, y - 18, 4, 4, '#4a9a3a');
		rect(context, x - 2, y - 21, 2, 2, '#f080a0');
	}

	for (const [x, foot] of [[36, 147], [58, 149]]) {
		polygon(context, [x - 5, foot, x + 15, foot, x + 26, foot - 4, x + 6, foot - 4], fade('#1a3a28', 0.4));
		rect(context, x - 5, foot - 10, 20, 10, '#2a7a2a');
		rect(context, x - 5, foot - 10, 20, 2, '#4a9a3a');
		rect(context, x + 10, foot - 8, 5, 8, '#1e5e1e');
		rect(context, x + 3, foot - 36, 4, 26, '#2a7a2a');
		rect(context, x + 6, foot - 36, 1, 26, '#1e5e1e');
		rect(context, x + 3, foot - 36, 1, 26, '#4a9a3a');
		ellipse(context, x + 5, foot - 38, 6, 6, '#2a7a2a');
		ellipse(context, x + 5, foot - 38, 5, 4, '#c02020');
		rect(context, x + 3, foot - 41, 2, 1, '#f8a0a0');
		ellipse(context, x - 1, foot - 11, 3, 1, '#c02020');
	}

	rect(context, 246, 157, 2, 4, '#8a8a90');
	rect(context, pole, 38, 2, 120, '#c8c8c8');
	rect(context, pole, 38, 1, 120, '#f8f8f8');
	ellipse(context, pole + 1, 37, 2, 2, '#e0c040');
	polygon(context, [278, 165, 286, 166, 296, 162, 288, 161], fade('#1a3a28', 0.4));
	rect(context, 277, 140, 2, 26, '#5a3a1a');
	rect(context, 271, 130, 14, 10, '#f4eee0');
	rect(context, 271, 138, 14, 2, '#c8c0b0');
	rect(context, 283, 130, 2, 10, '#c8c0b0');
	rect(context, 271, 127, 1, 6, '#c02020');
	rect(context, 269, 127, 3, 2, '#c02020');
	smallLettering(context, 'K', 276, 132, '#3a5a8a');
}

//clouds drift, the flag flies, the sprinkler sweeps the lawn, the lanterns glow and a butterfly visits the joysticks
function paintLife(context, time) {
	const sweep = Math.sin(time / 1300),
		flutter = Math.floor(time / 120) % 2,
		shape = skyline();

	//the clouds pass behind the house and its chimney
	context.save();
	context.beginPath();
	context.rect(0, 0, 320, horizon);
	context.moveTo(shape[0], shape[1]);
	for (let corner = 2; corner < shape.length; corner += 2)
		context.lineTo(shape[corner], shape[corner + 1]);

	context.closePath();
	context.clip('evenodd');
	for (const [speed, offset, y, wide] of [[420, 0, 18, 26], [640, 220, 34, 18]]) {
		const x = (time / speed + offset) % 400 - 40;
		ellipse(context, x, y, wide, 5, fade('#ffffff', 0.7));
		ellipse(context, x + wide / 2, y - 3, wide / 2, 4, fade('#ffffff', 0.7));
	}
	context.restore();
	paintDish(context);

	for (let column = 0; column < 18; column++) {
		const y = 40 + Math.round(Math.sin(time / 260 + column / 2.5) * 1.5);
		for (let row = 0; row < 10; row++)
			rect(context, pole + 2 + column, y + row, 1, 1, column < 8 && row < 5 ? '#2a3a8a' : row % 2 ? '#f0f0f0' : '#c02020');
	}

	for (let drop = 1; drop < 9; drop++)
		rect(context, Math.round(247 + sweep * drop * 4), Math.round(157 - drop * 3 + drop * drop * 0.36), 1, 1, '#e0f4ff');

	for (const [x, y] of lanterns())
		glow(context, x, y, 6, 6, '#f8e8a0', 0.35 + (Math.floor(time / 700 + x) % 3) * 0.08);

	const x = 50 + Math.round(Math.sin(time / 1700) * 18),
		y = 120 + Math.round(Math.sin(time / 600) * 6);

	rect(context, x - 1 - flutter, y, 1 + flutter, 2, '#f8c040');
	rect(context, x + 1, y, 1 + flutter, 2, '#f8c040');
	rect(context, x, y, 1, 2, '#2a2a2a');
}
