import { ellipse, fade, finish, glow, polygon, rect, seeded } from '../../engine/paint.js';
import { area, outline, paintOn, paintShaded } from '../view.js';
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
	radio = [48, 118], //on the crate by the bed
	mug = [169, 79]; //on the desk, with the pencils in it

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
				//the foot of the near wall, the door in it and the coat stand beside it, all seen from behind
				rect(context, 0, 197, 320, 3, '#2a1c10');
				rect(context, 58, 170, 54, 30, '#1a1008');
				rect(context, 62, 174, 46, 26, '#3a2414');
				rect(context, 66, 178, 16, 22, '#33200f');
				rect(context, 88, 178, 16, 22, '#33200f');
				rect(context, 100, 186, 3, 3, '#c8a848');
				rect(context, 44, 150, 2, 50, '#3a2414');
				rect(context, 39, 152, 12, 1, '#3a2414');
				polygon(context, [38, 155, 51, 155, 54, 197, 35, 197], '#3e3e32');
				polygon(context, [50, 155, 51, 155, 54, 197, 53, 197], fade('#f8d8a0', 0.3));
				rect(context, 44, 160, 1, 36, '#2e2e26');
				rect(context, 39, 147, 12, 3, '#2a2a2a');
				rect(context, 42, 143, 6, 4, '#2a2a2a');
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
				const [x, y] = mug;
				rect(context, x, y - 5, 1, 5, '#e0c040');
				rect(context, x + 2, y - 6, 1, 6, '#e0c040');
				rect(context, x + 4, y - 4, 1, 4, '#d06030');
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
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'night',
			baseline: 1000,
			visible: g => g.flag('night'),
			draw: context => {
				rect(context, 0, 0, 320, 200, 'rgba(0, 0, 24, 0.7)');
				paintOn(context, leftWall, 0.47, 0.65, 0.47, 0.8, '#0a0a20');
				for (const [along, up] of [[0.5, 0.52], [0.53, 0.5], [0.6, 0.53], [0.63, 0.5], [0.62, 0.55]])
					rect(context, Math.round(leftWall(along, up)[0]), Math.round(leftWall(along, up)[1]), 1, 1, '#f0d890');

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
	const spines = ['#e0c040', '#c04040', '#3a3a3a', '#4080c0', '#d0d0c0', '#40a060'];
	paintOn(context, leftWall, 0.3, 0.4, 0.5, 0.78, '#5a3a20');
	for (let row = 0; row < 6; row++) {
		const up = 0.74 - row * 0.04;
		paintOn(context, leftWall, 0.31, 0.39, up - 0.028, up, row === 0 && g.flag('tookCassette') ? '#2a1a0c' : spines[row]);
	}
}

//what moves in the room: the tap drips, the bulb sways on its cord, the cursor blinks, the mouse looks out of its hole
//now and then and dust drifts in the light of the window
function paintLife(context, time) {
	const sway = Math.round(Math.sin(time / 900) * 2),
		[tapX, tapY] = leftWall(0.13, 0.52),
		[holeX, holeY] = leftWall(0.245, 0.03),
		[screenX, screenY] = backWall(0.165, 0.48),
		drop = time % 1800 / 1800,
		random = seeded(11);

	polygon(context, [150, 0, 151, 0, 151 + sway, 28, 150 + sway, 28], '#2a2a2a');
	rect(context, 149 + sway, 28, 3, 2, '#6a5a3a');
	ellipse(context, 150 + sway, 32, 2, 3, '#fff0a0');
	if (drop < 0.35)
		rect(context, Math.round(tapX) + 6, Math.round(tapY + 3 + drop * 24), 1, 2, '#b8d8f0');

	rect(context, Math.round(screenX), Math.round(screenY), 2, 1, '#40e060');
	if (Math.floor(time / 500) % 2)
		rect(context, Math.round(screenX) + 4, Math.round(screenY) - 1, 2, 3, '#40e060');

	if (time % 9000 < 1600) {
		rect(context, Math.round(holeX) + 1, Math.round(holeY) - 1, 4, 3, '#8a8a8a');
		rect(context, Math.round(holeX) + 2, Math.round(holeY) - 2, 1, 1, '#a89090');
		rect(context, Math.round(holeX) + 4, Math.round(holeY) - 1, 1, 1, '#101010');
	}

	for (let mote = 0; mote < 10; mote++) {
		const x = 62 + random() * 70 + Math.sin(time / 2000 + mote) * 3,
			y = 62 + (random() * 80 + time / 250) % 80;

		rect(context, Math.round(x), Math.round(y), 1, 1, '#f0e8c080');
	}
}

