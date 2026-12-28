import { ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { moment } from '../moments.js';
import { area, boxFaces, camera, paintBox, paintInFront, paintShaded, paintShadows } from '../view.js';

//the flat is lit only by the monitor, and dark after the fuses until the electrician has come round
const dark = g => g.flag('fusesOut');

//The flat is seen from its near right corner by a camera turned to the left: the long wall with the door, the shoe cabinet, the window
//and the gamer's corner comes towards the camera on the right, and the short wall leaves the screen at the left. A place in the room
//is given as for camera in view.js, and the furniture as boxes.
const view = camera([96, 74], 64, 310, -0.42),
	backZ = 290, //how far away the long wall is
	leftX = -190, //and how far to the left the short one
	ceiling = 104,
	back = (right, up = 0) => view.spot(right, up, backZ),
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	floor = (...places) => places.flatMap(([right, away]) => place(right, away)),
	at = (right, away, dir) => ({ x: place(right, away)[0], y: place(right, away)[1], dir }),
	face = (context, from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color),
	lay = (context, left, right, up, far, near, color) => polygon(context, view.flat(left, right, up, far, near), color),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	door = [-186, -158, 66],
	cabinet = { left: -142, right: -106, high: 27, far: backZ, near: 276 },
	pane = [-100, -44, 30, 96],
	tower = { left: -36, right: -14, far: backZ, near: 273 },
	desk = { left: -8, right: 58, low: 21, high: 23, far: backZ, near: 262 },
	pc = { left: 8, right: 34, low: 23, high: 28.5, far: 288, near: 272 },
	monitor = { left: 11, right: 31, low: 28.5, high: 46, far: 286, near: 273 },
	glass = [13.5, 28.5, 31.5, 44],
	sega = { left: -5, right: 9, low: 23, high: 26, far: 284, near: 272 },
	seat = { left: 10, right: 28, low: 11, high: 14, far: 256, near: 238 },
	seatBack = { ...seat, low: 14, high: 28, far: 241 },
	arms = [seat.left - 1.5, seat.right - 1.5].map(left => ({ left, right: left + 3, low: 19, high: 21, far: 254, near: 240 })),
	gaming = { ...at(21, 272, 'N'), sitting: true }, //where Andrew plays, his back to the room and his feet under the desk
	//nearest to the camera: a pile of games, pizza boxes and a pile of magazines
	games = { left: -114, right: -90, high: 35, far: 156, near: 132 },
	can = { left: -106, right: -102, low: 35, high: 42, far: 147, near: 143 },
	pizza = { left: -74, right: -46, high: 9, far: 178, near: 150 },
	magazines = { left: 20, right: 40, high: 7, far: 224, near: 200 },
	pad = { left: 24, right: 35, low: 7, high: 9, far: 216, near: 209 },
	colours = ['#c03030', '#3060c0', '#e0c040', '#40a040'], //of the boxes of games
	//the posters on the long wall: where each hangs, and the colours of its ground and of what is on it
	posters = [[-141, 46, '#1a1a3a', '#f0c040'], [-122, 54, '#c03030', '#f0f0f0'], [-35, 68, '#2a6a3a', '#e8e040']],
	black = { top: '#3a3a3a', side: '#101010', front: '#1a1a1a' },
	tin = { top: '#c8c8c8', side: '#801818', front: '#c02020' },
	onDesk = (right, up) => view.spot(right, up, pc.near),
	monitorAt = view.spot(21, 38, monitor.near).map(Math.round),
	tossTime = 750,
	tossed = moment();

//where the receiver Andrew tosses over his shoulder lands, beside Marinel
let landing = [0, 0];

//Andrew's flat: curtains drawn, a gamer's corner, a Sega, and the fuses behind the shoes in the shoe cabinet
export default {
	name: 'rooms.andrewFlat',
	music: 'indoors',
	background: paintBackground,
	walkArea: [...floor([-186, 284], [-150, 284], [-150, 271], [-40, 271], [-40, 268], [-12, 268], [-12, 258], [-3, 258], [-3, 233], [32, 233],
		[32, 258], [50, 258], [44, 230], [16, 230], [16, 198], [-42, 174], [-42, 183], [-78, 183], [-78, 162], [-118, 160]), 2, 170, 2, 149,
		...floor([-186, 226])],
	scaling: { top: 133, topScale: 1, bottom: 188, bottomScale: 1.55 },
	entries: {
		door: { ...at(-172, 280, 'S'), sound: 'door' },
		interview: { ...at(-45, 222, 'E'), sound: 'door' }
	},
	onEnter: async (g, { entry }) => {
		const andrew = g.actor('andrew');
		Object.assign(andrew, { room: 'andrewFlat', x: 219, y: 164, visible: entry === 'interview' || g.flag('andrewDone') },
			g.flag('andrewDone') ? gaming : null);

		if (entry !== 'interview')
			return;

		andrew.face(g.player);
		await g.cutscene(async () => {
			await g.say('andrew', 'andrewFlat.fusesAreSomewhereInHere'); //The fuses are somewhere in here. Find them, that's your job... wait. You've got no toolbox. You've got a briefcase.
			await g.say('andrewFlat.interviewForReadersSinceWere'); //An interview, for the readers. Since we're both sitting in the dark anyway.
			await g.say('andrew', ['andrewFlat.interviewInDark', 'andrewFlat.wellNoPowerNoGames']); //An interview. In the dark. | ...Well. No power, no games. There's nothing else to do. Go on.
		});
		await g.dialog('andrew');
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'andrewFlat.door',
			...area(back, door[0], door[1], 0, door[2]),
			walkTo: at(-172, 280, 'N'),
			look: g => g.say('andrewFlat.doorOutToLanding'), //The door out to the landing.
			exit: { room: 'andrewDoor', sound: 'door' }
		},
		{
			id: 'curtains',
			name: 'andrewFlat.curtains',
			...area(back, ...pane),
			look: g => g.say('andrewFlat.curtainsDrawnDaylightGivesGlare'), //Curtains, drawn. Daylight gives a glare on the monitor, and Andrew can't have that.
			interact: g => g.say('andrewFlat.betterNotHedKnowThey') //Better not. He'd know. They haven't been opened since the Velvet Revolution.
		},
		{
			id: 'corner',
			name: 'andrewFlat.corner',
			...area(back, tower.left, desk.right, 0, 82),
			look: g => g.say('andrewFlat.gamersCornerChairMoulded') //The gamer's corner: a chair moulded to one man, game boxes to the ceiling, and pizza crusts in strata.
		},
		{
			id: 'computer',
			name: 'andrewFlat.computer',
			...area(onDesk, pc.left, pc.right, pc.low, monitor.high),
			draw: (context, time, g) => {
				if (!dark(g))
					face(context, ...glass, monitor.near, (time / 300 | 0) % 2 ? '#40a0e0' : '#3090d0');
			},
			look: g => g.say(dark(g) ? 'andrewFlat.computerDeadSomewhereGame' : 'andrewFlat.andrewsComputerMidGame'), //The computer, dead. Somewhere a game is not being finished. | Andrew's computer, mid-game and paused. A paused game, to Andrew, is a held breath.
			interact: g => g.say(g.flag('andrewDone') ? 'andrewFlat.andrewsIdSoonerTouchSleeping' : 'andrewFlat.iDontWantToLose') //Andrew's. I'd sooner touch a sleeping bear. | I don't want to lose his save. He'd hunt me down.
		},
		{
			id: 'sega',
			name: 'andrewFlat.sega',
			...area(onDesk, sega.left, sega.right, sega.low, sega.high + 2),
			look: g => g.say('andrewFlat.segaForWhenComputer') //A Sega, for when the computer is busy. Two joypads, both chewed.
		},
		{
			id: 'cabinet',
			name: 'andrewFlat.cabinet',
			...area((right, up) => view.spot(right, up, cabinet.near), cabinet.left, cabinet.right, 0, cabinet.high + 4),
			walkTo: at(-124, 268, 'N'),
			look: g => g.say('andrewFlat.shoeCabinetForManWho'), //A shoe cabinet. For a man who never goes out, a lot of shoes.
			interact: async g => {
				if (g.flag('foundFuses')) {
					await g.say('andrewFlat.shoesPushedAsideBehindThem'); //Shoes, pushed aside. Behind them, the fuses.
					return;
				}

				g.setFlag('foundFuses');
				await g.say('andrewFlat.shoesNeverWornAndBehind'); //Shoes, never worn. And behind the shoes... the fuses.
			}
		},
		{
			id: 'fuses',
			name: 'andrewFlat.fuses',
			...area((right, up) => view.spot(right, up, cabinet.near), -136, -116, 10, 21),
			visible: g => g.flag('foundFuses'),
			draw: (context, time, g) => {
				face(context, -136, -116, 10, 21, cabinet.near, '#d8d8c8');
				for (const right of [-133, -127.5, -122])
					face(context, right, right + 3, g.flag('fusesOut') ? 15.5 : 13, 18.5, cabinet.near, '#c8a848');
			},
			walkTo: at(-124, 268, 'N'),
			look: g => g.say(g.flag('fusesOut') ? 'andrewFlat.fusesUnscrewedTurnEnough' : 'andrewFlat.threeScrewInFusesWhole'), //The fuses, unscrewed a turn. Enough. | Three screw-in fuses. The whole flat runs through these.
			interact: blowFuses
		},
		{
			id: 'tossed',
			baseline: 400,
			visible: g => tossed.since(g) >= 0 && !g.flag('andrewDone'),
			draw: (context, time, g) => paintTossed(context, tossed.since(g))
		},
		//what stands between the figures and the camera: the chair under Andrew, and the piles on the floor
		{
			id: 'chair',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: place(seat.left, seat.near)[1],
			picture: (context, width, height) => paintInFront(context, width, height, chairShapes(), paintBackground)
		},
		{
			//the games, the pizza and the magazines nearest to the camera lie in front of everybody
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 500,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes(), paintBackground)
		},
		{
			id: 'darkness',
			baseline: 1000,
			visible: dark,
			draw: paintDark
		}
	]
};

