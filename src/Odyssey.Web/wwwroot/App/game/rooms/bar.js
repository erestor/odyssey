import { fade, finish, glow, rect, speckle, track } from '../../engine/paint.js';
import { flatWall, paintCornerRoom, paintOn, paintShaded, paintShadows, plane, shadeOn, smallLettering } from '../view.js';

//the barman's shelf, in the order he pours it; Peter Lee gets looser with every glass
export const drinks = [
	{
		barman: 'A beer.',
		peterLee: 'A master accepts. Only because refusing would be rude.'
	},
	{
		barman: 'Slivovice. Plum, homemade.',
		peterLee: 'The crane stance. Very... stable. Very stable crane.'
	},
	{
		barman: 'Becherovka. Herbs, for the health.',
		peterLee: 'Hai-yah! That was the tiger. Or the herbs.'
	},
	{
		barman: 'Fernet. For the stomach.',
		peterLee: 'You are a good student. A good, good student. Want to see the drunken fist? Not drunken. The FIST.'
	},
	{
		barman: 'Absinthe. Green, like the student.',
		peterLee: 'The room is doing kung fu. Very good kung fu. Better than mine.'
	},
	{
		barman: 'From the back. No label. My grandfather never said what it was.',
		peterLee: 'Friend! My dearest friend! Ask me anything. Anything at all.'
	}
];

export const drunk = g => (g.flag('drinks') || 0) >= drinks.length;

//the bar is seen along its length from the near right corner: the counter and the shelf of drinks are nearest, the tables further down
const long = plane(40, 136, 100, 320, 166, 176),
	short = plane(40, 136, 100, 0, 150, 130),
	wall = flatWall(long, 156, [-0.5, 0.8]),
	behind = wall.forward(10),
	counter = wall.forward(16),
	front = wall.forward(22),
	stools = wall.forward(30);

//Peter Lee's bar on Anděl: a barman behind the bar, Peter Lee in front of it, and no other guests
export default {
	name: 'Bar',
	music: 'bar',
	background: paintBackground,
	walkArea: [0, 164, 40, 148, 190, 164, 190, 176, 320, 190, 320, 199, 0, 199],
	scaling: { top: 148, topScale: 0.8, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 62, y: 162, dir: 'S', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('A bar with no guests, a barman, and one kung fu master. That must be him.');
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
			...wall.area(6, 96, 26, 60),
			walkTo: { x: 58, y: 158, dir: 'N' },
			look: g => g.say('The way out to Anděl.'),
			interact: leave
		},
		{
			id: 'counter',
			name: 'Bar',
			...front.area(190, 126, 130, 30),
			baseline: 176,
			draw: paintCounter,
			walkTo: { x: 232, y: 186, dir: 'N' },
			look: g => g.say('The bar. The barman polishes it all day long, for lack of guests.'),
			interact: g => g.say('Better ask the barman.')
		},
		{
			id: 'shelf',
			name: 'Shelf of drinks',
			...wall.area(220, 40, 90, 44),
			look: g => g.say('Beer, slivovice, Becherovka, Fernet, absinthe, and a dusty bottle with no label at the very end.')
		},
		{
			id: 'bill',
			name: 'Bill',
			...counter.area(230, 122, 10, 6),
			baseline: 177,
			visible: g => g.flag('billDue'),
			draw: context => counter.paint(context, 230, 122, 10, 4, '#f0f0e0'),
			walkTo: { x: 246, y: 187, dir: 'N' },
			look: g => g.say('Six drinks on my tab. One of them is older than the barman.'),
			interact: g => g.say('My wallet is for other things. This needs somebody else\'s money.'),
			useItem: {
				cheque: g => payBill(g)
			}
		},
		{
			id: 'tables',
			name: 'Tables',
			...wall.forward(12).area(50, 112, 110, 40),
			look: g => g.say('Empty tables. It\'s early. Or late. In this bar it\'s hard to say.')
		}
	]
};

