import { clamp } from '../../engine/canvas.js';
import { ground } from '../../engine/figure.js';
import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { dressed, paintPerson } from '../people.js';
import { stunned } from '../poses.js';
import { lettering, outline, paintOn, paintShaded, partPainter, plane, smallLettering } from '../view.js';

//the computer classroom, where Kleinert and Professor Urbánek talk about computer science of 1994 for as long as anyone listens.
//a program full of GOTO draws Urbánek away, and Kleinert can be spoken to
//
//The room is seen from the back of the class, turned only a little, so the wall with the blackboard comes gently nearer to the right.
//The computers stand on the desks of the pupils, with their screens towards the camera.
const wall = plane(14, 112, 95, 320, 120, 103),
	side = plane(14, 112, 95, 0, 150, 150),
	//the desks: their left edge, the y of their feet and their size, and what is on the screen
	desks = [
		{ x: 80, foot: 140, size: 0.72, screen: 'stars' },
		{ x: 180, foot: 140, size: 0.72, screen: 'code' },
		{ x: 18, foot: 164, size: 1, screen: 'scroll' },
		{ x: 120, foot: 164, size: 1, screen: 'code' }
	],
	talk = [
		[['urbanek', 'informatics.structuredProgrammingKleinertPascalProcedures'], //Structured programming, Kleinert. Pascal. Procedures. Order.
			['kleinert', 'informatics.lineNumbersNeverHurtAnybody'], //Line numbers never hurt anybody. 10 PRINT, 20 GOTO 10. Poetry.
			['urbanek', 'informatics.dijkstra1968GoToStatement'], //Dijkstra, 1968. "Go To Statement Considered Harmful." I have it framed.
			['kleinert', 'informatics.aboveYourBedISuppose'], //Above your bed, I suppose.
			['urbanek', 'informatics.aboveMyDeskAbove'], //Above my desk. Above my bed is Wirth.
			['kleinert', 'informatics.myFirstProgramWasEight'], //My first program was eight lines of BASIC on a Spectrum. Six of them were GOTO.
			['urbanek', 'informatics.andOtherTwo'], //And the other two?
			['kleinert', 'informatics.remApologisingForOtherSix'], //REM. Apologising for the other six.
			['urbanek', 'informatics.studentOfMineOnceWrote'], //A student of mine once wrote a GOTO in an exam.
			['kleinert', 'informatics.and'], //And?
			['urbanek', 'informatics.heSellsInsuranceNow'], //He sells insurance now.
			['kleinert', 'informatics.happilyIHear'], //Happily, I hear.
			['urbanek', 'informatics.thatIsNotPointKleinert']], //That is not the point, Kleinert.
		[['kleinert', 'informatics.objectsAreFutureC'], //Objects are the future. C++.
			['urbanek', 'informatics.cHasNoStandardEvery'], //C++ has no standard. Every compiler speaks its own dialect.
			['kleinert', 'informatics.committeeHasJustVotedTemplate'], //The committee has just voted a template library into the draft.
			['urbanek', 'informatics.giveItFourMoreYears'], //Give it four more years.
			['kleinert', 'informatics.stepanovsLibraryContainersIteratorsAlgorithms'], //Stepanov's library. Containers, iterators, algorithms. All generic.
			['urbanek', 'informatics.templatesOurBorlandCompilerChokes'], //Templates. Our Borland compiler chokes on them already.
			['kleinert', 'informatics.thenBuyWatcom'], //Then buy Watcom.
			['urbanek', 'informatics.withWhatFacultyBudgetBuys'], //With what? The faculty budget buys chalk. Some years.
			['kleinert', 'informatics.inTenYearsEveryProgram'], //In ten years every program will be made of objects.
			['urbanek', 'informatics.objectsCallingObjectsToAsk'], //Objects calling objects to ask what to do.
			['kleinert', 'informatics.exactly'], //Exactly.
			['urbanek', 'informatics.thatWasNotCompliment']], //That was not a compliment.
		[['urbanek', 'informatics.haveYouSeenThatNew'], //Have you seen that new book by the gang of four? Design Patterns.
			['kleinert', 'informatics.cookbook'], //A cookbook.
			['kleinert', 'informatics.forPeopleWhoCannotCook'], //For people who cannot cook.
			['urbanek', 'informatics.twentyThreePatternsICounted'], //Twenty-three patterns. I counted.
			['kleinert', 'informatics.singletonGlobalVariableInTie'], //Singleton. A global variable in a tie.
			['urbanek', 'informatics.factoryProcedureWithAmbitions'], //Factory. A procedure with ambitions.
			['kleinert', 'informatics.observerStudentWatchingClock'], //Observer. A student watching the clock.
			['urbanek', 'informatics.visitorYouInMyOffice'], //Visitor. You, in my office, every afternoon.
			['kleinert', 'informatics.somebodyHasToDrink'], //Somebody has to drink your coffee.
			['urbanek', 'informatics.markMyWordsInFew'], //Mark my words. In a few years they will ask about patterns at every job interview.
			['kleinert', 'informatics.jobInterviewsInBrnoHere']], //Job interviews? In Brno? Here your uncle knows a man.
		[['urbanek', 'informatics.knuthIsStillWritingArt'], //Knuth is still writing The Art of Computer Programming.
			['kleinert', 'informatics.wasntTeXSupposedToTake'], //Wasn't TeX supposed to take him a few months?
			['urbanek', 'informatics.peopleFrameHisRewardCheques'], //People frame his reward cheques for finding errors. Nobody cashes them.
			['kleinert', 'informatics.twoDollarsFiftySixOne'], //Two dollars fifty-six. One hexadecimal dollar.
			['kleinert', 'informatics.iFoundErrorInVolume'], //I found an error in volume one once.
			['urbanek', 'informatics.you'], //You?
			['kleinert', 'informatics.iWroteToHim'], //I wrote to him.
			['urbanek', 'informatics.and'], //And?
			['kleinert', 'informatics.heSentPostcardThankYou'], //He sent a postcard. "Thank you. The error is yours."
			['urbanek', 'informatics.youFramedThatToo'], //You framed that too, I suppose.
			['kleinert', 'informatics.aboveMyBedNext']], //Above my bed. Next to Kemeny and Kurtz.
		[['kleinert', 'informatics.rememberLandingInAlienGreen'], //Remember the landing in Alien? The green wireframe on the Nostromo's monitors.
			['urbanek', 'informatics.andDinosaursInJurassicPark'], //And the dinosaurs in Jurassic Park last year. Computer graphics, in films.
			['kleinert', 'informatics.siliconGraphicsMachinesLikeOne'], //Silicon Graphics machines. Like the one on the stand at Invex.
			['urbanek', 'informatics.oneOfThoseCostsMore'], //One of those costs more than this whole faculty.
			['kleinert', 'informatics.oneDayWholeFilmsWill'], //One day whole films will be made on computers.
			['urbanek', 'informatics.nonsense'], //Nonsense.
			['kleinert', 'informatics.noActorsNoSetsEverything'], //No actors, no sets. Everything on the computer.
			['urbanek', 'informatics.andWhoWouldGo'], //And who would go to see a film without actors?
			['kleinert', 'informatics.childrenStartWithToysToys'], //Children. Start with toys. Toys are plastic anyway.
			['urbanek', 'informatics.nonsenseKleinertTwice']], //Nonsense, Kleinert. Twice.
		[['urbanek', 'informatics.didYouReadMathematicsProfessor'], //Did you read? A mathematics professor found that the new Pentium divides wrongly.
			['kleinert', 'informatics.nicelyProfessorNicelyHe'], //Nicely. Professor Nicely. He was counting twin primes.
			['urbanek', 'informatics.intelSaysOrdinaryUserMeets'], //Intel says an ordinary user meets the error once in twenty-seven thousand years.
			['kleinert', 'informatics.thenItWillHappen'], //Then it will happen to me on Monday.
			['kleinert', 'informatics.andShorSaysQuantumComputer'], //And Shor says a quantum computer would break every code.
			['urbanek', 'informatics.ifAnyoneEverBuiltOne'], //If anyone ever built one. At least Wiles has mended his proof of Fermat.
			['kleinert', 'informatics.threeHundredAndFiftyYears'], //Three hundred and fifty years. And the margin was too small.
			['urbanek', 'informatics.wilesNeededHundredPagesFermat'], //Wiles needed a hundred pages. Fermat was an optimist.
			['kleinert', 'informatics.orFermatHadPentium']], //Or Fermat had a Pentium.
		[['kleinert', 'informatics.linux10CameOut'], //Linux 1.0 came out in the spring.
			['urbanek', 'informatics.studentToyTurboPascal7'], //A student toy. Turbo Pascal 7 is all anyone needs.
			['kleinert', 'informatics.finnishStudentWroteWholeKernel'], //A Finnish student wrote a whole kernel. Alone.
			['urbanek', 'informatics.tanenbaumToldHimHeWould'], //Tanenbaum told him he would not get a good grade for it. Rightly.
			['kleinert', 'informatics.andThisNetscapeBrowser'], //And this Netscape browser?
			['urbanek', 'informatics.noFuture'], //No future.
			['kleinert', 'informatics.worldWideWebUrbanekPages'], //The World Wide Web, Urbánek. Pages that link to pages, all over the world.
			['urbanek', 'informatics.weHaveGopher'], //We have Gopher.
			['kleinert', 'informatics.oneDayEveryCompanyWill'], //One day every company will have a page.
			['urbanek', 'informatics.andWhatWouldCompanyPut'], //And what would a company put on a page? Its telephone number?
			['kleinert', 'informatics.toStartWith'], //To start with.
			['urbanek', 'informatics.noFutureKleinert']] //No future, Kleinert.
	],
	programs = [
		'informatics.writelnHello', //writeln('Hello');
		'informatics.forI1To10', //for i := 1 to 10 do writeln(i);
		'informatics.10WritelnHelloGoto10' //10: writeln('Hello'); goto 10;
	],
	fallTime = 480,
	cardTime = 520,
	liftTime = 450, //how long the stretcher takes down to the floor or up from it
	loadTime = 700,
	bearers = ['ambulanceMan', 'ambulanceMate'], //the one on the left first
	stretcher = { x: 270, y: 188, high: 23, half: 36 }; //where it is put down, how high it is carried and how far from its middle they walk

