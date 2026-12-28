import { clipped, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { moment } from '../moments.js';
import { area, outline, paintOn, paintShaded } from '../view.js';
import { marketNews } from './exchange.js';

//the hotline booths Marinel can call from the house, once he has been to their places; the Brno ones are closed in Act 2
const booths = [
	{ room: 'napoleonHouse', name: 'house.napoleonsHouseBrno', brno: true },
	{ room: 'street', name: 'house.minskaBrno', brno: true },
	{ room: 'airport', name: 'house.pragueAirport' }
];

//the games Marinel finishes on the computer for a review; each is finished by answering its riddle, and they come round again
const games = [
	{
		title: 'house.castleOfSevenKeysMacrospore', //Castle of the Seven Keys. Macrospore, of course.
		riddle: 'house.gatekeeperAsksWhatHasKeys', //The gatekeeper asks: "What has keys but opens no locks?"
		answers: ['house.jailer', 'house.piano', 'house.seventhKey'], //A jailer. | A piano. | The seventh key.
		right: 1
	},
	{
		title: 'house.spaceCourier2SequelNobody', //Space Courier 2. The sequel nobody asked for.
		riddle: 'house.shipWantsLaunchCodeYear', //The ship wants the launch code: "the year the first man walked on the Moon".
		answers: ['house.1957', 'house.1984', 'house.1969'], //1957. | 1984. | 1969.
		right: 2
	},
	{
		title: 'house.mysteryOfMillNinetyDisks', //The Mystery of the Mill. Ninety disks of mill.
		riddle: 'house.millerAsksWhatGetsWetter', //The miller asks: "What gets wetter the more it dries?"
		answers: ['house.towel', 'house.river', 'house.myFlourIfYou'], //A towel. | The river. | My flour, if you are clumsy.
		right: 0
	}
];

//Macrospore's safe house in Prague, left by the previous agent. Marinel sleeps, calls the hotline and goes out from here.
//the room is drawn in one-point perspective, as the rooms of the LucasArts adventures are: the back wall faces the camera, the left wall
//with the window and the bed runs towards the camera, and the door to the stairs is in the right wall, seen at an angle. A point in the
//room is given where it would be on the back wall, in its pixels, and by how far out of the back wall it is towards the camera, 0 at the
//wall and 1 at the near end of the left wall; project gives its place on the screen. The walls are 1.75 times Marinel's height, about 3 m.
const eye = [192, 44], //the vanishing point, at the height of the camera
	floorY = 116,
	ceilingY = 28,
	leftX = 96,
	rightX = 288,
	project = (x, y, out = 0) => [eye[0] + (x - eye[0]) * (1 + out), eye[1] + (y - eye[1]) * (1 + out)],
	wallY = up => floorY - (floorY - ceilingY) * up,
	leftWall = (along, up = 0) => project(leftX, wallY(up), along),
	backWall = (along, up = 0) => project(leftX + (rightX - leftX) * along, wallY(up)),
	rightWall = (along, up = 0) => project(rightX, wallY(up), along),
	//the furniture as boxes: from left to right and top to bottom on the back wall, and from how far out to how far out
	sink = { left: leftX, right: 110, top: 92, bottom: floorY, from: 0.03, to: 0.13 },
	bed = { left: leftX, right: 122, top: 102, bottom: floorY, from: 0.25, to: 0.66 },
	pillow = { left: 99, right: 119, top: 97, bottom: 102, from: 0.26, to: 0.34 },
	crate = { left: leftX, right: 115, top: 103, bottom: floorY, from: 0.7, to: 0.86 },
	wardrobe = { left: leftX, right: 114, top: 58, bottom: floorY, from: 0.9, to: 1.3 },
	desk = { left: 112, right: 160, top: 95, bottom: floorY, from: 0, to: 0.12 },
	monitor = { left: 124, right: 146, top: 74, bottom: 95, from: 0.01, to: 0.06 },
	fridge = { left: 164, right: 188, top: 67, bottom: floorY, from: 0, to: 0.08 },
	zephyr = { left: 168, right: 182, top: 59, bottom: 67, from: 0.01, to: 0.06 },
	table = { left: 244, right: 272, top: 94, bottom: floorY, from: 0, to: 0.08 },
	phone = { left: 252, right: 264, top: 89, bottom: 94, from: 0.02, to: 0.06 },
	radio = [46, 149], //on the crate by the bed
	mug = [114, 92], //on the desk, with the pencils in it
	hole = [237, floorY], //the mouse hole in the skirting board, between the cellar door and the telephone
	burstTime = 2600,
	burst = moment(), //of the pillow
	flight = moment(); //of Zephyr, on the monitor

let flightPart = null; //which part of it: 'missions', 'landing', 'crash' or 'credits'

export default {
	name: 'rooms.house',
	music: 'indoors',
	background: paintBackground,
	walkArea: [104, 130, 300, 130, 316, 142, 316, 168, 84, 168],
	scaling: { top: 130, topScale: 1.11, bottom: 168, bottomScale: 1.47 },
	entries: {
		arrival: { x: 300, y: 142, dir: 'W' },
		door: { x: 300, y: 142, dir: 'W', sound: 'door' },
		booth: { x: 258, y: 132, dir: 'S' },
		lab: { x: 214, y: 131, dir: 'S', sound: 'door' },
		bed: { x: 100, y: 152, dir: 'S' },
		morning: { x: 100, y: 152, dir: 'S' }
	},
	onEnter: async (g, { firstVisit, entry }) => {
		if (entry === 'morning' && !g.flag('woke'))
			return wakeUp(g);

		if (entry === 'bed' && g.flag('act2'))
			return wakeUpAgain(g);

		if (!firstVisit || entry !== 'arrival')
			return;

		await g.cutscene(async () => {
			await g.walk(176, 150);
			await g.say('house.soThisIsSafeHouse'); //So this is the safe house. The last agent took early retirement. Right.
			await g.narrate('house.leftClickToWalk'); //Left click to walk and interact. Right click to look. Your things are in the briefcase in the corner of the screen.
		});
	},
	objects: [
		{
			id: 'door',
			name: 'house.door',
			...area(rightWall, 0.04, 0.24, 0, 0.7),
			walkTo: { x: 300, y: 142, dir: 'E' },
			look: g => g.say('house.wayOutToPrague'), //The way out to Prague.
			exit: { room: 'pragueMap', sound: 'door' }
		},
		{
			id: 'bed',
			name: 'house.bed',
			...blockArea(bed),
			walkTo: { x: 100, y: 152, dir: 'W' },
			look: g => g.say('house.bedWithBrassBedpostPrevious'), //A bed with a brass bedpost. The previous agent's, I suppose.
			interact: sleep
		},
		{
			id: 'pillow',
			name: 'house.pillow',
			...blockArea(pillow),
			walkTo: { x: 106, y: 140, dir: 'W' },
			draw: (context, time, g) => {
				if (g.flag('rippedPillow'))
					paintTear(context);
			},
			look: g => g.say(g.flag('rippedPillow') ? 'house.pillowRippedOpenFeathersNow' : 'house.lumpyPillowItRustles'), //A pillow, ripped open. Feathers now, only feathers. | A lumpy pillow. It rustles.
			interact: ripPillow
		},
		{
			id: 'computer',
			name: 'house.computer',
			...blockArea(monitor),
			walkTo: { x: 135, y: 132, dir: 'N' },
			look: g => g.say('house.pcWithDiskDrive'), //A PC with a disk drive. It could run anything Macrospore ever made.
			interact: g => g.flag('act2') ? flyZephyr(g) : writeReview(g)
		},
		{
			id: 'zephyr',
			name: 'house.zephyr',
			...blockArea(zephyr),
			visible: g => g.flag('act2'),
			draw: context => {
				paintBlock(context, zephyr, { front: '#5a8ac8', side: '#3a5a88', lid: '#7aa8e0' });
				paintFace(context, zephyr.to, 170, 180, 62, 64, '#e0e0e0');
			},
			walkTo: { x: 176, y: 131, dir: 'N' },
			look: g => g.say('house.zephyr30BySpectral'), //Zephyr 3.0 by Spectral Software, an original. The previous agent never got past the first mission.
			interact: async g => {
				if (g.flag('tookCard')) {
					await g.say('house.onlyManualIsLeftFour'); //Only the manual is left. Four hundred pages on how to take off.
					return;
				}

				g.give('registrationCard');
				g.setFlag('tookCard');
				await g.say('house.registrationCardJoinOurElite'); //A registration card. "Join our elite pilots." Never filled in, of course.
			}
		},
		{
			id: 'wardrobe',
			name: 'house.wardrobe',
			...blockArea(wardrobe),
			walkTo: { x: 88, y: 166, dir: 'W' },
			look: g => g.say('house.wardrobePreviousAgentsClothesPrevious'), //A wardrobe. The previous agent's clothes, the previous agent's smell.
			interact: async g => {
				if (g.flag('tookJacket')) {
					await g.say('house.restIsShirtsIroned'); //The rest is shirts. Ironed, at least.
					return;
				}

				g.give('jacket');
				g.setFlag('tookJacket');
				await g.say('house.tweedJacketWithLeatherElbows'); //A tweed jacket with leather elbows. It fits, more or less. I'll keep it on.
			}
		},
		{
			id: 'cassettes',
			name: 'house.cassettes',
			...area(leftWall, 0.19, 0.245, 0.42, 0.66),
			draw: paintCassettes,
			walkTo: { x: 106, y: 138, dir: 'W' },
			look: g => g.say('house.rackOfCassettesPreviousAgent'), //A rack of cassettes. The previous agent liked music. Or at least owned some.
			interact: async g => {
				if (g.flag('tookCassette')) {
					await g.say('house.restAreBlankOrWorse'); //The rest are blank. Or worse, they're not.
					return;
				}

				g.give('cassette');
				g.setFlag('tookCassette');
				await g.say('house.mixtape1989OnlyOne'); //"Mixtape 1989". The only one with a label.
			}
		},
		{
			id: 'invitation',
			name: 'house.invitation',
			x: 284,
			y: 132,
			width: 12,
			height: 6,
			item: 'invitation',
			visible: g => g.flag('invitationArrived'),
			draw: context => polygon(context, onFloor(262, 272, 0.1, 0.16), '#f0e8d8'),
			walkTo: { x: 282, y: 140, dir: 'E' },
			look: g => g.say('house.letterPushedThroughLetterSlot'), //A letter, pushed through the letter slot.
			pickUpText: 'house.toElitePilotSpectralSoftware' //"To an elite pilot." Spectral Software invites me to tour their headquarters.
		},
		{
			id: 'fridge',
			name: 'house.fridge',
			...blockArea(fridge),
			walkTo: { x: 176, y: 131, dir: 'N' },
			look: g => g.say('house.fridgeItHumsInCzech'), //A fridge. It hums in Czech.
			interact: openFridge,
			useItem: {
				waterTray: freezeTray,
				iceTray: g => g.say('house.emptyTrayFreezesIntoEmpty') //An empty tray freezes into an empty tray. Water first.
			}
		},
		{
			id: 'tap',
			name: 'house.tap',
			...blockArea({ ...sink, top: 84 }),
			walkTo: { x: 112, y: 134, dir: 'W' },
			look: g => g.say('house.tapOverLittleSinkPrague'), //A tap over a little sink. Prague water: it tastes of pipes, but honestly.
			interact: g => g.say('house.imNotThirstyNot'), //I'm not thirsty. Not for this.
			useItem: {
				bottle: async g => {
					g.sound('tap');
					g.take('bottle');
					g.give('waterBottle');
					await g.say('house.bottleOfWaterPraguesFinest'); //A bottle of water. Prague's finest, from the tap.
				},
				iceTray: async g => {
					g.sound('tap');
					g.take('iceTray');
					g.give('waterTray');
					await g.say('house.waterInEveryCompartmentUvulas'); //Water in every compartment. Uvula's treasury, liquidated.
				},
				waterPistol: async g => {
					g.sound('tap');
					await g.say('house.filledToBrimNow'); //Filled to the brim. Now it's a toy that shoots water. Still a toy.
				},
				waterBottle: g => g.say('house.itsFullAlready'), //It's full already.
				waterTray: g => g.say('house.itsFullAlready') //It's full already.
			}
		},
		{
			id: 'lab',
			name: 'house.lab',
			x: 200,
			y: 57,
			width: 28,
			height: 59,
			walkTo: { x: 214, y: 131, dir: 'N' },
			look: g => g.say('house.cellarDoorPreviousAgentDid'), //The cellar door. The previous agent did chemistry down there. Or something like it.
			exit: { room: 'lab', entry: 'house' }
		},
		{
			id: 'booth',
			name: 'house.booth',
			...blockArea({ ...table, top: 86 }),
			walkTo: { x: 258, y: 132, dir: 'N' },
			look: g => g.say('house.redTelephoneMacrosporeHotlineRight'), //A red telephone, the Macrospore hotline, right here in the house. It connects to the booths of the places I know.
			interact: callHotline
		},
		{
			id: 'pencils',
			name: 'house.pencils',
			x: mug[0] - 2,
			y: mug[1] - 7,
			width: 9,
			height: 12,
			item: 'pencils',
			draw: context => {
				const [x, y] = mug;
				rect(context, x, y - 5, 1, 5, '#e0c040');
				rect(context, x + 2, y - 6, 1, 6, '#e0c040');
				rect(context, x + 4, y - 4, 1, 4, '#d06030');
			},
			walkTo: { x: 120, y: 132, dir: 'N' },
			look: g => g.say('house.fourPencilsByComputerPrevious') //Four pencils by the computer. The previous agent wrote things down. Then took early retirement.
		},
		{
			id: 'floppy',
			name: 'house.floppy',
			x: 146,
			y: 94,
			width: 10,
			height: 6,
			item: 'floppy',
			draw: context => polygon(context, corners([146, desk.top, 0.03], [152, desk.top, 0.03], [152, desk.top, 0.07], [146, desk.top, 0.07]), '#3a3a3a'),
			walkTo: { x: 150, y: 132, dir: 'N' },
			look: g => g.say('house.floppyDiskPreviousAgentLeft') //A floppy disk the previous agent left by the computer.
		},
		{
			id: 'mouseHole',
			name: 'house.mouseHole',
			x: hole[0] - 5,
			y: hole[1] - 8,
			width: 11,
			height: 10,
			walkTo: { x: 220, y: 131, dir: 'E' },
			look: g => g.say('house.thirtyYearsAgoTheredHave'), //Thirty years ago, there'd have been something in here.
			interact: g => g.say('house.idRatherNotPut') //I'd rather not put my hand in there.
		},
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'flight',
			baseline: 2,
			visible: g => flight.since(g) >= 0,
			draw: (context, time, g) => paintFlight(context, flight.since(g))
		},
		{
			//Marinel in the bed
			id: 'sleeper',
			baseline: 3,
			visible: g => !g.player.visible,
			draw: paintSleeper
		},
		{
			id: 'burst',
			baseline: 400,
			visible: g => burst.since(g) >= 0 && burst.since(g) < burstTime,
			draw: (context, time, g) => paintBurst(context, burst.since(g))
		},
		{
			id: 'night',
			baseline: 1000,
			visible: g => g.flag('night'),
			draw: context => {
				rect(context, 0, 0, 320, 200, 'rgba(0, 0, 24, 0.7)');
				paintOn(context, leftWall, 0.32, 0.55, 0.32, 0.78, '#0a0a20');
				for (const [along, up] of [[0.36, 0.7], [0.4, 0.66], [0.47, 0.72], [0.5, 0.68], [0.48, 0.62]])
					rect(context, Math.round(leftWall(along, up)[0]), Math.round(leftWall(along, up)[1]), 1, 1, '#f0d890');

				rect(context, radio[0] - 7, radio[1] - 8, 14, 8, '#5a4a3a');
				rect(context, radio[0] + 2, radio[1] - 6, 3, 3, '#40c040');
			}
		}
	]
};

