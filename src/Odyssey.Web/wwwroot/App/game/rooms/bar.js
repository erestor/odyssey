import { dither, rect } from '../../engine/paint.js';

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

//Peter Lee's bar on Anděl: a barman behind the bar, Peter Lee in front of it, and no other guests
export default {
	name: 'Bar',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 40, y: 182, dir: 'E' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('A bar with no guests, a barman, and one kung fu master. That must be him.');
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			x: 6,
			y: 96,
			width: 26,
			height: 60,
			walkTo: { x: 24, y: 176, dir: 'W' },
			look: g => g.say('The way out to Anděl.'),
			interact: leave
		},
		{
			id: 'counter',
			name: 'Bar',
			x: 190,
			y: 118,
			width: 130,
			height: 36,
			baseline: 156,
			draw: paintCounter,
			walkTo: { x: 220, y: 166, dir: 'N' },
			look: g => g.say('The bar. The barman polishes it all day long, for lack of guests.'),
			interact: g => g.say('Better ask the barman.')
		},
		{
			id: 'shelf',
			name: 'Shelf of drinks',
			x: 220,
			y: 40,
			width: 90,
			height: 44,
			look: g => g.say('Beer, slivovice, Becherovka, Fernet, absinthe, and a dusty bottle with no label at the very end.')
		},
		{
			id: 'bill',
			name: 'Bill',
			x: 230,
			y: 114,
			width: 10,
			height: 6,
			baseline: 157,
			visible: g => g.flag('billDue'),
			draw: context => rect(context, 230, 114, 10, 4, '#f0f0e0'),
			walkTo: { x: 236, y: 166, dir: 'N' },
			look: g => g.say('Six drinks on my tab. One of them is older than the barman.'),
			interact: g => g.say('My wallet is for other things. This needs somebody else\'s money.'),
			useItem: {
				cheque: g => payBill(g)
			}
		},
		{
			id: 'tables',
			name: 'Tables',
			x: 50,
			y: 112,
			width: 110,
			height: 40,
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
		await g.say('barman', drink.barman);
		await g.narrate('Peter Lee empties the glass.');
		await g.say('peterLee', drink.peterLee);
	});
	g.setFlag('drinks', count + 1);
}

//the cheque signed by Peter Lee pays the whole tab
export async function payBill(g) {
	if (!g.flag('billDue')) {
		await g.say('barman', 'A cheque? For what?');
		return;
	}

	g.take('cheque');
	g.setFlag('billDue', false);
	g.setFlag('billPaid');
	await g.say('barman', 'A cheque. Signed with... a kick? It\'s Peter Lee\'s. He\'s good for it. Mostly.');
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
	rect(context, 190, 118, 130, 4, '#8a5a3a');
	dither(context, 190, 122, 130, 34, '#5a3a24', '#4a2e1c', 0.3);
	rect(context, 190, 150, 130, 2, '#c8a848');
	rect(context, 268 + Math.round(Math.cos(turn) * 3), 110, 6, 8, '#c8e0e8');
	rect(context, 266 + Math.round(Math.sin(turn) * 4), 112 + Math.round(Math.cos(turn) * 2), 5, 3, '#f0f0f0');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 156, '#6a3a4a', '#5a2e3e', 0.3);
	rect(context, 6, 96, 26, 60, '#4a2a1a');
	rect(context, 0, 0, width, 6, '#e040a0');

	//the shelf behind the bar, ending with the dusty bottle, and the tables with their chairs
	rect(context, 218, 62, 94, 3, '#5a3a20');
	rect(context, 218, 82, 94, 3, '#5a3a20');
	const bottles = ['#c8a040', '#e8e8f0', '#3a7a4a', '#2a1a10', '#60c040', '#8a7a6a'];
	bottles.forEach((color, i) => {
		rect(context, 224 + i * 14, 46, 6, 16, color);
		rect(context, 226 + i * 14, 42, 2, 4, color);
		rect(context, 224 + i * 14, 68, 6, 14, color);
	});
	rect(context, 294, 44, 8, 2, '#c8c0b0');
	for (const x of [60, 112]) {
		rect(context, x, 124, 40, 4, '#7a4a2a');
		rect(context, x + 18, 128, 4, 24, '#5a3a20');
		rect(context, x - 8, 136, 8, 16, '#5a3a20');
		rect(context, x + 40, 136, 8, 16, '#5a3a20');
	}
	dither(context, 0, 156, width, height - 156, '#5a4030', '#4a3424', 0.3);
}
