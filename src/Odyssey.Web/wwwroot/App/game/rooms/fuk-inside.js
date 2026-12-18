import { ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { flatWall, paintCornerRoom, paintOn, plane } from '../view.js';

//the four things that win Fuk over; he keeps score aloud as they come, in any order
const points = ['fukFilm', 'fukMusic', 'fukViolin', 'fukTracker'],
	scoreLines = ['One point.', 'That\'s two points.', 'Three points.', 'Four points. A perfect score.'];

//the bunker is seen from its near right corner, looking left along the wall everything stands at; the steel door is at the far end
const long = plane(40, 136, 100, 320, 166, 176),
	short = plane(40, 136, 100, 0, 150, 130),
	wall = flatWall(long, 156, [-0.5, 0.8]),
	desk = wall.forward(5),
	pile = wall.forward(10),
	piano = wall.forward(12),
	//the colours the film throws into the room
	film = ['#3a6a8a', '#a0c0f8', '#f8e0a0', '#40686c', '#f0a070', '#c0e0b0', '#283c5c'];

//inside Fuk's bunker: computers old and new, robot parts, a violin and a piano
export default {
	name: 'Fuk\'s bunker',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 164, 40, 148, 320, 178, 320, 199, 0, 199],
	scaling: { top: 148, topScale: 0.8, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 62, y: 162, dir: 'S', sound: 'steelDoor' }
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
			name: 'Door',
			...wall.area(6, 96, 26, 60),
			walkTo: { x: 58, y: 158, dir: 'N' },
			look: g => g.say('The steel door, back to Českomoravská.'),
			exit: { room: 'fukBunker', entry: 'door' }
		},
		{
			id: 'spectrum',
			name: 'ZX Spectrum',
			...desk.area(120, 124, 20, 8),
			look: g => g.say('A ZX Spectrum, plugged in. Rubber keys, worn shiny. Next to it a PC, also plugged in.'),
			interact: g => g.say('fuk', 'Hands off. If you want to hear it, ask.')
		},
		{
			id: 'violin',
			name: 'Violin',
			...wall.area(226, 100, 10, 24),
			look: g => g.say('A violin on the wall. Well kept. Whether it is well played is another question.'),
			interact: g => g.say('fuk', 'Ask, and I play.')
		},
		{
			id: 'piano',
			name: 'Piano',
			...piano.area(250, 108, 60, 48),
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
			...wall.area(160, 70, 44, 46),
			look: g => g.say('A television, a video recorder, a Betamax and a LaserDisc player. Every film, in every format.')
		},
		{
			id: 'parts',
			name: 'Pile of parts',
			...pile.area(40, 128, 60, 28),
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
	paintCornerRoom(context, width, height, long, short, { ceiling: '#3a3a36', wall: '#6a6a62', wallDither: '#5a5a52', side: '#5a5a54', sideDither: '#4a4a44', floor: '#4a4a44', floorDither: '#3a3a34' });
	paintConcrete(context);
	paintDoor(context);
	paintCorner(context);
	polygon(context, [108, 158, 228, 171, 218, 187, 98, 174], '#7a3028', '#5c2420', 0.4);
	polygon(context, [112, 161, 224, 173, 216, 184, 104, 172], '#8c4434', '#7a3028', 0.4);
	polygon(context, [134, 166, 196, 173, 192, 179, 130, 172], '#c0a060', '#8c4434', 0.5);
	paintVideo(context);
	paintDesk(context);
	paintMusic(context);
	paintPile(context);
	finish(context, width, height, { light: '#f8e0b0', shade: '#16161e', tone: 0.2, vignette: 0.5, colors: 192 });
}

