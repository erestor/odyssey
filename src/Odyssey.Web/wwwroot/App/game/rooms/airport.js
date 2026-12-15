import { dither, gradient, rect } from '../../engine/paint.js';
import { salts } from './lab.js';

//the Prague airport hall: in Act 1 the gate to Brazil, opened by Haquel's ticket or one bought with a review fee, until Dundy is free.
//in Act 2 the gate to New York, for the one trip to Kennedy on a ticket Marinel never pays for
const flightsOver = g => g.flag('dundyFree'),
	inAct2 = g => g.flag('act2');

export default {
	name: 'Prague airport',
	music: 'prague',
	background: paintBackground,
	walkArea: [0, 150, 320, 150, 320, 199, 0, 199],
	scaling: { top: 150, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		map: { x: 30, y: 180, dir: 'E' },
		plane: { x: 250, y: 176, dir: 'W' },
		booth: { x: 46, y: 172, dir: 'S' }
	},
	onEnter: async (g, { entry }) => {
		if (entry === 'plane')
			await g.cutscene(() => g.narrate('Back in Prague.'));
		else if (g.flag('clerkAway'))
			await g.narrate('From the back office: "...four hundred and twelve... four hundred and thirteen..."');
	},
	objects: [
		{
			id: 'doors',
			name: 'Doors out',
			polygon: [0, 150, 14, 150, 14, 199, 0, 199],
			walkTo: { x: 8, y: 180, dir: 'W' },
			look: g => g.say('The doors out, to the bus and Prague.'),
			exit: { room: 'pragueMap' }
		},
		{
			//the planes that land and take off in the windows
			id: 'planes',
			x: 16,
			y: 26,
			width: 0,
			height: 0,
			baseline: 1,
			draw: paintPlanes
		},
		{
			id: 'board',
			name: 'Departures board',
			x: 110,
			y: 20,
			width: 100,
			height: 34,
			look: g => g.say(boardText(g))
		},
		{
			id: 'forms',
			name: 'Order forms',
			x: 98,
			y: 128,
			width: 16,
			height: 10,
			walkTo: { x: 112, y: 166, dir: 'N' },
			look: g => g.say('Ticket order forms. For people with money.'),
			interact: g => inAct2(g) ? fillInForm(g) : g.say('I have nothing to fill in. Nothing to pay with, either.')
		},
		{
			id: 'counter',
			name: 'Counter',
			x: 124,
			y: 124,
			width: 70,
			height: 28,
			baseline: 156,
			walkTo: { x: 160, y: 166, dir: 'N' },
			draw: context => {
				rect(context, 124, 124, 70, 28, '#6a5a8a');
				rect(context, 124, 120, 70, 4, '#4a3a6a');
			},
			look: g => g.say('The ticket counter.'),
			interact: buyTicket,
			useItem: {
				fee: buyTicket,
				orderForm: buyTicket
			}
		},
		{
			id: 'nameTag',
			name: 'Name tag',
			x: 136,
			y: 128,
			width: 16,
			height: 6,
			baseline: 157,
			draw: context => {
				rect(context, 136, 128, 16, 6, '#e8e8e0');
				rect(context, 138, 130, 12, 1, '#3a3a5a');
			},
			walkTo: { x: 144, y: 166, dir: 'N' },
			look: async g => {
				await g.say('"Jana Veselá, tickets. Direct line 2470."');
				g.setFlag('knowsClerkLine');
			}
		},
		{
			id: 'ticket',
			name: 'Ticket to New York',
			x: 170,
			y: 117,
			width: 12,
			height: 4,
			baseline: 157,
			visible: g => g.flag('ticketPrinted') && !g.flag('tookNyTicket'),
			draw: context => {
				rect(context, 170, 117, 12, 4, '#e8e8f0');
				rect(context, 170, 117, 3, 4, '#3a5a9a');
			},
			walkTo: { x: 174, y: 166, dir: 'N' },
			look: g => g.say('My ticket to New York. Made out to me, waiting for me. Only the money is missing.'),
			interact: takeTicket
		},
		{
			id: 'office',
			name: 'Back office',
			x: 198,
			y: 104,
			width: 16,
			height: 46,
			look: g => g.say(g.flag('clerkAway') ? 'The back office. Somebody in there is counting.' : 'The door to the back office. Staff only.')
		},
		{
			id: 'booth',
			name: 'Phone booth',
			x: 30,
			y: 86,
			width: 28,
			height: 66,
			walkTo: { x: 46, y: 166, dir: 'N' },
			look: g => g.say('A Macrospore hotline booth. Even at the airport.'),
			interact: phone
		},
		{
			id: 'gate',
			name: 'Gate 2',
			x: 260,
			y: 80,
			width: 50,
			height: 72,
			walkTo: { x: 250, y: 168, dir: 'E' },
			look: g => g.say(gateText(g)),
			interact: board,
			useItem: {
				brazilTicket: board,
				nyTicket: board
			}
		}
	]
};

