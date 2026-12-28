import { fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { area, boxFaces, camera, oval, paintBox, paintInFront, paintOn, paintShaded, paintShadows, shadeOn } from '../view.js';
import { rollCredits } from './credits.js';

const playing = g => !g.flag('oldaCaught'),
	//he types IDDQD, the monster comes up to him and bites, at the times of the sound
	comesAt = 1000,
	bitesAt = 2350,
	deadAt = 3000;

//when he typed it; only the picture on his screen depends on it, so it is not saved
let typedAt = -Infinity;

//while he plays, Olda is as deaf as Andrew: only advice reaches him, and only the one he trusts
const iddqd = 'oldaOffice.typeIddqd', //Type IDDQD.
	advice = ['oldaOffice.shootWalls', 'oldaOffice.jump', 'oldaOffice.lookBehindYou', 'oldaOffice.mrOldaImFromMacrospore', iddqd, 'oldaOffice.neverMind']; //Shoot the walls. | Jump! | Look behind you! | Mr. Olda? I'm from Macrospore. | Never mind.

//The office is seen from high up in its near left corner, as from the top of the filing cabinet that stands there, by a camera turned
//to the right that looks down on the room: the wall with the desk and the window runs away to the right, the wall with the door comes
//back towards the camera on the right, and most of the picture is floor. Olda sits with his back to the camera, so the shooter on
//his screen shows over his shoulder. A place in the room is given as for camera in view.js, and the furniture as boxes.
const view = camera([160, -70], 175, 300, 0.5),
	backZ = 292, //how far away the wall with the desk and the window is
	rightX = 270, //and how far to the right the wall with the door
	ceiling = 88,
	back = (right, up = 0) => view.spot(right, up, backZ),
	side = (away, up = 0) => view.spot(rightX, up, away),
	front = away => (right, up = 0) => view.spot(right, up, away), //what faces the camera so far away
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	floor = (...places) => places.flatMap(([right, away]) => place(right, away)),
	at = (right, away, dir) => ({ x: place(right, away)[0], y: place(right, away)[1], dir }),
	lay = (context, left, right, up, far, near, color) => polygon(context, view.flat(left, right, up, far, near), color),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	door = [198, 230, 64], //from where to where along its wall, and how high
	leaf = (along, up = 0) => view.spot(rightX - 12 * along, up, door[1] - 27 * along), //the door left ajar, from its hinges
	pane = [190, 242, 36, 78],
	city = [[191, 14], [198, 27], [205, 18], [212, 33], [219, 12], [226, 23], [233, 29]], //where each house in the window stands, how tall
	lights = city.flatMap(([from, tall]) => Array.from({ length: Math.floor((tall - 3) / 3.5) * 2 },
		(_, spot) => [from + 1.4 + spot % 2 * 2.6, pane[2] + 2 + Math.floor(spot / 2) * 3.5])).filter((_, spot) => spot % 3),
	clock = back(178, 70).map(Math.round),
	desk = { left: 52, right: 168, low: 21, high: 23, far: backZ, near: 258 },
	onDesk = (right, away) => view.spot(right, desk.high, away),
	base = { left: 101, right: 133, low: 23, high: 28, far: 288, near: 268 },
	monitor = { left: 106, right: 128, low: 28, high: 46, far: 286, near: 270 },
	glass = [108.5, 125.5, 31, 44],
	tube = front(monitor.near),
	keys = { left: 103, right: 131, low: 23, high: 24.2, far: 266, near: 259.5 },
	phone = { left: 72, right: 86, low: 23, high: 26, far: 281, near: 271 },
	sofa = { left: 186, right: 246, far: backZ, near: 262 },
	steel = { top: '#5a5a66', side: '#3a3a44', front: '#2a2a34' },
	leather = { top: '#8a6040', side: '#5e4030', front: '#4a3226' },
	wood = { top: '#7a5438', side: '#4a3020', front: '#4a3020' },
	felt = { top: '#34323a', side: '#26242a', front: '#1c1a20' },
	tweed = { top: '#5a4838', side: '#3e3228', front: '#5a4838' },
	//the rack by the door: a shelf with his hat on it and his coat under it
	rack = [
		[{ left: 265, right: rightX, low: 59, high: 60.5, far: 258, near: 236 }, wood],
		[{ left: 263.5, right: rightX, low: 60.5, high: 61.3, far: 246, near: 237 }, felt],
		[{ left: 265, right: 269.5, low: 61.3, high: 66, far: 244, near: 239 }, felt],
		[{ left: 266, right: rightX, low: 24, high: 58, far: 257, near: 247 }, tweed],
		[{ left: 264.5, right: 266, low: 30, high: 54, far: 255, near: 249 }, tweed]
	],
	//the chair he sits on, from its feet up: each part a box with the colours of its faces
	chair = [
		[{ left: 113, right: 135, high: 2, far: 247, near: 243 }, steel],
		[{ left: 122, right: 126, high: 2, far: 255, near: 235 }, steel],
		[{ left: 123, right: 125, low: 2, high: 7, far: 246, near: 244 }, steel],
		[{ left: 115, right: 133, low: 7, high: 11.5, far: 254, near: 237 }, leather],
		[{ left: 115, right: 133, low: 11.5, high: 22, far: 239.5, near: 237 }, leather],
		[{ left: 112.5, right: 115.5, low: 16, high: 18, far: 252, near: 239 }, leather],
		[{ left: 132.5, right: 135.5, low: 16, high: 18, far: 252, near: 239 }, leather]
	],
	//nearest to the camera: the top of the filing cabinet with a row of binders, a plant and the publisher's cup
	cabinet = { left: -14, right: 40, high: 58, far: 204, near: 152 },
	binders = ['#a02828', '#2a50a0', '#38883a', '#3a3a48', '#c0a038', '#a02828'].map((color, binder) =>
		[{ left: 3 + binder * 4.4, right: 6.8 + binder * 4.4, low: cabinet.high, high: cabinet.high + 14, far: 200, near: 188 }, color]),
	pot = { left: 25, right: 35, low: cabinet.high, high: cabinet.high + 8, far: 180, near: 170 },
	potTop = view.spot(30, pot.high, 175),
	//the leaves of the plant: where the middle of each is from the middle of the pot's rim, and its two radii
	leaves = [[-11, -3, 8, 4], [11, -5, 8, 4], [-15, -12, 6, 4], [15, -14, 6, 4], [-5, -12, 6, 6], [6, -15, 6, 6], [0, -23, 5, 6],
		[-9, -22, 5, 4], [10, -25, 5, 4]],
	leafShapes = leaves.map(([x, y, wide, tall]) => oval(potTop[0] + x, potTop[1] + y, wide, tall, 12)),
	gold = { top: '#f0d878', side: '#d8b858', front: '#a88a38' },
	cup = [
		{ left: 7, right: 13, low: cabinet.high, high: cabinet.high + 1.5, far: 167, near: 161 },
		{ left: 9.2, right: 10.8, low: cabinet.high + 1.5, high: cabinet.high + 5, far: 165, near: 163 },
		{ left: 4.6, right: 15.4, low: cabinet.high + 7, high: cabinet.high + 10, far: 164.6, near: 163.4 },
		{ left: 6, right: 14, low: cabinet.high + 5, high: cabinet.high + 12, far: 168, near: 160 }
	];

//Mr. Olda's office, modelled on the interview in Score 6: the computer with the shooter, the floppy disk with the label, the telephone
export default {
	name: 'rooms.oldaOffice',
	music: 'tension',
	background: paintBackground,
	walkArea: [...floor([64, 252], [112, 252], [112, 230], [136, 230], [136, 252], [166, 252], [252, 218], [262, 208], [262, 190]),
		319, 120, 319, 199, 92, 199, 92, 162, 85, 146],
	scaling: view.scaling(98, 199),
	entries: {
		door: { ...at(250, 214, 'W'), sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		Object.assign(g.actor('olda'), { room: 'oldaOffice', x: 150, y: 121, visible: true });
		if (!firstVisit)
			return;

		g.actor('olda').face('N');
		await g.cutscene(async () => {
			await g.narrate('oldaOffice.mrOldaIsHunchedOver'); //Mr. Olda is hunched over his computer, his back to the door, lit by the monitor.
			await g.say('oldaOffice.mrOlda'); //Mr. Olda?
			g.sound('monster');
			await g.narrate('oldaOffice.gunfireMonsterScreamsMrOlda'); //Gunfire. A monster screams. Mr. Olda doesn't turn round.
		});
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'oldaOffice.door',
			...area(side, door[0], door[1], 0, door[2]),
			walkTo: at(252, 214, 'E'),
			look: g => g.say('oldaOffice.doorWayMrOldaLeft'), //The door, the way Mr. Olda left it. Ajar.
			exit: { room: 'oldaDoor', sound: 'door' }
		},
		{
			id: 'computer',
			name: 'oldaOffice.computer',
			...area(tube, base.left, base.right, base.low, monitor.high),
			draw: paintShooter,
			walkTo: at(104, 249, 'N'),
			look: g => g.say(playing(g) ?
				'oldaOffice.shooterCorridorsMonstersAndLot' : //A shooter. Corridors, monsters and a lot of shooting. Mr. Olda is losing.
				'oldaOffice.gameOverSaysScreen'), //GAME OVER, says the screen. It says it with feeling.
			interact: g => g.say(playing(g) ? 'oldaOffice.notWhileHesPlayingHed' : 'oldaOffice.lastLevelCantBeWon') //Not while he's playing. He'd bite. | The last level can't be won, he says. I believe him.
		},
		{
			id: 'floppy',
			name: 'oldaOffice.floppy',
			...area(onDesk, 145, 154, 259, 268),
			draw: context => {
				lay(context, 146, 153, desk.high + 0.1, 267, 260, '#3a3a3a');
				lay(context, 147, 152, desk.high + 0.2, 264, 260, '#e0e0d0');
			},
			walkTo: at(150, 249, 'N'),
			look: g => g.say('oldaOffice.floppyDiskByKeyboardLabel'), //A floppy disk by the keyboard. The label says "Dark Force". The same as on Elba, and in the Pirate's lair.
			interact: g => g.say('oldaOffice.itsMrOldasForNow') //It's Mr. Olda's. For now.
		},
		{
			id: 'telephone',
			name: 'oldaOffice.telephone',
			...area(front(phone.near), phone.left, phone.right, phone.low, phone.high + 6),
			walkTo: at(82, 249, 'N'),
			look: g => g.say('oldaOffice.telephoneUnpluggedAtWallMr'), //A telephone, unplugged at the wall. Mr. Olda takes no calls after six.
			interact: g => g.say('oldaOffice.itsNotMyPhone') //It's not my phone. And it's unplugged.
		},
		{
			id: 'certificate',
			name: 'oldaOffice.certificate',
			...area(back, 60, 92, 49, 73),
			look: g => g.say('oldaOffice.publisherOfYear1993Under') //"Publisher of the Year 1993". Under it, smaller: "Score".
		},
		//what stands between the figures and the camera: the chair under him, and the top of the filing cabinet
		{
			id: 'chair',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 124,
			picture: (context, width, height) => paintInFront(context, width, height, chair.flatMap(([box]) => faces(box)), paintBackground)
		},
		{
			//his death lights up the room
			id: 'flash',
			baseline: 499,
			draw: (context, time, g) => {
				const since = time - typedAt - bitesAt;
				if (since >= 0 && since < 900 && playing(g))
					glow(context, ...tube(117, 38).map(Math.round), 90, 70, '#f02010', 0.6 * (1 - since / 900), 12);
			}
		},
		{
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 500,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes(), paintBackground)
		}
	]
};