async function blowFuses(g) {
	if (g.flag('andrewDone') || !g.flag('flatOpen')) {
		await g.say('andrewFlat.notWithAndrewHere'); //Not with Andrew here.
		return;
	}

	if (g.flag('fusesOut')) {
		await g.say('andrewFlat.theyreOutAnyMore'); //They're out. Any more and I'd be the one needing an electrician.
		return;
	}

	g.setFlag('fusesOut');
	g.sound('powerDown');
	await g.narrate('andrewFlat.marinelUnscrewsFusesTurnMonitor'); //Marinel unscrews the fuses a turn. The monitor dies, and the flat goes dark.
	await g.say('andrewFlat.gameOverAndrewNowOut'); //Game over, Andrew. Now out, lock up, and wait.
}

//Andrew has nothing to hide: Olda did not give even him the new address. Halfway through, the lights come back on.
export async function andrewReports(g) {
	await g.say('andrew', [
		'andrewFlat.oldaNoIdeaHeMoved', //Olda? No idea. He moved last week, and he didn't give even me the new address.
		'andrewFlat.imStillSendingProofs' //I'm still sending the proofs to the old place. But he never misses the...
	]);
	g.setFlag('fusesOut', false);
	g.sound('powerUp');
	await g.narrate('andrewFlat.lightsComeBackOnElectrician'); //The lights come back on. The electrician has come round, stepped in behind Marinel, and screwed the fuses back in.
	await g.say('andrew', 'andrewFlat.powerWhereWasILevel'); //Power! Where was I? Level nine.
	await g.walk(...place(1, 250), 'andrew');
	Object.assign(g.actor('andrew'), gaming);
	await g.say('andrewFlat.heNeverMissesWhat'); //He never misses the what?
	const caption = g.narrate('andrewFlat.andrewDoesNotHearAnother'); //Andrew does not hear another word. Then, to be left alone, he tosses something over his shoulder.
	await g.wait(1600);
	landing = [g.player.x + (g.player.x < gaming.x ? 17 : -17), g.player.y + 1];
	g.pose('tosses', 'andrew');
	tossed.start(g);
	await g.wait(tossTime);
	g.sound('thud');
	g.pose(null, 'andrew');
	await caption;
	await g.say('andrew', [
		'andrewFlat.hereMyReceiverBlackoutKilled', //Here. My receiver. The blackout killed it, just before tonight's broadcast.
		'andrewFlat.radiosShowOldaNeverMisses' //Radio's show. Olda never misses it.
	]);
	g.face({ x: landing[0], y: g.player.y });
	g.pose('stoops');
	await g.wait(500);
	g.give('deadReceiver');
	g.setFlag('andrewDone');
	await g.wait(300);
	g.pose(null);
	await g.say('andrewFlat.deadRadioAndRiddle'); //A dead radio and a riddle. For Macrospore, that counts as progress.
}