//when Kleinert fell, when the stretcher was put down, when he was laid on it and when it was lifted, and when his card dropped;
//only the picture depends on them, so they are not kept in the saved game
let moments = {},
	droppedAt = -Infinity;

export default {
	name: 'rooms.informatics',
	music: 'school',
	background: paintBackground,
	walkArea: [0, 166, 320, 166, 320, 199, 0, 199],
	scaling: { top: 152, topScale: 0.88, bottom: 199, bottomScale: 1.08 },
	entries: {
		door: { x: 30, y: 182, dir: 'E', sound: 'door' }
	},
	//the two talk to each other while Marinel is around, until the GOTO lecture or Kleinert's death
	chatter: g => g.flag('urbanekLecturing') || g.flag('kleinertDead') ? null : talk,
	onEnter: g => {
		const urbanek = g.actor('urbanek'),
			lecturing = g.flag('urbanekLecturing');

		urbanek.x = lecturing ? 146 : 236;
		urbanek.y = lecturing ? 172 : 170;
		urbanek.face(lecturing ? 'N' : 'E');
		g.actor('kleinert').visible = !g.flag('kleinertDead');
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'informatics.door',
			polygon: [0, 40, 12, 44, 12, 199, 0, 199],
			walkTo: { x: 10, y: 182, dir: 'W' },
			exit: { room: 'schoolCorridor', entry: 'informatics' }
		},
		{
			id: 'monitors',
			name: 'informatics.monitors',
			x: 34,
			y: 98,
			width: 192,
			height: 46,
			look: g => g.say('informatics.rowsOfMonitorsFull') //Rows of monitors full of Pascal. Begin, end, begin, end.
		},
		{
			id: 'computer',
			name: 'informatics.computer',
			x: 136,
			y: 104,
			width: 40,
			height: 42,
			walkTo: { x: 166, y: 172, dir: 'N' },
			look: g => g.say('informatics.schoolPcWithTurboPascal'), //A school PC with Turbo Pascal on the screen.
			interact: program
		},
		//Kleinert on the floor and then on the stretcher, which is where the two men who carry it are
		{
			id: 'fallen',
			baseline: () => moments.loaded ? stretcher.y - 0.5 : 174,
			visible: g => !g.actor('kleinert').visible && !!g.actor('kleinert').pose,
			draw: paintFallen
		},
		{
			id: 'stretcher',
			baseline: stretcher.y - 1,
			visible: g => g.actor('ambulanceMan').visible,
			draw: paintStretcher
		},
		{
			id: 'chipCard',
			name: 'informatics.chipCard',
			x: 257,
			y: 177,
			width: 13,
			height: 8,
			baseline: 180,
			item: 'chipCard',
			visible: g => g.flag('kleinertDead'),
			draw: paintCard,
			look: g => g.say('informatics.chipCardItFellOut') //A chip card. It fell out of Kleinert's pocket.
		}
	]
};

