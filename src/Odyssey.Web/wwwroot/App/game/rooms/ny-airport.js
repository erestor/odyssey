import { dither, ellipse, fade, finish, gradient, polygon, rect, speckle, track } from '../../engine/paint.js';
import { smallLettering } from '../view.js';

//what the officer finds in Marinel's pockets, in this order, each worse than the last; the police keep all of it
const weapons = [
	{ item: 'waterPistol', officer: 'A gun!', marinel: 'A water pistol. It\'s green. Guns aren\'t green.' },
	{ item: 'rod', officer: 'A fishing rod. In your pocket.', marinel: 'It telescopes.' },
	{ item: 'softwareBadge', officer: 'A police badge. "SOFTWARE", in pencil. Impersonating an officer, too?', marinel: 'Only a software one.' },
	{ item: 'badge', officer: 'A police badge. Police of what?', marinel: 'It doesn\'t say. That\'s the beauty of it.' },
	{ item: 'bayonet', officer: 'A bayonet. Sir, this is getting worse.', marinel: 'It\'s for bread. Brazilian bread is very hard.' },
	{ item: 'magazine', officer: 'Ammunition. Of course.', marinel: 'Bitten, though. It hardly counts.' },
	{ item: 'launcher', officer: 'And what... what in God\'s name is THAT?', marinel: 'A Brazilian bullet launcher. It throws bullets, it doesn\'t fire them. Totally different.' },
	{ item: 'loadedLauncher', officer: 'And what... what in God\'s name is THAT? Is it loaded?', marinel: 'A Brazilian bullet launcher. Loaded, but it only throws them. Totally different.' }
];

//the last question before the cell; the sign over the checks says what not to answer
const questions = [
	{ marinel: 'A price list. It\'s sealed.', officer: 'Sealed. Of course it is.' },
	{ marinel: 'No, sir.', officer: 'That\'s what they all say.' },
	{ marinel: 'Only the bomb in the briefcase.' }
];

//the two booths of passport control, the posts of the ropes round the queue, and what the travellers wear
const booths = [100, 165],
	posts = [8, 36, 64, 92],
	coats = ['#4a5a7a', '#6a5a4a', '#7a3a3a', '#3a6a5a'],
	cabEvery = 9000,
	//how often the first of the queue leaves it, and how many pixels a traveller walks in a millisecond
	queueEvery = 6000,
	pace = 0.035;

//the arrival hall in New York: the checks, where the police already know about the unpaid ticket
export default {
	name: 'New York airport',
	music: 'newYork',
	background: paintBackground,
	walkArea: [0, 138, 320, 138, 320, 199, 0, 199],
	scaling: { top: 138, topScale: 0.88, bottom: 199, bottomScale: 1.05 },
	entries: {
		plane: { x: 30, y: 180, dir: 'E' }
	},
	onEnter: async (g, { entry }) => {
		if (entry !== 'plane')
			return;

		await g.cutscene(async () => {
			await g.narrate('New York.');
			await g.say('Back home, and nobody at the office knows. Let\'s keep it that way. Just walk through like a man with nothing to hide.');
		});
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'checks',
			name: 'Passport control',
			x: 100,
			y: 68,
			width: 110,
			height: 46,
			walkTo: { x: 150, y: 176, dir: 'E' },
			look: g => g.say('Passport control, then customs, then a lot of uniforms. Then New York.'),
			interact: arrest
		},
		{
			id: 'exit',
			name: 'Way out',
			x: 266,
			y: 2,
			width: 50,
			height: 50,
			walkTo: { x: 150, y: 176, dir: 'E' },
			look: g => g.say('The way out to the city. Behind the checks, of course.'),
			interact: arrest
		},
		{
			id: 'sign',
			name: 'Sign',
			x: 105,
			y: 12,
			width: 120,
			height: 28,
			look: g => g.say('"No fruit. No meat. No jokes about bombs." The last line is underlined. Twice.')
		},
		{
			id: 'travellers',
			name: 'Travellers',
			x: 8,
			y: 94,
			width: 88,
			height: 42,
			baseline: 135,
			draw: paintTravellers,
			look: g => g.say('Travellers, every one of them with a stamp in the passport and a paid ticket. Smug.')
		}
	]
};