//the bed sends Marinel to sleep only when the story allows it; after Napoleon the jet lag brings the dream of Elba.
//in Act 2 the bed passes the time to the next morning
async function sleep(g) {
	if (g.flag('act2')) {
		await g.cutscene(async () => {
			await g.say('house.goodNightPrague'); //Good night, Prague.
			g.player.visible = false;
			await g.wait(600);
			g.sound('snore');
			await g.wait(3400);
		});
		if (g.has('workingReceiver'))
			await nightShow(g);

		g.setFlag('days', (g.flag('days') || 0) + 1);
		await g.goTo('house', 'bed');
		return;
	}

	if (!g.flag('tired') || g.flag('dreamDone')) {
		await g.say('house.imNotTired'); //I'm not tired.
		return;
	}

	await g.cutscene(async () => {
		await g.say('house.finallyBedJetLagNapoleon'); //Finally. A bed. Jet lag, Napoleon, Czechoslovakia... I mean, the Czech Republic...
		g.player.visible = false;
		await g.wait(1600);
		await g.narrate('house.marinelDreams'); //Marinel dreams...
	});

	//the normal inventory is put away during the dream
	g.setFlag('dreamStash', [...g.state.inventory]);
	g.state.inventory = [];
	await g.goTo('elbaStudy', 'start');
}

