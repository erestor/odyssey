import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded } from '../../engine/paint.js';
import { boxFaces, camera, dusk, lettering, paintBox, paintInFront, paintShaded } from '../view.js';

//the room is seen from above the near end of the table by a camera that looks straight along it: the glass wall is at the far end,
//the side walls run towards the camera, and everything that runs along the room runs towards one point above the glass
const view = camera([160, 6], 112, 270),
	far = 350, //how far away the glass wall is
	near = 170, //and where the side walls leave the picture
	half = 100, //half the width of the room
	sill = 8,
	table = { left: -30, right: 30, low: 11, high: 14, far: 300, near: 162 },
	laptop = { left: -5, right: 5, low: table.high, high: 22, far: 290, near: 289 },
	pedestal = { left: -15, right: 15, high: table.low, far: 200, near: 176 },
	//the chairs along the table by how far away they are, and those somebody sits in, with the side of the table: the two by the boss
	//sit far enough for what they say to be written above his head
	seats = [280, 255, 230, 205, 178],
	taken = [[-1, 255], [1, 255], [-1, 178]],
	//the chair at the near head of the table, seen from behind
	nearChair = [
		{ left: -10, right: 10, low: 7, high: 37, far: 144, near: 141 },
		{ left: -12, right: -10, low: 13, high: 15, far: 160, near: 141 },
		{ left: 10, right: 12, low: 13, high: 15, far: 160, near: 141 }
	];

//the heights of the bars of one dashboard and of the line of the other, as read from left to right
const falling = [1, 0.8, 0.65, 0.4, 0.2],
	sliding = [0.85, 0.95, 0.7, 0.78, 0.5, 0.58, 0.3, 0.12];

//the digital clock: the seven segments of a digit, from the top round to the left and then the middle, and which of them each digit lights
const segments = [[1, 0, 2, 1], [3, 1, 1, 2], [3, 4, 1, 2], [1, 6, 2, 1], [0, 4, 1, 2], [0, 1, 1, 2], [1, 3, 2, 1]],
	digits = ['012345', '12', '01346', '01236', '1256', '02356', '023456', '012', '0123456', '012356'];

const excuses = ['boardroom.imInMiddleOfSomething', 'boardroom.iveJustStartedOnAnother', 'boardroom.imAsBusyAsShe']; //I'm in the middle of something else, sir. | I've just started on another case. A big one. | I'm as busy as she is, sir. Busier.

//prologue: the briefing, with one choice that changes nothing. It is cut by a look at the Pirate's lair.
//the boss sits at the far head of the table, the others along its sides and Marinel apart from them, nearest the camera
export default {
	name: 'rooms.boardroom',
	music: 'newYork',
	background: paintBackground,
	walkArea: [78, 92, 242, 92, 320, 185, 320, 199, 0, 199, 0, 185],
	scaling: view.scaling(92, 199),
	entries: {
		start: { x: 105, y: 176, dir: 'E', sitting: true },
		table: { x: 105, y: 176, dir: 'E', sitting: true }
	},
	objects: [
		{
			id: 'screens',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			draw: (context, time) => {
				paintDashboards(context, time);
				paintClock(context, time);
			}
		},
		{
			//the table, the arms of the chairs somebody sits in and the nearest chair are in front of those who sit
			id: 'table',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, frontShapes(), paintBackground)
		}
	],
	onEnter: async g => {
		if (!g.flag('sawLair')) {
			await g.cutscene(briefingStart);
			g.setFlag('sawLair');
			await g.goTo('lair');
			return;
		}

		await g.cutscene(briefingEnd);
		await g.goTo('jumbo');
	}
};

async function briefingStart(g) {
	await g.say('boss', 'boardroom.gentlemenPiracyIsEatingUs'); //Gentlemen, piracy is eating us alive. From today, we lower our prices worldwide.
	await g.say('boss', 'boardroom.somebodyHasToTakeNew'); //Somebody has to take the new price list to Czechoslovakia.
	await g.say('executive', 'boardroom.itsCzechRepublicNowSir'); //It's the Czech Republic now, sir.
	await g.say('boss', 'boardroom.sinceWhen'); //Since when?
	await g.say('executive', 'boardroom.andItIsUrgent'); //And it is urgent. Our unfinished Dark Force is already on sale there.
	await g.say('boss', 'boardroom.howMuchFor'); //How much for?
	await g.say('executive', 'boardroom.aboutPriceOfBlankDisk'); //About the price of a blank disk.
	await g.say('boss', 'boardroom.andThenThereIsThis'); //And then there is this. A letter from Brno, signed "Napoleon, formerly of Excalibur".
	await g.say('colleague', 'boardroom.isHeAllRight'); //Is he... all right?
	await g.say('boss', 'boardroom.heSaysHeEscapedHe'); //He says he escaped. He didn't say from where.
	await g.say('boss', 'boardroom.somebodyWillHaveToGo'); //Somebody will have to go and ask him.
}