//the police know the ticket was never paid; an officer empties Marinel's pockets, and the harmless things wait in the guard room.
//a joke about a bomb ends the game
export async function arrest(g) {
	await g.cutscene(async () => {
		await g.walk(150, 176);
		g.face(g.actor('customsOfficer'));
		await g.say('customsOfficer', 'Hold it. Mr. Marinel Smith?');
		await g.say('Who\'s asking?');
		await g.say('customsOfficer', 'The airline. Prague telexed us. One ticket to New York, never paid for.');
		await g.say('A misunderstanding. The money is on its way.');
		await g.say('customsOfficer', 'So are you. Empty your pockets, sir. Slowly.');
		for (const weapon of weapons.filter(weapon => g.has(weapon.item))) {
			g.take(weapon.item);
			await g.say('customsOfficer', weapon.officer);
			await g.say(weapon.marinel);
		}

		await g.say('customsOfficer', 'Anything else you want to tell me? Think before you answer, sir. There\'s a sign.');
		const answer = questions[await g.choose(questions.map(question => question.marinel), { shuffle: true })];
		await g.say(answer.marinel);
		if (!answer.officer)
			await jokeAboutBomb(g);

		await g.say('customsOfficer', answer.officer);
		await g.say('customsOfficer', 'Officers!');
		await g.say('policeman', 'You have the right to remain silent. Use it, pal.');
	});
	g.setFlag('nyStash', [...g.state.inventory]);
	g.state.inventory = [];
	await g.goTo('prisonCell', 'arrest');
}

async function jokeAboutBomb(g) {
	await g.say('customsOfficer', '...');
	await g.say('It was a joke.');
	g.sound('siren');
	await g.narrate('Forty policemen, six dogs and a robot later...');
	await g.say('customsOfficer', 'The judge liked it too. Twenty years.');
	await g.gameOver('Twenty years for one joke. When Marinel Smith gets out, nobody remembers what a floppy disk was.');
}

//the hall is seen from a gallery above the arrivals: a strip of the far wall, and the floor all the way down to the camera
function paintBackground(context, width, height) {
	paintWall(context, width);
	paintFloor(context, width, height);
	paintCustoms(context);
	for (const [index, x] of booths.entries())
		paintBooth(context, x, index + 1);

	rect(context, 146, 104, 18, 2, '#c8a848');
	rect(context, 145, 100, 2, 12, '#70747c');
	rect(context, 163, 100, 2, 12, '#70747c');
	paintRope(context, posts, 118);
	paintRope(context, [222, 250, 278], 158);
	finish(context, width, height, { light: '#f0f4f8', shade: '#2a2c44', tone: 0.15, vignette: 0.3, colors: 192 });
}