//the receiver flies in an arc from over his shoulder, turning, bounces once and stays lying there
function paintTossed(context, since) {
	const gone = Math.min(1, since / tossTime),
		bounce = Math.max(0, Math.min(1, (since - tossTime) / 220)),
		[fromX, fromY] = [gaming.x + 13, gaming.y - 62],
		x = fromX + (landing[0] - fromX) * gone,
		y = fromY + (landing[1] - 5 - fromY) * gone - Math.sin(gone * Math.PI) * 26 - Math.sin(bounce * Math.PI) * 5,
		angle = gone * Math.PI * 4,
		turned = (...points) => points.flatMap(([right, down]) => [
			x + right * Math.cos(angle) - down * Math.sin(angle), y + right * Math.sin(angle) + down * Math.cos(angle)
		]);

	polygon(context, turned([-9, -5], [9, -5], [9, 5], [-9, 5]), '#3c2c28');
	polygon(context, turned([-9, -5], [9, -5], [9, -4], [-9, -4]), '#6a5248');
	polygon(context, turned([-7, -3], [0, -3], [0, 3], [-7, 3]), '#1c1614');
	polygon(context, turned([2, -3], [8, -3], [8, 0], [2, 0]), '#a89868');
	polygon(context, turned([6, -5], [7, -5], [3, -12], [2, -12]), '#c8c8d0');
}