async function briefingEnd(g) {
	await g.say('boss', 'boardroom.youWillYouGo'); //You. Will you go?
	await g.say('colleague', 'boardroom.imTerriblyBusyWithSpring'); //I'm terribly busy with the spring catalogue, sir.
	await g.say('boss', 'boardroom.ofCourseYouAreMarinel'); //Of course you are. Marinel, what do you think about it?
	await g.say(excuses[await g.choose(excuses, { shuffle: true })]);
	await g.say('boss', 'boardroom.splendidYouHaveBeenPicked'); //Splendid. You have been picked to go.
	await g.say('boardroom.butSir'); //But, sir...
	await g.say('boss', 'boardroom.noneOfThatFalseModesty'); //None of that false modesty. You are the best man for the job, and your plane leaves tomorrow.
	await g.say('boss', 'boardroom.hereIsLetterGiveNapoleon'); //Here is the letter. Give Napoleon our regards.
	g.give('letter');
	await g.say('executive', 'boardroom.newPriceListForMr'); //The new price list, for Mr. Olda's eyes only. And a review copy of the finished game.
	g.give('priceList');
	g.give('reviewCopy');
	await g.say('boardroom.andWhatArePrices'); //And what are the prices?
	//the boss and the executive look at each other
	g.face('N', 'executive');
	await g.wait(1200);
	g.face('W', 'executive');
	await g.say('executive', 'boardroom.veryNew'); //Very new.
	await g.say('boss', 'boardroom.youWillStay'); //You will stay in our safe house in Prague. The last agent took early retirement.
	await g.say('boss', 'boardroom.asForExpensesBringReceipts'); //As for expenses, bring receipts.
	g.give('wallet');
	g.setFlag('briefed');
}

