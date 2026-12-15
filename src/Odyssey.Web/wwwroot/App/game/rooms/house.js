import { dither, ellipse, gradient, rect } from '../../engine/paint.js';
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
export default {
	name: 'Safe house',
	music: 'indoors',
	background: paintBackground,
	walkArea: [10, 150, 310, 150, 316, 199, 4, 199],
	scaling: { top: 150, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		arrival: { x: 40, y: 176, dir: 'E' },
		door: { x: 40, y: 176, dir: 'E', sound: 'door' },
		booth: { x: 270, y: 170, dir: 'W' },
		lab: { x: 256, y: 162, dir: 'S', sound: 'door' },
		bed: { x: 118, y: 172, dir: 'S' },
		morning: { x: 118, y: 172, dir: 'S' }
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
			x: 14,
			y: 90,
			width: 26,
			height: 62,
			walkTo: { x: 32, y: 160, dir: 'W' },
			look: g => g.say('The way out to Prague.'),
			exit: { room: 'pragueMap', sound: 'door' }
		},
		{
			id: 'bed',
			name: 'Bed',
			x: 80,
			y: 132,
			width: 70,
			height: 26,
			walkTo: { x: 118, y: 166, dir: 'N' },
			look: g => g.say('A bed with a brass bedpost. The previous agent\'s, I suppose.'),
			interact: sleep
		},
		{
			id: 'pillow',
			name: 'Pillow',
			x: 80,
			y: 131,
			width: 18,
			height: 9,
			walkTo: { x: 100, y: 166, dir: 'N' },
			look: g => g.say(g.flag('rippedPillow') ? 'A pillow, ripped open. Feathers now, only feathers.' : 'A lumpy pillow. It rustles.'),
			interact: ripPillow
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 172,
			y: 108,
			width: 30,
			height: 26,
			walkTo: { x: 186, y: 160, dir: 'N' },
			look: g => g.say('A PC with a disk drive. It could run anything Macrospore ever made.'),
			interact: g => g.flag('act2') ? flyZephyr(g) : writeReview(g)
		},
		{
			id: 'zephyr',
			name: 'Zephyr 3.0 box',
			x: 220,
			y: 86,
			width: 16,
			height: 10,
			visible: g => g.flag('act2'),
			draw: context => {
				rect(context, 220, 86, 16, 10, '#5a8ac8');
				rect(context, 223, 88, 10, 3, '#e0e0e0');
			},
			walkTo: { x: 228, y: 160, dir: 'N' },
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
			x: 44,
			y: 86,
			width: 26,
			height: 64,
			walkTo: { x: 58, y: 162, dir: 'N' },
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
			x: 120,
			y: 70,
			width: 20,
			height: 30,
			draw: paintCassettes,
			walkTo: { x: 130, y: 160, dir: 'N' },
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
			x: 44,
			y: 150,
			width: 10,
			height: 6,
			item: 'invitation',
			visible: g => g.flag('invitationArrived'),
			draw: context => rect(context, 44, 151, 10, 5, '#f0e8d8'),
			walkTo: { x: 52, y: 166, dir: 'W' },
			look: g => g.say('A letter, pushed through the letter slot.'),
			pickUpText: '"To an elite pilot." Spectral Software invites me to tour their headquarters.'
		},
		{
			id: 'fridge',
			name: 'Fridge',
			x: 218,
			y: 96,
			width: 22,
			height: 54,
			walkTo: { x: 228, y: 160, dir: 'N' },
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
			x: 302,
			y: 102,
			width: 16,
			height: 22,
			walkTo: { x: 298, y: 168, dir: 'E' },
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
			x: 244,
			y: 92,
			width: 24,
			height: 58,
			walkTo: { x: 256, y: 156, dir: 'N' },
			look: g => g.say('The cellar door. The previous agent did chemistry down there. Or something like it.'),
			exit: { room: 'lab', entry: 'house' }
		},
		{
			id: 'booth',
			name: 'Phone booth',
			x: 272,
			y: 82,
			width: 28,
			height: 70,
			walkTo: { x: 270, y: 166, dir: 'E' },
			look: g => g.say('A Macrospore hotline booth, right here in the house. It connects to the booths of the places I know.'),
			interact: callHotline
		},
		{
			id: 'pencils',
			name: 'Pencils',
			x: 168,
			y: 129,
			width: 12,
			height: 4,
			item: 'pencils',
			draw: context => {
				rect(context, 168, 129, 10, 1, '#e0c040');
				rect(context, 169, 131, 10, 1, '#e0c040');
			},
			walkTo: { x: 176, y: 160, dir: 'N' },
			look: g => g.say('Four pencils by the computer. The previous agent wrote things down. Then took early retirement.')
		},
		{
			id: 'floppy',
			name: 'Floppy disk',
			x: 206,
			y: 128,
			width: 6,
			height: 4,
			item: 'floppy',
			draw: context => rect(context, 206, 128, 6, 4, '#3a3a3a'),
			walkTo: { x: 200, y: 160, dir: 'N' },
			look: g => g.say('A floppy disk the previous agent left by the computer.')
		},
		{
			id: 'mouseHole',
			name: 'Mouse hole',
			x: 150,
			y: 142,
			width: 8,
			height: 6,
			walkTo: { x: 156, y: 160, dir: 'N' },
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
				rect(context, 100, 124, 14, 8, '#5a4a3a');
				rect(context, 109, 126, 3, 3, '#40c040');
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
	rect(context, 120, 70, 20, 30, '#5a3a20');
	for (let y = 72; y < 98; y += 4)
		rect(context, 122, y, 16, 3, y === 72 && !g.flag('tookCassette') ? '#e0c040' : '#3a3a3a');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 150, '#a08a6a', '#8a7458', 0.35);
	rect(context, 0, 146, width, 4, '#5a4030');
	gradient(context, 0, 150, width, height - 150, ['#6a4a30', '#5a3a24', '#4a2e1c']);

	//door, wardrobe, window, bed, computer, fridge and the booth
	rect(context, 14, 90, 26, 60, '#5a3a20');
	rect(context, 34, 120, 3, 3, '#c8a848');
	rect(context, 44, 86, 26, 64, '#6a4a2a');
	rect(context, 56, 88, 2, 60, '#4a3018');
	rect(context, 52, 116, 2, 4, '#c8a848');
	rect(context, 60, 116, 2, 4, '#c8a848');
	rect(context, 60, 40, 40, 34, '#3a5a8a');
	rect(context, 79, 40, 2, 34, '#5a4030');
	rect(context, 80, 138, 70, 14, '#8a3030');
	rect(context, 80, 132, 18, 8, '#e8e0d0');
	rect(context, 76, 120, 4, 32, '#c8a848');
	rect(context, 166, 132, 44, 4, '#5a3a20');
	rect(context, 172, 108, 30, 22, '#c8c0b0');
	rect(context, 175, 111, 24, 15, '#204060');
	rect(context, 218, 96, 22, 54, '#e0e0e0');
	rect(context, 236, 116, 2, 10, '#8a8a8a');
	rect(context, 244, 92, 24, 58, '#6a4a2a');
	rect(context, 262, 120, 3, 3, '#c8a848');
	rect(context, 272, 82, 28, 68, '#c02020');
	rect(context, 276, 88, 20, 30, '#8ab0d0');
	rect(context, 282, 122, 8, 10, '#202020');
	rect(context, 302, 116, 16, 8, '#c8c8c8');
	rect(context, 304, 118, 12, 3, '#8a8a8a');
	rect(context, 309, 104, 2, 12, '#a8a8b0');
	rect(context, 306, 104, 7, 2, '#a8a8b0');
	ellipse(context, 154, 146, 4, 4, '#1a1008');
}
