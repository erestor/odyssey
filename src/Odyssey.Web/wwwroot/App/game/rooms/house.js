import { ellipse, polygon, rect } from '../../engine/paint.js';
import { marketNews } from './exchange.js';

//the hotline booths Marinel can call from the house, once he has been to their places; the Brno ones are closed in Act 2
const booths = [
	{ room: 'napoleonHouse', name: 'Napoleon\'s house, Brno', brno: true },
	{ room: 'street', name: 'The Street, Brno', brno: true },
	{ room: 'airport', name: 'Prague airport' }
];

//the games Marinel finishes on the computer for a review; each is finished by answering its riddle, and they come round again
const games = [
	{
		title: 'Castle of the Seven Keys. Macrospore, of course.',
		riddle: 'The gatekeeper asks: "What has keys but opens no locks?"',
		answers: ['A jailer.', 'A piano.', 'The seventh key.'],
		right: 1
	},
	{
		title: 'Space Courier 2. The sequel nobody asked for.',
		riddle: 'The ship wants the launch code: "the year the first man walked on the Moon".',
		answers: ['1957.', '1984.', '1969.'],
		right: 2
	},
	{
		title: 'The Mystery of the Mill. Ninety disks of mill.',
		riddle: 'The miller asks: "What gets wetter the more it dries?"',
		answers: ['A towel.', 'The river.', 'My flour, if you are clumsy.'],
		right: 0
	}
];

//Macrospore's safe house in Prague, left by the previous agent. Marinel sleeps, calls the hotline and goes out from here.
//the room is seen from its near right corner: the left wall and the back wall meet in the far corner, and the door is in the near
//wall, seen from behind. A place on a wall is given by how far along it is from the far corner (0-1) and how high up the wall (0-1).
const corner = 160,
	leftWall = (along, up = 0) => [corner * (1 - along), 100 + 50 * along - up * (86 + 74 * along)],
	backWall = (along, up = 0) => [corner + 160 * along, 100 + 40 * along - up * (86 + 64 * along)],
	radio = leftWall(0.56, 0.2);