//raw concrete poured between boards, pipes and a duct under the ceiling, a caged lamp and the cables stapled along the wall
function paintConcrete(context) {
	for (let y = 10; y < 156; y += 15) {
		wall.paint(context, 0, y, 320, 1, fade('#2a2a26', 0.3));
		paintOn(context, short, 0, 1, 1 - y / 156, 1 - y / 156 + 0.008, fade('#2a2a26', 0.3));
	}

	for (const [x, y, tall] of [[52, 20, 40], [118, 34, 26], [214, 12, 50], [300, 30, 60]])
		wall.paint(context, x, y, 1, tall, fade('#7a5a3a', 0.35));

	wall.paint(context, 0, 14, 320, 6, '#4a4c50');
	wall.paint(context, 0, 14, 320, 1, '#7a7c80');
	wall.paint(context, 0, 24, 320, 3, '#6a4a3a');
	for (let x = 30; x < 320; x += 58)
		wall.paint(context, x, 12, 3, 16, '#2c2c30');

	wall.paint(context, 0, 50, 150, 1, '#1a1a1a');
	wall.paint(context, 150, 50, 1, 82, '#1a1a1a');
	wall.paint(context, 104, 34, 14, 9, '#2c2c30');
	wall.paint(context, 106, 36, 10, 6, '#f8e8a0');
	wall.paint(context, 109, 34, 1, 9, '#2c2c30');
	wall.paint(context, 113, 34, 1, 9, '#2c2c30');
	wall.paint(context, 110, 43, 1, 7, '#1a1a1a');
}

//the inside of the steel door, ajar, with the evening in the gap and the cable coming in under it
function paintDoor(context) {
	wall.paint(context, 3, 93, 32, 63, '#44443e');
	wall.paint(context, 6, 96, 26, 60, '#4a4a50');
	wall.paint(context, 6, 96, 22, 60, '#5c5e66');
	wall.paint(context, 6, 96, 22, 1, '#7c7e86');
	wall.paint(context, 28, 96, 4, 60, '#e8b070');
	wall.paint(context, 28, 96, 4, 24, '#b8a8b8');
	for (let y = 102; y < 154; y += 10)
		wall.paint(context, 8, y, 1, 1, '#2c2c32');

	ellipse(context, ...wall.at(17, 122), 4, 4, '#2c2c32');
	ellipse(context, ...wall.at(17, 122), 2, 2, '#8a8c94');
	track(context, [wall.forward(1).at(30, 156), wall.forward(6).at(60, 156), wall.forward(3).at(104, 156), wall.at(150, 132)], '#1a1a1a', 1);
	polygon(context, [...wall.at(28, 156), ...wall.at(33, 156), ...wall.forward(16).at(46, 156), ...wall.forward(16).at(34, 156)], fade('#e8b070', 0.2));
}

//where Fuk lives, on the short wall: a folding bed, a shelf of tins, a hot plate with a pot and a film calendar
function paintCorner(context) {
	polygon(context, [38, 138, 2, 151, 2, 159, 38, 146], '#6c7c5c', '#5c6c4c', 0.4);
	polygon(context, [38, 138, 28, 141, 28, 148, 38, 145], '#d8d4c4');
	polygon(context, [2, 159, 38, 146, 38, 149, 2, 163], '#3a3a40');
	rect(context, 3, 162, 1, 4, '#2c2c30');
	rect(context, 36, 149, 1, 4, '#2c2c30');
	paintOn(context, short, 0.15, 0.9, 0.5, 0.52, '#5a4a3a');
	for (const [at, color] of [[0.2, '#c03028'], [0.3, '#d8b830'], [0.4, '#c8c8c0'], [0.52, '#3a6a3a'], [0.62, '#c03028']])
		paintOn(context, short, at, at + 0.08, 0.52, 0.59, color);

	paintOn(context, short, 0.15, 0.9, 0.34, 0.36, '#5a4a3a');
	paintOn(context, short, 0.25, 0.6, 0.36, 0.38, '#2c2c30');
	paintOn(context, short, 0.3, 0.55, 0.38, 0.44, '#8a8c94');
	paintOn(context, short, 0.28, 0.57, 0.44, 0.45, '#c8c8c0');
	paintOn(context, short, 0.35, 0.75, 0.66, 0.86, '#e8e0c8');
	paintOn(context, short, 0.35, 0.75, 0.76, 0.86, '#28489c');
	paintOn(context, short, 0.45, 0.6, 0.78, 0.84, '#f8c030');
	for (let row = 0; row < 3; row++)
		paintOn(context, short, 0.4, 0.7, 0.68 + row * 0.025, 0.68 + row * 0.025 + 0.008, '#6a6a62');
}

