import { ellipse, polygon, rect, seeded } from '../../engine/paint.js';
import { track } from '../maps.js';
import { lettering, paintLinoleum, paintOn, plane, smallLettering } from '../view.js';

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
		[['urbanek', 'Structured programming, Kleinert. Pascal. Procedures. Order.'],
			['kleinert', 'Line numbers never hurt anybody. 10 PRINT, 20 GOTO 10. Poetry.'],
			['urbanek', 'Dijkstra, 1968. "Go To Statement Considered Harmful." I have it framed.'],
			['kleinert', 'Above your bed, I suppose.'],
			['urbanek', 'Above my desk. Above my bed is Wirth.'],
			['kleinert', 'My first program was eight lines of BASIC on a Spectrum. Six of them were GOTO.'],
			['urbanek', 'And the other two?'],
			['kleinert', 'REM. Apologising for the other six.'],
			['urbanek', 'A student of mine once wrote a GOTO in an exam.'],
			['kleinert', 'And?'],
			['urbanek', 'He sells insurance now.'],
			['kleinert', 'Happily, I hear.'],
			['urbanek', 'That is not the point, Kleinert.']],
		[['kleinert', 'Objects are the future. C++.'],
			['urbanek', 'C++ has no standard. Every compiler speaks its own dialect.'],
			['kleinert', 'The committee has just voted a template library into the draft.'],
			['urbanek', 'Give it four more years.'],
			['kleinert', 'Stepanov\'s library. Containers, iterators, algorithms. All generic.'],
			['urbanek', 'Templates. Our Borland compiler chokes on them already.'],
			['kleinert', 'Then buy Watcom.'],
			['urbanek', 'With what? The faculty budget buys chalk. Some years.'],
			['kleinert', 'In ten years every program will be made of objects.'],
			['urbanek', 'Objects calling objects to ask what to do.'],
			['kleinert', 'Exactly.'],
			['urbanek', 'That was not a compliment.']],
		[['urbanek', 'Have you seen that new book by the gang of four? Design Patterns.'],
			['kleinert', 'A cookbook.'],
			['kleinert', 'For people who cannot cook.'],
			['urbanek', 'Twenty-three patterns. I counted.'],
			['kleinert', 'Singleton. A global variable in a tie.'],
			['urbanek', 'Factory. A procedure with ambitions.'],
			['kleinert', 'Observer. A student watching the clock.'],
			['urbanek', 'Visitor. You, in my office, every afternoon.'],
			['kleinert', 'Somebody has to drink your coffee.'],
			['urbanek', 'Mark my words. In a few years they will ask about patterns at every job interview.'],
			['kleinert', 'Job interviews? In Brno? Here your uncle knows a man.']],
		[['urbanek', 'Knuth is still writing The Art of Computer Programming.'],
			['kleinert', 'Wasn\'t TeX supposed to take him a few months?'],
			['urbanek', 'People frame his reward cheques for finding errors. Nobody cashes them.'],
			['kleinert', 'Two dollars fifty-six. One hexadecimal dollar.'],
			['kleinert', 'I found an error in volume one once.'],
			['urbanek', 'You?'],
			['kleinert', 'I wrote to him.'],
			['urbanek', 'And?'],
			['kleinert', 'He sent a postcard. "Thank you. The error is yours."'],
			['urbanek', 'You framed that too, I suppose.'],
			['kleinert', 'Above my bed. Next to Kemeny and Kurtz.']],
		[['kleinert', 'Remember the landing in Alien? The green wireframe on the Nostromo\'s monitors.'],
			['urbanek', 'And the dinosaurs in Jurassic Park last year. Computer graphics, in films.'],
			['kleinert', 'Silicon Graphics machines. Like the one on the stand at Invex.'],
			['urbanek', 'One of those costs more than this whole faculty.'],
			['kleinert', 'One day whole films will be made on computers.'],
			['urbanek', 'Nonsense.'],
			['kleinert', 'No actors, no sets. Everything on the computer.'],
			['urbanek', 'And who would go to see a film without actors?'],
			['kleinert', 'Children. Start with toys. Toys are plastic anyway.'],
			['urbanek', 'Nonsense, Kleinert. Twice.']],
		[['urbanek', 'Did you read? A mathematics professor found that the new Pentium divides wrongly.'],
			['kleinert', 'Nicely. Professor Nicely. He was counting twin primes.'],
			['urbanek', 'Intel says an ordinary user meets the error once in twenty-seven thousand years.'],
			['kleinert', 'Then it will happen to me on Monday.'],
			['kleinert', 'And Shor says a quantum computer would break every code.'],
			['urbanek', 'If anyone ever built one. At least Wiles has mended his proof of Fermat.'],
			['kleinert', 'Three hundred and fifty years. And the margin was too small.'],
			['urbanek', 'Wiles needed a hundred pages. Fermat was an optimist.'],
			['kleinert', 'Or Fermat had a Pentium.']],
		[['kleinert', 'Linux 1.0 came out in the spring.'],
			['urbanek', 'A student toy. Turbo Pascal 7 is all anyone needs.'],
			['kleinert', 'A Finnish student wrote a whole kernel. Alone.'],
			['urbanek', 'Tanenbaum told him he would not get a good grade for it. Rightly.'],
			['kleinert', 'And this Netscape browser?'],
			['urbanek', 'No future.'],
			['kleinert', 'The World Wide Web, Urbánek. Pages that link to pages, all over the world.'],
			['urbanek', 'We have Gopher.'],
			['kleinert', 'One day every company will have a page.'],
			['urbanek', 'And what would a company put on a page? Its telephone number?'],
			['kleinert', 'To start with.'],
			['urbanek', 'No future, Kleinert.']]
	],
	programs = [
		'writeln(\'Hello\');',
		'for i := 1 to 10 do writeln(i);',
		'10: writeln(\'Hello\'); goto 10;'
	];

