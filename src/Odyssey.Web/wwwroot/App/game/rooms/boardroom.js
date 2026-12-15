import { gradient, polygon, rect, seeded } from '../../engine/paint.js';

//the room is seen from above the near end of the table: the glass wall is at the far end and the side walls run towards the camera
const glassLeft = 80,
	glassRight = 240,
	glassBottom = 72,
	wallBottom = 150,
	scaling = { top: 98, topScale: 0.6, bottom: 199, bottomScale: 1.15 },
	table = { top: 98, bottom: 176, farHalf: 22, nearHalf: 60 };

//the heights of the bars of a dashboard, as read from left to right
const falling = [1, 0.8, 0.65, 0.4, 0.2];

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
	//skyscrapers behind the glass
	gradient(context, glassLeft, 0, glassRight - glassLeft, glassBottom, ['#5a7ab0', '#8aa8d0', '#c8d0e0']);
	rect(context, 92, 26, 22, 46, '#6a7080');
	rect(context, 128, 10, 28, 62, '#5a6070');
	rect(context, 196, 32, 30, 40, '#6a7080');
	for (let x = glassLeft; x <= glassRight; x += 32)
		rect(context, x - 1, 0, 3, glassBottom, '#2a2a30');

	polygon(context, [0, 0, glassLeft, 0, glassLeft, glassBottom, 0, wallBottom], '#4a4040', '#3a3030', 0.4);
	polygon(context, [width, 0, glassRight, 0, glassRight, glassBottom, width, wallBottom], '#443a3a', '#3a3030', 0.4);
	paintDashboards(context, width, 0);
	polygon(context, [glassLeft, glassBottom, glassRight, glassBottom, width, wallBottom, width, height, 0, height, 0, wallBottom],
		'#5a3a2a', '#4a2a1a', 0.3);

	//the chairs and the long table
	const middle = width / 2;
	paintChair(context, middle, table.top - 1, 0);
	for (const y of [112, 124, 136, 148, 172]) {
		paintChair(context, middle, y, -1);
		paintChair(context, middle, y, 1);
	}

	polygon(context, [middle - table.farHalf, table.top, middle + table.farHalf, table.top,
		middle + table.nearHalf, table.bottom, middle - table.nearHalf, table.bottom], '#7a5030', '#6a4428', 0.25);

	rect(context, middle - table.nearHalf, table.bottom, table.nearHalf * 2, 6, '#4a3018');
	rect(context, middle - 5, table.top + 4, 10, 4, '#e0d8c0');
	rect(context, middle - 34, 150, 14, 8, '#e0d8c0');
}

//the screens along the side walls show the market, and it is going down: the bars twitch and a warning light blinks
function paintDashboards(context, width, time) {
	const random = seeded(Math.floor(time / 400));
	for (const mirror of [false, true]) {
		for (const depth of [0.1, 0.52]) {
			paintOnWall(context, width, mirror, depth, depth + 0.32, 14, 52, '#c8c0b0');
			paintOnWall(context, width, mirror, depth + 0.02, depth + 0.3, 17, 49, '#102030');
			for (let i = 0; i < falling.length; i++) {
				//on the left wall the near end of a screen is its left, so the bars run the other way to fall from left to right
				const bar = depth + 0.04 + i * 0.052,
					value = falling[mirror ? i : falling.length - 1 - i] + (random() - 0.5) * 0.14;

				paintOnWall(context, width, mirror, bar, bar + 0.036, 20, 20 + 22 * value, value > 0.5 ? '#40a060' : '#d03030');
			}

			if (Math.floor(time / 500) % 2 === 0)
				paintOnWall(context, width, mirror, depth + 0.13, depth + 0.19, 45, 48, '#ff4040');
		}
	}
}

//a rectangle on a side wall, between two depths (0 at the glass, 1 at the camera) and two heights above the floor
function paintOnWall(context, width, mirror, far, near, low, high, color) {
	const point = (depth, above) => {
		const x = glassLeft * (1 - depth),
			y = glassBottom + (wallBottom - glassBottom) * depth - above * (0.5 + 0.6 * depth);

		return [mirror ? width - x : x, y];
	};
	polygon(context, [...point(far, high), ...point(near, high), ...point(near, low), ...point(far, low)], color);
}

//a chair at the table edge at y: side -1 is the left of the table, 1 the right and 0 its far head
function paintChair(context, middle, y, side) {
	const scale = scaling.topScale + (scaling.bottomScale - scaling.topScale) * (y - scaling.top) / (scaling.bottom - scaling.top),
		half = table.farHalf + (table.nearHalf - table.farHalf) * (y - table.top) / (table.bottom - table.top),
		x = middle + side * (half + 8 * scale);

	rect(context, Math.round(x - 6 * scale), Math.round(y - 20 * scale), Math.round(12 * scale), Math.round(20 * scale), '#2a2a30');
}