//the television on its shelf with the three players stacked under it, tapes and discs above, film posters on both sides
function paintVideo(context) {
	wall.paint(context, 150, 58, 64, 2, '#3a2a1a');
	for (let x = 152; x < 196; x += 3)
		wall.paint(context, x, 50 + x % 2, 2, 8 - x % 2, ['#c03028', '#20242c', '#28489c', '#e8e0c8', '#3a6a3a'][x * 7 % 5]);

	for (let x = 197; x < 212; x += 2)
		wall.paint(context, x, 46, 1, 12, x % 4 ? '#c8c8c0' : '#d8b830');

	wall.paint(context, 160, 70, 44, 32, '#2a2a2a');
	wall.paint(context, 160, 70, 44, 1, '#4a4a4a');
	wall.paint(context, 156, 102, 52, 2, '#3a2a1a');
	wall.paint(context, 160, 104, 44, 5, '#1a1a1a');
	wall.paint(context, 164, 106, 14, 1, '#4a4a4a');
	wall.paint(context, 198, 106, 2, 1, '#40c040');
	wall.paint(context, 160, 110, 44, 6, '#3a3a40');
	wall.paint(context, 164, 112, 18, 2, '#1a1a1a');
	wall.paint(context, 196, 112, 4, 1, '#c03028');
	wall.paint(context, 158, 117, 48, 5, '#a8a8a0');
	wall.paint(context, 162, 119, 24, 1, '#5c5e66');
	wall.paint(context, 156, 122, 52, 2, '#3a2a1a');
	wall.paint(context, 158, 124, 2, 32, '#3a2a1a');
	wall.paint(context, 204, 124, 2, 32, '#3a2a1a');
	for (let x = 162; x < 202; x += 4)
		wall.paint(context, x, 142, 3, 14, ['#20242c', '#6c3c8c', '#c03028', '#28489c'][x % 3 + x % 2]);

	//a robot in a city of towers, and a man in a long coat in the rain
	wall.paint(context, 126, 58, 20, 28, '#e8e0c8');
	wall.paint(context, 127, 59, 18, 22, '#20243c');
	wall.paint(context, 129, 68, 4, 13, '#4a5478');
	wall.paint(context, 139, 64, 4, 17, '#4a5478');
	wall.paint(context, 134, 66, 4, 10, '#d8b830');
	wall.paint(context, 135, 68, 2, 1, '#c03028');
	wall.paint(context, 210, 66, 18, 26, '#e8e0c8');
	wall.paint(context, 211, 67, 16, 20, '#1c3a3c');
	wall.paint(context, 217, 72, 4, 15, '#101418');
	wall.paint(context, 218, 70, 2, 2, '#e8b080');
	for (let x = 212; x < 226; x += 3)
		wall.paint(context, x, 68 + x % 5, 1, 4, '#70c8c8');
}

