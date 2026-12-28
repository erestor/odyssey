import { ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { moment } from '../moments.js';
import { paintPerson, strolled } from '../people.js';
import { stoops } from '../poses.js';
import { area, boxFaces, camera, paintBox, paintInFront, paintShaded, paintShadows, partPainter, smallLettering } from '../view.js';

//a New York prison cell: bread with a file baked in, and bars that lead to the guard room
//the cell is two and a half metres wide and three deep, and seen from inside by a camera that stands a step from its near wall and is
//turned a little to the right: the wall with the window is ahead, the wall with the bunk runs past on the left and the bars on the right,
//and behind the bars is the corridor with the door of the guard room. A place in the cell is given as for camera in view.js, and what
//stands in it as boxes.
const view = camera([185, 40], 72, 135, 0.25),
	backZ = 115, //how far away the wall with the window is
	leftX = -25, //how far to the left the wall of the cell is
	barsX = 50, //and how far to the right its bars
	nearZ = 25, //where the wall behind the camera is
	ceiling = 80,
	dado = 34, //up to here the walls are green
	back = (right, up = 0) => view.spot(right, up, backZ),
	side = (away, up = 0) => view.spot(barsX, up, away),
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	stand = (right, away, dir) => ({ x: place(right, away)[0], y: place(right, away)[1], dir }),
	face = (context, from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color),
	lay = (context, left, right, up, far, near, color) => polygon(context, view.flat(left, right, up, far, near), color),
	grille = (context, low, high, far, near, color) => polygon(context, view.along(barsX, low, high, far, near), color),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	//what stands in the cell
	bunk = { left: leftX, right: -3, low: 13, high: 16, far: backZ, near: 58 },
	toilet = { left: 16, right: 31, high: 15, far: backZ, near: 101 },
	basin = { left: 35, right: 48, low: 27, high: 33, far: backZ, near: 105 },
	pane = { left: -7, right: 23, low: 50, high: 70 },
	hole = 4, //where the rat has gnawed through the wall
	drip = 11.5, //and where the pipe drips
	bulb = [31, 78],
	loaf = place(43, 80),
	filed = [224, 91], //where the file bites into the bar
	//the bars: one every barGap, and the door between two of them
	barGap = 5,
	door = { far: 90, near: 60, high: 57 },
	//the corridor behind them, with the door of the guard room in the wall at its end
	corridor = { right: 110, end: 121 },
	guardDoor = { left: 70, right: 94, high: 62 },
	//nearest to the camera: a stool with a tin mug
	stool = { left: 32, right: 48, low: 13, high: 16, far: 54, near: 40 },
	mug = { left: 38, right: 42, low: 16, high: 21.5, far: 50, near: 46 },
	//the guard who brings the dinner: from the guard room to the bars, down with the loaf, and back
	jailer = { coat: '#2a3a6a', pants: '#1e2a4e', top: 'uniform', trim: '#c8a848', cap: '#1a2a4a', poses: { stoops } },
	comeTime = 1500,
	slideTime = 500,
	bendTime = 1000,
	dinnerTime = 2 * comeTime + bendTime,
	filingTime = 6500,
	dinner = moment(),
	filing = moment();

//the game in which the dinner is still to come; loading a save finds the bread in the cell
let hungry = null;

export default {
	name: 'rooms.prisonCell',
	music: 'tension',
	background: paintBackground,
	walkArea: [...place(6, 106), ...place(12, 106), ...place(12, 98), ...place(42, 98), ...place(42, 64), ...place(6, 72)],
	scaling: { top: 131, topScale: 1.19, bottom: 176, bottomScale: 1.56, depth: 1.9 },
	entries: {
		arrest: stand(36, 78, 'W')
	},
	beforeEnter: g => {
		hungry = g.state;
	},
	onEnter: async (g, { entry }) => {
		if (entry !== 'arrest') {
			hungry = null;
			return;
		}

		await g.cutscene(async () => {
			g.sound('cellDoor');
			await g.narrate('prisonCell.doorSlamsKeyTurnsSteps'); //The door slams. The key turns. The steps fade towards the guard room.
			dinner.start(g);
			await g.wait(comeTime);
			hungry = null;
			g.player.dir = 'E';
			await g.narrate('prisonCell.guardSlidesLoafOfBread', dinnerTime - comeTime); //A guard slides a loaf of bread through the bars. "Dinner."
			await g.say('prisonCell.breadInNewYorkThey'); //Bread. In New York. They could have made it a bagel, at least.
		});
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'bread',
			name: 'prisonCell.bread',
			x: loaf[0] - 10,
			y: loaf[1] - 8,
			width: 20,
			height: 10,
			baseline: loaf[1] + 1,
			visible: g => !g.flag('brokeBread') && hungry !== g.state,
			draw: (context, time, g) => {
				const slid = dinner.since(g) - comeTime,
					left = slid < 0 ? 1 : Math.min(1, slid / slideTime),
					[fromX, fromY] = place(barsX + 2, 80),
					x = Math.round(loaf[0] + (fromX - loaf[0]) * (1 - left) ** 2),
					y = Math.round(loaf[1] + (fromY - loaf[1]) * (1 - left) ** 2);

				ellipse(context, x, y - 3, 9, 4, '#c89050');
				rect(context, x - 6, y - 6, 12, 1, '#e0b070');
				for (let cut = x - 5; cut < x + 6; cut += 4)
					rect(context, cut, y - 5, 1, 3, '#a87030');

			},
			walkTo: stand(29, 82, 'E'),
			look: g => g.say('prisonCell.prisonBreadHeavierThanBread'), //Prison bread. Heavier than bread should be.
			interact: breakBread
		},
		{
			id: 'bars',
			name: 'prisonCell.bars',
			polygon: [...back(barsX, ceiling).map(Math.round), 320, 12, 320, 200, ...place(barsX, 50), ...place(barsX, backZ)],
			walkTo: stand(42, 86, 'E'),
			look: g => g.say('prisonCell.barsBehindThemGuardRoom'), //Bars. Behind them, the guard room. From the guard room, snoring.
			interact: g => g.say('prisonCell.solidNewYorkSteelBare'), //Solid New York steel. Bare hands won't do it.
			useItem: {
				file: fileBars
			}
		},
		{
			id: 'window',
			name: 'prisonCell.window',
			...area(back, pane.left, pane.right, pane.low, pane.high),
			look: g => g.say('prisonCell.windowBarredAndTooHigh'), //A window, barred and too high. Somewhere out there is Kennedy. And a taxi, I hope.
			interact: g => g.say('prisonCell.tooHighAndBarred') //Too high. And barred. And in New York.
		},
		{
			id: 'bunk',
			name: 'prisonCell.bunk',
			polygon: [...back(bunk.left, 24), ...back(bunk.right, 24), ...view.spot(bunk.right, 20, bunk.near),
				...view.spot(bunk.right, bunk.low, bunk.near), ...view.spot(bunk.left, bunk.low, bunk.near)].map(Math.round),
			look: g => g.say('prisonCell.bunkImNotStayingLong') //A bunk. I'm not staying long enough to need it.
		},
		{
			id: 'rat',
			name: 'prisonCell.rat',
			polygon: [...back(-22, 7), ...back(hole + 6, 7), ...back(hole + 6, -2), ...back(-22, -2)].map(Math.round),
			baseline: 100,
			draw: paintRat,
			look: g => g.say('prisonCell.newYorkRatBigger'), //A New York rat. Bigger than the Prague ones, and it knows it.
			interact: g => g.say('prisonCell.itLooksAtMeLike') //It looks at me like I'm the new one here. I am.
		},
		{
			id: 'jailer',
			baseline: 3,
			visible: g => dinner.since(g) >= 0 && dinner.since(g) < dinnerTime,
			draw: (context, time, g) => paintJailer(context, dinner.since(g))
		},
		{
			//the bars again, in front of him
			id: 'jailerBars',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 4,
			visible: g => dinner.since(g) >= 0 && dinner.since(g) < dinnerTime,
			picture: (context, width, height) => paintInFront(context, width, height, barShapes(), paintBackground)
		},
		{
			id: 'filing',
			baseline: 1001,
			visible: g => filing.since(g) >= 0,
			draw: (context, time, g) => paintFiling(context, filing.since(g))
		},
		{
			//the stool stands in front of everybody
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, stoolBoxes().flatMap(faces), paintBackground)
		}
	]
};