//finishing a game for a review, the side quest that pays for another ticket to Brazil
async function writeReview(g) {
	if (!g.has('floppy')) {
		await g.say('house.iCouldFinishGame'); //I could finish a game and review it, but I have nothing to save the review on.
		return;
	}

	if (g.flag('reviewReady')) {
		await g.say('house.thereIsReviewOnFloppy'); //There is a review on the floppy disk already. Ludwig first.
		return;
	}

	const count = g.flag('reviews') || 0,
		game = games[count % games.length];

	await g.say(game.title);
	await g.say(game.riddle);
	if (await g.choose(game.answers, { shuffle: true }) !== game.right) {
		await g.say('house.gameOverNobodyWillRead'); //Game over. Nobody will read a review of a game I couldn't finish.
		return;
	}

	g.sound('fanfare');
	await g.say('house.finishedNowReviewLong'); //Finished! Now the review: "Long, but at least it ends."
	g.sound('floppyDrive');
	await g.narrate('house.marinelSavesReviewOnFloppy'); //Marinel saves the review on the floppy disk.
	g.setFlag('reviews', count + 1);
	g.setFlag('reviewReady');
}

//flying Zephyr 3.0 to the end, the proof Bob wants; the end shows the password for the registration card
async function flyZephyr(g) {
	if (g.flag('zephyrDone')) {
		await g.say('house.iFinishedZephyr30'); //I finished Zephyr 3.0 already. The password at the end was CONTRAIL.
		return;
	}

	await g.say('house.zephyr30PreviousAgents'); //Zephyr 3.0. The previous agent's save: mission one, crashed into a hangar.
	//beside the monitor, so that the flight can be seen
	await g.walk(158, 131);
	g.player.dir = 'W';
	g.pose('pilots');
	flightPart = 'missions';
	flight.start(g);
	g.sound('flyingGame');
	await g.narrate('house.marinelFliesMissionAfterMission', 4000); //Marinel flies mission after mission, until the last one.
	flightPart = 'landing';
	flight.start(g);
	await g.say('house.lastMissionFuelLowCrosswind'); //The last mission. Fuel low, a crosswind, the runway ahead. The manual says: "Always land..."
	if (await g.choose(['house.withWindBehindYou', 'house.intoWind', 'house.onHangarLikePreviousAgent'], { shuffle: true }) !== 1) { //...with the wind behind you, for speed." | ...into the wind." | ...on the hangar, like the previous agent."
		flightPart = 'crash';
		flight.start(g);
		g.sound('crash');
		await g.wait(900);
		g.pose(null);
		await g.say('house.crashedPreviousAgent'); //Crashed. The previous agent and I have that in common now.
		flight.stop();
		return;
	}

	flightPart = 'credits';
	flight.start(g);
	g.pose(null);
	g.sound('fanfare');
	await g.narrate('house.endCreditsRollThenPassword', 4000); //The end credits roll. Then a password: CONTRAIL.
	await g.say('house.onlyOnePilotInThousand'); //Only one pilot in a thousand sees this. Now I'm one of them.
	flight.stop();
	g.setFlag('zephyrDone');
}