//the desk: the Spectrum with its recorder and monitor, the PC, a soldering iron and a mug
function paintDesk(context) {
	wall.table(context, 100, 132, 90, 10, '#5a4a3a', '#3a2a1a');
	desk.paint(context, 103, 125, 14, 7, '#2c2c30');
	desk.paint(context, 105, 127, 10, 3, '#70747c');
	desk.paint(context, 120, 110, 20, 15, '#3a3a40');
	desk.paint(context, 120, 126, 20, 6, '#1a1a1a');
	for (let x = 122; x < 138; x += 3)
		desk.paint(context, x, 128, 2, 1, '#8a8a8a');

	for (const [index, color] of ['#c02020', '#d8d820', '#20a020', '#20a0d8'].entries())
		desk.paint(context, 134 + index, 130, 1, 2, color);

	desk.paint(context, 146, 108, 24, 20, '#c8c0b0');
	desk.paint(context, 149, 111, 18, 13, '#203a5a');
	desk.paint(context, 151, 113, 8, 1, '#a0c0e0');
	desk.paint(context, 151, 116, 12, 1, '#a0c0e0');
	desk.paint(context, 144, 128, 28, 4, '#b8b0a0');
	desk.paint(context, 173, 112, 10, 20, '#c8c0b0');
	desk.paint(context, 175, 115, 6, 2, '#2c2c30');
	desk.paint(context, 175, 120, 6, 1, '#2c2c30');
	desk.paint(context, 180, 128, 1, 1, '#40c040');
	desk.forward(5).paint(context, 108, 128, 5, 4, '#e8e0c8');
	desk.forward(5).paint(context, 108, 128, 5, 1, '#3a2418');
	track(context, [desk.forward(6).at(150, 131), desk.forward(4).at(164, 131)], '#c8c8c0', 1);
	track(context, [desk.forward(4).at(164, 131), desk.forward(3).at(170, 131)], '#a03028', 1);
}

//the violin on its hook with the bow and a music stand, and the upright piano with sheet music
function paintMusic(context) {
	const [x, y] = wall.at(231, 112);
	ellipse(context, x, y + 7, 4, 5, '#a85a20');
	ellipse(context, x, y, 3, 4, '#a85a20');
	rect(context, x - 1, y + 3, 3, 2, '#8a4418');
	rect(context, x, y - 14, 1, 16, '#2a1a10');
	rect(context, x - 1, y - 15, 3, 2, '#2a1a10');
	rect(context, x, y + 1, 1, 9, '#e8d8a0');
	track(context, [wall.at(240, 96), wall.at(238, 126)], '#c8a868', 1);
	track(context, [piano.at(242, 124), piano.at(242, 156)], '#2c2c30', 1);
	track(context, [piano.at(237, 156), piano.at(242, 150), piano.at(247, 156)], '#2c2c30', 1);
	piano.paint(context, 236, 110, 13, 12, '#2c2c30');
	piano.paint(context, 237, 111, 11, 9, '#f0f0e8');
	for (let row = 0; row < 3; row++)
		piano.paint(context, 238, 113 + row * 3, 9, 1, '#70747c');

	wall.box(context, 250, 108, 60, 48, 12, '#3a2418', '#4a3020', '#2a1810');
	piano.paint(context, 250, 108, 60, 1, '#5c3c28');
	piano.paint(context, 254, 126, 52, 6, '#f0f0e8');
	for (let x = 256; x < 306; x += 5)
		piano.paint(context, x, 126, 2, 3, '#1a1a1a');

	piano.paint(context, 254, 133, 52, 1, '#1a100c');
	piano.paint(context, 290, 111, 14, 11, '#f0f0e8');
	for (let row = 0; row < 3; row++)
		piano.paint(context, 291, 113 + row * 3, 12, 1, '#70747c');

	piano.paint(context, 268, 150, 4, 6, '#c8a030');
	piano.paint(context, 280, 150, 4, 6, '#c8a030');
}

