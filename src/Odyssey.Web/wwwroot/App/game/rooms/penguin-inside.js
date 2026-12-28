import { blend, ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { area, boxFaces, camera, lettering, paintBox, paintInFront, paintOn, paintShaded, paintShadows, shadeOn,
	smallLettering } from '../view.js';
import { paintAirliner, paintBiplane, paintFighter, paintSpitfire } from './penguin-house.js';

//how long Penguin admires the box before he reaches for the computer
const patience = 7000,
	//The room is round, like the belly it is. We stand in it by the near wall, high up, and look down a little, so the wall runs
	//round the floor in an arch from one edge of the picture to the other, and what hangs on it is turned with it.
	eye = [160, -20],
	tall = 140,
	focal = 250,
	middle = 80, //how far away the middle of the room is, and how far from it the wall
	radius = 170,
	beam = 112, //how high the beam runs that carries the hangar
	view = camera(eye, tall, focal),
	turned = angle => camera(eye, tall, focal, -angle),
	round = (angle, up = 0, out = 0) => view.spot((radius - out) * Math.sin(angle), up, middle + (radius - out) * Math.cos(angle)),
	//the flat piece of the wall where it is turned by the angle, measured from its middle and from the floor; out stands off the wall
	tangent = (angle, out = 0) => (right, up = 0) =>
		turned(angle).spot(right - middle * Math.sin(angle), up, middle * Math.cos(angle) + radius - out),
	place = ([x, y], dir) => ({ x: Math.round(x), y: Math.round(y), dir }),
	rounded = points => points.map(Math.round),
	faces = (frame, box) => Object.values(boxFaces(frame, box)).filter(Boolean),
	doorWall = tangent(-0.66), //what is where along the wall
	mapWall = tangent(-0.4),
	caseWall = tangent(-0.11),
	caseFront = tangent(-0.11, 13),
	signWall = tangent(0.3),
	porthole = tangent(0.71)(0, 50),
	//the simulator stands in the room turned a quarter, so we see the back and the side of its seat and the screen beyond
	deck = camera(eye, tall, focal, 0.6),
	platform = { left: 116, right: 172, high: 3, far: 173, near: 139 },
	seat = { left: 124, right: 140, low: 3, high: 15, far: 165, near: 147 },
	seatBack = { left: 120, right: 124, low: 12, high: 40, far: 165, near: 147 },
	arm = { left: 124, right: 143, low: 19, high: 22, far: 147, near: 144 },
	armPost = { left: 139, right: 142, low: 3, high: 19, far: 147, near: 144 },
	panel = { left: 149, right: 165, low: 3, high: 25, far: 169, near: 143 },
	tube = { left: 157, right: 171, low: 25, high: 60, far: 168, near: 144 },
	display = (across, up) => deck.spot(tube.left, up, 165 - across * 18), //the screen, from its far edge to its near one
	cockpit = { ...place(deck.spot(132, platform.high, 156), 'E'), sitting: true }, //where Penguin flies
	stand = place(view.spot(-4, 0, 218), 'E'), //and where he gets up to, by his case
	seatShapes = [...faces(deck, seatBack), ...faces(deck, arm), ...faces(deck, armPost),
		deck.along(seat.left, seat.low, seat.high, seat.far, seat.near),
		deck.along(platform.left, 0, platform.high, platform.far, platform.near),
		deck.facing(platform.left, platform.right, 0, platform.high, platform.near)],
	//the stairs climb away from us along the right of the room, steep as on a ship
	flight = { left: 66, right: 90, foot: 170, run: 3.6, rise: beam / 12, steps: 12 },
	kits = [{ left: 93, right: 113, high: 8, far: 200, near: 186, colors: ['#5c8cc8', '#3c6ca8', '#2c5080'] },
		{ left: 95, right: 112, low: 8, high: 15, far: 199, near: 187, colors: ['#d86858', '#b84838', '#883028'] },
		{ left: 96, right: 110, low: 15, high: 21, far: 198, near: 188, colors: ['#f0c868', '#d0a038', '#a07820'] }],
	//the workbench nearest to us, cut by the corner of the picture, and what stands up from it
	bench = { left: -94, right: -30, low: 22, high: 26, far: 152, near: 120 },
	benchLeg = { left: -34, right: -31, high: 22, far: 151, near: 148 },
	fin = [24, 179, 19, 166, 26, 166, 35, 179],
	lampHead = [17, 137, 31, 142, 28, 150, 15, 146],
	lampArm = [[10, 174, 14, 174, 10, 151, 7, 152], [7, 152, 9, 154, 21, 144, 19, 141]],
	benchShapes = [...faces(view, bench), ...faces(view, benchLeg), fin, lampHead, ...lampArm],
	models = [{ x: 146, y: 26, paint: paintSpitfire }, { x: 170, y: 46, paint: paintAirliner }, { x: 298, y: 40, paint: paintFighter }],
	clocks = [[-20, 'PRG', 2], [0, 'NYC', 8], [20, 'TYO', 10]], //where each hangs above the map, its city and the hour there
	shadow = '#2a2030'; //what the shadows lean towards

//Penguin's house from inside: the stairs to the first floor, the door, and Penguin at his computer
export default {
	name: 'rooms.penguinInside',
	music: 'indoors',
	background: paintBackground,
	walkArea: [14, 196, 14, 166, 32, 153, 53, 145, 73, 139, 91, 134, 109, 132, 115, 136, 166, 132, 174, 134, 150, 146, 147, 151, 183, 187,
		236, 157, 251, 191, 300, 192, 306, 196],
	scaling: view.scaling(120, 199),
	entries: {
		door: { ...place(tangent(-0.66, 16)(0), 'E'), sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		//he is flying when Marinel comes in, and gets up
		const penguin = g.actor('penguin');
		Object.assign(penguin, cockpit);
		await g.wait(1200);
		await g.walk(stand.x, stand.y, 'penguin');
		penguin.face(g.player);
		if (!firstVisit)
			return;

		await g.say('penguin', [
			'penguinInside.macrosporeBriefcaseOldaSaidYoud', //A Macrospore briefcase. Olda said you'd come.
			'penguinInside.planesYesOldaNo' //Planes, yes. Olda, no.
		]);
	},
	objects: [
		{
			id: 'life',
			draw: paintLife
		},
		{
			id: 'case',
			draw: paintCase
		},
		{
			id: 'seat',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: cockpit.y + 6,
			picture: (context, width, height) => paintInFront(context, width, height, seatShapes, paintBackground)
		},
		{
			id: 'door',
			name: 'penguinInside.door',
			...area(doorWall, -15, 15, 0, 64),
			walkTo: place(tangent(-0.66, 16)(0), 'W'),
			look: g => g.say('penguinInside.wayOutThroughBelly'), //The way out, through the belly.
			exit: { room: 'penguinHouse', entry: 'door' }
		},
		{
			id: 'stairs',
			name: 'penguinInside.stairs',
			polygon: rounded([...view.spot(flight.left, 0, flight.foot), ...view.spot(flight.right, 0, flight.foot),
				...view.spot(flight.right, beam, flight.foot + flight.steps * flight.run),
				...view.spot(flight.left, beam, flight.foot + flight.steps * flight.run)]),
			walkTo: place(view.spot(74, 0, 164), 'N'),
			look: g => g.say('penguinInside.stairsToFirstFloorPenguins'), //Stairs to the first floor. The penguin's head, I suppose.
			interact: g => g.say('penguin', 'penguinInside.upstairsIsHangarNobodyGoes') //Upstairs is the hangar. Nobody goes into the hangar.
		},
		{
			id: 'computer',
			name: 'penguinInside.computer',
			polygon: rounded([...deck.spot(tube.left, tube.high, tube.far), ...deck.spot(tube.right, tube.high, tube.far),
				...deck.spot(tube.right, tube.high, tube.near), ...deck.spot(panel.right, 0, panel.near), ...deck.spot(panel.left, 0, panel.near),
				...deck.spot(panel.left, 0, panel.far), ...deck.spot(panel.left, panel.high, panel.far)]),
			walkTo: place(deck.spot(138, 0, 130), 'N'),
			draw: paintComputer,
			look: g => g.say('penguinInside.computerWithJoystickThrottle'), //A computer with a joystick, a throttle and a set of pedals. More cockpit than computer.
			interact: g => g.say('penguin', 'penguinInside.handsOffJoystickItsCalibrated') //Hands off the joystick. It's calibrated.
		},
		{
			id: 'bench',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, benchShapes, paintBackground)
		}
	]
};

//Penguin admires the forged sequel; praise it and ask for the interview before he reaches for the computer
export async function showSequel(g) {
	g.pose('admires', 'penguin');
	await g.say('penguin', [
		'penguinInside.strikeCaptainIiNineteenNinety', //Strike Captain II?! Nineteen ninety-five?!
		'penguinInside.thatsNotEvenAnnouncedNobody' //That's not even announced! Nobody has this!
	]);

	const praise = 'penguinInside.finestSimulatorEverMade', //The finest simulator ever made. And this one is even better.
		interview = 'penguinInside.soAboutThatInterview', //So, about that interview...
		planes = 'penguinInside.niceModelPlanes'; //Nice model planes.

	let praised = false;
	for (;;) {
		const options = praised ? [interview, planes] : [praise, interview, planes],
			choice = options[await g.choose(options, { timeout: patience, shuffle: true })];

		if (choice)
			await g.say(choice);

		if (choice === praise) {
			praised = true;
			await g.say('penguin', 'penguinInside.betterYesYouCanFeel'); //Better. Yes. You can feel it through the cellophane.
			continue;
		}

		if (choice === interview && praised)
			return giveInterview(g);

		await g.say('penguin', choice === interview ? 'penguinInside.interviewLaterFirstLetsSee' : //Interview? Later. First let's see it run.
			choice === planes ? 'penguinInside.mmLetsSeeItRun' : 'penguinInside.wellLetsSeeItRun'); //Mm. Let's see it run. | Well. Let's see it run.
		await snatchBack(g);
		await g.say('penguinInside.itsCollectorsEditionUnopened'); //It's... a collector's edition. Unopened is worth more.
		g.actor('penguin').face(g.player);
		g.pose(null, 'penguin');
		await g.say('penguin', 'penguinInside.unopenedOfCourseCan'); //Unopened. Of course. Can I hold it again?
		g.pose(null);
		return;
	}
}

//Penguin turns to the computer with the box in his other hand, and Marinel snatches it back
async function snatchBack(g) {
	const penguin = g.actor('penguin');
	penguin.dir = 'E';
	g.pose('reaches', 'penguin');
	if (g.player.x > penguin.x)
		await g.walk(penguin.x - 26, penguin.y);

	g.face(penguin);
	await g.wait(900);
	g.pose('snatches');
	await g.wait(250);
	g.pose('gropes', 'penguin');
	g.pose('clutches');
	await g.wait(900);
}

async function giveInterview(g) {
	await g.say('penguin', [
		'penguinInside.oldaSaidNotToTalk', //Olda said not to talk to you.
		'penguinInside.butOldaDoesntHaveStrike' //But Olda doesn't have Strike Captain II. Ask.
	]);
	await g.say('penguinInside.whereDoesMrOldaLive'); //Where does Mr. Olda live?
	await g.say('penguin', [
		'penguinInside.noIdeaHeMovesMore', //No idea. He moves more often than I upgrade.
		'penguinInside.bobMightKnowMore' //Bob might know more. But Bob trusts nobody except pilots.
	]);
	g.pose('inks', 'penguin');
	await g.wait(500);
	g.pose('stamps', 'penguin');
	g.sound('stamp');
	const caption = g.narrate('penguinInside.penguinStampsCardWithPenguin'); //Penguin stamps a card with a penguin and hands it over.
	await g.wait(400);
	g.pose('offers', 'penguin');
	await caption;
	g.give('recommendation');
	g.pose('admires', 'penguin');
	await g.say('penguin', 'penguinInside.gamersRecommendationFill'); //A gamer's recommendation. Fill in your name and show it to Bob.
	await g.say('penguinInside.keepBoxButDontOpen'); //Keep the box. But don't open it.
	g.take('sequelBox');
	await g.say('penguin', 'penguinInside.neverItGoesStraightInto'); //Never. It goes straight into the glass case.
	g.pose(null, 'penguin');
	g.setFlag('penguinDone');
}

//The light: the same late afternoon as outside. The low sun falls in from the left, behind us, so the plaster is warm on the left
//and cools to grey on the right, where the stairs stand before the wall; the beam of the hangar floor leaves the top in shadow.
//The lit case and the screen of the computer glow in the middle, the round window lets in the cool light of the sky,
//and the lamp on the workbench lights the model under it.
function paintBackground(context, width, height) {
	paintFloor(context, width, height);
	paintWall(context);
	paintDoor(context);
	paintMap(context);
	paintStairs(context);
	paintSimulator(context);
	paintWorkbench(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#1e1824', tone: 0.18, vignette: 0.25, colors: 192 });
}

//the outline of the wall between two heights and two places along it, as a flat list
function ring(low, high, from = -1, to = 1) {
	const top = [],
		bottom = [];

	for (let angle = from; angle < to + 0.01; angle += 0.05) {
		top.push(...round(angle, high));
		bottom.unshift(...round(angle, low));
	}
	return [...top, ...bottom];
}

//a carpet with the yellow line of a taxiway from the door to the cockpit and on to the stairs
function paintFloor(context, width, height) {
	const cast = (frame, { left, right, far, near }, reach) => [...frame.spot(left, 0, far), ...frame.spot(right + reach, 0, far - reach / 3),
		...frame.spot(right + reach, 0, near - reach / 3), ...frame.spot(left, 0, near)];

	blend(context, 0, 0, width, height, ['#3c4258', '#444a60', '#545c72', '#646c84'], 16);
	glow(context, 60, 176, 130, 36, '#f8d8a0', 0.35, 12);
	glow(context, 142, 136, 30, 8, '#fff0c0', 0.4, 12);
	glow(context, 196, 160, 30, 10, '#a8d0f0', 0.25, 12);
	paintShadows(context, width, height, [
		cast(deck, platform, 16),
		cast(view, { left: flight.left, right: flight.right, far: flight.foot + 43, near: flight.foot }, 14),
		cast(view, kits[0], 8),
		[...caseFront(-18), ...caseFront(24), ...tangent(-0.11, 5)(26), ...caseWall(-18)]
	], shadow, 0.3);
	track(context, [[41, 152], [48, 163], [70, 174], [112, 181], [200, 183], [242, 188], [270, 190]], '#e0b830', 2);
	track(context, [[150, 182], [168, 180], [180, 176]], '#e0b830', 2);
	for (let y = 186; y < 195; y += 2)
		rect(context, 122, y, 8, 1, '#f0f0e8');

	smallLettering(context, 'A1', 134, 188, '#f0d040');
	for (const [x, y] of [[128, 176], [160, 190], [212, 178], [236, 194], [286, 194]]) {
		rect(context, x, y, 2, 2, '#3068d0');
		rect(context, x, y, 1, 1, '#a0c8ff');
	}
}

//the plaster of the round wall with the blue below its rail, the beam that carries the hangar, the sign and the round window
function paintWall(context) {
	const [x, y] = porthole,
		[signX, signY] = signWall(-21, 102),
		slope = (signWall(21, 102)[1] - signY) / (signWall(21, 102)[0] - signX);

	paintShaded(context, ring(0, beam + 16), ['#fce4bc', '#f0d8b8', '#d4c8bc', '#aca8b4'], 16, true);
	paintShaded(context, ring(0, 30), ['#bcccd8', '#a4b4c8', '#7c88a4'], 12, true);
	glow(context, 70, 80, 80, 60, '#f8d8a0', 0.4, 12);
	glow(context, x, y, 26, 30, '#d8e4f0', 0.4, 12);
	glow(context, 142, 90, 34, 44, '#fff0c0', 0.35, 12);
	glow(context, 196, 92, 30, 34, '#a8d4f8', 0.3, 12);
	polygon(context, ring(0, beam, 0.42, 1), fade(shadow, 0.14));
	polygon(context, ring(96, beam), fade(shadow, 0.26));
	polygon(context, ring(84, 96), fade(shadow, 0.12));
	polygon(context, ring(31, 33), '#f8f0e0');
	polygon(context, ring(29, 31), '#28305c');
	polygon(context, ring(0, 4), '#f0e8dc');
	polygon(context, ring(0, 1), '#988c78');

	//the beam with the ends of the joists, which cast their shadows to the right
	polygon(context, ring(beam, beam + 16), '#8c6440');
	polygon(context, ring(beam + 5, beam + 6), '#b08458');
	polygon(context, ring(beam, beam + 1.5), '#4c3420');
	for (let angle = -0.84; angle < 0.9; angle += 0.14) {
		const [left, top] = rounded(round(angle, beam + 5));
		rect(context, left, top, 7, 5, '#70502f');
		rect(context, left, top, 1, 5, '#a07850');
		rect(context, left, top + 4, 7, 1, '#4c3420');
		rect(context, left + 7, top + 3, 3, 4, fade(shadow, 0.25));
	}

	//the sign that points up the stairs
	paintOn(context, signWall, -23, 23, 86, 104, '#f0d040');
	paintOn(context, signWall, -21, 21, 88, 102, '#20242c');
	lettering(context, 'HANGAR', Math.round(signX) + 4, Math.round(signY + 3 - signX * slope), '#f0d040', slope);

	//a round window beside the stairs, with the garden in it
	ellipse(context, x, y, 9, 11, '#d0a848');
	ellipse(context, x, y, 7, 9, '#a8b4cc');
	for (let row = 1; row < 9; row++) {
		const wide = Math.round(7 * Math.sqrt(1 - (row / 9) ** 2));
		rect(context, Math.round(x) - wide, Math.round(y) + row, wide * 2, 1, row < 3 ? '#86a05a' : '#669040');
	}
	rect(context, Math.round(x), Math.round(y) - 9, 1, 18, '#c8a848');
	rect(context, Math.round(x) - 5, Math.round(y) - 5, 1, 3, '#f8f4ec');
}

//the navy door from inside, with its porthole, the mat before it and a pilot's cap on a hook beside it
function paintDoor(context) {
	const [x, y] = rounded(doorWall(0, 44)),
		[knobX, knobY] = rounded(doorWall(10, 30)),
		[capX, capY] = rounded(doorWall(25, 56));

	polygon(context, [...tangent(-0.66, 3)(-13), ...tangent(-0.66, 3)(13), ...tangent(-0.66, 14)(13), ...tangent(-0.66, 14)(-13)], '#4c4458');
	polygon(context, [...tangent(-0.66, 7)(-13), ...tangent(-0.66, 7)(13), ...tangent(-0.66, 9)(13), ...tangent(-0.66, 9)(-13)], '#6c6478');
	paintOn(context, doorWall, -17, 17, 0, 67, '#f8ecdc');
	paintOn(context, doorWall, 15, 17, 0, 67, '#c8bcb4');
	shadeOn(context, doorWall, -14, 14, 0, 64, ['#3c4884', '#2c3464', '#222850'], 10);
	paintOn(context, doorWall, -14, -13, 0, 64, '#4c5890');
	paintOn(context, doorWall, 13, 14, 0, 64, '#141830');
	paintOn(context, doorWall, -10, 10, 5, 22, '#2e3868');
	paintOn(context, doorWall, -10, 10, 21, 22, '#1c2248');
	ellipse(context, x, y, 7, 8, '#d0a848');
	ellipse(context, x, y, 5, 6, '#b8c0d4');
	rect(context, x - 4, y + 1, 9, 2, '#86a05a');
	rect(context, x - 3, y + 3, 7, 2, '#669040');
	rect(context, x - 3, y - 4, 2, 2, '#f8f0e0');
	rect(context, knobX, knobY, 3, 2, '#f0d070');
	rect(context, capX + 3, capY - 3, 1, 3, '#c8a848');
	rect(context, capX, capY, 8, 4, '#222850');
	rect(context, capX - 1, capY + 4, 11, 1, '#141830');
	rect(context, capX + 3, capY + 1, 2, 2, '#f0d040');
}

//a map of the world with the flights Penguin has flown from his chair: pins joined by red threads
function paintMap(context) {
	const land = [[58, 69, 70, 67, 74, 71, 69, 76, 67, 81, 63, 79, 59, 74], [67, 81, 73, 83, 74, 88, 70, 95, 68, 89], [75, 66, 80, 66, 78, 70],
			[80, 72, 86, 69, 90, 72, 88, 76, 82, 77], [81, 78, 89, 78, 92, 83, 88, 91, 85, 93, 84, 85, 80, 82],
			[88, 69, 104, 67, 109, 71, 105, 77, 102, 82, 98, 79, 95, 83, 92, 78], [102, 88, 108, 87, 109, 92, 104, 93]],
		//a place on the sheet as it was drawn flat, 58 by 35
		at = (x, y) => mapWall(x - 83, 76 - (y - 63) * 40 / 35),
		home = at(86, 73);

	paintOn(context, mapWall, -29, 33, 31, 34, fade(shadow, 0.3));
	paintOn(context, mapWall, 31, 33, 31, 76, fade(shadow, 0.3));
	paintOn(context, mapWall, -31, 31, 34, 78, '#70502f');
	paintOn(context, mapWall, -31, 31, 77, 78, '#a88058');
	shadeOn(context, mapWall, -29, 29, 36, 76, ['#9cc4d4', '#80acc4'], 8);
	for (const shape of land)
		polygon(context, shape.flatMap((x, index) => index % 2 ? [] : at(x, shape[index + 1])), '#d0bc7c');
	for (let x = 64; x < 112; x += 10)
		track(context, [at(x, 63), at(x, 98)], fade('#ffffff', 0.18), 1);

	track(context, [at(54, 80), at(112, 80)], fade('#ffffff', 0.25), 1);
	polygon(context, [...at(56, 98), ...at(70, 63), ...at(76, 63), ...at(62, 98)], fade('#fff8e8', 0.2));
	for (const [x, y] of [[69, 75], [71, 88], [86, 89], [104, 77], [106, 89], [62, 72]]) {
		const pin = at(x, y),
			high = [(home[0] + pin[0]) / 2, Math.min(home[1], pin[1]) - 4];

		track(context, [home, high, pin], '#c83028', 1);
		rect(context, Math.round(pin[0]) - 1, Math.round(pin[1]) - 1, 2, 2, '#f0d040');
	}
	rect(context, Math.round(home[0]) - 1, Math.round(home[1]) - 1, 3, 3, '#f4f4f4');
	rect(context, Math.round(home[0]), Math.round(home[1]), 1, 1, '#c83028');
}

//the stairs up into the head with their rail, the hatch they end at, and the model kits that wait beside them
function paintStairs(context) {
	const { left, right, foot, run, rise, steps } = flight,
		top = foot + steps * run;

	for (const { colors, ...box } of kits) {
		paintBox(context, view, box, { top: colors[0], front: colors[1] });
		polygon(context, view.facing(box.left, box.right, box.low ?? 0, (box.low ?? 0) + 2, box.near), colors[2]);
		polygon(context, view.facing(box.left + 3, box.left + 11, box.high - 4, box.high - 2, box.near), '#f4f0e0');
	}

	polygon(context, view.facing(left - 2, right + 2, beam, beam + 16, top + 1), '#181410');
	polygon(context, [...view.spot(left, 0, foot), ...view.spot(left, steps * rise, top), ...view.spot(left, 0, top)], '#5c3c24');
	track(context, [view.spot(left, 0, foot), view.spot(left, steps * rise, top)], '#a87848', 1);
	for (let index = steps; index > 0; index--) {
		const near = foot + (index - 1) * run;
		polygon(context, view.flat(left, right, index * rise, near + run, near), '#e8b880');
		polygon(context, view.facing(left, right, (index - 1) * rise, index * rise, near), index % 2 ? '#a87848' : '#b08050');
		polygon(context, view.facing(left, right, index * rise - 1.5, index * rise, near), '#c89860');
		polygon(context, view.facing(right - 5, right, (index - 1) * rise, index * rise - 1.5, near), fade(shadow, 0.2));
	}

	for (let index = 1; index < steps; index += 3) {
		const [x, y] = rounded(view.spot(left, index * rise, foot + index * run)),
			height = Math.round(24 * view.scale(foot + index * run));

		rect(context, x, y - height, 1, height, '#c8a848');
	}
	track(context, [view.spot(left, 24, foot), view.spot(left, steps * rise + 24, top)], '#e8d080', 2);
}

//the cockpit he built: an airliner seat on a platform before the console, and the monitor on it turned towards the seat
function paintSimulator(context) {
	const [stickX, stickY] = rounded(deck.spot(153, panel.high, 150)),
		[throttleX, throttleY] = rounded(deck.spot(153, panel.high, 163)),
		[plateX, plateY] = rounded(deck.spot(seatBack.left, 31, 162));

	paintBox(context, deck, platform, { top: '#6c7480', side: '#3c424c', front: '#4c525e' });
	polygon(context, deck.flat(platform.left, platform.left + 2, platform.high, platform.far, platform.near), '#e0b830');
	polygon(context, deck.flat(platform.left, platform.right, platform.high, platform.near + 2, platform.near), '#e0b830');
	paintBox(context, deck, panel, { top: '#98a0ac', side: '#707a88', front: '#586070' });
	polygon(context, deck.along(panel.left, panel.high - 1, panel.high, panel.far, panel.near), '#a8b0bc');
	paintBox(context, deck, tube, { top: '#f4ecdc', side: '#c8c0b0', front: '#989080' });
	polygon(context, [...display(-0.06, 58), ...display(1.06, 58), ...display(1.06, 27), ...display(-0.06, 27)], '#6c6458');
	polygon(context, [...display(0, 56), ...display(1, 56), ...display(1, 29), ...display(0, 29)], '#101820');

	//the throttle and the joystick on the shelf of the console
	rect(context, throttleX - 3, throttleY - 1, 7, 2, '#20242c');
	rect(context, throttleX, throttleY - 7, 2, 7, '#c0c8d0');
	rect(context, throttleX - 2, throttleY - 9, 6, 3, '#d83028');
	rect(context, stickX - 3, stickY - 1, 8, 2, '#20242c');
	rect(context, stickX, stickY - 10, 2, 10, '#20242c');
	rect(context, stickX - 1, stickY - 13, 4, 5, '#303844');
	rect(context, stickX - 1, stickY - 13, 2, 2, '#e03028');

	paintBox(context, deck, seat, { top: '#4468a8', side: '#2c4c88', front: '#223c70' });
	paintBox(context, deck, seatBack, { top: '#f8f8f0', side: '#2c4c88', front: '#1c3464' });
	polygon(context, deck.along(seatBack.left, 14, 30, seatBack.far - 4, seatBack.near + 4), '#223c70');
	polygon(context, deck.along(seatBack.left, 34, seatBack.high, seatBack.far, seatBack.near), '#e8e8e0');
	polygon(context, deck.facing(seatBack.left, seatBack.right, 34, seatBack.high, seatBack.near), '#c8c8c0');
	smallLettering(context, '1A', plateX, plateY, '#f0d040');
	paintBox(context, deck, armPost, { side: '#707880', front: '#5c6672' });
	paintBox(context, deck, arm, { top: '#c0c8d0', side: '#707880', front: '#8c949c' });
}

//the workbench: a half-built airliner on a newspaper under the lamp, with its other wing, the glue and the paints
function paintWorkbench(context) {
	const { top, side } = boxFaces(view, bench);

	paintBox(context, view, benchLeg, { side: '#5c3c24', front: '#6c4a2c' });
	paintShaded(context, top, ['#c89860', '#b08050', '#a87848'], 8);
	polygon(context, side, '#7c5434');
	rect(context, 5, 168, 106, 1, '#e0b078');
	glow(context, 44, 182, 44, 16, '#fff0c0', 0.5, 10);
	polygon(context, [12, 172, 94, 172, 92, 198, 2, 198], '#e8e4d4');
	for (let y = 175; y < 197; y += 3)
		rect(context, 12 - Math.round((y - 172) / 3), y, 80, 1, y % 2 ? '#b8b4a8' : '#c8c4b8');

	//the hull with its ribs still bare at the back, a wing on, the tail painted
	polygon(context, fin, '#2858b0');
	polygon(context, [22, 170, 25, 170, 28, 174, 24, 174], '#f4f4f4');
	polygon(context, [44, 179, 58, 179, 52, 171, 45, 171], '#d8dce0');
	polygon(context, [20, 184, 26, 179, 74, 179, 86, 183, 76, 189, 26, 189], '#f0f0ec');
	rect(context, 26, 188, 50, 1, '#a8b0b8');
	rect(context, 27, 179, 48, 1, '#ffffff');
	for (let x = 44; x < 74; x += 3)
		rect(context, x, 183, 1, 1, '#50606c');
	for (const x of [30, 34, 38])
		rect(context, x, 180, 1, 8, '#b8a070');

	rect(context, 78, 182, 4, 1, '#284058');
	polygon(context, [42, 193, 60, 191, 78, 196, 58, 199], '#c8a870');
	track(context, [[50, 193], [66, 197]], '#a88850', 1);
	track(context, [[66, 176], [84, 173]], '#8c6440', 1);
	rect(context, 84, 172, 3, 2, '#c83028');
	for (const [x, y, color] of [[97, 175, '#c83028'], [101, 181, '#2858b0'], [96, 187, '#e0b030']]) {
		rect(context, x, y, 4, 5, '#d0d8dc');
		rect(context, x, y - 1, 4, 2, color);
		rect(context, x + 3, y + 1, 1, 4, '#a0a8ac');
	}
	rect(context, 4, 180, 3, 8, '#f0c830');
	rect(context, 4, 178, 2, 2, '#c03028');

	//the lamp
	ellipse(context, 12, 175, 6, 2, '#303438');
	for (const part of lampArm)
		polygon(context, part, '#c8ccd0');

	polygon(context, lampHead, '#2c7c54');
	polygon(context, [17, 137, 31, 142, 30, 144, 16, 139], '#58a878');
	polygon(context, [16, 146, 28, 150, 27, 151, 16, 148], '#fff4c0');
}

//the lit case with the boxes of his games; the sequel gets the place kept free on the top shelf
function paintCase(context, time, g) {
	const done = g.flag('penguinDone'),
		colors = ['#b83c30', '#2c7c54', '#d8a030', '#6c3c90', '#303844', '#c86828', '#2c6c9c'];

	polygon(context, [...caseWall(-18, 70), ...caseWall(18, 70), ...caseFront(18, 70), ...caseFront(-18, 70)], '#a07850');
	paintOn(context, caseFront, -18, 18, 0, 70, '#4c3420');
	paintOn(context, caseFront, -18, 18, 68, 70, '#8c6440');
	paintOn(context, caseFront, -18, -17, 0, 70, '#8c6440');
	paintOn(context, caseFront, 16, 18, 0, 68, '#3a2818');
	paintOn(context, caseFront, -16, 16, 6, 66, '#30405c');
	paintOn(context, caseFront, -16, 16, 52, 66, '#9c9ca0');
	for (let row = 0; row < 7; row++)
		paintOn(context, caseFront, -16, 16, 64 - row * 2, 66 - row * 2, fade('#f8ecc0', 0.6 - row * 0.07));

	paintOn(context, caseFront, -16, 16, 66, 67, '#fff4c8');
	for (const [shelf, low] of [48, 34, 20, 6].entries()) {
		paintOn(context, caseFront, -16, 16, low, low + 1, '#c0d8e0');
		for (let box = 0; box < 4; box++) {
			const left = -15.5 + box * 8;
			if (shelf === 0 && (box === 1 || box === 2))
				continue;

			paintOn(context, caseFront, left, left + 7, low + 1, low + 12, colors[(shelf * 3 + box * 2) % 7]);
			paintOn(context, caseFront, left + 1, left + 6, low + 8, low + 10, '#f4f0e0');
			paintOn(context, caseFront, left + 2, left + 4, low + 3 + box % 3, low + 6 + box % 3, '#f4f0e0a0');
		}
	}

	//the place in the middle, on a cushion under its own light
	polygon(context, [...caseFront(-2, 66), ...caseFront(2, 66), ...caseFront(8, 51), ...caseFront(-8, 51)], '#fff8d060');
	paintOn(context, caseFront, -6, 6, 49, 51, '#a02838');
	paintOn(context, caseFront, -6, 6, 50, 51, '#d04858');
	if (done) {
		paintOn(context, caseFront, -5, 5, 51, 63, '#2050a8');
		paintOn(context, caseFront, -4, 4, 59, 61, '#f0d040');
		paintOn(context, caseFront, -2, -1, 56, 58, '#f4f4f4');
		paintOn(context, caseFront, 0, 1, 56, 58, '#f4f4f4');
		polygon(context, [...caseFront(-4, 52), ...caseFront(3, 56), ...caseFront(3, 54)], '#f4f4f4');
	}
	polygon(context, [...caseFront(-13, 8), ...caseFront(-9, 8), ...caseFront(-3, 46), ...caseFront(-7, 46)], '#ffffff18');
	paintOn(context, caseFront, -0.5, 0.5, 6, 48, '#8c6440');
}

//The screen of the cockpit: the horizon tilts and a runway comes closer. While Penguin is away, the plane starts to roll.
function paintComputer(context, time, g) {
	const away = !g.actor('penguin').sitting,
		tilt = Math.sin(time / 1900) * (away ? 0.5 : 0.16),
		pitch = Math.sin(time / 2700) * 3,
		near = time % 15000 / 15000,
		[left, farTop] = display(0, 56),
		[right, nearTop] = display(1, 56),
		farLow = display(0, 29)[1],
		nearLow = display(1, 29)[1],
		columns = Math.round(right) - Math.round(left),
		[lampX, lampY] = rounded(display(1.03, 28));

	for (let column = 0; column < columns; column++) {
		const across = (column + 0.5) / columns,
			x = Math.round(left) + column,
			top = Math.round(farTop + (nearTop - farTop) * across),
			rows = Math.round(farLow + (nearLow - farLow) * across) - top,
			line = Math.max(0, Math.min(rows, Math.round(rows * (0.45 + pitch / 27) + (column - columns / 2) * tilt))),
			ground = top + Math.round(rows * (0.5 + pitch / 27)),
			deep = Math.min(top + rows - ground, Math.round(2 + near * near * 16)),
			from = Math.max(0, Math.ceil((Math.abs(column - columns / 2 + 0.5) - 1) / (0.3 + near * 0.6)));

		rect(context, x, top, 1, line, '#60a8e8');
		rect(context, x, top + line, 1, rows - line, '#489040');
		if (line < rows)
			rect(context, x, top + line, 1, 1, '#c8e8c0');
		if (from < deep)
			rect(context, x, ground + from, 1, deep - from, '#606068');
		if (column === Math.floor(columns / 2)) {
			for (let y = 1; y < deep; y += 3)
				rect(context, x, ground + y, 1, 1, '#f4f4f4');

			rect(context, x - 4, top + Math.round(rows / 2), 3, 1, '#f0d040');
			rect(context, x + 2, top + Math.round(rows / 2), 3, 1, '#f0d040');
			rect(context, x, top + Math.round(rows / 2) - 1, 1, 2, '#f0d040');
		}
	}
	rect(context, lampX, lampY, 2, 1, '#40e060');

	//dials on the side of the console, their hands turning as the plane does
	for (const [index, far] of [163, 151].entries()) {
		const [x, y] = rounded(deck.spot(panel.left, 15, far)),
			turn = index ? time / 2600 + index : tilt * 4 + index;

		ellipse(context, x, y, 4, 5, '#58606c');
		ellipse(context, x, y, 3, 4, '#101418');
		track(context, [[x, y], [x + Math.cos(turn) * 2.5, y + Math.sin(turn) * 3]], index ? '#f08030' : '#f4f4f4', 1);
	}
}

//what moves in the room: the models on their threads, the clocks, and the hatch when something stirs in the hangar
function paintLife(context, time) {
	const big = Math.sin(time / 1700) * 2,
		[hatch] = rounded(view.spot(flight.left - 2, beam, flight.foot + flight.steps * flight.run));

	//the biplane hangs nearest to us, the others deeper in the room
	track(context, [[22, 0], [20 + big, 16]], '#8c8474', 1);
	track(context, [[40, 0], [38 + big, 16]], '#8c8474', 1);
	context.save();
	context.translate(Math.round(30 + big), 30);
	context.scale(2, 2);
	paintBiplane(context, 0, 0);
	context.restore();
	for (const [index, { x, y, paint }] of models.entries()) {
		const sway = Math.sin(time / 1300 + index * 1.9) * 2.4;
		track(context, [[x, 0], [x + sway, y - 4]], '#8c8474', 1);
		paint(context, Math.round(x + sway), y);
	}

	for (const [index, [right, name, hours]] of clocks.entries()) {
		const [x, y] = rounded(mapWall(right, 93)),
			minutes = time / 60000 + 24,
			second = Math.floor(time / 1000) / 60 * Math.PI * 2,
			minute = minutes / 60 * Math.PI * 2 - Math.PI / 2,
			hour = (hours + minutes / 60) / 12 * Math.PI * 2 - Math.PI / 2;

		ellipse(context, x, y, 7, 7, '#20242c');
		ellipse(context, x, y, 6, 6, '#f8f8f0');
		track(context, [[x, y], [x + Math.cos(hour) * 3, y + Math.sin(hour) * 3]], '#202020', 1);
		track(context, [[x, y], [x + Math.cos(minute) * 4.5, y + Math.sin(minute) * 4.5]], '#202020', 1);
		rect(context, Math.round(x + Math.sin(second) * 4.5), Math.round(y - Math.cos(second) * 4.5), 1, 1, '#e03028');
		rect(context, x - 7, y + 8, 14, 7, index ? '#28305c' : '#a02838');
		smallLettering(context, name, x - 5, y + 9, '#f4f4f0');
	}

	const stir = time % 17000,
		shakes = stir < 1300,
		jolt = shakes ? Math.floor(time / 70) % 2 : 0;

	for (let x = 0; x < 32; x++) {
		for (let y = 0; y < 5; y++)
			rect(context, hatch + x, 7 + y + jolt, 1, 1, (x + y) % 8 < 4 ? '#e8c030' : '#202428');
	}
	rect(context, hatch, 12 + jolt, 32, 1, '#101418');
	if (stir < 4200) {
		for (let grain = 0; grain < 14; grain++) {
			const fall = stir - grain * 83,
				y = 14 + fall * 0.045;

			if (fall > 0 && y < 110)
				rect(context, Math.round(hatch + 2 + grain * 7 % 27 + Math.sin(fall / 300 + grain) * 1.5), Math.round(y), 1, 1, '#a89c84');
		}
	}
}
