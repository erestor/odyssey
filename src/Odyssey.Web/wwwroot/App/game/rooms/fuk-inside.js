import { ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { moment } from '../moments.js';
import { area, boxFaces, camera, paintBox, paintInFront, paintOn, paintShaded, shadeOn } from '../view.js';

//the four things that win Fuk over; he keeps score aloud as they come, in any order
const points = ['fukFilm', 'fukMusic', 'fukViolin', 'fukTracker'],
	scoreLines = ['fukInside.onePoint', 'fukInside.thatsTwoPoints', 'fukInside.threePoints', 'fukInside.fourPointsPerfectScore']; //One point. | That's two points. | Three points. | Four points. A perfect score.

//The bunker is seen from its near right corner by a camera under the ceiling that looks left along the wall everything stands at;
//the steel door is at the far end of that wall and Fuk's bed against the short wall. A place is given as for camera in view.js,
//the long wall being at one distance, and what stands in the room is a box.
const view = camera([160, 56], 84, 460, -0.55),
	back = 352, //how far away the long wall is
	corner = -352, //where it meets the short wall
	ceiling = 96,
	front = (right, up) => view.spot(right, up, back),
	side = (away, up) => view.spot(corner, up, away),
	onto = away => (right, up) => view.spot(right, up, away), //a surface that faces the room as the long wall does
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	at = (right, away, dir) => ({ x: place(right, away)[0], y: place(right, away)[1], dir }),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	crates = [{ left: -300, right: -280, high: 16, far: back, near: 334 }, { left: -279, right: -258, high: 18, far: back, near: 334 }],
	onPile = onto(334),
	desk = { left: -252, right: -190, low: 22, high: 24, far: back, near: 328 },
	spectrum = { left: -231, right: -214, low: 24, high: 26.4, far: 339, near: 330 },
	monitor = { left: -233, right: -213, low: 24, high: 42, far: 351, near: 341 },
	onMonitor = onto(monitor.near),
	recorder = { left: -249, right: -236, low: 24, high: 27.5, far: 345, near: 334 },
	rack = { left: -184, right: -146, high: 42, far: back, near: 332 },
	television = { left: -182, right: -150, low: 42, high: 70, far: 351, near: 333 },
	tv = onto(television.near),
	piano = { left: -120, right: -70, high: 48, far: back, near: 336 },
	keys = { left: -120, right: -70, low: 26, high: 30, far: 336, near: 328 },
	onPiano = onto(piano.near),
	lamp = front(-261, 71).map(Math.round),
	//the junk nearest to the camera: a crate with a dead television and a stack of film cans at the left,
	//a carton of boards with a film reel and a tin of tools at the right
	crate = { left: -246, right: -216, high: 18, far: 226, near: 204 },
	deadSet = { left: -243, right: -221, low: 18, high: 38, far: 223, near: 207 },
	cans = [-196, 214],
	carton = { left: -104, right: -80, high: 16, far: 292, near: 272 },
	reel = [-111, 10.5, 268, 10.5], //its hub: how far right, how high and how far away, and its radius
	toolTin = [-71, 281],
	//the colours the film throws into the room
	film = ['#3a6a8a', '#a0c0f8', '#f8e0a0', '#40686c', '#f0a070', '#c0e0b0', '#283c5c'],
	//where Fuk works, where he goes to play, and where Marinel listens: from the Spectrum the notes rise straight, from the violin they stagger
	workshop = [180, 167],
	concerts = {
		spectrum: { x: 127, y: 156, listener: [186, 169], from: [144, 118], length: 3600, colors: ['#60e0f0', '#f0e060', '#f070d0', '#70f080'] },
		violin: { x: 214, y: 168, listener: [150, 166], from: [226, 112], length: 4600, colors: ['#e0a060', '#c87850', '#d8c080'], stagger: 1 }
	},
	played = moment();

//what he plays now, and the game in which the violin is off the wall
let concert = null,
	violinTaken = null;

//inside Fuk's bunker: computers old and new, robot parts, a violin and a piano
export default {
	name: 'rooms.fukInside',
	music: 'indoors',
	background: paintBackground,
	//the floor between what stands at the wall and the junk in the bottom corners
	walkArea: [52, 142, 76, 142, 78, 147, 110, 152, 172, 161, 222, 167, 214, 176, 212, 199, 92, 199, 90, 176, 64, 176, 64, 150, 52, 146],
	scaling: { top: 142, topScale: 1, bottom: 199, bottomScale: 1.55 },
	entries: {
		door: { x: 62, y: 145, dir: 'S', sound: 'steelDoor' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (!firstVisit)
			return;

		g.actor('fuk').face(g.player);
		await g.say('fuk', [
			'fukInside.macrosporeOldaSaidYoudCome', //Macrospore. Olda said you'd come. I don't talk.
			'fukInside.iWatchIPlay' //I watch, I play, I build. Talking is not on the list.
		]);
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'flicker',
			baseline: 300,
			draw: paintFlicker
		},
		{
			id: 'door',
			name: 'fukInside.door',
			...area(front, -346, -318, 0, 64),
			walkTo: { x: 62, y: 144, dir: 'N' },
			look: g => g.say('fukInside.steelDoorBackToCeskomoravska'), //The steel door, back to Českomoravská.
			exit: { room: 'fukBunker', entry: 'door' }
		},
		{
			id: 'spectrum',
			name: 'fukInside.spectrum',
			...area(onto(spectrum.near), monitor.left, monitor.right, desk.high, monitor.high),
			look: g => g.say('fukInside.zxSpectrumPluggedInRubber'), //A ZX Spectrum, plugged in. Rubber keys, worn shiny. Next to it a PC, also plugged in.
			interact: g => g.say('fuk', 'fukInside.handsOffIfYouWant') //Hands off. If you want to hear it, ask.
		},
		{
			id: 'violin',
			name: 'fukInside.violin',
			...area(front, -146, -134, 46, 80),
			walkTo: at(-152, 312, 'E'),
			look: g => g.say('fukInside.violinOnWallWellKept'), //A violin on the wall. Well kept. Whether it is well played is another question.
			interact: g => g.say('fuk', 'fukInside.askAndIPlay') //Ask, and I play.
		},
		{
			//the bare wall while he plays it
			id: 'violinPlace',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1,
			visible: g => violinTaken === g.state,
			picture: (context, width, height) => paintInFront(context, width, height, [[...front(-147, 82), ...front(-132, 82), ...front(-132, 45),
				...front(-147, 45)]], (picture, wide, high) => paintBackground(picture, wide, high, false))
		},
		{
			id: 'notes',
			baseline: 400,
			visible: g => played.since(g) >= 0 && played.since(g) < concert.length,
			draw: (context, time, g) => paintNotes(context, played.since(g))
		},
		{
			id: 'piano',
			name: 'fukInside.piano',
			...area(onPiano, piano.left, piano.right, 0, piano.high + 8),
			walkTo: at(-150, 306, 'E'),
			look: g => g.say('fukInside.uprightPianoWithRobotArm'), //An upright piano with a robot arm on top. The arm looks unfinished. So does the piano.
			interact: async g => {
				g.sound('piano');
				await g.narrate('fukInside.plink'); //Plink.
				await g.say('fuk', 'fukInside.dont'); //Don't.
			}
		},
		{
			id: 'video',
			name: 'fukInside.video',
			...area(tv, rack.left, rack.right, 22, television.high),
			look: g => g.say('fukInside.televisionVideoRecorderBetamax') //A television, a video recorder, a Betamax and a LaserDisc player. Every film, in every format.
		},
		{
			id: 'parts',
			name: 'fukInside.parts',
			...area(onPile, crates[0].left, crates[1].right, 0, 36),
			look: g => g.say('fukInside.electronicPartsRobotArmsCassettes'), //Electronic parts, robot arms, cassettes and floppy disks. A tidy man would cry. Fuk is not a tidy man.
			interact: g => g.say('fuk', 'fukInside.everythingInThatPileHas') //Everything in that pile has a place. The place is the pile.
		},
		{
			//the junk in the bottom corners is in front of everybody
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, junkShapes(), paintBackground)
		}
	]
};

