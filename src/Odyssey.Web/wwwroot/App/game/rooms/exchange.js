import { dither, ellipse, fade, finish, glow, gradient, polygon, rect, speckle, track } from '../../engine/paint.js';
import { smallLettering } from '../view.js';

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
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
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
			rect(context, x + shift + 1, y - 4, 5, 2, (x + row) % 3 ? '#3a2a1a' : '#a8a8a0');
			if ((x + row * 3) % 5 === 0 && shift > 0) {
				rect(context, x + shift + 8, y - 5, 2, 6, '#d8b090');
				rect(context, x + shift + 7, y - 8, 3, 3, '#f8f8f0');
			}
		}
	}
}

function paintBackground(context, width, height) {
	//seen from the gallery: the board on the far wall, the floor with the traders, the counters at the near side
	dither(context, 0, 0, width, 60, '#c8c0a8', '#b8b098', 0.3);
	gradient(context, 0, 60, width, height - 60, ['#9a7a5a', '#8a6a4a', '#6a4a2a']);
	paintHall(context, width);
	paintPit(context, width);
	paintCounters(context);
	paintNear(context, width, height);
	finish(context, width, height, { light: '#fff0c8', shade: '#1a1a28', tone: 0.15, vignette: 0.4, colors: 192 });
}

//the far wall: arched windows and columns on both sides of the board, which has its heading and a ticker under it
function paintHall(context, width) {
	rect(context, 0, 0, width, 3, '#8a8068');
	for (const x of [8, 276]) {
		rect(context, x - 2, 14, 40, 44, '#e8e0c8');
		ellipse(context, x + 18, 16, 20, 10, '#e8e0c8');
		rect(context, x, 16, 36, 42, '#a8c8e8');
		ellipse(context, x + 18, 17, 18, 8, '#a8c8e8');
		rect(context, x, 40, 36, 18, '#c8d8e8');
		for (const bar of [11, 23])
			rect(context, x + bar, 10, 2, 48, '#e8e0c8');

		rect(context, x, 34, 36, 2, '#e8e0c8');
	}

	for (const x of [48, 266]) {
		rect(context, x, 3, 6, 57, '#e8e0c8');
		rect(context, x + 4, 3, 2, 57, '#a8a088');
		rect(context, x - 1, 3, 8, 3, '#c8a848');
		rect(context, x - 1, 56, 8, 4, '#d8d0b8');
	}

	rect(context, 56, 4, 208, 52, '#3a3a40');
	rect(context, 56, 4, 208, 1, '#6a6a70');
	rect(context, 60, 8, 200, 44, '#1a1a20');
	rect(context, 60, 8, 200, 4, '#2a2a34');
	smallLettering(context, 'BURZA', 66, 8, '#8a8a70');
	smallLettering(context, 'KURZ', 170, 8, '#8a8a70');
	rect(context, 60, 52, 200, 4, '#101014');
	rect(context, 0, 58, width, 3, '#5a4028');
	rect(context, 0, 58, width, 1, '#c8a848');
}

//the trading floor: parquet round the ring of the pit, with slips of paper trodden into it
function paintPit(context, width) {
	for (let y = 64; y < 102; y += 6)
		rect(context, 0, y, width, 1, fade('#3a2410', 0.3));

	for (let x = 0; x < width; x += 16)
		rect(context, x, 61, 1, 41, fade('#3a2410', 0.2));

	ellipse(context, 160, 82, 130, 19, fade('#c8a848', 0.5));
	ellipse(context, 160, 82, 127, 17, '#8a6a4a');
	ellipse(context, 160, 82, 60, 8, fade('#5a3a20', 0.5));
	speckle(context, 10, 62, 300, 40, '#f0ece0', 70, 91);
	polygon(context, [10, 61, 44, 61, 70, 102, 16, 102], fade('#fff8d8', 0.12));
	polygon(context, [276, 61, 310, 61, 304, 102, 250, 102], fade('#fff8d8', 0.12));
}

