import { dither, polygon, rect } from '../../engine/paint.js';

//the computer classroom, where Kleinert and Professor Urbánek talk about computer science of 1994 for as long as anyone listens.
//a program full of GOTO draws Urbánek away, and Kleinert can be spoken to
//
//The room is seen almost from the front, turned only a little, so the back wall comes gently nearer to the right.
//A place on it is given by how far along it is from the left (0-1) and how high up the wall (0-1).
const wall = (along, up = 0) => [320 * along, 140 + 16 * along - up * (150 + 20 * along)],
	screens = [0.06, 0.19, 0.32, 0.46],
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
	walkArea: [0, 152, 320, 168, 320, 199, 0, 199],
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
			id: 'door',
			name: 'Corridor',
			polygon: [0, 140, 14, 141, 14, 199, 0, 199],
			walkTo: { x: 10, y: 182, dir: 'W' },
			exit: { room: 'schoolCorridor', entry: 'informatics' }
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 147,
			y: 76,
			width: 39,
			height: 42,
			walkTo: { x: 166, y: 172, dir: 'N' },
			look: g => g.say('A school PC with Turbo Pascal on the screen.'),
			interact: program
		},
		{
			id: 'monitors',
			name: 'Monitors',
			x: 19,
			y: 71,
			width: 116,
			height: 50,
			look: g => g.say('Rows of monitors full of Pascal. Begin, end, begin, end.')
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

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, height, '#c8d0d8', '#b8c0c8', 0.25);
	polygon(context, [...wall(0), ...wall(1), width, height, 0, height], '#8a8a7a', '#7a7a6a', 0.3);
	rect(context, 0, 50, 14, 91, '#6a4a2a');
	paintOn(context, 0.36, 0.76, 0.52, 0.88, '#2a4a3a');

	//the row of computers on their desks
	for (const along of screens) {
		paintOn(context, along - 0.01, along, 0, 0.17, '#6a4a2a');
		paintOn(context, along + 0.12, along + 0.13, 0, 0.17, '#6a4a2a');
		paintOn(context, along - 0.015, along + 0.135, 0.17, 0.21, '#8a6a4a');
		paintOn(context, along, along + 0.12, 0.22, 0.44, '#c8c0b0');
		paintOn(context, along + 0.012, along + 0.108, 0.26, 0.42, '#1a2a8a');
	}
}

//a rectangle on the back wall, between two distances from its left end and two heights
function paintOn(context, from, to, low, high, color) {
	polygon(context, [...wall(from, high), ...wall(to, high), ...wall(to, low), ...wall(from, low)], color);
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