async function program(g) {
	if (!g.flag('knowsKleinert')) {
		await g.say('informatics.computersAreNoUse'); //The computers are no use to me. I don't even know who that is, talking over there.
		return;
	}

	if (g.flag('kleinertDead') || g.flag('urbanekLecturing')) {
		await g.say('informatics.iHaveWrittenEnoughPrograms'); //I have written enough programs for one day.
		return;
	}

	await g.say('informatics.turboPascalLetsWriteSomething'); //Turbo Pascal. Let's write something.
	const choice = await g.choose(programs, { shuffle: true });
	await g.say(programs[choice]);
	if (choice === 0) {
		await g.say('urbanek', 'informatics.andPascalKleinertIsLanguage'); //...and Pascal, Kleinert, is a language for people who think.
		await g.say('informatics.notEvenGlance'); //Not even a glance.
	} else if (choice === 1) {
		await g.say('urbanek', 'informatics.niceLoopOverThereNow'); //Nice loop over there. Now, as I was saying...
		await g.say('informatics.nodFromAfarNotEnough'); //A nod from afar. Not enough.
	} else
		await g.cutscene(gotoLecture);
}

async function gotoLecture(g) {
	const urbanek = g.actor('urbanek');
	await g.say('urbanek', 'informatics.gotoInMyClassroom'); //GOTO?! In my classroom?
	await g.walk(190, 176, 'urbanek');
	urbanek.face(g.player);
	await g.say('urbanek', 'informatics.sitDownYoungManEdsger'); //Sit down, young man. Edsger Dijkstra, 1968. Let me explain to you why this is harmful...
	await g.walk(146, 172, 'urbanek');
	urbanek.face('N');
	g.setFlag('urbanekLecturing');
	await g.say('kleinert', 'informatics.heyWeWereTalking'); //Hey! We were talking!
}

//The light: a clear autumn afternoon going to evening, as in the streets of Brno. The low sun shines in through the window at the back
//on the left, against the camera: the window blazes, the wall round it and the floor before it are warm, and the room darkens towards
//the right and towards the camera. The desks catch the sun on their tops and far edges, while their sides turned to the camera are
//in shadow, where the screens light the bezels and keyboards with a cool glow. The tubes on the ceiling are off.
function paintBackground(context, width, height) {
	//the linoleum, lighter at the back, with the window laid on it by the sun and a little of the sun in the air
	paintFloor(context, [108, 114, 122, 133, 148, 168, 200], 170);
	glow(context, 40, 124, 110, 34, '#f8d8a8', 0.5, 14);
	for (const [pane, inner] of [[[26, 116, 37, 116, 33, 134, 19, 134], [28, 118, 36, 118, 32, 132, 22, 132]],
		[[39, 116, 50, 116, 50, 134, 36, 134], [41, 118, 49, 118, 48, 132, 39, 132]]]) {
		polygon(context, pane, fade('#f8dcac', 0.55));
		polygon(context, inner, fade('#fff0c8', 0.3));
	}

	//the ceiling with its tubes, the wall with the same dado as in the corridor, and the door on the left
	blend(context, 0, 0, width, 24, ['#a8a294', '#c4bcaa', '#d8d0ba'], 12);
	glow(context, 50, 20, 90, 14, '#f8e0b8', 0.35, 12);
	for (const x of [70, 206]) {
		polygon(context, [x, 4, x + 62, 5, x + 60, 10, x + 2, 9], '#a09a8c');
		polygon(context, [x + 3, 5, x + 59, 6, x + 58, 8, x + 4, 7], '#d4d4cc');
		polygon(context, [x + 3, 5, x + 59, 6, x + 59, 6, x + 3, 6], '#e8e8e0');
	}

	paintShaded(context, outline(wall, 0, 1, 0, 1), ['#e8dcc0', '#d8ceb4', '#c2baa2', '#a8a290'], 16, true);
	paintOn(context, wall, 0, 1, 0.97, 1, fade('#f8f0e0', 0.5));
	paintOn(context, wall, 0, 1, 0.82, 0.97, fade('#3a3028', 0.06));
	paintShaded(context, outline(wall, 0, 1, 0, 0.27), ['#84a07a', '#6e8c6a', '#5a765a', '#4a624c'], 16, true);
	paintOn(context, wall, 0, 1, 0.27, 0.285, '#34503c');
	paintOn(context, wall, 0, 1, 0.255, 0.27, fade('#f8e0b0', 0.25));
	paintOn(context, wall, 0, 1, 0, 0.035, '#4a3224');
	paintShaded(context, outline(side, 1, 0, 0, 1), ['#8c8472', '#a8a08a', '#bab29a'], 8, true);
	paintShaded(context, outline(side, 1, 0, 0, 0.27), ['#4c644c', '#5c765a'], 6, true);
	paintOn(context, side, 0.2, 1, 0, 0.72, '#3a2212');
	paintShaded(context, outline(side, 1, 0.34, 0, 0.69), ['#4c2e18', '#6c4224'], 6, true);
	paintShaded(context, outline(side, 0.5, 0.34, 0, 0.69), ['#c8b48c', '#e8d4a8'], 4, true);

	paintWindow(context);
	paintBoard(context);
	paintPosters(context);
	paintPresident(context, 264, 34);
	paintTeacherDesk(context);
	for (const desk of desks)
		paintDesk(context, desk);

	//the sun on the tops of the desks nearest to the window
	glow(context, 44, 124, 64, 26, '#f8d8a0', 0.3, 12);
	finish(context, width, height, { light: '#f8d8a8', shade: '#2a2430', tone: 0.18, vignette: 0.38, colors: 192 });
}