//the next drink from the shelf, on Marinel's tab; Peter Lee empties every glass at once
export async function serveDrink(g) {
	const count = g.flag('drinks') || 0,
		drink = drinks[count];

	await g.cutscene(async () => {
		if (!count) {
			await g.say('barman', 'And for you?');
			await g.say('Nothing. One of us has to stay sober. Put it on my tab.');
		}
		g.sound('pour');
		await g.say('barman', drink.barman);
		g.sound('gulp');
		await g.narrate('Peter Lee empties the glass.');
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
	await g.say('barman', 'A cheque. Signed with... a kick? He\'s good for it. Mostly.');
}

//the barman does not let Marinel out with the bill unpaid
async function leave(g) {
	if (g.flag('billDue')) {
		await g.say('barman', 'Not so fast. The bill.');
		return;
	}

	await g.goTo('barOutside', 'door');
}

//the barman polishes a glass, round and round, behind the taps, the till and a bowl of peanuts; the stools in front stand empty.
//The neon behind the bar lights its top, and its front, turned away from it, falls into shadow towards the floor
function paintCounter(context, time) {
	const turn = time / 300;
	behind.box(context, 190, 126, 130, 30, 12, '#4a2c1c', '#94604a', '#2e1a10');
	counter.paint(context, 190, 126, 130, 3, fade('#ffa0c8', 0.18));
	for (let panel = 194; panel < 318; panel += 21) {
		front.paint(context, panel, 131, 17, 16, fade('#160806', 0.3));
		front.paint(context, panel, 131, 17, 1, fade('#160806', 0.4));
		front.paint(context, panel, 146, 17, 1, fade('#d88a70', 0.2));
	}

	front.paint(context, 190, 140, 130, 16, fade('#160806', 0.2));
	front.paint(context, 190, 148, 130, 8, fade('#160806', 0.25));
	front.paint(context, 190, 150, 130, 2, '#a88a40');
	front.paint(context, 190, 150, 130, 1, '#e0c060');
	front.paint(context, 190, 126, 130, 1, '#d89078');
	counter.paint(context, 204, 108, 3, 16, '#c8a848');
	counter.paint(context, 212, 108, 3, 16, '#c8a848');
	counter.paint(context, 203, 106, 5, 4, '#2a2a2a');
	counter.paint(context, 211, 106, 5, 4, '#c02020');
	counter.paint(context, 200, 122, 20, 3, '#8a8a90');
	counter.paint(context, 296, 108, 18, 16, '#3a3a3a');
	counter.paint(context, 298, 110, 14, 5, '#40e060');
	counter.paint(context, 298, 117, 14, 5, '#8a8a8a');
	counter.paint(context, 246, 120, 8, 4, '#e8e0d0');
	counter.paint(context, 247, 119, 6, 2, '#c8a060');
	counter.paint(context, 268 + Math.round(Math.cos(turn) * 3), 118, 6, 8, '#c8e0e8');
	counter.paint(context, 266 + Math.round(Math.sin(turn) * 4), 120 + Math.round(Math.cos(turn) * 2), 5, 3, '#f0f0f0');
	for (const x of [206, 284]) {
		stools.paint(context, x + 4, 138, 2, 18, '#5a5460');
		stools.paint(context, x + 5, 138, 1, 18, '#9a8a98');
		stools.paint(context, x, 153, 10, 3, '#5a5460');
		stools.paint(context, x - 1, 134, 12, 4, '#6a1826');
		stools.paint(context, x - 1, 134, 12, 1, '#c84860');
	}
}

//the bar is lit by its own neon over the shelf at the far right, the candles on the tables and the jukebox; a little grey daylight
//comes in through the window and the door at the left. The middle of the room stays dark, and the neon throws the shadows to the left
function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, short, { ceiling: '#1a1016', side: ['#3a1e2a', '#523042'],
		wall: ['#4e2c3c', '#3a1e2e', '#40223a', '#5e3048', '#7a3e5a'], floor: ['#3c2a1e', '#4a3424', '#2c1e14'] });
	paintShaded(context, [0, 0, ...long(1, 1), ...long(0, 1), ...short(1, 1)], ['#120a0e', '#1a1016', '#3a1e30'], 8, true);
	paintWalls(context);
	paintCast(context, width, height);
	paintHangings(context);
	paintShelf(context);
	paintTables(context);
	finish(context, width, height, { light: '#ffc0d8', shade: '#120810', tone: 0.18, vignette: 0.4, colors: 192 });
}