//the attendant lets Marinel through with a ticket; without a salt for the village fire he has his doubts first
export async function board(g) {
	if (inAct2(g)) {
		await boardForNewYork(g);
		return;
	}

	if (flightsOver(g)) {
		await g.say('attendant', 'The Brazil flight is cancelled, sir. For good.');
		return;
	}

	if (!g.has('brazilTicket')) {
		await g.say('attendant', 'Ticket, please. No ticket, no Brazil.');
		return;
	}

	if (!salts.some(salt => g.has(salt))) {
		await g.say('Hold on. "They only trust a man whose fire burns red." And I have nothing to make a fire burn anything.');
		if (await g.choose(['Fly anyway.', 'Not yet.']) === 1)
			return;
	}

	await g.cutscene(async () => {
		await g.say('attendant', 'Have a nice flight, sir.');
		g.take('brazilTicket');
		g.sound('propeller');
		await g.narrate('To Brazil...');
	});
	await g.goTo('brazilAirfield', 'plane');
}

export async function buyTicket(g) {
	if (inAct2(g)) {
		await orderTicket(g);
		return;
	}

	if (flightsOver(g)) {
		await g.say('clerk', 'No more flights to Brazil, sir. Somewhere else?');
		return;
	}

	if (g.has('brazilTicket')) {
		await g.say('clerk', 'You have a ticket already, sir.');
		return;
	}

	if (!g.has('fee')) {
		await g.say('clerk', 'A ticket to Brazil? That would be more than you have, sir. Much more.');
		return;
	}

	await g.say('One ticket to Brazil, please. Here, every crown of it.');
	g.sound('coins');
	g.take('fee');
	g.give('brazilTicket');
	await g.say('clerk', 'Exactly the price. Have a nice flight.');
}

//the order form needs a reason to fly: Kennedy, whom Bob names
async function fillInForm(g) {
	if (g.flag('flewToNewYork')) {
		await g.say('I\'ve had my one trip to New York.');
		return;
	}

	if (!g.flag('knowsKennedy')) {
		await g.say('Fly where? Nobody I need to see lives abroad. Yet.');
		return;
	}

	if (g.has('orderForm') || g.flag('ticketPrinted')) {
		await g.say('One form is enough. They read the first one, if I\'m lucky.');
		return;
	}

	g.sound('pencil');
	await g.narrate('Marinel fills in an order form: one ticket to New York, one way, Mr. Marinel Smith.');
	await g.say('Method of payment... I\'ll leave that blank.');
	g.give('orderForm');
}