//any advice but one is ignored; IDDQD he trusts at once, and it gets him killed, as this is not Doom
export async function advise(g) {
	if (!playing(g)) {
		await g.say('olda', 'oldaOffice.goOnThenCuffMe'); //Go on, then. Cuff me. After that last level I haven't the strength to run.
		return;
	}

	const answer = advice[await g.choose(advice, { shuffle: advice.length - 1 })];
	if (answer === 'oldaOffice.neverMind') //Never mind.
		return;

	await g.say(answer);
	if (answer !== iddqd) {
		g.sound('gunfire');
		await g.narrate('oldaOffice.mrOldaPlaysOnHe'); //Mr. Olda plays on. He didn't hear a word.
		return;
	}

	const olda = g.actor('olda');
	await g.cutscene(async () => {
		await g.say('olda', 'oldaOffice.iddqdOfCourse'); //IDDQD. Of course!
		g.sound('iddqd');
		typedAt = g.time;
		const caption = g.narrate('oldaOffice.mrOldaStopsShooting'); //Mr. Olda stops shooting and types I, D, D, Q, D. Nothing happens. A monster walks up and kills him, his hands still on the keys.
		await g.wait(deadAt);
		g.setFlag('oldaCaught');
		await g.wait(800);
		await caption;
		olda.face(g.player);
		await g.say('olda', [
			'oldaOffice.thatsDoomWhoAreYou', //That's Doom. Who are you, and why are you so bad at this?
			'oldaOffice.notThatItMattersLast' //Not that it matters. The last level can't be won anyway. I've tried all week.
		]);
		await g.narrate('oldaOffice.marinelsEyesGoToFloppy'); //Marinel's eyes go to the floppy disk by the keyboard. "Dark Force". The label from Elba.
		await g.say('oldaOffice.darkForce'); //Dark Force...
		await g.narrate('oldaOffice.mrOldaFollowsHisLook'); //Mr. Olda follows his look, and goes pale.
		await g.say('olda', 'oldaOffice.macrosporeIKnewIt'); //Macrospore. I knew it.
		olda.face(g.player.x < olda.x ? 'W' : 'E');
		g.pose('surrenders', 'olda');
		await g.narrate('oldaOffice.heHoldsOutHisWrists'); //He holds out his wrists for the handcuffs.
	});
}