//a new morning in Act 2; the invitation arrives the morning after the card was posted
//the Richard John Night Show: Olda's address is hidden in the dedications for the Score staff. It repeats every night.
async function nightShow(g) {
	g.setFlag('night');
	await g.cutscene(async () => {
		g.sound('crackle');
		await g.narrate('house.midnightMarinelSwitchesOnReceiver'); //Midnight. Marinel switches on the receiver.
		await g.say('radio', [
			'house.goodEveningNightOwls', //Good evening, night owls, and good morning, insomniacs.
			'house.thisIsRj99Richard', //This is RJ-99, the Richard John Night Show, on a frequency nobody gave us.
			'house.tonightsDedicationsAsAlways', //Tonight's dedications, as always, for those who know who they are.
			'house.firstForJarmilaInKladno', //First, for Jarmila in Kladno, from somebody still waiting by the phone. Jarmila, the phone works.
			'house.ringMeNeverByWet' //"Ring Me Never", by the Wet Pavements.
		]);
		g.sound('songBad');
		await g.narrate('house.songPlaysItIsNot'); //A song plays. It is not good.
		await g.say('radio', [
			'house.nextFromFriendWhoLives', //Next, from a friend who lives up high and keeps cool.
			'house.forOurFriendAtEnd', //"For our friend at the end of the green line, and not the end where Irena lives."
			'house.lastStopBySignalBox' //"Last Stop", by Signal Box.
		]);
		g.sound('songSynthesiser');
		await g.narrate('house.somethingWithLotOfSynthesiser'); //Something with a lot of synthesiser plays.
		await g.say('radio', [
			'house.requestInFormOfOrders', //A request in the form of orders, from a captain who did not give his name.
			'house.andForBossWhoSits', //"And for the boss, who sits in meetings until six and only then gets to do any real work. Hang in there. Over."
			'house.overtimeByPunchClocks' //"Overtime", by the Punch Clocks.
		]);
		g.sound('songTimeClock');
		await g.narrate('house.songWithTimeClock'); //A song with a time clock in the rhythm section plays.
		await g.say('radio', [
			'house.andRequestFromUnderVysehrad', //And a request from under Vyšehrad, with a bill: the next one will cost us a bar of gold. This one is a free sample.
			'house.nothingThisWeek', //Nothing this week from our friend with the joystick. Andrew, if you can hear this... No. You can't.
			'house.thatsAllForTonightSleep' //That's all for tonight. Sleep well, and tell nobody where you heard it.
		]);
		g.sound('static');
		await g.narrate('house.static'); //Static.
		if (!g.flag('radioDone')) {
			await g.say([
				'house.endOfGreenLine', //The end of the green line, and not the end where Irena lives. Irena lives at Skalka. The other end is Dejvická.
				'house.andBossInMeetingsUntil', //And a boss in meetings until six, who only then gets to do any real work. A businessman by day...
				'house.oldaIsInDejviceAfter' //Olda is in Dejvice. After six.
			]);
		}
	});
	g.setFlag('radioDone');
	g.setFlag('night', false);
}

async function wakeUpAgain(g) {
	await g.narrate('house.nextMorning'); //The next morning.
	const news = marketNews(g);
	if (news)
		await g.narrate(news);

	if (!g.flag('cardPosted') || g.flag('invitationArrived'))
		return;

	g.setFlag('invitationArrived');
	g.sound('letterbox');
	await g.narrate('house.somethingDropsThroughLetterSlot'); //Something drops through the letter slot.
}

//the fridge holds the empty bottle, and freezes a tray of water overnight
async function openFridge(g) {
	const frozenOn = g.flag('trayInFridge');
	if (frozenOn !== undefined && frozenOn !== false) {
		if ((g.flag('days') || 0) <= frozenOn) {
			await g.say('house.stillWaterIceTakesNight'); //Still water. Ice takes a night.
			return;
		}

		g.setFlag('trayInFridge', false);
		g.give('iceCubes');
		await g.say('house.frozenHardWholeTray'); //Frozen hard. A whole tray of ice cubes.
		return;
	}

	if (!g.flag('act2') || g.flag('tookBottle')) {
		await g.say('house.emptyApartFromLight'); //Empty, apart from a light that works.
		return;
	}

	g.setFlag('tookBottle');
	g.give('bottle');
	await g.say('house.emptyBottleKeptColdOnly'); //An empty bottle, kept cold. The only thing in here.
}

async function freezeTray(g) {
	g.take('waterTray');
	g.setFlag('trayInFridge', g.flag('days') || 0);
	await g.say('house.inItGoesIceTakes'); //In it goes. Ice takes a night.
}

//the pillow rustles because the previous agent kept his savings in it; Marinel rips it open only once Uvula wants gold
async function ripPillow(g) {
	if (g.flag('rippedPillow')) {
		await g.say('house.onlyFeathersLeftAndFew'); //Only feathers left. And a few more on me.
		return;
	}

	if (!g.flag('uvulaWantsGold')) {
		await g.say('house.somethingInItRustlesPrevious'); //Something in it rustles. The previous agent's business, not mine. For now.
		return;
	}

	g.pose('rips');
	g.sound('rip');
	await g.wait(700);
	g.setFlag('rippedPillow');
	burst.start(g);
	await g.wait(1100);
	g.pose('fansNotes');
	await g.wait(700);
	await g.say('house.previousAgentsSavingsNotEnough'); //The previous agent's savings. Not enough for a pile of gold. Unless it grows.
	g.pose(null);
	g.give('savings');
}

//the morning after the Pirate's arrest, the start of Act 2
async function wakeUp(g) {
	await g.cutscene(async () => {
		await g.narrate('house.pragueNextMorning'); //Prague, the next morning.
		await g.say('house.oneLetterHowHardCan'); //One letter. How hard can it be?
	});
	g.setFlag('woke');
}

async function callHotline(g) {
	const places = booths.filter(booth => g.state.visited[booth.room] && !(booth.brno && g.flag('act2')));
	if (!places.length) {
		await g.say('house.hotlineOnlyConnectsToBooths'); //The hotline only connects to the booths of places I have been to. So far, none.
		return;
	}

	const choice = await g.choose([...places.map(booth => booth.name), 'house.hangUp']); //Hang up.
	g.sound(choice < places.length ? 'dial' : 'hangUp');
	if (choice < places.length)
		await g.goTo(places[choice].room, 'booth');
}

function paintCassettes(context, time, g) {
	const spines = ['#e0c040', '#c04040', '#3a3a3a', '#4080c0', '#d0d0c0', '#40a060'];
	paintOn(context, leftWall, 0.19, 0.245, 0.42, 0.66, '#5a3a20');
	for (let row = 0; row < 6; row++) {
		const up = 0.645 - row * 0.037;
		paintOn(context, leftWall, 0.195, 0.24, up - 0.026, up, row === 0 && g.flag('tookCassette') ? '#2a1a0c' : spines[row]);
	}
}

//Marinel under the blanket, with his head on the pillow; the blanket rises and falls, and a Z leaves him now and then
function paintSleeper(context, time) {
	const breath = Math.sin(time / 900) * 0.9,
		//the ridge of the blanket over him, from his shoulders to his feet, and its edges on the bed
		ridge = [[0.35, 2], [0.4, 5.4 + breath], [0.47, 4.8 + breath * 0.6], [0.55, 3.4], [0.6, 5], [0.63, 1.4]],
		edge = right => ridge.map(([out]) => [right, bed.top, out]),
		top = ridge.map(([out, high]) => [109, bed.top - high, out]),
		[headX, headY] = project(109, pillow.top - 1.6, 0.31).map(Math.round);

	polygon(context, corners(...edge(101), ...top.toReversed()), '#cc6a5e');
	polygon(context, corners(...top, ...edge(119).toReversed()), '#94383a');
	track(context, top.map(([x, y, out]) => project(x, y, out)), '#e08a78', 1);
	polygon(context, corners([102, bed.top - 1, 0.345], [109, bed.top - 3.4, 0.345], [118, bed.top - 1, 0.345], [118, bed.top - 1, 0.375],
		[109, bed.top - 5 - breath, 0.385], [102, bed.top - 1, 0.375]), '#f4ead8');

	ellipse(context, headX - 1, headY - 1, 6, 5, '#4a2c14');
	ellipse(context, headX, headY + 1, 5, 4, '#e0a878');
	rect(context, headX - 4, headY - 3, 7, 2, '#4a2c14');
	rect(context, headX - 3, headY + 1, 2, 1, '#3a2010');
	rect(context, headX + 1, headY + 1, 2, 1, '#3a2010');
	rect(context, headX - 1, headY + 3, 2, 1, breath > 0 ? '#7a3a2a' : '#b87a58');

	for (let letter = 0; letter < 2; letter++) {
		const risen = (time / 2600 + letter / 2) % 1,
			size = 2 + Math.round(risen * 3),
			x = Math.round(headX + 6 + risen * 12 + Math.sin(risen * 8) * 2),
			y = Math.round(headY - 7 - risen * 24),
			color = fade('#f0f0ff', Math.min(1, (1 - risen) * 2));

		rect(context, x, y, size + 1, 1, color);
		rect(context, x, y + size, size + 1, 1, color);
		for (let step = 1; step < size; step++)
			rect(context, x + size - step, y + step, 1, 1, color);
	}
}