//the lid of the open pizza box, leaning back, as the corners of a polygon
function pizzaLid() {
	return [...view.spot(pizza.left, pizza.high, pizza.far), ...view.spot(pizza.right, pizza.high, pizza.far),
		...view.spot(pizza.right, pizza.high + 13, pizza.far + 19), ...view.spot(pizza.left, pizza.high + 13, pizza.far + 19)];
}

//the chair as it hides whoever sits on it: its foot, the seat, the back and the armrests
function chairShapes() {
	return [view.facing(17.5, 20.5, 1, seat.low, 247), ...faces(seat), ...faces(seatBack), ...arms.flatMap(faces)];
}

function nearShapes() {
	return [...faces(games), ...faces(can), ...faces(pizza), pizzaLid(), ...faces(magazines), ...faces(pad)];
}

//a round thing lying flat, as the corners of a polygon: the part of it between two angles, with its middle when a part is missing
function disc(right, away, radius, up, from = 0, to = Math.PI * 2) {
	const corners = Array.from({ length: 13 }, (_, corner) => {
		const angle = from + (to - from) * corner / 12;
		return view.spot(right + Math.cos(angle) * radius, up, away + Math.sin(angle) * radius);
	});

	return [...(to - from < 6 ? [view.spot(right, up, away)] : []), ...corners].flat();
}

//a sunny afternoon behind curtains that stay drawn: the day only leaks in round them and through them, warm and dim in the middle of
//the wall, and the monitor lights the gamer's corner blue, casting the chair's shadow towards the camera
function paintBackground(context, width, height) {
	rect(context, 0, 0, width, height, '#16141e');
	paintShaded(context, view.along(leftX, 0, ceiling, backZ, 180), ['#1a1826', '#242232'], 6, true);
	paintShaded(context, view.facing(leftX, 100, 0, ceiling, backZ),
		['#262436', '#302c40', '#463846', '#40343f', '#2e2c42', '#30384e', '#3c4e68', '#34425e', '#283048'], 16, true);

	paintShaded(context, [...view.spot(leftX, 0, 180), ...back(leftX), ...back(100), width, height, 0, height],
		['#2e2422', '#261e1e', '#1a1418'], 16);

	paintWalls(context);
	paintFloor(context);
	paintCast(context, width, height);
	paintCabinet(context);
	paintCorner(context);
	//everything sinks into the dark, and the two lights bring back what they reach
	rect(context, 0, 0, width, height, fade('#0a0818', 0.4));
	glow(context, ...back(-72, 60).map(Math.round), 80, 70, '#f8c890', 0.22, 16);
	glow(context, ...monitorAt, 120, 90, '#60a8f0', 0.4, 16);
	lay(context, desk.left, desk.right, desk.high + 0.05, 271, desk.near, fade('#80b8f0', 0.45));
	glow(context, ...place(20, 232), 60, 12, '#60a8f0', 0.3, 14);
	paintWindow(context);
	paintLamp(context);
	paintChair(context);
	paintNear(context);
	finish(context, width, height, { light: '#a8d0f8', shade: '#0c0a18', tone: 0.2, vignette: 0.4, colors: 192 });
}