//Fuk owns the film already, but the gesture counts, and he reviews the box cover on the spot
export async function giveFilm(g) {
	g.take('film');
	await g.say('fuk', [
		'fukInside.neonRainIHave', //Neon Rain! I have it. On VHS, on Betamax and on LaserDisc.
		'fukInside.butLookAtThatCover', //But look at that cover. Four stars for the cover, two for the film, five for the rain.
		'fukInside.illTakeItBack' //I'll take it back to Brno myself. I go there for the tapes anyway. The gesture, though...
	]);
	await score(g, 'fukFilm');
}

//the previous agent's mixtape: three bad songs, then the screech of a Spectrum program
export async function giveCassette(g) {
	g.take('cassette');
	await g.say('fuk', 'fukInside.mixtape1989LetsSeeWhat'); //"Mixtape 1989". Let's see what kind of man your predecessor was.
	g.sound('screech');
	await g.narrate('fukInside.fukPlaysCassetteThreeBad'); //Fuk plays the cassette. Three bad songs. Then a long, loud screech.
	await g.say('fuk', [
		'fukInside.thatScreechThatsSpectrumLoading', //That screech... that's a Spectrum loading!
		'fukInside.sampleTrackerIiiIveBeen' //Sample Tracker III! I've been hunting it for years!
	]);
	await score(g, 'fukTracker');
}

//the blackout killed Andrew's receiver; Fuk rebuilds it around a part that wants a battery nobody makes any more
export async function rebuildReceiver(g) {
	g.take('deadReceiver');
	await g.say('fuk', 'fukInside.whatDidYouDo'); //What did you do to it? This was a perfectly good receiver. A Tesla. They built them to survive a war.
	await g.say('fukInside.blackout'); //A blackout.
	g.pose('repairs', 'fuk');
	g.sound('repair');
	await g.narrate('fukInside.fukTakesReceiverApartSwears', 4000); //Fuk takes the receiver apart, swears in three languages and fits a part from the pile.
	g.pose(null, 'fuk');
	await g.say('fuk', [
		'fukInside.thereButThatPartWants', //There. But that part wants a battery nobody has made for thirty years. No shop sells one.
		'fukInside.batteryIsOnlyChemistryThough' //A battery is only chemistry, though. Zinc, carbon, a few salts. Got a cellar full of chemicals?
	]);
	await g.say('fukInside.asItHappensIDo'); //As it happens, I do.
	await g.say('fuk', 'fukInside.thenYoullNeedThisCopper'); //Then you'll need this. Copper wire, for the terminals. The rest is school chemistry.
	g.setFlag('fukRebuilt');
	g.give('receiver');
	g.give('copperWire');
}

//the most shameless flattery is the right answer
export async function playSpectrum(g) {
	await goAndPlay(g, 'spectrum', async () => {
		g.pose('types', 'fuk');
		g.sound('spectrum');
		played.start(g);
		await g.narrate('fukInside.fukPlaysTuneOnSpectrum', concert.length); //Fuk plays a tune on the Spectrum. Three channels of beeps, all of them busy.
	});
	const praise = 'fukInside.thatsNotSpectrumThatsOrchestra', //That's not a Spectrum. That's an orchestra in a rubber keyboard.
		answers = ['fukInside.nice', 'fukInside.veryGoodFor8Bit', praise, 'fukInside.couldYouTurnItDown'], //Nice. | Very good, for an 8-bit computer. | Could you turn it down a bit?
		answer = answers[await g.choose(answers, { shuffle: true })];

	await g.say(answer);
	if (answer !== praise) {
		await g.say('fuk', answer === 'fukInside.nice' ? 'fukInside.niceIsForPostcardsNo' : 'fukInside.noPoints'); //Nice. | Nice is for postcards. No points. | No points.
		return;
	}

	await g.say('fuk', 'fukInside.orchestraYesSomebodyFinallyHears'); //An orchestra. Yes. Somebody finally hears it.
	await score(g, 'fukMusic');
}

//the violin is dreadful, so the praise must not be an outright lie
export async function playViolin(g) {
	await goAndPlay(g, 'violin', async () => {
		await reachForViolin(g, true);
		g.pose('fiddles', 'fuk');
		g.pose('coversEars');
		g.sound('violin');
		played.start(g);
		await g.narrate('fukInside.fukPlaysViolinSomewhere', concert.length); //Fuk plays the violin. Somewhere in Prague, a dog howls along.
		g.pose(null);
		await reachForViolin(g, false);
	});
	const truth = 'fukInside.iveNeverHeardAnythingLike', //I've never heard anything like it.
		answers = ['fukInside.beautifulTrulyBeautiful', 'fukInside.maybeLittleOutOfTune', truth, 'fukInside.isThereCatInIt'], //Beautiful. Truly beautiful. | Maybe a little out of tune? | Is there a cat in it?
		answer = answers[await g.choose(answers, { shuffle: true })];

	await g.say(answer);
	if (answer !== truth) {
		await g.say('fuk', answer === 'fukInside.beautifulTrulyBeautiful' ? 'fukInside.liarIHeardItToo' : 'fukInside.noPoints'); //Beautiful. Truly beautiful. | Liar. I heard it too. No points. | No points.
		return;
	}

	await g.say('fuk', 'fukInside.nobodyHasThatsPoint'); //Nobody has. That's the point of it.
	await score(g, 'fukViolin');
}