export default {
	name: 'Informatics',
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
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'Corridor',
			polygon: [0, 40, 12, 44, 12, 199, 0, 199],
			walkTo: { x: 10, y: 182, dir: 'W' },
			exit: { room: 'schoolCorridor', entry: 'informatics' }
		},
		{
			id: 'monitors',
			name: 'Monitors',
			x: 34,
			y: 98,
			width: 192,
			height: 46,
			look: g => g.say('Rows of monitors full of Pascal. Begin, end, begin, end.')
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 136,
			y: 104,
			width: 40,
			height: 42,
			walkTo: { x: 166, y: 172, dir: 'N' },
			look: g => g.say('A school PC with Turbo Pascal on the screen.'),
			interact: program
		},
		{
			id: 'chipCard',
			name: 'Chip card',
			x: 262,
			y: 176,
			width: 8,
			height: 5,
			item: 'chipCard',
			visible: g => g.flag('kleinertDead'),
			draw: context => rect(context, 262, 176, 8, 5, '#d0c040'),
			look: g => g.say('A chip card. It fell out of Kleinert\'s pocket.')
		}
	]
};

async function program(g) {
	if (!g.flag('knowsKleinert')) {
		await g.say('The computers are no use to me. I don\'t even know who that is, talking over there.');
		return;
	}

	if (g.flag('kleinertDead') || g.flag('urbanekLecturing')) {
		await g.say('I have written enough programs for one day.');
		return;
	}

	await g.say('Turbo Pascal. Let\'s write something.');
	const choice = await g.choose(programs, { shuffle: true });
	await g.say(programs[choice]);
	if (choice === 0) {
		await g.say('urbanek', '...and Pascal, Kleinert, is a language for people who think.');
		await g.say('Not even a glance.');
	} else if (choice === 1) {
		await g.say('urbanek', 'Nice loop over there. Now, as I was saying...');
		await g.say('A nod from afar. Not enough.');
	} else
		await g.cutscene(gotoLecture);
}

async function gotoLecture(g) {
	const urbanek = g.actor('urbanek');
	await g.say('urbanek', 'GOTO?! In my classroom?');
	await g.walk(190, 176, 'urbanek');
	urbanek.face(g.player);
	await g.say('urbanek', 'Sit down, young man. Edsger Dijkstra, 1968. Let me explain to you why this is harmful...');
	await g.walk(146, 172, 'urbanek');
	urbanek.face('N');
	g.setFlag('urbanekLecturing');
	await g.say('kleinert', 'Hey! We were talking!');
}