//dark paper, the door with its chain and a coat beside it, and posters of games
function paintWalls(context) {
	for (let right = leftX + 4; right < 100; right += 9)
		face(context, right, right + 0.9, 0, ceiling, backZ, fade('#100e20', 0.3));

	face(context, leftX, 100, 0, 4.5, backZ, '#2a2a3a');
	polygon(context, view.along(leftX, 0, 4.5, backZ, 180), '#1e1e2c');
	face(context, door[0] - 2.5, door[1] + 2.5, 0, door[2] + 2.5, backZ, '#2a1c10');
	face(context, door[0], door[1], 0, door[2], backZ, '#4e3824');
	face(context, door[0] + 3, door[1] - 3, 35, 62, backZ, '#42301e');
	face(context, door[0] + 3, door[1] - 3, 4, 31, backZ, '#42301e');
	face(context, door[1] - 5, door[1] - 2.4, 30, 35, backZ, '#c8a848');
	track(context, [back(door[1] - 3, 42), back(door[1] + 3, 39), back(door[1] + 3, 46)], '#a8a8a8', 1);
	face(context, -153, -150, 56, 59, backZ, '#8a6a3a');
	face(context, -154, -146, 34, 56, backZ, '#3a4a3a');
	face(context, -154, -152.6, 34, 56, backZ, '#52645a');
	for (const [left, low, backing, shape] of posters) {
		face(context, left, left + 17, low, low + 26, backZ, '#e8e0d0');
		face(context, left + 1, left + 16, low + 1, low + 25, backZ, backing);
		face(context, left + 5, left + 12, low + 11, low + 19, backZ, shape);
		face(context, left + 3, left + 14, low + 4, low + 6, backZ, '#e8e0d0');
		face(context, left, left + 17, low, low + 26, backZ, fade('#0c0a1a', 0.3));
		face(context, left + 17, left + 18.6, low - 2, low + 24, backZ, fade('#0c0a1a', 0.35));
	}
}

//the lamp that nobody switches on, hanging on its cord: the screen lights one side of its shade
function paintLamp(context) {
	const [x, y] = view.spot(-104, 78, 200).map(Math.round);
	rect(context, x, 0, 1, y - 12, '#0c0a14');
	polygon(context, [x - 13, y, x - 5, y - 12, x + 6, y - 12, x + 14, y], '#3a2e3c');
	polygon(context, [x + 3, y, x + 2, y - 12, x + 6, y - 12, x + 14, y], '#4a5878');
	rect(context, x - 13, y, 27, 1, '#1e1a28');
	rect(context, x - 2, y + 1, 5, 3, '#56566a');
}

//the curtains, drawn, with the day leaking in round them and glowing red through them, over the sill and the radiator
function paintWindow(context) {
	const [left, right, low, high] = pane,
		middle = (left + right) / 2,
		bands = ['#7a3040', '#8a3846', '#94404c', '#9a444e', '#94404c', '#8a3846', '#7e3242', '#70283a', '#62223a', '#5a1e34', '#521a30', '#4a182c',
			'#44162a', '#3e1426'],
		tall = (high - low) / bands.length;

	face(context, left - 4, right + 4, high + 1, high + 3.6, backZ, '#8a6a3a');
	face(context, left - 2, right + 2, low, high, backZ, '#f8f0c0');
	bands.forEach((color, band) => face(context, left, right, high - (band + 1) * tall, high - band * tall, backZ, color));
	for (let fold = left + 4; fold < right - 2; fold += 7.4) {
		face(context, fold, fold + 1.8, low, high, backZ, fade('#2a0a1a', 0.45));
		face(context, fold + 2.8, fold + 3.7, low, high, backZ, fade('#e07868', 0.3));
	}

	face(context, middle - 0.5, middle + 0.5, low, high, backZ, '#f8f0c0');
	paintBox(context, view, { left: left - 4, right: right + 4, low: low - 3, high: low, far: backZ, near: backZ - 5 },
		{ top: '#6a5048', side: '#1e1a28', front: '#2e2a3a' });
}

//boards along the room, a carpet under the gamer's corner, cables across the boards, and pizza in every age
function paintFloor(context) {
	for (let away = 282; away > 120; away -= 11)
		track(context, [view.spot(-420, 0, away), view.spot(160, 0, away)], fade('#2a1a10', 0.35), 1);

	lay(context, -30, 90, 0.1, 270, 204, '#3a3050');
	lay(context, -26, 90, 0.1, 266, 208, '#43385c');
	lay(context, -22, 90, 0.1, 262, 212, '#3a3050');
	glow(context, ...place(20, 246), 70, 16, '#60a8f0', 0.25, 14);
	lay(context, pane[0], pane[1], 0.1, 284, 262, fade('#f8c890', 0.08));
	track(context, [view.spot(-4, 0, 266), view.spot(-30, 0, 250), view.spot(-80, 0, 262), view.spot(-104, 0, 286)], '#1a1a1a', 1);
	paintBox(context, view, { left: -64, right: -44, high: 2.5, far: 266, near: 246 }, { top: '#e8e0d0', side: '#8a8478', front: '#b8b0a0' });
	lay(context, -64, -44, 2.6, 266, 261, '#c02020');
	face(context, -61, -47, 0.8, 1.7, 246, '#c02020');

	for (const [right, away] of [[-96, 232], [-30, 232], [-52, 204], [46, 240]])
		paintBox(context, view, { left: right, right: right + 5, high: 1.2, far: away + 2, near: away }, { top: '#e0c080', front: '#c8a060' });

	paintBox(context, view, { left: -24, right: -20.5, high: 6, far: 245, near: 241.5 }, tin);
	paintBox(context, view, { left: -12, right: -6, high: 3, far: 240, near: 237 }, { top: '#d83030', front: '#c02020' });
	speckle(context, 60, 150, 240, 46, '#4a3e40', 40, 161);
}

