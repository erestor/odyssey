import { createSurface } from '../../engine/canvas.js';
import { ellipse, fade, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { nextIdleAction } from '../../engine/rules.js';
import { readLetter } from '../items.js';
import { paintCompass, paintHill, paintPaper, paintRoute, paintTown, progressAt, ride, rolledAt, setOut, spaced } from '../journey.js';
import { pointAt } from '../maps.js';
import { lettering } from '../view.js';

//The journey between Prague and Brno, as films show it: a red line creeps along the railway over an old map of the country,
//and the train rolls over the bottom of the map as in a double exposure.
//The map is true to scale, about a kilometre for each pixel, with 13.3 degrees east at its left edge and 50.42 degrees north at its top.
const prague = [81, 38],
	brno = [237, 137],
	//through Kolín, Pardubice, Česká Třebová and Blansko
	railway = [prague, [98, 34], [116, 38], [130, 32], [136, 43], [156, 44], [177, 42], [192, 50], [212, 51], [225, 58], [227, 74], [234, 88],
		[233, 103], [239, 118], [236, 128], brno],
	//the other lines, only printed on the map
	branches = [
		[[136, 43], [146, 56], [152, 74], [163, 90], [189, 95], [200, 114], [222, 119], [229, 131], brno],
		[prague, [88, 62], [96, 88], [97, 112], [90, 138], [84, 161]],
		[[225, 58], [246, 66], [262, 78], [282, 92]],
		[[177, 42], [181, 23]],
		[brno, [246, 158], [257, 191]],
		[prague, [66, 52], [44, 58], [22, 70], [-2, 76]],
		[prague, [76, 20], [80, -2]]
	],
	rivers = [
		[[73, 179], [84, 161], [81, 133], [66, 122], [62, 108], [72, 92], [74, 78], [80, 62], [79, 48], [82, 36], [78, 24], [84, 8], [79, -2]],
		[[182, -2], [181, 23], [177, 41], [147, 41], [136, 42], [130, 30], [122, 25], [97, 25], [84, 8]],
		[[189, 93], [163, 89], [144, 78], [126, 70], [114, 61], [96, 66], [80, 61]],
		[[254, 24], [260, 52], [264, 80], [282, 93], [292, 124], [297, 150], [274, 174], [260, 202]],
		[[200, 91], [208, 106], [223, 118], [234, 138], [236, 170]],
		[[150, 168], [174, 171], [197, 173], [236, 171], [257, 191]]
	],
	//the borders with Poland, with Slovakia and with Austria and Germany, from the left to the right or down
	north = [[207, -2], [212, 6], [222, 16], [243, 36], [256, 31], [264, 23], [260, 8], [272, -1], [290, 15], [314, 13], [322, 9]],
	east = [[322, 160], [307, 174], [292, 170], [279, 172], [268, 188], [260, 202]],
	south = [[-2, 152], [14, 163], [38, 183], [54, 202], [100, 202], [119, 184], [119, 160], [132, 157], [147, 161], [172, 173], [200, 185],
		[229, 179], [257, 190], [260, 202]],
	//ranges of hills: the middle, half the width and height, and how many hills
	hills = [[172, 102, 38, 22, 26], [24, 146, 26, 14, 16], [212, 26, 12, 14, 9], [292, 36, 24, 14, 16], [44, 82, 16, 12, 7], [310, 138, 9, 16, 7],
		[118, 134, 14, 16, 8]],
	//towns, each with the place of its name
	towns = [['Kolín', 136, 43, 106, 46], ['Pardubice', 177, 42, 156, 54], ['Hradec Kr.', 181, 23, 186, 20], ['Česká Třebová', 225, 58, 231, 54],
		['Havl. Brod', 163, 90, 168, 82], ['Jihlava', 164, 113, 169, 110], ['Tábor', 97, 112, 102, 109], ['Písek', 61, 123, 66, 120],
		['Olomouc', 282, 92, 271, 97], ['České Budějovice', 84, 161, 89, 156]];

//the strip the train rolls in, and the parts of the train: the places of the wheels are from the front of a carriage back
const strip = 142,
	stripTall = 58,
	railY = 50,
	engineLong = 62,
	coachLong = 82,
	coaches = 4;

const rideTime = 6000,
	letterTime = 14000,
	//a delayed train runs, brakes, stands and pulls out again
	runTime = 2600,
	brakeTime = 1200,
	standTime = 2500,
	restTime = 4000;

//how far a train that brakes or pulls out has got in a part of the time, both 0-1; at full speed it would get twice as far
const braking = part => part * (2 - part),
	pullingOut = part => part * part;

//why a train is late: how far from Prague it stops (0-1), and what is said when it stops, what Marinel thinks of it, and when it goes on
const delays = {
	field: {
		at: 0.54,
		lines: [
			'trainMap.trainStopsInMiddleOfField', //The train stops in the middle of a field.
			'trainMap.nobodyGotOnNobodyGotOff', //Nobody got on. Nobody got off. Even the field didn't move.
			'trainMap.fiftyMinutesLater' //Fifty minutes later...
		]
	},
	engine: {
		at: 0.266,
		lines: [
			'trainMap.kolinEngineIsTakenAway', //Kolín. The engine is taken away. Another one will come.
			'trainMap.theyDidntSayWhen', //They didn't say when. I noticed that they didn't say when.
			'trainMap.fortyMinutesLaterSameEngine' //Forty minutes later, the same engine comes back...
		]
	},
	connection: {
		at: 0.438,
		lines: [
			'trainMap.pardubiceTrainWaitsForConnection', //Pardubice. The train waits for a connection, which is late.
			'trainMap.somewhereAnotherTrainIsWaiting', //And somewhere another train is waiting for us.
			'trainMap.hourLaterConnectionArrives' //An hour later, the connection arrives. Nobody changes...
		]
	},
	loudspeaker: {
		at: 0.655,
		lines: [
			'trainMap.ceskaTrebovaLoudspeakerAnnounces', //Česká Třebová. The loudspeaker announces something important.
			'trainMap.iGotAttentionAndPlatform', //I got "attention" and "platform". And possibly "soup".
			'trainMap.halfAnHourLaterEverybody' //Half an hour later, everybody else seems to have understood...
		]
	},
	signal: {
		at: 0.35,
		lines: [
			'trainMap.redSignalManWhoTurns', //A red signal. The man who turns it green is having his lunch.
			'trainMap.twoCoursesByLookOfIt', //Two courses, by the look of it.
			'trainMap.afterDessertAndCoffee' //After the dessert and a coffee...
		]
	},
	cow: {
		at: 0.76,
		lines: [
			'trainMap.cowIsStandingOnLine', //A cow is standing on the line.
			'trainMap.idTryEverythingIHave', //I'd try everything I have on her, but the window doesn't open.
			'trainMap.cowHasFinishedEating' //The cow has finished eating. The train goes on...
		]
	},
	conductor: {
		at: 0.48,
		lines: [
			'trainMap.conductorAnnouncesDelay', //The conductor announces a delay of five minutes.
			'trainMap.fiveOfMyMinutes', //Five of my minutes, or five of the railway's?
			'trainMap.fiveRailwayMinutesLater' //Five railway minutes later...
		]
	},
	early: {
		at: 0.6,
		lines: [
			'trainMap.trainStopsItIsAhead', //The train stops. It is ahead of the timetable.
			'trainMap.thisHasNeverHappened', //This has never happened before. Nobody knows what to do.
			'trainMap.leadHasBeenLost' //The lead has been lost. The train may go on...
		]
	},
	disk: {
		at: 0.7,
		lines: [
			'trainMap.pleaseInsertDisk', //Please insert disk 4 and press any key.
			'trainMap.wholeRailwayRunsFromFloppies', //The whole railway runs from floppy disks. That would explain a lot.
			'trainMap.loadingRestOfLine' //Loading the rest of the line...
		]
	}
};

//they only place what is painted, so they are not kept in the saved game
let toBrno = true,
	ghost = null;

//the journey runs by itself and leads to the map of the city at the other end; a click hurries it up
export default {
	name: 'rooms.trainMap',
	music: null,
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		{
			id: 'journey',
			draw: paintJourney
		}
	],
	//the train is back at its start before the map fades in
	beforeEnter: (g, { from }) => {
		toBrno = from !== 'brnoMap';
		setOut(g);
	},
	onEnter: async g => {
		await g.cutscene(async () => {
			const byTrain = toBrno ? 'trainMap.byTrainToBrno' : 'trainMap.byTrainToPrague', //By train to Brno... / By train to Prague...
				reads = toBrno && !g.flag('readLetter'),
				delay = nextDelay(g, reads);

			g.sound(delay ? 'trainLeaves' : 'train');
			if (reads) {
				ride(g, 0.9, letterTime);
				await g.narrate(byTrain);
				await g.say('trainMap.plentyOfTimeToRead'); //Plenty of time to read that letter at last.
				await readLetter(g);
			}
			else if (delay)
				await rideLate(g, byTrain, delay);
			else {
				ride(g, 1, rideTime);
				await g.narrate(byTrain, rideTime);
			}

			//the rest of the way, also after a click has put the lines away
			ride(g, 1, 1200);
		});
		await g.goTo(toBrno ? 'brnoMap' : 'pragueMap');
	}
};