//a piece of the long wall, laid out flat as for wall.paint, shaded through the colors
function shadeWall(context, x, y, width, height, colors, count = 8, across = false) {
	shadeOn(context, long, x / 320, (x + width) / 320, (156 - y - height) / 156, (156 - y) / 156, colors, count, across);
}

//the corners of a piece of a flat wall, for a shadow
function corners(surface, x, y, width, height) {
	return [...surface.at(x, y), ...surface.at(x + width, y), ...surface.at(x + width, y + height), ...surface.at(x, y + height)];
}

//the plum walls darken towards the ceiling, over dark panelling with a lit rail; the door with its glass and bell, the window with
//its café curtain, and the neon over the bar with its glow on the wall
function paintWalls(context) {
	for (let band = 0; band < 5; band++)
		paintOn(context, long, 0, 1, 0.72 + band * 0.06, 1, fade('#12080e', 0.1));

	for (let band = 0; band < 4; band++)
		paintOn(context, short, 0, 1, 0.7 + band * 0.08, 1, fade('#12080e', 0.1));

	shadeOn(context, long, 0, 1, 0, 0.282, ['#3a2216', '#2a170e', '#301a10', '#4a2a1a'], 16, true);
	wall.paint(context, 0, 110, 320, 2, '#5a3420');
	wall.paint(context, 0, 110, 320, 1, '#9a6248');
	for (let x = 4; x < 320; x += 18) {
		wall.paint(context, x, 116, 14, 36, fade('#140804', 0.3));
		wall.paint(context, x, 116, 14, 1, fade('#140804', 0.4));
		wall.paint(context, x, 151, 14, 1, fade('#c88068', 0.15));
	}

	shadeOn(context, short, 0, 1, 0, 0.3, ['#24120c', '#36200f'], 8, true);
	paintOn(context, short, 0, 1, 0.3, 0.32, '#6a3e24');
	glow(context, ...short(0.47, 0.5), 28, 34, '#b8c8e0', 0.2, 12);
	glow(context, ...wall.at(19, 111), 22, 26, '#b8c8e0', 0.15, 12);
	wall.paint(context, 3, 93, 32, 63, '#22120c');
	shadeWall(context, 6, 96, 26, 60, ['#4e2e1e', '#3a2014', '#2a160c'], 8);
	shadeWall(context, 10, 100, 18, 22, ['#c8d4e0', '#98a8c0', '#8a90a8'], 8);
	wall.paint(context, 10, 100, 18, 1, '#e0e8f0');
	wall.paint(context, 12, 106, 14, 7, '#e8e0d0');
	wall.paint(context, 12, 112, 14, 1, fade('#2a3040', 0.4));
	wall.paint(context, 10, 128, 18, 24, fade('#140804', 0.3));
	wall.paint(context, 27, 124, 3, 4, '#c8a848');
	wall.paint(context, 16, 90, 5, 4, '#c8a848');
	wall.paint(context, 16, 90, 2, 1, '#f8e8a0');
	paintOn(context, short, 0.25, 0.7, 0.34, 0.7, '#22140c');
	shadeOn(context, short, 0.28, 0.67, 0.45, 0.67, ['#e0e4ec', '#a8b8cc', '#c8b090'], 8);
	shadeOn(context, short, 0.28, 0.67, 0.37, 0.45, ['#8a5060', '#5a3040'], 4);
	paintOn(context, short, 0.46, 0.48, 0.37, 0.67, '#22140c');
	paintOn(context, short, 0.25, 0.7, 0.34, 0.355, '#a88a80');

	glow(context, ...wall.at(266, 30), 96, 50, '#ff58b8', 0.55, 16);
	glow(context, ...wall.at(290, 28), 36, 18, '#58d8ff', 0.35, 12);
	wall.paint(context, 226, 20, 80, 14, '#1a0c14');
	wall.paint(context, 226, 33, 80, 1, fade('#ff80c8', 0.4));
	const [signX, signY] = wall.at(234, 22);
	//the tubes: a deep colour round a white-hot core
	smallLettering(context, 'BAR', signX + 9, signY + 4, '#e02890');
	smallLettering(context, 'BAR', signX + 8, signY + 4, '#ffc0e8');
	smallLettering(context, 'ANDEL', signX + 29, signY + 2, '#2090d0');
	smallLettering(context, 'ANDEL', signX + 28, signY + 2, '#c0f4ff');
}