//the finished game from the briefcase, and the price list nobody has seen until now
export async function openBriefcase(g) {
	if (playing(g)) {
		await g.say('oldaOffice.heDoesntLookUp'); //He doesn't look up from the game. Not for a briefcase. Not for anything.
		return;
	}

	await g.cutscene(async () => {
		await g.narrate('oldaOffice.insteadOfHandcuffsMarinelOpens'); //Instead of handcuffs, Marinel opens the Macrospore briefcase and hands Mr. Olda the review copy. Dark Force, finished and sealed.
		g.pose(null, 'olda');
		await g.say('olda', 'oldaOffice.finishedGameWithLastLevel'); //The finished game? With the last level?
		await g.say('oldaOffice.withLastLevel'); //With the last level.
		await g.say('olda', 'oldaOffice.andHowMuchWill'); //And how much will it cost me?
		await g.say('oldaOffice.iDontKnowPriceList'); //I don't know. The price list is for your eyes only.
		g.sound('paper');
		await g.narrate([
			'oldaOffice.mrOldaBreaksSeal', //Mr. Olda breaks the seal on the price list, braced for the usual robbery.
			'oldaOffice.darkForce299Kc' //"Dark Force: 299 Kč."
		]);
		await g.say('oldaOffice.299ThatsPizzaAndFilm'); //299? That's a pizza and a film.
		await g.narrate('oldaOffice.longSilence'); //A long silence.
		await g.say('olda', 'oldaOffice.atThatPriceIMight'); //At that price... I might even have bought it.
		g.sound('dial');
		await g.narrate('oldaOffice.mrOldaPlugsInTelephone'); //Mr. Olda plugs in the telephone and dials.
		await g.say('olda', 'oldaOffice.irenaYouCanAllStop'); //Irena? You can all stop hiding.
	});
	g.take('reviewCopy');
	g.take('priceList');
	g.setFlag('oldaDone');
	await rollCredits(g);
}

