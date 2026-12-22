import { fade, finish, glow, rect, speckle, track } from '../../engine/paint.js';
import { flatWall, paintCornerRoom, paintOn, plane, smallLettering } from '../view.js';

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

//the barman polishes a glass, round and round, behind the taps, the till and a bowl of peanuts; the stools in front stand empty
function paintCounter(context, time) {
	const turn = time / 300;
	behind.box(context, 190, 126, 130, 30, 12, '#5a3a24', '#8a5a3a', '#4a2e1c');
	for (let panel = 194; panel < 318; panel += 21)
		front.paint(context, panel, 131, 17, 16, '#4e3220');

	front.paint(context, 190, 150, 130, 2, '#c8a848');
	front.paint(context, 190, 126, 130, 1, '#a87248');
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
		stools.paint(context, x + 4, 138, 2, 18, '#8a8a90');
		stools.paint(context, x, 153, 10, 3, '#8a8a90');
		stools.paint(context, x - 1, 134, 12, 4, '#8a2030');
		stools.paint(context, x - 1, 134, 12, 1, '#b03040');
	}
}

function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, short, { ceiling: '#2a1a22', wall: '#6a3a4a', wallDither: '#5a2e3e', side: '#5e3242', sideDither: '#502838', floor: '#5a4030', floorDither: '#4a3424' });
	paintWalls(context);
	paintShelf(context);
	paintTables(context);
	finish(context, width, height, { light: '#ffc8e0', shade: '#14080c', tone: 0.2, vignette: 0.5, colors: 192 });
}

//dark panelling under the plum walls, the door with its glass and bell, the neon over the bar, a kung fu poster, darts and a clock
function paintWalls(context) {
	wall.paint(context, 0, 112, 320, 44, '#4a2a1c');
	wall.paint(context, 0, 110, 320, 2, '#7a4a2a');
	for (let x = 4; x < 320; x += 18)
		wall.paint(context, x, 116, 14, 36, '#40241a');

	paintOn(context, short, 0, 1, 0, 0.3, '#40241a');
	paintOn(context, short, 0, 1, 0.3, 0.32, '#7a4a2a');
	wall.paint(context, 3, 93, 32, 63, '#2a1810');
	wall.paint(context, 6, 96, 26, 60, '#4a2a1a');
	wall.paint(context, 10, 100, 18, 22, '#2a3a5a');
	wall.paint(context, 10, 100, 18, 1, '#8aa0c0');
	wall.paint(context, 12, 106, 14, 7, '#e8e0d0');
	wall.paint(context, 10, 128, 18, 24, '#3e2216');
	wall.paint(context, 27, 124, 3, 4, '#c8a848');
	wall.paint(context, 16, 90, 5, 4, '#c8a848');
	wall.paint(context, 44, 54, 30, 44, '#e8e0d0');
	wall.paint(context, 46, 56, 26, 40, '#c02020');
	wall.paint(context, 54, 62, 8, 8, '#f0d0a0');
	wall.paint(context, 52, 70, 12, 14, '#1a1a1a');
	wall.paint(context, 64, 72, 6, 3, '#1a1a1a');
	wall.paint(context, 48, 78, 5, 3, '#1a1a1a');
	wall.paint(context, 54, 84, 4, 9, '#1a1a1a');
	wall.paint(context, 62, 82, 8, 3, '#1a1a1a');
	wall.paint(context, 48, 57, 22, 3, '#f0e040');
	wall.paint(context, 96, 58, 26, 26, '#2a1a10');
	wall.paint(context, 99, 61, 20, 20, '#e8e0d0');
	wall.paint(context, 102, 64, 14, 14, '#1a1a1a');
	wall.paint(context, 105, 67, 8, 8, '#2a7a3a');
	wall.paint(context, 108, 70, 2, 2, '#c02020');
	wall.paint(context, 112, 66, 1, 5, '#f0e040');
	wall.paint(context, 148, 50, 16, 16, '#c8a848');
	wall.paint(context, 150, 52, 12, 12, '#f0f0e0');
	for (const [x, y] of [[136, 76], [156, 80], [176, 74]]) {
		wall.paint(context, x, y, 14, 12, '#2a1a10');
		wall.paint(context, x + 2, y + 2, 10, 8, '#a89878');
		wall.paint(context, x + 5, y + 4, 4, 6, '#4a3a2a');
	}

	wall.paint(context, 226, 20, 80, 14, '#1a0c14');
	const [signX, signY] = wall.at(234, 22);
	smallLettering(context, 'BAR', signX + 8, signY + 6, '#ff60c0');
	smallLettering(context, 'ANDEL', signX + 28, signY + 9, '#60e0ff');
	paintOn(context, short, 0.25, 0.7, 0.34, 0.7, '#2a1a10');
	paintOn(context, short, 0.28, 0.67, 0.37, 0.67, '#3a4a5a');
	paintOn(context, short, 0.28, 0.67, 0.37, 0.45, '#4a3a4a');
	paintOn(context, short, 0.46, 0.48, 0.37, 0.67, '#2a1a10');
}