//the linoleum in squares, which run away from the camera towards the middle as in paintLinoleum of view.js, but shaded smoothly
//from the back to the camera instead of dithered
function paintFloor(context, rows, middle) {
	const across = (column, y) => [middle + column * (y - 30) * 0.21, y];
	blend(context, 0, rows[0], 320, 200 - rows[0], ['#b4a88e', '#948a72', '#6e6858', '#4a4640'], 24);
	for (let row = 0; row < rows.length - 1; row++) {
		for (let column = -11; column < 10; column++) {
			if ((row + column) % 2 === 0) {
				polygon(context, [...across(column, rows[row]), ...across(column + 1, rows[row]), ...across(column + 1, rows[row + 1]),
					...across(column, rows[row + 1])], fade('#28282a', 0.1));
			}
		}
	}
}

//the window against the low sun, with its blinds half down, and the radiator under it
function paintWindow(context) {
	glow(context, 41, 60, 46, 50, '#f8e0b8', 0.7, 12);
	rect(context, 24, 34, 34, 50, '#cabea2');
	rect(context, 24, 34, 34, 1, '#f0e0c0');
	for (const x of [27, 42])
		blend(context, x, 37, 13, 44, ['#6c98cc', '#8cb4dc', '#b4cce0', '#f8e4bc'], 16);

	glow(context, 50, 70, 18, 14, '#fff8e0', 1);
	for (const [x, y] of [[27, 72], [42, 69]]) {
		rect(context, x, y, 13, 81 - y, '#806458');
		rect(context, x + 4, y - 3, 6, 4, '#745850');
		rect(context, x + 4, y - 3, 6, 1, '#f8d8a0');
		rect(context, x, y, 4, 1, '#f0c890');
		rect(context, x + 10, y, 3, 1, '#f0c890');
	}

	for (let y = 36; y < 60; y += 3) {
		rect(context, 26, y, 30, 2, '#fcecd0');
		rect(context, 26, y + 2, 30, 1, '#c8b08c');
	}

	rect(context, 55, 60, 1, 12, '#6c6458');
	rect(context, 22, 84, 38, 2, '#f8e8c8');
	rect(context, 22, 86, 38, 1, '#8a8270');
	rect(context, 24, 91, 34, 18, '#8c8a80');
	for (let x = 25; x < 57; x += 4) {
		rect(context, x, 91, 3, 17, '#c4c0b2');
		rect(context, x, 91, 1, 17, '#dcd6c4');
	}

	//the sun in the air between the window and the floor
	polygon(context, [27, 62, 55, 62, 50, 134, 19, 134], fade('#f8e4bc', 0.08));
}

//the blackboard: a program with a beginning and an end, and the word that may not be used in here
function paintBoard(context) {
	polygon(context, [66, 38, 196, 39, 196, 89, 66, 87], '#6c4428');
	track(context, [[66, 38], [196, 39]], '#b8844c', 1);
	rect(context, 66, 38, 1, 49, '#9c6c40');
	paintShaded(context, [69, 41, 193, 42, 193, 86, 69, 84], ['#2e5848', '#26493c', '#1c3a30'], 12, true);
	polygon(context, [69, 41, 74, 41, 69, 52], fade('#000000', 0.15));
	polygon(context, [70, 43, 86, 43, 74, 83, 70, 83], fade('#e8f0dc', 0.06));
	rect(context, 70, 87, 122, 2, '#8c5c34');
	rect(context, 70, 87, 122, 1, '#c08c58');
	rect(context, 150, 84, 9, 3, '#e8c850');
	for (const [x, color] of [[92, '#ffffff'], [98, '#ffffff'], [104, '#e89090']])
		rect(context, x, 86, 4, 1, color);

	//the boxes are drawn as outlines, so the shading of the board shows through
	const chalk = '#d8e4dc',
		box = (x, y, wide) => {
			for (const [left, top, across, tall] of [[x, y, wide, 1], [x, y + 8, wide, 1], [x, y, 1, 9], [x + wide - 1, y, 1, 9]])
				rect(context, left, top, across, tall, chalk);
		};

	box(75, 45, 24);
	smallLettering(context, 'BEGIN', 78, 47, chalk);
	track(context, [[87, 54], [87, 58]], chalk, 1);
	track(context, [[87, 58], [99, 63], [87, 68], [75, 63], [87, 58]], chalk, 1);
	smallLettering(context, 'OK', 84, 61, chalk);
	track(context, [[87, 68], [87, 72]], chalk, 1);
	box(79, 72, 16);
	smallLettering(context, 'END', 82, 74, chalk);
	track(context, [[99, 63], [108, 63], [108, 49], [99, 49]], chalk, 1);

	lettering(context, 'GOTO', 124, 49, chalk, 0, 2);
	track(context, [[118, 68], [176, 46]], '#e84848', 2);
	track(context, [[132, 75], [152, 74], [166, 76]], '#8cac9c', 1);
}