//the shapes of what stands on the filing cabinet and of the cabinet itself, for the picture in front of the figures
function nearShapes() {
	return [...faces(cabinet), ...binders.flatMap(([box]) => faces(box)), ...faces(pot), ...leafShapes, ...cup.flatMap(faces)];
}

function paintShooter(context, time, g) {
	const [left, right, low, high] = glass,
		wide = right - left,
		tall = high - low,
		//a piece of the picture on the screen, in parts of its width and height from its top left corner
		show = (x, y, across, down, color) =>
			paintOn(context, tube, left + x * wide, left + (x + across) * wide, high - (y + down) * tall, high - y * tall, color);

	if (!playing(g)) {
		show(0, 0, 1, 1, '#300000');
		show(0.17, 0.42, 0.66, 0.16, '#e04040');
		return;
	}

	const frame = time / 250 | 0,
		since = time - typedAt;

	if (since >= 0 && since < 2 * deadAt) {
		paintDeath(show, since);
		return;
	}

	show(0, 0, 1, 1, '#2a2018');
	show(0.28, 0.17, 0.44, 0.66, '#4a3a2a');
	show(0.33 + frame % 3 * 0.08, 0.33, 0.17, 0.33, '#60a040');
	show(0.44, 0.75, 0.11, 0.25, '#8a8a8a');
	if (frame % 4 === 0)
		show(0.47, 0.58, 0.06, 0.13, '#f0e040');
}

//the gun is silent, five letters run along the bottom, and a green monster walks up until there is nothing else to see
function paintDeath(show, since) {
	const near = Math.min(1, Math.max(0, since - comesAt) / (bitesAt - comesAt)),
		size = 0.24 + near * near * 0.9,
		sway = near < 1 ? Math.sin(since / 110) * 0.05 : 0,
		//a part of the monster, given in parts of its size from the middle of its head
		part = (x, y, across, down, color) => {
			const left = Math.max(0, 0.5 + sway + x * size),
				top = Math.max(0, 0.42 + y * size),
				right = Math.min(1, 0.5 + sway + (x + across) * size),
				bottom = Math.min(1, 0.42 + (y + down) * size);

			if (right > left && bottom > top)
				show(left, top, right - left, bottom - top, color);
		};

	if (since > bitesAt) {
		show(0, 0, 1, 1, '#c01810');
		show(0, 0, 1, Math.min(1, (since - bitesAt) / (deadAt - bitesAt)), '#300000');
		return;
	}

	show(0, 0, 1, 1, '#2a2018');
	show(0.28, 0.17, 0.44, 0.66, '#4a3a2a');
	part(-0.5, 0.25, 1, 1.2, '#3a7028');
	part(-0.7, 0.3 + sway, 0.22, 0.6, '#60a040');
	part(0.48, 0.3 - sway, 0.22, 0.6, '#60a040');
	part(-0.35, -0.35, 0.7, 0.75, '#60a040');
	part(-0.24, -0.16, 0.14, 0.14, '#f03020');
	part(0.1, -0.16, 0.14, 0.14, '#f03020');
	part(-0.24, 0.1, 0.48, 0.06 + near * 0.2, '#200808');
	part(-0.2, 0.1, 0.1, 0.08, '#f0f0d8');
	part(0.1, 0.1, 0.1, 0.08, '#f0f0d8');
	show(0.44, 0.75, 0.11, 0.25, '#8a8a8a');
	for (let letter = 0; letter < Math.min(5, 1 + Math.floor(since / 160)); letter++)
		show(0.06 + letter * 0.09, 0.84, 0.06, 0.1, '#f0e040');
}

//The light: evening, the ceiling light off. The green desk lamp is the key light, warm, pooling on the desk and the wall above it;
//the monitor throws an orange glow over the chair and the shelf, the window shows the city at night and lets in a cool glimmer, and
//the corridor's strip light falls through the door left ajar in a wedge across the carpet. The far corner is in the dark.
function paintBackground(context, width, height) {
	rect(context, 0, 0, width, height, '#1a1824');
	paintFloor(context);
	paintWalls(context);
	paintWindow(context);
	paintDoor(context);
	paintCorner(context);
	paintDesk(context);
	paintChair(context);
	paintNear(context);
	finish(context, width, height, { light: '#f8d898', shade: '#0c0c1c', tone: 0.2, vignette: 0.45, colors: 192 });
}