//the monitor throws the shadows of the chair and the pile of games across the floor, and the cabinet and the desk shade what is under them
function paintCast(context, width, height) {
	paintShadows(context, width, height, [
		floor([seat.left, seat.near], [seat.right, seat.near], [seat.right + 8, 206], [seat.left - 6, 206]),
		view.flat(tower.left - 14, tower.left, 0, backZ, tower.near - 6),
		view.flat(cabinet.left - 6, cabinet.right, 0, cabinet.near, cabinet.near - 5),
		view.flat(desk.left, desk.right + 30, 0, desk.far, desk.near - 4)
	], '#08060e', 0.4);
}

//the shoe cabinet by the door: two doors with their knobs, the shoes that did not fit inside, and trainers on the floor
function paintCabinet(context) {
	const { left, right, high, near } = cabinet,
		middle = (left + right) / 2;

	paintBox(context, view, cabinet, { top: '#b08a5c', side: '#6a4628', front: '#94704a' });
	face(context, left + 2, right - 2, high - 3, high - 1.6, near, '#5a3a20');
	face(context, middle - 0.5, middle + 0.5, 2, high - 3, near, '#5a3a20');
	face(context, middle - 4, middle - 2.2, 12, 15, near, '#c8a848');
	face(context, middle + 2.2, middle + 4, 12, 15, near, '#c8a848');
	paintBox(context, view, { left: left + 4, right: left + 14, low: high, high: high + 4, far: 287, near: 281 }, black);
	paintBox(context, view, { left: left + 9, right: left + 14, low: high + 4, high: high + 7, far: 287, near: 281 }, black);
	paintBox(context, view, { left: left + 20, right: left + 32, low: high, high: high + 3.5, far: 286, near: 280 },
		{ top: '#a83a3a', side: '#5a1a1a', front: '#8a2a2a' });

	face(context, left + 21, left + 25, high + 2, high + 3.5, 280, '#f0f0f0');
	paintBox(context, view, { left: -102, right: -93, high: 4, far: 272, near: 267 }, { top: '#5a7aaa', side: '#2a3a5a', front: '#3a5a8a' });
	paintBox(context, view, { left: -90, right: -81, high: 4, far: 269, near: 264 }, { top: '#5a7aaa', side: '#2a3a5a', front: '#3a5a8a' });
}

//a pile of boxes of games standing on one another up to a height, each with its label
function paintPile(context, { left, right, far, near }, high, tall) {
	for (let low = 0, box = 0; low < high - 1; low += tall, box++) {
		const shift = box * 5 % 3 - 1,
			front = near - box % 2;

		paintBox(context, view, { left: left + shift, right: right + shift, low, high: low + tall - 0.6, far, near: front },
			{ top: '#e8e0d0', side: '#2a2a2a', front: colours[box % 4] });

		face(context, left + shift + 4, left + shift + 14, low + tall * 0.3, low + tall * 0.58, front, '#e8e0d0');
		face(context, left + shift, left + shift + 1, low, low + tall - 0.6, front, fade('#ffffff', 0.2));
	}
}