//Fuk leaves his work, plays, and comes back to hear what Marinel has to say
async function goAndPlay(g, instrument, play) {
	const fuk = g.actor('fuk'),
		{ x, y } = g.player;

	concert = concerts[instrument];
	await g.cutscene(async () => {
		await Promise.all([g.walk(concert.x, concert.y, 'fuk'), g.walk(...concert.listener)]);
		fuk.dir = 'E';
		g.face(fuk);
		await play();
		g.pose(null, 'fuk');
		await Promise.all([g.walk(...workshop, 'fuk'), g.walk(x, y)]);
		fuk.face(g.player);
		g.face(fuk);
	});
}

async function reachForViolin(g, isTaken) {
	g.pose('reachesUp', 'fuk');
	await g.wait(400);
	violinTaken = isTaken ? g.state : null;
	await g.wait(300);
}

async function score(g, flag) {
	g.setFlag(flag);
	const count = points.filter(point => g.flag(point)).length;
	await g.say('fuk', scoreLines[count - 1]);
	if (count === points.length)
		await thinkHard(g);
}

//with a perfect score Fuk talks, but he does not know where Olda lives either
async function thinkHard(g) {
	await g.say('fuk', 'fukInside.oldasOrdersDontCoverPerfect'); //Olda's orders don't cover perfect scores. Ask.
	await g.say('fukInside.whereDoesMrOldaLive'); //Where does Mr. Olda live?
	g.pose('ponders', 'fuk');
	await g.wait(2500);
	g.pose(null, 'fuk');
	await g.say('fuk', [
		'fukInside.noIdeaButTwo', //No idea. But the two at the top of the masthead might know.
		'fukInside.uvulaLivesInCaveUnder', //Uvula lives in a cave under Vyšehrad. Bring gold, or don't bother.
		'fukInside.andCptVladaHasHouse' //And Cpt. Vlada has a house by Roztyly. He never opens the door. State your business and be quick.
	]);
	g.setFlag('fukDone');
}

//the notes float up from the instrument, one after another
function paintNotes(context, since) {
	const { from: [x, y], length, colors, stagger = 0 } = concert,
		life = 1500;

	for (let note = 0; note * 260 < length - life; note++) {
		const age = (since - note * 260) / life;
		if (age < 0 || age > 1)
			continue;

		const color = fade(colors[note % colors.length], Math.min(1, (1 - age) * 2)),
			noteX = Math.round(x + (note * 7 % 5 - 2) * 5 * age + Math.sin(age * 9 + note) * (2 + stagger * 5)),
			noteY = Math.round(y - 44 * age + (stagger ? Math.sin(age * 14 + note) * 4 : 0));

		rect(context, noteX, noteY, 3, 2, color);
		rect(context, noteX + 2, noteY - 6, 1, 6, color);
		if (note % 2)
			rect(context, noteX + 3, noteY - 6, 2, 2, color);
		else {
			rect(context, noteX + 3, noteY - 6, 4, 1, color);
			rect(context, noteX + 7, noteY - 6, 1, 6, color);
			rect(context, noteX + 5, noteY, 3, 2, color);
		}
	}
}

//a shape turned so that it runs clockwise: shapes that run against each other would cut holes into each other where they overlap
function clockwise(shape) {
	let twice = 0;
	for (let i = 0; i < shape.length; i += 2)
		twice += shape[i] * shape[(i + 3) % shape.length] - shape[(i + 2) % shape.length] * shape[i + 1];

	if (twice >= 0)
		return shape;

	const turned = [];
	for (let i = shape.length - 2; i >= 0; i -= 2)
		turned.push(shape[i], shape[i + 1]);

	return turned;
}

//a round thing that lies flat at a place, so high above the floor, as a shape
function disc([right, away], up, radius, corners = 20) {
	return Array.from({ length: corners }, (_, index) => view.spot(right + Math.cos(index * 2 * Math.PI / corners) * radius, up,
		away + Math.sin(index * 2 * Math.PI / corners) * radius)).flat();
}

//a round thing that stands upright and faces the room, as a shape
function wheel([right, up, away], radius, corners = 20) {
	return Array.from({ length: corners }, (_, index) => view.spot(right + Math.cos(index * 2 * Math.PI / corners) * radius,
		up + Math.sin(index * 2 * Math.PI / corners) * radius, away)).flat();
}

//a round tin that stands at a place: the shapes of its foot, its wall and its lid
function tin(where, low, high, radius) {
	const foot = disc(where, low, radius),
		lid = disc(where, high, radius),
		xs = lid.filter((_, index) => index % 2 === 0),
		west = xs.indexOf(Math.min(...xs)) * 2,
		east = xs.indexOf(Math.max(...xs)) * 2;

	return [foot, [lid[west], lid[west + 1], lid[east], lid[east + 1], foot[east], foot[east + 1], foot[west], foot[west + 1]], lid];
}

function paintTin(context, shapes, wall, lid) {
	polygon(context, shapes[0], wall);
	polygon(context, shapes[1], wall);
	polygon(context, shapes[2], lid);
}

//the aerial of the dead television and the arm that sticks out of the carton, as lines of points
function aerial() {
	const foot = view.spot(-232, deadSet.high, 215);
	return [[view.spot(-241, 52, 215), foot], [foot, view.spot(-222, 54, 215)]];
}

function claw() {
	return [view.spot(-88, 14, 284), view.spot(-86, 26, 284), view.spot(-95, 32, 284)];
}

//a line of points as a shape two pixels thick
function thick([[x0, y0], [x1, y1]]) {
	return [x0 - 2, y0, x1 - 2, y1, x1 + 2, y1, x0 + 2, y0];
}

//what stands in front of everybody
function junkShapes() {
	const arm = claw(),
		[handX, handY] = arm[2];

	return [...faces(crate), ...faces(deadSet), ...aerial().map(thick), ...[3, 6, 9].flatMap(high => tin(cans, high - 3, high, 9)),
		...faces(carton), ...onCarton(), wheel(reel.slice(0, 3), reel[3]), ...tin(toolTin, 0, 13, 6), ...toolShapes(),
		thick([arm[0], arm[1]]), thick([arm[1], arm[2]]), [handX - 7, handY - 5, handX + 2, handY - 5, handX + 2, handY + 5, handX - 7, handY + 5]]
		.map(clockwise);
}