//panelled walls with a rail and a skirting, the certificate and a shelf of his games over the desk, the clock, and his coat and hat
//by the door; the lamp lights the wall above the desk, the monitor the shelf
function paintWalls(context) {
	const paper = '#f0e8c8',
		notes = [[12, 58, paper], [21, 60, '#e8d070'], [31, 57, paper], [14, 46, '#a8c8e0'], [25, 47, paper], [34, 46, '#e89080']];

	shadeOn(context, back, -40, rightX, 0, ceiling, ['#34304a', '#463c4e', '#5a4c5a', '#4e4456', '#3a3650', '#26243a'], 16, true);
	shadeOn(context, side, backZ, 120, 0, ceiling, ['#22223a', '#2c2c46', '#30304a'], 8, true);
	for (let right = 0; right < rightX; right += 30)
		paintOn(context, back, right, right + 0.8, 0, ceiling, fade('#12101a', 0.35));

	for (let away = 172; away < backZ; away += 30)
		paintOn(context, side, away, away + 0.8, 0, ceiling, fade('#12101a', 0.35));

	glow(context, ...back(66, 46), 62, 44, '#f8c878', 0.4, 16);
	glow(context, ...back(118, 52), 44, 32, '#e89060', 0.2, 14);
	for (const [wall, from, to] of [[back, -40, rightX], [side, backZ, 120]]) {
		paintOn(context, wall, from, to, 50, 52, '#2a2634');
		paintOn(context, wall, from, to, 51.4, 52, fade('#f8d898', 0.15));
		paintOn(context, wall, from, to, 0, 5, '#1e1c26');
		paintOn(context, wall, from, to, 4.4, 5, fade('#f8d898', 0.15));
		paintOn(context, wall, from, to, ceiling - 1.5, ceiling, '#2e2c3c');
	}

	paintOn(context, back, rightX - 16, rightX, 0, ceiling, fade('#0c0c1c', 0.3));
	paintOn(context, side, backZ, backZ - 16, 0, ceiling, fade('#0c0c1c', 0.3));
	paintOn(context, back, 60.5, 93, 47, 49, fade('#0c0c1c', 0.4));
	paintOn(context, back, 60, 92, 49, 73, '#7a5a24');
	paintOn(context, back, 60, 61.5, 49, 73, '#a07a34');
	paintOn(context, back, 62, 90, 51, 71, '#c8bca0');
	paintOn(context, back, 62, 77, 51, 71, '#d8c8a4');
	paintOn(context, back, 66, 86, 66, 68, '#7a5a24');
	paintOn(context, back, 68, 84, 62, 63, '#7a7470');
	paintOn(context, back, 70, 82, 59, 60, '#7a7470');
	paintOn(context, back, 82, 87, 53, 58, '#b01c1c');
	paintOn(context, back, 99, 167, 54, 58, fade('#0c0c1c', 0.4));
	paintBox(context, view, { left: 98, right: 166, low: 58, high: 60, far: backZ, near: 284 }, wood);
	paintOn(context, front(284), 98, 166, 59.4, 60, '#a0603a');
	for (let left = 100; left < 160; left += 6) {
		const box = { left, right: left + 5, low: 60, high: 72 + left % 4, far: 291, near: 285 };
		paintBlock(context, box, ['#a02828', '#2a50a0', '#c0a038', '#38883a', '#6a3888'][left / 6 % 5 | 0]);
	}

	polygon(context, oval(clock[0] + 1, clock[1] + 2, 6, 6), fade('#0c0c1c', 0.4));
	polygon(context, oval(...clock, 6, 6), '#9a9890');
	polygon(context, oval(...clock, 5, 5), '#bab6aa');
	for (const [box, colors] of rack)
		paintBox(context, view, box, colors);

	paintOn(context, front(247), 266, rightX, 24, 58, fade('#a8b4cc', 0.12));
	paintOn(context, front(247), 267.2, 268.8, 50, 58, '#2a2220');
	//a board of cork with notes pinned to it, over the filing cabinet
	paintOn(context, back, 8, 44, 42, 72, '#5a4028');
	paintOn(context, back, 10, 42, 44, 70, '#a8804c');
	for (const [right, up, color] of notes) {
		paintOn(context, back, right, right + 7, up, up + 9, color);
		paintOn(context, back, right + 3, right + 4, up + 7.6, up + 8.6, '#c02020');
	}
}

//the window on the evening city: houses with lit windows under a deep blue sky, the moon, the blind drawn up and the sill
function paintWindow(context) {
	const [left, right, low, high] = pane,
		middle = (left + right) / 2;

	paintOn(context, back, left - 3, right + 3, low - 2, high + 3, '#22202c');
	shadeOn(context, back, left, right, low, high, ['#080c22', '#141a3c', '#2a2a54', '#4a3a64'], 12);
	polygon(context, oval(...back(right - 9, high - 14), 3, 3), '#e8ecd8');
	for (const [from, tall] of city) {
		paintOn(context, back, from, from + 6, low, low + tall, '#0c1024');
		paintOn(context, back, from, from + 0.9, low, low + tall, '#1e2442');
	}

	for (const [light, [from, up]] of lights.entries())
		paintOn(context, back, from, from + 1.7, up, up + 1.9, light % 4 ? '#e8c870' : '#f0e0a0');

	paintOn(context, back, middle - 0.8, middle + 0.8, low, high, '#22202c');
	paintOn(context, back, left, right, 57, 58.5, '#22202c');
	for (let up = high - 9; up < high; up += 2.2)
		paintOn(context, back, left, right, up, up + 0.9, '#4a4856');

	paintBox(context, view, { left: left - 4, right: right + 4, low: low - 4, high: low - 2, far: backZ, near: backZ - 4 },
		{ top: '#8a7c78', side: '#5a5058', front: '#5a5058' });

	paintOn(context, back, left - 3, right + 4, low - 7, low - 4, fade('#0c0c1c', 0.35));
}