export default {
	name: 'Safe house',
	music: 'indoors',
	background: paintBackground,
	walkArea: [8, 172, corner, 120, 312, 166, 316, 199, 4, 199],
	scaling: { top: 120, topScale: 0.8, bottom: 199, bottomScale: 1.1 },
	entries: {
		arrival: { x: 84, y: 188, dir: 'N' },
		door: { x: 84, y: 188, dir: 'N', sound: 'door' },
		booth: front(backWall, 0.86, 'S'),
		lab: { ...front(backWall, 0.66, 'S'), sound: 'door' },
		bed: front(leftWall, 0.5, 'S'),
		morning: front(leftWall, 0.5, 'S')
	},
	onEnter: async (g, { firstVisit, entry }) => {
		if (entry === 'morning' && !g.flag('woke'))
			return wakeUp(g);

		if (entry === 'bed' && g.flag('act2'))
			return wakeUpAgain(g);

		if (!firstVisit || entry !== 'arrival')
			return;

		await g.cutscene(async () => {
			await g.walk(150, 176);
			await g.say('So this is the safe house. The last agent took early retirement. Right.');
			await g.narrate('Left click to walk and interact. Right click to look. Your things are in the bag in the corner.');
		});
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			x: 58,
			y: 170,
			width: 54,
			height: 30,
			baseline: 900, //in the near wall, so in front of everybody
			draw: context => {
				rect(context, 58, 170, 54, 30, '#1a1008');
				rect(context, 62, 174, 46, 26, '#3a2414');
				rect(context, 100, 186, 3, 3, '#c8a848');
			},
			walkTo: { x: 84, y: 188, dir: 'S' },
			look: g => g.say('The way out to Prague.'),
			exit: { room: 'pragueMap', sound: 'door' }
		},
		{
			id: 'bed',
			name: 'Bed',
			...area(leftWall, 0.28, 0.72, -0.12, 0.16),
			walkTo: front(leftWall, 0.5, 'W'),
			look: g => g.say('A bed with a brass bedpost. The previous agent\'s, I suppose.'),
			interact: sleep
		},
		{
			id: 'pillow',
			name: 'Pillow',
			...area(leftWall, 0.28, 0.38, 0.1, 0.24),
			walkTo: front(leftWall, 0.34, 'W'),
			look: g => g.say(g.flag('rippedPillow') ? 'A pillow, ripped open. Feathers now, only feathers.' : 'A lumpy pillow. It rustles.'),
			interact: ripPillow
		},
		{
			id: 'computer',
			name: 'Computer',
			...area(backWall, 0.12, 0.28, 0.28, 0.54),
			walkTo: front(backWall, 0.2, 'N'),
			look: g => g.say('A PC with a disk drive. It could run anything Macrospore ever made.'),
			interact: g => g.flag('act2') ? flyZephyr(g) : writeReview(g)
		},
		{
			id: 'zephyr',
			name: 'Zephyr 3.0 box',
			...area(backWall, 0.42, 0.5, 0.55, 0.64),
			visible: g => g.flag('act2'),
			draw: context => {
				paintOn(context, backWall, 0.42, 0.5, 0.55, 0.64, '#5a8ac8');
				paintOn(context, backWall, 0.435, 0.485, 0.59, 0.62, '#e0e0e0');
			},
			walkTo: front(backWall, 0.46, 'N'),
			look: g => g.say('Zephyr 3.0 by Spectral Software, an original. The previous agent never got past the first mission.'),
			interact: async g => {
				if (g.flag('tookCard')) {
					await g.say('Only the manual is left. Four hundred pages on how to take off.');
					return;
				}

				g.give('registrationCard');
				g.setFlag('tookCard');
				await g.say('A registration card. "Join our elite pilots." Never filled in, of course.');
			}
		},
		{
			id: 'wardrobe',
			name: 'Wardrobe',
			...area(leftWall, 0.78, 0.96, 0, 0.72),
			walkTo: front(leftWall, 0.87, 'W'),
			look: g => g.say('A wardrobe. The previous agent\'s clothes, the previous agent\'s smell.'),
			interact: async g => {
				if (g.flag('tookJacket')) {
					await g.say('The rest is shirts. Ironed, at least.');
					return;
				}

				g.give('jacket');
				g.setFlag('tookJacket');
				await g.say('A tweed jacket with leather elbows. It fits, more or less. I\'ll keep it on.');
			}
		},
		{
			id: 'cassettes',
			name: 'Cassette rack',
			...area(leftWall, 0.3, 0.4, 0.5, 0.78),
			draw: paintCassettes,
			walkTo: front(leftWall, 0.4, 'W'),
			look: g => g.say('A rack of cassettes. The previous agent liked music. Or at least owned some.'),
			interact: async g => {
				if (g.flag('tookCassette')) {
					await g.say('The rest are blank. Or worse, they\'re not.');
					return;
				}

				g.give('cassette');
				g.setFlag('tookCassette');
				await g.say('"Mixtape 1989". The only one with a label.');
			}
		},
		{
			id: 'invitation',
			name: 'Invitation',
			x: 120,
			y: 180,
			width: 10,
			height: 6,
			item: 'invitation',
			visible: g => g.flag('invitationArrived'),
			draw: context => rect(context, 120, 181, 10, 5, '#f0e8d8'),
			walkTo: { x: 124, y: 190, dir: 'N' },
			look: g => g.say('A letter, pushed through the letter slot.'),
			pickUpText: '"To an elite pilot." Spectral Software invites me to tour their headquarters.'
		},
		{
			id: 'fridge',
			name: 'Fridge',
			...area(backWall, 0.4, 0.53, 0, 0.55),
			walkTo: front(backWall, 0.46, 'N'),
			look: g => g.say('A fridge. It hums in Czech.'),
			interact: openFridge,
			useItem: {
				waterTray: freezeTray,
				iceTray: g => g.say('An empty tray freezes into an empty tray. Water first.')
			}
		},
		{
			id: 'tap',
			name: 'Tap',
			...area(leftWall, 0.06, 0.2, 0.28, 0.54),
			walkTo: front(leftWall, 0.13, 'W'),
			look: g => g.say('A tap over a little sink. Prague water: it tastes of pipes, but honestly.'),
			interact: g => g.say('I\'m not thirsty. Not for this.'),
			useItem: {
				bottle: async g => {
					g.sound('tap');
					g.take('bottle');
					g.give('waterBottle');
					await g.say('A bottle of water. Prague\'s finest, from the tap.');
				},
				iceTray: async g => {
					g.sound('tap');
					g.take('iceTray');
					g.give('waterTray');
					await g.say('Water in every compartment. Uvula\'s treasury, liquidated.');
				},
				waterPistol: async g => {
					g.sound('tap');
					await g.say('Filled to the brim. Now it\'s a toy that shoots water. Still a toy.');
				},
				waterBottle: g => g.say('It\'s full already.'),
				waterTray: g => g.say('It\'s full already.')
			}
		},
		{
			id: 'lab',
			name: 'Cellar door',
			...area(backWall, 0.58, 0.74, 0, 0.7),
			walkTo: front(backWall, 0.66, 'N'),
			look: g => g.say('The cellar door. The previous agent did chemistry down there. Or something like it.'),
			exit: { room: 'lab', entry: 'house' }
		},
		{
			id: 'booth',
			name: 'Phone booth',
			...area(backWall, 0.8, 0.97, 0, 0.8),
			walkTo: front(backWall, 0.86, 'N'),
			look: g => g.say('A Macrospore hotline booth, right here in the house. It connects to the booths of the places I know.'),
			interact: callHotline
		},
		{
			id: 'pencils',
			name: 'Pencils',
			...area(backWall, 0.06, 0.12, 0.26, 0.31),
			item: 'pencils',
			draw: context => {
				const [x, y] = backWall(0.07, 0.27);
				rect(context, x - 2, y + 2, 8, 1, '#e0c040');
				rect(context, x - 3, y + 4, 8, 1, '#e0c040');
			},
			walkTo: front(backWall, 0.1, 'N'),
			look: g => g.say('Four pencils by the computer. The previous agent wrote things down. Then took early retirement.')
		},
		{
			id: 'floppy',
			name: 'Floppy disk',
			...area(backWall, 0.29, 0.34, 0.26, 0.31),
			item: 'floppy',
			draw: context => rect(context, backWall(0.3)[0] - 3, backWall(0.3, 0.27)[1] + 2, 6, 4, '#3a3a3a'),
			walkTo: front(backWall, 0.3, 'N'),
			look: g => g.say('A floppy disk the previous agent left by the computer.')
		},
		{
			id: 'mouseHole',
			name: 'Mouse hole',
			...area(leftWall, 0.225, 0.265, 0, 0.08),
			walkTo: front(leftWall, 0.22, 'W'),
			look: g => g.say('Thirty years ago, there\'d have been something in here.'),
			interact: g => g.say('I\'d rather not put my hand in there.')
		},
		{
			id: 'night',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 1000,
			visible: g => g.flag('night'),
			draw: context => {
				rect(context, 0, 0, 320, 200, 'rgba(0, 0, 24, 0.7)');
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
			await g.say('Good night, Prague.');
			g.sound('snore');
			await g.narrate('Marinel sleeps.');
		});
		if (g.has('workingReceiver'))
			await nightShow(g);

		g.setFlag('days', (g.flag('days') || 0) + 1);
		await g.goTo('house', 'bed');
		return;
	}

	if (!g.flag('tired') || g.flag('dreamDone')) {
		await g.say('I\'m not tired.');
		return;
	}

	await g.cutscene(async () => {
		await g.say('Finally. A bed. Jet lag, Napoleon, Czechoslovakia... I mean, the Czech Republic...');
		await g.wait(800);
		await g.narrate('Marinel dreams...');
	});

	//the normal inventory is put away during the dream
	g.setFlag('dreamStash', [...g.state.inventory]);
	g.state.inventory = [];
	await g.goTo('elbaStudy', 'start');
}

