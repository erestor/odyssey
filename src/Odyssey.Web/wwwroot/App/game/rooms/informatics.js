import { dither, rect } from '../../engine/paint.js';

//the computer classroom, where Kleinert and Professor Urbánek talk about computer science of 1994 for as long as anyone listens.
//a program full of GOTO draws Urbánek away, and Kleinert can be spoken to
const floor = 150,
	talk = [
		[['urbanek', 'Structured programming, Kleinert. Pascal. Procedures. Order.'],
			['kleinert', 'Line numbers never hurt anybody. 10 PRINT, 20 GOTO 10. Poetry.'],
			['urbanek', 'Dijkstra, 1968. "Go To Statement Considered Harmful." I have it framed.']],
		[['kleinert', 'Objects are the future. C++.'],
			['urbanek', 'C++ has no standard. Every compiler speaks its own dialect.'],
			['kleinert', 'The committee has just voted a template library into the draft.'],
			['urbanek', 'Give it four more years.']],
		[['urbanek', 'Have you seen that new book by the gang of four? Design Patterns.'],
			['kleinert', 'A cookbook.'],
			['kleinert', 'For people who cannot cook.']],
		[['urbanek', 'Knuth is still writing The Art of Computer Programming.'],
			['kleinert', 'Wasn\'t TeX supposed to take him a few months?'],
			['urbanek', 'People frame his reward cheques for finding errors. Nobody cashes them.']],
		[['kleinert', 'Remember the landing in Alien? The green wireframe on the Nostromo\'s monitors.'],
			['urbanek', 'And the dinosaurs in Jurassic Park last year. Computer graphics, in films.'],
			['kleinert', 'One day whole films will be made on computers.'],
			['urbanek', 'Nonsense.']],
		[['urbanek', 'Did you read? A mathematics professor found that the new Pentium divides wrongly.'],
			['kleinert', 'And Shor says a quantum computer would break every code.'],
			['urbanek', 'If anyone ever built one. At least Wiles has mended his proof of Fermat.']],
		[['kleinert', 'Linux 1.0 came out in the spring.'],
			['urbanek', 'A student toy. Turbo Pascal 7 is all anyone needs.'],
			['kleinert', 'And this Netscape browser?'],
			['urbanek', 'No future.']]
	],
	programs = [
		'writeln(\'Hello\');',
		'for i := 1 to 10 do writeln(i);',
		'10: writeln(\'Hello\'); goto 10;'
	];

export default {
	name: 'Informatics',
	background: paintBackground,
	walkArea: [0, floor, 320, floor, 320, 199, 0, 199],
	scaling: { top: floor, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 30, y: 182, dir: 'E' }
	},
	onEnter: g => {
		const urbanek = g.actor('urbanek'),
			lecturing = g.flag('urbanekLecturing');

		urbanek.x = lecturing ? 120 : 236;
		urbanek.y = lecturing ? 164 : 170;
		urbanek.face(lecturing ? 'N' : 'E');
		g.actor('kleinert').visible = !g.flag('kleinertDead');
	},
	objects: [
		{
			id: 'door',
			name: 'Corridor',
			polygon: [0, floor, 14, floor, 14, 199, 0, 199],
			walkTo: { x: 10, y: 182, dir: 'W' },
			exit: { room: 'schoolCorridor', entry: 'informatics' }
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 100,
			y: 104,
			width: 40,
			height: 30,
			walkTo: { x: 120, y: 160, dir: 'N' },
			look: g => g.say('A school PC with Turbo Pascal on the screen.'),
			interact: program
		},
		{
			id: 'monitors',
			name: 'Monitors',
			x: 20,
			y: 104,
			width: 70,
			height: 30,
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

//the endless talk: each listen plays the next topic
export async function listen(g) {
	const topic = (g.flag('talkTopic') ?? 0) % talk.length;
	g.setFlag('talkTopic', topic + 1);
	for (const [speaker, line] of talk[topic])
		await g.say(speaker, line);
}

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
	await g.walk(140, 164, 'urbanek');
	urbanek.face(g.player);
	await g.say('urbanek', 'Sit down, young man. Edsger Dijkstra, 1968. Let me explain to you why this is harmful...');
	await g.walk(120, 164, 'urbanek');
	urbanek.face('N');
	g.setFlag('urbanekLecturing');
	await g.say('kleinert', 'Hey! We were talking!');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, floor, '#c8d0d8', '#b8c0c8', 0.25);
	rect(context, 120, 20, 120, 50, '#2a4a3a');
	for (let x = 20; x < 150; x += 40) {
		rect(context, x, 104, 30, 22, '#c8c0b0');
		rect(context, x + 3, 107, 24, 15, '#1a2a8a');
		rect(context, x - 4, 126, 38, 8, '#8a6a4a');
	}
	dither(context, 0, floor, width, height - floor, '#8a8a7a', '#7a7a6a', 0.3);
}

//Kleinert talks only once Urbánek is busy with the GOTO lecture
export async function talkToKleinert(g) {
	if (!g.flag('knowsKleinert')) {
		await g.say('Excuse me... no. I don\'t even know who that is.');
		await listen(g);
		return;
	}

	if (!g.flag('urbanekLecturing')) {
		await g.say('Mr. Kleinert?');
		await g.say('kleinert', 'Not now. We are in the middle of something.');
		await listen(g);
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
		await g.say('kleinert', 'Tick...');
		await g.wait(800);
		await g.narrate('Kleinert drops dead.');
		await g.say('urbanek', 'Kleinert? Kleinert! Somebody call an ambulance!');
		await g.narrate('The ambulance men carry Kleinert out of the classroom.');
		kleinert.visible = false;
		g.take('receipt');
		g.setFlag('kleinertDead');
		g.setFlag('urbanekLecturing', false);
		await g.say(['Tick... tick... His heart, ticking its last.', 'A dark force. Dark Force, like the label on the leaked disks?']);
		await g.say('urbanek', 'Poor Kleinert. He always said BASIC would be the death of him. Where was I?');
	});
}