//the door in the right wall stands ajar: its leaf is dark from inside, and past its edge the corridor is bright with strip light
function paintDoor(context) {
	const [from, to, high] = door;
	paintOn(context, side, from - 3, to + 3, 0, high + 3, '#16141e');
	shadeOn(context, side, from, to, 0, high, ['#d8dcec', '#b8c2d8', '#98a2bc'], 8);
	paintOn(context, side, from, to, 0, 5, '#6a708a');
	glow(context, ...side(from + 5, 34), 20, 40, '#a8b4cc', 0.3, 12);
	paintOn(context, leaf, 0, 1, 0, high, '#4a3a38');
	paintOn(context, leaf, 0.14, 0.86, 6, 28, '#5c4a44');
	paintOn(context, leaf, 0.14, 0.86, 33, 59, '#5c4a44');
	paintOn(context, leaf, 0.14, 0.86, 6, 7, '#34282a');
	paintOn(context, leaf, 0.14, 0.86, 33, 34, '#34282a');
	paintOn(context, leaf, 0.93, 1, 0, high, '#c8d4ec');
	paintOn(context, leaf, 0.76, 0.9, 29.5, 32, '#c8b068');
}

//floorboards and a carpet with a border; the lamp spills over the floor in front of the desk, the window and the door let in cool
//light, and the furniture shades the floor
function paintFloor(context) {
	paintShaded(context, [...back(-40), ...back(rightX), ...side(100), 420, 200, -60, 200], ['#3a3442', '#2e2836', '#221e2c'], 12);
	for (let right = -20; right < rightX; right += 12)
		track(context, [view.spot(right, 0, backZ), view.spot(right, 0, 110)], fade('#12101a', 0.3), 1);

	paintShaded(context, view.flat(66, 238, 0, 248, 104), ['#5e2636', '#4a1c2a', '#38162a'], 12);
	for (const [inset, color] of [[5, '#a8883c'], [8, '#8a7034']]) {
		const corners = [[66 + inset, 248 - inset], [238 - inset, 248 - inset], [238 - inset, 104 + inset], [66 + inset, 104 + inset]];
		track(context, [...corners, corners[0]].map(([right, away]) => view.spot(right, 0, away)), color, 1);
	}

	glow(context, ...view.spot(104, 0, 236), 64, 18, '#f8d898', 0.2, 12);
	polygon(context, floor([192, 260], [240, 260], [232, 222], [176, 222]), fade('#6a7ab0', 0.07));
	polygon(context, floor([rightX, 198], [258, 203], [90, 159], [150, 134]), fade('#a8b4cc', 0.1));
	polygon(context, floor([rightX, 198], [258, 203], [176, 182], [206, 164]), fade('#c8d4ec', 0.1));
	paintShadows(context, 320, 200, [
		view.flat(desk.left, desk.right + 6, 0, desk.near, 246),
		view.flat(84, 165, 0, desk.far, desk.near),
		view.flat(sofa.left, sofa.right + 6, 0, sofa.near, 254),
		view.flat(174, 190, 0, 262, 250),
		oval(...view.spot(127, 0, 242), 16, 6)
	], '#08060e', 0.45);

	speckle(context, 60, 104, 260, 96, '#4a2030', 60, 191);
}

//a box of one colour, its top lit and the side turned to the camera in shade
function paintBlock(context, box, color) {
	const { top, side: flank } = boxFaces(view, box);
	paintBox(context, view, box, { top: color, side: color, front: color });
	polygon(context, top, fade('#fff0d0', 0.3));
	if (flank)
		polygon(context, flank, fade('#0c0c1c', 0.4));
}

//the far corner, in the dark: a leather sofa under the window, a rubber plant, and the bin of paper at the end of the desk
function paintCorner(context) {
	const hide = { top: '#5a3a30', side: '#3e2620', front: '#2e1c18' },
		{ left, right, far, near } = sofa,
		[ballX, ballY] = place(196, 246);

	paintBox(context, view, { left, right, high: 27, far, near: 284 }, hide);
	paintBox(context, view, { left, right, high: 12, far: 284, near }, hide);
	lay(context, left + 7, right - 7, 12.1, 284, near, '#684638');
	lay(context, 215.6, 216.4, 12.2, 284, near, '#2a1814');
	lay(context, left, right, 27.1, far, 289, fade('#6a7ab0', 0.3));
	for (const arm of [left, right - 7])
		paintBox(context, view, { left: arm, right: arm + 7, high: 19, far: 286, near }, { ...hide, top: '#6a4638' });

	paintBox(context, view, { left: 251, right: 263, high: 11, far: 286, near: 274 }, { top: '#8a6448', side: '#6a4430', front: '#4a3022' });
	track(context, [view.spot(257, 11, 280), view.spot(257, 52, 280)], '#2a3e22', 1);
	for (const [right, up] of [[251, 26], [263, 31], [252, 38], [262, 44], [255, 50], [248, 33], [258, 56]]) {
		const [x, y] = view.spot(right, up, 280);
		polygon(context, oval(x, y, 5, 3.5, 10), '#1e4a2c');
		polygon(context, oval(x - 1, y - 1, 3, 1.5, 8), '#3a6a3c');
	}

	paintBox(context, view, { left: 174, right: 183, high: 11, far: 263, near: 254 }, { top: '#b8b4a8', side: '#3a3a46', front: '#262630' });
	lay(context, 175, 182, 11.1, 262, 258, '#e8e0d0');
	polygon(context, [ballX, ballY, ballX + 3, ballY - 2, ballX + 6, ballY, ballX + 3, ballY + 2], '#d8d0c0');
}

