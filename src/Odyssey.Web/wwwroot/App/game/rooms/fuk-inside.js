import { dither, rect } from '../../engine/paint.js';

//the four things that win Fuk over; he keeps score aloud as they come, in any order
const points = ['fukFilm', 'fukMusic', 'fukViolin', 'fukTracker'],
	scoreLines = ['One point.', 'That\'s two points.', 'Three points.', 'Four points. A perfect score.'];

//inside Fuk's bunker: computers old and new, robot parts, a violin and a piano
export default {
	name: 'Fuk\'s bunker',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 40, y: 182, dir: 'E', sound: 'steelDoor' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (!firstVisit)
			return;

		g.actor('fuk').face(g.player);
		await g.say('fuk', [
			'Macrospore. Olda said you\'d come. I don\'t talk.',
			'I watch, I play, I build. Talking is not on the list.'
		]);
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			x: 6,
			y: 96,
			width: 26,
			height: 60,
			walkTo: { x: 24, y: 176, dir: 'W' },
			look: g => g.say('The steel door, back to Českomoravská.'),
			exit: { room: 'fukBunker', entry: 'door' }
		},
		{
			id: 'spectrum',
			name: 'ZX Spectrum',
			x: 120,
			y: 124,
			width: 20,
			height: 8,
			look: g => g.say('A ZX Spectrum, plugged in. Rubber keys, worn shiny. Next to it a PC, also plugged in.'),
			interact: g => g.say('fuk', 'Hands off. If you want to hear it, ask.')
		},
		{
			id: 'violin',
			name: 'Violin',
			x: 226,
			y: 100,
			width: 10,
			height: 24,
			look: g => g.say('A violin on the wall. Well kept. Whether it is well played is another question.'),
			interact: g => g.say('fuk', 'Ask, and I play.')
		},
		{
			id: 'piano',
			name: 'Piano',
			x: 250,
			y: 108,
			width: 60,
			height: 48,
			look: g => g.say('An upright piano with a robot arm on top. The arm looks unfinished. So does the piano.'),
			interact: async g => {
				g.sound('piano');
				await g.narrate('Plink.');
				await g.say('fuk', 'Don\'t.');
			}
		},
		{
			id: 'video',
			name: 'Video',
			x: 160,
			y: 70,
			width: 44,
			height: 46,
			look: g => g.say('A television, a video recorder, a Betamax and a LaserDisc player. Every film, in every format.')
		},
		{
			id: 'parts',
			name: 'Pile of parts',
			x: 40,
			y: 128,
			width: 60,
			height: 28,
			look: g => g.say('Electronic parts, robot arms, cassettes and floppy disks. A tidy man would cry. Fuk is not a tidy man.'),
			interact: g => g.say('fuk', 'Everything in that pile has a place. The place is the pile.')
		}
	]
};

//Fuk owns the film already, but the gesture counts, and he reviews the box cover on the spot
export async function giveFilm(g) {
	g.take('film');
	await g.say('fuk', [
		'Neon Rain! I have it. On VHS, on Betamax and on LaserDisc.',
		'But look at that cover. Four stars for the cover, two for the film, five for the rain.',
		'I\'ll take it back to Brno myself. I go there for the tapes anyway. The gesture, though...'
	]);
	await score(g, 'fukFilm');
}

//the previous agent's mixtape: three bad songs, then the screech of a Spectrum program
export async function giveCassette(g) {
	g.take('cassette');
	await g.say('fuk', '"Mixtape 1989". Let\'s see what kind of man your predecessor was.');
	g.sound('screech');
	await g.narrate('Fuk plays the cassette. Three bad songs. Then a long, loud screech.');
	await g.say('fuk', [
		'That screech... that\'s a Spectrum loading!',
		'Sample Tracker III! I\'ve been hunting it for years!'
	]);
	await score(g, 'fukTracker');
}

//the blackout killed Andrew's receiver; Fuk rebuilds it around a part that wants a battery nobody makes any more
export async function rebuildReceiver(g) {
	g.take('deadReceiver');
	await g.say('fuk', 'What did you do to it? This was a perfectly good receiver. A Tesla. They built them to survive a war.');
	await g.say('A blackout.');
	g.sound('repair');
	await g.narrate('Fuk takes the receiver apart, swears in three languages and fits a part from the pile.');
	await g.say('fuk', [
		'There. But that part wants a battery nobody has made for thirty years. No shop sells one.',
		'A battery is only chemistry, though. Zinc, carbon, a few salts. Got a cellar full of chemicals?'
	]);
	await g.say('As it happens, I do.');
	await g.say('fuk', 'Then you\'ll need this. Copper wire, for the terminals. The rest is school chemistry.');
	g.setFlag('fukRebuilt');
	g.give('receiver');
	g.give('copperWire');
}