//the tear in the pillow, with the feathers that stayed
function paintTear(context) {
	polygon(context, corners([102, 97, 0.29], [106, 97, 0.275], [111, 97, 0.29], [116, 97, 0.28], [112, 97, 0.31], [106, 97, 0.32]), '#8a7a68');
	for (const [x, out, color] of [[104, 0.31, '#ffffff'], [109, 0.28, '#ffffff'], [113, 0.32, '#e8e8f0'], [118, 0.37, '#ffffff'],
		[107, 0.39, '#e8e8f0']])
		rect(context, ...project(x, x > 116 || out > 0.35 ? bed.top - 1 : 96, out).map(Math.round), 3, 1, color);
}

//what was in the pillow: feathers that shoot up and swing down again, and banknotes among them
function paintBurst(context, since) {
	const random = seeded(23),
		[startX, startY] = project(109, 96, 0.3);

	for (let piece = 0; piece < 40; piece++) {
		const isNote = piece % 5 === 0,
			age = Math.min(1, since / (burstTime * (0.65 + random() * 0.35))),
			aside = (random() - 0.4) * 76,
			high = 16 + random() * 34,
			foot = 18 + random() * 26,
			rise = Math.min(1, age * 4),
			drop = Math.max(0, (age - 0.25) / 0.75),
			swing = age * 12 + piece,
			x = Math.round(startX + aside * (rise * 0.5 + drop * 0.5) + Math.sin(swing) * 3 * drop),
			y = Math.round(startY - high * Math.sin(rise * Math.PI / 2) + (high + foot) * drop),
			alpha = Math.min(1, (1 - age) * 4);

		if (isNote) {
			rect(context, x, y, 5, Math.cos(swing) > 0 ? 3 : 2, fade('#7aac88', alpha));
			rect(context, x + 2, y, 1, 2, fade('#2e5a3e', alpha));
		}
		else {
			rect(context, x, y, 3, 1, fade('#ffffff', alpha));
			rect(context, x + (Math.cos(swing) > 0 ? 2 : 0), y - 1, 2, 1, fade('#dce4f0', alpha));
		}
	}
}

//Zephyr on the monitor
function paintFlight(context, since) {
	const [left, top] = project(128, 76, 0.055).map(Math.round),
		[right, low] = project(142, 87, 0.055).map(Math.round),
		wide = right - left,
		high = low - top,
		//the ground up to a horizon that tilts by so many pixels
		horizon = (y, tilt, sky, ground) => {
			rect(context, left, top, wide, high, sky);
			polygon(context, [left - 2, top + y - tilt, right + 2, top + y + tilt, right + 2, low + 9, left - 2, low + 9], ground);
		};

	clipped(context, [[left, top, wide, high]], () => {
		if (flightPart === 'missions') {
			const places = [['#4890e0', '#3a8a40'], ['#f0a060', '#8a5a30'], ['#101840', '#283858'], ['#78b8f0', '#e8e8f0']],
				[sky, ground] = places[Math.floor(since / 1000) % places.length],
				hit = since % 1000 > 720,
				enemy = left + 3 + Math.floor(since % 1000 / 90);

			horizon(7, Math.sin(since / 330) * 4, sky, ground);
			rect(context, enemy, top + 3, hit ? 3 : 2, hit ? 3 : 1, hit ? '#fff0a0' : '#202020');
			rect(context, left + (wide >> 1), top + 5, 1, 3, '#60ff60');
			rect(context, left + (wide >> 1) - 1, top + 6, 3, 1, '#60ff60');
		}
		else if (flightPart === 'landing') {
			const near = Math.min(1, since / 9000),
				middle = left + wide / 2 + Math.sin(since / 500) * 1.6;

			horizon(5 - near, Math.sin(since / 700) * 1.6, '#8a98b0', '#4a6a40');
			polygon(context, [middle - 0.6 - near, top + 5, middle + 0.6 + near, top + 5, middle + 2 + near * 5, low + 1,
				middle - 2 - near * 5, low + 1], '#50505a');
			rect(context, Math.round(middle), top + 7, 1, 2, '#f0f0f0');
			rect(context, Math.round(middle), top + 10, 1, 2, '#f0f0f0');
			if (since % 600 < 300)
				rect(context, left + 1, top + 1, 2, 2, '#ff3020');
		}
		else if (flightPart === 'crash') {
			rect(context, left, top, wide, high, since < 160 ? '#ffffff' : since < 1000 ? '#e05018' : '#200808');
			if (since < 1000)
				ellipse(context, left + (wide >> 1), top + 7, 2 + Math.round(since / 220), 2 + Math.round(since / 300), '#ffd860');
			else
				track(context, [[left + 3, top + 6], [left + 6, top + 4], [left + 8, top + 7], [left + 11, top + 5]], '#c02020', 1);
		}
		else {
			rect(context, left, top, wide, high, '#080818');
			for (let line = 0; line < 9; line++) {
				const y = Math.round(low + line * 3 - since / 90);
				rect(context, left + 4 - line % 3, y, 7 + line % 3 * 2, 1, line % 3 ? '#a8b0c8' : '#f0d060');
			}
			if (since > 3400 && since % 700 < 500)
				rect(context, left + 2, top + 5, wide - 4, 2, '#60ff80');
		}
	});

	glow(context, (left + right) >> 1, (top + low) >> 1, 17, 14, flightPart === 'crash' && since < 1000 ? '#f08030' : '#80c0f0', 0.3);
}

//what moves in the room: the tap drips, the bulb sways on its cord, the cursor blinks, the mouse looks out of its hole
//now and then and dust drifts in the light of the window
function paintLife(context, time) {
	const sway = Math.round(Math.sin(time / 900) * 2),
		[holeX, holeY] = hole,
		[screenX, screenY] = project(130, 79, monitor.to),
		drop = time % 1800 / 1800,
		random = seeded(11);

	polygon(context, [192, 0, 193, 0, 193 + sway, 38, 192 + sway, 38], '#2a2a2a');
	rect(context, 191 + sway, 38, 3, 2, '#6a5a3a');
	ellipse(context, 192 + sway, 42, 2, 3, '#fff0a0');
	if (drop < 0.35)
		rect(context, 95, Math.round(89 + drop * 18), 1, 2, '#b8d8f0');

	rect(context, Math.round(screenX), Math.round(screenY), 2, 1, '#40e060');
	if (Math.floor(time / 500) % 2)
		rect(context, Math.round(screenX) + 4, Math.round(screenY) - 1, 2, 3, '#40e060');

	if (time % 9000 < 1600) {
		rect(context, holeX - 1, holeY - 3, 3, 3, '#8a8a8a');
		rect(context, holeX, holeY - 4, 1, 1, '#a89090');
		rect(context, holeX + 1, holeY - 3, 1, 1, '#101010');
	}

	for (let mote = 0; mote < 10; mote++) {
		const x = 50 + random() * 90 + Math.sin(time / 2000 + mote) * 3,
			y = 55 + (random() * 95 + time / 250) % 95;

		rect(context, Math.round(x), Math.round(y), 1, 1, '#f0e8c080');
	}
}