//the desk against the wall: the lamp, the telephone with its cord lying pulled out on the carpet, the computer on its base with a
//keyboard, a mug and trays of paper; under the lamp the desk top is bright and what stands on it throws its shadow to the right
function paintDesk(context) {
	const { left, right, low, high, far, near } = desk,
		oak = { top: '#5a3c22', side: '#3a281a', front: '#2a1a12' },
		plastic = { top: '#c8c0b0', side: '#d8d0bc', front: '#a8a49c' },
		green = { top: '#2e7a4e', side: '#1e5a3a', front: '#246a44' },
		tin = { top: '#8a8480', side: '#b0a898', front: '#5a5458' },
		shadow = fade('#0c0810', 0.4);

	polygon(context, view.facing(left, right, 0, low, far - 3), '#120e10');
	paintBox(context, view, { left: right - 3, right, high: low, far, near }, oak);
	paintBox(context, view, { left, right: left + 32, high: low, far, near }, oak);
	for (let up = 1.5; up < 18; up += 6.4) {
		paintOn(context, front(near), left + 2, left + 30, up, up + 5.4, '#3a281a');
		paintOn(context, front(near), left + 2, left + 30, up + 4.8, up + 5.4, '#6a4a2c');
		paintOn(context, front(near), left + 13, left + 19, up + 2.2, up + 3.1, '#c8a848');
	}

	paintBox(context, view, desk, { side: '#4a3220', front: '#2e1e14' });
	paintShaded(context, view.flat(left, right, high, far, near), ['#8e6238', '#74502c', '#5a3c22', '#4a3220'], 12, true);
	paintOn(context, front(near), left, right, high - 0.7, high, '#8a6038');
	glow(context, ...onDesk(68, 272), 34, 10, '#fff0c0', 0.5, 12);

	//the lamp
	paintBox(context, view, { left: 59, right: 69, low: high, high: high + 1.5, far: 285, near: 277 }, green);
	track(context, [view.spot(64, high + 1.5, 281), view.spot(64, 35, 281)], '#c8a848', 1);
	glow(context, ...view.spot(64, 30, 276), 16, 9, '#fff4c8', 0.45, 10);
	paintBox(context, view, { left: 55, right: 73, low: 34, high: 38, far: 285, near: 274 }, green);
	paintOn(context, front(274), 55, 73, 37.3, 38, '#6ab08a');
	paintOn(context, front(274), 55, 73, 34, 34.7, '#fff4c8');

	//the telephone
	lay(context, phone.right, phone.right + 5, high + 0.05, phone.far, phone.near, shadow);
	paintBox(context, view, phone, { top: '#3a3a3e', side: '#4a4a4e', front: '#1e1e20' });
	lay(context, 76, 83, phone.high + 0.05, 277, 272, '#c8c0a8');
	paintBox(context, view, { left: 72.5, right: 85.5, low: phone.high, high: phone.high + 1.8, far: 281, near: 278.5 },
		{ top: '#5a5a5e', side: '#4a4a4e', front: '#262628' });

	track(context, [onDesk(74, phone.near), onDesk(74, near), view.spot(86, 3, near - 1), view.spot(92, 0, 250), view.spot(85, 0, 241),
		view.spot(96, 0, 235)], '#0e0c12', 1);

	lay(context, 95.5, 99, 0.2, 236, 233, '#a8a090');

	//the computer
	lay(context, base.right, base.right + 6, high + 0.05, base.far, base.near, shadow);
	paintBox(context, view, base, plastic);
	paintOn(context, front(base.near), 120, 130, 24.6, 26.2, '#2a2a2a');
	paintOn(context, front(base.near), 104, 105.6, 24.6, 26.2, '#40e040');
	paintBox(context, view, monitor, plastic);
	paintOn(context, tube, glass[0] - 0.9, glass[1] + 0.9, glass[2] - 0.9, glass[3] + 0.9, '#6a6664');
	paintOn(context, tube, ...glass, '#101010');
	paintBox(context, view, keys, { ...plastic, front: '#6a6660' });
	for (let key = keys.left + 1; key < keys.right - 1; key += 2.4)
		lay(context, key, key + 1.5, keys.high + 0.05, keys.far - 1, keys.near + 1, '#7a766e');

	//the mug and the trays
	lay(context, 145, 148, high + 0.05, 280, 276, shadow);
	paintBox(context, view, { left: 141, right: 145, low: high, high: high + 4, far: 280, near: 276 }, { ...plastic, top: '#3a2a1a' });
	lay(context, 163, 167, high + 0.05, 289, 273, shadow);
	for (const tray of [high, high + 3.5]) {
		paintBox(context, view, { left: 149, right: 163, low: tray, high: tray + 2, far: 289, near: 273 }, tin);
		lay(context, 150, 162, tray + 2.1, 288, 274, tray > high ? '#f8f0d8' : '#f0e8d0');
	}
}