//the boards that stand in the carton, as shapes
function onCarton() {
	const board = onto(283);
	return [[...board(-102, 30), ...board(-91, 30), ...board(-91, 14), ...board(-102, 14)],
		[...onto(288)(-98, 26), ...onto(288)(-84, 24), ...onto(288)(-84, 14), ...onto(288)(-98, 14)]];
}

//the handles of the tools in the tin
function toolShapes() {
	const [x, y] = view.spot(toolTin[0], 13, toolTin[1]).map(Math.round);
	return [[x - 5, y - 14, x - 2, y - 14, x - 1, y, x - 4, y], [x + 1, y - 11, x + 4, y - 12, x + 4, y, x + 1, y]];
}

function paintBackground(context, width, height, hasViolin = true) {
	paintShell(context, width, height);
	paintConcrete(context);
	paintDoor(context);
	paintCorner(context);
	polygon(context, view.flat(-240, -146, 0, 324, 284), '#7a3028', '#5c2420', 0.4);
	polygon(context, view.flat(-236, -150, 0, 320, 288), '#8c4434', '#7a3028', 0.4);
	polygon(context, view.flat(-214, -172, 0, 310, 298), '#c0a060', '#8c4434', 0.5);
	paintVideo(context);
	paintDesk(context);
	paintMusic(context, hasViolin);
	paintPile(context);
	paintJunk(context);
	finish(context, width, height, { light: '#f8e0b0', shade: '#16161e', tone: 0.2, vignette: 0.36, colors: 192 });
}

//the ceiling, the two walls and the floor
function paintShell(context, width, height) {
	rect(context, 0, 0, width, height, '#3a3a36');
	paintShaded(context, [...side(240, 0), ...front(corner, 0), ...front(-30, 0), width, height, 0, height], ['#3a3a34', '#4c4c46', '#56564e'], 16);
	shadeOn(context, side, 240, back, 0, ceiling, ['#4a4a44', '#5a5a54'], 12, true);
	shadeOn(context, front, corner, -30, 0, ceiling, ['#6a6a62', '#62625a', '#5a5a52'], 16, true);
	paintOn(context, front, corner, corner + 1.2, 0, ceiling, '#00000030');
}

//raw concrete poured between boards, a duct and a pipe under the ceiling, a caged lamp and the cable stapled along the wall
function paintConcrete(context) {
	const duct = onto(344);

	for (let up = 8; up < ceiling; up += 11) {
		paintOn(context, front, corner, -30, up, up + 0.6, fade('#2a2a26', 0.3));
		paintOn(context, side, 240, back, up, up + 0.6, fade('#2a2a26', 0.3));
	}

	for (const [right, up, tall] of [[-312, 86, 26], [-262, 60, 18], [-206, 82, 34], [-140, 84, 40], [-96, 78, 30]])
		paintOn(context, front, right, right + 0.8, up - tall, up, fade('#7a5a3a', 0.35));

	paintOn(context, duct, corner, -30, 85, 92, '#4a4c50');
	paintOn(context, duct, corner, -30, 91.2, 92, '#7a7c80');
	paintOn(context, duct, corner, -30, 85, 85.8, '#2c2c30');
	paintOn(context, onto(349), corner, -30, 79.5, 81.5, '#6a4a3a');
	for (let right = corner + 22; right < -30; right += 56)
		paintOn(context, onto(343), right, right + 2.6, 83, 94, '#2c2c30');

	paintOn(context, front, -318, -224, 63, 63.8, '#1a1a1a');
	paintOn(context, front, -224.8, -224, 42, 63, '#1a1a1a');
	paintOn(context, front, -267, -255, 66, 76, '#2c2c30');
	paintOn(context, front, -265.4, -256.6, 67.6, 74.4, '#f8e8a0');
	paintOn(context, front, -263, -262.2, 66, 76, '#2c2c30');
	paintOn(context, front, -259.8, -259, 66, 76, '#2c2c30');
	paintOn(context, front, -261.4, -260.6, 63.8, 66, '#1a1a1a');
}

//the inside of the steel door, ajar, with the evening in the gap and the cable coming in under it
function paintDoor(context) {
	const [wheelX, wheelY] = front(-335, 34).map(Math.round);

	paintOn(context, front, -349, -315, 0, 67, '#44443e');
	paintOn(context, front, -346, -318, 0, 64, '#4a4a50');
	paintOn(context, front, -346, -322, 0, 64, '#5c5e66');
	paintOn(context, front, -346, -322, 63, 64, '#7c7e86');
	paintOn(context, front, -322, -318, 0, 64, '#e8b070');
	paintOn(context, front, -322, -318, 38, 64, '#b8a8b8');
	for (let up = 6; up < 60; up += 10)
		paintOn(context, front, -344, -343, up, up + 1, '#2c2c32');

	ellipse(context, wheelX, wheelY, 4, 4, '#2c2c32');
	ellipse(context, wheelX, wheelY, 2, 2, '#8a8c94');
	polygon(context, view.flat(-323, -312, 0, back, 326), fade('#e8b070', 0.2));
	track(context, [place(-320, 351), place(-306, 330), place(-262, 331), place(-254, 340), front(-224.4, 42)], '#1a1a1a', 1);
}

//where Fuk lives, on the short wall: a folding bed, a shelf of tins, a hot plate with a pot and a film calendar
function paintCorner(context) {
	const bed = { left: corner, right: -332, low: 9, high: 13, far: 318, near: 180 },
		tins = [[340, '#c03028'], [333, '#d8b830'], [326, '#c8c8c0'], [318, '#3a6a3a'], [310, '#c03028']];

	paintOn(context, side, 346, 300, 46, 47.6, '#5a4a3a');
	for (const [away, color] of tins) {
		paintOn(context, side, away, away - 5, 47.6, 55, color);
		paintOn(context, side, away, away - 5, 50, 51.5, '#00000030');
	}
	paintOn(context, side, 346, 300, 30, 31.6, '#5a4a3a');
	paintOn(context, side, 338, 316, 31.6, 33, '#2c2c30');
	paintOn(context, side, 335, 319, 33, 39, '#8a8c94');
	paintOn(context, side, 336.5, 317.5, 39, 40, '#c8c8c0');
	paintOn(context, side, 340, 312, 60, 82, '#e8e0c8');
	paintOn(context, side, 340, 312, 70, 82, '#28489c');
	paintOn(context, side, 331, 321, 72, 79, '#f8c030');
	for (let row = 0; row < 3; row++)
		paintOn(context, side, 337, 315, 62 + row * 2.6, 62.8 + row * 2.6, '#6a6a62');

	for (const away of [316, 190])
		paintBox(context, view, { left: corner + 1, right: -333, high: 9, far: away, near: away - 2 }, { side: '#2c2c30', front: '#2c2c30' });

	paintBox(context, view, bed, { top: '#6c7c5c', side: '#4c5c40', front: '#3a3a40' });
	polygon(context, view.along(bed.right, bed.low, bed.low + 1.4, bed.far, bed.near), '#3a3a40');
	paintBox(context, view, { left: corner + 2, right: -335, low: 13, high: 16, far: 316, near: 304 },
		{ top: '#e4e0d0', side: '#b8b4a4', front: '#c8c4b4' });
}