async function breakBread(g) {
	g.sound('breakBread');
	g.setFlag('brokeBread');
	g.give('file');
	await g.narrate('prisonCell.marinelBreaksBreadSomethingClinks'); //Marinel breaks the bread. Something clinks inside.
	await g.say('prisonCell.fileSomebodyInThisPrison'); //A file! Somebody in this prison has seen the old films too.
}

async function fileBars(g) {
	await g.cutscene(async () => {
		g.take('file');
		g.sound('filing');
		g.pose('files');
		filing.start(g);
		const caption = g.narrate('prisonCell.marinelFilesThroughBars', filingTime); //Marinel files through the bars. It takes most of the night. From the guard room, nothing but snoring.
		await g.wait(filingTime / 2);
		g.sound('filing');
		await caption;
	});
	await g.goTo('guardRoom', 'cell');
	filing.stop();
}

//the guard walks along the corridor, bends down at the bars and goes back
function paintJailer(context, since) {
	const back = since > comeTime + bendTime,
		gone = back ? (dinnerTime - since) / comeTime : since / comeTime,
		walks = since < comeTime || back,
		near = Math.min(1, gone),
		right = 76 - 12 * near,
		away = 112 - 32 * near,
		[x, y] = place(right, away);

	paintPerson(context, x, y, 56 * view.scale(away, right), jailer,
		{ dir: back ? 'N' : walks ? 'S' : 'W', walk: walks ? strolled(since) : null, pose: walks ? null : 'stoops', tint: fade('#101018', 0.25) });
}