//the neon throws the shadows of everything to the left and a little down: the frames and the shelf on the wall, the tables and chairs
//on the floor, and the counter its shadow out over the floor in front of it, where the stools stand
function paintCast(context, width, height) {
	const foot = (x, depth) => wall.forward(depth).at(x, 156),
		shapes = [
			...[[44, 54, 30, 44], [96, 58, 26, 26], [148, 50, 16, 16], [136, 76, 14, 12], [156, 80, 14, 12], [176, 74, 14, 12]]
				.map(([x, y, wide, tall]) => corners(wall, x - 3, y + 3, wide, tall)),
			corners(wall, 212, 42, 98, 52),
			[...foot(190, 22), ...foot(320, 22), 320, 185, 320, 196, ...foot(320, 36), ...foot(190, 36)]
		];

	for (const x of [60, 112]) {
		shapes.push([...foot(x - 8, 0), ...foot(x + 36, 0), ...foot(x + 30, 16), ...foot(x - 16, 16)]);
		shapes.push([...foot(x - 18, 0), ...foot(x, 0), ...foot(x - 2, 11), ...foot(x - 20, 11)]);
		shapes.push([...foot(x + 32, 0), ...foot(x + 48, 0), ...foot(x + 46, 11), ...foot(x + 30, 11)]);
	}

	paintShadows(context, width, height, shapes, '#0e0408', 0.4);
	paintShadows(context, width, height, [[...foot(190, 36), ...foot(320, 36), 320, 197, ...foot(320, 42), ...foot(190, 42)]], '#0e0408',
		0.18);
}

//on the walls: a kung fu poster, darts, a clock and three old photographs, lit from the right by the neon
function paintHangings(context) {
	wall.paint(context, 44, 54, 30, 44, '#d8d0c0');
	wall.paint(context, 73, 54, 1, 44, '#fff0e8');
	wall.paint(context, 46, 56, 26, 40, '#b01c1c');
	wall.paint(context, 54, 62, 8, 8, '#f0d0a0');
	wall.paint(context, 52, 70, 12, 14, '#1a1a1a');
	wall.paint(context, 64, 72, 6, 3, '#1a1a1a');
	wall.paint(context, 48, 78, 5, 3, '#1a1a1a');
	wall.paint(context, 54, 84, 4, 9, '#1a1a1a');
	wall.paint(context, 62, 82, 8, 3, '#1a1a1a');
	wall.paint(context, 48, 57, 22, 3, '#f0e040');
	wall.paint(context, 46, 86, 26, 10, fade('#1a0808', 0.25));
	wall.paint(context, 96, 58, 26, 26, '#2a1a10');
	wall.paint(context, 121, 58, 1, 26, '#8a6248');
	wall.paint(context, 99, 61, 20, 20, '#e0d8c8');
	wall.paint(context, 102, 64, 14, 14, '#1a1a1a');
	wall.paint(context, 105, 67, 8, 8, '#2a7a3a');
	wall.paint(context, 108, 70, 2, 2, '#c02020');
	wall.paint(context, 112, 66, 1, 5, '#f0e040');
	wall.paint(context, 148, 50, 16, 16, '#a88838');
	wall.paint(context, 163, 50, 1, 16, '#f0d878');
	wall.paint(context, 150, 52, 12, 12, '#e8e8d8');
	for (const [x, y] of [[136, 76], [156, 80], [176, 74]]) {
		wall.paint(context, x, y, 14, 12, '#2a1a10');
		wall.paint(context, x + 13, y, 1, 12, '#7a5a40');
		wall.paint(context, x + 2, y + 2, 10, 8, '#a89878');
		wall.paint(context, x + 5, y + 4, 4, 6, '#4a3a2a');
	}
}