//the rack with the television on top, the three players under it and the tapes at the bottom, more tapes and discs on a shelf
//above, and film posters on the wall
function paintVideo(context) {
	const { left, right, high, far, near } = rack,
		onRack = onto(near + 1),
		players = [[22, 27, '#a8a8a0', '#c8c8c0', '#84847c'], [27, 33, '#3a3a40', '#4c4c54', '#2a2a30'], [33, 38, '#1a1a1a', '#303030', '#101010']];

	//a robot in a city of towers, and a man in a long coat in the rain
	paintOn(context, front, -248, -228, 50, 80, '#e8e0c8');
	paintOn(context, front, -247, -229, 56, 79, '#20243c');
	paintOn(context, front, -245, -241, 56, 70, '#4a5478');
	paintOn(context, front, -235, -231, 56, 74, '#4a5478');
	paintOn(context, front, -240, -236, 60, 71, '#d8b830');
	paintOn(context, front, -239, -237, 67, 68.4, '#c03028');
	paintOn(context, front, -114, -96, 56, 84, '#e8e0c8');
	paintOn(context, front, -113, -97, 62, 83, '#1c3a3c');
	paintOn(context, front, -107, -103, 62, 78, '#101418');
	paintOn(context, front, -106, -104, 78, 80, '#e8b080');
	for (let right = -112; right < -98; right += 3)
		paintOn(context, front, right, right + 0.8, 76 - right % 5, 80 - right % 5, '#70c8c8');

	//the shelf on the wall
	paintBox(context, view, { left: -190, right: -140, low: 74, high: 76, far: back, near: 342 }, { side: '#2a1c10', front: '#3a2a1a' });
	for (let tape = 0; tape < 12; tape++) {
		paintOn(context, onto(344), -188 + tape * 3, -185.6 + tape * 3, 76, 84 - tape % 2,
			['#c03028', '#20242c', '#28489c', '#e8e0c8', '#3a6a3a'][tape * 7 % 5]);
	}
	for (let disc = 0; disc < 7; disc++)
		paintOn(context, onto(344), -151 + disc * 1.5, -150.2 + disc * 1.5, 76, 87, disc % 2 ? '#c8c8c0' : '#d8b830');

	//the rack: its back, its shelves and its posts
	paintOn(context, front, left, right, 0, high, '#1c1410');
	polygon(context, view.along(right, 0, high, far, near), '#2a1c10');
	for (const up of [0, 20, 40]) {
		paintBox(context, view, { left, right, low: up, high: up + 2, far, near }, { top: '#5a4632', side: '#2a1c10', front: '#3a2a1a' });
		polygon(context, view.along(right, up, up + 2, far, near), '#3a2a1a');
	}
	for (const post of [left, right - 2])
		paintOn(context, onto(near), post, post + 2, 0, high, '#3a2a1a');

	for (let tape = 0; tape < 11; tape++) {
		paintOn(context, onRack, left + 3 + tape * 3, left + 5.5 + tape * 3, 2, 15 - tape % 3,
			['#20242c', '#6c3c8c', '#c03028', '#28489c'][tape % 3 + tape % 2]);
		paintOn(context, onRack, left + 3 + tape * 3, left + 5.5 + tape * 3, 9, 11, '#e8e0c8');
	}
	for (const [low, top, color, lid, flank] of players) {
		paintBox(context, view, { left: left + 3, right: right - 3, low, high: top, far: 350, near: near + 2 },
			{ top: lid, side: flank, front: color });
	}
	paintOn(context, onto(near + 2), left + 7, left + 20, 23.6, 24.6, '#5c5e66');
	paintOn(context, onto(near + 2), left + 6, left + 22, 29, 31, '#1a1a1a');
	paintOn(context, onto(near + 2), right - 9, right - 6, 30, 31, '#c03028');
	paintOn(context, onto(near + 2), left + 6, left + 19, 34.6, 36, '#4a4a4a');
	paintOn(context, onto(near + 2), right - 9, right - 7, 35, 36, '#40c040');

	//the television, a deep box with its tube behind the glass
	paintBox(context, view, television, { top: '#4a4a4a', side: '#1c1c1c', front: '#2a2a2a' });
	for (let vent = 0; vent < 5; vent++)
		polygon(context, view.along(television.right, 62 - vent * 3, 63 - vent * 3, 349, 337), '#0c0c0c');

	paintOn(context, tv, television.left, television.right, 69.2, 70, '#5a5a5a');
	paintOn(context, tv, -180, -157, 45, 68, '#101010');
	paintOn(context, tv, -155, -152, 46, 67, '#3a3a3a');
	for (const up of [62, 56])
		paintOn(context, tv, -154.6, -152.4, up, up + 2.4, '#8a8c94');
}