//the far wall: the flag, the welcome, the sign over the checks, the clock and the doors to the city
function paintWall(context, width) {
	dither(context, 0, 0, width, 52, '#c8ccd0', '#b8bcc2', 0.3);
	rect(context, 0, 0, width, 5, '#4a4e5a');
	for (let x = 12; x < width; x += 48) {
		rect(context, x, 2, 30, 2, '#f8f8e8');
		rect(context, x + 34, 5, 1, 41, '#a8acb2');
	}

	rect(context, 0, 46, width, 6, '#8a8e96');
	rect(context, 0, 46, width, 1, '#a8acb2');

	//the flag hangs from a pole with an eagle on top
	rect(context, 26, 6, 2, 49, '#c8a848');
	rect(context, 24, 3, 6, 3, '#c8a848');
	rect(context, 22, 4, 10, 1, '#e8c868');
	for (let column = 0; column < 26; column++) {
		const drop = Math.round(column / 8);
		for (let stripe = 0; stripe < 9; stripe++)
			rect(context, 28 + column, 9 + drop + stripe * 2, 1, 2, column < 11 && stripe < 5 ? '#2a3a8a' : stripe % 2 ? '#f0f0f0' : '#c02020');
	}

	for (let star = 0; star < 6; star++)
		rect(context, 29 + star % 3 * 3 + (star > 2 ? 1 : 0), 11 + Math.floor(star / 3) * 4, 1, 1, '#f0f0f0');

	rect(context, 62, 14, 36, 30, '#5a4a3a');
	rect(context, 63, 15, 34, 28, '#e8e0c8');
	rect(context, 65, 17, 30, 16, '#6890c8');
	rect(context, 65, 29, 30, 4, '#3a5a8a');
	for (const [x, tall] of [[67, 6], [71, 9], [86, 8], [90, 5]])
		rect(context, x, 30 - tall, 3, tall, '#4a4e6a');

	rect(context, 79, 22, 2, 8, '#70a890');
	rect(context, 78, 27, 4, 3, '#8a8a88');
	rect(context, 77, 19, 1, 4, '#70a890');
	rect(context, 77, 18, 1, 1, '#f8d040');
	smallLettering(context, 'WELCOME', 66, 36, '#2a3a5a');

	//the sign that the officer points to in the end
	rect(context, 105, 12, 120, 28, '#101018');
	rect(context, 106, 13, 118, 26, '#202028');
	smallLettering(context, 'NO FRUIT', 149, 15, '#f0f0f0');
	smallLettering(context, 'NO MEAT', 151, 22, '#f0f0f0');
	smallLettering(context, 'NO JOKES ABOUT BOMBS', 125, 29, '#f8d040');
	rect(context, 125, 35, 79, 1, '#f8d040');
	rect(context, 125, 37, 79, 1, '#f8d040');

	ellipse(context, 242, 26, 9, 9, '#3a3e4a');
	ellipse(context, 242, 26, 8, 8, '#f0f0e8');
	for (let hour = 0; hour < 12; hour++)
		rect(context, Math.round(242 + Math.sin(hour * Math.PI / 6) * 7), Math.round(26 - Math.cos(hour * Math.PI / 6) * 7), 1, 1, '#202028');

	track(context, [[242, 26], [245, 23]], '#202028', 1);
	track(context, [[242, 26], [242, 20]], '#202028', 1);
	smallLettering(context, 'NYC', 237, 38, '#5a5e6a');
	rect(context, 254, 5, 2, 4, '#3a3e4a');

	//the glass doors: the city in daylight
	rect(context, 266, 10, 50, 42, '#3a3e4a');
	rect(context, 269, 13, 44, 39, '#a8c8e8');
	for (const [x, tall] of [[269, 12], [275, 20], [282, 15], [288, 24], [296, 17], [303, 21], [309, 13]])
		rect(context, x, 40 - tall, 5, tall, x % 2 ? '#6a7a9a' : '#7c8cac');

	rect(context, 269, 40, 44, 12, '#5c5c60');
	rect(context, 269, 46, 44, 1, '#e8c030');
	rect(context, 280, 2, 22, 7, '#2a8a3a');
	smallLettering(context, 'EXIT', 283, 3, '#f0f0f0');
}

//grey terrazzo in big slabs that run away from the camera, with the lights and the daylight of the doors lying on it
function paintFloor(context, width, height) {
	gradient(context, 0, 52, width, height - 52, ['#a4a6a4', '#9a9c9a', '#8c8e8c', '#7e807e']);
	speckle(context, 0, 52, width, height - 52, '#b4b6b2', 700, 41);
	speckle(context, 0, 52, width, height - 52, '#70726e', 500, 42);
	for (let row = 1; row < 8; row++)
		rect(context, 0, Math.round(52 + 147 * (row / 8) ** 1.3), width, 1, '#7a7c7a');

	for (let column = -8; column <= 8; column++)
		track(context, [[160 + column * 26, 52], [160 + column * 46, height]], '#7a7c7a', 1);

	for (let x = 12; x < width; x += 48)
		polygon(context, [x, 53, x + 30, 53, x + 34 + (x - 160) / 6, 74, x - 4 + (x - 160) / 6, 74], fade('#f8f8e8', 0.14));

	polygon(context, [269, 52, 313, 52, 330, 112, 240, 112], fade('#d8e8f8', 0.22));
	rect(context, 8, 150, 304, 2, '#e8c030');
	speckle(context, 8, 150, 304, 2, '#9a9c9a', 60, 43);
	smallLettering(context, 'WAIT HERE', 40, 144, fade('#e8c030', 0.8));
}

