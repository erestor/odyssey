import { blend, ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { paintPerson } from '../people.js';
import { camera, oval, paintBox, paintInFront, paintShaded, paintShadows, smallLettering } from '../view.js';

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
	'exchange.morningRadioPragueSharesFell', //The morning radio: "Prague shares fell overnight. Analysts advise calm."
	'exchange.morningRadioSharesFall', //The morning radio: "Shares fall for the second night running. Analysts advise calm, and a drink."
	'exchange.morningRadioPragueSharesSoar' //The morning radio: "Prague shares soar! And gold has never been so cheap."
];

//The hall is seen from beside the pit, looking along the wall of the counters towards the door in the wall at its far end: the counters
//stand out from the long wall as six booths, the board hangs over them, and the traders stand in the pit in the near left corner.
//A place in the hall is given as for camera in view.js, and the booths as boxes.
const view = camera([215, 76], 72, 340, -0.45),
	backZ = 268, //how far away the long wall is
	frontZ = 238, //and the fronts of the booths
	endX = -304, //the wall with the door
	ceiling = 130,
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	floor = (...places) => places.flatMap(([right, away]) => place(right, away)),
	at = (right, away, dir) => ({ x: place(right, away)[0], y: place(right, away)[1], dir }),
	face = (context, from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color),
	wall = (context, right, low, high, far, near, color) => polygon(context, view.along(right, low, high, far, near), color),
	rounded = flat => flat.map(Math.round),
	//the booths, three to invest at and three to sell at
	booths = [-290, -254, -218, -176, -140, -104].map(left => ({ left, right: left + 28, high: 64, far: backZ, near: frontZ })),
	board = { left: -276, right: -100, low: 84, high: 118, away: backZ - 3 },
	door = { far: 242, near: 206, high: 66 },
	clock = view.spot(-86, 101, backZ - 1).map(Math.round),
	ashtray = [-70, 242],
	//the brass rail round the pit, with its posts, and the edge of the pit under it
	railZ = 150,
	posts = [-300, -255, -210, -165, -120],
	rail = up => [view.spot(posts[0], up, railZ), view.spot(posts[4], up, railZ)],
	//the traders in the pit, seen from behind: where the top of each head is
	traders = [{ x: 28, y: 153, hair: '#8c8c88', coat: ['#8a8496', '#54506a', '#302e40'] },
		{ x: 72, y: 157, hair: '#3a2a1a', coat: ['#a88860', '#6e5238', '#3e2e22'], waves: true },
		{ x: 114, y: 162, hair: '#5a4632', bald: true, coat: ['#727a94', '#444a62', '#282c3e'] }],
	shoulders = ({ x, y }) => [x - 9, y + 26, x + 9, y + 26, x + 21, y + 30, x + 25, y + 38, x + 26, 200, x - 26, 200, x - 25, y + 38,
		x - 21, y + 30],
	upperArm = ({ x, y }) => [x - 25, y + 42, x - 15, y + 32, x - 24, y + 6, x - 34, y + 10],
	bar = ([[x1, y1], [x2, y2]], thick) => [x1, y1 - thick, x2, y2 - thick, x2, y2 + thick, x1, y1 + thick];