//the desk: the Spectrum with its recorder and monitor, the PC, a soldering iron and a mug
function paintDesk(context) {
	const { left, right, low, far, near } = desk,
		onDesk = onto(near),
		keyboard = onto(spectrum.near),
		pc = { left: -210, right: -192, low: 24, high: 29, far: 350, near: 336 },
		pcScreen = { left: -208, right: -194, low: 29, high: 45, far: 349, near: 339 },
		onPc = onto(pcScreen.near),
		[mugX, mugY] = view.spot(-241, 24, 331).map(Math.round);

	paintOn(context, front, left, right, 0, low, '#00000038');
	for (const leg of [left + 1, right - 4]) {
		paintOn(context, onto(far - 2), leg, leg + 3, 0, low, '#2a1c10');
		paintBox(context, view, { left: leg, right: leg + 3, high: low, far: near + 3, near }, { side: '#2a1c10', front: '#3a2a1a' });
	}
	paintBox(context, view, desk, { top: '#6c5a44', side: '#3a2a1a', front: '#4a3a2a' });
	paintOn(context, onDesk, left, right, 23.4, 24, '#7c6a52');

	paintBox(context, view, monitor, { top: '#4c4c54', side: '#24242a', front: '#3a3a40' });
	paintOn(context, onMonitor, -231.5, -216.5, 26.5, 40.6, '#101014');
	paintBox(context, view, spectrum, { top: '#26262a', side: '#0c0c0c', front: '#1a1a1a' });
	for (let key = 0; key < 5; key++)
		polygon(context, view.flat(-229.5 + key * 2.6, -227.8 + key * 2.6, 26.5, 337, 333), '#8a8a8a');

	for (const [index, color] of ['#c02020', '#d8d820', '#20a020', '#20a0d8'].entries())
		paintOn(context, keyboard, -219.5 + index * 1.2, -218.3 + index * 1.2, 24, 26.4, color);

	paintBox(context, view, recorder, { top: '#3a3a40', side: '#18181c', front: '#2c2c30' });
	polygon(context, view.flat(-247, -238, 27.6, 343, 337), '#70747c');

	paintBox(context, view, pc, { top: '#d8d0c0', side: '#989080', front: '#c8c0b0' });
	paintOn(context, onto(pc.near), -208, -201, 26, 27, '#2c2c30');
	paintOn(context, onto(pc.near), -196, -195, 25.6, 26.6, '#40c040');
	paintBox(context, view, pcScreen, { top: '#d8d0c0', side: '#989080', front: '#c8c0b0' });
	paintOn(context, onPc, -206.4, -195.6, 31.5, 43, '#203a5a');
	paintOn(context, onPc, -205, -199, 40, 40.8, '#a0c0e0');
	paintOn(context, onPc, -205, -197, 37.6, 38.4, '#a0c0e0');
	paintOn(context, onPc, -205, -201, 35.2, 36, '#a0c0e0');
	paintBox(context, view, { left: -211, right: -193, low: 24, high: 25.2, far: 334, near: 329 },
		{ top: '#c8c0b0', side: '#989080', front: '#a8a090' });

	rect(context, mugX - 2, mugY - 5, 5, 5, '#e8e0c8');
	rect(context, mugX - 2, mugY - 5, 5, 1, '#3a2418');
	rect(context, mugX + 3, mugY - 4, 1, 3, '#e8e0c8');
	track(context, [view.spot(-190.5, 24.4, 331), view.spot(-200, 24.4, 330)], '#c8c8c0', 1);
	track(context, [view.spot(-200, 24.4, 330), view.spot(-205, 24.4, 330)], '#a03028', 1);
}

//the violin on its hook with the bow, the music stand, and the upright piano with sheet music
function paintMusic(context, hasViolin) {
	const [x, y] = front(-141, 56).map(Math.round),
		stand = [-127, 326],
		[standX, standY] = place(...stand),
		[deskX, deskY] = view.spot(stand[0], 34, stand[1]).map(Math.round),
		onKeys = onto(keys.near),
		wide = (piano.right - piano.left - 4) / 26;

	if (hasViolin) {
		ellipse(context, x, y, 5, 6, '#a85a20');
		ellipse(context, x, y - 9, 4, 5, '#a85a20');
		rect(context, x - 1, y - 6, 3, 3, '#8a4418');
		rect(context, x, y - 27, 1, 20, '#2a1a10');
		rect(context, x - 1, y - 29, 3, 3, '#2a1a10');
		rect(context, x, y - 8, 1, 12, '#e8d8a0');
		track(context, [front(-134, 78), front(-135.5, 48)], '#c8a868', 1);
	}

	track(context, [[standX, standY], [deskX, deskY]], '#2c2c30', 1);
	track(context, [[standX - 6, standY + 1], [standX, standY - 8], [standX + 6, standY + 1]], '#2c2c30', 1);
	rect(context, deskX - 8, deskY - 16, 17, 17, '#2c2c30');
	rect(context, deskX - 7, deskY - 15, 15, 13, '#f0f0e8');
	for (let row = 0; row < 3; row++)
		rect(context, deskX - 5, deskY - 12 + row * 4, 11, 1, '#70747c');

	paintBox(context, view, piano, { top: '#5c3c28', side: '#2a1810', front: '#3a2418' });
	paintOn(context, onPiano, piano.left, piano.right, piano.high - 1, piano.high, '#6c4c34');
	paintOn(context, onPiano, piano.left + 3, piano.right - 3, 32, 45, '#32201a');
	paintOn(context, onPiano, piano.left + 3, piano.right - 3, 3, 24, '#32201a');
	for (const leg of [piano.left, piano.right - 4]) {
		paintBox(context, view, { left: leg, right: leg + 4, high: keys.low, far: piano.near, near: keys.near },
			{ side: '#1c100a', front: '#2a1810' });
	}

	paintBox(context, view, keys, { top: '#f0f0e8', side: '#1c100a', front: '#3a2418' });
	polygon(context, view.flat(keys.left, keys.right, keys.high, keys.far, keys.far - 1.6), '#3a2418');
	for (let key = 0; key < 26; key++) {
		const from = keys.left + 2 + key * wide;
		polygon(context, view.flat(from, from + 0.3, keys.high, keys.far - 1.6, keys.near), '#a8a8a0');
		if (key % 7 !== 2 && key % 7 !== 6)
			polygon(context, view.flat(from + wide * 0.65, from + wide * 1.3, keys.high + 0.3, keys.far - 1.6, keys.near + 3), '#1a1a1a');
	}
	paintOn(context, onKeys, keys.left, keys.right, keys.high - 1, keys.high, '#d0d0c8');
	paintOn(context, onPiano, -104, -89, 33, 45, '#f0f0e8');
	for (let row = 0; row < 3; row++)
		paintOn(context, onPiano, -102.6, -90.4, 36 + row * 2.8, 36.8 + row * 2.8, '#70747c');

	for (const pedal of [-100, -92]) {
		paintBox(context, view, { left: pedal, right: pedal + 3, low: 1, high: 2.4, far: piano.near, near: 331 },
			{ top: '#e0b840', front: '#c8a030' });
	}
}