//the pile that has a place for everything: crates of boards, robot arms, cassettes and floppy disks, spilling onto the floor
function paintPile(context) {
	const spill = pile.forward(8);
	wall.box(context, 40, 140, 60, 16, 10, '#5a4a3a', '#6c5a44', '#4a3a2a');
	pile.paint(context, 40, 147, 60, 1, '#3a2a1a');
	pile.paint(context, 69, 140, 1, 16, '#3a2a1a');
	pile.paint(context, 44, 132, 22, 9, '#3a6a3a');
	for (let x = 46; x < 64; x += 4) {
		pile.paint(context, x, 134, 2, 2, '#1a1a1a');
		pile.paint(context, x + 1, 138, 2, 1, '#d8b830');
	}

	pile.paint(context, 58, 126, 16, 7, '#2e5a34');
	pile.paint(context, 60, 128, 4, 3, '#c8c8c0');
	pile.paint(context, 68, 128, 3, 2, '#c03028');
	track(context, [pile.at(74, 140), pile.at(78, 120), pile.at(90, 112), pile.at(96, 118)], '#9a9aa0', 2);
	track(context, [pile.at(96, 118), pile.at(99, 115)], '#70747c', 1);
	track(context, [pile.at(96, 118), pile.at(99, 121)], '#70747c', 1);
	ellipse(context, ...pile.at(78, 120), 2, 2, '#c8a030');
	ellipse(context, ...pile.at(90, 112), 2, 2, '#c8a030');
	pile.paint(context, 82, 134, 10, 6, '#2a2a6a');
	pile.paint(context, 84, 135, 6, 2, '#e8e0c8');
	pile.paint(context, 90, 130, 9, 5, '#20242c');
	pile.paint(context, 92, 132, 5, 1, '#e8e0c8');
	for (const [x, y, color] of [[42, 152, '#20242c'], [52, 154, '#2a2a6a'], [60, 151, '#c03028'], [74, 154, '#20242c'], [88, 152, '#3a6a3a'], [104, 154, '#2a2a6a']]) {
		spill.paint(context, x, y, 6, 3, color);
		spill.paint(context, x + 1, y, 4, 1, '#c8c8c0');
	}
}

//the television plays, the Spectrum loads, a tape turns, the arm on the piano twitches and the lamp hums
function paintLife(context, time) {
	const frame = Math.floor(time / 300 + Math.sin(time / 1100) * 2 + 40),
		color = film[frame % film.length],
		twitch = time % 6200 < 500 ? Math.floor(time / 120) % 2 * 3 : 0,
		reel = Math.floor(time / 250) % 2;

	wall.paint(context, 163, 73, 38, 24, color);
	wall.paint(context, 163, 73, 38, 3, '#101010');
	wall.paint(context, 163, 94, 38, 3, '#101010');
	wall.paint(context, 168 + frame * 5 % 22, 82, 5, 12, fade('#101018', 0.7));
	wall.paint(context, 169 + frame * 5 % 22, 79, 3, 3, fade('#101018', 0.7));
	glow(context, ...wall.at(182, 86), 46, 34, color, 0.35);
	glow(context, ...wall.at(111, 39), 30, 22, '#f8e8a0', 0.5 + Math.sin(time / 90) * 0.04);

	//the border of a program that loads, for ever
	for (let row = 0; row < 11; row++)
		desk.paint(context, 122, 112 + row, 16, 1, (row + Math.floor(time / 70)) % 3 ? '#2020d8' : '#d8d820');

	desk.paint(context, 125, 114, 10, 7, '#c8c8c8');
	desk.paint(context, 126, 115, 6, 1, '#101010');
	desk.paint(context, 107 + reel, 128, 1, 1, '#f0f0f0');
	desk.paint(context, 112 - reel, 128, 1, 1, '#f0f0f0');

	//the robot arm on the piano
	piano.paint(context, 266, 104, 8, 4, '#70747c');
	track(context, [piano.at(270, 104), piano.at(271, 92), piano.at(284, 88 + twitch)], '#9a9aa0', 2);
	track(context, [piano.at(284, 88 + twitch), piano.at(288, 85 + twitch)], '#c8c8c0', 1);
	track(context, [piano.at(284, 88 + twitch), piano.at(288, 91 + twitch)], '#c8c8c0', 1);
	ellipse(context, ...piano.at(271, 92), 2, 2, '#c8a030');
}

//the film throws its colours over the room in front of the television
function paintFlicker(context, time) {
	const color = film[Math.floor(time / 300 + Math.sin(time / 1100) * 2 + 40) % film.length];
	polygon(context, [...wall.at(163, 97), ...wall.at(201, 97), 250, 199, 110, 199], fade(color, 0.07));
}
