import { ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { paintPerson } from '../people.js';
import { area, boxFaces, camera, paintBox, paintInFront, paintShaded, paintShadows, smallLettering } from '../view.js';

//the barman's shelf, in the order he pours it; Peter Lee gets looser with every glass
export const drinks = [
	{
		barman: 'bar.beer', //A beer.
		peterLee: 'bar.masterAcceptsOnlyBecauseRefusing' //A master accepts. Only because refusing would be rude.
	},
	{
		barman: 'bar.slivovicePlumHomemade', //Slivovice. Plum, homemade.
		peterLee: 'bar.craneStanceVeryStableVery' //The crane stance. Very... stable. Very stable crane.
	},
	{
		barman: 'bar.becherovkaHerbsForHealth', //Becherovka. Herbs, for the health.
		peterLee: 'bar.haiYahThatWasTiger' //Hai-yah! That was the tiger. Or the herbs.
	},
	{
		barman: 'bar.fernetForStomach', //Fernet. For the stomach.
		peterLee: 'bar.youAreGoodStudentGood' //You are a good student. A good, good student. Want to see the drunken fist? Not drunken. The FIST.
	},
	{
		barman: 'bar.absintheGreenLikeStudent', //Absinthe. Green, like the student.
		peterLee: 'bar.roomIsDoingKungFu' //The room is doing kung fu. Very good kung fu. Better than mine.
	},
	{
		barman: 'bar.fromBackNoLabel', //From the back. No label. My grandfather never said what it was.
		peterLee: 'bar.friendMyDearestFriendAsk' //Friend! My dearest friend! Ask me anything. Anything at all.
	}
];

export const drunk = g => (g.flag('drinks') || 0) >= drinks.length;

//The bar is nearly twice as long as the screen and seen from a little to the right of its long wall, so the wall runs away to the right:
//the counter with the shelf of drinks stands at the near left end, the tables down the room, and the door is at the far right end.
//A place in the room is given as for camera in view.js, and the furniture as boxes.
const view = camera([355, 44], 72, 340, 0.2),
	wide = 580,
	backZ = 330, //how far away the long wall is
	rightX = 290, //and how far to the right the short one
	ceiling = 84,
	back = (right, up = 0) => view.spot(right, up, backZ),
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	floor = (...places) => places.flatMap(([right, away]) => place(right, away)),
	at = (right, away, dir) => ({ x: place(right, away)[0], y: place(right, away)[1], dir }),
	face = (context, from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color),
	lay = (context, left, right, up, far, near, color) => polygon(context, view.flat(left, right, up, far, near), color),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	counter = { left: -240, right: -70, high: 24, far: 280, near: 266 },
	cabinet = { left: -206, right: -88, high: 22, far: backZ, near: 318 },
	shelf = [-204, -90, 28, 68],
	stools = [-200, -165, -80],
	stoolZ = 256,
	door = [196, 226, 64],
	jukebox = { left: 258, right: 286, high: 46, far: backZ, near: 312 },
	//the tables: two by the wall with guests, one out in the room, and the one nearest to the camera,
	//each with the glasses of those who sit at it
	tables = [{ left: 0, right: 40, far: 304, near: 284, glasses: [[7, 292], [33, 296]] },
		{ left: 112, right: 148, far: 302, near: 282, glasses: [[124, 296]] }, { left: -40, right: 0, far: 222, near: 198, glasses: [] }],
	nearTable = { left: 70, right: 150, low: 21, high: 23, far: 140, near: 90 },
	//the chairs: where each stands and which way the one on it faces
	chairs = [[-9, 294, 'E'], [49, 294, 'W'], [130, 311, 'S'], [-50, 210, 'E'], [10, 210, 'W']],
	bottles = ['#c8a040', '#e8e8f0', '#3a7a4a', '#2a1a10', '#60c040', '#8a7a6a'],
	//the bottle with a candle in the middle of a table, a glass of beer on it, and what stands on the nearest table, as boxes
	candle = ({ left, right, far, near }) => ({ left: (left + right) / 2 - 1.6, right: (left + right) / 2 + 1.6, low: 23, high: 31,
		far: (far + near) / 2 + 1.6, near: (far + near) / 2 - 1.6 }),
	glass = ([right, away], size = 1.5) => ({ left: right - size, right: right + size, low: 23, high: 23 + size * 4, far: away + size, near: away - size }),
	nearCandle = { left: 92.5, right: 97.5, low: 23, high: 35, far: 130.5, near: 125.5 },
	nearWick = { left: 94, right: 96, low: 35, high: 46, far: 129, near: 127 },
	nearGlasses = [[84, 118], [112, 132]],
	counterFoot = place(counter.right, counter.near)[1],
	layer = (id, baseline, shapes) => ({
		id,
		x: 0,
		y: 0,
		width: wide,
		height: 200,
		baseline,
		picture: (context, width, height) => paintInFront(context, width, height, shapes(), paintBackground)
	});

//Peter Lee's bar on Anděl: a barman behind the bar, Peter Lee on a stool in front of it, and three guests who came with the furniture
export default {
	name: 'rooms.bar',
	music: 'bar',
	width: wide,
	background: paintBackground,
	walkArea: {
		outer: [0, 199, 0, 160, ...floor([-62, 252], [-62, 272], [176, 272], [184, 322], [254, 322], [256, 304], [283, 304]),
			wide - 1, 140, 438, 151, 505, 199],
		holes: [floor([-60, 228], [28, 228], [28, 192], [-60, 192])]
	},
	scaling: { top: 108, topScale: 0.9, bottom: 199, bottomScale: 1.6 },
	beforeEnter: g => {
		if (g.flag('peterLeeAsleep'))
			Object.assign(g.actor('peterLee'), { dir: 'W', pose: 'sleeps' });
	},
	entries: {
		door: { ...at(211, 318, 'S'), sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('bar.barWithThreeGuestsBarman'); //A bar with three guests, a barman, and one kung fu master. That must be him.
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'bar.door',
			...area(back, door[0], door[1], 0, door[2]),
			walkTo: at(211, 318, 'N'),
			look: g => g.say('bar.wayOutToAndel'), //The way out to Anděl.
			interact: leave
		},
		{
			id: 'counter',
			name: 'bar.counter',
			...area((right, up) => view.spot(right, up, counter.near), counter.left, counter.right, 0, counter.high + 3),
			walkTo: at(-118, 246, 'N'),
			look: g => g.say('bar.barBarmanPolishesItAll'), //The bar. The barman polishes it all day long, for lack of orders.
			interact: g => g.say('bar.betterAskBarman') //Better ask the barman.
		},
		{
			id: 'shelf',
			name: 'bar.shelf',
			...area(back, ...shelf),
			look: g => g.say('bar.beerSlivoviceBecherovkaFernetAbsinthe') //Beer, slivovice, Becherovka, Fernet, absinthe, and a dusty bottle with no label at the very end.
		},
		//the counter stands in front of the barman, with the glass he polishes over it and the bill on it
		layer('counterFront', counterFoot, () => [...faces(counter), ...faces({ left: -117, right: -102, low: 24, high: 39, far: 277, near: 270 })]),
		{
			id: 'glass',
			baseline: counterFoot + 1,
			draw: paintGlass
		},
		{
			id: 'bill',
			name: 'bar.bill',
			...area((right, away) => view.spot(right, counter.high, away), -152, -143, 268, 275),
			baseline: counterFoot + 1,
			visible: g => g.flag('billDue'),
			draw: context => lay(context, -152, -143, counter.high + 0.2, 275, 268, '#f0f0e0'),
			walkTo: at(-146, 246, 'N'),
			look: g => g.say('bar.sixDrinksOnMyTab'), //Six drinks on my tab. One of them is older than the barman.
			interact: g => g.say('bar.myWalletIsForOther'), //My wallet is for other things. This needs somebody else's money.
			useItem: {
				cheque: g => payBill(g)
			}
		},
		{
			id: 'tables',
			name: 'bar.tables',
			...area(back, -18, 158, 0, 34),
			look: g => g.say('bar.tablesOneBeerEach') //Tables. One beer each, and all the time in the world. It's early. Or late. In this bar it's hard to say.
		},
		//the table by the wall stands in front of the guest behind it, the one out in the room in front of whoever walks behind it,
		//and the nearest one in front of everybody
		layer('wallTable', place(130, tables[1].near)[1], () => tableShapes(tables[1])),
		layer('roomTable', place(tables[2].right, tables[2].near)[1],
			() => [...tableShapes(tables[2]), ...chairShapes(chairs[3]), ...chairShapes(chairs[4])]),
		layer('nearTable', 1000, () => [
			...faces({ ...nearTable, low: 0 }), ...faces(nearCandle), ...faces(nearWick),
			...nearGlasses.flatMap(place => faces(glass(place, 2.4)))
		])
	]
};

//the next drink from the shelf, on Marinel's tab; Peter Lee empties every glass at once
export async function serveDrink(g) {
	const count = g.flag('drinks') || 0,
		drink = drinks[count];

	await g.cutscene(async () => {
		if (!count) {
			await g.say('barman', 'bar.andForYou'); //And for you?
			await g.say('bar.nothingOneOfUsHas'); //Nothing. One of us has to stay sober. Put it on my tab.
		}
		g.sound('pour');
		await g.say('barman', drink.barman);
		g.pose('lifts', 'peterLee');
		await g.wait(600);
		g.pose('drains', 'peterLee');
		g.sound('gulp');
		await g.wait(1300);
		g.pose('slams', 'peterLee');
		g.sound('thud');
		await g.wait(500);
		g.pose(null, 'peterLee');
		await g.say('peterLee', drink.peterLee);
	});
	g.setFlag('drinks', count + 1);
}

//the cheque signed by Peter Lee pays the whole tab
export async function payBill(g) {
	g.sound('paper');
	g.take('cheque');
	g.setFlag('billDue', false);
	g.setFlag('billPaid');
	await g.say('barman', 'bar.chequeSignedWithKickHes'); //A cheque. Signed with... a kick? He's good for it. Mostly.
}

//the barman does not let Marinel out with the bill unpaid
async function leave(g) {
	if (g.flag('billDue')) {
		await g.say('barman', 'bar.notSoFastBill'); //Not so fast. The bill.
		return;
	}

	await g.goTo('barOutside', 'door');
}

//a table with what stands on it, and a chair with its back, as shapes
function tableShapes(table) {
	return [...faces({ ...table, low: 0, high: 23 }), ...faces({ ...candle(table), high: 37 }), ...table.glasses.flatMap(place => faces(glass(place)))];
}

function chairBack([right, away, facing]) {
	return facing === 'E' ? { left: right - 7, right: right - 5, far: away + 7, near: away - 7 }
		: facing === 'W' ? { left: right + 5, right: right + 7, far: away + 7, near: away - 7 }
		: { left: right - 7, right: right + 7, far: away + 7, near: away + 5 };
}

function chairShapes(chair) {
	const [right, away] = chair;
	return [...faces({ left: right - 7, right: right + 7, high: 13, far: away + 7, near: away - 7 }), ...faces({ ...chairBack(chair), low: 13, high: 29 })];
}

//the barman polishes a glass, round and round
function paintGlass(context, time) {
	const turn = time / 300,
		[x, y] = view.spot(-150, 33, 296).map(Math.round);

	rect(context, x - 3 + Math.round(Math.cos(turn) * 2), y - 4, 5, 8, '#c8e0e8');
	rect(context, x - 3 + Math.round(Math.cos(turn) * 2), y - 4, 1, 8, '#f0f8ff');
	rect(context, x - 4 + Math.round(Math.sin(turn) * 3), y - 1 + Math.round(Math.cos(turn) * 2), 5, 3, '#f0f0f0');
}

//the bar is lit by its own neon over the shelf at the left, the lamps over the counter and the tables and the candles on them; a little
//grey daylight comes in through the door and the window at the right. The neon throws the shadows towards the camera and to the right
function paintBackground(context, width, height) {
	rect(context, 0, 0, width, height, '#1a1016');
	paintShaded(context, [0, 0, width, 0, ...view.spot(rightX, ceiling, 240), ...back(rightX, ceiling), ...back(-260, ceiling)],
		['#120a0e', '#1a1016', '#3a1e30'], 8);
	paintShaded(context, view.facing(-260, rightX, 0, ceiling, backZ), ['#7a3e5a', '#5e3048', '#40223a', '#3a1e2e', '#4e2c3c'], 20, true);
	paintShaded(context, view.along(rightX, 0, ceiling, backZ, 240), ['#4e2c3c', '#3a1e2a'], 6, true);
	paintShaded(context, [...back(-260), ...back(rightX), ...view.spot(rightX, 0, 240), width, height, 0, height],
		['#3c2a1e', '#4a3424', '#3a281a', '#2c1e14'], 14);
	paintWalls(context);
	paintFloor(context, width, height);
	paintHangings(context);
	paintShelf(context);
	paintCounter(context);
	paintSeats(context);
	paintJukebox(context);
	paintNear(context);
	paintLamps(context);
	finish(context, width, height, { light: '#ffc0d8', shade: '#120810', tone: 0.18, vignette: 0.3, colors: 192 });
}

//the plum walls darken towards the ceiling, over dark panelling with a lit rail; the door with its glass and bell, the window with
//its café curtain, and the neon over the shelf with its glow on the wall
function paintWalls(context) {
	const [signX, signY] = back(-196, 81).map(Math.round);
	for (let band = 0; band < 5; band++)
		face(context, -260, rightX, 62 + band * 4.4, ceiling, backZ, fade('#12080e', 0.1));

	paintShaded(context, view.facing(-260, rightX, 0, 26, backZ), ['#4a2a1a', '#301a10', '#2a170e', '#3a2216'], 20, true);
	polygon(context, view.along(rightX, 0, 26, backZ, 240), '#24120c');
	face(context, -260, rightX, 26, 27.6, backZ, '#5a3420');
	face(context, -260, rightX, 27, 27.6, backZ, '#9a6248');
	polygon(context, view.along(rightX, 26, 27.6, backZ, 240), '#6a3e24');
	for (let right = -256; right < rightX - 12; right += 18) {
		face(context, right, right + 14, 3, 23, backZ, fade('#140804', 0.3));
		face(context, right, right + 14, 22.2, 23, backZ, fade('#140804', 0.4));
		face(context, right, right + 14, 3, 3.8, backZ, fade('#c88068', 0.15));
	}

	glow(context, ...back(211, 44).map(Math.round), 30, 34, '#b8c8e0', 0.2, 12);
	face(context, door[0] - 3, door[1] + 3, 0, door[2] + 3, backZ, '#22120c');
	paintShaded(context, view.facing(door[0], door[1], 0, door[2], backZ), ['#4e2e1e', '#3a2014', '#2a160c'], 8);
	paintShaded(context, view.facing(door[0] + 4, door[1] - 4, 34, 58, backZ), ['#c8d4e0', '#98a8c0', '#8a90a8'], 8);
	face(context, door[0] + 4, door[1] - 4, 57, 58, backZ, '#e0e8f0');
	face(context, door[0] + 6, door[1] - 6, 44, 51, backZ, '#e8e0d0');
	face(context, door[0] + 6, door[1] - 6, 44, 45, backZ, fade('#2a3040', 0.4));
	face(context, door[0] + 4, door[1] - 4, 4, 28, backZ, fade('#140804', 0.3));
	face(context, door[0] + 2, door[0] + 5, 28, 32, backZ, '#c8a848');
	face(context, door[0] + 12, door[0] + 17, door[2] + 3, door[2] + 7, backZ, '#c8a848');
	face(context, door[0] + 12, door[0] + 14, door[2] + 6, door[2] + 7, backZ, '#f8e8a0');

	glow(context, ...back(84, 48).map(Math.round), 40, 30, '#b8c8e0', 0.2, 12);
	face(context, 58, 110, 30, 66, backZ, '#22140c');
	paintShaded(context, view.facing(61, 107, 43, 63, backZ), ['#e0e4ec', '#a8b8cc', '#c8b090'], 8);
	paintShaded(context, view.facing(61, 107, 33, 43, backZ), ['#8a5060', '#5a3040'], 4);
	face(context, 83, 85, 33, 63, backZ, '#22140c');
	face(context, 61, 107, 42.4, 43.4, backZ, '#c8a848');
	face(context, 56, 112, 29, 30.6, backZ, '#a88a80');

	glow(context, ...back(-150, 76).map(Math.round), 120, 56, '#ff58b8', 0.55, 16);
	glow(context, ...back(-112, 78).map(Math.round), 44, 20, '#58d8ff', 0.35, 12);
	face(context, -200, -96, 70, 83, backZ, '#1a0c14');
	face(context, -200, -96, 70, 70.8, backZ, fade('#ff80c8', 0.4));
	//the tubes: a deep colour round a white-hot core
	smallLettering(context, 'BAR', signX + 9, signY + 4, '#e02890');
	smallLettering(context, 'BAR', signX + 8, signY + 4, '#ffc0e8');
	smallLettering(context, 'ANDEL', signX + 32, signY + 3, '#2090d0');
	smallLettering(context, 'ANDEL', signX + 31, signY + 3, '#c0f4ff');
}

//floor boards along the room, the shadows that the neon and the lamps throw towards the camera, and the pools of light on the floor
function paintFloor(context, width, height) {
	for (let away = 318; away > 80; away -= 13)
		track(context, [view.spot(-420, 0, away), view.spot(rightX + 200, 0, away)], fade('#1e1008', 0.3), 1);

	paintShadows(context, width, height, [
		view.flat(counter.left, counter.right + 8, 0, counter.near, counter.near - 12),
		...stools.map(right => view.flat(right - 3, right + 9, 0, stoolZ, stoolZ - 9)),
		...tables.map(({ left, right, far, near }) => view.flat(left + 6, right + 4, 0, far - 4, near - 6)),
		...chairs.map(([right, away]) => view.flat(right - 6, right + 9, 0, away + 6, away - 10)),
		view.flat(jukebox.left - 8, jukebox.left, 0, jukebox.far, jukebox.near - 6),
		view.flat(nearTable.left - 12, nearTable.left, 0, nearTable.far + 6, nearTable.near)
	], '#0e0408', 0.4);
	glow(context, ...place(-140, 240), 90, 12, '#ff70b0', 0.14, 12);
	glow(context, ...place(211, 312), 34, 9, '#b8c8e0', 0.25, 12);
	speckle(context, 0, 150, width, 48, '#2a1a10', 160, 211);
}

const fighter = {
	coat: '#1a1a1a',
	pants: '#1a1a1a',
	skin: '#f0d0a0',
	hair: '#101010',
	belt: '#f0e040',
	poses: { strikes: { hands: [[-3, 9], [19, 15]] } }
};

//on the walls: a kung fu poster, a clock and two old photographs over the tables, darts, and the coats of the guests by the door
function paintHangings(context) {
	const [clockX, clockY] = back(-8, 62).map(Math.round),
		[dartX, dartY] = back(170, 52).map(Math.round);

	face(context, -78, -48, 32, 76, backZ, '#d8d0c0');
	face(context, -76, -50, 34, 74, backZ, '#b01c1c');
	face(context, -74, -52, 68, 72, backZ, '#f0e040');
	const [fighterX, fighterY] = back(-64, 35),
		[, fighterTop] = back(-64, 67);

	paintPerson(context, fighterX, fighterY, fighterY - fighterTop, fighter, { pose: 'strikes' });
	ellipse(context, clockX, clockY, 8, 8, '#a88838');
	ellipse(context, clockX, clockY, 6, 6, '#e8e8d8');
	for (const [left, low] of [[26, 47], [41, 50]]) {
		face(context, left, left + 12, low, low + 11, backZ, '#2a1a10');
		face(context, left + 1.5, left + 10.5, low + 1.5, low + 9.5, backZ, '#a89878');
		face(context, left + 4, left + 8, low + 1.5, low + 7, backZ, '#4a3a2a');
	}

	ellipse(context, dartX, dartY, 12, 13, '#2a1a10');
	ellipse(context, dartX, dartY, 10, 11, '#e0d8c8');
	ellipse(context, dartX, dartY, 7, 8, '#1a1a1a');
	ellipse(context, dartX, dartY, 4, 5, '#2a7a3a');
	rect(context, dartX - 1, dartY - 1, 2, 2, '#c02020');
	rect(context, dartX + 3, dartY - 4, 1, 5, '#f0e040');
	face(context, 234, 256, 56, 58, backZ, '#5a3420');
	face(context, 237, 246, 26, 56, backZ, '#3a4a3a');
	face(context, 237, 239, 26, 56, backZ, '#56685a');
	face(context, 248, 255, 30, 56, backZ, '#6a5a4a');
	face(context, 246, 257, 58, 61, backZ, '#2a2a2a');
	face(context, 248, 255, 61, 65, backZ, '#2a2a2a');
}

//the barman's shelf: a cabinet with a mirror over it, lit by the neon above, three rows of bottles with their labels, and at the
//very end the dusty one, hung with a cobweb
function paintShelf(context) {
	const [left, right, low, high] = shelf;
	paintBox(context, view, cabinet, { top: '#6a4428', side: '#2e1a10', front: '#3e2616' });
	for (let panel = cabinet.left + 3; panel < cabinet.right - 10; panel += 19)
		face(context, panel, panel + 16, 3, 19, cabinet.near, fade('#160806', 0.3));

	face(context, left - 2, right + 2, low - 2, high + 2, backZ, '#2e1a10');
	face(context, left - 2, right + 2, high + 1.2, high + 2, backZ, '#b07050');
	paintShaded(context, view.facing(left, right, low, high, backZ), ['#d8a8c8', '#8a7898', '#4a4058', '#3a3048'], 10);
	glow(context, ...back(-147, 64).map(Math.round), 50, 8, '#ffd0e8', 0.4, 12);
	bottles.forEach((color, i) => {
		for (const [board, tall] of [[low, 10], [low + 13, 10], [low + 26, 11]]) {
			const from = left + 6 + i * 18 + (board - low) / 13 * 2;
			face(context, left, right, board - 1.4, board, backZ, '#4a2c18');
			face(context, left, right, board - 0.5, board, backZ, '#b07a50');
			face(context, from, from + 6, board, board + tall * 0.7, backZ - 3, color);
			face(context, from + 2, from + 4, board + tall * 0.7, board + tall, backZ - 3, color);
			face(context, from + 4, from + 6, board, board + tall * 0.7, backZ - 3, fade('#100810', 0.35));
			face(context, from, from + 1.2, board, board + tall * 0.7, backZ - 3, fade('#ffe0f0', 0.45));
			if (i < 5) {
				face(context, from, from + 6, board + 2, board + 5.4, backZ - 3, '#f0e8d0');
				face(context, from + 1, from + 5, board + 3.2, board + 4.2, backZ - 3, ['#c02020', '#2a4a9a', '#c8a848', '#2a7a3a', '#1a1a1a'][i]);
			}
		}
	});
	track(context, [back(right - 12, high), back(right - 2, high - 9), back(right - 12, high - 4), back(right - 2, high - 9), back(right, high - 2)],
		fade('#e8e8e8', 0.6), 1);
}

//the counter with its panels, brass rail and taps, a bowl of peanuts and an ashtray, and the stools in front of it
function paintCounter(context) {
	const { left, right, high, far, near } = counter;
	paintBox(context, view, counter, { top: '#94604a', side: '#2e1a10', front: '#4a2c1c' });
	lay(context, left, right, high + 0.1, far, far - 3, fade('#ffa0c8', 0.2));
	for (let panel = left + 4; panel < right - 12; panel += 21) {
		face(context, panel, panel + 17, 6, 20, near, fade('#160806', 0.3));
		face(context, panel, panel + 17, 19.2, 20, near, fade('#160806', 0.4));
		face(context, panel, panel + 17, 6, 6.8, near, fade('#d88a70', 0.2));
	}

	face(context, left, right, 0, 9, near, fade('#160806', 0.25));
	face(context, left, right, 3.6, 5.2, near - 2, '#a88a40');
	face(context, left, right, 4.6, 5.2, near - 2, '#e0c060');
	face(context, left, right, high - 0.8, high, near, '#d89078');
	for (const tap of [-114, -108]) {
		paintBox(context, view, { left: tap, right: tap + 2.4, low: high, high: high + 11, far: 275, near: 272.6 },
			{ top: '#f0d878', side: '#8a6a28', front: '#c8a848' });
		face(context, tap - 0.6, tap + 3, high + 11, high + 14, 272.6, tap < -110 ? '#2a2a2a' : '#c02020');
	}

	paintBox(context, view, { left: -117, right: -102, low: high, high: high + 1.6, far: 277, near: 270 }, { top: '#b0b0b8', front: '#6a6a72' });
	paintBox(context, view, { left: -90, right: -82, low: high, high: high + 3, far: 276, near: 270 }, { top: '#c8a060', side: '#a8a090', front: '#e8e0d0' });
	paintBox(context, view, { left: -182, right: -175, low: high, high: high + 1.4, far: 275, near: 270 }, { top: '#d8c8b0', front: '#8a8a90' });
	for (const right of stools) {
		lay(context, right - 5, right + 5, 0.3, stoolZ + 5, stoolZ - 5, '#5a5460');
		face(context, right - 1, right + 1, 0, 9.5, stoolZ, '#5a5460');
		face(context, right, right + 1, 0, 9.5, stoolZ, '#9a8a98');
		face(context, right - 4, right + 4, 5, 6, stoolZ, '#9a8a98');
		paintBox(context, view, { left: right - 5.5, right: right + 5.5, low: 9.5, high: 12, far: stoolZ + 5.5, near: stoolZ - 5.5 },
			{ top: '#c84860', side: '#4a1018', front: '#6a1826' });
	}
}

//a table on its foot, with a check cloth, a candle in a bottle, an ashtray and the glasses of those who sit at it
function paintTable(context, table) {
	const { left, right, far, near } = table,
		middle = (left + right) / 2,
		depth = (far + near) / 2;

	paintBox(context, view, { left: middle - 8, right: middle + 8, high: 1.5, far: depth + 8, near: depth - 8 },
		{ top: '#3e2616', side: '#1e1008', front: '#2e1a0e' });

	paintBox(context, view, { left: middle - 2, right: middle + 2, high: 21, far: depth + 2, near: depth - 2 }, { side: '#1e1008', front: '#3e2616' });
	paintBox(context, view, { left, right, low: 21, high: 23, far, near }, { top: '#7a4a2a', side: '#2e1a0e', front: '#3e2616' });
	lay(context, left + 3, right - 3, 23.1, far - 3, near + 3, '#e8d8c0');
	for (let check = left + 3; check < right - 5; check += 6)
		lay(context, check, check + 3, 23.2, far - 3, near + 3, fade('#b81c1c', 0.8));

	for (let check = near + 3; check < far - 5; check += 6)
		lay(context, left + 3, right - 3, 23.2, check + 3, check, fade('#b81c1c', 0.45));

	glow(context, ...view.spot(middle, 24, depth).map(Math.round), 22, 6, '#f8c070', 0.35, 12);
	paintBox(context, view, candle(table), { top: '#5a9a6a', side: '#123420', front: '#1e4a2e' });
	face(context, middle - 0.8, middle + 0.8, 31, 35, depth, '#f8f0d8');
	lay(context, middle + 6, middle + 11, 23.3, depth - 3, depth - 7, '#8a8a90');
	table.glasses.forEach(place => paintGlassOf(context, place));
}

//a glass of beer with its head of foam
function paintGlassOf(context, place, size) {
	const { left, right, low, high, near } = glass(place, size);
	paintBox(context, view, glass(place, size), { top: '#f8f0e0', side: '#8a5a10', front: '#d09020' });
	face(context, left, right, high - (high - low) / 5, high + 0.6, near, '#f8f0e0');
	face(context, left, left + (right - left) / 5, low, high - (high - low) / 5, near, '#f0c860');
}

//a chair with its legs, seat and back
function paintChair(context, chair) {
	const [right, away] = chair,
		colors = { top: '#6a4428', side: '#2e1a0e', front: '#3e2616' };

	for (const [legX, legZ] of [[-7, 7], [5.4, 7], [-7, -5.4], [5.4, -5.4]])
		paintBox(context, view, { left: right + legX, right: right + legX + 1.6, high: 11, far: away + legZ, near: away + legZ - 1.6 }, colors);

	paintBox(context, view, { left: right - 7, right: right + 7, low: 11, high: 13, far: away + 7, near: away - 7 }, colors);
	paintBox(context, view, { ...chairBack(chair), low: 13, high: 29 }, { top: '#8a5a38', side: '#3e2616', front: '#5a3820' });
}

//the tables down the room with their chairs
function paintSeats(context) {
	chairs.forEach(chair => paintChair(context, chair));
	tables.forEach(table => paintTable(context, table));
}

//the jukebox in the corner by the door
function paintJukebox(context) {
	const { left, right, high, near } = jukebox;
	glow(context, ...view.spot(272, 30, near).map(Math.round), 30, 36, '#f8c890', 0.25, 12);
	paintBox(context, view, jukebox, { top: '#8a3e26', side: '#2a120a', front: '#4a1e12' });
	paintShaded(context, view.facing(left, right, 0, high, near), ['#6a2e1c', '#4a1e12', '#2a120a'], 8);
	face(context, left, right, high - 4, high, near, '#b89440');
	face(context, left, right, high - 1, high, near, '#f0d070');
	face(context, left + 3, right - 3, 24, 38, near, '#f0e0a0');
	face(context, left + 3, right - 3, 4, 20, near, '#2a1008');
	for (let grille = 5.5; grille < 19; grille += 3.4)
		face(context, left + 5, right - 5, grille, grille + 1.2, near, '#a88838');
}

//nearest to the camera: the end of a table with its check cloth, a candle burning in a bottle, two glasses of beer and an ashtray
function paintNear(context) {
	const { left, right, high, far, near } = nearTable;
	paintBox(context, view, { ...nearTable, low: 0 }, { top: '#e8d8c0', side: '#8a7460', front: '#c8b8a0' });
	for (let check = left; check < right - 4; check += 12)
		lay(context, check, check + 6, high + 0.1, far, near, fade('#b81c1c', 0.8));

	for (let check = near; check < far - 4; check += 12)
		lay(context, left, right, high + 0.1, check + 6, check, fade('#b81c1c', 0.45));

	polygon(context, view.along(left, high - 9, high, far, near), fade('#b81c1c', 0.3));
	glow(context, ...view.spot(95, high + 2, 128).map(Math.round), 46, 12, '#f8c070', 0.4, 12);
	paintBox(context, view, nearCandle, { top: '#5a9a6a', side: '#123420', front: '#1e4a2e' });
	face(context, 92.5, 93.7, high, high + 12, 125.5, '#5a9a6a');
	face(context, nearWick.left, nearWick.right, nearWick.low, nearWick.high - 5, 128, '#f8f0d8');
	face(context, 94.5, 95.5, nearWick.high - 5, nearWick.high - 3.4, 128, '#f8d040');
	glow(context, ...view.spot(95, nearWick.high - 4, 128).map(Math.round), 16, 14, '#f8c060', 0.35, 12);
	nearGlasses.forEach(place => paintGlassOf(context, place, 2.4));
	paintBox(context, view, { left: 100, right: 108, low: high, high: high + 1.4, far: 119, near: 112 }, { top: '#d8c8b0', front: '#8a8a90' });
}

//brass lamps hang over the tables, their shades lit from inside
function paintLamps(context) {
	for (const [right, away, up] of [[20, 294, 60], [130, 292, 60], [-20, 210, 62]]) {
		const [x, y] = view.spot(right, up, away).map(Math.round),
			size = view.scale(away, right);

		glow(context, x, y + 6, 26 * size, 18 * size, '#f8e0a0', 0.3, 12);
		rect(context, x, 0, 1, y - Math.round(7 * size), '#1a1a14');
		polygon(context, [x - 7 * size, y, x - 3 * size, y - 7 * size, x + 3 * size + 1, y - 7 * size, x + 7 * size + 1, y], '#a8802c');
		polygon(context, [x, y, x + size, y - 7 * size, x + 3 * size + 1, y - 7 * size, x + 7 * size + 1, y], '#d8b048');
		rect(context, Math.round(x - 7 * size), y, Math.round(14 * size) + 1, 2, '#fff4c0');
	}
}

//the neon buzzes and now and then drops out, the candles burn, the jukebox runs its lights, the fan turns and smoke hangs under it
function paintLife(context, time) {
	const spin = time / 400,
		[fanX, fanY] = view.spot(70, 78, 250).map(Math.round),
		[smokeX, smokeY] = view.spot(20, 44, 294).map(Math.round),
		buzz = time % 5200 < 160 ? 0.04 : 0.2;

	glow(context, ...back(-150, 76).map(Math.round), 70, 22, '#ff60c0', buzz, 12);
	rect(context, fanX, 0, 1, fanY, '#1a1a1a');
	for (const turn of [0, Math.PI / 2]) {
		const dx = Math.cos(spin + turn) * 26,
			dy = Math.sin(spin + turn) * 6;

		track(context, [[fanX - dx, fanY - dy], [fanX + dx, fanY + dy]], '#4a3a2a', 2);
	}

	for (const { left, right, far, near } of tables) {
		const [flameX, flameY] = view.spot((left + right) / 2, 37, (far + near) / 2).map(Math.round);
		rect(context, flameX - 1, flameY - (Math.floor(time / 140 + left) % 2), 2, 3, '#f8d040');
		glow(context, flameX, flameY + 1, 14, 12, '#f8c060', 0.3);
	}

	face(context, jukebox.left + 3, jukebox.right - 3, 24, 38, jukebox.near, ['#f0e0a0', '#f0a0c0', '#a0e0f0', '#c0f0a0'][Math.floor(time / 700) % 4]);
	for (let puff = 0; puff < 3; puff++) {
		const age = (time / 5000 + puff / 3) % 1;
		rect(context, Math.round(smokeX + age * 40 + Math.sin(age * 9) * 4), Math.round(smokeY - age * 26), 8, 1, fade('#e8e0e8', 0.25 * (1 - age)));
	}
}