//the pile that has a place for everything: crates of boards, robot arms, cassettes and floppy disks, spilling onto the floor
function paintPile(context) {
	const spill = [[-304, 326, '#20242c'], [-294, 322, '#2a2a6a'], [-286, 329, '#c03028'], [-272, 323, '#20242c'], [-262, 328, '#3a6a3a'],
		[-250, 322, '#2a2a6a']];

	for (const box of crates) {
		paintBox(context, view, box, { top: '#6c5a44', side: '#4a3a2a', front: '#5a4a3a' });
		paintOn(context, onPile, box.left, box.right, 7.4, 8.2, '#3a2a1a');
		paintOn(context, onPile, box.left, box.left + 0.8, 0, box.high, '#3a2a1a');
		polygon(context, view.along(box.right, 7.4, 8.2, box.far, box.near), '#32241a');
	}
	paintBox(context, view, { left: -297, right: -277, low: 16, high: 25, far: 350, near: 337 },
		{ top: '#4c8048', side: '#285028', front: '#3a6a3a' });

	for (let chip = 0; chip < 5; chip++) {
		paintOn(context, onto(337), -295 + chip * 3.8, -293 + chip * 3.8, 20, 22.4, '#1a1a1a');
		paintOn(context, onto(337), -294 + chip * 3.8, -292 + chip * 3.8, 17.4, 18.4, '#d8b830');
	}
	paintBox(context, view, { left: -286, right: -270, low: 25, high: 32, far: 349, near: 339 },
		{ top: '#3c7040', side: '#1e4424', front: '#2e5a34' });

	paintOn(context, onto(339), -284, -280, 27, 30, '#c8c8c0');
	paintOn(context, onto(339), -276, -273, 28, 30, '#c03028');
	paintBox(context, view, { left: -274, right: -264, low: 18, high: 24, far: 348, near: 338 },
		{ top: '#3a3a8a', side: '#1a1a4a', front: '#2a2a6a' });

	paintOn(context, onto(338), -272, -266, 21, 23, '#e8e0c8');
	paintBox(context, view, { left: -268, right: -259, low: 24, high: 29, far: 348, near: 340 },
		{ top: '#34383c', side: '#101418', front: '#20242c' });

	paintOn(context, onto(340), -266, -261, 26.4, 27.4, '#e8e0c8');

	track(context, [view.spot(-276, 32, 344), view.spot(-272, 52, 344), view.spot(-260, 60, 344), view.spot(-254, 54, 344)], '#9a9aa0', 2);
	track(context, [view.spot(-254, 54, 344), view.spot(-251, 57, 344)], '#70747c', 1);
	track(context, [view.spot(-254, 54, 344), view.spot(-251, 51, 344)], '#70747c', 1);
	ellipse(context, ...view.spot(-272, 52, 344).map(Math.round), 2, 2, '#c8a030');
	ellipse(context, ...view.spot(-260, 60, 344).map(Math.round), 2, 2, '#c8a030');
	for (const [right, away, color] of spill) {
		paintBox(context, view, { left: right, right: right + 6, high: 1.4, far: away + 4, near: away },
			{ top: color, side: '#101010', front: '#101010' });

		polygon(context, view.flat(right + 1, right + 5, 1.4, away + 3.4, away + 2), '#c8c8c0');
	}
}

//the junk nearest to the camera, lit by the lamp: at the left a crate with a television that gave up, a coil of cable and
//a stack of film cans, at the right a carton of boards with an arm sticking out of it, a film reel and a tin of tools
function paintJunk(context) {
	const onCrate = onto(crate.near),
		onSet = onto(deadSet.near),
		onBox = onto(carton.near),
		boards = onCarton(),
		arm = claw().map(point => point.map(Math.round)),
		[handX, handY] = arm[2],
		hub = reel.slice(0, 3),
		[toolX, toolY] = view.spot(toolTin[0], 13, toolTin[1]).map(Math.round),
		tools = toolShapes(),
		coil = [crate.right, 9, 215];

	paintBox(context, view, crate, { top: '#b89c68', side: '#74582f', front: '#987a48' });
	for (const up of [5.6, 11.8]) {
		paintOn(context, onCrate, crate.left, crate.right, up, up + 0.7, '#5c4424');
		polygon(context, view.along(crate.right, up, up + 0.7, crate.far, crate.near), '#4c3820');
	}
	for (const edge of [crate.left, crate.right - 3]) {
		paintOn(context, onCrate, edge, edge + 3, 0, crate.high, '#a88a54');
		paintOn(context, onCrate, edge + 1, edge + 2, 2, 3, '#3a2c18');
		paintOn(context, onCrate, edge + 1, edge + 2, 15, 16, '#3a2c18');
	}
	paintOn(context, onCrate, crate.left, crate.right, crate.high - 0.8, crate.high, '#d0b47c');
	for (const [radius, color] of [[6.5, '#1a1a1e'], [5.2, '#3c3c44'], [4.4, '#1a1a1e'], [3, '#74582f']]) {
		polygon(context, Array.from({ length: 16 }, (_, index) => view.spot(coil[0], coil[1] + Math.sin(index * Math.PI / 8) * radius,
			coil[2] + Math.cos(index * Math.PI / 8) * radius)).flat(), color);
	}
	polygon(context, view.along(crate.right, 15, 17, 216, 214), '#8a8c94');

	paintBox(context, view, deadSet, { top: '#d0c8b4', side: '#8c8470', front: '#b4ac98' });
	for (let vent = 0; vent < 5; vent++)
		polygon(context, view.along(deadSet.right, 31 - vent * 2.6, 32 - vent * 2.6, 221, 210), '#5c5648');

	paintOn(context, onSet, -241.4, -227.6, 20.4, 35.6, '#585448');
	paintOn(context, onSet, -240.6, -228.4, 21.2, 34.8, '#28342e');
	polygon(context, [...onSet(-240, 34.4), ...onSet(-236, 34.4), ...onSet(-240, 29)], '#4c6054');
	track(context, [onSet(-233, 29), onSet(-236, 25.6), onSet(-234.6, 22)], '#a8c0b0', 1);
	track(context, [onSet(-233, 29), onSet(-230, 31), onSet(-229, 34)], '#a8c0b0', 1);
	track(context, [onSet(-233, 29), onSet(-230, 26.4)], '#a8c0b0', 1);
	for (const up of [31, 26]) {
		const [knobX, knobY] = onSet(-224.4, up).map(Math.round);
		ellipse(context, knobX, knobY, 2, 2, '#3a3830');
		rect(context, knobX, knobY - 2, 1, 2, '#e8e0c8');
	}
	paintOn(context, onSet, -226, -222.6, 20.6, 23, '#787060');
	for (const [from, to] of aerial())
		track(context, [from, to], '#c8ccd0', 1);

	for (const high of [3, 6, 9])
		paintTin(context, tin(cans, high - 3, high, 9), high === 6 ? '#70747c' : '#8a8e96', '#c0c4c8');

	polygon(context, disc(cans, 9, 7.6), '#a8acb0');
	polygon(context, disc(cans, 9, 4), '#e8e0c8');
	polygon(context, disc([cans[0] - 1, cans[1]], 9, 1.6), '#c03028');

	//the carton
	paintBox(context, view, carton, { top: '#3a2c1c', side: '#8c6c40', front: '#b89460' });
	paintOn(context, onBox, carton.left, carton.right, 10.4, carton.high, '#c8a874');
	paintOn(context, onBox, carton.left, carton.right, 10, 10.6, '#8c6c40');
	paintOn(context, onBox, carton.left + 9, carton.left + 15, 3, 7, '#8c6c40');
	polygon(context, view.along(carton.right, 10, 10.6, carton.far, carton.near), '#6c5030');
	polygon(context, boards[1], '#2e5a34');
	polygon(context, boards[0], '#4a8a4a');
	for (let chip = 0; chip < 3; chip++) {
		paintOn(context, onto(283), -100.6 + chip * 3.4, -98.6 + chip * 3.4, 24, 27, '#1a1a1a');
		paintOn(context, onto(283), -100.6 + chip * 3.4, -98.4 + chip * 3.4, 19.4, 20.2, '#e0c040');
		paintOn(context, onto(283), -100.6 + chip * 3.4, -99.8 + chip * 3.4, 15, 19.4, '#e0c040');
	}
	track(context, [arm[0], arm[1], arm[2]], '#a8acb4', 3);
	track(context, [[handX, handY], [handX - 5, handY - 4]], '#d8dce0', 2);
	track(context, [[handX, handY], [handX - 5, handY + 3]], '#d8dce0', 2);
	ellipse(context, arm[1][0], arm[1][1], 3, 3, '#e0b030');
	ellipse(context, arm[2][0], arm[2][1], 2, 2, '#e0b030');

	//the reel that leans on it
	polygon(context, wheel(hub, reel[3]), '#b8bcc4');
	polygon(context, wheel(hub, reel[3] - 1.4), '#3c3c40');
	polygon(context, wheel(hub, reel[3] - 3), '#8a8e96');
	for (let hole = 0; hole < 3; hole++) {
		const turn = hole * 2 * Math.PI / 3 + 0.5;
		polygon(context, wheel([hub[0] + Math.cos(turn) * 4.4, hub[1] + Math.sin(turn) * 4.4, hub[2]], 2.2, 10), '#2a2a2e');
	}
	polygon(context, wheel(hub, 1.4, 10), '#d8dce0');

	//the tin with the tools
	polygon(context, tools[0], '#e8c030');
	polygon(context, tools[1], '#c03028');
	rect(context, toolX - 4, toolY - 17, 2, 4, '#a8acb0');
	rect(context, toolX + 2, toolY - 15, 2, 4, '#a8acb0');
	paintTin(context, tin(toolTin, 0, 13, 6), '#c8ccd0', '#2c2c30');
	paintTin(context, tin(toolTin, 3, 10, 6.1), '#3a6aa8', '#3a6aa8');
	polygon(context, tin(toolTin, 0, 13, 6)[2], '#2c2c30');
	polygon(context, tools[0].slice(0, 4).concat(toolX - 2, toolY - 2, toolX - 5, toolY - 2), '#e8c030');
	polygon(context, tools[1].slice(0, 4).concat(toolX + 4, toolY - 2, toolX + 1, toolY - 2), '#c03028');
}