//customs behind the checks: the X-ray machine with its belt, and the bin of fruit that never made it to New York
function paintCustoms(context) {
	rect(context, 224, 67, 38, 3, '#70747c');
	rect(context, 226, 70, 2, 6, '#4a4e5a');
	rect(context, 258, 70, 2, 6, '#4a4e5a');
	rect(context, 196, 56, 28, 20, '#4a4e5a');
	rect(context, 196, 56, 28, 5, '#6a6e7c');
	rect(context, 212, 63, 12, 8, '#101014');
	for (let x = 213; x < 224; x += 2)
		rect(context, x, 63, 1, 6, '#3a3e4a');

	rect(context, 199, 63, 9, 6, '#203a2a');
	rect(context, 201, 65, 4, 2, '#60c080');
	rect(context, 266, 64, 12, 12, '#3a6a3a');
	rect(context, 266, 64, 12, 2, '#4a8a4a');
	for (const [x, y, color] of [[268, 62, '#e88020'], [272, 61, '#c02020'], [275, 63, '#e8d030'], [270, 64, '#e8d030']])
		ellipse(context, x, y, 2, 2, color);

}

//a booth of passport control from above: its roof, the officer behind the glass, the desk and the number
function paintBooth(context, x, number) {
	polygon(context, [x + 2, 113, x + 47, 113, x + 50, 117, x - 1, 117], fade('#2a2c34', 0.3));
	rect(context, x + 21, 70, 2, 10, '#3a3e4a');
	polygon(context, [x + 4, 78, x + 41, 78, x + 45, 90, x, 90], '#9a9eaa', '#8a8e9a', 0.3);
	rect(context, x, 90, 45, 2, '#5a5e6a');
	rect(context, x, 92, 45, 21, '#6a6e7c');
	rect(context, x + 43, 92, 2, 21, '#4a4e5a');
	rect(context, x + 3, 93, 38, 11, '#a8c4d8');
	rect(context, x + 18, 94, 7, 6, '#d8b090');
	rect(context, x + 18, 93, 7, 2, '#3a2a1a');
	rect(context, x + 14, 100, 15, 4, '#c8d0e0');
	rect(context, x + 21, 100, 1, 4, '#2a3a5a');
	rect(context, x + 5, 94, 2, 9, fade('#f8f8f8', 0.5));
	rect(context, x + 2, 104, 41, 2, '#d8d8d0');
	rect(context, x + 19, 107, 7, 6, '#202028');
	smallLettering(context, `${number}`, x + 21, 108, '#f0f0f0');
}

//posts with a rope sagging from one to the next, their feet at the given height
function paintRope(context, at, feet) {
	for (const [index, x] of at.entries()) {
		if (index)
			track(context, [[at[index - 1] + 1, feet - 11], [(at[index - 1] + x) / 2, feet - 8], [x, feet - 11]], '#a02828', 1);

		rect(context, x, feet - 12, 2, 12, '#c8a848');
		rect(context, x - 1, feet - 13, 4, 2, '#e8c868');
		rect(context, x - 2, feet - 1, 6, 2, '#8a7430');
	}
}

//the lamps over the booths change, a stamp comes down, the camera pans, a bag rides through the X-ray, the clock and a cab go by
function paintLife(context, time) {
	const second = Math.floor(time / 1000) % 60 * Math.PI / 30,
		pan = Math.round(Math.sin(time / 2500) * 3),
		cab = time % cabEvery / 2600 * 70 - 22,
		bag = time % 7000 / 7000 * 52;

	for (const [index, x] of booths.entries()) {
		const open = Math.floor(time / 5000 + index) % 2,
			stamping = (time + index * 1300) % 2600 < 260;

		rect(context, x + 19, 65, 6, 6, '#202028');
		rect(context, x + 20, 66, 4, 4, open ? '#40e060' : '#e04030');
		rect(context, x + 21, 66, 1, 1, '#f8f8f8');
		rect(context, x + 30, stamping ? 101 : 98, 3, 3, '#2a3a5a');
		rect(context, x + 28, 100, 2, 3, '#c8d0e0');
	}

	track(context, [[242, 26], [Math.round(242 + Math.sin(second) * 6), Math.round(26 - Math.cos(second) * 6)]], '#c02020', 1);
	rect(context, 251 + pan, 8, 8, 4, '#2c2c34');
	rect(context, pan < 0 ? 250 + pan : 259 + pan, 9, 1, 2, '#70c8f0');
	rect(context, 254 + pan, 8, 1, 1, time % 1600 < 800 ? '#f02020' : '#601010');
	if (cab > -22 && cab < 44) {
		const from = Math.max(269, 269 + cab),
			to = Math.min(313, 269 + cab + 22);

		rect(context, from, 43, to - from, 5, '#f0c020');
		if (to - from > 12)
			rect(context, from + 5, 40, to - from - 10, 3, '#a0b8c8');
	}

	rect(context, 290, 13, 2, 39, '#3a3e4a');
	if (bag < 34)
		rect(context, 226 + bag, 62, 7, 5, '#7a4a2a');
}