function paintBackground(context, width, height) {
	const sun = '#f8d8a8',
		[glassLeft, floorY] = view.spot(-half, 0, far).map(Math.round),
		glassRight = width - glassLeft,
		glassWide = glassRight - glassLeft,
		sillY = Math.round(view.spot(0, sill, far)[1]),
		headY = Math.round(view.spot(0, 98, far)[1]),
		edgeY = view.spot(0, 0, 270 * half / 160)[1];

	//late in the afternoon the low sun stands behind the city on the left and the room is seen against the light: the glass is
	//the brightest, the carpet before it and the far end of the table catch the sun, and everything darkens towards the camera.
	//The city is hazier the farther it is, its buildings with their tops and their left sides in the last sun.
	blend(context, glassLeft, 0, glassWide, sillY, dusk, 32);
	glow(context, glassLeft + 14, sillY - 4, 90, 40, '#f8e0a8', 0.9);
	const distant = ['#9894a8', '#7c7e96'],
		closer = ['#6e6e88', '#50546c'],
		closest = ['#585a72', '#3a3e54'];

	for (const [x, top, wide, colors] of [[86, 54, 16, distant], [100, 40, 20, closer], [122, 60, 14, distant], [134, 30, 24, closest],
		[160, 64, 18, distant], [178, 48, 14, closer], [214, 42, 22, closer], [224, 62, 13, closest]]) {
		blend(context, x, top, wide, sillY - top, colors, 8);
		for (let y = top + 3; y < sillY - 6; y += 5) {
			for (let column = x + 2; column < x + wide - 2; column += 4)
				rect(context, column, y, 2, 2, (column * 3 + y * 7) % 11 < 2 ? '#f0d890' : fade('#a8b0c8', 0.3));
		}

		rect(context, x, top, wide, 1, fade(sun, 0.6));
		rect(context, x, top, 1, sillY - top, fade(sun, 0.4));
	}

	for (const x of [193, 203]) {
		rect(context, x, 26, 8, sillY - 26, '#6a7084');
		for (let rib = x + 1; rib < x + 8; rib += 2)
			rect(context, rib, 28, 1, sillY - 28, '#7c8296');

		rect(context, x, 26, 1, sillY - 26, fade(sun, 0.6));
		rect(context, x + 5, 26, 3, sillY - 26, fade('#1a1e30', 0.3));
	}

	rect(context, 207, 20, 1, 6, '#4a5064');

	//the glass wall: slim mullions and a rail across them, the lights of the room in the panes, the dark head of the wall above
	//with the clock, and a low sill with the sun along its top
	for (let pane = 0; pane <= 6; pane++) {
		const x = Math.round(view.spot(-half + pane * half / 3, 0, far)[0]);
		rect(context, Math.min(x, glassRight - 1), 0, 1, sillY, '#2a2a30');
		if (pane < 6)
			rect(context, x + 7, headY + 4, 12, 2, fade('#e8ecf4', 0.35));
	}

	rect(context, glassLeft, Math.round(view.spot(0, 62, far)[1]), glassWide, 1, '#2a2a30');
	blend(context, glassLeft, 0, glassWide, headY, ['#2a2228', '#4a3c3a'], 6);
	rect(context, glassLeft, headY, glassWide, 1, '#8a7468');
	rect(context, 200, 2, 29, 13, '#14141a');
	rect(context, 200, 2, 29, 1, '#6a6670');
	paintClock(context, 0);
	rect(context, glassLeft, sillY, glassWide, floorY - sillY, '#3a3030');
	rect(context, glassLeft, sillY, glassWide, 1, '#a88468');

	//the carpet with its border, warm in the sun before the glass and dark at the camera; the sun stands to the left, so the long shadows
	//of the mullions fall across it to the right
	const carpet = ['#8a4c46', '#683440', '#4a2432', '#2e1622'],
		gold = ['#d0a868', '#9a7a44', '#5a4428'];

	paintShaded(context, [glassLeft, floorY, glassRight, floorY, width, edgeY, width, height, 0, height, 0, edgeY], carpet, 24);
	paintShaded(context, view.flat(-90, 90, 0, far - 10, far - 13), gold, 4);
	for (const side of [-1, 1])
		paintShaded(context, view.flat(...across(side, 87, 90), 0, far - 10, 130), gold, 16);

	clipped(context, [[0, floorY, width, height - floorY]], () => glow(context, 140, floorY, 130, 40, '#f8c890', 0.5));
	polygon(context, view.flat(-half, half, 0, far, far - 6), fade('#1a0a14', 0.4));
	for (let pane = 1; pane < 6; pane++) {
		const x = -half + pane * half / 3;
		polygon(context, [...view.spot(x - 1, 0, far), ...view.spot(x + 1, 0, far), ...view.spot(x + 70, 0, 150), ...view.spot(x + 65, 0, 150)],
			fade('#1a0a14', 0.4));
	}

	//the side walls panelled in dark wood, warm where they meet the glass and nearly black at the camera, with a rail that catches the light
	const wood = ['#1c1410', '#36261c', '#58402e', '#7c5a3c'];
	paintShaded(context, [0, 0, glassLeft, 0, glassLeft, floorY, 0, edgeY], wood, 16, true);
	paintShaded(context, [width, 0, glassRight, 0, glassRight, floorY, width, edgeY], [...wood].reverse(), 16, true);
	for (const mirror of [false, true]) {
		for (const seam of [0.03, 0.47, 0.855])
			paintOnWall(context, mirror, seam, seam + 0.008, 0, 130, fade('#140c08', 0.6));

		paintOnWall(context, mirror, 0, 1, 26, 27.5, fade('#e0b080', 0.25));
		paintOnWall(context, mirror, 0, 1, 0, 4, fade('#140c08', 0.5));
	}

	rect(context, glassLeft - 1, 0, 1, floorY, fade(sun, 0.5));
	rect(context, glassRight, 0, 1, floorY, fade(sun, 0.5));

	//the screens light the wood round them
	for (const mirror of [false, true]) {
		for (const depth of [0.1, 0.52]) {
			const [x, y] = wallPoint(mirror, depth + 0.16, 53);
			glow(context, x, y, 16 + 14 * depth, 28 + 18 * depth, '#6a9ad0', 0.35);
		}
	}

	//the door near the camera in the left wall, the company's plaque across the room from it
	paintOnWall(context, false, 0.86, 1, 0, 68, '#22180e');
	paintOnWall(context, false, 0.87, 1, 0, 66, '#4e3624');
	paintOnWall(context, false, 0.88, 1, 36, 62, '#42301e');
	paintOnWall(context, false, 0.88, 1, 4, 30, '#42301e');
	paintOnWall(context, false, 0.885, 0.9, 30, 33, '#b09858');
	paintOnWall(context, true, 0.86, 1, 42, 72, '#c8b070');
	paintOnWall(context, true, 0.87, 1, 44, 70, '#f05040');
	lettering(context, 'M', 302, -62, '#f0f0f0', 0.47, 2);
	paintDashboards(context, 0);

	//the sideboard along the right wall, under the far screen, with the coffee machine and cups on it
	paintBox(context, view, { left: 84, right: half, high: 24, far: 334, near: 280 }, { top: '#8a6040', side: '#5a3a24', front: '#4a2e1c' });
	polygon(context, view.along(84, 2, 22, 306, 307), '#3a2416');
	paintBox(context, view, { left: 88, right: 96, low: 24, high: 37, far: 316, near: 306 }, { top: '#4a4a52', side: '#2a2a30', front: '#1e1e24' });
	rect(context, ...view.spot(88, 33, 310).map(Math.round), 1, 1, '#f04030');
	for (const away of [296, 291])
		rect(context, ...view.spot(88, 27, away).map(Math.round), 2, 2, '#f0f0f0');

	//the palm in the corner by the glass, dark against it, and its pot with the sun on the rim
	const [palmX, palmY] = view.spot(-88, 9, 338).map(Math.round);
	for (const [x, y] of [[-12, -30], [-7, -37], [0, -41], [8, -37], [12, -29], [-9, -22], [10, -21]])
		polygon(context, [palmX, palmY - 22, palmX + 1, palmY - 23, palmX + x, palmY + y, palmX + x / 2, palmY - 23 + (y + 22) / 2 - 3], '#2c5a34');

	rect(context, palmX, palmY - 22, 1, 22, '#3a2c18');
	paintBox(context, view, { left: -92, right: -84, high: 9, far: 342, near: 334 }, { top: '#3a2414', side: '#7a4c2c', front: '#5a3820' });
	rect(context, palmX - 3, palmY, 7, 1, '#b8885a');

	//the chairs from the far ones to the near ones, each with its arm at the camera, then the table and the nearest chair
	paintHeadChair(context);
	for (const away of seats) {
		for (const side of [-1, 1]) {
			const pushed = taken.some(seat => seat[0] === side && seat[1] === away) ? 0 : 7;
			paintChair(context, side, away, pushed);
			for (const arm of armrest(side, away, pushed))
				paintBox(context, view, arm, { top: '#3e3e48', side: '#2e2e36', front: '#18181c' });
		}
	}

	paintTable(context);
	paintBox(context, view, nearChair[0], { top: '#8a7470', front: '#1e1e24' });
	for (const [up, color] of [[36.4, '#4a4650'], [28, '#34343e'], [20, '#34343e']])
		polygon(context, view.facing(-9, 9, up - 0.6, up, nearChair[0].near), color);

	polygon(context, view.facing(-10, -9.4, 7, 37, nearChair[0].near), '#5a5058');
	for (const arm of nearChair.slice(1))
		paintBox(context, view, arm, { top: '#4a4650', side: '#2e2e36', front: '#18181c' });

	finish(context, width, height, { light: sun, shade: '#1c1424', tone: 0.18, vignette: 0.45, colors: 192 });
}

