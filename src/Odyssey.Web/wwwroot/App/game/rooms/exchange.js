import { dither, gradient, polygon, rect } from '../../engine/paint.js';

//nights the shares have been held; the market falls for three nights after Marinel invests, then soars while gold turns cheap
const nightsHeld = g => (g.flag('days') || 0) - g.flag('sharesDay'),
	soaring = g => g.has('shares') && nightsHeld(g) >= 3,
	//what the shares and gold cost before Marinel invests, and how many times as much on each day after it
	shares = [['Orion Systems', 1200], ['Bohemia Glass', 700], ['Moravia Mills', 400]],
	goldPrice = 380,
	shareCourse = [0.98, 0.8, 0.5, 5],
	goldCourse = [1.05, 1.2, 1.5, 0.1];

//the morning radio follows the market while Marinel holds shares
const news = [
	'The morning radio: "Prague shares fell overnight. Analysts advise calm."',
	'The morning radio: "Shares fall for the second night running. Analysts advise calm, and a drink."',
	'The morning radio: "Prague shares soar! And gold has never been so cheap."'
];

//the stock exchange next to Orion Systems: three counters to invest, three to sell, and the board with the prices
export default {
	name: 'Stock exchange',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 30, y: 182, dir: 'E', sound: 'door' }
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			polygon: [0, 156, 14, 156, 14, 199, 0, 199],
			walkTo: { x: 10, y: 182, dir: 'W' },
			look: g => g.say('The way out, back to Náměstí Republiky.'),
			exit: { room: 'orionOutside', entry: 'exchange' }
		},
		{
			id: 'board',
			name: 'Board',
			x: 60,
			y: 8,
			width: 200,
			height: 44,
			draw: paintBoard,
			look: g => g.say(boardText(g))
		},
		{
			id: 'traders',
			name: 'Traders',
			x: 20,
			y: 62,
			width: 280,
			height: 40,
			draw: paintTraders,
			look: g => g.say('Traders, shouting at the board. The board does not listen either.')
		},
		counter('orionShares', 'Orion Systems', 20, g => invest(g, 'Orion Systems. Excellent choice, sir. Games are the future.')),
		counter('glassShares', 'Bohemia Glass', 68, g => invest(g, 'Bohemia Glass. Excellent choice, sir. Glass never breaks. Well, hardly ever.')),
		counter('millShares', 'Moravia Mills', 116, g => invest(g, 'Moravia Mills. Excellent choice, sir. People will always need flour.')),
		counter('sales', 'Share sales', 172, sellShares),
		counter('gold', 'Gold', 220, buyGold),
		counter('currency', 'Currency exchange', 268, async g => {
			await g.say('broker', 'Dollars into crowns, sir?');
			await g.say('Macrospore pays me in dollars. I\'ll keep them, thank you.');
		})
	]
};

//news for the morning after a night, while Marinel holds shares
export function marketNews(g) {
	return g.has('shares') ? news[nightsHeld(g) - 1] : undefined;
}

//The prices of the shares and of gold as the story goes: the shares fall and gold rises until the third night, then it is the other way round.
export function prices(g) {
	const day = marketDay(g),
		turned = day === 3;

	return [
		...shares.map(([name, price]) => ({ name, price: Math.round(price * (shareCourse[day] ?? 1)), up: turned })),
		{ name: 'Gold', price: Math.round(goldPrice * (goldCourse[day] ?? 1)), up: !turned }
	];
}

//how many nights into Marinel's investment the market is, 3 once the shares have soared, or null while he has none
function marketDay(g) {
	if (soaring(g) || g.has('fortune') || g.has('gold') || g.flag('goldLeft'))
		return 3;

	return g.has('shares') ? nightsHeld(g) : null;
}

function counter(id, name, x, interact) {
	return {
		id,
		name,
		x,
		y: 110,
		width: 36,
		height: 46,
		walkTo: { x: x + 18, y: 168, dir: 'N' },
		look: g => g.say('A counter with a clerk behind a little window.'),
		interact
	};
}

async function invest(g, praise) {
	if (g.has('shares')) {
		await g.say('broker', 'You hold shares already, sir. Patience is the whole trick.');
		return;
	}

	if (g.has('fortune') || g.has('gold')) {
		await g.say('No more shares. Once was exciting enough.');
		return;
	}

	if (!g.has('savings')) {
		await g.say('broker', 'Invest what, sir? Your smile?');
		return;
	}

	g.sound('paper');
	g.take('savings');
	g.give('shares');
	g.setFlag('sharesDay', g.flag('days') || 0);
	await g.say('broker', praise);
	await g.say('Famous last words.');
}