//the bars and their rails as shapes
function barShapes() {
	const shapes = [2, 38, 75].map(up => view.along(barsX, up, up + 3, backZ, nearZ));
	shapes.push(view.along(barsX, door.high, door.high + 3, door.far, door.near), view.along(barsX, 25, 36, door.near + 7, door.near + 1));
	for (let away = backZ; away > nearZ; away -= barGap) {
		const [x, foot] = side(away).map(Math.round),
			top = Math.round(side(away, ceiling)[1]),
			right = x + barWidth(away);

		shapes.push([x, top, right, top, right, foot, x, foot]);
	}

	return shapes;
}

function barWidth(away) {
	return Math.max(1, Math.round(view.scale(away, barsX) * 1.1)) + (away === backZ || away === door.far || away === door.near ? 2 : 0);
}

//sparks fly from the file, and the night falls and passes
function paintFiling(context, since) {
	const night = Math.min(1, since / (filingTime * 0.6)),
		[x, y] = filed;

	rect(context, 0, 0, 320, 200, fade('#04041c', 0.62 * night));
	glow(context, x, y, 9, 8, '#ffd070', 0.3 + Math.sin(since / 40) * 0.12);
	for (let spark = 0; spark < 7; spark++) {
		const age = (since / 420 + spark / 7) % 1,
			spread = Math.sin(spark * 2.4) * 11 - 3;

		rect(context, Math.round(x + spread * age), Math.round(y - 5 * age + 22 * age * age), 1, 1,
			age < 0.4 ? '#fff8d0' : age < 0.75 ? '#f8b040' : '#b04818');
	}
}

//the rat runs along the wall under the bunk to its hole and back, and stops to sniff at the crumbs
function paintRat(context, time) {
	const step = Math.floor(time / 40) % 160,
		right = -22 + (step < 50 ? step : step < 80 ? 50 : step < 130 ? 130 - step : 0) * 0.5,
		forth = step < 80,
		sniff = step % 80 >= 50 && Math.floor(time / 160) % 2 ? 1 : 0,
		[x, y] = view.spot(right, 0, backZ - 2).map(Math.round),
		part = partPainter(context, x, y, forth ? 1 : -1, 1.15);

	part(-6, 5, 12, 5, '#4a4a4a');
	part(-4, 6, 8, 1, '#5a5a5a');
	part(5, 5 + sniff, 4, 3, '#5a5a5a');
	part(9, 4 + sniff, 1, 1, '#d89090');
	part(4, 7 + sniff, 2, 2, '#8a6a6a');
	part(7, 5 + sniff, 1, 1, '#101010');
	part(-11, 2, 5, 1, '#b08080');
	part(-15, 3, 4, 1, '#b08080');
	part(-17, 4, 2, 1, '#b08080');
}

//the stool with its legs and the mug with its handle, as boxes
function stoolBoxes() {
	const legs = [[stool.left + 1, stool.far - 3.5], [stool.right - 3.5, stool.far - 3.5], [stool.left + 1, stool.near + 1],
		[stool.right - 3.5, stool.near + 1]];

	return [...legs.map(([right, away]) => ({ left: right, right: right + 2.5, high: stool.low, far: away + 2.5, near: away })), stool, mug,
		{ left: mug.right, right: mug.right + 1.6, low: 17.5, high: 20.5, far: 48.5, near: 47.5 }];
}