//the chair he has not left since six, seen from behind: brown leather, with the light of the monitor along its top
function paintChair(context) {
	const { left, right, high, near } = chair[4][0]; //its back
	for (const [box, colors] of chair)
		paintBox(context, view, box, colors);

	paintOn(context, front(near), left, right, high - 0.8, high, '#d89060');
	paintOn(context, front(near), left, left + 0.8, 11.5, high, '#7a5440');
	paintOn(context, front(near), left + 3, right - 3, 14, high - 2.5, '#3e2a20');
}

//the top of the filing cabinet, nearest to the camera and lit by the lamp across the room: a row of binders with labels on their backs,
//a plant in a pot and the cup that came with the certificate
function paintNear(context) {
	const { left, right, high, near } = cabinet,
		brow = front(near);

	paintBox(context, view, cabinet, { top: '#70707a', front: '#4e5058' });
	paintShaded(context, view.flat(left, right, high, cabinet.far, near), ['#62626c', '#787882'], 8);
	paintOn(context, brow, left, right, high - 1, high, '#a09ea8');
	paintOn(context, brow, left + 3, right - 3, high - 24, high - 3, '#44464e');
	paintOn(context, brow, left + 3, right - 3, high - 3.8, high - 3, '#2a2a32');
	paintOn(context, brow, 10, 24, high - 9, high - 7.4, '#b0aeb0');
	paintOn(context, brow, 26, 35, high - 16, high - 11, '#e8e0d0');
	paintOn(context, brow, right - 0.8, right, 0, high, '#7a6a60');

	//the binders, from the right so that each hides the side of the one before
	lay(context, 2, 30, high + 0.1, 188, 184, fade('#0c0c1c', 0.35));
	for (const [box, color] of [...binders].reverse()) {
		paintBlock(context, box, color);
		paintOn(context, front(box.near), box.left + 0.5, box.right - 0.5, box.high - 8.5, box.high - 2.5, '#e8e0d0');
		paintOn(context, front(box.near), box.left + 1.1, box.right - 1.1, box.high - 6.5, box.high - 5.8, '#6a6a70');
		paintOn(context, front(box.near), box.left + 1.2, box.right - 1.2, box.low + 2, box.low + 3.6, '#1a1a1e');
	}

	//the plant
	lay(context, pot.left - 1, pot.right + 3, high + 0.1, pot.near + 2, pot.near - 3, fade('#0c0c1c', 0.35));
	paintBox(context, view, pot, { top: '#3a2a1e', side: '#c8683a', front: '#a8522c' });
	paintOn(context, front(pot.near), pot.left, pot.right, pot.high - 1.5, pot.high, '#d87a48');
	for (const [leaf, [x, y, wide, tall]] of leaves.entries()) {
		polygon(context, leafShapes[leaf], leaf % 2 ? '#2a7038' : '#1e5a30');
		polygon(context, oval(potTop[0] + x - 1, potTop[1] + y - 1, wide - 2.5, tall - 2, 10), leaf % 2 ? '#52a04c' : '#3a8a44');
		track(context, [[potTop[0] + x - wide + 2, potTop[1] + y], [potTop[0] + x + wide - 2, potTop[1] + y]], '#1a4a28', 1);
	}

	//the cup
	lay(context, 6, 17, high + 0.1, 162, 157, fade('#0c0c1c', 0.35));
	for (const part of cup)
		paintBox(context, view, part, gold);

	paintOn(context, front(160), 7, 8.4, high + 6, high + 11, '#f8eca8');
	paintOn(context, front(160), 8, 12, high + 7.5, high + 9, '#7a6428');
}

//the screen flickers on the wall and the shelf, windows go on and off in the city, the drive's lamp blinks and the wall clock goes
function paintLife(context, time, g) {
	const hand = time / 60000 * Math.PI * 2,
		[clockX, clockY] = clock;

	glow(context, ...view.spot(117, 46, 276), 46, 34, playing(g) ? '#f0a060' : '#e04040', Math.floor(time / 250) % 4 ? 0.06 : 0.14, 10);
	for (let lit = 0; lit < 4; lit++) {
		const [from, up] = lights[lit * 5 + 1];
		if (Math.floor(time / (2300 + lit * 900)) % 2)
			paintOn(context, back, from, from + 1.7, up, up + 1.9, '#0c1024');
	}

	if (Math.floor(time / 400) % 3 === 0)
		paintOn(context, front(base.near), 104, 105.6, 24.6, 26.2, '#104010');

	track(context, [[clockX, clockY], [clockX + Math.sin(hand) * 4, clockY - Math.cos(hand) * 4]], '#1a1a1a', 1);
	track(context, [[clockX, clockY], [clockX + 2, clockY + 2]], '#1a1a1a', 1);
}
