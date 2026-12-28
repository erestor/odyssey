import { clipped, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { paintBoothBox } from '../brno.js';
import { paintPerson } from '../people.js';
import { area, camera, paintBox, paintInFront, paintShaded, passers, smallLettering } from '../view.js';
import { salts } from './lab.js';

//the Prague airport hall: in Act 1 the gate to Brazil, opened by a ticket bought with Haquel's cash or later with a review fee, until Dundy is free.
//in Act 2 the gate to New York, for the one trip to Kennedy on a ticket Marinel never pays for
const flightsOver = g => g.flag('dundyFree'),
	inAct2 = g => g.flag('act2'),
	//the camera stands at the doors out and looks down the hall: the wall with the windows on the runway runs away to the right, to the gate
	view = camera([129, 64], 86, 300, 0.17),
	wide = 640, //the hall is twice as long as the screen
	back = 254, //how far away that wall stands
	high = 140, //and how high the hall is
	start = -61, //where the wall comes into the picture, as how far it is to the right of the camera
	end = 734, //and how far along the wall it goes out of it
	//a place in the hall: so far along the wall, so high, and so far out of the wall
	at = (along, up = 0, out = 0) => view.spot(along + start, up, back - out),
	//the same for a thing whose places are given from a point of its own, so far along the wall
	from = place => (along, up, out) => at(place + along, up, out),
	stand = (along, out, dir) => {
		const [x, y] = at(along, 0, out);
		return { x: Math.round(x), y: Math.round(y), dir };
	},
	floor = (...places) => places.flatMap(([along, out]) => at(along, 0, out).map(Math.round)),
	scaling = { top: 146, topScale: 0.96, bottom: 199, bottomScale: 1.45 },
	//the lane of those who walk down the hall so far out of the wall, from beyond the doors out to beyond the gate: its two ends, each
	//with the size of somebody as big there as Marinel is, who is 54 tall where they are 50
	lane = out => [-30, end + 30].map(along => {
		const [x, y] = at(along, 0, out),
			{ top, topScale, bottom, bottomScale } = scaling;

		return [x, y, (topScale + (y - top) * (bottomScale - topScale) / (bottom - top)) * 54 / 50];
	}),
	//a face puts the places of a flat picture where the camera sees them: the picture's place x0, y0 is so far along the wall and so high,
	//a pixel of it is so many units wide and tall, and the whole stands so far out of the wall
	face = (x0, y0, along, up, wide, tall, out = 0) => (x, y, more = 0) => at(along + (x - x0) * wide, up - (y - y0) * tall, out + more),
	corners = (on, x, y, wide, tall, out) => [...on(x, y, out), ...on(x + wide, y, out), ...on(x + wide, y + tall, out), ...on(x, y + tall, out)],
	spots = (on, flat) => flat.flatMap((x, index) => index % 2 ? [] : on(x, flat[index + 1])),
	//the windows on the runway: what is seen in them is painted flat and moved down and across by so much
	leftWindow = { from: 124, to: 214, low: 74, high: 132, drop: 10, shift: 0 },
	middleWindow = { from: 226, to: 316, low: 74, high: 132, drop: 10, shift: 0 },
	rightWindow = { from: 494, to: 580, low: 74, high: 132, drop: -8, shift: -8 },
	farWindow = { from: 680, to: 770, low: 74, high: 132, drop: -8, shift: -8 },
	windows = [leftWindow, middleWindow, rightWindow, farWindow],
	doors = from(12),
	gate = from(340),
	belt = from(224),
	boothPlace = 84, //how far along the wall the booth starts
	pane = ({ from, to, low, high }) => [...at(from, high), ...at(to, high), ...at(to, low), ...at(from, low)],
	onBoard = face(108, 18, 336, 134, 1.13, 1),
	counter = { left: 340 + start, right: 406 + start, high: 34, far: back - 30, near: back - 46 },
	onCounter = face(124, 152, 340, 0, 66 / 70, 34 / 32, 46),
	onTop = face(124, 120, 340, 34, 66 / 70, 1.1, 38),
	//the top of the counter, on which the ticket lies
	onLid = (x, y) => at(340 + (x - 124) * 66 / 70, 34, 46 - (y - 113) * 2),
	counterFoot = Math.round(at(406, 0, 46)[1]),
	ticketPlace = area(onLid, 170, 182, 115, 120),
	onPlate = from(228),
	onOffice = face(196, 150, 424, 0, 1.4, 1.39),
	onForms = face(97, 152, 317, 0, 0.95, 1.25, 10),
	onBench = face(62, 138, 154, 15.5, 1.25, 1.45, 11),
	onBelt = face(217, 150, 452, 0, 32 / 41, 1.17, 18),
	hood = { left: 472 + start, right: 484 + start, low: 14, high: 36, far: back, near: back - 18 },
	//where the clerk stands behind her counter, and the door of the back office she goes through
	clerkPlace = stand(408, 14, 'S'),
	officePlace = stand(438, 10, 'N'),
	//the seats near the camera, seen from behind, in two rows with the way to the counter between them
	row = 125,
	seats = [38, 62, 86, 236, 260, 284, 308].map(left => [[left + 1, 32], [left + 4, 35], [left + 20, 35], [left + 23, 32], [left + 23, 14], [left + 1, 14]]
		.flatMap(([right, up]) => view.spot(right, up, row))),
	//and the luggage trolley beside them, with a suitcase on it
	suitcase = view.facing(212, 230, 9, 31, row + 6),
	trolley = [view.facing(208, 211, 0, 41, row + 6), view.facing(208, 234, 4, 9, row + 6)],
	flights = [['1610', 'MNICHOV', '1'], null, ['1645', 'LONDYN', '4'], ['1720', 'KOSICE', '3']],
	letters = 'ABCDEFGHIKLMNOPRSTUVWYZ';

export default {
	name: 'rooms.airport',
	music: 'prague',
	width: wide,
	background: paintBackground,
	//the floor without the counter, behind which the clerk stands, and without what stands along the wall
	walkArea: [...floor([2, 8], [80, 8], [80, 30], [336, 30], [336, 50], [410, 50], [410, 24], [342, 24], [342, 6], [444, 6], [444, 22], [488, 22],
		[488, 8], [600, 8], [600, 16], [674, 16], [674, 8], [end, 8]), wide - 1, 199, 0, 199],
	scaling,
	entries: {
		map: stand(30, 22, 'E'),
		plane: stand(618, 28, 'W'),
		booth: stand(boothPlace + 13, 40, 'S')
	},
	onEnter: async (g, { entry }) => {
		if (entry === 'plane')
			await g.cutscene(() => g.narrate('airport.backInPrague')); //Back in Prague.
		else if (g.flag('clerkAway'))
			await g.narrate('airport.fromBackOfficeFourHundred'); //From the back office: "...four hundred and twelve... four hundred and thirteen..."
	},
	objects: [
		{
			id: 'doors',
			name: 'airport.doors',
			...area(doors, -12, 24, 0, 97),
			walkTo: stand(21, 14, 'N'),
			look: g => g.say('airport.doorsOutToBus'), //The doors out, to the bus and Prague.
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
			//between the counter and the seats near the camera
			id: 'travellers',
			...passers([
				{ speed: 0.05, period: 31000, offset: 4000, dir: 1, coat: '#7c5c3c', top: 'coat', suitcase: '#34548c' },
				{ speed: 0.056, period: 43000, offset: 22000, dir: -1, coat: '#a83c50', hair: '#d8b060', cut: 'bob', build: 'woman', top: 'coat', suitcase: '#284838' }
			], lane(60), wide)
		},
		{
			id: 'hurried',
			...passers([
				{ speed: 0.068, period: 52000, offset: 30000, dir: -1, coat: '#48505c', top: 'coat', hat: '#2c3038', suitcase: '#8c5830' }
			], lane(74), wide)
		},
		{
			//in front of the gate
			id: 'desk',
			baseline: Math.round(gate(292, 0, 8)[1]),
			draw: paintDesk
		},
		{
			id: 'board',
			name: 'airport.board',
			...area(onBoard, 110, 210, 20, 54),
			baseline: 1,
			draw: paintBoard,
			look: g => g.say(boardText(g))
		},
		{
			id: 'forms',
			name: 'airport.forms',
			...area(onForms, 98, 114, 126, 138),
			walkTo: stand(325, 36, 'N'),
			look: g => g.say('airport.ticketOrderFormsForPeople'), //Ticket order forms. For people with money.
			interact: g => inAct2(g) ? fillInForm(g) :
				g.say(savedForFlight(g) ? 'airport.nothingToFillInCash' : 'airport.iHaveNothingToFill') //I have nothing to fill in. I just pay at the counter, in cash. | I have nothing to fill in. Nothing to pay with, either.
		},
		{
			id: 'counter',
			name: 'airport.counter',
			...area(onCounter, 124, 194, 120, 152),
			baseline: counterFoot,
			walkTo: stand(373, 60, 'N'),
			draw: paintCounter,
			look: g => g.say('airport.ticketCounter'), //The ticket counter.
			interact: buyTicket,
			useItem: {
				cash: buyTicket,
				fee: buyTicket,
				orderForm: buyTicket
			}
		},
		{
			id: 'nameTag',
			name: 'airport.nameTag',
			...area(onCounter, 135, 153, 128, 135),
			baseline: counterFoot + 1,
			draw: context => {
				const fill = painter(context, onCounter);
				fill(135, 128, 18, 7, '#b89040');
				fill(136, 129, 16, 5, '#f4f0e0');
				fill(138, 130, 8, 1, '#3a3a5a');
				fill(138, 132, 12, 1, '#8c8ca0');
			},
			walkTo: stand(358, 60, 'N'),
			look: async g => {
				await g.say('airport.janaVeselaTicketsDirectLine'); //"Jana Veselá, tickets. Direct line 2470."
				g.setFlag('knowsClerkLine');
			}
		},
		{
			id: 'ticket',
			name: 'airport.ticket',
			x: ticketPlace.x,
			y: ticketPlace.y - 2,
			width: ticketPlace.width,
			height: ticketPlace.height + 4,
			baseline: counterFoot + 1,
			visible: g => g.flag('ticketPrinted') && !g.flag('tookNyTicket'),
			draw: context => {
				polygon(context, corners(onLid, 170, 115, 12, 5), '#e8e8f0');
				polygon(context, corners(onLid, 170, 115, 3, 5), '#3a5a9a');
			},
			walkTo: stand(386, 60, 'N'),
			look: g => g.say('airport.myTicketToNewYork'), //My ticket to New York. Made out to me, waiting for me. Only the money is missing.
			interact: takeTicket
		},
		{
			id: 'office',
			name: 'airport.office',
			...area(onOffice, 198, 214, 104, 150),
			baseline: 3,
			draw: paintOffice,
			look: g => g.say(g.flag('clerkAway') ? 'airport.backOfficeSomebodyInThere' : 'airport.doorToBackOfficeStaff') //The back office. Somebody in there is counting. | The door to the back office. Staff only.
		},
		{
			id: 'booth',
			name: 'airport.booth',
			...area((along, up) => at(along, up, 26), boothPlace, boothPlace + 26, 0, 70),
			walkTo: stand(boothPlace + 13, 36, 'N'),
			look: g => g.say('airport.macrosporeHotlineBoothEven'), //A Macrospore hotline booth. Even at the airport.
			interact: phone
		},
		{
			id: 'gate',
			name: 'airport.gate',
			...area(gate, 266, 318, 0, 84),
			walkTo: stand(604, 30, 'E'),
			look: g => g.say(gateText(g)),
			interact: board,
			useItem: {
				brazilTicket: board,
				nyTicket: board
			}
		},
		{
			//the seats near the camera, which stand in front of whoever walks behind them
			id: 'seats',
			x: 0,
			y: 0,
			width: wide,
			height: 200,
			baseline: 200,
			picture: (context, width, height) => paintInFront(context, width, height, [...seats, suitcase, ...trolley], paintBackground)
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
		await g.say('attendant', 'airport.brazilFlightIsCancelledSir'); //The Brazil flight is cancelled, sir. For good.
		return;
	}

	if (!g.has('brazilTicket')) {
		await g.say('attendant', 'airport.ticketPleaseNoTicketNo'); //Ticket, please. No ticket, no Brazil.
		return;
	}

	if (!salts.some(salt => g.has(salt))) {
		await g.say('airport.holdOnTheyOnlyTrust'); //Hold on. "They only trust a man whose fire burns red." And I have nothing to make a fire burn anything.
		if (await g.choose(['airport.flyAnyway', 'airport.notYet']) === 1) //Fly anyway. | Not yet.
			return;
	}

	await g.cutscene(async () => {
		await g.say('attendant', 'airport.haveNiceFlightSir'); //Have a nice flight, sir.
		g.take('brazilTicket');
	});
	await g.goTo('flightMap');
}

//Haquel's cash pays for the first flight, and until then nothing else; what is left of it buys the dolphin mask
export const savedForFlight = g => g.has('cash') && !g.has('brazilTicket') && !g.flag('landedBrazil');

export async function buyTicket(g) {
	if (inAct2(g)) {
		await orderTicket(g);
		return;
	}

	if (flightsOver(g)) {
		await g.say('clerk', 'airport.noMoreFlightsToBrazil'); //No more flights to Brazil, sir. Somewhere else?
		return;
	}

	if (g.has('brazilTicket')) {
		await g.say('clerk', 'airport.youHaveTicketAlreadySir'); //You have a ticket already, sir.
		return;
	}

	if (savedForFlight(g)) {
		await g.say('airport.oneTicketPileOfLeaves'); //One ticket to Brazil, please. A pile of leaves is paying.
		g.sound('coins');
		g.give('brazilTicket');
		await g.say('clerk', 'airport.yourTicketAndYourChange'); //Your ticket, sir, and your change.
		await g.say('airport.someLeftForExpenses'); //And some left for expenses. No receipt needed, for once.
		return;
	}

	if (!g.has('fee')) {
		await g.say('clerk', 'airport.ticketToBrazilThatWould'); //A ticket to Brazil? That would be more than you have, sir. Much more.
		return;
	}

	await g.say('airport.oneTicketToBrazilPlease'); //One ticket to Brazil, please. Here, every crown of it.
	g.sound('coins');
	g.take('fee');
	g.give('brazilTicket');
	await g.say('clerk', 'airport.exactlyPriceHaveNiceFlight'); //Exactly the price. Have a nice flight.
}

//the order form needs a reason to fly: Kennedy, whom Bob names
async function fillInForm(g) {
	if (g.flag('flewToNewYork')) {
		await g.say('airport.iveHadMyOneTrip'); //I've had my one trip to New York.
		return;
	}

	if (!g.flag('knowsKennedy')) {
		await g.say('airport.flyWhereNobodyINeed'); //Fly where? Nobody I need to see lives abroad. Yet.
		return;
	}

	if (g.has('orderForm') || g.flag('ticketPrinted')) {
		await g.say('airport.oneFormIsEnoughThey'); //One form is enough. They read the first one, if I'm lucky.
		return;
	}

	g.sound('pencil');
	await g.narrate('airport.marinelFillsInOrderForm'); //Marinel fills in an order form: one ticket to New York, one way, Mr. Marinel Smith.
	await g.say('airport.methodOfPaymentIllLeave'); //Method of payment... I'll leave that blank.
	g.give('orderForm');
}

//the clerk takes only a man in a jacket seriously; she prints the ticket and lays it on the counter until he pays
async function orderTicket(g) {
	if (g.flag('flewToNewYork')) {
		await g.say('clerk', 'airport.mrSmithYouStillOwe'); //Mr. Smith. You still owe us for New York. And New York knows it.
		await g.say('airport.believeMeIKnowThey'); //Believe me, I know they know.
		return;
	}

	if (g.flag('clerkAway')) {
		await g.say('airport.nobodyAtCounterJust'); //Nobody at the counter. Just my ticket.
		return;
	}

	if (!g.has('jacket')) {
		await g.say('clerk', 'airport.newYorkSirTickets'); //New York, sir? Tickets to New York are for businessmen. Come back when you look like one.
		await g.say('airport.whatsWrongWithHow'); //What's wrong with how I look?
		await g.say('clerk', 'airport.nothingBusinessmanWouldWear'); //Nothing a businessman would wear.
		return;
	}

	if (g.flag('ticketPrinted')) {
		await g.say('clerk', 'airport.yourTicketIsReadyMr'); //Your ticket is ready, Mr. Smith. Only the money is missing.
		await g.say('airport.itsOnItsWay'); //It's on its way.
		return;
	}

	if (!g.has('orderForm')) {
		await g.say('clerk', 'airport.certainlySirFillInOrder'); //Certainly, sir. Fill in an order form first, please.
		return;
	}

	g.take('orderForm');
	await g.say('clerk', 'airport.mrMarinelSmithPrague'); //Mr. Marinel Smith, Prague to New York, one way.
	g.sound('typewriter');
	await g.narrate('airport.clerkTypesOutTicket'); //The clerk types out the ticket and lays it on the counter.
	await g.say('clerk', 'airport.twentyFourThousandCrownsSir'); //Twenty-four thousand crowns, sir.
	await g.say('airport.twentyFourOfCourseIll'); //Twenty-four... Of course. I'll just get the money. From the bank. Outside.
	await g.say('clerk', 'airport.ticketWillWaitForYou'); //The ticket will wait for you, sir.
	g.setFlag('ticketPrinted');
}

//the booth calls home, and in Act 2 also the clerk's direct line, which takes her away to the back office
async function phone(g) {
	if (!g.flag('knowsClerkLine') || !inAct2(g) || g.flag('clerkAway') || g.flag('flewToNewYork')) {
		g.sound('dial');
		await g.say('airport.helloHotlineHomePlease'); //Hello, hotline? Home, please.
		await g.goTo('house', 'booth');
		return;
	}

	const choice = await g.choose(['airport.callClerksDirectLine', 'airport.callHome', 'airport.hangUp']); //Call the clerk's direct line. | Call home. | Hang up.
	if (choice === 1) {
		g.sound('dial');
		await g.say('airport.helloHotlineHomePlease'); //Hello, hotline? Home, please.
		await g.goTo('house', 'booth');
	} else if (choice === 0) {
		await callClerk(g);
	}
}

async function callClerk(g) {
	if (!g.flag('ticketPrinted')) {
		await g.say('airport.andSayWhatTheresNothing'); //And say what? There's nothing on that counter worth calling her away from.
		return;
	}

	const clerk = g.actor('clerk');
	await g.cutscene(async () => {
		g.sound('dial');
		await g.narrate('airport.marinelDials2470InBack'); //Marinel dials 2470. In the back office, a telephone rings.
		g.sound('telephone');
		await g.say('clerk', 'airport.myDirectLineExcuseMe'); //My direct line? Excuse me.
		await g.walk(officePlace.x, officePlace.y, 'clerk');
		clerk.visible = false;
		await g.narrate('airport.fromBackOfficeVeselaSpeaking'); //From the back office: "Veselá speaking?"
	});

	const lines = [
		'airport.czechTelecomWeAreTesting', //Czech Telecom. We are testing your line. Please count to a thousand. Slowly.
		'airport.helloItsManWithOrder', //Hello, it's the man with the order form.
		'airport.congratulationsYouveWonCar' //Congratulations! You've won a car!
	];

	const choice = await g.choose(lines, { shuffle: true });
	await g.say(lines[choice]);
	if (choice === 0) {
		await g.narrate('airport.fromBackOfficeOneTwo'); //From the back office: "One... two... three..."
		await g.say('airport.receiverCanHangHere'); //The receiver can hang here for a while.
		g.setFlag('clerkAway');
		return;
	}

	await g.cutscene(async () => {
		await g.narrate(choice === 1 ? 'airport.fromBackOfficeYouCould' : 'airport.fromBackOfficePrankCallers'); //From the back office: "You could have just waved, sir." | From the back office: "Prank callers. Even on my own line."
		clerk.visible = true;
		await g.walk(clerkPlace.x, clerkPlace.y, 'clerk');
		clerk.face('S');
	});
}

//the ticket can be taken only while the clerk is away counting
async function takeTicket(g) {
	if (!g.flag('clerkAway')) {
		await g.say('clerk', 'airport.afterYouPaySir'); //After you pay, sir.
		return;
	}

	g.give('nyTicket');
	g.setFlag('tookNyTicket');
	await g.narrate('airport.fromBackOfficeTwoHundred'); //From the back office: "...two hundred and six... two hundred and seven..."
	await g.say('airport.myTicketMadeOut'); //My ticket. Made out to me. Practically mine already.
}

//the ticket has no PAID stamp, and only the jacket convinces the attendant
async function boardForNewYork(g) {
	if (g.flag('flewToNewYork')) {
		await g.say('attendant', 'airport.noMoreNewYork'); //No more New York for you, sir. The airline was very clear.
		return;
	}

	if (!g.has('nyTicket')) {
		await g.say('attendant', 'airport.gate2NewYorkTicket'); //Gate 2, New York. Ticket, please. No ticket, no New York.
		return;
	}

	await g.say('attendant', 'airport.yourTicketSirThere'); //Your ticket, sir... There is no PAID stamp on it.
	const jacket = 'airport.lookAtThisJacketDoes', //Look at this jacket. Does this look like a man who doesn't pay?
		answers = ['airport.stampIsInPost', 'airport.imMacrosporeAgentOnMission', jacket, 'airport.paidLookHowCrumpled'], //The stamp is in the post. | I'm a Macrospore agent. On a mission. | Paid? Look how crumpled it is.
		answer = answers[await g.choose(answers, { shuffle: true })];

	await g.say(answer);
	if (answer !== jacket) {
		await g.say('attendant', 'airport.noStampNoNewYork'); //No stamp, no New York, sir.
		return;
	}

	await g.cutscene(async () => {
		await g.say('attendant', 'airport.noSirItDoesNot'); //...No, sir. It does not. Have a nice flight.
		g.take('nyTicket');
		g.setFlag('flewToNewYork');

		//the clerk stops counting once the plane is gone, and tells New York
		const clerk = g.actor('clerk');
		g.setFlag('clerkAway', false);
		clerk.visible = true;
		clerk.x = clerkPlace.x;
		clerk.y = clerkPlace.y;
		clerk.face('S');
	});
	await g.goTo('flightMap');
}

function boardText(g) {
	if (inAct2(g))
		return g.flag('flewToNewYork') ? 'airport.departuresNewYorkIsCrossed' : 'airport.departuresNewYorkGate2'; //Departures. New York is crossed out. For me, anyway. | Departures. New York, gate 2. Everything else is in Czech.

	return flightsOver(g) ? 'airport.departuresBrazilFlightIsCrossed' : 'airport.departuresBrazilGate2Everything'; //Departures. The Brazil flight is crossed out. Good. | Departures. Brazil, gate 2. Everything else is in Czech.
}

function gateText(g) {
	if (inAct2(g))
		return g.flag('flewToNewYork') ? 'airport.gate2MyNewYork' : 'airport.gate2NewYorkReal'; //Gate 2. My New York days are over. | Gate 2, New York. A real jumbo this time.

	return flightsOver(g) ? 'airport.gate2NoMoreFlights' : 'airport.gate2BrazilPlaneLooks'; //Gate 2. No more flights to Brazil. | Gate 2, Brazil. The plane looks like it has seen a few stones.
}

//paints rectangles of a face's picture; one as thin as a line is drawn as a line, so that the angle does not lose it
function painter(context, on) {
	return (x, y, wide, tall, color, out = 0) => {
		if (wide >= 2 && tall >= 2) {
			polygon(context, corners(on, x, y, wide, tall, out), color);
			return;
		}

		const [from, to] = (wide < tall ? [[x + wide / 2, y + 0.5], [x + wide / 2, y + tall - 0.5]] :
			[[x + 0.5, y + tall / 2], [x + wide - 0.5, y + tall / 2]]).map(([left, top]) => on(left, top, out));

		if (Math.abs(to[0] - from[0]) + Math.abs(to[1] - from[1]) < 1)
			rect(context, Math.floor(from[0]), Math.floor(from[1]), 1, 1, color);
		else
			track(context, [from, to], color, 1);
	};
}

//paints what is seen through a window: the painter gets the rectangle of the screen that the window takes up
function inWindow(context, window, paint) {
	const shape = pane(window);
	context.save();
	context.beginPath();
	context.moveTo(shape[0], shape[1]);
	for (let i = 2; i < shape.length; i += 2)
		context.lineTo(shape[i], shape[i + 1]);

	context.closePath();
	context.clip();
	paint(area(at, window.from, window.to, window.low, window.high));
	context.restore();
}

//an airliner flying to the right, climbing or sinking by the tilt
function paintPlane(context, x, y, tilt) {
	polygon(context, [x, y - tilt, x + 22, y + tilt, x + 26, y + tilt + 2, x + 22, y + tilt + 4, x + 2, y - tilt + 3], '#f4f4f0');
	polygon(context, [x, y - tilt, x - 2, y - tilt - 7, x + 2, y - tilt - 7, x + 6, y - tilt + 1], '#c83038');
	polygon(context, [x + 10, y + 2, x + 15, y + 2, x + 9, y + 8, x + 6, y + 8], '#a8b0b8');
	track(context, [[x + 2, y - tilt + 2], [x + 22, y + tilt + 2]], '#3858a0', 1);
}

//the runway, whose sky and field are in the background: one plane takes off in the windows on the left, then another lands in those on the
//right, behind what is parked there. The bars of the windows stand dark against the light
function paintWindows(context, time, g) {
	const round = time % 16000 / 16000,
		landing = (round - 0.5) / 0.4;

	const [first] = at(leftWindow.from),
		[third] = at(rightWindow.from),
		takeOff = () => {
			if (round < 0.5)
				paintPlane(context, Math.round(6 + round * 500), Math.round(52 - Math.max(0, round - 0.15) * 110), round > 0.15 ? -2 : 0);
		},
		land = () => {
			if (landing > 0 && landing < 1)
				paintPlane(context, Math.round(200 + landing * 230), Math.round(26 + Math.min(1, landing * 1.2) * 20), landing < 0.8 ? 1 : 0);
		};

	inWindow(context, leftWindow, ({ x, y }) => {
		context.translate(x - 16, y - 22 + leftWindow.drop);
		takeOff();
		paintTower(context, time);
	});
	inWindow(context, middleWindow, ({ y }) => {
		context.translate(first - 16, y - 22 + middleWindow.drop);
		takeOff();
	});
	inWindow(context, farWindow, ({ y }) => {
		context.translate(third - 220 + farWindow.shift, y - 22 + farWindow.drop);
		land();
	});
	inWindow(context, rightWindow, ({ x, y }) => {
		context.translate(x - 220 + rightWindow.shift, y - 22 + rightWindow.drop);
		land();
		if (inAct2(g) && !g.flag('flewToNewYork'))
			paintJumbo(context);
		else if (!inAct2(g) && !flightsOver(g))
			paintOldPlane(context);
	});

	for (const { from, to, low, high } of windows) {
		const fill = painter(context, at);
		polygon(context, [...at(from + 8, high), ...at(from + 22, high), ...at(from + 6, low), ...at(from, low), ...at(from, high - 24)],
			'#ffffff28');

		for (const bar of [1, 2]) {
			fill(from + (to - from) * bar / 3 - 1, low, 2.4, high - low, '#4e4a56');
			fill(from + (to - from) * bar / 3 + 0.4, low, 1, high - low, '#8c8078');
		}
	}
}

//the sky of the afternoon over the airfield in a window, bright towards the sun beyond the right one, and the field in the haze
function paintField(context, window) {
	inWindow(context, window, ({ x, y, width, height }) => {
		const ground = y + window.drop;
		paintShaded(context, [x, y, x + width, y, x + width, ground + 34, x, ground + 34], ['#5c8cc4', '#8cb0d8', '#d0d4d0', '#f0dcb4'], 20);
		glow(context, wide + 10, ground + 30, 190, 40, '#fff0c8', 0.9, 14);
		ellipse(context, x + 56, y + 8, 18, 3, fade('#f8f4ec', 0.6));
		ellipse(context, x + 56, y + 9, 14, 1, fade('#f8d8a8', 0.5));
		ellipse(context, x + 20, y + 15, 14, 2, fade('#f8f4ec', 0.5));
		polygon(context, [x, ground + 31, x + 30, ground + 28, x + 60, ground + 31, x + width, ground + 29, x + width, ground + 36, x, ground + 36],
			'#8a9a84');

		rect(context, x, ground + 34, width, height, '#94a46c');
		paintShaded(context, [x, ground + 37, x + width, ground + 37, x + width, y + height + 2, x, y + height + 2], ['#aaa498', '#8c8882'], 8);
		for (let dash = x + 3; dash < x + width; dash += 9)
			rect(context, dash, ground + 39, 5, 1, '#ece8dc');
	});
}

//a hangar with an airliner parked in front of it, for the windows in which nothing else stands
function paintApron(context, window) {
	inWindow(context, window, ({ x, y }) => {
		context.translate(x, y + window.drop);
		polygon(context, [40, 36, 40, 27, 46, 23, 56, 21, 66, 23, 72, 27, 72, 36], '#a8a49c');
		polygon(context, [66, 36, 66, 23, 72, 27, 72, 36], '#84828a');
		rect(context, 45, 28, 19, 8, '#5c6470');
		for (let gap = 49; gap < 64; gap += 5)
			rect(context, gap, 28, 1, 8, '#848c98');

		paintPlane(context, 20, 40, 0);
		rect(context, 24, 44, 1, 3, '#404040');
		rect(context, 40, 44, 1, 3, '#404040');
		rect(context, 19, 47, 28, 1, '#00000030');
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
		over = inAct2(g) ? g.flag('flewToNewYork') : flightsOver(g),
		fill = painter(context, onBoard),
		write = (text, x, y, color) => smallLettering(context, text, ...onBoard(x, y).map(Math.round), color),
		[clockX, clockY] = onBoard(160, 68).map(Math.round);

	for (const [index, flight] of flights.entries()) {
		const y = 30 + index * 6,
			[hour, city, gate] = flight ?? ['1630', inAct2(g) ? 'NEW YORK' : 'BRAZIL', '2'],
			color = flight ? '#d8b838' : '#fff0a0';

		fill(113, y - 1, 94, 6, '#14141a');
		for (let flap = 114; flap < 205; flap += 4)
			fill(flap, y - 1, 3, 6, '#2c2c36');
		if (index === turning) {
			for (let flap = 0; flap < 23; flap++)
				write(letters[(Math.floor(time / 60) + flap * 7) % letters.length], 114 + flap * 4, y, '#8c8040');
			continue;
		}

		write(hour, 114, y, color);
		for (const [part, word] of city.split(' ').entries())
			smallLettering(context, word, Math.round(onBoard(138 + part * 17, y)[0]), Math.round(onBoard(138, y)[1]), color);

		write(gate, 198, y, color);
		if (!flight && over)
			fill(113, y + 2, 93, 1, '#ff4030');
	}

	//the clock under the board
	ellipse(context, clockX, clockY, 9, 9, '#404048');
	ellipse(context, clockX, clockY, 8, 8, '#f8f4e8');
	for (const [x, y] of [[0, -7], [0, 6], [-7, 0], [6, 0]])
		rect(context, clockX + x, clockY + y, 1, 1, '#404048');

	const minutes = time / 60000 * Math.PI * 2 / 60,
		second = Math.floor(time / 1000) * Math.PI / 30;

	track(context, [[clockX, clockY], [clockX + Math.sin(2.1) * 4, clockY - Math.cos(2.1) * 4]], '#202020', 1);
	track(context, [[clockX, clockY], [clockX + Math.sin(minutes) * 6, clockY - Math.cos(minutes) * 6]], '#202020', 1);
	track(context, [[clockX, clockY], [clockX + Math.sin(second) * 6, clockY - Math.cos(second) * 6]], '#d03028', 1);
}

//the counter stands out of the wall, with the typewriter and the telephone on it; the middle stays free for the ticket
function paintCounter(context) {
	const fill = painter(context, onCounter),
		put = painter(context, onTop),
		[phoneX, phoneY] = onTop(188, 118).map(Math.round),
		[signX, signY] = onCounter(159, 129).map(Math.round);

	paintBox(context, view, counter, { top: '#b08cc0', side: '#4c3e70' });
	fill(124, 120, 70, 32, '#6a5a8a');
	for (let x = 124; x < 194; x += 14)
		fill(x, 124, 1, 26, '#54467a');

	fill(124, 140, 70, 9, fade('#1a1428', 0.3));
	fill(192, 124, 2, 25, '#8c7cb0');
	fill(124, 138, 70, 2, '#d8b858');
	fill(124, 149, 70, 3, '#2c2440');
	fill(124, 120, 70, 3, '#b08cc0');
	fill(124, 120, 70, 1, '#dcc4e4');
	fill(124, 123, 70, 2, '#4a3a6a');
	fill(157, 128, 34, 7, '#f0ecdc');
	smallLettering(context, 'TICKETS', signX, signY, '#4a3a6a');

	put(130, 104, 10, 9, '#fcfcf4');
	put(132, 106, 6, 1, '#a0a0a0');
	put(132, 108, 5, 1, '#a0a0a0');
	put(127, 111, 16, 2, '#303438');
	polygon(context, spots(onTop, [128, 113, 142, 113, 144, 120, 126, 120]), '#587868');
	put(130, 115, 10, 1, '#80a090');

	polygon(context, spots(onTop, [185, 115, 192, 115, 194, 120, 183, 120]), '#c03830');
	put(183, 113, 11, 2, '#d85850');
	put(183, 113, 2, 3, '#d85850');
	put(192, 113, 2, 3, '#d85850');
	ellipse(context, phoneX, phoneY, 2, 2, '#f0ece0');
}

//frosted glass in the door; the one who counts behind it walks up and down
function paintOffice(context, time, g) {
	const fill = painter(context, onOffice),
		plate = painter(context, onPlate),
		write = (text, along) => smallLettering(context, text, ...onPlate(along, 76).map(Math.round), '#fff4e0');

	fill(196, 102, 20, 48, '#5c4434');
	fill(198, 104, 16, 46, '#8c6c4c');
	fill(200, 107, 12, 19, g.flag('clerkAway') ? '#f0e4b8' : '#b0c0c0');
	if (g.flag('clerkAway')) {
		const x = 206 + Math.round(Math.sin(time / 1100) * 3),
			nod = Math.floor(time / 500) % 2;

		fill(x - 2, 110 + nod, 4, 5, '#8c8468');
		fill(Math.max(200, x - 4), 115 + nod, Math.min(212, x + 4) - Math.max(200, x - 4), 11 - nod, '#8c8468');
	}

	for (let y = 108; y < 126; y += 3)
		fill(200, y, 12, 1, '#ffffff30');

	fill(200, 130, 12, 16, '#7c5c40');
	fill(201, 131, 11, 15, '#947452');
	fill(211, 127, 2, 3, '#e0c060');
	plate(184, 68, 52, 11, '#b83028');
	write('STAFF', 187);
	write('ONLY', 215);
}

//ropes in front of the gate, and the stand the tickets are torn at
function paintDesk(context) {
	const fill = painter(context, gate),
		stand = { left: 660 + start, right: 674 + start, high: 28, far: back - 4, near: back - 16 },
		[discX, discY] = gate(325, 15, 16).map(Math.round);

	for (const along of [270, 292]) {
		const [x, y] = gate(along + 1, 25, 8).map(Math.round);
		fill(along, 0, 2.4, 24, '#d0b058', 8);
		fill(along - 2, 0, 6.4, 2, '#a08440', 8);
		ellipse(context, x, y, 2, 2, '#f0dc90');
	}

	track(context, [[271, 22], [276, 18], [281, 16.5], [286, 18], [293, 22]].map(([along, up]) => gate(along, up, 8)), '#a82838', 2);
	paintBox(context, view, stand, { top: '#c8ccd4', side: '#6078a0', front: '#3c4c74' });
	ellipse(context, discX, discY, 5, 5, '#f0c830');
	smallLettering(context, '2', discX - 1, discY - 2, '#202838');
}

//the hood over the end of the belt, into which the bags go
function paintHood(context) {
	paintBox(context, view, hood, { top: '#787c84', side: '#14161a', front: '#484c54' });
}

//his hat is over his face
const sleeper = {
	coat: '#5c7448',
	pants: '#48485c',
	top: 'coat',
	poses: {},
	wear: context => {
		context.shape([[2, 2], [14, 2], [15, 7], [12, 11], [4, 11], [1, 7]], '#8c6c48');
		context.shape([[4, 2.6], [12, 2.6], [12.4, 7], [10, 9], [6, 9], [3.6, 7]], '#a88458');
	}
};

//bags on the belt, the light of the detector, and the man who missed his flight and will miss the next one
function paintLife(context, time) {
	const [feetX, feetY] = onBench(96, 138.6),
		[headX] = onBench(62, 138.6);

	for (const [index, [wide, tall, color]] of [[9, 8, '#8c5430'], [7, 10, '#3c6c5c'], [10, 7, '#5c5c88']].entries()) {
		const along = 229 + (time / 260 + index * 9) % 27;
		if (along + wide > 252)
			continue;

		polygon(context, [...belt(along, 14 + tall, 13), ...belt(along + wide, 14 + tall, 13), ...belt(along + wide, 14, 13), ...belt(along, 14, 13)],
			color);

		track(context, [belt(along, 14 + tall, 13), belt(along + wide, 14 + tall, 13)], '#ffffff50', 1);
		track(context, [belt(along, 14 + tall, 13), belt(along, 14 + tall, 5)], '#ffffff30', 1);
	}

	paintHood(context);
	for (let strip = 0; strip < 4; strip++) {
		const out = 2 + strip * 4,
			low = 16 + Math.floor(time / 300 + strip) % 2;

		polygon(context, [...belt(248, 35, out), ...belt(248, 35, out + 2.6), ...belt(248, low, out + 2.6), ...belt(248, low, out)], '#3c4046');
	}

	painter(context, gate)(267, 58, 2.2, 2.4, time % 1800 < 900 ? '#50f070' : '#208038');

	paintPerson(context, feetX, feetY, feetX - headX, sleeper, { lying: 'W' });
	for (let sleep = 0; sleep < 2; sleep++) {
		const rise = (time / 2600 + sleep / 2) % 1;
		if (rise < 0.85) {
			smallLettering(context, 'Z', ...onBench(62 + rise * 5 + Math.sin(rise * 9) * 2, 126 - rise * 18).map(Math.round), '#584c44');
		}
	}
}

//The light: the sun of the afternoon is low beyond the windows on the runway, off to the right. It comes in through them in two shafts
//that slant down towards the camera and to the left and lie as bright panes on the floor, so that what stands in the hall is lit on its
//top and turned darker towards the camera. The round lamps under the ceiling light the travertine in pools, the signs
//glow, and the gate at the far end is bright with the day.
function paintBackground(context, width, height) {
	//from the doors out, down the hall: the counter stands out of the wall under the departures board, the gate is at the far end
	const fill = painter(context, onBoard),
		wall = painter(context, at),
		[signX, signY] = onPlate(210, 73);

	paintHall(context);
	paintFloor(context, width, height);
	paintSunlight(context);

	for (const window of windows) {
		const { from, to, low, high: top } = window;
		wall(from - 3, low - 3, to - from + 6, top - low + 6, '#4e4c56');
		wall(to + 2, low - 3, 1, top - low + 6, '#a49c98');
		wall(from - 4, low - 6, to - from + 8, 3, '#f4e8cc');
		wall(from - 4, low - 7, to - from + 8, 1, fade('#3a2c24', 0.4));
		paintField(context, window);
	}

	paintApron(context, middleWindow);
	paintApron(context, farWindow);

	fill(108, 18, 104, 38, '#44424e');
	fill(110, 20, 100, 34, '#1a1a22');
	fill(108, 18, 104, 1, '#8c8c98');
	fill(211, 18, 1, 38, '#8c8894');
	fill(108, 56, 104, 2, fade('#3a2c24', 0.35));
	smallLettering(context, 'ODLETY', ...onBoard(114, 22).map(Math.round), '#f8f8f0');
	smallLettering(context, 'DEPARTURES', ...onBoard(163, 22).map(Math.round), '#a8a8b8');

	paintDoors(context);
	paintBoothBox(context, view, boothPlace + start, back - 26);
	paintWaiting(context);
	paintGate(context);
	glow(context, signX, signY, 30, 12, '#f05040', 0.35, 12);
	paintSeats(context);
	finish(context, width, height, { light: '#f8dcb0', shade: '#1e1a2c', tone: 0.18, vignette: 0.25, colors: 192 });
}

//travertine over a base of dark marble, lit in pools by the round lamps of the slatted ceiling
function paintHall(context) {
	const random = seeded(6),
		fill = painter(context, at),
		[from, to] = [-12, end + 12],
		rows = 9,
		course = (high - 12) / rows;

	paintShaded(context, [0, 0, wide, 0, ...at(to, high), ...at(from, high)], ['#3a2614', '#5a3c20'], 6);
	for (const [out, color] of [[4, '#9c7446'], [10, '#86603a'], [18, '#9c7446'], [28, '#86603a'], [42, '#9c7446'], [60, '#86603a']])
		track(context, [at(from, high, out), at(to + 60, high, out)], color, 1);

	paintShaded(context, [...at(from, high), ...at(to, high), ...at(to, 12), ...at(from, 12)], ['#7a684e', '#9c8a6a', '#b4a27e', '#ac9a7a'], 16);
	for (let row = 0; row < rows; row++) {
		const up = 12 + row * course;
		for (let along = from - row % 2 * 12; along < to; along += 24) {
			const tone = random();
			fill(along, up, 23, course - 1, tone < 0.5 ? fade('#fff4d8', tone * 0.3) : fade('#6a5638', (tone - 0.5) * 0.2));
			fill(along + 23, up, 1, course, fade('#5a4a34', 0.35));
			for (let vein = 0; vein < 3; vein++)
				fill(along + random() * 15, up + 2 + random() * 10, 4 + random() * 5, 1, fade('#8a7654', 0.35));
		}

		track(context, [at(from, up), at(to, up)], fade('#5a4a34', 0.35), 1);
	}

	for (let along = 40; along < to; along += 80) {
		const [x, y] = at(along, high - 6);
		glow(context, x, y, 30, 56, '#ffe8b8', 0.7, 14);
	}

	paintShaded(context, [...at(from, 12), ...at(to, 12), ...at(to, 0), ...at(from, 0)], ['#6a544a', '#4a3832', '#3a2a26'], 8);
	for (let vein = 0; vein < 40; vein++)
		fill(from + random() * (to - from), 2 + random() * 8, 3 + random() * 6, 1, fade('#a8907c', 0.3));

	track(context, [at(from, 12), at(to, 12)], '#f4e8cc', 1);
	track(context, [at(from, high), at(to, high)], '#2e1e10', 1);
	for (let along = 80; along < to; along += 60) {
		const [x, y] = at(along, high, 14).map(Math.round);
		glow(context, x, y + 1, 22, 10, '#fff0c0', 1, 12);
		ellipse(context, x, y, 8, 3, '#6c4c2c');
		ellipse(context, x, y, 6, 2, '#fff4d0');
		ellipse(context, x, y, 3, 1, '#fffcf0');
	}
}

//polished terrazzo, in which the windows and the counter stand once more, faintly
function paintFloor(context, width, height) {
	const random = seeded(16),
		foot = x => at(0)[1] + (at(end)[1] - at(0)[1]) * x / at(end)[0];

	paintShaded(context, [...at(-12, 0), ...at(end + 12, 0), width, height, 0, height], ['#c4b8a4', '#b0a492', '#988c7e', '#827868'], 16);
	for (let chip = 0; chip < 1300; chip++) {
		const x = random() * width,
			y = 134 + random() * 66;

		if (y > foot(x))
			rect(context, x, y, 1, 1, fade(['#f0e8d8', '#5c5448', '#a07858'][chip % 3], 0.5));
	}

	for (const out of [20, 48, 84, 128])
		track(context, [at(-60, 0, out), at(end + 90, 0, out)], fade('#4e4438', 0.3), 1);
	for (let along = -96; along < end + 60; along += 36)
		track(context, [at(along, 0), at(along, 0, 190)], fade('#4e4438', 0.3), 1);

	track(context, [at(-12, 0), at(end + 12, 0)], '#2a1e1c', 1);
	for (const [from, to, color, reach] of [...windows.map(window => [window.from, window.to, '#fbf4e2', 26]),
		[boothPlace, boothPlace + 26, '#c02020', 18], [424, 452, '#7c5c40', 14], [608, 656, '#d8ecf8', 22]]) {
		for (let band = 0; band < 6; band++) {
			polygon(context, [...at(from, 0, band * reach / 6), ...at(to, 0, band * reach / 6), ...at(to, 0, (band + 1) * reach / 6),
				...at(from, 0, (band + 1) * reach / 6)], fade(color, 0.26 * (1 - band / 6) ** 2));
		}
	}
}

//the sun through the windows: on the floor its panes between the shadows of the bars
function paintSunlight(context) {
	const lands = (along, up) => at(along - up * 0.5, 0, up * 0.45);
	for (const { from, to, low, high: top } of windows) {
		const third = (to - from) / 3;
		for (let part = 0; part < 3; part++) {
			const left = from + part * third + 1.5,
				right = left + third - 3;

			polygon(context, [...lands(left, low), ...lands(right, low), ...lands(right, top), ...lands(left, top)], fade('#ffe8b8', 0.4));
		}
	}
}

//the glass doors out at the near end of the wall, with the bus stop behind them
function paintDoors(context) {
	const fill = painter(context, doors);
	fill(-6, 0, 30, 82, '#50545c');
	paintShaded(context, [...doors(-6, 78), ...doors(22, 78), ...doors(22, 0), ...doors(-6, 0)], ['#d4e4ec', '#a8c4d4', '#8c9c9c'], 8);
	fill(-6, 12, 28, 30, '#c83028');
	fill(-6, 28, 28, 9, '#d8ecf4');
	fill(-6, 18, 28, 2, '#f0e8d0');
	fill(-6, 0, 28, 12, '#88888c');
	fill(9, 0, 2, 78, '#50545c');
	fill(5, 30, 1.6, 12, '#e8e8e8');
	fill(13.5, 30, 1.6, 12, '#e8e8e8');
	polygon(context, [...doors(1, 74), ...doors(6, 74), ...doors(2, 40), ...doors(-1, 44)], fade('#ffffff', 0.3));
	fill(0, 86, 24, 11, '#2858a0');
	smallLettering(context, 'BUS', ...doors(7, 95).map(Math.round), '#ffffff');
}

//the bench, the stand with the forms, and the belt with the scales
function paintWaiting(context) {
	const fill = painter(context, onForms),
		scales = painter(context, onBelt),
		grey = { top: '#686c74', side: '#34383e', front: '#484c54' };

	for (const left of [90, 129])
		paintBox(context, view, { left, right: left + 2.5, high: 13, far: back - 6, near: back - 16 }, grey);

	paintBox(context, view, { left: 99, right: 115, high: 9, far: back - 6, near: back - 15 }, { top: '#a86050', side: '#5c2c28', front: '#7c3c34' });
	paintBox(context, view, { left: 87, right: 133, low: 13, high: 15.5, far: back - 3, near: back - 18 },
		{ top: '#dca064', side: '#8c5830', front: '#b87840' });

	fill(105, 138, 2, 14, '#686c74');
	fill(101, 151, 10, 2, '#484c54');
	polygon(context, [...onForms(97, 127), ...onForms(97, 127, -8), ...onForms(97, 139, -8), ...onForms(97, 139)], '#484c54');
	fill(97, 127, 18, 12, '#686c74');
	for (const x of [99, 107]) {
		fill(x, 126, 6, 10, '#f8f8f0');
		fill(x + 1, 128, 4, 1, '#3858a0');
		fill(x + 1, 130, 4, 1, '#a8a8a0');
		fill(x + 1, 132, 3, 1, '#a8a8a0');
	}

	fill(97, 136, 18, 3, '#8c9098');
	track(context, [onForms(114, 130), onForms(116, 133), onForms(115, 137)], '#303030', 1);

	paintBox(context, view, { left: 452 + start, right: 484 + start, high: 14, far: back, near: back - 18 }, { top: '#303438', side: '#787c80', front: '#a8acb0' });
	scales(217, 138, 41, 1, '#d8dce0');
	scales(230, 141, 14, 6, '#202428');
	smallLettering(context, '23', ...onBelt(233, 142).map(Math.round), '#50f070');
	paintHood(context);
}

//a lit sign over the gate, the glass doors of the jetty set back in it, bright with the day
function paintGate(context) {
	const fill = painter(context, gate),
		hole = area(gate, 268, 316, 0, 66),
		[lightX, lightY] = gate(292, 34),
		[signX, signY] = gate(273, 82).map(Math.round),
		deep = -7;

	fill(262, 0, 60, 72, '#686a78');
	clipped(context, [[hole.x, hole.y, hole.width, hole.height]], () => {
		paintShaded(context, [...gate(240, 66, deep), ...gate(316, 66, deep), ...gate(316, 0, deep), ...gate(240, 0, deep)],
			['#f0f6fc', '#c8dcec', '#a4bcd4'], 8);

		for (const along of [280, 293, 306])
			track(context, [gate(along, 66, deep), gate(along, 0, deep)], '#7c90b4', 1);

		polygon(context, [...gate(316, 66), ...gate(316, 66, deep), ...gate(316, 0, deep), ...gate(316, 0)], '#3a4a74');
		polygon(context, [...gate(266, 0), ...gate(318, 0), ...gate(318, 0, deep), ...gate(266, 0, deep)], '#8c3844');
	});
	glow(context, lightX, lightY, 22, 26, '#f0f4ff', 0.5, 14);
	fill(266, 0, 3, 68, '#c0c4cc');
	fill(315, 0, 3, 68, '#c0c4cc');
	fill(266, 66, 52, 4, '#d8dce0');
	polygon(context, [...gate(268, 0), ...gate(316, 0), ...gate(316, 0, 16), ...gate(268, 0, 16)], fade('#b4505a', 0.6));

	glow(context, signX + 12, signY + 3, 30, 12, '#f8d860', 0.5, 12);
	fill(268, 72, 48, 13, '#303038');
	fill(269, 73, 46, 11, '#f4cc38');
	smallLettering(context, 'GATE', signX, signY, '#202028');
	smallLettering(context, '2', signX + 19, signY, '#202028');
}

//the rows of seats near the camera, seen from behind, and the luggage trolley with somebody's suitcase beside them
function paintSeats(context) {
	const [left, top, right] = suitcase,
		middle = Math.round((left + right) / 2),
		[handle, bed] = trolley;

	polygon(context, handle, '#8c9098');
	track(context, [[handle[0], handle[1]], [handle[6], handle[7]]], '#d8dce0', 1);
	rect(context, Math.round(handle[0]) - 1, Math.round(handle[1]), 6, 3, '#303438');
	polygon(context, bed, '#686c74');
	track(context, [[bed[0], bed[1]], [bed[2], bed[3]]], '#d8dce0', 1);
	paintShaded(context, suitcase, ['#a86c3c', '#8c5430', '#6c3c20'], 6);
	rect(context, Math.round(left), Math.round(top), Math.round(right - left), 2, '#c89058');
	for (const strap of [0.25, 0.72])
		rect(context, Math.round(left + (right - left) * strap), Math.round(top), 3, 40, '#4c2c18');

	track(context, [[middle - 5, top], [middle - 4, top - 5], [middle + 4, top - 5], [middle + 5, top]], '#3c2414', 2);
	rect(context, Math.round(right) - 9, Math.round(top) + 6, 5, 7, '#f4f0e0');
	for (const seat of seats) {
		paintShaded(context, seat, ['#f4a850', '#e08838', '#b86428'], 8);
		track(context, [[seat[2], seat[3]], [seat[4], seat[5]]], '#fcd088', 1);
		track(context, [[seat[6], seat[7]], [seat[8], seat[9]]], '#8c4c20', 1);
	}
}