//the bulb in the middle of the cell lights it warmly, and the last daylight comes in through the window
function paintBackground(context, width, height) {
	rect(context, 0, 0, width, height, '#38383e');
	paintFloor(context, width, height);
	paintLeftWall(context);
	paintCorridor(context);
	paintWalls(context);
	paintWindow(context);
	paintScratches(context);
	paintBunk(context, width, height);
	paintFittings(context, width, height);
	paintOnFloor(context);
	paintBars(context);
	paintStool(context, width, height);
	finish(context, width, height, { light: '#f8e0b0', shade: '#14141c', tone: 0.2, vignette: 0.3, colors: 192 });
}

//cracked concrete, lighter under the bulb
function paintFloor(context, width, height) {
	paintShaded(context, [...back(leftX), ...back(barsX), ...side(nearZ), ...view.spot(leftX, 0, 28)],
		['#4c4c52', '#5a5a60', '#66666a', '#5e5e62'], 12);
	speckle(context, 0, 118, width, height - 118, '#74747a', 320, 51);
	speckle(context, 0, 118, width, height - 118, '#404046', 320, 52);
	for (const crack of [[[0, 97], [9, 92], [14, 97], [23, 85], [27, 74]], [[35, 54], [39, 67], [33, 76], [41, 90], [46, 104]],
		[[33, 76], [22, 79]], [[23, 85], [33, 89]], [[8, 66], [14, 58], [12, 50]]])
		track(context, crack.map(([right, away]) => place(right, away)), '#34343a', 1);

}

//the wall on the left is seen from very close along it
function paintLeftWall(context) {
	const wall = (low, high, far, near) => view.along(leftX, low, high, far, near),
		edge = 28; //where the wall has left the screen

	paintShaded(context, wall(dado, ceiling, backZ, edge), ['#625e52', '#6e6a5e', '#666256'], 6);
	paintShaded(context, wall(0, dado, backZ, edge), ['#425046', '#38463c'], 4);
	polygon(context, wall(dado, dado + 1.2, backZ, edge), '#2c3c32');
	for (let row = 1; row < 18; row++) {
		track(context, [view.spot(leftX, row * 4.5, backZ), view.spot(leftX, row * 4.5, edge)], fade('#2a2a2a', 0.2), 1);
		for (let away = backZ - row % 2 * 6; away > edge; away -= 12)
			polygon(context, wall(row * 4.5 - 4.5, row * 4.5, away, away - 0.8), fade('#2a2a2a', 0.14));
	}

	polygon(context, wall(44, 57, 100, 88), '#6a5a50');
	polygon(context, wall(38, 47, 76, 68), '#6a5a50');
	polygon(context, wall(60, 68, 70, 62), '#6a5a50');
	polygon(context, wall(0, ceiling, backZ, backZ - 9), fade('#14141c', 0.18));
}

//painted brick, green below and cream above, peeling and damp, with a pipe along it
function paintWalls(context) {
	paintShaded(context, view.facing(leftX, barsX, dado, ceiling, backZ), ['#7e7a6a', '#928e7e', '#8c8878'], 8);
	paintShaded(context, view.facing(leftX, barsX, 0, dado, backZ), ['#54645a', '#48584c'], 4);
	face(context, leftX, barsX, dado, dado + 1.2, backZ, '#34443a');
	for (let row = 1; row < 18; row++) {
		track(context, [back(leftX, row * 4.5), back(barsX, row * 4.5)], fade('#2a2a2a', 0.2), 1);
		for (let right = leftX + row % 2 * 6; right < barsX; right += 12)
			face(context, right, right + 0.8, row * 4.5 - 4.5, row * 4.5, backZ, fade('#2a2a2a', 0.14));
	}

	//where the paint has come off, and where the damp comes through
	for (const [right, up, wide, tall] of [[-22, 58, 8, 7], [36, 65, 9, 5], [44, 8, 5, 9], [8, 21, 5, 7], [-13, 27, 6, 4]]) {
		polygon(context, view.facing(right, right + wide, up, up + tall, backZ), '#7a6a5c', '#6a5a50', 0.4);
		face(context, right + 1.5, right + wide - 2, up - 1.5, up, backZ, '#7a6a5c');
		face(context, right, right + wide, up + tall - 0.8, up + tall, backZ, fade('#d8d0c0', 0.4));
	}

	for (const [right, tall] of [[drip - 1, 40], [drip + 1.5, 22], [-19, 18], [46, 28]])
		face(context, right, right + 2, 73 - tall, 73, backZ, fade('#2a3a30', 0.3));

	face(context, leftX, barsX, 73, 77, backZ, '#5a4a3a');
	face(context, leftX, barsX, 76, 77, backZ, '#7a6a5a');
	for (let right = leftX + 10; right < barsX; right += 30)
		face(context, right, right + 3, 71.5, 78.5, backZ, '#3a3a3a');

	//the corners are darker
	face(context, barsX - 12, barsX, 0, ceiling, backZ, fade('#14141c', 0.18));
	face(context, leftX, leftX + 8, 0, ceiling, backZ, fade('#14141c', 0.18));
}