//the table of characters, the inside of a computer, Dijkstra's letter about GOTO in its frame, and a cup and a roll crossed out
function paintPosters(context) {
	rect(context, 206, 29, 20, 32, '#00000020');
	rect(context, 203, 65, 27, 22, '#00000020');
	ellipse(context, 303, 54, 9, 9, '#00000020');
	rect(context, 204, 27, 20, 32, '#f8f4e4');
	smallLettering(context, 'ASCII', 205, 29, '#b83830');
	for (let row = 0; row < 7; row++) {
		for (let column = 0; column < 4; column++) {
			rect(context, 206 + column * 4, 36 + row * 3, 1, 2, '#3858a0');
			rect(context, 208 + column * 4, 36 + row * 3 + (row + column) % 2, 1, 1, '#505050');
		}
	}

	rect(context, 201, 63, 27, 22, '#dce8f0');
	rect(context, 204, 65, 13, 10, '#707888');
	rect(context, 206, 67, 9, 6, '#b8d0e0');
	rect(context, 204, 77, 21, 6, '#707888');
	rect(context, 206, 78, 8, 4, '#58a068');
	rect(context, 216, 79, 7, 1, '#e8e8e8');
	track(context, [[217, 69], [224, 66]], '#c03030', 1);
	track(context, [[220, 77], [224, 72]], '#c03030', 1);

	rect(context, 235, 34, 24, 32, '#00000030');
	rect(context, 233, 32, 24, 32, '#302018');
	rect(context, 234, 33, 22, 30, '#805830');
	rect(context, 235, 34, 20, 28, '#f8f4e8');
	smallLettering(context, 'GOTO', 237, 37, '#202020');
	for (const [line, wide] of [10, 14, 16, 13, 16, 9].entries())
		rect(context, 237, 45 + line * 2, wide, 1, '#908c80');
	track(context, [[245, 59], [248, 57], [250, 60], [252, 58]], '#283c90', 1);

	ellipse(context, 301, 52, 9, 9, '#c82828');
	ellipse(context, 301, 52, 7, 7, '#f8f4e8');
	rect(context, 297, 50, 6, 6, '#303030');
	rect(context, 303, 51, 2, 3, '#303030');
	rect(context, 298, 47, 1, 2, '#909090');
	rect(context, 301, 47, 1, 2, '#909090');
	track(context, [[296, 47], [306, 57]], '#c82828', 2);
}

//the portrait of president Havel, as in every classroom: fair hair, a moustache, a dark suit, and the flag beside him
function paintPresident(context, x, y) {
	rect(context, x - 1, y - 1, 26, 34, '#00000030');
	rect(context, x - 2, y - 3, 26, 34, '#6c4420');
	rect(context, x - 1, y - 2, 24, 32, '#c89c4c');
	rect(context, x, y - 1, 22, 30, '#8494a4');
	rect(context, x, y - 1, 4, 10, '#f0f0f0');
	rect(context, x, y + 9, 4, 9, '#c83030');
	polygon(context, [x, y - 1, x + 3, y + 9, x, y + 18], '#2c4c94');

	//the suit, the shirt and the tie
	polygon(context, [x + 1, y + 29, x + 3, y + 23, x + 8, y + 21, x + 15, y + 21, x + 20, y + 23, x + 21, y + 29], '#28303c');
	polygon(context, [x + 8, y + 20, x + 15, y + 20, x + 12, y + 28], '#f4f4f4');
	rect(context, x + 11, y + 22, 2, 7, '#a83038');

	//the face
	rect(context, x + 9, y + 18, 5, 4, '#d09c7c');
	ellipse(context, x + 12, y + 12, 6, 8, '#e8b898');
	rect(context, x + 16, y + 8, 2, 9, '#d09c7c');
	rect(context, x + 5, y + 4, 2, 10, '#b89460');
	rect(context, x + 17, y + 4, 2, 9, '#a08050');
	polygon(context, [x + 5, y + 8, x + 5, y + 4, x + 8, y + 1, x + 15, y + 1,
		x + 19, y + 4, x + 19, y + 8, x + 16, y + 6, x + 10, y + 5, x + 7, y + 7], '#c8a468');
	rect(context, x + 8, y + 2, 6, 1, '#e0c48c');
	for (const eye of [8, 13]) {
		rect(context, x + eye, y + 8, 3, 1, '#a08050');
		rect(context, x + eye, y + 10, 3, 1, '#f8f8f8');
		rect(context, x + eye + 1, y + 10, 1, 1, '#385878');
	}

	rect(context, x + 11, y + 11, 2, 3, '#d49c7c');
	rect(context, x + 8, y + 14, 8, 2, '#a87c48');
	rect(context, x + 10, y + 16, 4, 1, '#b85c50');
}

//the desk of the teacher: the books with Knuth on top, the mug and the printer
function paintTeacherDesk(context) {
	polygon(context, [250, 141, 312, 141, 320, 150, 260, 150], fade('#28202c', 0.3));
	rect(context, 250, 126, 62, 15, '#583620');
	for (const x of [254, 284]) {
		rect(context, x, 129, 24, 10, '#684228');
		rect(context, x, 129, 24, 1, '#7c5434');
		rect(context, x + 10, 133, 4, 1, '#a07c50');
	}

	paintShaded(context, [250, 117, 308, 117, 314, 124, 246, 124], ['#c8945c', '#a87444'], 6);
	rect(context, 246, 124, 68, 2, '#6c4426');
	rect(context, 250, 117, 58, 1, '#dcac74');

	rect(context, 250, 115, 24, 5, '#3c6c50');
	rect(context, 252, 116, 18, 1, '#e8e0b0');
	rect(context, 252, 110, 21, 5, '#c8a040');
	rect(context, 254, 112, 14, 1, '#6c4c18');
	rect(context, 250, 103, 23, 7, '#883038');
	smallLettering(context, 'KNUTH', 252, 104, '#f8e8b0');
	rect(context, 277, 115, 5, 6, '#f4f4f4');
	rect(context, 282, 116, 1, 3, '#d0d0d0');
	rect(context, 277, 117, 5, 1, '#3858b0');

	//a dot matrix printer with the holes along its paper
	rect(context, 286, 110, 24, 11, '#d4ccb4');
	rect(context, 286, 118, 24, 3, '#a8a088');
	rect(context, 288, 110, 20, 2, '#484840');
	rect(context, 304, 114, 2, 1, '#40c840');
	rect(context, 299, 114, 3, 1, '#686858');
}