//the delay of this ride, or nothing when the train is on time, as it always is when Marinel has a letter to read. About every third train
//is late: never two in a row, and never more than three on time between them. No delay comes again until all of them have been there
function nextDelay(g, reads) {
	const onTime = g.flag('trainsOnTime') ?? 0;
	if (reads || g.random([1, 2, 3]) > onTime) {
		g.setFlag('trainsOnTime', onTime + 1);
		return null;
	}

	const had = nextIdleAction(Object.keys(delays), g.flag('trainDelays') ?? []);
	g.setFlag('trainsOnTime', 0);
	g.setFlag('trainDelays', had);
	return delays[had.at(-1)];
}

//a ride with a stop on the way; every click hurries up the part under way
async function rideLate(g, byTrain, { at, lines: [stop, remark, goesOn] }) {
	const stopAt = toBrno ? at : 1 - at;

	//the train starts to brake where it gets to the stop without a jump in its speed
	ride(g, stopAt * runTime / (runTime + brakeTime / 2), runTime);
	await g.narrate(byTrain, runTime);
	g.sound('trainBrakes');
	ride(g, stopAt, brakeTime, braking);
	await g.wait(brakeTime);
	await g.narrate(stop, standTime);
	await g.say(remark);
	g.sound('trainLeaves');
	ride(g, 1, restTime, pullingOut);
	await g.narrate(goesOn, restTime);
}