//the window, barred and too high, with a fire escape and the last of the daylight behind it
function paintWindow(context) {
	const { left, right, low, high } = pane,
		[x, y] = back((left + right) / 2, (low + high) / 2);

	face(context, left - 3, right + 3, low - 3, high + 3, backZ, '#3a3a40');
	face(context, left, right, low, high, backZ, '#5a78a8');
	face(context, left, right, low, low + 10, backZ, '#7a8cb0');
	face(context, left, left + 8, low, high - 3, backZ, '#3a3448');
	face(context, left + 8, left + 13, low, low + 6, backZ, '#463e52');
	for (const [across, up] of [[2, 6], [5, 6], [2, 11], [5, 14]])
		face(context, left + across, left + across + 1.2, low + up, low + up + 1.6, backZ, '#f8d890');

	for (const up of [low + 3, low + 9, low + 15])
		track(context, [back(left + 11, up), back(right, up)], '#1a1a20', 1);

	track(context, [back(left + 13, low + 3), back(right - 4, low + 9)], '#1a1a20', 1);
	track(context, [back(right - 4, low + 9), back(left + 13, low + 15)], '#1a1a20', 1);
	face(context, right - 2.5, right - 1.5, low, high, backZ, '#1a1a20');
	for (let bar = left + 3; bar < right; bar += 6) {
		face(context, bar, bar + 1.8, low, high, backZ, '#2a2a2a');
		face(context, bar, bar + 0.8, low, high, backZ, '#4a4a4a');
	}

	face(context, left - 3, right + 3, low - 5, low - 3, backZ, '#a8a494');
	glow(context, Math.round(x), Math.round(y), 30, 24, '#a8c0e8', 0.22);
}

//what the guests before him left on the wall
function paintScratches(context) {
	const scratch = fade('#d8d4c4', 0.45);
	for (let mark = 0; mark < 23; mark++) {
		const right = -21 + mark * 1.3 + Math.floor(mark / 5) * 1.6;
		if (mark % 5 === 4)
			track(context, [back(right - 6, 37), back(right - 0.5, 43.5)], scratch, 1);
		else
			face(context, right, right + 0.8, 37, 43.5, backZ, scratch);
	}

	for (const [row, words] of ['KILROY', 'WAS HERE'].entries()) {
		for (const [index, letter] of [...words].entries())
			smallLettering(context, letter, ...back(19 + index * 3.4, 46 - row * 6).map(Math.round), fade('#2a2a2a', 0.7));
	}

	for (let day = 0; day < 20; day++) {
		const [x, y] = back(37 + day % 5 * 2.7, 62 - Math.floor(day / 5) * 4.5).map(Math.round);
		rect(context, x, y, 3, 1, scratch);
		rect(context, x, y, 1, 3, scratch);
		if (day < 13)
			rect(context, x + 1, y + 1, 1, 1, scratch);
	}
}

//an iron bunk on chains along the left wall, with a thin striped mattress, a flat pillow at its head and a grey blanket over its foot
function paintBunk(context, width, height) {
	const { left, right, low, high, near } = bunk,
		top = high + 3,
		fold = 82, //up to here the blanket lies
		inner = (from, to, far, close, color) => polygon(context, view.along(right, from, to, far, close), color);

	paintShadows(context, width, height, [view.flat(left, right + 5, 0, backZ, near - 4), view.along(leftX, 0, low, backZ, near)],
		'#0c0c12', 0.45);
	paintBox(context, view, bunk, { top: '#3a3a40', side: '#2a2a2e', front: '#222226' });
	inner(high - 1, high, backZ, near, '#5a5a62');
	paintBox(context, view, { ...bunk, low: high, high: top }, { top: '#bcb49c', side: '#9c947c', front: '#8a826c' });
	for (const across of [left + 5, left + 11, left + 17])
		track(context, [view.spot(across, top, backZ), view.spot(across, top, near)], '#6a7a9a', 1);

	for (let stripe = backZ - 3; stripe > fold; stripe -= 6)
		inner(high, top, stripe, stripe - 1, '#6a7a9a');

	paintBox(context, view, { left: left + 3, right: right - 2, low: top, high: top + 3.5, far: backZ - 3, near: backZ - 16 },
		{ top: '#e0d8c8', side: '#b8b0a0', front: '#a8a090' });
	//the blanket lies over the foot of the bunk and hangs down over its side and its end
	lay(context, left, right, top + 0.6, fold, near, '#7c7c84');
	lay(context, left, right, top + 0.6, fold, fold - 3, '#94949c');
	inner(low - 3, top + 0.6, fold, near, '#64646c');
	inner(low, low + 2, fold, near, '#8a4a40');
	inner(low - 3, top + 0.6, fold, fold - 1, '#7c7c84');
	face(context, left, right, low - 3, top + 0.6, near, '#54545c');
	face(context, left, right, low, low + 2, near, '#7a3a30');
	for (const chain of [backZ - 4, near + 4]) {
		const [x, y] = view.spot(leftX, 50, chain).map(Math.round);
		track(context, [[x, y], view.spot(right - 0.5, high, chain)], '#2a2a2e', 1);
		rect(context, x - 1, y - 2, 3, 3, '#4a4a50');
	}
}