//finishing a game for a review, the side quest that pays for another ticket to Brazil
async function writeReview(g) {
	if (!g.has('floppy')) {
		await g.say('I could finish a game and review it, but I have nothing to save the review on.');
		return;
	}

	if (g.flag('reviewReady')) {
		await g.say('There is a review on the floppy disk already. Ludwig first.');
		return;
	}

	const count = g.flag('reviews') || 0,
		game = games[count % games.length];

	await g.say(game.title);
	await g.say(game.riddle);
	if (await g.choose(game.answers, { shuffle: true }) !== game.right) {
		await g.say('Game over. Nobody will read a review of a game I couldn\'t finish.');
		return;
	}

	g.sound('fanfare');
	await g.say('Finished! Now the review: "Long, but at least it ends."');
	g.sound('floppyDrive');
	await g.narrate('Marinel saves the review on the floppy disk.');
	g.setFlag('reviews', count + 1);
	g.setFlag('reviewReady');
}

//flying Zephyr 3.0 to the end, the proof Bob wants; the end shows the password for the registration card
async function flyZephyr(g) {
	if (g.flag('zephyrDone')) {
		await g.say('I finished Zephyr 3.0 already. The password at the end was CONTRAIL.');
		return;
	}

	await g.say('Zephyr 3.0. The previous agent\'s save: mission one, crashed into a hangar.');
	g.sound('flyingGame');
	await g.narrate('Marinel flies mission after mission, until the last one.');
	await g.say('The last mission. Fuel low, a crosswind, the runway ahead. The manual says: "Always land..."');
	if (await g.choose(['...with the wind behind you, for speed."', '...into the wind."', '...on the hangar, like the previous agent."'], { shuffle: true }) !== 1) {
		g.sound('crash');
		await g.say('Crashed. The previous agent and I have that in common now.');
		return;
	}

	g.sound('fanfare');
	await g.narrate('The end credits roll. Then a password: CONTRAIL.');
	await g.say('Only one pilot in a thousand sees this. Now I\'m one of them.');
	g.setFlag('zephyrDone');
}