//the screen corners of points in the room, each given as [x, y, out] (see project), as one flat list for a polygon
function corners(...points) {
	return points.flatMap(([x, y, out]) => project(x, y, out));
}

//a rectangle facing the camera, so far out of the back wall
function onFace(out, left, right, top, bottom) {
	return corners([left, top, out], [right, top, out], [right, bottom, out], [left, bottom, out]);
}

//a rectangle on a plane running towards the camera, such as the left wall or the side of a box, at x on the back wall
function onSide(x, from, to, top, bottom) {
	return corners([x, top, from], [x, top, to], [x, bottom, to], [x, bottom, from]);
}

//a rectangle on the floor
function onFloor(left, right, from, to) {
	return corners([left, floorY, from], [right, floorY, from], [right, floorY, to], [left, floorY, to]);
}

function paintFace(context, out, left, right, top, bottom, color) {
	polygon(context, onFace(out, left, right, top, bottom), color);
}

//a box of the room: its side turned towards the middle of the picture, its top below the eye or its bottom above it, and its front
function paintBlock(context, { left, right, top, bottom, from, to }, { front, side, lid }) {
	const edge = right < eye[0] ? right : left,
		level = top > eye[1] ? top : bottom;

	if (right < eye[0] || left > eye[0])
		polygon(context, onSide(edge, from, to, top, bottom), side);

	if (top > eye[1] || bottom < eye[1])
		polygon(context, corners([left, level, from], [right, level, from], [right, level, to], [left, level, to]), lid);

	if (front)
		paintFace(context, to, left, right, top, bottom, front);
}

//the rectangle of the screen that a box takes up, for a hotspot
function blockArea({ left, right, top, bottom, from, to }) {
	const points = corners([left, top, from], [right, top, from], [left, bottom, from], [right, bottom, from],
			[left, top, to], [right, top, to], [left, bottom, to], [right, bottom, to]),
		xs = points.filter((_, i) => i % 2 === 0),
		ys = points.filter((_, i) => i % 2 === 1),
		x = Math.max(0, Math.round(Math.min(...xs))),
		y = Math.max(0, Math.round(Math.min(...ys)));

	return { x, y, width: Math.min(320, Math.round(Math.max(...xs))) - x, height: Math.min(200, Math.round(Math.max(...ys))) - y };
}

//an end of the iron bed: two posts and the rails between them, so far out of the back wall
function paintBedEnd(context, out, top) {
	for (const x of [leftX + 1, bed.right - 2])
		paintFace(context, out, x, x + 2, top, floorY, '#3a3a40');

	for (const y of [top + 2, top + 8])
		paintFace(context, out, leftX + 1, bed.right, y, y + 1.5, '#3a3a40');

	paintFace(context, out, bed.right - 2, bed.right, top - 2, top, '#c8a848');
}