//the barman's shelf: a mirror behind two rows of bottles with their labels, glasses hung by the stem, and at the very end the dusty one
function paintShelf(context) {
	wall.paint(context, 216, 38, 98, 50, '#3a2414');
	wall.paint(context, 219, 40, 92, 44, '#6a7a8a');
	wall.paint(context, 219, 40, 92, 10, '#8a9aaa');
	wall.paint(context, 218, 62, 94, 3, '#5a3a20');
	wall.paint(context, 218, 82, 94, 3, '#5a3a20');
	const bottles = ['#c8a040', '#e8e8f0', '#3a7a4a', '#2a1a10', '#60c040', '#8a7a6a'];
	bottles.forEach((color, i) => {
		wall.paint(context, 224 + i * 14, 46, 6, 16, color);
		wall.paint(context, 226 + i * 14, 42, 2, 4, color);
		wall.paint(context, 224 + i * 14, 46, 1, 16, fade('#ffffff', 0.3));
		wall.paint(context, 224 + i * 14, 68, 6, 14, color);
		wall.paint(context, 226 + i * 14, 65, 2, 3, color);
		if (i < 5) {
			wall.paint(context, 224 + i * 14, 52, 6, 5, '#f0e8d0');
			wall.paint(context, 225 + i * 14, 54, 4, 1, ['#c02020', '#2a4a9a', '#c8a848', '#2a7a3a', '#1a1a1a'][i]);
			wall.paint(context, 224 + i * 14, 73, 6, 4, '#f0e8d0');
		}
	});
	wall.paint(context, 294, 44, 8, 2, '#c8c0b0');
	wall.paint(context, 293, 60, 10, 2, '#a8a090');
	track(context, [wall.at(301, 42), wall.at(310, 40), wall.at(304, 50), wall.at(310, 40), wall.at(311, 48)], fade('#e8e8e8', 0.6), 1);
	for (let glass = 232; glass < 306; glass += 9) {
		wall.forward(4).paint(context, glass, 90, 5, 5, fade('#d8f0f8', 0.8));
		wall.forward(4).paint(context, glass + 2, 86, 1, 4, fade('#d8f0f8', 0.8));
	}

	wall.forward(4).paint(context, 226, 85, 86, 2, '#8a8a90');
}

//the tables down the room, each with a check cloth, a candle in a bottle and an ashtray, the chairs pushed in; a jukebox by the door
function paintTables(context) {
	for (let board = 12; board < 70; board += 10)
		track(context, [wall.forward(board).at(0, 156), wall.forward(board).at(320, 156)], fade('#2a1810', 0.3), 1);

	for (const x of [60, 112]) {
		wall.box(context, x - 8, 138, 8, 18, 8, '#5a3a20', '#6a4a2a', '#4a2a18');
		wall.paint(context, x - 8, 122, 2, 16, '#5a3a20');
		wall.paint(context, x - 8, 122, 8, 3, '#6a4a2a');
		wall.table(context, x, 124, 40, 12, '#7a4a2a', '#5a3a20');
		wall.forward(6).paint(context, x + 2, 124, 36, 3, '#e8e0d0');
		for (let check = x + 2; check < x + 38; check += 6)
			wall.forward(6).paint(context, check, 124, 3, 3, '#c02020');

		wall.forward(6).paint(context, x + 18, 112, 4, 10, '#2a5a3a');
		wall.forward(6).paint(context, x + 19, 106, 2, 6, '#f0f0e0');
		wall.forward(6).paint(context, x + 28, 120, 6, 2, '#8a8a90');
		wall.box(context, x + 40, 138, 8, 18, 8, '#5a3a20', '#6a4a2a', '#4a2a18');
		wall.paint(context, x + 46, 122, 2, 16, '#5a3a20');
		wall.paint(context, x + 40, 122, 8, 3, '#6a4a2a');
	}

	paintOn(context, short, 0.55, 0.9, 0, 0.5, '#5a2a1a');
	paintOn(context, short, 0.55, 0.9, 0.42, 0.5, '#c8a848');
	paintOn(context, short, 0.6, 0.85, 0.24, 0.4, '#f0e0a0');
	paintOn(context, short, 0.6, 0.85, 0.04, 0.2, '#3a1a10');
	for (let grille = 0.06; grille < 0.2; grille += 0.035)
		paintOn(context, short, 0.62, 0.83, grille, grille + 0.012, '#c8a848');

	speckle(context, 0, 160, 320, 38, '#3a2618', 90, 211);
}

//the neon buzzes and now and then drops a letter, the candles burn, the jukebox runs its lights, the fan turns and smoke hangs under it
function paintLife(context, time) {
	const spin = time / 400,
		[fanX, fanY] = [150, 24],
		buzz = time % 5200 < 160 ? 0.1 : 0.35;

	glow(context, ...wall.at(266, 27), 60, 22, '#ff60c0', buzz);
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