//where Marinel stands on the floor in front of a place on a wall, facing the given way
function front(wall, along, dir) {
	const [x, y] = wall(along);
	return { x: Math.round(x + (wall === leftWall ? 12 : -8)), y: Math.round(y + 28), dir };
}

//a piece of furniture standing against a wall and coming out of it into the room
function paintBox(context, wall, from, to, high, out, top, face) {
	const shift = wall === leftWall ? [out, out * 0.8] : [-out * 0.7, out],
		moved = (along, up) => [wall(along, up)[0] + shift[0], wall(along, up)[1] + shift[1]];

	polygon(context, [...wall(from, high), ...wall(to, high), ...moved(to, high), ...moved(from, high)], top);
	polygon(context, [...moved(from, high), ...moved(to, high), ...moved(to, 0), ...moved(from, 0)], face);
}

//the late afternoon sun comes in through the window in the left wall: it lights a slanting shaft of dust down to the floor before the bed,
//warms the back wall by the far corner and leaves the wall round the window, the near wall and the right end of the room in shadow
function paintBackground(context, width, height) {
	//the ceiling with a crack from the corner, the walls in their faded striped wallpaper and the stain where water came through
	rect(context, 0, 0, width, height, '#6a5c4a');
	for (let i = 0; i < 12; i++)
		rect(context, corner + 2 + i * 3, 12 - Math.floor(i * 0.7) - i % 2, 3, 1, '#4a3e30');

	paintShaded(context, outline(leftWall, 1, 0, 0, 1), ['#3e2e22', '#5e4a36', '#7c6648', '#8e7856'], 16, true);
	paintShaded(context, outline(backWall, 0, 1, 0, 1), ['#b89874', '#a68864', '#866c4c', '#5e4a36'], 16, true);
	for (let band = 0; band < 4; band++) {
		paintOn(context, leftWall, 0, 1, 0.78 + band * 0.055, 1, fade('#1a1008', 0.08));
		paintOn(context, backWall, 0, 1, 0.78 + band * 0.055, 1, fade('#1a1008', 0.08));
	}

	for (let stripe = 1; stripe < 20; stripe++) {
		const along = stripe * 0.05,
			up = stripe % 2 ? 0.3 : 0.42;

		paintOn(context, leftWall, along, along + 0.008, 0.05, 1, fade('#2a1a0c', 0.16));
		paintOn(context, backWall, along, along + 0.008, 0.05, 1, fade('#2a1a0c', 0.16));
		for (const high of [up, up + 0.25, up + 0.5]) {
			rect(context, Math.round(leftWall(along - 0.025, high)[0]), Math.round(leftWall(along - 0.025, high)[1]), 1, 2, fade('#f0d8a8', 0.22));
			rect(context, Math.round(backWall(along - 0.025, high)[0]), Math.round(backWall(along - 0.025, high)[1]), 1, 2, fade('#f0d8a8', 0.3));
		}
	}

	ellipse(context, 222, 26, 16, 9, fade('#4a3820', 0.22));
	ellipse(context, 226, 30, 9, 8, fade('#4a3820', 0.22));
	rect(context, 228, 36, 1, 14, fade('#4a3820', 0.35));

	//the bare bulb and the window throw a little light on the walls round them
	glow(context, 150, 30, 34, 26, '#f8e8b8', 0.45);
	glow(context, 70, 50, 46, 40, '#f8dca8', 0.6);

	//the worn parquet, darker towards the camera, the threadbare rug and the mats by the booth and the door
	paintShaded(context, [...leftWall(1), ...leftWall(0), ...backWall(1), width, height, 0, height], ['#8a6644', '#74522f', '#523620', '#301e12'], 24);
	for (let board = 0.05; board < 1; board += 0.09) {
		const [x, y] = leftWall(board),
			[backX, backY] = backWall(board);

		polygon(context, [x, y, x + 320, y + 80, x + 320, y + 81, x, y + 1], fade('#1e1008', 0.28));
		polygon(context, [backX, backY, backX - 320, backY + 100, backX - 320, backY + 101, backX, backY + 1], fade('#1e1008', 0.28));
	}

	polygon(context, [236, 150, 262, 157, 240, 164, 214, 157], '#6a4c32');
	polygon(context, [236, 151, 258, 157, 240, 163, 218, 157], '#5e432c');
	polygon(context, [20, 176, 40, 181, 24, 186, 4, 181], '#4a3424');
	paintOn(context, leftWall, 0, 1, 0, 0.05, '#3e2a1c');
	paintOn(context, backWall, 0, 1, 0, 0.05, '#4e3624');
	paintOn(context, leftWall, 0, 1, 0.045, 0.05, '#5a4030');
	paintOn(context, backWall, 0, 1, 0.045, 0.05, '#8a6a48');
	polygon(context, [198, 184, 242, 171, 142, 146, 98, 159], '#4e2222');
	paintShaded(context, [194, 181, 232, 170, 146, 149, 108, 160], ['#8a4a3c', '#74382e', '#5a2a24'], 12);
	polygon(context, [181, 173, 201, 167, 159, 157, 139, 163], '#5a2824');
	polygon(context, [177, 171, 193, 167, 161, 159, 145, 163], fade('#a06050', 0.3));

	//the sunlight on the floor in front of the window, and a line of light under the cellar door
	glow(context, 104, 154, 50, 16, '#f8d098', 0.7);
	polygon(context, [64, 152, 100, 141, 140, 153, 104, 166], fade('#f8d8a0', 0.22));
	polygon(context, [72, 152, 100, 144, 130, 153, 104, 162], fade('#f8e0b0', 0.14));
	glow(context, Math.round(backWall(0.66)[0]), Math.round(backWall(0.66)[1]) + 2, 18, 5, '#f0c870', 0.7);
	polygon(context, [60, 166, 110, 166, 112, 170, 58, 170], '#4a3c28');
	polygon(context, [60, 166, 110, 166, 110, 167, 60, 167], '#5e4c32');

	//on the left wall the sink with its tap under a mirror and a shelf, and the mouse hole
	paintBox(context, leftWall, 0.06, 0.2, 0.36, 8, '#d0ccc0', '#8a8884');
	ellipse(context, Math.round(leftWall(0.13, 0.36)[0]) + 4, Math.round(leftWall(0.13, 0.36)[1]) + 3, 6, 2, '#6a6a70');
	rect(context, Math.round(leftWall(0.13)[0]), Math.round(leftWall(0.13, 0.52)[1]), 2, 10, '#9a9aa2');
	rect(context, Math.round(leftWall(0.13)[0]), Math.round(leftWall(0.13, 0.52)[1]), 7, 2, '#b8b8c0');
	paintOn(context, leftWall, 0.07, 0.19, 0.555, 0.57, '#5a3e22');
	rect(context, Math.round(leftWall(0.1, 0.57)[0]) - 1, Math.round(leftWall(0.1, 0.57)[1]) - 4, 3, 4, '#d8d8d0');
	rect(context, Math.round(leftWall(0.1, 0.57)[0]), Math.round(leftWall(0.1, 0.57)[1]) - 7, 1, 3, '#40a0c0');
	paintOn(context, leftWall, 0.08, 0.18, 0.6, 0.84, '#4a3424');
	paintShaded(context, outline(leftWall, 0.09, 0.17, 0.62, 0.82), ['#d8dcd0', '#98aeb4', '#6a8088'], 10, true);
	paintOn(context, leftWall, 0.1, 0.11, 0.66, 0.8, fade('#f8f8f0', 0.5));
	ellipse(context, Math.round(leftWall(0.245)[0]), Math.round(leftWall(0.245, 0.03)[1]), 3, 3, '#140c06');

	//the window on the roofs of Prague behind net curtains, with a radiator under it in the shadow of the sill
	paintOn(context, leftWall, 0.46, 0.66, 0.45, 0.82, '#c8baa0');
	paintShaded(context, outline(leftWall, 0.47, 0.65, 0.47, 0.8), ['#a4c0dc', '#d4dcdc', '#f8e8c0'], 12);
	paintShaded(context, outline(leftWall, 0.47, 0.65, 0.47, 0.56), ['#c87048', '#a05232'], 6);
	paintOn(context, leftWall, 0.5, 0.56, 0.56, 0.6, '#b8603a');
	paintOn(context, leftWall, 0.5, 0.56, 0.56, 0.565, '#e8a070');
	paintOn(context, leftWall, 0.6, 0.63, 0.56, 0.64, '#7a7a84');
	paintOn(context, leftWall, 0.61, 0.62, 0.64, 0.74, '#5a6a5a');
	for (const along of [0.48, 0.52, 0.57, 0.64])
		rect(context, Math.round(leftWall(along, 0.52)[0]), Math.round(leftWall(along, 0.52)[1]), 1, 2, '#4a2a1c');

	paintOn(context, leftWall, 0.555, 0.565, 0.47, 0.8, '#d8ccb4');
	paintOn(context, leftWall, 0.47, 0.65, 0.66, 0.672, '#d8ccb4');
	paintOn(context, leftWall, 0.47, 0.505, 0.47, 0.8, fade('#fff8e8', 0.5));
	paintOn(context, leftWall, 0.615, 0.65, 0.47, 0.8, fade('#fff8e8', 0.5));
	paintOn(context, leftWall, 0.47, 0.65, 0.75, 0.8, fade('#fff8e8', 0.5));
	paintOn(context, leftWall, 0.45, 0.67, 0.43, 0.45, '#a89a80');
	paintOn(context, leftWall, 0.45, 0.67, 0.44, 0.45, '#f0e0c0');
	paintOn(context, leftWall, 0.45, 0.67, 0.39, 0.43, fade('#1a1008', 0.3));
	paintShaded(context, outline(leftWall, 0.48, 0.64, 0.2, 0.4), ['#a8a294', '#7a7468', '#5a554c'], 8);
	for (let rib = 0.49; rib < 0.64; rib += 0.02)
		paintOn(context, leftWall, rib, rib + 0.006, 0.2, 0.4, fade('#2a2418', 0.4));

	//the iron bed with its crumpled blanket and the pillow in the sun, a crate with an alarm clock beside it
	paintBed(context, 0.275);
	paintBox(context, leftWall, 0.28, 0.66, 0.14, 14, '#b04a44', '#6a2424');
	polygon(context, [...leftWall(0.42, 0.14), ...leftWall(0.5, 0.14), leftWall(0.52, 0.14)[0] + 12, leftWall(0.52, 0.14)[1] + 10,
		leftWall(0.44, 0.14)[0] + 9, leftWall(0.44, 0.14)[1] + 9], '#cc6458');
	polygon(context, [...leftWall(0.56, 0.14), ...leftWall(0.62, 0.14), leftWall(0.6, 0.14)[0] + 13, leftWall(0.6, 0.14)[1] + 10,
		leftWall(0.57, 0.14)[0] + 6, leftWall(0.57, 0.14)[1] + 7], '#8a3030');
	paintBox(context, leftWall, 0.29, 0.38, 0.18, 9, '#f0e6d0', '#b0a898');
	paintBed(context, 0.665);
	paintBox(context, leftWall, 0.68, 0.77, 0.16, 9, '#8a6a40', '#4a321c');
	rect(context, 41, 116, 4, 4, '#b8b8b8');
	rect(context, 42, 117, 2, 2, '#f0f0e0');
	rect(context, 41, 115, 1, 1, '#c8a848');
	rect(context, 44, 115, 1, 1, '#c8a848');

	//the wardrobe by the camera, in shadow but for the edge towards the window, with a mirror in one door and the other ajar
	paintOn(context, leftWall, 0.78, 0.96, 0, 0.72, '#4a3220');
	paintShaded(context, outline(leftWall, 0.79, 0.865, 0.06, 0.68), ['#a8bcc0', '#6a7e86', '#3e4c54'], 12);
	paintOn(context, leftWall, 0.8, 0.81, 0.12, 0.62, fade('#e0ecec', 0.45));
	paintOn(context, leftWall, 0.866, 0.878, 0.02, 0.7, '#1a1006');
	paintOn(context, leftWall, 0.878, 0.955, 0.03, 0.69, '#5a3e24');
	paintOn(context, leftWall, 0.884, 0.892, 0.34, 0.38, '#b09040');
	paintOn(context, leftWall, 0.78, 0.786, 0, 0.72, fade('#f8d8a0', 0.45));
	paintOn(context, leftWall, 0.81, 0.93, 0.72, 0.81, '#6a3024');
	paintOn(context, leftWall, 0.81, 0.93, 0.8, 0.81, '#9a4c34');
	paintOn(context, leftWall, 0.84, 0.848, 0.72, 0.81, '#3a1a12');
	paintOn(context, leftWall, 0.895, 0.903, 0.72, 0.81, '#3a1a12');
	paintOn(context, leftWall, 0.855, 0.885, 0.81, 0.825, '#3a1a12');

	//on the back wall the desk with the computer, its keyboard, the mug and the lamp, and the swivel chair
	glow(context, Math.round(backWall(0.2)[0]), Math.round(backWall(0.2, 0.45)[1]), 18, 14, '#80d0b0', 0.35);
	paintBox(context, backWall, 0.06, 0.34, 0.26, 10, '#8a6440', '#44301c');
	paintOn(context, backWall, 0.12, 0.28, 0.28, 0.35, '#c0b8a6');
	paintOn(context, backWall, 0.21, 0.265, 0.305, 0.32, '#3a3a3a');
	paintOn(context, backWall, 0.13, 0.14, 0.3, 0.32, '#40c040');
	paintOn(context, backWall, 0.14, 0.26, 0.35, 0.55, '#c8c0ae');
	paintOn(context, backWall, 0.14, 0.15, 0.35, 0.55, '#e0d8c4');
	paintShaded(context, outline(backWall, 0.15, 0.25, 0.37, 0.53), ['#0c1a28', '#163040'], 6);
	paintOn(context, backWall, 0.155, 0.17, 0.5, 0.52, '#28405a');
	rect(context, 180, 84, 16, 3, '#d0c8b4');
	rect(context, 181, 85, 14, 1, '#8a8274');
	rect(context, mug[0] - 1, mug[1], 7, 5, '#4a6a8a');
	rect(context, mug[0] - 1, mug[1], 1, 5, '#7a9aba');
	glow(context, 206, 88, 12, 5, '#fff0b0', 0.8);
	rect(context, 207, 90, 5, 1, '#2a2a2a');
	rect(context, 209, 81, 1, 9, '#2a2a2a');
	polygon(context, [203, 81, 210, 78, 212, 81, 205, 84], '#3a6a4a');
	rect(context, 204, 84, 2, 1, '#fff0a0');
	rect(context, 196, 124, 9, 1, '#1e1e22');
	rect(context, 200, 118, 1, 6, '#3a3a40');
	ellipse(context, 200, 117, 6, 2, '#2e2e38');
	rect(context, 196, 105, 9, 10, '#3a3a46');
	rect(context, 196, 105, 1, 10, '#5a5a68');
	rect(context, 196, 105, 9, 1, '#6a6a74');

	//the old fridge, a box standing out from the wall, lit from the left, with its chrome handles and magnets on the door
	paintOn(context, backWall, 0.4, 0.53, 0, 0.55, '#7e7c78');
	paintBox(context, backWall, 0.4, 0.53, 0.55, 8, '#f4f0e4', '#dcd8cc');
	context.save();
	context.translate(-6, 8);
	paintOn(context, backWall, 0.46, 0.53, 0, 0.55, fade('#4a4a60', 0.1));
	paintOn(context, backWall, 0.5, 0.53, 0, 0.55, fade('#4a4a60', 0.1));
	paintOn(context, backWall, 0.4, 0.53, 0, 0.2, fade('#4a4a60', 0.1));
	paintOn(context, backWall, 0.4, 0.53, 0.37, 0.38, '#9a9890');
	paintOn(context, backWall, 0.4, 0.53, 0, 0.03, '#6a6864');
	paintOn(context, backWall, 0.4, 0.408, 0.03, 0.55, '#fffcf0');
	paintOn(context, backWall, 0.5, 0.512, 0.18, 0.34, '#a0a0aa');
	paintOn(context, backWall, 0.5, 0.512, 0.4, 0.5, '#a0a0aa');
	paintOn(context, backWall, 0.42, 0.46, 0.5, 0.52, '#c02020');
	paintOn(context, backWall, 0.42, 0.44, 0.28, 0.31, '#e0c040');
	paintOn(context, backWall, 0.45, 0.47, 0.22, 0.25, '#40a060');
	paintOn(context, backWall, 0.43, 0.45, 0.14, 0.17, '#c04040');
	context.restore();

	//the heavy cellar door with its iron bands and bolt, light coming from under it
	paintOn(context, backWall, 0.57, 0.75, 0, 0.72, '#2e1c0e');
	paintShaded(context, outline(backWall, 0.58, 0.74, 0, 0.7), ['#4a3018', '#5e3e22', '#664626'], 10);
	for (const plank of [0.62, 0.66, 0.7])
		paintOn(context, backWall, plank, plank + 0.004, 0, 0.7, fade('#1a0c04', 0.4));

	paintOn(context, backWall, 0.58, 0.74, 0.14, 0.17, '#2e2e34');
	paintOn(context, backWall, 0.58, 0.74, 0.54, 0.57, '#2e2e34');
	paintOn(context, backWall, 0.58, 0.74, 0.165, 0.17, '#5a5a62');
	paintOn(context, backWall, 0.58, 0.74, 0.565, 0.57, '#5a5a62');
	paintOn(context, backWall, 0.66, 0.735, 0.4, 0.42, '#7a7a82');
	paintOn(context, backWall, 0.69, 0.7, 0.38, 0.44, '#7a7a82');
	paintOn(context, backWall, 0.71, 0.725, 0.3, 0.34, '#b09040');
	paintOn(context, backWall, 0.58, 0.74, 0, 0.014, '#f8e0a0');

	//the phone booth at the dark end of the room, lit along its edge towards the window: the phone and its handset behind the glass,
	//a plate with a handset over it and its little lamp
	paintShaded(context, outline(backWall, 0.8, 0.97, 0, 0.8), ['#c42c24', '#9a1c1a', '#681212'], 12, true);
	paintOn(context, backWall, 0.8, 0.812, 0, 0.8, '#d84a3a');
	paintShaded(context, outline(backWall, 0.825, 0.945, 0.3, 0.7), ['#8aaac8', '#5a7a98', '#3e5670'], 12);
	paintOn(context, backWall, 0.86, 0.92, 0.36, 0.56, '#222226');
	paintOn(context, backWall, 0.875, 0.905, 0.48, 0.53, '#a8a8a8');
	paintOn(context, backWall, 0.84, 0.855, 0.38, 0.56, '#0c0c0c');
	paintOn(context, backWall, 0.855, 0.862, 0.36, 0.4, '#0c0c0c');
	paintOn(context, backWall, 0.83, 0.836, 0.32, 0.68, fade('#e8f0f8', 0.35));
	paintOn(context, backWall, 0.883, 0.889, 0.3, 0.7, '#a01c1a');
	paintOn(context, backWall, 0.825, 0.945, 0.495, 0.505, '#a01c1a');
	paintOn(context, backWall, 0.825, 0.945, 0.71, 0.785, '#e8dcc8');
	paintOn(context, backWall, 0.86, 0.91, 0.755, 0.77, '#202020');
	paintOn(context, backWall, 0.86, 0.872, 0.725, 0.77, '#202020');
	paintOn(context, backWall, 0.898, 0.91, 0.725, 0.77, '#202020');
	glow(context, Math.round(backWall(0.94)[0]), Math.round(backWall(0.94, 0.33)[1]), 7, 7, '#f8d890', 0.7);
	paintOn(context, backWall, 0.935, 0.945, 0.3, 0.36, '#f8e0a0');

	//the shaft of sunlight from the window down to the floor, with the dust in it painted over the background
	polygon(context, [56, 25, 85, 27, 140, 153, 104, 166, 64, 152, 56, 70], fade('#f8e0a8', 0.1));
	polygon(context, [62, 32, 82, 34, 128, 152, 104, 161, 72, 152, 60, 66], fade('#f8e0a8', 0.08));
	finish(context, width, height, { light: '#f8dca8', shade: '#1c1418', tone: 0.2, vignette: 0.45, colors: 192 });
}

//an end of the iron bed: two posts and the rail between them, at the given place along the left wall
function paintBed(context, along) {
	const [x, foot] = leftWall(along),
		top = leftWall(along, 0.32)[1];

	rect(context, Math.round(x) - 1, Math.round(top), 2, Math.round(foot - top), '#3a3a40');
	rect(context, Math.round(x) + 13, Math.round(top) + 11, 2, Math.round(foot - top), '#3a3a40');
	polygon(context, [x, top, x + 14, top + 11, x + 14, top + 13, x, top + 2], '#3a3a40');
	polygon(context, [x, top + 8, x + 14, top + 19, x + 14, top + 20, x, top + 9], '#3a3a40');
}