//a school desk with its computer, the keyboard and the mouse in front of it, and the chair
//the sun from behind lights the tops and left edges, the sides turned to the camera are in shadow, and the screen lights the bezel
//and the keyboard (less when it shows only the stars)
function paintDesk(context, { x, foot, size, screen }) {
	const wide = Math.round(78 * size),
		top = foot - Math.round(21 * size),
		deep = Math.round(9 * size),
		leg = Math.max(1, Math.round(2 * size)),
		part = partPainter(context, x, top, 1, size),
		shadow = Math.round(6 * size),
		glowing = screen === 'stars' ? 0.25 : 0.6;

	//the shadow the low sun throws from under the desk towards the camera, and the cables that hang down behind it
	polygon(context, [x + 2, top + shadow, x + wide, top + shadow, x + wide + Math.round(10 * size), foot + Math.round(4 * size),
		x + Math.round(8 * size), foot + Math.round(4 * size)], fade('#28202c', 0.3));

	track(context, [[0.4, 21], [0.44, 8], [0.6, 4], [0.7, 5]].map(([along, up]) => [x + wide * along, foot - up * size]), '#2c2c2c', 1);
	for (const left of [x + 2, x + wide - 2 - leg]) {
		rect(context, left, top, leg, foot - top, '#3e4448');
		rect(context, left, top, 1, foot - top, '#6c7070');
		rect(context, left - 1, foot - 1, leg + 2, 1, '#26282c');
	}

	rect(context, x + 3, top + 2, wide - 6, shadow, '#6c4828');
	paintShaded(context, [x + 4, top - deep, x + wide - 4, top - deep, x + wide, top, x, top], ['#e8bc84', '#c89c64', '#a87c4c'], 8);
	rect(context, x + 4, top - deep, wide - 8, 1, '#f4cc94');
	rect(context, x, top, wide, 2, '#7c5430');

	//the case with its drives, and the monitor on it
	part(20, 13, 38, 10, '#00000030');
	part(20, 14, 36, 9, '#bcb49c');
	part(20, 14, 36, 1, '#e8dcc0');
	part(20, 7, 36, 2, '#948c76');
	part(41, 12, 12, 2, '#48483c');
	part(41, 9, 12, 1, '#686858');
	part(23, 12, 7, 1, '#948c76');
	part(23, 10, 7, 1, '#948c76');
	part(32, 17, 12, 3, '#948c76');
	part(22, 40, 32, 24, '#c0b8a0');
	part(22, 40, 32, 1, '#f8e8c8');
	part(22, 40, 1, 24, '#d8ccb0');
	part(52, 40, 2, 24, '#948c78');
	part(24, 38, 28, 19, '#6c6858');
	part(47, 18, 3, 1, '#40c840');

	//the keyboard, the mouse on its pad and some floppy disks
	part(22, 4, 26, 3, '#d4cebc');
	part(22, 4, 26, 1, '#ece6d4');
	part(23, 3, 24, 1, '#8c8470');
	part(52, 4, 11, 4, '#34508c');
	part(56, 4, 4, 2, '#d4cebc');
	part(6, 6, 7, 4, '#283040');
	part(8, 6, 3, 1, '#b0b0bc');

	//the light of the screen on the bezel and on the keyboard below it
	glow(context, x + 38 * size, top - 29 * size, 22 * size, 16 * size, '#7894e8', glowing);
	glow(context, x + 36 * size, top - 3 * size, 24 * size, 6 * size, '#90acf0', glowing * 0.8);

	//the chair, seen from behind
	const seat = x + Math.round(60 * size);
	for (const left of [0, 12])
		rect(context, seat + Math.round(left * size), foot - Math.round(17 * size), leg, Math.round(19 * size), '#2c3034');
	rect(context, seat - 1, foot - Math.round(9 * size), Math.round(16 * size), Math.max(2, Math.round(3 * size)), '#7c5030');
	rect(context, seat - 1, foot - Math.round(26 * size), Math.round(16 * size), Math.round(9 * size), '#8c5c34');
	rect(context, seat - 1, foot - Math.round(26 * size), Math.round(16 * size), 1, '#d8a868');
	rect(context, seat - 1, foot - Math.round(26 * size), 1, Math.round(9 * size), '#a87444');
}

//what is on the screens, the lights of the drives, the printer and the coffee
function paintLife(context, time) {
	for (const [index, desk] of desks.entries()) {
		paintScreen(context, desk, index, time);
		if (Math.sin(time / 90 + index * 2) + Math.sin(time / 1300 + index * 3) > 1.1)
			rect(context, desk.x + Math.round(50 * desk.size), desk.foot - Math.round(32 * desk.size), 1, 1, '#f04030');
	}

	//the paper moves up a line at a time, with a rest after every page
	const line = Math.min(22, Math.floor(time % 9000 / 220)),
		shake = line < 22 ? Math.floor(time / 60) % 2 : 0;

	rect(context, 289, 109 - line, 18, line + 2, '#f8f8f0');
	for (let y = 0; y < line; y += 2) {
		rect(context, 290, 109 - line + y, 1, 1, '#b0b0a8');
		rect(context, 305, 109 - line + y, 1, 1, '#b0b0a8');
		rect(context, 292, 109 - line + y, 5 + y * 7 % 7, 1, '#8890a0');
	}

	rect(context, 290 + (shake ? 10 : 0), 111, 5, 1, '#202020');

	for (let puff = 0; puff < 3; puff++) {
		const age = (time / 2400 + puff / 3) % 1;
		rect(context, Math.round(279 + Math.sin(time / 400 + puff * 2) * 1.5), Math.round(113 - age * 11), 1, 2,
			fade('#ffffff', (1 - age) * 0.67));
	}
}

//the editor of Turbo Pascal between its two grey bars, or the stars that fly by when nobody has typed for a while
function paintScreen(context, { x, foot, size, screen }, index, time) {
	const left = x + Math.round(26 * size),
		top = foot - Math.round(21 * size) - Math.round(37 * size),
		wide = Math.round(24 * size),
		tall = Math.round(17 * size),
		random = seeded(index + 5);

	if (screen === 'stars') {
		rect(context, left, top, wide, tall, '#080810');
		for (let star = 0; star < 16; star++) {
			const age = (time / 2600 + random()) % 1,
				angle = random() * Math.PI * 2,
				dx = Math.cos(angle) * age * age * wide * 0.7,
				dy = Math.sin(angle) * age * age * wide * 0.7;

			if (Math.abs(dx) < wide / 2 - 1 && Math.abs(dy) < tall / 2 - 1)
				rect(context, Math.floor(left + wide / 2 + dx), Math.floor(top + tall / 2 + dy), 1, 1, age > 0.5 ? '#ffffff' : '#8890b0');
		}

		return;
	}

	rect(context, left, top, wide, tall, '#1828a0');
	rect(context, left, top, wide, 1, '#c8c8c8');
	rect(context, left, top + tall - 1, wide, 1, '#c8c8c8');
	rect(context, left + 1, top, 2, 1, '#c03030');

	const lines = Math.floor((tall - 3) / 2),
		first = screen === 'scroll' ? Math.floor(time / 450) : 0;

	for (let line = 0; line < lines; line++) {
		const number = (first + line) * 7 + index * 3,
			indent = [1, 3, 5, 5, 3, 1][(first + line) % 6],
			length = Math.min(wide - indent - 2, 4 + number % 11);

		rect(context, left + indent, top + 2 + line * 2, 3, 1, '#ffffff');
		rect(context, left + indent + 4, top + 2 + line * 2, Math.max(1, length - 4), 1, '#f0e040');
	}

	if (Math.floor(time / 400) % 2)
		rect(context, left + wide - 5, top + lines * 2, 2, 1, '#ffffff');
}