//the gamer's corner: boxes to the ceiling, the desk with the Sega, the computer with its keyboard and joystick, a shelf of games over it
//and the chair moulded to one man
function paintCorner(context) {
	const beige = { top: '#e0d8c8', side: '#a8a090', front: '#c8c0b0' },
		wood = { top: '#6a4630', side: '#4a3020', front: '#6a4a34' },
		[ballX, ballY] = view.spot(38.5, 31, 267).map(Math.round);

	paintPile(context, tower, 62, 7.6);
	face(context, desk.left + 2, desk.right - 2, 0, desk.low, backZ - 2, '#1e1810');
	paintBox(context, view, { ...desk, low: 0, high: desk.low, right: desk.left + 2 }, wood);
	paintBox(context, view, { left: 38, right: 56, high: desk.low, far: 288, near: 265 }, wood);
	for (const low of [2, 11.5]) {
		face(context, 40, 54, low, low + 8, 265, '#5a3c2a');
		face(context, 45, 49, low + 5, low + 6.2, 265, '#c8a848');
	}

	paintBox(context, view, { ...desk, low: 0, high: desk.low, left: desk.right - 2 }, wood);
	paintBox(context, view, desk, { top: '#6a4630', front: '#6a4a34' });
	face(context, desk.left, desk.right, desk.high - 0.6, desk.high, desk.near, '#8a6a58');
	paintBox(context, view, sega, { top: '#50505a', front: '#1a1a1a' });
	face(context, sega.left + 4, sega.right - 4, 24, 25, sega.near, '#3a3a3a');
	paintBox(context, view, { left: -4, right: 3, low: 23, high: 24.4, far: 269, near: 265 }, { top: '#3a3a3a', front: '#1a1a1a' });
	lay(context, 0.4, 1.8, 24.5, 268, 266.5, '#c02020');
	track(context, [view.spot(0, 23.2, 269), view.spot(3, 23.2, 271), view.spot(2, 23.2, 272)], '#1a1a1a', 1);
	paintBox(context, view, pc, beige);
	face(context, pc.right - 11, pc.right - 2, 25.4, 26.6, pc.near, '#3a3a3a');
	face(context, pc.left + 2, pc.left + 9, 24.4, 25, pc.near, '#8a8478');
	paintBox(context, view, { left: 17, right: 25, low: pc.high, high: pc.high + 1.5, far: 284, near: 275 }, beige);
	paintBox(context, view, { ...monitor, low: pc.high + 1.5 }, beige);
	face(context, glass[0] - 0.8, glass[1] + 0.8, glass[2] - 0.8, glass[3] + 0.8, monitor.near, '#8a8478');
	face(context, ...glass, monitor.near, '#101820');
	paintBox(context, view, { left: 9, right: 33, low: 23, high: 24.3, far: 270, near: 264 }, { top: '#d8d0c0', front: '#8a8478' });
	for (let key = 10; key < 32; key += 2.2)
		lay(context, key, key + 1.4, 24.4, 269, 265, fade('#6a665e', 0.6));

	paintBox(context, view, { left: 36, right: 41, low: 23, high: 24.6, far: 270, near: 265 }, black);
	face(context, 38, 39, 24.6, 30, 267, '#2a2a2a');
	ellipse(context, ballX, ballY, 2, 2, '#c02020');
	for (const right of [45, 50])
		paintBox(context, view, { left: right, right: right + 3, low: 23, high: 28.4, far: 283, near: 280 }, tin);

	face(context, -6, 62, 64.5, 66.5, 281, '#5a3a28');
	face(context, -6, 62, 62.5, 64.5, backZ, fade('#0c0a1a', 0.4));
	for (let right = -4, box = 0; right < 58; right += 4.2, box++) {
		face(context, right, right + 3.6, 66.5, 79 - box * 7 % 4, 281, ['#c03030', '#3060c0', '#e0c040', '#40a040', '#e8e0d0'][box * 3 % 5]);
		face(context, right + 3, right + 3.6, 66.5, 79 - box * 7 % 4, 281, fade('#0c0a1a', 0.35));
	}

}

//the chair stands between the camera and the monitor: a dark shape with the light of the screen along its edges
function paintChair(context) {
	const cloth = { top: '#6a8ab8', side: '#3a4a6a', front: '#1e1e30' };
	lay(context, seat.left - 3, seat.right + 3, 0.3, seat.far - 1, seat.near + 3, '#14141e');
	lay(context, seat.left - 3, seat.right + 3, 0.3, seat.far - 1, seat.far - 3, '#4a5a80');
	face(context, 17.5, 20.5, 1, seat.low, 247, '#2a2a3c');
	face(context, 17.5, 18.3, 1, seat.low, 247, '#5a6a90');
	paintBox(context, view, seat, cloth);
	paintBox(context, view, seatBack, cloth);
	face(context, seat.left + 2.5, seat.right - 2.5, 17, 25, seat.near, '#16162a');
	face(context, seat.left, seat.right, seatBack.high - 0.8, seatBack.high, seat.near, '#8ab0e0');
	face(context, seat.left, seat.left + 0.8, seat.low, seatBack.high, seat.near, '#5a78a8');
	for (const arm of arms)
		paintBox(context, view, arm, { ...cloth, front: '#26263a' });
}

