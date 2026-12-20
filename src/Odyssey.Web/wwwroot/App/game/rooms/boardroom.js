import { blend, clipped, fade, finish, glow, polygon, rect, seeded } from '../../engine/paint.js';
import { dusk, lettering, paintShaded } from '../view.js';

//the room is seen from above the near end of the table: the glass wall is at the far end and the side walls run towards the camera
const glassLeft = 80,
	glassRight = 240,
	glassTop = 10,
	glassBottom = 72,
	wallBottom = 150,
	scaling = { top: 98, topScale: 0.6, bottom: 199, bottomScale: 1.15 },
	table = { top: 98, bottom: 176, farHalf: 22, nearHalf: 60 };

//the heights of the bars of one dashboard and of the line of the other, as read from left to right
const falling = [1, 0.8, 0.65, 0.4, 0.2],
	sliding = [0.85, 0.95, 0.7, 0.78, 0.5, 0.58, 0.3, 0.12];

const excuses = ['I\'m in the middle of something else, sir.', 'I\'ve just started on another case. A big one.', 'I\'m as busy as she is, sir. Busier.'];

//prologue: the briefing, with one choice that changes nothing. It is cut by a look at the Pirate's lair.
//the boss sits at the far head of the table, the others along its sides and Marinel apart from them, nearest the camera
export default {
	name: 'Boardroom',
	music: 'newYork',
	background: paintBackground,
	walkArea: [glassLeft, glassBottom, glassRight, glassBottom, 320, wallBottom, 320, 199, 0, 199, 0, wallBottom],
	scaling,
	entries: {
		start: { x: 92, y: 172, dir: 'E', sitting: true },
		table: { x: 92, y: 172, dir: 'E', sitting: true }
	},
	objects: [
		{
			id: 'screens',
			x: 0,
			y: 0,
			width: 320,
			height: wallBottom,
			draw: (context, time) => paintDashboards(context, 320, time)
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
	await g.say('boss', 'Gentlemen, piracy is eating us alive. From today, we lower our prices worldwide.');
	await g.say('boss', 'Somebody has to take the new price list to Czechoslovakia.');
	await g.say('executive', 'It\'s the Czech Republic now, sir.');
	await g.say('boss', 'Since when?');
	await g.say('executive', 'And it is urgent. Our unfinished Dark Force is already on sale there.');
	await g.say('boss', 'How much for?');
	await g.say('executive', 'About the price of a blank disk.');
}

async function briefingEnd(g) {
	await g.say('boss', 'You. Will you go?');
	await g.say('colleague', 'I\'m terribly busy with the spring catalogue, sir.');
	await g.say('boss', 'Of course you are. Marinel, what do you think about it?');
	await g.say(excuses[await g.choose(excuses, { shuffle: true })]);
	await g.say('boss', 'Splendid. You have been picked to go.');
	await g.say('But, sir...');
	await g.say('boss', 'None of that false modesty. You are the best man for the job, and your plane leaves tomorrow.');
	await g.say('boss', 'This came from Brno. A letter from "Napoleon, formerly of Excalibur".');
	g.give('letter');
	await g.say('Is he... all right?');
	await g.say('boss', 'He says he escaped. He didn\'t say from where.');
	await g.say('executive', 'The new price list, for Mr. Olda\'s eyes only. And a review copy of the finished game.');
	g.give('briefcase');
	await g.say('And what are the prices?');
	//the boss and the executive look at each other
	g.face('N', 'executive');
	await g.wait(1200);
	g.face('W', 'executive');
	await g.say('executive', 'Very new.');
	await g.say('boss', 'You will stay in our safe house in Prague. The last agent took early retirement.');
	await g.say('boss', 'Expenses. Bring receipts.');
	g.give('wallet');
	g.setFlag('briefed');
}

function paintBackground(context, width, height) {
	const middle = width / 2,
		sun = '#f8d8a8';

	//late in the afternoon the low sun stands behind the city on the left and the room is seen against the light: the glass is
	//the brightest, the carpet before it and the far end of the table catch the sun, and everything darkens towards the camera.
	//The city is hazier the farther it is, its buildings with their tops and their left sides in the last sun.
	blend(context, glassLeft, glassTop, glassRight - glassLeft, glassBottom - glassTop, dusk, 32);
	glow(context, glassLeft + 10, glassBottom - 4, 90, 36, '#f8e0a8', 0.9);
	const distant = ['#9894a8', '#7c7e96'],
		closer = ['#6e6e88', '#50546c'],
		closest = ['#585a72', '#3a3e54'];

	for (const [x, top, wide, colors] of [[84, 40, 16, distant], [98, 28, 20, closer], [120, 46, 14, distant], [132, 20, 24, closest],
		[158, 50, 18, distant], [176, 36, 14, closer], [214, 30, 24, closer], [226, 48, 14, closest]]) {
		blend(context, x, top, wide, glassBottom - top, colors, 8);
		for (let y = top + 3; y < glassBottom - 6; y += 5) {
			for (let column = x + 2; column < x + wide - 2; column += 4)
				rect(context, column, y, 2, 2, (column * 3 + y * 7) % 11 < 2 ? '#f0d890' : fade('#a8b0c8', 0.3));
		}

		rect(context, x, top, wide, 1, fade(sun, 0.6));
		rect(context, x, top, 1, glassBottom - top, fade(sun, 0.4));
	}

	for (const x of [193, 203]) {
		rect(context, x, 16, 8, glassBottom - 16, '#6a7084');
		for (let rib = x + 1; rib < x + 8; rib += 2)
			rect(context, rib, 18, 1, glassBottom - 18, '#7c8296');

		rect(context, x, 16, 1, glassBottom - 16, fade(sun, 0.6));
		rect(context, x + 5, 16, 3, glassBottom - 16, fade('#1a1e30', 0.3));
	}

	rect(context, 207, 11, 1, 5, '#4a5064');

	//the glass wall: slim mullions, the ceiling lights in the panes and a low sill with the sun along its top
	for (let x = glassLeft; x <= glassRight; x += 32) {
		rect(context, x, glassTop, 1, glassBottom - glassTop, '#2a2a30');
		if (x < glassRight)
			rect(context, x + 9, glassTop + 4, 12, 2, fade('#e8ecf4', 0.35));
	}

	rect(context, glassLeft, glassBottom - 5, glassRight - glassLeft, 5, '#3a3030');
	rect(context, glassLeft, glassBottom - 5, glassRight - glassLeft, 1, '#a88468');

	//the ceiling, darker towards the camera, with its recessed lights and the projector
	paintShaded(context, [0, 0, width, 0, glassRight, glassTop, glassLeft, glassTop], ['#686470', '#9a9498', '#c0b8ae'], 10);
	for (const x of [96, 160, 224]) {
		glow(context, x, 3, 16, 4, '#fff8e0', 0.6);
		rect(context, x - 7, 2, 14, 2, '#fffff0');
	}

	for (const x of [124, 196])
		rect(context, x - 4, 7, 8, 1, '#fffff0');

	rect(context, middle - 5, 6, 10, 6, '#3a3a40');
	rect(context, middle - 1, 11, 2, 2, '#a0c0e0');

	//the side walls panelled in dark wood, warm where they meet the glass and nearly black at the camera, with a rail that catches the light
	const wood = ['#1c1410', '#36261c', '#58402e', '#7c5a3c'];
	paintShaded(context, [0, 0, glassLeft, glassTop, glassLeft, glassBottom, 0, wallBottom], wood, 16, true);
	paintShaded(context, [width, 0, glassRight, glassTop, glassRight, glassBottom, width, wallBottom], [...wood].reverse(), 16, true);
	for (const mirror of [false, true]) {
		for (const seam of [0.03, 0.47, 0.86])
			paintOnWall(context, width, mirror, seam, seam + 0.012, 0, 124, fade('#140c08', 0.6));

		paintOnWall(context, width, mirror, 0, 1, 11, 13, fade('#e0b080', 0.25));
	}

	rect(context, glassLeft - 1, glassTop, 1, glassBottom - glassTop, fade(sun, 0.5));
	rect(context, glassRight + 1, glassTop, 1, glassBottom - glassTop, fade(sun, 0.5));

	//the screens light the wood round them
	for (const mirror of [false, true]) {
		for (const depth of [0.1, 0.52]) {
			const [x, y] = wallPoint(width, mirror, depth + 0.16, 33);
			glow(context, x, y, 14 + 24 * depth, 24 + 20 * depth, '#6a9ad0', 0.35);
		}
	}

	//the door near the camera and the clock on the left wall, the company's plaque on the right one
	paintOnWall(context, width, false, 0.88, 1, 0, 96, '#22180e');
	paintOnWall(context, width, false, 0.89, 1, 0, 93, '#4e3624');
	paintOnWall(context, width, false, 0.9, 0.92, 44, 48, '#b09858');
	paintOnWall(context, width, false, 0.435, 0.515, 62, 76, '#2a2a30');
	paintOnWall(context, width, false, 0.445, 0.505, 64, 74, '#f0f0e8');
	paintOnWall(context, width, false, 0.472, 0.478, 69, 73, '#2a2a30');
	paintOnWall(context, width, false, 0.472, 0.495, 68.5, 69.5, '#2a2a30');
	paintOnWall(context, width, true, 0.43, 0.52, 60, 78, '#c8b070');
	paintOnWall(context, width, true, 0.44, 0.51, 62, 76, '#f05040');
	lettering(context, 'M', 280, 56, '#f0f0f0');
	paintDashboards(context, width, 0);

	//the carpet with its border, warm in the sun before the glass and dark at the camera, and the long shadows of the mullions across it
	const carpet = ['#8a4c46', '#683440', '#4a2432', '#2e1622'];
	paintShaded(context, [glassLeft, glassBottom, glassRight, glassBottom, width, wallBottom, width, height, 0, height, 0, wallBottom], carpet, 24);
	paintShaded(context, [86, 76, 234, 76, 310, 152, 310, height, 10, height, 10, 152], ['#d0a868', '#9a7a44', '#5a4428'], 16);
	paintShaded(context, [88, 78, 232, 78, 306, 153, 306, height, 14, height, 14, 153], carpet, 24);
	clipped(context, [[0, glassBottom, width, height - glassBottom]], () => glow(context, middle - 20, glassBottom, 130, 34, '#f8c890', 0.5));
	for (let x = glassLeft + 32; x < glassRight; x += 32) {
		const near = middle + (x - middle) * 2.6;
		polygon(context, [x, glassBottom, x + 1, glassBottom, near + 5, height, near - 1, height], fade('#1a0a14', 0.4));
	}

	paintSideboard(context, width);

	//the palm in the corner by the glass, dark against it, and its pot with the sun on the rim
	for (const [x, y] of [[76, 52], [81, 46], [88, 43], [95, 47], [99, 54]])
		polygon(context, [87, 60, 88, 59, x, y, (x + 87) / 2, (y + 58) / 2 - 3], '#2c5a34');

	rect(context, 87, 58, 1, 15, '#3a2c18');
	rect(context, 84, 72, 7, 6, '#5a3820');
	rect(context, 83, 72, 9, 1, '#b8885a');

	//the chairs and the long table, its polished top mirroring the window at the far end
	paintChair(context, middle, table.top - 1, 0);
	for (const y of [112, 124, 136, 148, 172]) {
		paintChair(context, middle, y, -1);
		paintChair(context, middle, y, 1);
	}

	paintShaded(context, [middle - table.farHalf, table.top, middle + table.farHalf, table.top,
		middle + table.nearHalf, table.bottom, middle - table.nearHalf, table.bottom], ['#a87448', '#7a5030', '#4e321c'], 16);

	paintShaded(context, [middle - 6, table.top + 2, middle + 6, table.top + 2, middle + 22, table.bottom - 2, middle - 22, table.bottom - 2],
		['#e8c090', '#a87850', '#6a4428'], 16);

	rect(context, middle - table.nearHalf, table.bottom, table.nearHalf * 2, 6, '#2e1c10');
	rect(context, middle - table.nearHalf, table.bottom, table.nearHalf * 2, 1, '#5a3a22');
	rect(context, middle - table.nearHalf, table.bottom + 6, table.nearHalf * 2, 4, fade('#140a14', 0.4));

	//what lies on it: the boss's laptop, the carafe with glasses, the conference phone, and papers, pens and cups at the seats
	rect(context, middle - 5, table.top + 1, 10, 5, '#2a2e38');
	rect(context, middle - 6, table.top + 6, 12, 2, '#4a4e58');
	rect(context, middle - 2, 108, 3, 6, '#a8c8e0');
	rect(context, middle - 2, 107, 3, 1, '#e0e8f0');
	rect(context, middle + 3, 111, 2, 3, '#c8dcec');
	rect(context, middle - 6, 112, 2, 3, '#c8dcec');
	polygon(context, [middle - 5, 134, middle + 5, 134, middle + 8, 142, middle - 8, 142], '#2a2a30');
	rect(context, middle - 1, 137, 2, 2, '#40d060');
	for (const [y, side] of [[114, -1], [126, -1], [138, 1], [126, 1], [150, 1]]) {
		const half = table.farHalf + (table.nearHalf - table.farHalf) * (y - table.top) / (table.bottom - table.top),
			x = middle + side * (half - 12);

		rect(context, Math.round(x - 4), y, 8, 5, '#e0d8c0');
		rect(context, Math.round(x + side * 6), y + 1, 1, 4, '#2a3a6a');
		rect(context, Math.round(x - side * 8), y - 2, 3, 3, '#f0f0f0');
		rect(context, Math.round(x - side * 8) + 1, y - 1, 1, 1, '#4a2a1a');
	}

	rect(context, middle - 36, 158, 14, 8, '#e0d8c0');
	rect(context, middle - 20, 159, 1, 6, '#2a3a6a');
	finish(context, width, height, { light: sun, shade: '#1c1424', tone: 0.18, vignette: 0.45, colors: 192 });
}

//the sideboard along the right wall, under the far screen, with the coffee machine on it
function paintSideboard(context, width) {
	const out = depth => 10 * (0.5 + 0.6 * depth),
		back = [wallPoint(width, true, 0.12, 12), wallPoint(width, true, 0.4, 12)],
		foot = [wallPoint(width, true, 0.12, 0), wallPoint(width, true, 0.4, 0)],
		front = [back[0][0] - out(0.12), back[1][0] - out(0.4)],
		machine = wallPoint(width, true, 0.27, 12);

	polygon(context, [front[0], back[0][1] + 1, front[1], back[1][1] + 2, front[1], foot[1][1] + 2, front[0], foot[0][1] + 1], '#5a3a24');
	polygon(context, [...back[0], ...back[1], front[1], back[1][1] + 2, front[0], back[0][1] + 1], '#8a6040');
	rect(context, Math.round((front[0] + front[1]) / 2), Math.round(back[0][1] + 4), 1, 9, '#3a2416');
	rect(context, Math.round(machine[0] - 8), Math.round(machine[1] - 8), 6, 9, '#2a2a30');
	rect(context, Math.round(machine[0] - 7), Math.round(machine[1] - 6), 1, 1, '#f04030');
	rect(context, Math.round(machine[0] - 12), Math.round(machine[1] - 1), 2, 2, '#f0f0f0');
}

//the screens along the side walls show the market, and it is going down. The two walls mirror each other: the far screen
//of each has bars that twitch, the near one a line that slides, and under both runs a ticker of red numbers.
function paintDashboards(context, width, time) {
	const random = seeded(Math.floor(time / 400)),
		blink = Math.floor(time / 500) % 2 === 0;

	for (const mirror of [false, true]) {
		for (const depth of [0.1, 0.52]) {
			paintOnWall(context, width, mirror, depth, depth + 0.32, 14, 52, '#a8a090');
			paintOnWall(context, width, mirror, depth + 0.02, depth + 0.3, 17, 49, '#102030');
			paintOnScreen(context, width, mirror, depth, 0.04, 0.5, 45.5, 47.5, '#8aa8c8');
			paintOnScreen(context, width, mirror, depth, 0.84, 0.96, 45, 48, blink ? '#ff4040' : '#5a1a1a');
			paintOnScreen(context, width, mirror, depth, 0.03, 0.97, 23.2, 24, '#4a6a8a');
			paintOnScreen(context, width, mirror, depth, 0.03, 0.05, 23.2, 44, '#4a6a8a');
			paintOnScreen(context, width, mirror, depth, 0, 1, 17.5, 21.5, '#200a0a');
			for (let number = 0; number < 5; number++) {
				const part = (number * 0.2 + time / 6000) % 1 * 0.92;
				paintOnScreen(context, width, mirror, depth, part, part + 0.07, 18.6, 20.4, '#f04040');
			}

			if (depth < 0.5) {
				for (let i = 0; i < falling.length; i++) {
					const value = falling[i] + (random() - 0.5) * 0.14;
					paintOnScreen(context, width, mirror, depth, 0.1 + i * 0.17, 0.21 + i * 0.17, 24, 24 + 19 * value,
						value > 0.5 ? '#40a060' : '#d03030');
				}
				continue;
			}

			paintLine(context, width, mirror, depth, (random() - 0.5) * 0.12, blink);
		}
	}
}

//the sliding line of a near screen; its last point twitches and blinks
function paintLine(context, width, mirror, depth, twitch, blink) {
	const points = sliding.map((value, i) => wallPoint(width, mirror, across(mirror, depth, 0.08 + i * 0.12),
		24 + 19 * (value + (i === sliding.length - 1 ? twitch : 0))));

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
function across(mirror, depth, part) {
	return mirror ? depth + 0.03 + part * 0.26 : depth + 0.29 - part * 0.26;
}

//a rectangle on the screen at a depth, between two places across it and two heights above the floor
function paintOnScreen(context, width, mirror, depth, from, to, low, high, color) {
	paintOnWall(context, width, mirror, across(mirror, depth, from), across(mirror, depth, to), low, high, color);
}

//a point on a side wall, at a depth (0 at the glass, 1 at the camera) and a height above the floor
function wallPoint(width, mirror, depth, above) {
	const x = glassLeft * (1 - depth),
		y = glassBottom + (wallBottom - glassBottom) * depth - above * (0.5 + 0.6 * depth);

	return [mirror ? width - x : x, y];
}

//a rectangle on a side wall, between two depths and two heights above the floor
function paintOnWall(context, width, mirror, far, near, low, high, color) {
	polygon(context, [...wallPoint(width, mirror, far, high), ...wallPoint(width, mirror, near, high),
		...wallPoint(width, mirror, near, low), ...wallPoint(width, mirror, far, low)], color);
}

//a leather chair with a high back and armrests at the table edge at y: side -1 is the left of the table, 1 the right and 0 its far head
function paintChair(context, middle, y, side) {
	const scale = scaling.topScale + (scaling.bottomScale - scaling.topScale) * (y - scaling.top) / (scaling.bottom - scaling.top),
		half = table.farHalf + (table.nearHalf - table.farHalf) * (y - table.top) / (table.bottom - table.top),
		x = middle + side * (half + 8 * scale),
		left = Math.round(x - 6 * scale),
		wide = Math.round(12 * scale),
		top = Math.round(y - 25 * scale);

	rect(context, left, y, wide, Math.round(4 * scale), fade('#140a14', 0.35));
	rect(context, left, top + 1, wide, Math.round(24 * scale), '#1e1e24');
	rect(context, left + 1, top, wide - 2, 1, '#7a6460');
	rect(context, left, top + 1, 1, Math.round(24 * scale), '#3e3e48');
	rect(context, left + 2, top + 3, wide - 4, 1, '#3e3e48');
	for (const arm of [-1, 1])
		rect(context, Math.round(x + arm * 7 * scale) - 1, Math.round(y - 11 * scale), Math.max(2, Math.round(2 * scale)), Math.round(4 * scale), '#2e2e36');
}