//the digital clock on the head of the glass wall, which shows the real time of the player
function paintClock(context, time) {
	const now = new Date(),
		shown = [now.getHours(), now.getMinutes()].map(part => String(part).padStart(2, '0')).join('');

	rect(context, 202, 4, 25, 9, '#1c0c10');
	for (const [index, digit] of [...shown].entries()) {
		const x = 204 + index * 5 + (index > 1 ? 2 : 0);
		for (const [segment, [left, top, wide, tall]] of segments.entries())
			rect(context, x + left, 5 + top, wide, tall, digits[digit].includes(segment) ? '#ff4838' : '#34141a');
	}

	for (const y of [7, 9])
		rect(context, 214, y, 1, 1, time % 1000 < 500 ? '#ff4838' : '#34141a');
}

//what of the picture is in front of those who sit in the room
function frontShapes() {
	const boxes = [table, pedestal, laptop, ...nearChair, ...taken.flatMap(([side, away]) => armrest(side, away, 0))];
	return boxes.flatMap(box => Object.values(boxFaces(view, box)).filter(Boolean));
}

//a strip beside the table, between two distances from the middle of the room, as the left and the right of a box or a rectangle
function across(side, from, to) {
	return side < 0 ? [-to, -from] : [from, to];
}

function beside(side, from, to) {
	const [left, right] = across(side, from, to);
	return { left, right };
}