//the most shameless flattery is the right answer
export async function playSpectrum(g) {
	g.sound('spectrum');
	await g.narrate('Fuk plays a tune on the Spectrum. Three channels of beeps, all of them busy.');
	const praise = 'That\'s not a Spectrum. That\'s an orchestra in a rubber keyboard.',
		answers = ['Nice.', 'Very good, for an 8-bit computer.', praise, 'Could you turn it down a bit?'],
		answer = answers[await g.choose(answers, { shuffle: true })];

	await g.say(answer);
	if (answer !== praise) {
		await g.say('fuk', answer === 'Nice.' ? 'Nice is for postcards. No points.' : 'No points.');
		return;
	}

	await g.say('fuk', 'An orchestra. Yes. Somebody finally hears it.');
	await score(g, 'fukMusic');
}

//the violin is dreadful, so the praise must not be an outright lie
export async function playViolin(g) {
	g.sound('violin');
	await g.narrate('Fuk plays the violin. Somewhere in Prague, a dog howls along.');
	const truth = 'I\'ve never heard anything like it.',
		answers = ['Beautiful. Truly beautiful.', 'Maybe a little out of tune?', truth, 'Is there a cat in it?'],
		answer = answers[await g.choose(answers, { shuffle: true })];

	await g.say(answer);
	if (answer !== truth) {
		await g.say('fuk', answer === 'Beautiful. Truly beautiful.' ? 'Liar. I heard it too. No points.' : 'No points.');
		return;
	}

	await g.say('fuk', 'Nobody has. That\'s the point of it.');
	await score(g, 'fukViolin');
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
	await g.say('fuk', 'Olda\'s orders don\'t cover perfect scores. Ask.');
	await g.say('Where does Mr. Olda live?');
	await g.narrate('Fuk thinks hard.');
	await g.say('fuk', [
		'No idea. But the two at the top of the masthead might know.',
		'Uvula lives in a cave under Vyšehrad. Bring gold, or don\'t bother.',
		'And Cpt. Vlada has a house by Roztyly. He never opens the door. State your business and be quick.'
	]);
	g.setFlag('fukDone');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 156, '#6a6a62', '#5a5a52', 0.3);
	rect(context, 6, 96, 26, 60, '#4a4a50');

	//the desk with the Spectrum and the PC, the screens, the violin, the piano and the pile
	rect(context, 100, 132, 90, 4, '#5a4a3a');
	rect(context, 104, 136, 3, 20, '#3a2a1a');
	rect(context, 182, 136, 3, 20, '#3a2a1a');
	rect(context, 120, 126, 20, 6, '#1a1a1a');
	for (let x = 122; x < 138; x += 3)
		rect(context, x, 128, 2, 1, '#8a8a8a');

	rect(context, 121, 126, 18, 1, '#c02020');
	rect(context, 146, 108, 24, 20, '#c8c0b0');
	rect(context, 149, 111, 18, 13, '#203a5a');
	rect(context, 160, 70, 44, 32, '#2a2a2a');
	rect(context, 163, 73, 38, 24, '#3a6a8a');
	rect(context, 160, 104, 44, 4, '#1a1a1a');
	rect(context, 160, 110, 44, 4, '#2a2a2a');
	rect(context, 228, 100, 6, 16, '#8a4a1a');
	rect(context, 230, 116, 2, 8, '#2a1a10');
	rect(context, 250, 108, 60, 48, '#3a2418');
	rect(context, 254, 126, 52, 6, '#f0f0e8');
	for (let x = 256; x < 306; x += 5)
		rect(context, x, 126, 2, 3, '#1a1a1a');

	rect(context, 270, 96, 3, 12, '#9a9aa0');
	rect(context, 270, 96, 16, 3, '#9a9aa0');
	rect(context, 40, 140, 60, 16, '#5a5a5a');
	rect(context, 46, 134, 20, 8, '#3a6a3a');
	rect(context, 70, 130, 12, 12, '#9a9aa0');
	rect(context, 86, 136, 10, 6, '#2a2a6a');
	dither(context, 0, 156, width, height - 156, '#4a4a44', '#3a3a34', 0.3);
}