//The queue moves on by itself, whatever Marinel is doing: every few seconds the first traveller walks to a booth, is stamped and leaves
//for the city through the gate, the others close up, and when only two are left three more come in from the plane.
function paintTravellers(context, time) {
	const now = time + queueEvery * 3,
		left = Math.floor(now / queueEvery) + 1,
		since = now % queueEvery;

	for (let who = left; who < left + 6; who++) {
		const place = who - left,
			moved = Math.min(1, Math.max(0, (since - place * 150) / 600)),
			came = (now - arrival(who)) * pace - 12;

		if (came > -12)
			paintTraveller(context, Math.min(76 - 16 * (place + 1) + 16 * moved, came), 130, who, came < 76 - 16 * place || moved % 1 > 0, time);
	}

	paintRope(context, posts, 134);
	for (let who = left - 3; who < left; who++) {
		const spot = along(wayOut(who), (now - who * queueEvery) * pace);
		if (spot)
			paintTraveller(context, spot[0], spot[1], who, spot[2], time);
	}
}

//when a traveller joins the queue: they come in threes, as soon as the three before them have left it
function arrival(who) {
	return (Math.floor(who / 3) * 3 - 2) * queueEvery + who % 3 * 1300;
}

//from the head of the queue to a booth, where the stamp takes its time, then through the gate between the booths and out to the city
function wayOut(who) {
	const booth = booths[who % 2] + 18;
	return [[76, 130], [booth, 126], [booth, 126, 5000 * pace], [151, 126], [151, 86], [286, 62]];
}

//where somebody is who has gone so far along a path, and whether he is walking; a point of the path may hold him up for a while
function along(path, gone) {
	for (let index = 1; index < path.length; index++) {
		const [x0, y0] = path[index - 1],
			[x1, y1, wait] = path[index],
			long = wait ?? Math.hypot(x1 - x0, y1 - y0);

		if (gone < long)
			return [x0 + (x1 - x0) * gone / long, y0 + (y1 - y0) * gone / long, !wait];

		gone -= long;
	}

	return null;
}

//a traveller with what he carries: a suitcase, a hat, a child or a bag from the duty-free
function paintTraveller(context, at, ground, who, walking, time) {
	const x = Math.round(at),
		feet = Math.round(ground) - (walking && Math.floor(time / 150) % 2 ? 1 : 0);

	rect(context, x + 2, feet - 8, 4, 8, '#3a3a3a');
	rect(context, x, feet - 24, 8, 17, coats[who % 4]);
	rect(context, x + 1, feet - 32, 6, 8, who % 3 ? '#d8b090' : '#8a6040');
	rect(context, x + 1, feet - 33, 6, 2, who % 2 ? '#3a2a1a' : '#b0a898');
	rect(context, x + 6, feet - 29, 1, 1, '#202028');
	if (who % 3 === 0)
		rect(context, x - 1, feet - 33, 9, 2, '#5a4a3a');
	if (who % 2) {
		rect(context, x + 10, feet - 9, 5, 9, '#7a4a2a');
		rect(context, x + 12, feet - 12, 1, 3, '#202028');
	}

	if (who % 5 === 2) {
		rect(context, x + 10, feet - 12, 5, 9, '#c03028');
		rect(context, x + 10, feet - 17, 5, 5, '#d8b090');
		rect(context, x + 11, feet - 3, 3, 3, '#3a3a3a');
	}

	if (who % 4 === 1)
		rect(context, x - 4, feet - 13, 4, 8, '#f0e040');
}