//the long table with its polished top mirroring the window, on two pedestals of which the near one shows, and what lies on it:
//the boss's laptop, the carafe with glasses, the conference phone, and papers, pens and cups at the seats
function paintTable(context) {
	const top = table.high;
	polygon(context, view.flat(table.left - 2, table.right + 8, 0, table.far, table.near - 6), fade('#140a14', 0.45));
	paintBox(context, view, pedestal, { front: '#2a1a10' });
	paintShaded(context, view.flat(table.left, table.right, top, table.far, table.near), ['#a87448', '#7a5030', '#4e321c'], 16);
	paintShaded(context, view.flat(-11, 11, top, table.far - 3, table.near + 3), ['#e8c090', '#a87850', '#6a4428'], 16);
	polygon(context, view.facing(table.left, table.right, table.low, top, table.near), '#2e1c10');
	polygon(context, view.facing(table.left, table.right, top - 0.7, top, table.near), '#5a3a22');
	polygon(context, view.flat(-6, 6, top, 297, 291), '#4a4e58');
	paintBox(context, view, laptop, { top: '#4a4e58', front: '#2a2e38' });
	rect(context, ...view.spot(-0.5, 19, laptop.near).map(Math.round), 1, 1, '#a0c0e0');
	polygon(context, view.facing(-1.5, 1.5, top, 22, 268), '#a8c8e0');
	polygon(context, view.facing(-1.5, 1.5, 21, 22, 268), '#e0e8f0');
	for (const [x, away] of [[3.5, 265], [-6, 271]])
		polygon(context, view.facing(x, x + 2, top, 18, away), '#c8dcec');

	paintBox(context, view, { left: -5, right: 5, low: top, high: 15.5, far: 224, near: 213 }, { top: '#3a3a42', front: '#1e1e24' });
	rect(context, ...view.spot(-0.5, 15.5, 217).map(Math.round), 2, 1, '#40d060');
	for (const [side, away] of [...taken, [-1, 280], [1, 205], [1, 280]]) {
		polygon(context, view.flat(...across(side, table.right - 13, table.right - 4), top, away + 5, away - 5), '#e0d8c0');
		polygon(context, view.flat(...across(side, table.right - 16, table.right - 15), top, away + 4, away - 4), '#2a3a6a');
		polygon(context, view.facing(...across(side, table.right - 11, table.right - 8), top, 17, away + 10), '#f0f0f0');
		polygon(context, view.flat(...across(side, table.right - 10.4, table.right - 8.6), 17, away + 11, away + 10), '#4a2a1a');
	}
}

//the boss's chair at the far head of the table, seen from the front
function paintHeadChair(context) {
	paintBox(context, view, { left: -9, right: 9, low: 5, high: 37, far: 320, near: 318 }, { top: '#8a7470', front: '#22222a' });
	polygon(context, view.facing(-9, -8, 5, 37, 318), '#5a5058');
	polygon(context, view.facing(-7, 7, 32.5, 33.5, 318), '#3e3e48');
	for (const side of [-1, 1]) {
		paintBox(context, view, { ...beside(side, 9, 11), low: 13, high: 15, far: 318, near: 304 },
			{ top: '#3e3e48', side: '#2e2e36', front: '#18181c' });
	}
}

//a leather chair with a high back at a side of the table, seen from its side and pushed in under the table by so much; its arm at
//the camera is left to armrest, since it is in front of whoever sits in the chair
function paintChair(context, side, away, pushed) {
	const out = table.right - pushed,
		[x, y] = view.spot(side * (out + 7), 0, away),
		scale = view.scale(away),
		wide = { far: away + 8, near: away - 8 };

	ellipse(context, Math.round(x), Math.round(y), Math.round(9 * scale), Math.round(3 * scale), fade('#140a14', 0.35));
	ellipse(context, Math.round(x), Math.round(y) - 1, Math.round(5 * scale), Math.round(1.5 * scale), '#18181c');
	rect(context, Math.round(x) - 1, Math.round(y - 4 * scale), 2, Math.round(4 * scale), '#3a3a42');
	paintBox(context, view, { ...beside(side, out + 2, out + 12), low: 4, high: 7, ...wide },
		{ top: '#34343e', side: '#18181c', front: '#1e1e24' });

	paintBox(context, view, { ...beside(side, out + 9.5, out + 12), low: 7, high: 34, ...wide },
		{ top: '#8a7470', side: '#3e3e48', front: '#1e1e24' });

	paintBox(context, view, { ...beside(side, out + 2.5, out + 10), low: 13, high: 14.5, far: away + 8, near: away + 6 },
		{ top: '#3e3e48', side: '#2e2e36', front: '#18181c' });
}