//before the third night the shares sell at a loss, but the money can be invested again
async function sellShares(g) {
	if (!g.has('shares')) {
		await g.say('broker', 'Nothing to sell, sir.');
		return;
	}

	if (soaring(g)) {
		g.sound('paper');
		g.take('shares');
		g.give('fortune');
		await g.say('broker', 'Up four hundred percent, sir! Congratulations!');
		await g.say('And gold has never been cheaper. Funny how that works.');
		return;
	}

	await g.say('broker', 'Sell now, sir? At this price you would get back half.');
	if (await g.choose(['Sell anyway.', 'Hold.']) === 1)
		return;

	g.sound('paper');
	g.take('shares');
	g.give('savings');
	g.setFlag('soldEarly');
	await g.say('broker', 'Half, as promised.');
	await g.say('Uvula would not approve.');
}

async function buyGold(g) {
	if (g.has('gold') || g.flag('goldLeft')) {
		await g.say('broker', 'One pile is plenty, sir. Even for a dragon.');
		return;
	}

	if (g.has('fortune')) {
		g.sound('gold');
		g.take('fortune');
		g.give('gold');
		await g.say('broker', 'A pile of gold, at the lowest price in history. Shall I wrap it?');
		await g.say('I\'ll carry it. Somehow.');
		return;
	}

	if (g.has('shares')) {
		await g.say('broker', 'Sell your shares first, sir. Two windows down.');
		return;
	}

	if (g.has('savings')) {
		await g.say('broker', 'For that, sir, a gold tooth. A pile of gold takes a fortune.');
		return;
	}

	await g.say('broker', 'Gold is for people with money, sir.');
}

function boardText(g) {
	const day = marketDay(g);
	if (day === 3)
		return 'Shares up four hundred percent. Gold at a record low. The traders are crying either way.';

	if (day === null)
		return 'Shares falling, gold rising. Nobody here looks happy.';

	return ['My shares, down two percent. Gold, up.', 'My shares, down a fifth. Gold, up again.', 'My shares, down by half. Gold has never been dearer.'][day];
}

//the prices on the board change all the time, up in green and down in red; the last row is gold, which goes against the shares
function paintBoard(context, time, g) {
	const soared = marketDay(g) === 3;
	for (let row = 0; row < 5; row++) {
		const y = 14 + row * 8,
			turn = Math.floor(time / 1300 + row * 2.3);

		rect(context, 66, y, 90, 3, '#e0c040');
		rect(context, 170, y, 24 + turn * 7 % 16, 3, soared === (row < 4) ? '#40c040' : '#e04040');
		rect(context, 220, y, 34, 3, '#e0e0e0');
	}
}

//the traders on the floor, seen from above, never stand still
function paintTraders(context, time) {
	for (let row = 0; row < 3; row++) {
		for (let x = 24 + row * 5; x < 296; x += 14) {
			const shift = Math.floor(time / 420 + x * 0.7 + row) % 3 - 1,
				y = 70 + row * 10 + (x + row) % 3;

			rect(context, x + shift - 1, y, 9, 6, (x + row) % 4 ? '#3a3a4a' : '#5a4a3a');
			rect(context, x + shift + 1, y - 3, 5, 4, '#d8b090');
			if ((x + row * 3) % 5 === 0 && shift > 0)
				rect(context, x + shift + 8, y - 5, 2, 6, '#d8b090');
		}
	}
}

function paintBackground(context, width, height) {
	//seen from the gallery: the board on the far wall, the floor with the traders, the counters at the near side
	dither(context, 0, 0, width, 60, '#c8c0a8', '#b8b098', 0.3);
	gradient(context, 0, 60, width, height - 60, ['#9a7a5a', '#8a6a4a', '#6a4a2a']);
	rect(context, 56, 4, 208, 52, '#3a3a40');
	rect(context, 60, 8, 200, 44, '#1a1a20');

	//the counters, green to invest and red to sell
	for (let i = 0; i < 6; i++) {
		const x = i < 3 ? 20 + i * 48 : 28 + i * 48;
		polygon(context, [x + 4, 102, x + 32, 102, x + 36, 112, x, 112], i < 3 ? '#3a7a3a' : '#8a2a2a');
		rect(context, x, 112, 36, 44, '#6a5038');
		rect(context, x + 4, 116, 28, 18, '#2a2a30');
		rect(context, x + 8, 120, 20, 14, '#d8b090');
		rect(context, x, 134, 36, 3, '#4a3828');
	}
}