//the counters, green to invest and red to sell: striped awnings, brass grilles, clerks with eyeshades, a number on each
function paintCounters(context) {
	for (let i = 0; i < 6; i++) {
		const x = i < 3 ? 20 + i * 48 : 28 + i * 48,
			[color, light] = i < 3 ? ['#3a7a3a', '#5a9a5a'] : ['#8a2a2a', '#aa4a4a'];

		polygon(context, [x + 4, 102, x + 32, 102, x + 36, 112, x, 112], color);
		for (let stripe = 0; stripe < 4; stripe++)
			polygon(context, [x + 7 + stripe * 7, 102, x + 10 + stripe * 7, 102, x + 9 + stripe * 9, 112, x + 5 + stripe * 9, 112], light);

		for (let scallop = 0; scallop < 6; scallop++)
			ellipse(context, x + 3 + scallop * 6, 112, 3, 2, color);

		rect(context, x, 112, 36, 44, '#6a5038');
		rect(context, x + 30, 112, 6, 44, '#584028');
		rect(context, x + 4, 116, 28, 18, '#2a2a30');
		rect(context, x + 11, 126, 14, 8, i % 2 ? '#3a4a6a' : '#5a5a5a');
		rect(context, x + 14, 119, 8, 8, '#d8b090');
		rect(context, x + 14, 118, 8, 2, i % 3 ? '#3a2a1a' : '#a8a8a0');
		rect(context, x + 13, 121, 10, 1, '#2a7a3a');
		rect(context, x + 16, 123, 1, 1, '#1a1a1a');
		rect(context, x + 19, 123, 1, 1, '#1a1a1a');
		for (let bar = 6; bar < 32; bar += 5)
			rect(context, x + bar, 116, 1, 13, '#c8a848');

		rect(context, x + 4, 116, 28, 1, '#c8a848');
		rect(context, x, 134, 36, 3, '#4a3828');
		rect(context, x, 134, 36, 1, '#8a7050');
		rect(context, x + 12, 132, 12, 2, '#c8a848');
		rect(context, x + 5, 141, 20, 11, '#5a4430');
		rect(context, x + 5, 141, 20, 1, '#8a7050');
		rect(context, x + 12, 143, 8, 7, '#c8a848');
		smallLettering(context, String(i + 1), x + 14, 144, '#2a1a0a');
	}

	rect(context, 157, 96, 10, 60, '#d8d0b8');
	rect(context, 165, 96, 2, 60, '#a8a088');
	ellipse(context, 162, 106, 6, 6, '#3a3a40');
	ellipse(context, 162, 106, 5, 5, '#f0ece0');
	rect(context, 162, 102, 1, 4, '#1a1a1a');
	rect(context, 159, 106, 4, 1, '#1a1a1a');
	rect(context, 159, 120, 6, 12, '#1a1a1a');
	rect(context, 160, 122, 4, 4, '#8a8a90');
	track(context, [[161, 132], [158, 140], [162, 144]], '#1a1a1a', 1);
}

//the customers' side: stone tiles worn in front of the counters, a fern, an ashtray on a stand and a rack of newspapers
function paintNear(context, width, height) {
	gradient(context, 0, 156, width, height - 156, ['#a89878', '#98886a', '#84745a']);
	for (const y of [156, 164, 176, 190])
		rect(context, 0, y, width, 1, fade('#3a2a1a', 0.35));

	for (let x = -160; x < 480; x += 40)
		track(context, [[x, 156], [160 + (x - 160) * 1.5, height]], fade('#3a2a1a', 0.3), 1);

	speckle(context, 0, 158, width, 42, '#c8b898', 120, 92);
	for (let i = 0; i < 6; i++)
		ellipse(context, (i < 3 ? 38 + i * 48 : 46 + i * 48), 162, 14, 3, fade('#5a4a34', 0.3));

	rect(context, 302, 140, 14, 16, '#8a4a2a');
	rect(context, 300, 138, 18, 3, '#a85a34');
	for (const [x, y] of [[296, 122], [302, 114], [312, 112], [319, 124], [298, 134]])
		track(context, [[309, 138], [x, y]], '#2a7a3a', 3);

	rect(context, 253, 138, 2, 18, '#c8a848');
	ellipse(context, 254, 137, 5, 2, '#e0c060');
	ellipse(context, 254, 156, 4, 1, '#a08030');
	rect(context, 2, 96, 12, 3, '#1a5a2a');
	smallLettering(context, 'VEN', 2, 88, '#f0f0e0');
}

//the ticker runs under the board, slips of paper float down over the pit, the clock goes, and smoke rises from the ashtray
function paintLife(context, time) {
	const run = Math.floor(time / 60),
		hand = time / 60000 * Math.PI * 2;

	for (let x = 60; x < 260; x += 2) {
		if ((x + run) * 7 % 11 < 5 && (x + run) % 23 > 3)
			rect(context, x, 53, 1, 2, (x + run) % 46 < 23 ? '#40c040' : '#e04040');
	}

	for (const [x, offset] of [[90, 0], [170, 1700], [236, 3100]]) {
		const fall = (time + offset) % 5000 / 5000;
		rect(context, x + Math.round(Math.sin(fall * 12) * 4), Math.round(58 + fall * 40), 2, 1 + Math.floor(fall * 8) % 2, '#f8f8f0');
	}

	track(context, [[162, 106], [162 + Math.sin(hand) * 4, 106 - Math.cos(hand) * 4]], '#c02020', 1);
	for (let puff = 0; puff < 3; puff++) {
		const age = (time / 2600 + puff / 3) % 1;
		ellipse(context, 254 + Math.sin(age * 6 + puff) * 2, 134 - age * 18, 1 + age * 2, 1 + age * 2, fade('#e8e8e8', 0.3 * (1 - age)));
	}

	glow(context, 26, 40, 20, 26, '#fff8d8', 0.2);
	glow(context, 294, 40, 20, 26, '#fff8d8', 0.2);
}