//the clerk takes only a man in a jacket seriously; she prints the ticket and lays it on the counter until he pays
async function orderTicket(g) {
	if (g.flag('flewToNewYork')) {
		await g.say('clerk', 'Mr. Smith. You still owe us for New York. And New York knows it.');
		await g.say('Believe me, I know they know.');
		return;
	}

	if (g.flag('clerkAway')) {
		await g.say('Nobody at the counter. Just my ticket.');
		return;
	}

	if (!g.has('jacket')) {
		await g.say('clerk', 'New York, sir? Tickets to New York are for businessmen. Come back when you look like one.');
		await g.say('What\'s wrong with how I look?');
		await g.say('clerk', 'Nothing a businessman would wear.');
		return;
	}

	if (g.flag('ticketPrinted')) {
		await g.say('clerk', 'Your ticket is ready, Mr. Smith. Only the money is missing.');
		await g.say('It\'s on its way.');
		return;
	}

	if (!g.has('orderForm')) {
		await g.say('clerk', 'Certainly, sir. Fill in an order form first, please.');
		return;
	}

	g.take('orderForm');
	await g.say('clerk', 'Mr. Marinel Smith, Prague to New York, one way.');
	g.sound('typewriter');
	await g.narrate('The clerk types out the ticket and lays it on the counter.');
	await g.say('clerk', 'Twenty-four thousand crowns, sir.');
	await g.say('Twenty-four... Of course. I\'ll just get the money. From the bank. Outside.');
	await g.say('clerk', 'The ticket will wait for you, sir.');
	g.setFlag('ticketPrinted');
}

//the booth calls home, and in Act 2 also the clerk's direct line, which takes her away to the back office
async function phone(g) {
	if (!g.flag('knowsClerkLine') || !inAct2(g) || g.flag('clerkAway') || g.flag('flewToNewYork')) {
		g.sound('dial');
		await g.say('Hello, hotline? Home, please.');
		await g.goTo('house', 'booth');
		return;
	}

	const choice = await g.choose(['Call the clerk\'s direct line.', 'Call home.', 'Hang up.']);
	if (choice === 1) {
		g.sound('dial');
		await g.say('Hello, hotline? Home, please.');
		await g.goTo('house', 'booth');
	} else if (choice === 0) {
		await callClerk(g);
	}
}

async function callClerk(g) {
	if (!g.flag('ticketPrinted')) {
		await g.say('And say what? There\'s nothing on that counter worth calling her away from.');
		return;
	}

	const clerk = g.actor('clerk');
	await g.cutscene(async () => {
		g.sound('dial');
		await g.narrate('Marinel dials 2470. In the back office, a telephone rings.');
		g.sound('telephone');
		await g.say('clerk', 'My direct line? Excuse me.');
		await g.walk(206, 152, 'clerk');
		clerk.visible = false;
		await g.narrate('From the back office: "Veselá speaking?"');
	});

	const lines = [
		'Czech Telecom. We are testing your line. Please count to a thousand. Slowly.',
		'Hello, it\'s the man with the order form.',
		'Congratulations! You\'ve won a car!'
	];

	const choice = await g.choose(lines, { shuffle: true });
	await g.say(lines[choice]);
	if (choice === 0) {
		await g.narrate('From the back office: "One... two... three..."');
		await g.say('The receiver can hang here for a while.');
		g.setFlag('clerkAway');
		return;
	}

	await g.cutscene(async () => {
		await g.narrate(choice === 1 ? 'From the back office: "You could have just waved, sir."' : 'From the back office: "Prank callers. Even on my own line."');
		clerk.visible = true;
		await g.walk(160, 152, 'clerk');
		clerk.face('S');
	});
}

//the ticket can be taken only while the clerk is away counting
async function takeTicket(g) {
	if (!g.flag('clerkAway')) {
		await g.say('clerk', 'After you pay, sir.');
		return;
	}

	g.give('nyTicket');
	g.setFlag('tookNyTicket');
	await g.narrate('From the back office: "...two hundred and six... two hundred and seven..."');
	await g.say('My ticket. Made out to me. Practically mine already.');
}

