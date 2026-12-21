import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { paintBooth } from '../brno.js';
import { paintShaded, passers, smallLettering } from '../view.js';
import { salts } from './lab.js';

//the Prague airport hall: in Act 1 the gate to Brazil, opened by Haquel's ticket or one bought with a review fee, until Dundy is free.
//in Act 2 the gate to New York, for the one trip to Kennedy on a ticket Marinel never pays for
const flightsOver = g => g.flag('dundyFree'),
	inAct2 = g => g.flag('act2'),
	//the windows on the runway, and the rows of the board around the one flight that matters
	leftWindow = { x: 16, y: 22, width: 84, height: 54 },
	rightWindow = { x: 220, y: 22, width: 84, height: 46 },
	flights = [['1610', 'MNICHOV', '1'], null, ['1645', 'LONDYN', '4'], ['1720', 'KOSICE', '3']],
	letters = 'ABCDEFGHIKLMNOPRSTUVWYZ';

export default {
	name: 'Prague airport',
	music: 'prague',
	background: paintBackground,
	walkArea: [0, 150, 256, 150, 256, 163, 320, 163, 320, 199, 0, 199], //the floor without the desk at the gate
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
			polygon: [0, 62, 13, 76, 13, 199, 0, 199],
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
			draw: paintWindows
		},
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'travellers',
			...passers([
				{ speed: 0.034, period: 31000, offset: 4000, dir: 1, coat: '#7c5c3c', bag: '#34548c' },
				{ speed: 0.045, period: 43000, offset: 22000, dir: -1, coat: '#a83c50', hair: '#d8b060', bag: '#284838' }
			], 158)
		},
		{
			id: 'hurried',
			...passers([
				{ speed: 0.06, period: 52000, offset: 30000, dir: -1, coat: '#48505c', hat: '#2c3038', bag: '#8c5830' }
			], 198)
		},
		{
			//in front of the gate
			id: 'desk',
			baseline: 161,
			draw: paintDesk
		},
		{
			id: 'board',
			name: 'Departures board',
			x: 110,
			y: 20,
			width: 100,
			height: 34,
			baseline: 1,
			draw: paintBoard,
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
			draw: paintCounter,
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
				rect(context, 135, 128, 18, 7, '#b89040');
				rect(context, 136, 129, 16, 5, '#f4f0e0');
				rect(context, 138, 130, 8, 1, '#3a3a5a');
				rect(context, 138, 132, 12, 1, '#8c8ca0');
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
			baseline: 3,
			draw: paintOffice,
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

function inWindow(context, { x, y, width, height }, paint) {
	clipped(context, [[x, y, width, height]], paint);
}

//an airliner flying to the right, climbing or sinking by the tilt
function paintPlane(context, x, y, tilt) {
	polygon(context, [x, y - tilt, x + 22, y + tilt, x + 26, y + tilt + 2, x + 22, y + tilt + 4, x + 2, y - tilt + 3], '#f4f4f0');
	polygon(context, [x, y - tilt, x - 2, y - tilt - 7, x + 2, y - tilt - 7, x + 6, y - tilt + 1], '#c83038');
	polygon(context, [x + 10, y + 2, x + 15, y + 2, x + 9, y + 8, x + 6, y + 8], '#a8b0b8');
	track(context, [[x + 2, y - tilt + 2], [x + 22, y + tilt + 2]], '#3858a0', 1);
}

//the runway, whose sky and field are in the background: one plane takes off in the left window, then another lands in the right one,
//behind what is parked there. The bars of the windows stand dark against the light
function paintWindows(context, time, g) {
	const round = time % 16000 / 16000,
		landing = (round - 0.5) / 0.4;

	inWindow(context, leftWindow, () => {
		if (round < 0.4)
			paintPlane(context, Math.round(6 + round * 250), Math.round(52 - Math.max(0, round - 0.1) * 120), round > 0.1 ? -2 : 0);
		paintTower(context, time);
	});
	inWindow(context, rightWindow, () => {
		if (landing > 0 && landing < 1)
			paintPlane(context, Math.round(200 + landing * 110), Math.round(26 + Math.min(1, landing * 1.2) * 20), landing < 0.8 ? 1 : 0);
		if (inAct2(g) && !g.flag('flewToNewYork'))
			paintJumbo(context);
		else if (!inAct2(g) && !flightsOver(g))
			paintOldPlane(context);
	});

	for (const { x, y, height } of [leftWindow, rightWindow]) {
		polygon(context, [x + 8, y, x + 22, y, x + 6, y + height, x, y + height, x, y + 24], '#ffffff28');
		for (const bar of [27, 55]) {
			rect(context, x + bar, y, 2, height, '#4e4a56');
			rect(context, x + bar + 1, y, 1, height, '#8c8078');
		}
	}
}

//the sky of the afternoon over the airfield in a window, bright towards the sun beyond the right one, and the field in the haze
function paintField(context, window) {
	const { x, y, width, height } = window;
	inWindow(context, window, () => {
		blend(context, x, y, width, 34, ['#5c8cc4', '#8cb0d8', '#d0d4d0', '#f0dcb4'], 20);
		glow(context, 330, y + 30, 150, 40, '#fff0c8', 0.9, 14);
		ellipse(context, x + 56, y + 8, 18, 3, fade('#f8f4ec', 0.6));
		ellipse(context, x + 56, y + 9, 14, 1, fade('#f8d8a8', 0.5));
		ellipse(context, x + 20, y + 15, 14, 2, fade('#f8f4ec', 0.5));
		polygon(context, [x, y + 31, x + 30, y + 28, x + 60, y + 31, x + width, y + 29, x + width, y + 36, x, y + 36], '#8a9a84');
		rect(context, x, y + 34, width, height - 34, '#94a46c');
		blend(context, x, y + 37, width, height - 37, ['#aaa498', '#8c8882'], 8);
		for (let dash = x + 3; dash < x + width; dash += 9)
			rect(context, dash, y + 39, 5, 1, '#ece8dc');
	});
}

//the control tower with its radar, a parked plane, a fuel truck, and a tractor with luggage
function paintTower(context, time) {
	rect(context, 76, 40, 7, 20, '#c8c4b8');
	rect(context, 81, 40, 2, 20, '#a09c90');
	polygon(context, [71, 32, 88, 32, 85, 41, 74, 41], '#48687c');
	rect(context, 70, 31, 19, 2, '#e8e4d8');
	const turn = Math.round(Math.sin(time / 500) * 5);
	rect(context, 79, 27, 1, 4, '#606468');
	rect(context, 79 - Math.abs(turn), 26, Math.abs(turn) * 2 + 1, 2, '#c83030');
	rect(context, 84, 51, 16, 9, '#b8b4a8');
	for (let x = 86; x < 100; x += 4)
		rect(context, x, 53, 2, 3, '#5c7080');

	polygon(context, [20, 60, 52, 60, 57, 63, 52, 66, 23, 66], '#f0f0ec');
	polygon(context, [20, 61, 16, 49, 22, 49, 29, 60], '#2c5c9c');
	rect(context, 24, 63, 30, 1, '#2c5c9c');
	polygon(context, [34, 64, 42, 64, 32, 71, 28, 71], '#b0b4b8');
	rect(context, 36, 67, 2, 3, '#404040');
	rect(context, 50, 66, 2, 3, '#404040');

	rect(context, 62, 63, 15, 6, '#d8b830');
	rect(context, 77, 64, 5, 5, '#c84030');
	rect(context, 79, 65, 2, 2, '#b8d8e8');
	for (const x of [64, 72, 78])
		rect(context, x, 69, 2, 2, '#202020');

	const cart = Math.round(124 - time / 90 % 150);
	rect(context, cart, 71, 6, 3, '#e07828');
	rect(context, cart + 3, 69, 1, 2, '#303030');
	for (const [behind, color] of [[8, '#7c4c30'], [16, '#34548c'], [24, '#8c3840']]) {
		rect(context, cart + behind, 73, 6, 1, '#505050');
		rect(context, cart + behind + 1, 70, 4, 3, color);
	}
}

//the plane to Brazil: two propellers, a patch, and a dent for every stone
function paintOldPlane(context) {
	ellipse(context, 264, 65, 34, 2, '#00000030');
	polygon(context, [232, 48, 226, 34, 234, 34, 244, 47], '#c8c8c0');
	polygon(context, [230, 48, 240, 46, 286, 46, 296, 52, 292, 57, 280, 59, 246, 58], '#e0e0d8');
	polygon(context, [240, 54, 292, 54, 291, 57, 280, 59, 246, 58], '#b8b8b0');
	rect(context, 236, 51, 56, 2, '#3a5a8a');
	polygon(context, [285, 47, 290, 47, 295, 51, 286, 51], '#405868');
	for (let x = 246; x < 282; x += 6)
		rect(context, x, 48, 3, 2, '#405868');
	polygon(context, [258, 54, 274, 54, 262, 62, 244, 62], '#989890');
	rect(context, 266, 55, 14, 4, '#d4d4cc');
	rect(context, 266, 58, 14, 1, '#808078');
	rect(context, 280, 49, 2, 15, '#403428');
	rect(context, 282, 56, 1, 2, '#c83030');
	rect(context, 249, 58, 1, 5, '#404040');
	for (const x of [264, 284]) {
		rect(context, x, 58, 1, 5, '#404040');
		rect(context, x - 1, 62, 3, 3, '#202020');
	}

	rect(context, 254, 55, 5, 3, '#a88c68');
	for (const [x, y] of [[242, 55], [249, 56], [267, 47], [280, 55], [288, 54], [271, 57]]) {
		rect(context, x, y, 2, 1, '#88887c');
		rect(context, x, y + 1, 2, 1, '#f4f4ec');
	}
}

//too big for the window
function paintJumbo(context) {
	rect(context, 212, 62, 92, 2, '#00000030');
	polygon(context, [212, 40, 252, 39, 258, 33, 284, 33, 294, 41, 301, 47, 300, 53, 290, 57, 212, 57], '#f4f4f0');
	polygon(context, [212, 51, 300, 51, 290, 57, 212, 57], '#c4c8cc');
	rect(context, 212, 47, 88, 2, '#2848a0');
	rect(context, 212, 49, 89, 1, '#c83038');
	polygon(context, [284, 35, 288, 36, 293, 40, 285, 40], '#304858');
	for (let x = 260; x < 283; x += 4)
		rect(context, x, 36, 2, 2, '#405868');
	for (let x = 213; x < 294; x += 4)
		rect(context, x, 43, 2, 2, '#405868');
	for (const x of [250, 282])
		rect(context, x, 42, 4, 8, '#a0a4a8');
	polygon(context, [222, 53, 256, 53, 236, 61, 212, 61], '#a0a8b0');
	for (const x of [226, 246]) {
		rect(context, x, 57, 12, 6, '#d8dce0');
		rect(context, x + 11, 57, 2, 6, '#383c40');
	}

	for (const x of [264, 286]) {
		rect(context, x + 1, 57, 1, 5, '#404040');
		rect(context, x, 61, 4, 4, '#202020');
	}
}

//the rows of flaps; every few seconds one of them turns over
function paintBoard(context, time, g) {
	const turning = time % 6500 < 600 ? Math.floor(time / 6500) * 3 % 4 : -1,
		over = inAct2(g) ? g.flag('flewToNewYork') : flightsOver(g);

	for (const [row, flight] of flights.entries()) {
		const y = 30 + row * 6,
			[hour, city, gate] = flight ?? ['1630', inAct2(g) ? 'NEW YORK' : 'BRAZIL', '2'],
			color = flight ? '#d8b838' : '#fff0a0';

		rect(context, 113, y - 1, 94, 5, '#14141a');
		for (let flap = 114; flap < 205; flap += 4)
			rect(context, flap, y - 1, 3, 6, '#2c2c36');
		if (row === turning) {
			for (let flap = 0; flap < 23; flap++)
				smallLettering(context, letters[(Math.floor(time / 60) + flap * 7) % letters.length], 114 + flap * 4, y, '#8c8040');
			continue;
		}

		smallLettering(context, hour, 114, y, color);
		for (const [index, word] of city.split(' ').entries())
			smallLettering(context, word, 138 + index * 16, y, color);
		smallLettering(context, gate, 198, y, color);
		if (!flight && over)
			rect(context, 113, y + 2, 93, 1, '#ff4030');
	}

	//the clock under the board
	ellipse(context, 160, 66, 9, 9, '#404048');
	ellipse(context, 160, 66, 8, 8, '#f8f4e8');
	for (const [x, y] of [[160, 59], [160, 72], [153, 66], [166, 66]])
		rect(context, x, y, 1, 1, '#404048');
	const minutes = time / 60000 * Math.PI * 2 / 60;
	track(context, [[160, 66], [160 + Math.sin(2.1) * 4, 66 - Math.cos(2.1) * 4]], '#202020', 1);
	track(context, [[160, 66], [160 + Math.sin(minutes) * 6, 66 - Math.cos(minutes) * 6]], '#202020', 1);
	const second = Math.floor(time / 1000) * Math.PI / 30;
	track(context, [[160, 66], [160 + Math.sin(second) * 6, 66 - Math.cos(second) * 6]], '#d03028', 1);
}

//the counter with the typewriter and the telephone; the middle stays free for the ticket
function paintCounter(context) {
	rect(context, 124, 124, 70, 28, '#6a5a8a');
	for (let x = 124; x < 194; x += 14)
		rect(context, x, 124, 1, 26, '#54467a');
	rect(context, 124, 140, 70, 9, fade('#1a1428', 0.3));
	rect(context, 192, 124, 2, 25, '#8c7cb0');
	rect(context, 124, 138, 70, 2, '#d8b858');
	rect(context, 124, 149, 70, 3, '#2c2440');
	rect(context, 122, 120, 74, 3, '#b08cc0');
	rect(context, 122, 120, 74, 1, '#dcc4e4');
	rect(context, 122, 123, 74, 2, '#4a3a6a');
	rect(context, 157, 128, 32, 7, '#f0ecdc');
	smallLettering(context, 'TICKETS', 159, 129, '#4a3a6a');

	rect(context, 130, 104, 10, 9, '#fcfcf4');
	rect(context, 132, 106, 6, 1, '#a0a0a0');
	rect(context, 132, 108, 5, 1, '#a0a0a0');
	rect(context, 127, 111, 16, 2, '#303438');
	polygon(context, [128, 113, 142, 113, 144, 120, 126, 120], '#587868');
	rect(context, 130, 115, 10, 1, '#80a090');

	polygon(context, [185, 115, 192, 115, 194, 120, 183, 120], '#c03830');
	rect(context, 183, 113, 11, 2, '#d85850');
	rect(context, 183, 113, 2, 3, '#d85850');
	rect(context, 192, 113, 2, 3, '#d85850');
	ellipse(context, 188, 118, 2, 2, '#f0ece0');
}

//frosted glass in the door; the one who counts behind it walks up and down
function paintOffice(context, time, g) {
	rect(context, 196, 102, 20, 48, '#5c4434');
	rect(context, 198, 104, 16, 46, '#8c6c4c');
	rect(context, 200, 107, 12, 19, g.flag('clerkAway') ? '#f0e4b8' : '#b0c0c0');
	if (g.flag('clerkAway')) {
		const x = 206 + Math.round(Math.sin(time / 1100) * 3),
			nod = Math.floor(time / 500) % 2;

		rect(context, x - 2, 110 + nod, 4, 5, '#8c8468');
		rect(context, Math.max(200, x - 4), 115 + nod, Math.min(212, x + 4) - Math.max(200, x - 4), 11 - nod, '#8c8468');
	}

	for (let y = 108; y < 126; y += 3)
		rect(context, 200, y, 12, 1, '#ffffff30');
	rect(context, 200, 130, 12, 16, '#7c5c40');
	rect(context, 201, 131, 11, 15, '#947452');
	rect(context, 211, 127, 2, 3, '#e0c060');
	rect(context, 186, 92, 41, 8, '#b83028');
	smallLettering(context, 'STAFF', 188, 94, '#fff4e0');
	smallLettering(context, 'ONLY', 211, 94, '#fff4e0');
}

//ropes, and the desk the tickets are torn at
function paintDesk(context) {
	for (const x of [260, 276]) {
		rect(context, x, 138, 2, 22, '#d0b058');
		ellipse(context, x + 1, 137, 2, 2, '#f0dc90');
		rect(context, x - 2, 159, 6, 2, '#a08440');
	}

	track(context, [[262, 141], [265, 146], [269, 148], [273, 146], [276, 141]], '#a82838', 2);

	rect(context, 299, 137, 21, 24, '#3c4c74');
	rect(context, 299, 137, 1, 24, '#6078a0');
	rect(context, 297, 134, 23, 3, '#c8ccd4');
	rect(context, 299, 158, 21, 3, '#20283c');
	ellipse(context, 310, 147, 6, 6, '#f0c830');
	smallLettering(context, '2', 309, 145, '#202838');
	polygon(context, [302, 131, 310, 131, 311, 134, 301, 134], '#f8f8f0');
	rect(context, 314, 127, 4, 7, '#48545c');
}

//bags on the belt, the light of the detector, and the man who missed his flight and will miss the next one
function paintLife(context, time) {
	clipped(context, [[217, 118, 29, 18]], () => {
		for (const [index, [wide, tall, color]] of [[10, 8, '#8c5430'], [8, 11, '#3c6c5c'], [12, 7, '#5c5c88']].entries()) {
			const x = Math.round(206 + (time / 160 + index * 26) % 78);
			rect(context, x, 135 - tall, wide, tall, color);
			rect(context, x, 135 - tall, wide, 1, '#ffffff50');
			rect(context, x + wide / 2 - 2, 133 - tall, 4, 1, '#202020');
			rect(context, x + wide - 3, 138 - tall, 2, 3, '#f4f0e0');
		}
	});
	for (let strip = 0; strip < 4; strip++)
		rect(context, 245 + strip * 3, 121, 2, 14 + Math.floor(time / 300 + strip) % 2, '#303438');

	rect(context, 283, 89, 4, 2, time % 1800 < 900 ? '#50f070' : '#208038');

	const breath = Math.round(Math.sin(time / 900) * 0.8 + 0.5);
	rect(context, 70, 133 - breath, 15, 6 + breath, '#5c7448');
	rect(context, 74, 133 - breath, 1, 6 + breath, '#445834');
	rect(context, 72, 135 - breath, 10, 2, '#e0b090');
	rect(context, 84, 134, 11, 4, '#48485c');
	rect(context, 93, 131, 3, 7, '#2c2018');
	rect(context, 64, 133, 6, 5, '#e0b090');
	rect(context, 62, 131, 8, 3, '#8c6c48');
	rect(context, 66, 129, 6, 3, '#a88458');
	for (let sleep = 0; sleep < 2; sleep++) {
		const rise = (time / 2600 + sleep / 2) % 1;
		if (rise < 0.85)
			smallLettering(context, 'Z', Math.round(62 + rise * 5 + Math.sin(rise * 9) * 2), Math.round(126 - rise * 18), '#584c44');
	}
}

//The light: the sun of the afternoon is low beyond the windows on the runway, off to the right. It comes in through them in two shafts
//that slant down towards the camera and to the left and lie as bright panes on the floor, so that what stands in the hall is lit on its
//top and its right and turned darker towards the camera. The round lamps under the ceiling light the travertine in pools, the signs
//glow, and the far end of the jetty is bright with the day.
function paintBackground(context, width, height) {
	//square on to the counter in the middle of the hall, under the departures board
	paintHall(context, width);
	paintFloor(context, width, height);

	for (const window of [leftWindow, rightWindow]) {
		rect(context, window.x - 3, window.y - 3, window.width + 6, window.height + 6, '#4e4c56');
		rect(context, window.x - 3, window.y - 3, window.width + 6, 1, '#8c8894');
		rect(context, window.x + window.width + 2, window.y - 3, 1, window.height + 6, '#a49c98');
		rect(context, window.x - 4, window.y + window.height + 3, window.width + 8, 2, '#f4e8cc');
		rect(context, window.x - 4, window.y + window.height + 5, window.width + 8, 1, fade('#3a2c24', 0.4));
		paintField(context, window);
	}

	rect(context, 108, 18, 104, 38, '#44424e');
	rect(context, 110, 20, 100, 34, '#1a1a22');
	rect(context, 108, 18, 104, 1, '#8c8c98');
	rect(context, 211, 18, 1, 38, '#8c8894');
	rect(context, 108, 56, 104, 2, fade('#3a2c24', 0.35));
	smallLettering(context, 'ODLETY', 114, 22, '#f8f8f0');
	smallLettering(context, 'DEPARTURES', 166, 22, '#a8a8b8');

	paintDoors(context);
	paintBooth(context, 30, 90, 1);
	paintWaiting(context);
	paintGate(context);
	glow(context, 206, 96, 30, 12, '#f05040', 0.35, 12);
	paintSunlight(context);
	finish(context, width, height, { light: '#f8dcb0', shade: '#1e1a2c', tone: 0.18, vignette: 0.4, colors: 192 });
}

//travertine over a base of dark marble, darker under the slatted ceiling and lit in pools by its round lamps
function paintHall(context, width) {
	const random = seeded(6);
	blend(context, 0, 14, width, 124, ['#7a684e', '#9c8a6a', '#b4a27e', '#ac9a7a'], 16);
	for (let row = 0; row < 9; row++) {
		for (let x = -row % 2 * 12; x < width; x += 24) {
			const y = 14 + row * 14,
				tone = random();

			rect(context, x, y, 23, 13, tone < 0.5 ? fade('#fff4d8', tone * 0.3) : fade('#6a5638', (tone - 0.5) * 0.2));
			rect(context, x + 23, y, 1, 13, fade('#5a4a34', 0.35));
			rect(context, x, y + 13, 24, 1, fade('#5a4a34', 0.35));
			rect(context, x, y, 23, 1, fade('#fff4d8', 0.15));
			for (let vein = 0; vein < 3; vein++)
				rect(context, x + random() * 15, y + 2 + random() * 10, 4 + random() * 5, 1, fade('#8a7654', 0.35));
		}
	}

	for (let x = 20; x < width; x += 40)
		glow(context, x, 14, 30, 56, '#ffe8b8', 0.7, 14);

	blend(context, 0, 138, width, 12, ['#6a544a', '#4a3832', '#3a2a26'], 8);
	for (let vein = 0; vein < 40; vein++)
		rect(context, Math.floor(random() * width), 140 + Math.floor(random() * 8), 3 + Math.floor(random() * 6), 1, fade('#a8907c', 0.3));
	rect(context, 0, 137, width, 1, '#f4e8cc');
	rect(context, 0, 149, width, 1, '#2a1e1c');

	blend(context, 0, 0, width, 15, ['#3a2614', '#5a3c20'], 6);
	for (let y = 0; y < 14; y += 3)
		rect(context, 0, y, width, 2, y % 2 ? '#86603a' : '#9c7446');
	rect(context, 0, 14, width, 1, '#2e1e10');
	for (let x = 20; x < width; x += 40) {
		glow(context, x, 9, 22, 10, '#fff0c0', 1, 12);
		ellipse(context, x, 8, 9, 3, '#6c4c2c');
		ellipse(context, x, 8, 7, 2, '#fff4d0');
		ellipse(context, x, 8, 4, 1, '#fffcf0');
	}
}

//polished terrazzo, in which everything stands once more upside down, fading the farther below
function paintFloor(context, width, height) {
	const random = seeded(16);
	blend(context, 0, 150, width, height - 150, ['#c4b8a4', '#b0a492', '#988c7e', '#827868'], 16);
	for (let chip = 0; chip < 500; chip++)
		rect(context, random() * width, 150 + random() * 50, 1, 1, fade(['#f0e8d8', '#5c5448', '#a07858'][chip % 3], 0.5));
	for (const y of [151, 158, 168, 182])
		rect(context, 0, y, width, 1, fade('#4e4438', 0.3));
	for (let x = -80; x < 400; x += 32)
		track(context, [[160 + (x - 160) * 0.9, 151], [160 + (x - 160) * 1.3, 200]], fade('#4e4438', 0.3), 1);

	for (const [x, wide, color, tall] of [[16, 84, '#f8f4e8', 34], [220, 84, '#fff4dc', 34], [30, 28, '#c02020', 24], [124, 70, '#6a5a8a', 14],
		[198, 16, '#7c5c40', 20], [262, 46, '#28385c', 26]]) {
		for (let band = 0; band < 8; band++)
			rect(context, x, 150 + band * tall / 8, wide, tall / 8, fade(color, 0.3 * (1 - band / 8) ** 2));
	}
}

//the sun through the windows: a pale shaft from each, and on the floor its panes between the shadows of the bars
function paintSunlight(context) {
	const onFloor = (x, y) => [x - (150 - y) * 0.6, 150 + (150 - y) * 0.35];
	for (const { x, y, width, height } of [leftWindow, rightWindow]) {
		const right = x + width;
		polygon(context, [x, y, right, y, right, y + height, ...onFloor(right, y + height), ...onFloor(right, y), ...onFloor(x, y)], fade('#f8e0b0', 0.12));
		for (const [from, to] of [[0, 27], [29, 55], [57, width]]) {
			polygon(context, [...onFloor(x + from, y + height), ...onFloor(x + to, y + height), ...onFloor(x + to, y), ...onFloor(x + from, y)],
				fade('#ffe8b8', 0.45));
		}
	}
}

//glass doors in the left wall, with the bus stop behind them
function paintDoors(context) {
	paintShaded(context, [0, 44, 14, 60, 14, 150, 0, 166], ['#8a7c62', '#a49678'], 6, true);
	polygon(context, [0, 60, 12, 73, 12, 151, 0, 166], '#50545c');
	paintShaded(context, [0, 64, 10, 75, 10, 151, 0, 163], ['#d4e4ec', '#a8c4d4', '#8c9c9c'], 8);
	polygon(context, [0, 108, 10, 109, 10, 136, 0, 141], '#c83028');
	polygon(context, [0, 113, 10, 113, 10, 121, 0, 122], '#d8ecf4');
	polygon(context, [0, 127, 10, 125, 10, 127, 0, 130], '#f0e8d0');
	polygon(context, [0, 141, 10, 136, 10, 151, 0, 163], '#88888c');
	track(context, [[5, 69], [5, 158]], '#50545c', 1);
	rect(context, 3, 112, 1, 10, '#e8e8e8');
	rect(context, 7, 112, 1, 9, '#e8e8e8');
	polygon(context, [2, 80, 5, 83, 1, 120, 0, 118], fade('#ffffff', 0.3));
	glow(context, 7, 52, 16, 10, '#a8c8ff', 0.4, 12);
	rect(context, 0, 48, 14, 8, '#2858a0');
	smallLettering(context, 'BUS', 1, 50, '#ffffff');
}

//the bench, the stand with the forms, and the belt with the scales
function paintWaiting(context) {
	rect(context, 62, 138, 35, 3, '#b87840');
	rect(context, 62, 138, 35, 1, '#dca064');
	for (const x of [65, 92])
		rect(context, x, 141, 2, 11, '#484c54');
	rect(context, 72, 143, 14, 9, '#7c3c34');
	rect(context, 72, 143, 14, 1, '#a86050');
	rect(context, 77, 142, 4, 1, '#202020');

	rect(context, 105, 138, 2, 14, '#686c74');
	rect(context, 101, 151, 10, 2, '#484c54');
	rect(context, 97, 127, 18, 12, '#686c74');
	for (const x of [99, 107]) {
		rect(context, x, 126, 6, 10, '#f8f8f0');
		rect(context, x + 1, 128, 4, 1, '#3858a0');
		rect(context, x + 1, 130, 4, 1, '#a8a8a0');
		rect(context, x + 1, 132, 3, 1, '#a8a8a0');
	}

	rect(context, 97, 136, 18, 3, '#8c9098');
	track(context, [[114, 130], [116, 133], [115, 137]], '#303030', 1);

	rect(context, 243, 118, 15, 18, '#484c54');
	rect(context, 245, 120, 12, 16, '#14161a');
	rect(context, 217, 135, 41, 3, '#303438');
	rect(context, 217, 138, 41, 12, '#a8acb0');
	rect(context, 217, 138, 41, 1, '#d8dce0');
	for (let x = 220; x < 258; x += 6)
		rect(context, x, 136, 3, 1, '#606468');
	rect(context, 230, 142, 14, 5, '#202428');
	smallLettering(context, '23', 234, 142, '#50f070');
}

//a lit sign over the passage, the detector in it and the bright end of the jetty
function paintGate(context) {
	rect(context, 258, 80, 54, 70, '#686a78');
	rect(context, 310, 80, 2, 70, '#9c9aa4');
	paintShaded(context, [260, 82, 285, 82, 285, 150, 260, 150], ['#222c4c', '#3a4a74'], 6, true);
	paintShaded(context, [285, 82, 310, 82, 310, 150, 285, 150], ['#3a4a74', '#26304e'], 6, true);
	paintShaded(context, [260, 82, 310, 82, 298, 96, 272, 96], ['#303c64', '#5a6c98'], 6);
	paintShaded(context, [260, 150, 272, 128, 298, 128, 310, 150], ['#b4505a', '#8c3844', '#5c2430'], 8);
	rect(context, 272, 96, 26, 32, '#6c80aa');
	glow(context, 285, 114, 26, 24, '#f0f4ff', 0.7, 14);
	rect(context, 277, 101, 16, 27, '#e8f2f8');
	rect(context, 284, 101, 1, 27, '#7c90b4');
	polygon(context, [277, 128, 293, 128, 300, 140, 270, 140], fade('#f0f4ff', 0.25));

	rect(context, 266, 87, 38, 6, '#d8dce0');
	rect(context, 266, 92, 5, 58, '#c0c4cc');
	rect(context, 299, 92, 5, 58, '#c0c4cc');
	rect(context, 270, 93, 1, 57, '#888c98');
	rect(context, 303, 92, 1, 58, '#888c98');

	glow(context, 285, 75, 36, 14, '#f8d860', 0.5, 12);
	rect(context, 264, 70, 42, 10, '#303038');
	rect(context, 265, 71, 40, 8, '#f4cc38');
	rect(context, 265, 71, 40, 1, '#fce890');
	smallLettering(context, 'GATE', 269, 73, '#202028');
	smallLettering(context, '2', 289, 73, '#202028');
	track(context, [[296, 75], [301, 75]], '#202028', 1);
	track(context, [[299, 73], [301, 75], [299, 77]], '#202028', 1);
}