//nearest to the camera, lit along their tops by the monitor: a pile of games with a can on it, an open pizza box on two more with the
//last slices in it, and a pile of magazines with a joypad
function paintNear(context) {
	const { left, right, high, far, near } = pizza,
		middle = [(left + right) / 2, (far + near) / 2];

	paintPile(context, games, games.high, 7);
	lay(context, games.left, games.right, games.high - 0.5, games.far, games.near, fade('#a8d0f8', 0.3));
	paintBox(context, view, can, { top: '#d8d8d8', side: '#801818', front: '#c02020' });
	face(context, can.left, can.right, 37.5, 39.5, can.near, '#f0f0f0');

	polygon(context, pizzaLid(), '#b8a078');
	track(context, [view.spot(left, high + 13, far + 19), view.spot(right, high + 13, far + 19)], '#e8d8b0', 1);
	for (let low = 0; low < high; low += 3) {
		paintBox(context, view, { ...pizza, low, high: low + 3 }, { top: '#e8e0d0', side: '#8a8478', front: '#c8c0b0' });
		face(context, left + 3, right - 3, low + 0.9, low + 2, near, '#c02020');
	}

	lay(context, left + 1.5, right - 1.5, high + 0.1, far - 1.5, near + 1.5, '#a89068');
	polygon(context, disc(...middle, 11.5, high + 0.2, 0.5, 3.9), '#d8a858');
	polygon(context, disc(...middle, 9.5, high + 0.3, 0.5, 3.9), '#d04828');
	for (const [right, away] of [[-66, 168], [-60, 173], [-56, 164], [-63, 161], [-52, 170]])
		lay(context, right, right + 2.4, high + 0.4, away + 2, away, '#f0d070');

	paintBox(context, view, magazines, { top: '#e8e0d0', side: '#8a8478', front: '#c8c0b0' });
	for (let page = 1; page < magazines.high; page += 1.6)
		face(context, magazines.left, magazines.right, page, page + 0.5, magazines.near, '#7a7468');

	lay(context, magazines.left, magazines.right, magazines.high + 0.1, magazines.far, magazines.far - 6, '#c02020');
	lay(context, magazines.left + 2, magazines.right - 8, magazines.high + 0.1, magazines.far - 8, magazines.near + 2, '#3060c0');
	paintBox(context, view, pad, black);
	lay(context, pad.right - 3.4, pad.right - 1.4, pad.high + 0.1, 214, 212, '#c02020');
	lay(context, pad.left + 1.4, pad.left + 4, pad.high + 0.1, 214, 211, '#6a6a6a');
	track(context, [view.spot(29, pad.high, pad.far), view.spot(26, 7.1, 222), view.spot(21, 3, 224), view.spot(16, 0, 226)], '#1a1a1a', 1);
}

//with the power off the monitor's light goes, and only the day round the curtains is left
function paintDark(context) {
	const [left, right, low, high] = pane;
	glow(context, ...monitorAt, 110, 80, '#06060e', 0.5, 12);
	rect(context, 0, 0, 320, 200, 'rgba(0, 0, 16, 0.6)');
	for (const [from, wide] of [[left - 2, 2], [(left + right) / 2 - 0.5, 1], [right, 2]])
		face(context, from, from + wide, low, high, backZ, fade('#f8f0c0', 0.5));
}

//while the power is on the monitor lights the corner and the drive and the Sega show their lamps; a fly keeps to the pizza
function paintLife(context, time, g) {
	const [flyX, flyY] = view.spot(-54, 6, 236),
		middle = (pane[0] + pane[1]) / 2;

	rect(context, Math.round(flyX + Math.cos(time / 240) * 9), Math.round(flyY - 4 + Math.sin(time / 170) * 5), 1, 1, '#0a0a0a');
	face(context, middle - 0.5, middle + 0.5, pane[2], pane[3], backZ, fade('#f8f0c0', 0.5 + Math.sin(time / 1500) * 0.3));
	if (dark(g))
		return;

	if (Math.floor(time / 300) % 2)
		glow(context, ...monitorAt, 40, 30, '#60b0f0', 0.1, 12);

	if (Math.floor(time / 450) % 3)
		face(context, pc.left + 2, pc.left + 3.6, 26, 27, pc.near, '#40f060');

	face(context, sega.right - 3, sega.right - 1.6, 24, 25, sega.near, '#f03030');
}