//a new morning in Act 2; the invitation arrives the morning after the card was posted
//the Richard John Night Show: Olda's address is hidden in the dedications for the Score staff. It repeats every night.
async function nightShow(g) {
	g.setFlag('night');
	await g.cutscene(async () => {
		g.sound('crackle');
		await g.narrate('Midnight. Marinel switches on the receiver.');
		await g.say('radio', [
			'Good evening, night owls, and good morning, insomniacs.',
			'This is RJ-99, the Richard John Night Show, on a frequency nobody gave us.',
			'Tonight\'s dedications, as always, for those who know who they are.',
			'First, for Jarmila in Kladno, from somebody still waiting by the phone. Jarmila, the phone works.',
			'"Ring Me Never", by the Wet Pavements.'
		]);
		g.sound('songBad');
		await g.narrate('A song plays. It is not good.');
		await g.say('radio', [
			'Next, from a friend who lives up high and keeps cool.',
			'"For our friend at the end of the green line, and not the end where Irena lives."',
			'"Last Stop", by Signal Box.'
		]);
		g.sound('songSynthesiser');
		await g.narrate('Something with a lot of synthesiser plays.');
		await g.say('radio', [
			'A request in the form of orders, from a captain who did not give his name.',
			'"And for the boss, who sits in meetings until six and only then gets to do any real work. Hang in there. Over."',
			'"Overtime", by the Punch Clocks.'
		]);
		g.sound('songTimeClock');
		await g.narrate('A song with a time clock in the rhythm section plays.');
		await g.say('radio', [
			'And a request from under Vyšehrad, with a bill: the next one will cost us a bar of gold. This one is a free sample.',
			'Nothing this week from our friend with the joystick. Andrew, if you can hear this... No. You can\'t.',
			'That\'s all for tonight. Sleep well, and tell nobody where you heard it.'
		]);
		g.sound('static');
		await g.narrate('Static.');
		if (!g.flag('radioDone')) {
			await g.say([
				'The end of the green line, and not the end where Irena lives. Irena lives at Skalka. The other end is Dejvická.',
				'And a boss in meetings until six, who only then gets to do any real work. A businessman by day...',
				'Olda is in Dejvice. After six.'
			]);
		}
	});
	g.setFlag('radioDone');
	g.setFlag('night', false);
}

async function wakeUpAgain(g) {
	await g.narrate('The next morning.');
	const news = marketNews(g);
	if (news)
		await g.narrate(news);

	if (!g.flag('cardPosted') || g.flag('invitationArrived'))
		return;

	g.setFlag('invitationArrived');
	g.sound('letterbox');
	await g.narrate('Something drops through the letter slot.');
}