//the arm of such a chair at the camera and the post that carries it, as boxes
function armrest(side, away, pushed) {
	const out = table.right - pushed;
	return [
		{ ...beside(side, out + 8, out + 9.5), low: 7, high: 13, far: away - 6.5, near: away - 8 },
		{ ...beside(side, out + 2.5, out + 10), low: 13, high: 14.5, far: away - 6, near: away - 8 }
	];
}

//the screens along the side walls show the market, and it is going down. The two walls mirror each other: the far screen
//of each has bars that twitch, the near one a line that slides, and under both runs a ticker of red numbers.
function paintDashboards(context, time) {
	const random = seeded(Math.floor(time / 400)),
		blink = Math.floor(time / 500) % 2 === 0;

	for (const mirror of [false, true]) {
		for (const depth of [0.1, 0.52]) {
			paintOnWall(context, mirror, depth, depth + 0.32, 34, 72, '#a8a090');
			paintOnWall(context, mirror, depth + 0.02, depth + 0.3, 37, 69, '#102030');
			paintOnScreen(context, mirror, depth, 0.04, 0.5, 65.5, 67.5, '#8aa8c8');
			paintOnScreen(context, mirror, depth, 0.84, 0.96, 65, 68, blink ? '#ff4040' : '#5a1a1a');
			paintOnScreen(context, mirror, depth, 0.03, 0.97, 43.2, 44, '#4a6a8a');
			paintOnScreen(context, mirror, depth, 0.03, 0.05, 43.2, 64, '#4a6a8a');
			paintOnScreen(context, mirror, depth, 0, 1, 37.5, 41.5, '#200a0a');
			for (let number = 0; number < 5; number++) {
				const part = (number * 0.2 + time / 6000) % 1 * 0.92;
				paintOnScreen(context, mirror, depth, part, part + 0.07, 38.6, 40.4, '#f04040');
			}

			if (depth < 0.5) {
				for (let i = 0; i < falling.length; i++) {
					const value = falling[i] + (random() - 0.5) * 0.14;
					paintOnScreen(context, mirror, depth, 0.1 + i * 0.17, 0.21 + i * 0.17, 44, 44 + 19 * value,
						value > 0.5 ? '#40a060' : '#d03030');
				}
				continue;
			}

			paintLine(context, mirror, depth, (random() - 0.5) * 0.12, blink);
		}
	}
}

//the sliding line of a near screen; its last point twitches and blinks
function paintLine(context, mirror, depth, twitch, blink) {
	const points = sliding.map((value, i) => wallPoint(mirror, along(mirror, depth, 0.08 + i * 0.12),
		44 + 19 * (value + (i === sliding.length - 1 ? twitch : 0))));

	for (let i = 0; i + 1 < points.length; i++) {
		const [x, y] = points[i],
			[nextX, nextY] = points[i + 1];

		polygon(context, [x, y, nextX, nextY, nextX, nextY + 2, x, y + 2], '#f04040');
	}

	const [x, y] = points[points.length - 1];
	if (blink)
		rect(context, Math.round(x) - 1, Math.round(y) - 1, 3, 3, '#ffffff');
}

//where a place across a screen, as read from left to right, is along the wall: on the left wall the near end of a screen is its left
function along(mirror, depth, part) {
	return mirror ? depth + 0.03 + part * 0.26 : depth + 0.29 - part * 0.26;
}

//a rectangle on the screen at a depth, between two places across it and two heights above the floor
function paintOnScreen(context, mirror, depth, from, to, low, high, color) {
	paintOnWall(context, mirror, along(mirror, depth, from), along(mirror, depth, to), low, high, color);
}

//a point on a side wall, at a depth (0 at the glass, 1 where the wall leaves the picture) and a height above the floor
function wallPoint(mirror, depth, above) {
	return view.spot(mirror ? half : -half, above, far - (far - near) * depth);
}

//a rectangle on a side wall, between two depths and two heights above the floor
function paintOnWall(context, mirror, from, to, low, high, color) {
	polygon(context, [...wallPoint(mirror, from, high), ...wallPoint(mirror, to, high),
		...wallPoint(mirror, to, low), ...wallPoint(mirror, from, low)], color);
}