function paintBackground(context, width, height) {
	const random = seeded(1994);

	//the neighbours, and the country over them
	rect(context, 0, 0, width, height, '#d8b890');
	polygon(context, [0, 0, 40, 0, 38, 183, 26, 200, 0, 200], '#c8bc9c');
	rect(context, 200, 0, 120, 40, '#c4c498');
	polygon(context, [...east.flat(), 320, 200], '#d4c0a4');
	polygon(context, [-2, -2, ...north.flat(), ...east.flat(), ...[...south].reverse().flat()], '#ecdcae');

	//lowlands along the Elbe and in the south of Moravia, and the higher ground
	glow(context, 130, 34, 80, 26, '#b8c888', 0.6, 5);
	glow(context, 262, 146, 44, 50, '#b8c888', 0.6, 5);
	for (const [x, y, wide, tall] of hills)
		glow(context, x, y, wide * 1.5, tall * 1.6, '#c89c64', 0.7, 5);

	for (const [x, y, wide, tall, count] of hills) {
		const places = Array.from({ length: count }, () => {
			const angle = random() * Math.PI * 2,
				distance = Math.sqrt(random());

			return [Math.round(x + Math.cos(angle) * distance * wide), Math.round(y + Math.sin(angle) * distance * tall)];
		});

		places.sort((a, b) => a[1] - b[1]);
		for (const [hillX, hillY] of places)
			paintHill(context, hillX, hillY, 3 + Math.floor(random() * 2));
	}

	for (const river of rivers)
		track(context, river, '#6c9cb4', 1);

	//the borders: a tinted band with a dashed line in it
	for (const border of [north, east, south]) {
		track(context, border, fade('#c86850', 0.12), 5);
		for (let part = 0; part < 1; part += 0.02) {
			const [x, y] = pointAt(border, part);
			rect(context, Math.round(x), Math.round(y), 2, 1, '#8a4a3a');
		}
	}

	for (const line of [...branches, railway])
		paintRailway(context, line);

	for (const [name, x, y, nameX, nameY] of towns) {
		paintTown(context, x, y, 1);
		lettering(context, name, nameX, nameY, '#5a4430');
	}

	spaced(context, 'ČECHY', 100, 76, 9);
	spaced(context, 'MORAVA', 250, 118, 9);
	paintCompass(context, 24, 114);

	paintPaper(context, width, height);
}

//a line with its sleepers
function paintRailway(context, points) {
	track(context, points, '#5a4a40', 1);
	for (let part = 0; part < 1; part += 0.02) {
		const [x, y] = pointAt(points, part);
		rect(context, Math.round(x) - 1, Math.round(y) - 1, 2, 2, '#5a4a40');
	}
}

//what moves: the train over the bottom of the map, the red line with its shadow and its blinking head, and the names of both cities
function paintJourney(context, time, g) {
	const progress = progressAt(time);
	paintGhost(context, rolledAt(time), progress);
	paintRoute(context, time, part => pointAt(railway, toBrno ? part : 1 - part),
		[[g.translate('rooms.pragueMap'), prague, -1], [g.translate('rooms.brnoMap'), brno, 1]]);
}