function paintBackground(context, width) {
	//the linoleum in squares, the ceiling with its tubes, the wall with the same dado as in the corridor, and the door on the left
	paintLinoleum(context, [108, 114, 122, 133, 148, 168, 200], 170);
	rect(context, 0, 0, width, 24, '#e8e4d4');
	for (const x of [70, 206]) {
		polygon(context, [x, 4, x + 62, 5, x + 60, 10, x + 2, 9], '#b8b4a4');
		polygon(context, [x + 3, 5, x + 59, 6, x + 58, 8, x + 4, 7], '#ffffff');
	}

	paintOn(context, wall, 0, 1, 0, 1, '#dcd8c4', '#d0ccb6', 0.25);
	paintOn(context, wall, 0, 1, 0.97, 1, '#f0ece0');
	paintOn(context, wall, 0, 1, 0, 0.27, '#7a9c7a', '#6c8e6c', 0.2);
	paintOn(context, wall, 0, 1, 0.27, 0.285, '#3c5c44');
	paintOn(context, wall, 0, 1, 0, 0.035, '#5c4030');
	paintOn(context, side, 0, 1, 0, 1, '#c8c4ae');
	paintOn(context, side, 0, 1, 0, 0.27, '#6c8c6c');
	paintOn(context, side, 0.2, 1, 0, 0.72, '#4c2e18');
	paintOn(context, side, 0.34, 1, 0, 0.69, '#7c4c28');
	paintOn(context, side, 0.34, 0.5, 0, 0.69, '#ece0b4');

	paintWindow(context);
	paintBoard(context);
	paintPosters(context);
	paintPresident(context, 264, 34);
	paintTeacherDesk(context);
	for (const desk of desks)
		paintDesk(context, desk);
}

//the window with its blinds half down, and the radiator under it
function paintWindow(context) {
	rect(context, 24, 34, 34, 50, '#f4f0e4');
	rect(context, 27, 37, 13, 44, '#a4c8e4');
	rect(context, 42, 37, 13, 44, '#a4c8e4');
	for (const [x, y] of [[27, 72], [42, 69]]) {
		rect(context, x, y, 13, 81 - y, '#c88838');
		rect(context, x + 4, y - 3, 6, 4, '#d8a040');
	}

	for (let y = 36; y < 60; y += 3) {
		rect(context, 26, y, 30, 2, '#ece8d8');
		rect(context, 26, y + 2, 30, 1, '#b8b4a0');
	}

	rect(context, 55, 60, 1, 12, '#8c8878');
	rect(context, 22, 84, 38, 2, '#fffcf0');
	rect(context, 24, 91, 34, 18, '#b8b8ac');
	for (let x = 25; x < 57; x += 4)
		rect(context, x, 91, 3, 17, '#f0f0e4');
}