//the stock exchange next to Orion Systems: three counters to invest, three to sell, and the board with the prices
export default {
	name: 'rooms.exchange',
	music: 'indoors',
	background: paintBackground,
	walkArea: [...floor([endX + 6, frontZ - 5], [-40, frontZ - 5]), 319, 187, 319, 199, 120, 199, 114, 195, 0, 173, 0, 161,
		...floor([endX + 6, 198])],
	scaling: { top: 148, topScale: 1, bottom: 199, bottomScale: 1.45 },
	entries: {
		door: { ...at(endX + 22, 224, 'E'), sound: 'door' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'exchange.door',
			polygon: rounded(view.along(endX, 0, door.high, door.far, door.near)),
			walkTo: at(endX + 10, 224, 'W'),
			look: g => g.say('exchange.wayOutBackToNamesti'), //The way out, back to Náměstí Republiky.
			exit: { room: 'orionOutside', entry: 'exchange' }
		},
		{
			id: 'board',
			name: 'exchange.board',
			polygon: rounded(view.facing(board.left - 4, board.right + 4, board.low - 6, board.high + 3, board.away)),
			draw: paintBoard,
			look: g => g.say(boardText(g))
		},
		{
			id: 'pit',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, [
				...[32, 16].map(up => bar(rail(up), 2)),
				...posts.map(post => [...view.spot(post - 1.5, 36, railZ), ...view.spot(post + 1.5, 36, railZ), ...view.spot(post + 1.5, 0, railZ),
					...view.spot(post - 1.5, 0, railZ)]),
				...traders.flatMap(trader => [oval(trader.x, trader.y + 12, 12, 13), shoulders(trader)]),
				upperArm(traders[1])
			], paintBackground)
		},
		{
			id: 'traders',
			name: 'exchange.traders',
			polygon: [0, 199, 0, 186, 16, 180, 17, 156, 28, 151, 34, 152, 35, 126, 53, 126, 53, 150, 62, 160, 72, 155, 84, 160, 86, 172, 102, 170,
				104, 164, 114, 160, 125, 166, 126, 186, 140, 194, 140, 199],
			baseline: 1001,
			draw: paintTraders,
			look: g => g.say('exchange.tradersShoutingAtBoardBoard') //Traders, shouting at the board. The board does not listen either.
		},
		counter('orionShares', 'exchange.orionSystems', 0, g => invest(g, 'exchange.orionSystemsExcellentChoiceSir')), //Orion Systems. Excellent choice, sir. Games are the future.
		counter('glassShares', 'exchange.bohemiaGlass', 1, g => invest(g, 'exchange.bohemiaGlassExcellentChoiceSir')), //Bohemia Glass. Excellent choice, sir. Glass never breaks. Well, hardly ever.
		counter('millShares', 'exchange.moraviaMills', 2, g => invest(g, 'exchange.moraviaMillsExcellentChoiceSir')), //Moravia Mills. Excellent choice, sir. People will always need flour.
		counter('sales', 'exchange.shareSales', 3, sellShares),
		counter('gold', 'exchange.gold', 4, buyGold),
		counter('currency', 'exchange.currencyExchange', 5, async g => {
			await g.say('broker', 'exchange.dollarsIntoCrownsSir'); //Dollars into crowns, sir?
			await g.say('exchange.macrosporePaysMeInDollars'); //Macrospore pays me in dollars. I'll keep them, thank you.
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

function counter(id, name, index, interact) {
	const { left, right, high, near } = booths[index];
	return {
		id,
		name,
		polygon: rounded(view.facing(left, right, 0, high + 2, near)),
		walkTo: at((left + right) / 2 + 4, frontZ - 9, 'N'),
		look: g => g.say('exchange.counterWithClerkBehindLittle'), //A counter with a clerk behind a little window.
		interact
	};
}

async function invest(g, praise) {
	if (g.has('shares')) {
		await g.say('broker', 'exchange.youHoldSharesAlreadySir'); //You hold shares already, sir. Patience is the whole trick.
		return;
	}

	if (g.has('fortune') || g.has('gold')) {
		await g.say('exchange.noMoreSharesOnce'); //No more shares. Once was exciting enough.
		return;
	}

	if (!g.has('savings')) {
		await g.say('broker', 'exchange.investWhatSirYourSmile'); //Invest what, sir? Your smile?
		return;
	}

	g.sound('paper');
	g.take('savings');
	g.give('shares');
	g.setFlag('sharesDay', g.flag('days') || 0);
	await g.say('broker', praise);
	await g.say('exchange.famousLastWords'); //Famous last words.
}

//before the third night the shares sell at a loss, but the money can be invested again
async function sellShares(g) {
	if (!g.has('shares')) {
		await g.say('broker', 'exchange.nothingToSellSir'); //Nothing to sell, sir.
		return;
	}

	if (soaring(g)) {
		g.sound('paper');
		g.take('shares');
		g.give('fortune');
		await g.say('broker', 'exchange.upFourHundredPercentSir'); //Up four hundred percent, sir! Congratulations!
		await g.say('exchange.andGoldHasNeverBeen'); //And gold has never been cheaper. Funny how that works.
		return;
	}

	await g.say('broker', 'exchange.sellNowSirAtThis'); //Sell now, sir? At this price you would get back half.
	if (await g.choose(['exchange.sellAnyway', 'exchange.hold']) === 1) //Sell anyway. | Hold.
		return;

	g.sound('paper');
	g.take('shares');
	g.give('savings');
	g.setFlag('soldEarly');
	await g.say('broker', 'exchange.halfAsPromised'); //Half, as promised.
	await g.say('exchange.uvulaWouldNotApprove'); //Uvula would not approve.
}

async function buyGold(g) {
	if (g.has('gold') || g.flag('goldLeft')) {
		await g.say('broker', 'exchange.onePileIsPlentySir'); //One pile is plenty, sir. Even for a dragon.
		return;
	}

	if (g.has('fortune')) {
		g.sound('gold');
		g.take('fortune');
		g.give('gold');
		await g.say('broker', 'exchange.pileOfGoldAtLowest'); //A pile of gold, at the lowest price in history. Shall I wrap it?
		await g.say('exchange.illCarryItSomehow'); //I'll carry it. Somehow.
		return;
	}

	if (g.has('shares')) {
		await g.say('broker', 'exchange.sellYourSharesFirstSir'); //Sell your shares first, sir. Two windows down.
		return;
	}

	if (g.has('savings')) {
		await g.say('broker', 'exchange.forThatSirGoldTooth'); //For that, sir, a gold tooth. A pile of gold takes a fortune.
		return;
	}

	await g.say('broker', 'exchange.goldIsForPeople'); //Gold is for people with money, sir.
}

function boardText(g) {
	const day = marketDay(g);
	if (day === 3)
		return 'exchange.sharesUpFourHundredPercent'; //Shares up four hundred percent. Gold at a record low. The traders are crying either way.

	if (day === null)
		return 'exchange.sharesFallingGoldRisingNobody'; //Shares falling, gold rising. Nobody here looks happy.

	return ['exchange.mySharesDownTwoPercent', 'exchange.mySharesDownFifthGold', 'exchange.mySharesDownByHalf'][day]; //My shares, down two percent. Gold, up. | My shares, down a fifth. Gold, up again. | My shares, down by half. Gold has never been dearer.
}

//the prices on the board change all the time, up in green and down in red; the last row is gold, which goes against the shares
function paintBoard(context, time, g) {
	const soared = marketDay(g) === 3,
		{ left, away } = board;

	for (let row = 0; row < 5; row++) {
		const up = 108.5 - row * 5,
			turn = Math.floor(time / 1300 + row * 2.3);

		face(context, left + 6, left + 84, up - 2.4, up, away, '#e0c040');
		face(context, left + 98, left + 118 + turn * 7 % 14, up - 2.4, up, away, soared === (row < 4) ? '#40c040' : '#e04040');
		face(context, left + 140, left + 170, up - 2.4, up, away, '#e0e0e0');
	}
}

//the trader in the middle waves his slip at the board
function paintTraders(context, time) {
	const { x, y, coat } = traders[1],
		hand = x - 29 + (Math.floor(time / 380) % 3 - 1) * 4;

	track(context, [[x - 29, y + 9], [hand, y - 8]], coat[2], 9);
	track(context, [[x - 30, y + 9], [hand - 1, y - 8]], coat[1], 6);
	rect(context, hand - 5, y - 13, 9, 2, '#f0ece0');
	rect(context, hand - 4, y - 19, 7, 6, '#c89878');
	rect(context, hand - 4, y - 19, 2, 6, '#e8bc94');
	rect(context, hand - 3, y - 30, 8, 12, '#f8f8f0');
	rect(context, hand - 3, y - 30, 1, 12, '#ffffff');
	for (const line of [27, 24, 21])
		rect(context, hand - 1, y - line, 5, 1, '#9a9aa8');
}

//The light: the same clear autumn afternoon as on Náměstí Republiky outside, the sun low behind the wall with the door. It glares in
//the window over the door and falls through it and the glass of the door in dusty shafts along the hall; the long wall is lit warm
//near the door and darker towards the near end. The booths stand against that light: their awnings and the edges turned to the door
//are lit, their fronts in soft shade, the sides we see darker still, and their shadows lie along the floor towards us. The men in
//the pit have the light on their left shoulders.
function paintBackground(context, width, height) {
	paintFloor(context, width, height);
	paintCeiling(context);
	paintEndWall(context);
	paintLongWall(context);
	paintLight(context, width, height);
	booths.forEach((booth, index) => paintBooth(context, booth, index));
	paintNear(context);
	paintPit(context);
	finish(context, width, height, { light: '#fff0c8', shade: '#1e1a2c', tone: 0.18, vignette: 0.4, colors: 192 });
}

//stone tiles, their joints running along the hall and across it
function paintFloor(context, width, height) {
	blend(context, 0, 0, width, height, ['#5a4c40', '#5a4c40', '#d0bc92', '#c8b48c', '#a8946e', '#7e6c52'], 24);
	for (let away = backZ; away > 80; away -= 20)
		track(context, [view.spot(endX, 0, away), view.spot(80, 0, Math.max(away, 100))], fade('#3a2a1a', 0.4), 1);

	for (let right = endX; right < 80; right += 20)
		track(context, [view.spot(right, 0, backZ), view.spot(right, 0, right > 20 ? 110 : 70)], fade('#3a2a1a', 0.32), 1);

	speckle(context, 0, 140, width, 60, fade('#e8d8b8', 0.5), 140, 92);
	speckle(context, 0, 140, width, 60, fade('#4a3a2a', 0.3), 90, 93);
}

//the ceiling, of which only a corner shows
function paintCeiling(context) {
	paintShaded(context, [...view.spot(endX, ceiling, 150), ...view.spot(endX, ceiling, backZ), ...view.spot(80, ceiling, backZ), 320, 0, 0, 0],
		['#4e4238', '#6a5a4a', '#7c6c58'], 8);
	for (const away of [backZ - 30, backZ - 70])
		track(context, [view.spot(endX, ceiling, away), view.spot(80, ceiling, away)], fade('#2a2030', 0.35), 1);
}

//the wall at the far end: the glass door to the square with the green sign of the exit over it, and the arched window the sun glares in
function paintEndWall(context) {
	const arch = [[202, 78], [202, 104], [208, 113], [216, 118], [224, 120], [232, 118], [240, 113], [246, 104], [246, 78]]
		.flatMap(([away, up]) => view.spot(endX, up, away));

	paintShaded(context, view.along(endX, 0, ceiling, backZ, 150), ['#8a7a64', '#a8987c', '#9a8a70', '#7a6a58'], 10);
	wall(context, endX, 0, 26, backZ, 150, '#5a4230');
	wall(context, endX, 25, 26, backZ, 150, '#a88458');
	polygon(context, [[200, 76], [200, 105], [207, 115], [216, 120], [224, 122], [232, 120], [241, 115], [248, 105], [248, 76]]
		.flatMap(([away, up]) => view.spot(endX, up, away)), '#e8dcc0');
	polygon(context, arch, '#fff4d8');
	wall(context, endX, 78, 92, 246, 202, '#f8e4b8');
	for (const away of [216, 232])
		wall(context, endX, 78, 119, away + 1, away, '#c0a880');

	wall(context, endX, 96, 97.5, 246, 202, '#c0a880');
	wall(context, endX, 0, door.high + 2, door.far + 2, door.near - 2, '#4a3420');
	wall(context, endX, 2, door.high, door.far, door.near, '#f0e4c0');
	wall(context, endX, 2, 30, door.far, door.near, '#d8c8a0');
	wall(context, endX, 2, 12, door.far, door.near, '#a89878');
	wall(context, endX, 0, door.high, 225, 223, '#4a3420');
	wall(context, endX, 30, 32, door.far, door.near, '#c8a848');
	for (const [far, near] of [[229, 227], [221, 219]])
		wall(context, endX, 26, 38, far, near, '#e0c060');

	wall(context, endX + 0.1, 68, 75, 234, 212, '#1a5a2a');
	smallLettering(context, 'VEN', ...view.spot(endX, 74, 216).map(Math.round), '#f0f0e0');
	glow(context, ...view.spot(endX, 100, 224), 44, 40, '#fffae8', 0.55, 14);
	glow(context, ...view.spot(endX, 40, 224), 26, 40, '#fff4d8', 0.35, 12);
	glow(context, ...view.spot(endX, 71, 223), 14, 8, '#60e080', 0.25, 10);
}

//the long wall: panelled below, the board with its heading and the ticker under it above the booths, the clock at its near end
function paintLongWall(context) {
	const { left, right, low, high, away } = board;
	paintShaded(context, view.facing(endX, 80, 0, ceiling, backZ), ['#f0e0b8', '#dccca4', '#c4b490', '#a4967c', '#8a7c6c'], 16, true);
	face(context, endX, 80, 0, 28, backZ, '#6a4c32');
	face(context, endX, 80, 27, 28.5, backZ, '#b08c5c');
	face(context, endX, 80, ceiling - 7, ceiling, backZ, '#b8a47c');
	face(context, endX, 80, ceiling - 8, ceiling - 7, backZ, '#e0c060');
	for (const from of [endX + 2, -70, 30]) {
		face(context, from, from + 8, 0, ceiling - 8, backZ - 3, '#e8dcc0');
		face(context, from, from + 1.5, 0, ceiling - 8, backZ - 3, '#fff4dc');
		wall(context, from + 8, 0, ceiling - 8, backZ, backZ - 3, '#9a8a70');
		face(context, from - 1, from + 9, ceiling - 14, ceiling - 8, backZ - 4, '#c8a848');
		face(context, from - 1, from + 9, ceiling - 9.5, ceiling - 8, backZ - 4, '#f0d878');
	}

	face(context, left - 4, right + 4, low - 6, high + 3, away, '#34343a');
	face(context, left - 4, right + 4, high + 2, high + 3, away, '#8a8478');
	face(context, left - 4, left - 3, low - 6, high + 3, away, '#6a6660');
	wall(context, right + 4, low - 6, high + 3, backZ, away, '#1e1e24');
	face(context, left, right, low, high, away, '#16161c');
	face(context, left, right, high - 5.5, high, away, '#24242e');
	face(context, left, right, low - 5, low - 1, away, '#0e0e12');
	for (const [text, from] of [['BURZA', left + 6], ['KURZ', left + 98]]) {
		for (const [index, letter] of [...text].entries())
			smallLettering(context, letter, ...view.spot(from + index * 4.2, high - 0.4, away).map(Math.round), '#9a9070');
	}

	glow(context, ...view.spot((left + right) / 2, 100, away), 110, 34, '#405070', 0.12, 10);
	ellipse(context, clock[0], clock[1], 11, 11, '#3a3a40');
	ellipse(context, clock[0], clock[1], 9, 9, '#f0ece0');
	ellipse(context, clock[0] - 2, clock[1] - 2, 5, 5, '#fffcf0');
	for (const [x, y] of [[0, -8], [7, 0], [0, 7], [-8, 0]])
		rect(context, clock[0] + x, clock[1] + y, 1, 1, '#3a3a40');

	rect(context, clock[0], clock[1] - 6, 1, 6, '#1a1a1a');
	rect(context, clock[0] - 4, clock[1], 5, 1, '#1a1a1a');
}

//the sun on the floor and in the dust, and the shadows of the booths
function paintLight(context, width, height) {
	polygon(context, [...view.spot(endX, 0, 242), ...view.spot(-90, 0, 226), ...view.spot(-110, 0, 176), ...view.spot(endX, 0, 206)],
		fade('#fff0c0', 0.34));
	polygon(context, [...view.spot(endX, 104, 244), ...view.spot(-60, 0, 215), ...view.spot(-70, 0, 150), ...view.spot(endX, 80, 204)],
		fade('#fff4d8', 0.07));
	polygon(context, [...view.spot(endX, 116, 232), ...view.spot(-150, 0, 220), ...view.spot(-160, 0, 188), ...view.spot(endX, 96, 214)],
		fade('#fff4d8', 0.06));
	paintShadows(context, width, height, [
		...booths.map(({ left, right, near }) => view.flat(left + 4, right + 26, 0, near, near - 14)),
		[...view.spot(-58, 0, 254), ...view.spot(-34, 0, 240), ...view.spot(-38, 0, 232), ...view.spot(-62, 0, 246)]
	], '#2a1c2c', 0.4);
}

//the clerks, each in a green eyeshade
const eyeshade = context => context.shape([[3.4, 2.6], [12.6, 2.6], [13.6, 4.4], [8, 5.2], [2.4, 4.4]], '#2a7a3a'),
	clerks = [
		{ coat: '#505054', hair: '#a8a8a0', cut: 'receding', wear: eyeshade },
		{ coat: '#34425e', hair: '#3a2a1a', moustache: true, wear: eyeshade },
		{ coat: '#505054', hair: '#6a4a2a', build: 'woman', cut: 'bun', wear: eyeshade }
	].map(look => ({ ...look, top: 'jacket', inner: '#e8e8e0', tie: '#8a2a2a' }));

//A booth, green to invest and red to sell: a striped awning lit on top, a brass grille with a clerk in an eyeshade behind it, a shelf
//and a number. Its front is in the shade of the light behind it, the side still darker.
function paintBooth(context, booth, index) {
	const { left, right, high, near } = booth,
		middle = (left + right) / 2,
		[color, light, dark] = index < 3 ? ['#2e6a34', '#5a9a5a', '#1c4424'] : ['#7a2426', '#b04a44', '#501618'];

	paintBox(context, view, booth, { top: '#9a7a54', side: '#36261a' });
	paintShaded(context, view.facing(left, right, 0, high, near), ['#6e5238', '#8a6a48', '#7a5c40', '#5e4630'], 8);
	face(context, left, left + 1, 0, high, near, '#b89060');
	face(context, left + 3, right - 3, 30, 54, near, '#22222a');
	paintPerson(context, ...view.spot(middle, -4, near), 54 * view.scale(near, middle), clerks[index % 3], { low: view.spot(middle, 30, near)[1] });
	for (let grille = left + 5; grille < right - 3; grille += 4.4)
		track(context, [view.spot(grille, 31, near), view.spot(grille, 54, near)], '#c8a848', 1);

	face(context, left + 3, right - 3, 53, 54.2, near, '#e0c060');
	face(context, left, right, 54.2, high, near, fade('#1a1028', 0.35));
	paintBox(context, view, { left: left + 1, right: right - 1, low: 27, high: 30, far: near, near: near - 5 },
		{ top: '#c8a070', side: '#2e2016', front: '#7a5a3a' });
	face(context, middle - 5, middle + 5, 30, 31, near - 2, '#c8a848');
	face(context, left + 4, right - 4, 6, 23, near, '#4a3828');
	face(context, left + 4, right - 4, 22, 23, near, '#8a7050');
	face(context, middle - 4, middle + 4, 9, 20, near, '#c8a848');
	face(context, middle - 4, middle - 3, 9, 20, near, '#f0d878');
	smallLettering(context, String(index + 1), ...view.spot(middle - 1.4, 17.5, near).map(Math.round), '#2a1a0a');
	polygon(context, [...view.spot(right + 2, 66, near), ...view.spot(right + 2, 54, near - 12), ...view.spot(right + 2, 54, near)], dark);
	polygon(context, [...view.spot(left - 2, 66, near), ...view.spot(right + 2, 66, near), ...view.spot(right + 2, 54, near - 12),
		...view.spot(left - 2, 54, near - 12)], color);
	for (let stripe = left + 2; stripe < right; stripe += 8) {
		polygon(context, [...view.spot(stripe, 66, near), ...view.spot(stripe + 4, 66, near), ...view.spot(stripe + 4, 54, near - 12),
			...view.spot(stripe, 54, near - 12)], light);
	}

	track(context, [view.spot(left - 2, 66, near), view.spot(right + 2, 66, near)], '#fff0c8', 1);
	face(context, left - 2, right + 2, 51, 54, near - 12, dark);
	for (let scallop = left; scallop < right + 2; scallop += 8)
		face(context, scallop, scallop + 4, 51, 54, near - 12, color);
}

//by the near end of the long wall: a fern in its pot and an ashtray on a brass stand
function paintNear(context) {
	const [x, y] = view.spot(-58, 15, 255).map(Math.round),
		[ashX, ashY] = view.spot(ashtray[0], 30, ashtray[1]).map(Math.round),
		foot = view.spot(ashtray[0], 0, ashtray[1]).map(Math.round);

	paintBox(context, view, { left: -64, right: -52, high: 14, far: 261, near: 249 }, { top: '#e0905a', side: '#5a2e1c', front: '#8a4a2c' });
	face(context, -64, -62.5, 0, 14, 249, '#b06a40');
	paintBox(context, view, { left: -65, right: -51, low: 14, high: 16, far: 262, near: 248 }, { top: '#e0905a', side: '#6a3620', front: '#a85a34' });
	for (const [right, up] of [[-17, 16], [-11, 30], [-3, 36], [6, 32], [14, 18], [9, 8], [-13, 6]]) {
		track(context, [[x, y], [x + right, y - up]], '#1c5226', 3);
		track(context, [[x, y - 1], [x + right - 1, y - up - 1]], '#6aa848', 1);
	}

	rect(context, foot[0] - 1, ashY, 2, foot[1] - ashY, '#a88630');
	rect(context, foot[0] - 1, ashY, 1, foot[1] - ashY, '#f0d878');
	ellipse(context, ashX, ashY, 6, 2, '#e0c060');
	ellipse(context, ashX, ashY, 4, 1, '#6a5420');
	ellipse(context, foot[0], foot[1], 5, 2, '#a08030');
}

//the pit in the near corner, a step lower than the hall: its brass rail, and three traders with their backs to us
function paintPit(context) {
	const [[x1, y1], [x2, y2]] = rail(0);
	polygon(context, [x1, y1, x2, y2, x2, 200, x1, 200], '#4a3c34');
	track(context, [[x1, y1], [x2, y2]], '#e0d0a8', 1);
	track(context, [[x1, y1 + 2], [x2, y2 + 2]], '#2a2020', 2);
	for (const post of posts) {
		const [x, top] = view.spot(post, 36, railZ).map(Math.round),
			low = view.spot(post, 0, railZ)[1],
			wide = Math.round(view.scale(railZ, post) * 3);

		rect(context, x - 1, top, wide, low - top, '#a88630');
		rect(context, x - 1, top, 1, low - top, '#f8e090');
		rect(context, x - 1 + wide - 1, top, 1, low - top, '#6a5420');
		ellipse(context, x, top - 2, wide, wide, '#c8a848');
		ellipse(context, x - 1, top - 3, wide - 2, wide - 2, '#f8e8a0');
	}

	for (const up of [32, 16]) {
		polygon(context, bar(rail(up), 2), '#c8a848');
		track(context, rail(up).map(([x, y]) => [x, y - 2]), '#f8e8a0', 1);
		track(context, rail(up).map(([x, y]) => [x, y + 1]), '#7a6024', 1);
	}

	traders.forEach(trader => paintTrader(context, trader));
}

//a man seen from behind, from the chest up; the one who waves has his arm up, the hand with the slip is painted as it moves
function paintTrader(context, trader) {
	const { x, y, hair, bald, coat, waves } = trader;
	paintShaded(context, shoulders(trader), coat, 8, true);
	rect(context, x, y + 31, 1, 170, fade('#14121c', 0.35));
	polygon(context, [x - 21, y + 30, x - 9, y + 26, x - 9, y + 28, x - 23, y + 34], fade('#fff0c8', 0.35));
	if (waves) {
		polygon(context, upperArm(trader), coat[1]);
		polygon(context, [x - 34, y + 10, x - 24, y + 6, x - 22, y + 12, x - 31, y + 16], coat[0]);
		track(context, [[x - 33, y + 11], [x - 25, y + 41]], coat[0], 1);
	}

	rect(context, x - 5, y + 19, 10, 8, '#b88868');
	rect(context, x - 5, y + 19, 3, 8, '#e8bc94');
	rect(context, x - 8, y + 25, 16, 2, '#f0ece0');
	ellipse(context, x - 9, y + 13, 2, 3, '#e8bc94');
	ellipse(context, x + 9, y + 13, 2, 3, '#a87858');
	ellipse(context, x, y + 11, 9, 11, hair);
	if (bald) {
		ellipse(context, x, y + 8, 7, 8, '#c89c78');
		ellipse(context, x - 2, y + 6, 4, 5, '#e8bc94');
	}
	else
		ellipse(context, x - 3, y + 7, 4, 6, fade('#fff0c8', 0.2));
}

//the ticker runs under the board, slips of paper float down over the pit, the clock goes, and smoke rises from the ashtray
function paintLife(context, time) {
	const run = Math.floor(time / 60),
		hand = time / 60000 * Math.PI * 2,
		[ashX, ashY] = view.spot(ashtray[0], 31, ashtray[1]);

	for (let right = board.left; right < board.right; right += 2) {
		if ((right + run) * 7 % 11 < 5 && (right + run) % 23 > 3)
			rect(context, ...view.spot(right, board.low - 2, board.away).map(Math.round), 1, 2, (right + run) % 46 < 23 ? '#40c040' : '#e04040');
	}

	for (const [x, offset] of [[22, 0], [58, 1700], [100, 3100]]) {
		const fall = (time + offset) % 5000 / 5000;
		rect(context, x + Math.round(Math.sin(fall * 12) * 4), Math.round(96 + fall * 60), 2, 1 + Math.floor(fall * 8) % 2, '#f8f8f0');
	}

	track(context, [clock, [clock[0] + Math.sin(hand) * 7, clock[1] - Math.cos(hand) * 7]], '#c02020', 1);
	for (let puff = 0; puff < 3; puff++) {
		const age = (time / 2600 + puff / 3) % 1;
		ellipse(context, ashX + Math.sin(age * 6 + puff) * 2, ashY - 3 - age * 18, 1 + age * 2, 1 + age * 2, fade('#e8e8e8', 0.3 * (1 - age)));
	}
}