//The train with its track, painted apart so that the map shows evenly through all of it. It always runs to the right there and is
//mirrored on the way to Prague. It gains on the picture as the journey goes on. The time is how long it has been rolling.
function paintGhost(context, time, progress) {
	ghost = ghost ?? createSurface(320, stripTall, 1);
	const surface = ghost.context,
		front = 150 + Math.round(progress * 150),
		passed = time / 9;

	surface.clearRect(0, 0, 320, stripTall);

	//the embankment comes out of the map, with the sleepers, the rail and the masts going by
	for (let y = 24; y < stripTall; y++)
		rect(surface, 0, y, 320, 1, fade('#2c3424', Math.min(0.85, (y - 24) / 26)));

	for (let x = -(passed % 8); x < 320; x += 8)
		rect(surface, Math.round(x), railY + 1, 4, 2, '#5a4634');

	rect(surface, 0, railY, 320, 1, '#c8c8d0');
	rect(surface, 0, 9, 320, 1, '#3a3a40');
	for (let x = 320 - passed % 110; x > -10; x -= 110) {
		rect(surface, Math.round(x), 4, 2, railY - 4, '#4a4a50');
		rect(surface, Math.round(x) - 8, 7, 9, 1, '#4a4a50');
	}

	for (let coach = 0; coach < coaches; coach++)
		paintCoach(surface, front - engineLong - 2 - coach * (coachLong + 2), time);

	paintEngine(surface, front, time);
	context.save();
	if (!toBrno) {
		context.translate(320, 0);
		context.scale(-1, 1);
	}

	context.globalAlpha = 0.72;
	context.drawImage(ghost.canvas, 0, strip);
	context.restore();
}

//the electric engine with its front at x: a red body with a cream band, and the raised pantograph on the wire
function paintEngine(context, x, time) {
	const left = x - engineLong;
	track(context, [[left + 14, 20], [left + 20, 15], [left + 14, 10]], '#2a2a30', 1);
	rect(context, left + 10, 9, 9, 1, '#2a2a30');
	rect(context, left + 8, 20, 46, 2, '#6a6a72');
	rect(context, left + 28, 18, 14, 2, '#82828a');
	polygon(context, [left + 3, 22, x - 3, 22, x, 32, x, 43, left, 43, left, 32], '#b82820');
	rect(context, left + 3, 22, engineLong - 6, 1, '#e87058');
	rect(context, left, 33, engineLong, 3, '#f0e0b0');
	rect(context, left, 41, engineLong, 2, '#701410');
	for (const window of [left + 4, x - 11])
		rect(context, window, 25, 7, 6, '#1c2838');

	rect(context, x - 10, 25, 2, 5, '#88a8c0');
	for (let grille = left + 17; grille < x - 18; grille += 9)
		rect(context, grille, 25, 6, 5, '#6c1814');

	rect(context, x - 2, 37, 2, 2, '#fff8c0');
	rect(context, x, 40, 2, 2, '#3a3a40');
	glow(context, x + 8, 38, 16, 7, '#fff0a0', 0.6, 5);
	rect(context, left + 4, 43, engineLong - 8, 2, '#26262c');
	for (const wheel of [9, 19, 43, 53])
		paintWheel(context, left + wheel, 4, time);
}

//a green coach with its front at x and lights in its windows
function paintCoach(context, x, time) {
	const left = x - coachLong;
	rect(context, left + 1, 21, coachLong - 2, 2, '#6c7068');
	rect(context, left, 23, coachLong, 20, '#3c6440');
	rect(context, left, 23, coachLong, 1, '#6c9468');
	rect(context, left, 37, coachLong, 1, '#c8b860');
	rect(context, left, 41, coachLong, 2, '#223c28');
	for (let window = 0; window < 7; window++) {
		rect(context, left + 10 + window * 9, 26, 7, 7, '#1c2c20');
		rect(context, left + 11 + window * 9, 27, 5, 5, window % 3 === 1 ? '#c8a860' : '#f0d890');
	}

	for (const door of [left + 2, x - 7])
		rect(context, door, 25, 5, 16, '#2c4c32');

	rect(context, x, 38, 2, 2, '#26262c');
	rect(context, left + 24, 43, coachLong - 48, 3, '#26262c');
	for (const wheel of [9, 19, 63, 73])
		paintWheel(context, left + wheel, 3, time);
}

//a wheel on the rail, with a light on its rim that turns
function paintWheel(context, x, radius, time) {
	const angle = time / 70;
	ellipse(context, x, railY - radius, radius, radius, '#18181c');
	ellipse(context, x, railY - radius, radius - 1, radius - 1, '#50505a');
	rect(context, Math.round(x + Math.cos(angle) * (radius - 2)), Math.round(railY - radius + Math.sin(angle) * (radius - 2)), 1, 1, '#d8d8e0');
}