//Kleinert talks only once Urbánek is busy with the GOTO lecture
export async function talkToKleinert(g) {
	if (!g.flag('knowsKleinert')) {
		await g.say('informatics.excuseMeNoIDont'); //Excuse me... no. I don't even know who that is.
		return;
	}

	if (!g.flag('urbanekLecturing')) {
		await g.say('informatics.mrKleinert'); //Mr. Kleinert?
		await g.say('kleinert', 'informatics.notNowWe'); //Not now. We are in the middle of something.
		return;
	}

	await g.say('kleinert', 'informatics.andWhoAreYou'); //And who are you?
	await g.say('informatics.marinelSmithMacrosporeIHave'); //Marinel Smith, Macrospore. I have some questions.
	await g.say('kleinert', 'informatics.questionsFirstProofThatYou'); //Questions! First, proof that you subscribe to Excalibur. Then the first copy of every game. And an interview on the cover.
}

//Ludwig's receipt makes him talk, and the dark force takes him in the middle of the name
export async function showReceipt(g) {
	if (!g.flag('urbanekLecturing')) {
		await g.say('informatics.heDoesntEvenLook'); //He doesn't even look at it. Urbánek has his full attention.
		return;
	}

	await g.cutscene(async () => {
		await g.say('kleinert', 'informatics.paidInFullTenYears'); //"Paid in full, ten years in advance." Ludwig wrote this? He would like the moon too, I suppose. Fine.
		await g.say('kleinert', 'informatics.listenDarkForceControlsUs'); //Listen. A dark force controls us all.
		await g.say('kleinert', 'informatics.itAlreadyTookOne'); //It already took one of us. Ask his friend, ask... Tick...
		g.sound('heartbeat');
		g.pose('clutches', 'kleinert');
		await g.say('kleinert', 'informatics.tick'); //Tick...
		await dropDead(g);
		g.take('receipt');
		await g.walk(272, 168, 'urbanek');
		g.face('S', 'urbanek');
		await g.say('urbanek', 'informatics.kleinertKleinertSomebodyCallAmbulance'); //Kleinert? Kleinert! Somebody call an ambulance!
		g.sound('siren');
		await g.wait(2600);
		await fetchKleinert(g);
		g.setFlag('urbanekLecturing', false);
		await g.say(['informatics.tickTickHisHeartTicking', 'informatics.darkForceDarkForceLike']); //Tick... tick... His heart, ticking its last. | A dark force. Dark Force, like the label on the leaked disks?
		await g.say('urbanek', 'informatics.poorKleinertHeAlwaysSaid'); //Poor Kleinert. He always said BASIC would be the death of him. Where was I?
		await g.walk(236, 170, 'urbanek');
		g.face('E', 'urbanek');
		await waitTillGone(g);
	});
}

//Kleinert reels forward with his hands on his heart, Marinel makes room for him, and he falls on his back; the card flies out of his pocket
async function dropDead(g) {
	const kleinert = g.actor('kleinert'),
		aside = g.walk(206, 176);

	for (const [x, y] of [[258, 171], [250, 173], [244, 174]]) {
		const step = g.walk(x, y, 'kleinert');
		g.pose('clutches', 'kleinert');
		await step;
		g.face('W', 'kleinert');
		await g.wait(260);
	}

	await aside;
	g.face('E');
	g.pose('swoons', 'kleinert');
	await g.wait(700);
	moments = { fell: g.time };
	kleinert.visible = false;
	await g.wait(fallTime);
	g.sound('thud');
	g.setFlag('kleinertDead');
	droppedAt = g.time;
	await g.wait(cardTime + 500);
}

//two ambulance men come in with a stretcher, lay Kleinert on it and set off with him, feet first
async function fetchKleinert(g) {
	const men = bearers.map(id => g.actor(id)),
		[man, mate] = men;

	for (const [index, actor] of men.entries()) {
		actor.x = -84 + index * stretcher.half * 2;
		actor.y = stretcher.y;
		actor.visible = true;
	}

	g.sound('door');
	carry(g, stretcher.x);
	while (men.some(actor => actor.walking))
		await g.wait(50);

	mate.face('W');
	moments.lowered = g.time;
	crouch(g, 'bends');
	await g.wait(liftTime + 250);
	moments.loaded = g.time;
	crouch(g, 'heaves');
	await g.wait(loadTime);
	crouch(g, 'bends');
	await g.wait(350);
	man.face('W');
	moments.raised = g.time;
	g.pose('leads', 'ambulanceMan');
	g.pose('follows', 'ambulanceMate');
	await g.wait(liftTime / 2);
	men.forEach(actor => {
		actor.sitting = false;
	});
	await g.wait(liftTime / 2 + 300);
	carry(g, -80);
	g.face('W', 'urbanek');
	while (mate.x > g.player.x)
		await g.wait(50);

	g.face('W');
}

//waits until the ambulance men are out of the door
async function waitTillGone(g) {
	const men = bearers.map(id => g.actor(id));
	while (men.some(actor => actor.walking))
		await g.wait(50);

	men.forEach(actor => {
		actor.visible = false;
	});
	g.actor('kleinert').pose = null;
}

//the ambulance men walk in step, with the middle of the stretcher to x; not g.walk, as they come and go past the side of the screen
function carry(g, x) {
	const right = x > g.actor('ambulanceMan').x;
	for (const [index, id] of bearers.entries()) {
		g.actor(id).walk([{ x: x + (index * 2 - 1) * stretcher.half, y: stretcher.y }]);
		g.pose((index === 1) === right ? 'leads' : 'follows', id);
	}
}