//a steel toilet and a basin with a tin cup in the corner by the bars, the hole of the rat and the bulb on its cord
function paintFittings(context, width, height) {
	const steel = { top: '#b8bcc4', side: '#6a6e76', front: '#8a8e96' },
		[bowlX, bowlY] = view.spot((toilet.left + toilet.right) / 2, toilet.high, backZ - 8).map(Math.round),
		[cupX, cupY] = view.spot(basin.left + 2, basin.high, backZ - 6).map(Math.round),
		[bulbX, bulbY] = view.spot(bulb[0], 64, bulb[1]).map(Math.round),
		cordY = Math.round(view.spot(bulb[0], ceiling, bulb[1])[1]),
		tap = (basin.left + basin.right) / 2;

	paintShadows(context, width, height, [view.flat(toilet.left - 2, toilet.right + 3, 0, backZ, toilet.near - 3),
		view.facing(basin.left - 1, basin.right + 1, basin.low - 9, basin.low, backZ)], '#0c0c12', 0.4);
	face(context, toilet.left + 2, toilet.right - 2, toilet.high, 31, backZ, '#8a8e96');
	face(context, toilet.left + 2, toilet.right - 2, 30, 31, backZ, '#b8bcc4');
	face(context, tap - 9.5, tap - 7.5, 22, 24, backZ, '#5a5e66');
	paintBox(context, view, toilet, steel);
	ellipse(context, bowlX, bowlY, 6, 2, '#2a2a2e');
	face(context, tap - 0.8, tap + 0.8, 0, basin.low, backZ, '#5a5e66');
	face(context, tap - 0.8, tap + 0.8, basin.high, basin.high + 7, backZ, '#5a5e66');
	face(context, tap - 0.8, tap + 3.5, basin.high + 5.5, basin.high + 7, backZ, '#5a5e66');
	paintBox(context, view, basin, steel);
	lay(context, basin.left + 6, basin.right - 2, basin.high, backZ - 3, basin.near + 2, '#5a5e66');
	rect(context, cupX, cupY - 5, 4, 5, '#c0c4cc');
	rect(context, cupX, cupY - 5, 4, 1, '#70747c');
	rect(context, cupX - 1, cupY - 4, 1, 2, '#c0c4cc');

	//the hole the rat has gnawed
	face(context, hole - 3, hole + 3, 0, 5, backZ, '#101010');
	face(context, hole - 1.8, hole + 1.8, 5, 6.8, backZ, '#101010');
	face(context, hole - 4, hole - 3, 1, 4, backZ, '#2a2a2a');
	face(context, hole + 3, hole + 4, 0, 3, backZ, '#2a2a2a');
	face(context, hole - 1, hole + 1, 6.8, 7.8, backZ, '#7a6a5c');

	rect(context, bulbX, cordY, 1, bulbY - 3 - cordY, '#1a1a1a');
	rect(context, bulbX - 1, cordY, 3, 1, '#1a1a1a');
	rect(context, bulbX - 2, bulbY - 3, 5, 3, '#3a3a40');
}

//the drain, the tin plate of the bread, and crumbs all the way to the rat's hole
function paintOnFloor(context) {
	const [drainX, drainY] = place(24, 62);
	ellipse(context, drainX, drainY, 9, 4, '#2c2c30');
	ellipse(context, drainX, drainY, 7, 3, '#141418');
	for (let x = drainX - 5; x < drainX + 6; x += 2)
		rect(context, x, drainY - 2, 1, 5, '#4a4a50');

	ellipse(context, loaf[0], loaf[1] + 1, 13, 5, '#70747c');
	ellipse(context, loaf[0], loaf[1], 12, 4, '#b0b4bc');
	ellipse(context, loaf[0], loaf[1], 9, 3, '#8a8e96');
	for (let crumb = 1; crumb < 13; crumb++) {
		const [x, y] = place(41 - (41 - hole) * crumb / 13 + crumb % 3 * 1.5, 83 + (backZ - 86) * crumb / 13);
		rect(context, x, y, crumb < 5 ? 2 : 1, 1, '#c89050');
	}
}