//the late afternoon sun comes in through the window in the left wall: it lights a slanting shaft of dust down to the bed and the floor,
//warms the back wall by the window and the front of what stands there, and leaves the near end of the left wall, the right wall and the
//sides of things turned away from it in shadow
function paintBackground(context, width, height) {
	//the ceiling, dark towards the camera, and its beams
	rect(context, 0, 0, width, height, '#6a5c4a');
	paintShaded(context, [0, 0, width, 0, ...rightWall(1 / 3, 1), ...backWall(1, 1), ...backWall(0, 1), ...leftWall(1, 1)],
		['#140e0a', '#2a2018', '#4a3c2e'], 12);

	for (const x of [116, 154, 192, 230, 268])
		paintBlock(context, { left: x - 3, right: x + 3, top: ceilingY, bottom: ceilingY + 4, from: 0, to: 2.8 }, { side: '#241a12', lid: '#3a2c1e' });

	//the walls in their faded striped wallpaper, the back wall warm in the light of the window
	paintShaded(context, outline(backWall, 0, 1, 0, 1), ['#c8a47a', '#b08e68', '#8a6e50', '#6a543c'], 16, true);
	paintShaded(context, outline(leftWall, 1, 0, 0, 1), ['#241a12', '#4a3a2a', '#6e5a44', '#8a7254'], 16, true);
	paintShaded(context, outline(rightWall, 0, 1 / 3, 0, 1), ['#6a543e', '#4a3a2a'], 8, true);
	for (const wall of [leftWall, backWall, rightWall]) {
		for (let band = 0; band < 4; band++)
			paintOn(context, wall, 0, 1, 0.8 + band * 0.05, 1, fade('#1a1008', 0.08));

		paintOn(context, wall, 0, 1, 0, 0.05, '#3e2a1c');
		paintOn(context, wall, 0, 1, 0.045, 0.05, '#7a5a40');
	}

	for (let stripe = 1; stripe < 16; stripe++) {
		const along = stripe / 16,
			depth = stripe * 0.035 / (1 - stripe * 0.035), //the stripes of the left wall are as far apart, so closer together far away
			up = stripe % 2 ? 0.3 : 0.42;

		paintOn(context, backWall, along, along + 0.005, 0.05, 0.8, fade('#2a1a0c', 0.16));
		paintOn(context, leftWall, depth, depth + 0.006, 0.05, 0.8, fade('#2a1a0c', 0.2));
		for (const high of [up, up + 0.25]) {
			const [x, y] = backWall(along - 1 / 32, high),
				[sideX, sideY] = leftWall(depth - 0.015, high);

			rect(context, Math.round(x), Math.round(y), 1, 2, fade('#f0d8a8', 0.3));
			rect(context, Math.round(sideX), Math.round(sideY), 1, 2, fade('#f0d8a8', 0.15));
		}
	}

	//the stain where water came through, and the light of the window and of the bulb on the walls
	ellipse(context, 252, 34, 12, 5, fade('#4a3820', 0.25));
	ellipse(context, 255, 37, 6, 4, fade('#4a3820', 0.25));
	rect(context, 256, 41, 1, 10, fade('#4a3820', 0.35));
	glow(context, 116, 72, 44, 40, '#f8dca8', 0.5);
	glow(context, 192, 42, 34, 26, '#f8e8b8', 0.4);

	//the worn parquet, its boards running towards the camera, darker there, and the threadbare rug
	paintShaded(context, [...leftWall(1), ...leftWall(0), ...backWall(1), ...rightWall(1 / 3), width, height, 0, height],
		['#8a6644', '#74522f', '#523620', '#2a1a10'], 24);

	for (let x = leftX + 12; x < rightX; x += 12)
		polygon(context, corners([x, floorY, 0], [x + 1, floorY, 0], [x + 1, floorY, 1.2], [x, floorY, 1.2]), fade('#1e1008', 0.3));

	for (const [row, out] of [0.07, 0.16, 0.27, 0.4, 0.55, 0.73, 0.95].entries()) {
		for (let x = leftX + (row % 2 ? 12 : 0); x < rightX; x += 24)
			polygon(context, onFloor(x, x + 12, out, out + 0.008), fade('#1e1008', 0.3));
	}

	polygon(context, onFloor(140, 236, 0.24, 0.5), '#4e2222');
	paintShaded(context, onFloor(144, 232, 0.25, 0.49), ['#7a3e32', '#8a4a3c', '#74382e'], 12);
	polygon(context, onFloor(170, 206, 0.31, 0.43), '#5a2824');
	polygon(context, onFloor(174, 202, 0.33, 0.41), fade('#a06050', 0.3));

	//the door to the stairs in the right wall, a mat in front of it
	paintOn(context, rightWall, 0.03, 0.25, 0, 0.74, '#2a1a0e');
	paintShaded(context, outline(rightWall, 0.045, 0.235, 0, 0.7), ['#6a4a2c', '#3e2a18'], 8, true);
	for (const [from, to] of [[0.07, 0.13], [0.16, 0.21]]) {
		paintOn(context, rightWall, from, to, 0.38, 0.62, fade('#1a0c04', 0.35));
		paintOn(context, rightWall, from, to, 0.08, 0.32, fade('#1a0c04', 0.35));
	}

	paintOn(context, rightWall, 0.1, 0.16, 0.34, 0.355, '#1a1008');
	paintOn(context, rightWall, 0.2, 0.212, 0.32, 0.35, '#c8a848');
	paintOn(context, rightWall, 0.045, 0.055, 0, 0.7, fade('#f8d8a0', 0.25));
	polygon(context, onFloor(266, 286, 0.05, 0.23), '#4a3424');

	//above the desk a calendar, and the cellar door with its iron bands and bolt, light coming from under it
	paintFace(context, 0, 136, 152, 42, 62, '#e8e0d0');
	paintFace(context, 0, 136, 152, 42, 47, '#c04040');
	for (let y = 50; y < 61; y += 3)
		paintFace(context, 0, 138, 150, y, y + 1, fade('#5a5040', 0.4));

	paintFace(context, 0, 198, 230, 55, floorY, '#2e1c0e');
	paintShaded(context, onFace(0, 200, 228, 57, floorY), ['#664626', '#5e3e22', '#4a3018'], 10, true);
	for (const x of [207, 214, 221])
		paintFace(context, 0, x, x + 1, 57, floorY, fade('#1a0c04', 0.4));

	for (const y of [66, 104]) {
		paintFace(context, 0, 200, 228, y, y + 3, '#2e2e34');
		paintFace(context, 0, 200, 228, y + 2, y + 3, '#5a5a62');
	}

	paintFace(context, 0, 212, 224, 86, 88, '#7a7a82');
	paintFace(context, 0, 216, 217, 84, 90, '#7a7a82');
	paintFace(context, 0, 222, 224, 79, 83, '#b09040');
	paintFace(context, 0, 200, 228, floorY - 1, floorY, '#f8e0a0');
	glow(context, 214, 118, 18, 5, '#f0c870', 0.7);

	//the mouse hole gnawed into the skirting board
	rect(context, hole[0] - 3, hole[1] - 5, 7, 5, '#140c06');
	rect(context, hole[0] - 2, hole[1] - 6, 5, 1, '#140c06');

	//the red hotline telephone on a little cabinet, its side towards the window lit, under a picture of Prague
	paintFace(context, 0, 247, 269, 50, 68, '#3a2414');
	paintShaded(context, onFace(0, 249, 267, 52, 66), ['#a8b8c8', '#d8c8a8'], 6);
	polygon(context, [249, 66, 249, 61, 253, 59, 255, 56, 257, 59, 261, 58, 264, 61, 267, 60, 267, 66], '#5a5a6a');
	polygon(context, [272, 96, 277, 98, 277, floorY, 272, floorY], fade('#1a1008', 0.3));
	paintBlock(context, table, { front: '#6a4a2e', side: '#9a7450', lid: '#8a6644' });
	paintFace(context, table.to, 247, 269, 98, 104, '#5a3e24');
	paintFace(context, table.to, 256, 260, 100, 101, '#c8a848');
	paintBlock(context, phone, { front: '#b02420', side: '#d84a3a', lid: '#c83a30' });
	paintBlock(context, { left: 250, right: 266, top: 87, bottom: 89, from: 0.025, to: 0.045 }, { front: '#7a1410', side: '#a02018', lid: '#9a1c16' });
	paintFace(context, phone.to, 256, 260, 90, 93, '#e8dcc8');
	paintFace(context, phone.to, 257, 259, 91, 92, '#3a3a3a');
	polygon(context, corners([264, 92, 0.04], [267, 96, 0.06], [266, 100, 0.08], [265, 100, 0.08], [266, 96, 0.06], [263, 92, 0.04]), '#5a1410');

	//the old fridge, lit from the window, with its chrome handles and magnets on the door, and its shadow on the wall
	polygon(context, [188, 70, 196, 72, 196, floorY, 188, floorY], fade('#1a1008', 0.3));
	paintBlock(context, fridge, { front: '#ece8dc', side: '#8a867c', lid: '#fffcf0' });
	paintFace(context, fridge.to, 164, 188, 84, 85, '#9a9890');
	paintFace(context, fridge.to, 164, 188, 112, floorY, '#6a6864');
	paintFace(context, fridge.to, 164, 165, 67, 112, '#fffcf0');
	paintFace(context, fridge.to, 183, 185, 72, 82, '#a0a0aa');
	paintFace(context, fridge.to, 183, 185, 88, 100, '#a0a0aa');
	paintFace(context, fridge.to, 168, 172, 74, 76, '#c02020');
	paintFace(context, fridge.to, 172, 174, 92, 95, '#e0c040');
	paintFace(context, fridge.to, 176, 178, 98, 101, '#40a060');
	paintFace(context, fridge.to, 169, 171, 104, 107, '#c04040');

	//the desk with the computer, its keyboard and the lamp, and the swivel chair pushed under it
	paintBlock(context, desk, { front: '#7a5634', side: '#3e2a18', lid: '#9a7450' });
	paintFace(context, desk.to, 146, 158, 99, 107, '#5e4226');
	paintFace(context, desk.to, 146, 158, 108, 116, '#5e4226');
	paintFace(context, desk.to, 151, 153, 102, 103, '#c8a848');
	paintFace(context, desk.to, 151, 153, 111, 112, '#c8a848');
	paintFace(context, desk.to, 112, 113, 95, floorY, fade('#f8d8a0', 0.4));
	glow(context, ...project(135, 82, 0.06).map(Math.round), 18, 14, '#80d0b0', 0.35);
	paintBlock(context, { left: 124, right: 146, top: 89, bottom: 95, from: 0.01, to: 0.06 }, { front: '#c0b8a6', side: '#7a7466', lid: '#d8d0bc' });
	paintFace(context, 0.06, 128, 134, 91, 92, '#3a3a3a');
	paintFace(context, 0.06, 140, 141, 91, 92, '#40c040');
	paintBlock(context, { left: 126, right: 144, top: 74, bottom: 89, from: 0.015, to: 0.055 }, { front: '#c8c0ae', side: '#7a7466', lid: '#d8d0bc' });
	paintShaded(context, onFace(0.055, 128, 142, 76, 87), ['#163040', '#0c1a28'], 6);
	polygon(context, corners([126, 95, 0.075], [144, 95, 0.075], [144, 95, 0.1], [126, 95, 0.1]), '#d0c8b4');
	rect(context, mug[0] - 1, mug[1], 7, 5, '#4a6a8a');
	rect(context, mug[0] - 1, mug[1], 1, 5, '#7a9aba');
	glow(context, 152, 95, 12, 5, '#fff0b0', 0.8);
	rect(context, 152, 96, 5, 1, '#2a2a2a');
	rect(context, 154, 88, 1, 8, '#2a2a2a');
	polygon(context, [149, 88, 155, 85, 158, 88, 151, 91], '#3a6a4a');
	rect(context, 150, 91, 2, 1, '#fff0a0');
	paintBlock(context, { left: 128, right: 142, top: 102, bottom: 104, from: 0.13, to: 0.19 }, { front: '#2e2e38', side: '#22222a', lid: '#4a4a58' });
	paintFace(context, 0.16, 134, 136, 104, 113, '#3a3a40');
	paintFace(context, 0.16, 128, 142, 113, 114, '#1e1e22');
	paintBlock(context, { left: 128, right: 142, top: 86, bottom: 101, from: 0.19, to: 0.2 }, { front: '#3a3a46', side: '#22222a', lid: '#5a5a68' });
	paintFace(context, 0.2, 128, 129, 86, 101, '#6a6a74');

	//on the left wall the sink with its tap under a mirror and a shelf
	paintOn(context, leftWall, 0.04, 0.12, 0.46, 0.7, '#4a3424');
	paintShaded(context, outline(leftWall, 0.05, 0.11, 0.48, 0.68), ['#d8dcd0', '#98aeb4', '#6a8088'], 8, true);
	paintOn(context, leftWall, 0.04, 0.12, 0.42, 0.44, '#5a3e22');
	paintBlock(context, sink, { front: '#d8d4c8', side: '#8a8884', lid: '#e8e4d8' });
	ellipse(context, ...project(103, 92, 0.08).map(Math.round), 5, 1, '#6a6a70');
	rect(context, 88, 85, 2, 8, '#9a9aa2');
	rect(context, 88, 85, 8, 2, '#b8b8c0');

	//the window on the roofs of Prague behind net curtains, with a radiator under it in the shadow of the sill
	paintOn(context, leftWall, 0.3, 0.57, 0.3, 0.8, '#c8baa0');
	paintShaded(context, outline(leftWall, 0.32, 0.55, 0.32, 0.78), ['#a4c0dc', '#d4dcdc', '#f8e8c0'], 12);
	paintShaded(context, outline(leftWall, 0.32, 0.55, 0.32, 0.42), ['#c87048', '#a05232'], 6);
	paintOn(context, leftWall, 0.425, 0.44, 0.32, 0.78, '#d8ccb4');
	paintOn(context, leftWall, 0.32, 0.55, 0.6, 0.615, '#d8ccb4');
	paintOn(context, leftWall, 0.32, 0.36, 0.32, 0.78, fade('#fff8e8', 0.5));
	paintOn(context, leftWall, 0.51, 0.55, 0.32, 0.78, fade('#fff8e8', 0.5));
	paintOn(context, leftWall, 0.32, 0.55, 0.73, 0.78, fade('#fff8e8', 0.5));
	paintOn(context, leftWall, 0.3, 0.57, 0.29, 0.32, '#f0e0c0');
	paintOn(context, leftWall, 0.3, 0.57, 0.25, 0.29, fade('#1a1008', 0.3));
	paintShaded(context, outline(leftWall, 0.35, 0.52, 0.1, 0.25), ['#a8a294', '#7a7468', '#5a554c'], 8);
	for (let rib = 0.36; rib < 0.52; rib += 0.02)
		paintOn(context, leftWall, rib, rib + 0.006, 0.1, 0.25, fade('#2a2418', 0.4));

	//the iron bed with its blanket and the pillow in the sun, the crate with the alarm clock beyond it
	paintBedEnd(context, bed.from, 90);
	paintBlock(context, bed, { front: '#a84a42', side: '#5a2020', lid: '#c05a50' });
	polygon(context, corners([leftX, bed.top, 0.4], [bed.right, bed.top, 0.42], [bed.right, bed.top, 0.47], [leftX, bed.top, 0.45]), '#8a3030');
	paintBlock(context, pillow, { front: '#f0e6d0', side: '#b0a898', lid: '#fff4e0' });
	paintBedEnd(context, bed.to, 94);
	paintBlock(context, crate, { front: '#5a4228', side: '#3a2614', lid: '#7a5a36' });
	for (const y of [107, 111])
		paintFace(context, crate.to, leftX, crate.right, y, y + 1, fade('#2a1a0c', 0.5));

	paintBlock(context, { left: 99, right: 105, top: 98, bottom: 103, from: 0.76, to: 0.79 }, { front: '#c8c8c8', side: '#8a8a8a', lid: '#e0e0e0' });
	paintFace(context, 0.79, 101, 103, 99, 102, '#f0f0e0');

	//the sunlight through the window, on the bed and the floor
	glow(context, 118, 148, 40, 10, '#f8d098', 0.7);
	polygon(context, onFloor(122, 160, 0.34, 0.56), fade('#f8d8a0', 0.22));
	polygon(context, corners([100, bed.top, 0.4], [bed.right, bed.top, 0.4], [bed.right, bed.top, 0.58], [100, bed.top, 0.58]), fade('#f8e0b0', 0.25));
	polygon(context, [...leftWall(0.32, 0.78), ...leftWall(0.55, 0.78), ...leftWall(0.55, 0.32), ...project(122, floorY, 0.56),
		...project(160, floorY, 0.56), ...project(160, floorY, 0.34)], fade('#f8e0a8', 0.1));

	//the wardrobe by the camera, in shadow but for its top, with a mirror in one door and the other ajar
	paintBlock(context, wardrobe, { front: '#1e140c', side: '#3a2616', lid: '#5a3e26' });
	paintShaded(context, onSide(wardrobe.right, 0.95, 1.07, 64, 108), ['#5a6e76', '#3e4c54', '#2a343a'], 10, true);
	polygon(context, onSide(wardrobe.right, 0.96, 0.97, 66, 106), fade('#e0ecec', 0.3));
	polygon(context, onSide(wardrobe.right, 1.09, 1.105, 60, 114), '#0e0804');
	polygon(context, onSide(wardrobe.right, 1.12, 1.135, 84, 88), '#b09040');
	polygon(context, onSide(wardrobe.right, 0.9, 1.3, wardrobe.top, wardrobe.top + 1.5), fade('#f8d8a0', 0.3));
	paintBlock(context, { left: leftX, right: 117, top: 54, bottom: 58, from: 0.88, to: 1.32 }, { front: '#2a1a0e', side: '#4a3020', lid: '#6a4a30' });
	finish(context, width, height, { light: '#f8dca8', shade: '#1c1418', tone: 0.2, vignette: 0.45, colors: 192 });
}
