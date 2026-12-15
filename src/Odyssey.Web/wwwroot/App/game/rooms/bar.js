import { flatWall, paintCornerRoom, plane } from '../view.js';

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
	front = wall.forward(22);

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

//the barman polishes a glass, round and round
function paintCounter(context, time) {
	const turn = time / 300;
	behind.box(context, 190, 126, 130, 30, 12, '#5a3a24', '#8a5a3a', '#4a2e1c');
	front.paint(context, 190, 150, 130, 2, '#c8a848');
	counter.paint(context, 268 + Math.round(Math.cos(turn) * 3), 118, 6, 8, '#c8e0e8');
	counter.paint(context, 266 + Math.round(Math.sin(turn) * 4), 120 + Math.round(Math.cos(turn) * 2), 5, 3, '#f0f0f0');
}

function paintBackground(context, width, height) {
	paintCornerRoom(context, width, height, long, short, { ceiling: '#e040a0', wall: '#6a3a4a', wallDither: '#5a2e3e', side: '#5e3242', sideDither: '#502838', floor: '#5a4030', floorDither: '#4a3424' });
	wall.paint(context, 6, 96, 26, 60, '#4a2a1a');

	//the shelf behind the bar, ending with the dusty bottle, and the tables with their chairs
	wall.paint(context, 218, 62, 94, 3, '#5a3a20');
	wall.paint(context, 218, 82, 94, 3, '#5a3a20');
	const bottles = ['#c8a040', '#e8e8f0', '#3a7a4a', '#2a1a10', '#60c040', '#8a7a6a'];
	bottles.forEach((color, i) => {
		wall.paint(context, 224 + i * 14, 46, 6, 16, color);
		wall.paint(context, 226 + i * 14, 42, 2, 4, color);
		wall.paint(context, 224 + i * 14, 68, 6, 14, color);
	});
	wall.paint(context, 294, 44, 8, 2, '#c8c0b0');
	for (const x of [60, 112]) {
		wall.box(context, x - 8, 138, 8, 18, 8, '#5a3a20', '#6a4a2a', '#4a2a18');
		wall.table(context, x, 124, 40, 12, '#7a4a2a', '#5a3a20');
		wall.box(context, x + 40, 138, 8, 18, 8, '#5a3a20', '#6a4a2a', '#4a2a18');
	}
}