//the corridor behind the bars: the same two paints in shadow, a caged lamp, a board of notices, and the lit doorway of the guard room
function paintCorridor(context) {
	const { right, end } = corridor,
		{ left: from, right: to, high } = guardDoor,
		lamp = 82,
		across = (low, up, far, near) => view.along(right, low, up, far, near);

	lay(context, barsX, right, ceiling, end, nearZ, '#26262c');
	paintShaded(context, view.flat(barsX, right, 0, end, nearZ), ['#3a3a40', '#44444a', '#4a4a50'], 8);
	paintShaded(context, across(dado, ceiling, end, nearZ), ['#66625a', '#5e5a4e', '#545046', '#4c483e'], 8, true);
	polygon(context, across(0, dado, end, nearZ), '#36443c');
	polygon(context, across(dado, dado + 1.5, end, nearZ), '#26342c');
	face(context, barsX, right, dado, ceiling, end, '#5e5a4e');
	face(context, barsX, right, 0, dado, end, '#36443c');
	face(context, barsX, right, dado, dado + 1.5, end, '#26342c');

	//the doorway of the guard room and its light on the floor of the corridor
	face(context, from - 2.5, to + 2.5, 0, high + 2.5, end, '#2a2a2e');
	paintShaded(context, view.facing(from, to, 0, high, end), ['#e8c070', '#d0a454', '#b08840'], 6);
	face(context, from, to, 0, 14, end, '#8a6a34');
	face(context, from + 3, to - 3, high + 6, high + 13, end, '#3a6a3a');
	polygon(context, [...view.spot(from, 0, end), ...view.spot(to, 0, end), ...view.spot(to + 4, 0, 76), ...view.spot(from - 16, 0, 76)],
		fade('#f8d890', 0.22));
	glow(context, ...view.spot((from + to) / 2, 30, end).map(Math.round), 30, 34, '#f8d890', 0.45);

	//the lamp in its cage
	polygon(context, across(55, 68, lamp + 5, lamp - 5), '#2a2a2e');
	polygon(context, across(57, 66, lamp + 3, lamp - 3), '#f8e8a0');
	glow(context, ...view.spot(right, 61, lamp).map(Math.round), 24, 28, '#f8e8a0', 0.35);

	//and the notices nobody reads
	polygon(context, across(36, 58, 114, 94), '#b8b0a0');
	polygon(context, across(36, 58, 114, 112.5), '#8a8272');
	for (const up of [41, 46, 51])
		polygon(context, across(up, up + 1.2, 110, 97), '#3a3a3a');
}

//the bars are the cell's right side: round steel with rails, a door with its lock and hinges, and a slot for the food
function paintBars(context) {
	const [keyX, keyY] = side(door.near + 4, 31).map(Math.round);
	for (let away = backZ; away > nearZ; away -= barGap) {
		const [x, foot] = side(away).map(Math.round),
			top = Math.round(side(away, ceiling)[1]),
			wide = barWidth(away);

		rect(context, x, top, wide, foot - top, wide > 1 ? '#2a2a2e' : '#34343a');
		if (wide > 1)
			rect(context, x, top, 1, foot - top, wide > 2 ? '#8a8a94' : '#5e5e66');
	}

	for (const up of [2, 38, 75]) {
		grille(context, up, up + 3, backZ, nearZ, '#2a2a2e');
		grille(context, up + 2.2, up + 3, backZ, nearZ, '#5e5e66');
	}

	grille(context, door.high, door.high + 3, door.far, door.near, '#34343a');
	grille(context, door.high + 2.2, door.high + 3, door.far, door.near, '#6a6a72');
	for (const up of [12, 46])
		grille(context, up, up + 4, door.far + 2.5, door.far - 2.5, '#4a4a52');

	grille(context, 25, 36, door.near + 7, door.near + 1, '#4a4a52');
	grille(context, 35, 36, door.near + 7, door.near + 1, '#8a8a94');
	rect(context, keyX - 1, keyY, 2, 3, '#101010');
	rect(context, keyX, keyY + 3, 1, 3, '#101010');
	grille(context, 6, 17, door.near + 24, door.near + 11, '#2a2a2e');
	grille(context, 8, 15, door.near + 22.5, door.near + 12.5, '#3c3c42');
	grille(context, 16.2, 17, door.near + 24, door.near + 11, '#6a6a72');
}