//the barman's shelf: a mirror lit by the neon above, two rows of bottles with their labels, glasses hung by the stem, and at the
//very end the dusty one
function paintShelf(context) {
	wall.paint(context, 216, 38, 98, 50, '#2e1a10');
	wall.paint(context, 216, 38, 98, 1, '#b07050');
	wall.paint(context, 313, 38, 1, 50, '#a06848');
	shadeWall(context, 219, 40, 92, 44, ['#d8a8c8', '#8a7898', '#4a4058', '#3a3048'], 10);
	glow(context, ...wall.at(266, 44), 40, 8, '#ffd0e8', 0.4, 12);
	for (const y of [62, 82]) {
		wall.paint(context, 218, y, 94, 3, '#4a2c18');
		wall.paint(context, 218, y, 94, 1, '#b07a50');
	}

	const bottles = ['#c8a040', '#e8e8f0', '#3a7a4a', '#2a1a10', '#60c040', '#8a7a6a'];
	bottles.forEach((color, i) => {
		wall.paint(context, 224 + i * 14, 46, 6, 16, color);
		wall.paint(context, 226 + i * 14, 42, 2, 4, color);
		wall.paint(context, 228 + i * 14, 46, 2, 16, fade('#100810', 0.35));
		wall.paint(context, 224 + i * 14, 46, 1, 16, fade('#ffe0f0', 0.45));
		wall.paint(context, 224 + i * 14, 68, 6, 14, color);
		wall.paint(context, 226 + i * 14, 65, 2, 3, color);
		wall.paint(context, 228 + i * 14, 68, 2, 14, fade('#100810', 0.35));
		wall.paint(context, 224 + i * 14, 68, 1, 14, fade('#ffe0f0', 0.3));
		if (i < 5) {
			wall.paint(context, 224 + i * 14, 52, 6, 5, '#f0e8d0');
			wall.paint(context, 225 + i * 14, 54, 4, 1, ['#c02020', '#2a4a9a', '#c8a848', '#2a7a3a', '#1a1a1a'][i]);
			wall.paint(context, 224 + i * 14, 73, 6, 4, '#d8d0b8');
		}
	});
	wall.paint(context, 294, 44, 8, 2, '#c8c0b0');
	wall.paint(context, 293, 60, 10, 2, '#a8a090');
	track(context, [wall.at(301, 42), wall.at(310, 40), wall.at(304, 50), wall.at(310, 40), wall.at(311, 48)], fade('#e8e8e8', 0.6), 1);
	wall.paint(context, 216, 88, 98, 5, fade('#0e0408', 0.3));
	for (let glass = 232; glass < 306; glass += 9) {
		wall.forward(4).paint(context, glass, 90, 5, 5, fade('#d8f0f8', 0.6));
		wall.forward(4).paint(context, glass, 90, 1, 5, fade('#ffe0f0', 0.8));
		wall.forward(4).paint(context, glass + 2, 86, 1, 4, fade('#d8f0f8', 0.7));
	}

	wall.forward(4).paint(context, 226, 85, 86, 2, '#6a6470');
	wall.forward(4).paint(context, 226, 85, 86, 1, '#c8b0c0');
}