//the fridge holds the empty bottle, and freezes a tray of water overnight
async function openFridge(g) {
	const frozenOn = g.flag('trayInFridge');
	if (frozenOn !== undefined && frozenOn !== false) {
		if ((g.flag('days') || 0) <= frozenOn) {
			await g.say('Still water. Ice takes a night.');
			return;
		}

		g.setFlag('trayInFridge', false);
		g.give('iceCubes');
		await g.say('Frozen hard. A whole tray of ice cubes.');
		return;
	}

	if (!g.flag('act2') || g.flag('tookBottle')) {
		await g.say('Empty, apart from a light that works.');
		return;
	}

	g.setFlag('tookBottle');
	g.give('bottle');
	await g.say('An empty bottle, kept cold. The only thing in here.');
}

async function freezeTray(g) {
	g.take('waterTray');
	g.setFlag('trayInFridge', g.flag('days') || 0);
	await g.say('In it goes. Ice takes a night.');
}

//the pillow rustles because the previous agent kept his savings in it; Marinel rips it open only once Uvula wants gold
async function ripPillow(g) {
	if (g.flag('rippedPillow')) {
		await g.say('Only feathers left. And a few more on me.');
		return;
	}

	if (!g.flag('uvulaWantsGold')) {
		await g.say('Something in it rustles. The previous agent\'s business, not mine. For now.');
		return;
	}

	g.sound('rip');
	g.setFlag('rippedPillow');
	g.give('savings');
	await g.narrate('Marinel rips the pillow open. Feathers, and banknotes.');
	await g.say('The previous agent\'s savings. Not enough for a pile of gold. Unless it grows.');
}

//the morning after the Pirate's arrest, the start of Act 2
async function wakeUp(g) {
	await g.cutscene(async () => {
		await g.narrate('Prague, the next morning.');
		await g.say('One letter. How hard can it be?');
	});
	g.setFlag('woke');
}

async function callHotline(g) {
	const places = booths.filter(booth => g.state.visited[booth.room] && !(booth.brno && g.flag('act2')));
	if (!places.length) {
		await g.say('The hotline only connects to the booths of places I have been to. So far, none.');
		return;
	}

	const choice = await g.choose([...places.map(booth => booth.name), 'Hang up.']);
	g.sound(choice < places.length ? 'dial' : 'hangUp');
	if (choice < places.length)
		await g.goTo(places[choice].room, 'booth');
}

function paintCassettes(context, time, g) {
	paintOn(context, leftWall, 0.3, 0.4, 0.5, 0.78, '#5a3a20');
	for (let row = 0; row < 6; row++) {
		const up = 0.74 - row * 0.04;
		paintOn(context, leftWall, 0.31, 0.39, up - 0.028, up, row === 0 && !g.flag('tookCassette') ? '#e0c040' : '#3a3a3a');
	}
}

//the rectangle of the screen that a piece of a wall takes up, for a hotspot
function area(wall, from, to, low, high) {
	const xs = [wall(from)[0], wall(to)[0]],
		ys = [wall(from, low)[1], wall(to, low)[1], wall(from, high)[1], wall(to, high)[1]],
		x = Math.round(Math.min(...xs)),
		y = Math.round(Math.min(...ys));

	return { x, y, width: Math.round(Math.max(...xs)) - x, height: Math.round(Math.max(...ys)) - y };
}

//where Marinel stands on the floor in front of a place on a wall, facing the given way
function front(wall, along, dir) {
	const [x, y] = wall(along);
	return { x: Math.round(x + (wall === leftWall ? 12 : -8)), y: Math.round(y + 28), dir };
}

//a rectangle on a wall, between two distances from the corner and two heights
function paintOn(context, wall, from, to, low, high, color) {
	polygon(context, [...wall(from, high), ...wall(to, high), ...wall(to, low), ...wall(from, low)], color);
}