//a wooden stool by the near wall, with a tin mug and a spoon on it
function paintStool(context, width, height) {
	const boxes = stoolBoxes(),
		handle = boxes[6];

	paintShadows(context, width, height, [view.flat(stool.left - 6, stool.right + 2, 0, stool.far + 2, stool.near - 8)], '#0c0c12', 0.35);
	for (const leg of boxes.slice(0, 4))
		paintBox(context, view, leg, { side: '#5a4028', front: '#7a5a38' });

	paintBox(context, view, stool, { top: '#b88c54', side: '#6a4a2c', front: '#8a6a3c' });
	face(context, stool.left, stool.right, stool.high - 0.7, stool.high, stool.near, '#d0a468');
	for (const away of [45, 49.5])
		track(context, [view.spot(stool.left, stool.high, away), view.spot(stool.right, stool.high, away)], '#8a6a3c', 1);

	lay(context, 34.1, 34.9, stool.high + 0.1, 51, 43, '#c0c4cc');
	lay(context, 33.2, 35.8, stool.high + 0.1, 53.5, 50.5, '#d8dce4');
	paintBox(context, view, handle, { front: '#8a8e96' });
	face(context, handle.left, handle.right - 0.7, handle.low + 0.8, handle.high - 0.8, handle.near, '#b88c54');
	paintBox(context, view, mug, { top: '#4a4e56', side: '#7a7e86', front: '#a8acb4' });
	face(context, mug.left, mug.right, mug.high - 0.6, mug.high, mug.near, '#d8dce4');
	face(context, mug.left + 0.5, mug.left + 1.4, mug.low, mug.high - 0.6, mug.near, '#d8dce4');
	face(context, mug.left, mug.right, mug.low + 1.5, mug.low + 2.1, mug.near, '#7a7e86');
}

//the bulb flickers, the light of the window lies on the floor and creeps, the pipe drips, and a snore drifts down the corridor
function paintLife(context, time) {
	const lit = time % 5300 < 120 || time % 7100 < 60 ? 0.2 : 0.55,
		creep = Math.sin(time / 9000) * 2,
		drop = time % 3200,
		[x, top] = back(drip, 73).map(Math.round),
		floor = Math.round(view.spot(drip, 0, backZ - 2)[1]),
		snore = time % 4200,
		[bulbX, bulbY] = view.spot(bulb[0], 64, bulb[1]).map(Math.round),
		[snoreX, snoreY] = view.spot((guardDoor.left + guardDoor.right) / 2, 46, corridor.end).map(Math.round);

	rect(context, bulbX - 2, bulbY, 5, 6, lit > 0.3 ? '#f8e8a0' : '#8a7a50');
	rect(context, bulbX - 3, bulbY, 1, 7, '#2a2a2e');
	rect(context, bulbX + 3, bulbY, 1, 7, '#2a2a2e');
	rect(context, bulbX - 3, bulbY + 6, 7, 1, '#2a2a2e');
	glow(context, bulbX, bulbY + 5, 84, 62, '#f8e8a0', lit);

	//the window on the floor, with its bars
	for (let bar = 0; bar < 5; bar++) {
		const right = -3 + creep + bar * 5.5;
		polygon(context, [...view.spot(right, 0, 96), ...view.spot(right + 3.6, 0, 96), ...view.spot(right + 8.6, 0, 74),
			...view.spot(right + 5, 0, 74)], fade('#a8c0e8', 0.16));
	}

	if (drop < 900)
		rect(context, x, Math.round(top + 4 + (floor - top - 4) * (drop / 900) ** 2), 1, 2, '#a8c0d8');
	else if (drop < 1200)
		rect(context, x - 2, floor, 5, 1, fade('#a8c0d8', 0.7));

	ellipse(context, x, floor + 1, 4, 1, fade('#1a1a20', 0.5));
	smallLettering(context, 'Z', snoreX + Math.round(snore / 300), snoreY - Math.round(snore / 140),
		fade('#f0f0e8', Math.max(0, 0.8 - snore / 5000)));
	if (snore > 1400) {
		smallLettering(context, 'Z', snoreX - 4 + Math.round((snore - 1400) / 300), snoreY + 4 - Math.round((snore - 1400) / 140),
			fade('#f0f0e8', 0.6));
	}
}