//the television plays, the Spectrum loads, a tape turns, the arm on the piano twitches and the lamp hums
function paintLife(context, time) {
	const frame = Math.floor(time / 300 + Math.sin(time / 1100) * 2 + 40),
		color = film[frame % film.length],
		twitch = time % 6200 < 500 ? Math.floor(time / 120) % 2 * 3 : 0,
		turn = Math.floor(time / 250) % 2,
		walker = -178 + frame * 3 % 15,
		[glowX, glowY] = tv(-168, 56).map(Math.round),
		elbow = view.spot(-103, 62, 344),
		hand = view.spot(-92, 66 - twitch, 344),
		[handX, handY] = hand;

	paintOn(context, tv, -179, -158, 46, 67, color);
	paintOn(context, tv, -179, -158, 64.6, 67, '#101010');
	paintOn(context, tv, -179, -158, 46, 48.4, '#101010');
	paintOn(context, tv, walker, walker + 3.4, 48.4, 57, fade('#101018', 0.7));
	paintOn(context, tv, walker + 0.8, walker + 2.6, 57, 59.6, fade('#101018', 0.7));
	glow(context, glowX, glowY, 54, 40, color, 0.35);
	glow(context, lamp[0], lamp[1], 36, 28, '#f8e8a0', 0.5 + Math.sin(time / 90) * 0.04);

	//the border of a program that loads, for ever
	for (let row = 0; row < 11; row++) {
		paintOn(context, onMonitor, -231, -217, 27 + row * 1.2, 28.2 + row * 1.2,
			(row + Math.floor(time / 70)) % 3 ? '#2020d8' : '#d8d820');
	}
	paintOn(context, onMonitor, -228.6, -219.4, 29.6, 37.6, '#c8c8c8');
	paintOn(context, onMonitor, -227.6, -223, 35.4, 36.2, '#101010');
	polygon(context, view.flat(-246 + turn, -245 + turn, 27.7, 341, 339.6), '#f0f0f0');
	polygon(context, view.flat(-241 - turn, -240 - turn, 27.7, 341, 339.6), '#f0f0f0');

	//the robot arm on the piano
	paintOn(context, onto(344), -108, -100, piano.high, piano.high + 4, '#70747c');
	track(context, [view.spot(-104, piano.high + 4, 344), elbow, hand], '#9a9aa0', 2);
	track(context, [hand, [handX + 5, handY - 4]], '#c8c8c0', 1);
	track(context, [hand, [handX + 5, handY + 4]], '#c8c8c0', 1);
	ellipse(context, Math.round(elbow[0]), Math.round(elbow[1]), 2, 2, '#c8a030');
}

//the film throws its colours over the room in front of the television
function paintFlicker(context, time) {
	const color = film[Math.floor(time / 300 + Math.sin(time / 1100) * 2 + 40) % film.length];
	polygon(context, [...tv(-179, 46), ...tv(-158, 46), ...view.spot(-130, 0, 262), ...view.spot(-222, 0, 262)], fade(color, 0.07));
}