//the ticket has no PAID stamp, and only the jacket convinces the attendant
async function boardForNewYork(g) {
	if (g.flag('flewToNewYork')) {
		await g.say('attendant', 'No more New York for you, sir. The airline was very clear.');
		return;
	}

	if (!g.has('nyTicket')) {
		await g.say('attendant', 'Gate 2, New York. Ticket, please. No ticket, no New York.');
		return;
	}

	await g.say('attendant', 'Your ticket, sir... There is no PAID stamp on it.');
	const jacket = 'Look at this jacket. Does this look like a man who doesn\'t pay?',
		answers = ['The stamp is in the post.', 'I\'m a Macrospore agent. On a mission.', jacket, 'Paid? Look how crumpled it is.'],
		answer = answers[await g.choose(answers, { shuffle: true })];

	await g.say(answer);
	if (answer !== jacket) {
		await g.say('attendant', 'No stamp, no New York, sir.');
		return;
	}

	await g.cutscene(async () => {
		await g.say('attendant', '...No, sir. It does not. Have a nice flight.');
		g.take('nyTicket');
		g.setFlag('flewToNewYork');

		//the clerk stops counting once the plane is gone, and tells New York
		const clerk = g.actor('clerk');
		g.setFlag('clerkAway', false);
		clerk.visible = true;
		clerk.x = 160;
		clerk.y = 152;
		clerk.face('S');
		g.sound('takeOff');
		await g.narrate('To New York...');
	});
	await g.goTo('nyAirport', 'plane');
}

function boardText(g) {
	if (inAct2(g))
		return g.flag('flewToNewYork') ? 'Departures. New York is crossed out. For me, anyway.' : 'Departures. New York, gate 2. Everything else is in Czech.';

	return flightsOver(g) ? 'Departures. The Brazil flight is crossed out. Good.' : 'Departures. Brazil, gate 2. Everything else is in Czech.';
}

function gateText(g) {
	if (inAct2(g))
		return g.flag('flewToNewYork') ? 'Gate 2. My New York days are over.' : 'Gate 2, New York. A real jumbo this time.';

	return flightsOver(g) ? 'Gate 2. No more flights to Brazil.' : 'Gate 2, Brazil. The plane looks like it has seen a few stones.';
}

function paintPlane(context, x, y) {
	rect(context, x, y, 14, 3, '#f0f0f0');
	rect(context, x + 5, y + 1, 4, 4, '#d0d0d0');
	rect(context, x, y - 3, 2, 3, '#f0f0f0');
}

//one plane takes off in the left window, then another lands in the right one
function paintPlanes(context, time) {
	const round = time % 16000 / 16000,
		landing = (round - 0.5) / 0.4;

	if (round < 0.4)
		paintPlane(context, Math.round(20 + round * 160), Math.round(60 - round * 65));
	else if (landing > 0 && landing < 1)
		paintPlane(context, Math.round(224 + landing * 64), Math.round(32 + landing * 28));
}

function paintBackground(context, width, height) {
	//square on to the counter in the middle of the hall, under the departures board
	dither(context, 0, 0, width, 150, '#c8c8c0', '#b8b8b0', 0.3);
	rect(context, 0, 0, width, 14, '#8a8a90');
	gradient(context, 0, 150, width, height - 150, ['#a8a8a0', '#989890', '#888880']);
	rect(context, 110, 20, 100, 34, '#202028');
	for (let y = 26; y < 50; y += 6)
		rect(context, 116, y, 88, 2, '#e0c040');

	//the windows on the runway to both sides of the board
	for (const x of [16, 220]) {
		rect(context, x - 2, 24, 88, 48, '#8a8a90');
		rect(context, x, 26, 84, 44, '#8ab0d8');
		rect(context, x, 62, 84, 8, '#7a8a7a');
	}

	//the order forms, the back office, the phone booth and the gate
	rect(context, 98, 128, 16, 10, '#f0f0e8');
	rect(context, 198, 104, 16, 46, '#7a6a5a');
	rect(context, 210, 126, 2, 2, '#c8a848');
	rect(context, 30, 86, 28, 66, '#c02020');
	rect(context, 34, 92, 20, 30, '#8ab0d0');
	rect(context, 260, 80, 50, 72, '#3a4a6a');
	rect(context, 266, 72, 38, 7, '#e0c040');
}