//the blackboard: a program with a beginning and an end, and the word that may not be used in here
function paintBoard(context) {
	polygon(context, [66, 38, 196, 39, 196, 89, 66, 87], '#8c5c34');
	polygon(context, [69, 41, 193, 42, 193, 86, 69, 84], '#24483a', '#2a5040', 0.3);
	rect(context, 70, 87, 122, 2, '#b47c48');
	rect(context, 150, 84, 9, 3, '#e8c850');
	for (const [x, color] of [[92, '#ffffff'], [98, '#ffffff'], [104, '#e89090']])
		rect(context, x, 86, 4, 1, color);

	const chalk = '#d8e4dc',
		box = (x, y, wide) => {
			rect(context, x, y, wide, 9, chalk);
			rect(context, x + 1, y + 1, wide - 2, 7, '#24483a');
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
	rect(context, 250, 126, 62, 15, '#7c4c28');
	rect(context, 254, 129, 24, 10, '#8c5830');
	rect(context, 284, 129, 24, 10, '#8c5830');
	polygon(context, [250, 117, 308, 117, 314, 124, 246, 124], '#b88450');
	rect(context, 246, 124, 68, 2, '#8c5c34');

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
function paintDesk(context, { x, foot, size }) {
	const wide = Math.round(78 * size),
		top = foot - Math.round(21 * size),
		deep = Math.round(9 * size),
		leg = Math.max(1, Math.round(2 * size)),
		part = (left, up, across, tall, color) =>
			rect(context, x + Math.round(left * size), top - Math.round(up * size),
				Math.max(1, Math.round(across * size)), Math.max(1, Math.round(tall * size)), color);

	//the cables hang down behind it
	track(context, [[0.4, 21], [0.44, 8], [0.6, 4], [0.7, 5]].map(([along, up]) => [x + wide * along, foot - up * size]), '#2c2c2c', 1);
	for (const left of [x + 2, x + wide - 2 - leg]) {
		rect(context, left, top, leg, foot - top, '#50585c');
		rect(context, left - 1, foot - 1, leg + 2, 1, '#34383c');
	}

	rect(context, x + 3, top + 2, wide - 6, Math.round(6 * size), '#8c6038');
	polygon(context, [x + 4, top - deep, x + wide - 4, top - deep, x + wide, top, x, top], '#c89c64', '#bc9058', 0.3);
	rect(context, x, top, wide, 2, '#94683c');

	//the case with its drives, and the monitor on it
	part(20, 13, 38, 10, '#00000028');
	part(20, 14, 36, 9, '#d4ccb4');
	part(20, 7, 36, 2, '#a8a088');
	part(41, 12, 12, 2, '#585848');
	part(41, 9, 12, 1, '#787868');
	part(23, 12, 7, 1, '#a8a088');
	part(23, 10, 7, 1, '#a8a088');
	part(32, 17, 12, 3, '#a8a088');
	part(22, 40, 32, 24, '#dcd4bc');
	part(22, 40, 32, 1, '#f0ead8');
	part(52, 40, 2, 24, '#b0a890');
	part(24, 38, 28, 19, '#8c846c');
	part(47, 18, 3, 1, '#40c840');

	//the keyboard, the mouse on its pad and some floppy disks
	part(22, 4, 26, 3, '#ece6d4');
	part(23, 3, 24, 1, '#a09880');
	part(52, 4, 11, 4, '#3c5c9c');
	part(56, 4, 4, 2, '#ece6d4');
	part(6, 6, 7, 4, '#303848');
	part(8, 6, 3, 1, '#c0c0c8');

	//the chair, seen from behind
	const seat = x + Math.round(60 * size);
	for (const left of [0, 12])
		rect(context, seat + Math.round(left * size), foot - Math.round(17 * size), leg, Math.round(19 * size), '#3c4448');
	rect(context, seat - 1, foot - Math.round(9 * size), Math.round(16 * size), Math.max(2, Math.round(3 * size)), '#a06c3c');
	rect(context, seat - 1, foot - Math.round(26 * size), Math.round(16 * size), Math.round(9 * size), '#b47c48');
	rect(context, seat - 1, foot - Math.round(26 * size), Math.round(16 * size), 1, '#d09c64');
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
			`#ffffff${Math.round((1 - age) * 170).toString(16).padStart(2, '0')}`);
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
		await g.say('Excuse me... no. I don\'t even know who that is.');
		return;
	}

	if (!g.flag('urbanekLecturing')) {
		await g.say('Mr. Kleinert?');
		await g.say('kleinert', 'Not now. We are in the middle of something.');
		return;
	}

	await g.say('kleinert', 'And who are you?');
	await g.say('Marinel Smith, Macrospore. I have some questions.');
	await g.say('kleinert', 'Questions! First, proof that you subscribe to Excalibur. Then the first copy of every game. And an interview on the cover.');
}

//Ludwig's receipt makes him talk, and the dark force takes him in the middle of the name
export async function showReceipt(g) {
	if (!g.flag('urbanekLecturing')) {
		await g.say('He doesn\'t even look at it. Urbánek has his full attention.');
		return;
	}

	await g.cutscene(async () => {
		const kleinert = g.actor('kleinert');
		await g.say('kleinert', '"Paid in full, ten years in advance." Ludwig wrote this? He would like the moon too, I suppose. Fine.');
		await g.say('kleinert', 'Listen. A dark force controls us all.');
		await g.say('kleinert', 'It already took one of us. Ask his friend, ask... Tick...');
		g.sound('heartbeat');
		await g.say('kleinert', 'Tick...');
		await g.wait(800);
		g.sound('thud');
		await g.narrate('Kleinert drops dead.');
		await g.say('urbanek', 'Kleinert? Kleinert! Somebody call an ambulance!');
		g.sound('siren');
		await g.narrate('The ambulance men carry Kleinert out of the classroom.');
		kleinert.visible = false;
		g.take('receipt');
		g.setFlag('kleinertDead');
		g.setFlag('urbanekLecturing', false);
		await g.say(['Tick... tick... His heart, ticking its last.', 'A dark force. Dark Force, like the label on the leaked disks?']);
		await g.say('urbanek', 'Poor Kleinert. He always said BASIC would be the death of him. Where was I?');
	});
}