//a piece of furniture standing against a wall and coming out of it into the room
function paintBox(context, wall, from, to, high, out, top, face) {
	const shift = wall === leftWall ? [out, out * 0.8] : [-out * 0.7, out],
		moved = (along, up) => [wall(along, up)[0] + shift[0], wall(along, up)[1] + shift[1]];

	polygon(context, [...wall(from, high), ...wall(to, high), ...moved(to, high), ...moved(from, high)], top);
	polygon(context, [...moved(from, high), ...moved(to, high), ...moved(to, 0), ...moved(from, 0)], face);
}

function paintBackground(context, width, height) {
	rect(context, 0, 0, width, height, '#c8b898');
	polygon(context, [...leftWall(1), ...leftWall(0), ...leftWall(0, 1), ...leftWall(1, 1)], '#a08a6a', '#8a7458', 0.35);
	polygon(context, [...backWall(0), ...backWall(1), ...backWall(1, 1), ...backWall(0, 1)], '#947e60', '#806c50', 0.35);
	polygon(context, [...leftWall(1), ...leftWall(0), ...backWall(1), width, height, 0, height], '#6a4a30', '#5a3a24', 0.4);
	paintOn(context, leftWall, 0, 1, 0, 0.04, '#5a4030');
	paintOn(context, backWall, 0, 1, 0, 0.04, '#5a4030');

	//on the left wall the sink with the tap, the mouse hole, the bed under the window and the wardrobe
	paintBox(context, leftWall, 0.06, 0.2, 0.36, 8, '#c8c8c8', '#a8a8a8');
	rect(context, Math.round(leftWall(0.13)[0]), Math.round(leftWall(0.13, 0.52)[1]), 2, 10, '#a8a8b0');
	rect(context, Math.round(leftWall(0.13)[0]), Math.round(leftWall(0.13, 0.52)[1]), 7, 2, '#a8a8b0');
	ellipse(context, Math.round(leftWall(0.245)[0]), Math.round(leftWall(0.245, 0.03)[1]), 3, 3, '#1a1008');
	paintOn(context, leftWall, 0.46, 0.66, 0.45, 0.82, '#5a4030');
	paintOn(context, leftWall, 0.47, 0.555, 0.47, 0.8, '#3a5a8a');
	paintOn(context, leftWall, 0.565, 0.65, 0.47, 0.8, '#3a5a8a');
	paintOn(context, leftWall, 0.265, 0.28, 0, 0.32, '#c8a848');
	paintBox(context, leftWall, 0.28, 0.72, 0.14, 14, '#a04040', '#8a3030');
	paintBox(context, leftWall, 0.29, 0.38, 0.18, 9, '#e8e0d0', '#d0c8b8');
	paintOn(context, leftWall, 0.78, 0.96, 0, 0.72, '#6a4a2a');
	paintOn(context, leftWall, 0.868, 0.874, 0.02, 0.7, '#4a3018');
	paintOn(context, leftWall, 0.85, 0.858, 0.34, 0.38, '#c8a848');
	paintOn(context, leftWall, 0.884, 0.892, 0.34, 0.38, '#c8a848');

	//on the back wall the desk with the computer, the fridge, the cellar door and the phone booth
	paintBox(context, backWall, 0.06, 0.34, 0.26, 10, '#6a4a2a', '#5a3a20');
	paintOn(context, backWall, 0.12, 0.28, 0.28, 0.54, '#c8c0b0');
	paintOn(context, backWall, 0.14, 0.26, 0.33, 0.51, '#204060');
	paintOn(context, backWall, 0.4, 0.53, 0, 0.55, '#e0e0e0');
	paintOn(context, backWall, 0.4, 0.53, 0.36, 0.37, '#a8a8a8');
	paintOn(context, backWall, 0.505, 0.515, 0.22, 0.32, '#8a8a8a');
	paintOn(context, backWall, 0.57, 0.75, 0, 0.72, '#4a3018');
	paintOn(context, backWall, 0.58, 0.74, 0, 0.7, '#6a4a2a');
	paintOn(context, backWall, 0.71, 0.725, 0.32, 0.36, '#c8a848');
	paintOn(context, backWall, 0.8, 0.97, 0, 0.8, '#c02020');
	paintOn(context, backWall, 0.825, 0.945, 0.38, 0.74, '#8ab0d0');
	paintOn(context, backWall, 0.86, 0.91, 0.2, 0.33, '#202020');
}