//the tables down the room, each with a check cloth, a candle in a bottle and an ashtray, the chairs pushed in; a jukebox by the door.
//The candles light the cloths and the wall behind them
function paintTables(context) {
	for (let board = 12; board < 70; board += 10)
		track(context, [wall.forward(board).at(0, 156), wall.forward(board).at(320, 156)], fade('#1e1008', 0.3), 1);

	for (const x of [60, 112]) {
		const [flameX, flameY] = wall.forward(6).at(x + 19, 104);
		glow(context, flameX + 1, flameY - 2, 30, 26, '#f8b060', 0.25, 12);
		wall.box(context, x - 8, 138, 8, 18, 8, '#3e2616', '#6a4428', '#2e1a0e');
		wall.paint(context, x - 8, 122, 2, 16, '#3e2616');
		wall.paint(context, x - 8, 122, 8, 3, '#6a4428');
		wall.table(context, x, 124, 40, 12, '#7a4a2a', '#3e2616');
		wall.forward(6).paint(context, x + 2, 124, 36, 3, '#e8d8c0');
		for (let check = x + 2; check < x + 38; check += 6)
			wall.forward(6).paint(context, check, 124, 3, 3, '#b81c1c');

		glow(context, flameX + 1, flameY + 18, 24, 5, '#f8c070', 0.35, 12);
		wall.forward(6).paint(context, x + 18, 112, 4, 10, '#1e4a2e');
		wall.forward(6).paint(context, x + 18, 112, 1, 10, '#5a9a6a');
		wall.forward(6).paint(context, x + 19, 106, 2, 6, '#f8f0d8');
		wall.forward(6).paint(context, x + 28, 120, 6, 2, '#8a8a90');
		wall.forward(6).paint(context, x + 28, 120, 6, 1, '#d8c8b0');
		wall.box(context, x + 40, 138, 8, 18, 8, '#3e2616', '#6a4428', '#2e1a0e');
		wall.paint(context, x + 46, 122, 2, 16, '#3e2616');
		wall.paint(context, x + 40, 122, 8, 3, '#6a4428');
	}

	glow(context, ...short(0.72, 0.3), 28, 36, '#f8c890', 0.25, 12);
	shadeOn(context, short, 0.55, 0.9, 0, 0.5, ['#6a2e1c', '#4a1e12', '#2a120a'], 8);
	paintOn(context, short, 0.55, 0.9, 0.42, 0.5, '#b89440');
	paintOn(context, short, 0.55, 0.9, 0.48, 0.5, '#f0d070');
	paintOn(context, short, 0.6, 0.85, 0.24, 0.4, '#f0e0a0');
	paintOn(context, short, 0.6, 0.85, 0.04, 0.2, '#2a1008');
	for (let grille = 0.06; grille < 0.2; grille += 0.035)
		paintOn(context, short, 0.62, 0.83, grille, grille + 0.012, '#a88838');

	glow(context, 42, 156, 34, 10, '#b8c8e0', 0.25, 12);
	glow(context, 180, 168, 40, 10, '#ff70b0', 0.12, 12);
	speckle(context, 0, 160, 320, 38, '#2a1a10', 90, 211);
}

//the neon buzzes and now and then drops a letter, the candles burn, the jukebox runs its lights, the fan turns and smoke hangs under it
function paintLife(context, time) {
	const spin = time / 400,
		[fanX, fanY] = [150, 24],
		buzz = time % 5200 < 160 ? 0.04 : 0.2;

	glow(context, ...wall.at(266, 27), 60, 22, '#ff60c0', buzz, 12);
	rect(context, fanX, 0, 1, fanY, '#1a1a1a');
	for (const turn of [0, Math.PI / 2]) {
		const dx = Math.cos(spin + turn) * 22,
			dy = Math.sin(spin + turn) * 5;

		track(context, [[fanX - dx, fanY - dy], [fanX + dx, fanY + dy]], '#4a3a2a', 2);
	}

	for (const x of [60, 112]) {
		const [flameX, flameY] = wall.forward(6).at(x + 19, 104);
		rect(context, flameX, flameY - (Math.floor(time / 140 + x) % 2), 2, 3, '#f8d040');
		glow(context, flameX + 1, flameY, 14, 12, '#f8c060', 0.3);
	}

	paintOn(context, short, 0.6, 0.85, 0.24, 0.4, ['#f0e0a0', '#f0a0c0', '#a0e0f0', '#c0f0a0'][Math.floor(time / 700) % 4]);
	for (let puff = 0; puff < 3; puff++) {
		const age = (time / 5000 + puff / 3) % 1;
		rect(context, Math.round(120 + age * 40 + Math.sin(age * 9) * 4), Math.round(60 - age * 26), 8, 1, fade('#e8e0e8', 0.25 * (1 - age)));
	}
}