function crouch(g, pose) {
	for (const id of bearers) {
		g.actor(id).sitting = true;
		g.pose(pose, id);
	}
}

//how much of something that began at the moment and takes so long is over (0-1)
function passed(time, moment, takes) {
	return clamp((time - (moments[moment] ?? Infinity)) / takes, 0, 1);
}

//the middle of the stretcher between its men, and the row of its canvas
function stretcherAt(time, g) {
	const [man, mate] = bearers.map(id => g.actor(id)),
		up = 1 - passed(time, 'lowered', liftTime) + passed(time, 'raised', liftTime);

	return { x: Math.round((man.x + mate.x) / 2), y: Math.round(stretcher.y - 4 - (stretcher.high - 4) * up), up };
}

//Kleinert falls on his back with his feet where he stood. He is laid on the stretcher, and an arm hangs from it once it is up
function paintFallen(context, time, g) {
	const { x, y, scale, definition } = g.actor('kleinert'),
		tall = ground * scale,
		fallen = passed(time, 'fell', fallTime) ** 2,
		loaded = passed(time, 'loaded', loadTime),
		place = loaded ? stretcherAt(time, g) : { x: 0, y: 0, up: 0 },
		feetX = x + (place.x - tall / 2 - x) * loaded,
		feetY = y + (place.y - y) * loaded - Math.sin(loaded * Math.PI) * 9;

	if (loaded < 1)
		ellipse(context, Math.round(x + tall / 2 * fallen), Math.round(y), Math.round(8 + 20 * fallen), 3, fade('#1c1820', 0.3 * (1 - loaded)));

	paintPerson(context, feetX, feetY, tall, definition.costume,
		{ dir: 'W', pose: fallen < 1 ? 'swoons' : loaded === 1 && place.up > 0.5 ? 'dangles' : 'stunned', time, lying: 'E', fallen });
}

//two poles with a canvas between them, which gives way under Kleinert, and the feet it stands on
function paintStretcher(context, time, g) {
	const { x, y } = stretcherAt(time, g),
		loaded = passed(time, 'loaded', loadTime) === 1,
		shadow = fade('#1c1820', 0.3);

	ellipse(context, x, stretcher.y, 32, 3, shadow);
	rect(context, x - 34, y - 2, 68, 1, '#8c8c90');
	polygon(context, [x - 27, y - 2, x + 27, y - 2, x + 28, y + 1, x - 28, y + 1], '#c8602c');
	rect(context, x - 27, y - 2, 54, 1, '#e88848');
	if (loaded)
		rect(context, x - 20, y + 2, 40, 1, '#8c3c1c');

	for (const foot of [-24, 22])
		rect(context, x + foot, y + 2, 2, 2, '#505058');

	rect(context, x - 34, y + 1, 68, 1, '#d8d8dc');
	for (const handle of [-35, 31])
		rect(context, x + handle, y + 1, 4, 1, '#28282c');
}

//the chip card on the floor, where it has flown out of the pocket, turning over on the way
function paintCard(context, time) {
	const flown = clamp((time - droppedAt) / cardTime, 0, 1),
		x = Math.round(250 + flown * 8),
		y = Math.round(166 + flown * 12 - Math.sin(flown * Math.PI) * 12);

	if (flown < 1 && Math.floor(flown * 6) % 2) {
		rect(context, x + 1, y + 2, 9, 1, '#f8eca0');
		rect(context, x + 1, y + 3, 9, 1, '#a08424');
		return;
	}

	if (flown === 1)
		polygon(context, [x + 2, y + 2, x + 12, y + 2, x + 11, y + 7, x, y + 7], fade('#1c1820', 0.4));

	//it lies aslant: each row begins farther to the left than the one behind it
	for (const [row, color] of ['#f8eca0', '#ecd868', '#ecd868', '#e8d25c', '#e4cc50'].entries())
		rect(context, x + 2 - Math.floor(row / 2), y + row, 10, 1, color);

	rect(context, x, y + 5, 10, 1, '#b89c34');

	//the chip with its contacts, and the print
	rect(context, x + 3, y + 1, 3, 1, '#f8f4e4');
	rect(context, x + 2, y + 2, 3, 1, '#b8a474');
	rect(context, x + 3, y + 2, 1, 1, '#6c5420');
	rect(context, x + 7, y + 1, 4, 1, '#b04c24');
	for (const digit of [2, 4, 6, 7])
		rect(context, x + digit, y + 4, 1, 1, '#806414');
}

//the hands on the heart, the last moment on his feet, and an arm that hangs from the stretcher and swings
export const dyingPoses = {
	clutches: { side: true, lean: 0.2, hands: [[12.4, 18.6], [13, 21]] },
	swoons: { side: true, lean: -0.14, hands: [[3, 5.4], [12.6, 19]] },
	dangles: {
		...stunned,
		frames: 4,
		fps: 4,
		hands: index => [[-4, 18 + [0, 1, 2, 1][index]], null]
	}
};

//they carry the stretcher behind the back or in front, squat over it and lift Kleinert on it
const bearerPoses = {
	leads: { side: true, hands: [[3.6, 28.6], [2.8, 28.2]], paint: paintCross },
	follows: { side: true, hands: [[12.6, 28.6], [13.4, 28.2]], paint: paintCross },
	bends: { side: true, lean: 0.7, hands: [[16.6, 25.6], [15.4, 24.6]] },
	heaves: { side: true, lean: 0.5, hands: [[19.6, 19], [18.6, 18]] }
};

//the red cross on the sleeve, whose arms are a pixel apart at the size of the men, so that it keeps its shape as they walk
function paintCross({ dot }) {
	const pixel = 0.97;
	dot(6.4, 17.4 + pixel, pixel * 3, pixel, '#d02020');
	dot(6.4 + pixel, 17.4, pixel, pixel * 3, '#d02020');
}

export const ambulanceCostume = dressed({
	coat: '#f0f0ec', pants: '#dcdcd8', shoes: '#e8e8e4', hair: '#3a2a1c', moustache: true, poses: bearerPoses
});

export const ambulanceMateCostume = dressed({
	coat: '#f0f0ec', pants: '#dcdcd8', shoes: '#e8e8e4', hair: '#b08848', build: 'large', cut: 'receding', poses: bearerPoses
});
