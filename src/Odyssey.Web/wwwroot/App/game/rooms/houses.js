import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { paintPuddles, rain, sideExit, streetFloor, streetRoom } from '../brno.js';
import { leaveNote, startMeeting } from '../pirate.js';
import { paintDuskCloud, paintShaded, paintShadows, smallLettering } from '../view.js';

//Shadow's and the Pirate's houses, round the corner from the Street. Shadow ignores everybody except Dolphine, who minds his house at four.
//the joke: the Pirate lives next door, and Marinel has been standing in front of his house all the time
const letIn = g => g.flag('letIn'),
	//both houses are built to the same plan, from these left edges
	shadowLeft = 32,
	pirateLeft = 162,
	houseWide = 130,
	eaves = 48;

export default {
	name: 'Shadow\'s house',
	music: 'brno',
	...streetRoom,
	//the Škoda parks in the corner on the right
	walkArea: [0, streetFloor, 320, streetFloor, 320, 186, 238, 186, 230, 199, 0, 199],
	background: paintBackground,
	entries: {
		street: { x: 30, y: 182, dir: 'E' },
		shadow: { x: 96, y: 170, dir: 'S', sound: 'door' }
	},
	onEnter: async g => {
		const shadow = g.actor('shadow');
		if (!letIn(g)) {
			shadow.room = 'houses';
			shadow.visible = true;
		}
		else if (shadow.room === 'houses')
			shadow.visible = false;

		await startMeeting(g);
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'puddles',
			baseline: 2,
			visible: g => g.flag('raining'),
			draw: (context, time) => paintPuddles(context, time, [[60, 180, 20], [150, 172, 15], [206, 188, 18]])
		},
		{
			id: 'car',
			baseline: 201,
			draw: paintCar
		},
		sideExit('street', 'Street', 'left', 'street', 'houses'),
		{
			id: 'shadowDoor',
			name: 'Shadow\'s door',
			x: 84,
			y: 100,
			width: 26,
			height: 56,
			baseline: 1,
			draw: (context, time, g) => letIn(g) ? paintDoor(context, shadowLeft, '#34506c', '#4c6c8c') : paintHall(context),
			walkTo: { x: 96, y: 166, dir: 'N' },
			look: g => g.say(letIn(g) ? 'Shadow\'s door. Dolphine has the run of the house.' : 'Shadow\'s door, open. Shadow stands in it like a feathered bouncer.'),
			interact: g => letIn(g) ? g.goTo('shadowHall', 'door') : g.say('Shadow is standing in it. Shadow does not move.')
		},
		{
			id: 'calendar',
			name: 'Calendar',
			x: 97,
			y: 103,
			width: 11,
			height: 12,
			baseline: 2,
			visible: g => !letIn(g),
			draw: context => {
				rect(context, 97, 103, 11, 12, '#8c8474');
				rect(context, 97, 103, 10, 11, '#f8f8f0');
				rect(context, 97, 103, 10, 3, '#c02020');
				smallLettering(context, '16', 99, 108, '#202028');
			},
			walkTo: { x: 104, y: 166, dir: 'N' },
			look: readCalendar,
			interact: readCalendar
		},
		{
			id: 'pirateDoor',
			name: 'Door next door',
			x: 214,
			y: 100,
			width: 26,
			height: 56,
			walkTo: { x: 226, y: 166, dir: 'N' },
			look: g => g.say(g.flag('knowsPirate') ? 'The Pirate\'s door. Next door to Shadow. All this time.' : 'The door of the house next to Shadow\'s.'),
			interact: knockPirate,
			useItem: {
				leafNote: leaveNote
			}
		},
		{
			id: 'pirateBell',
			name: 'Bell',
			x: 244,
			y: 122,
			width: 6,
			height: 8,
			walkTo: { x: 240, y: 166, dir: 'N' },
			look: readBell,
			interact: readBell
		},
		{
			id: 'leaf',
			name: 'Leaf',
			x: 222,
			y: 120,
			width: 10,
			height: 6,
			visible: g => g.flag('leftNote') && !g.flag('pirateLocked'),
			draw: context => {
				polygon(context, [221, 124, 225, 119, 230, 119, 233, 122, 229, 126, 224, 126], '#a85c24');
				track(context, [[220, 127], [231, 121]], '#e0a048', 1);
				rect(context, 226, 121, 1, 1, '#5c3010');
				rect(context, 226, 118, 2, 2, '#c03030');
			},
			look: g => g.say('My leaf. "Your hundred blank disks have arrived." Irresistible.')
		},
		rain
	]
};

async function knockPirate(g) {
	if (!g.flag('knowsPirate')) {
		g.sound('knock');
		await g.say('Nobody answers. I don\'t even know who lives here.');
		return;
	}

	g.sound('locked');
	await g.say(g.flag('pirateLocked') ? 'Locked, and he won\'t open. Not to the police, anyway.' : 'Locked. The Pirate is not home.');
}

//the name on the Pirate's bell is the one to look up in the phone directory
async function readBell(g) {
	if (!g.flag('knowsPirate')) {
		await g.say('A bell with a name I don\'t know.');
		return;
	}

	await g.say('A name on the bell. The Pirate\'s name, in plain sight.');
	g.setFlag('readPirateBell');
}

async function readCalendar(g) {
	await g.say('A calendar on a shelf behind him. "16:00. Appointment. Dolphine minds the house."');
	g.setFlag('sawCalendar');
}

//the dolphin mask passes for Dolphine at four o'clock: Shadow lets Marinel in and leaves for his appointment, and it starts to rain
export async function wearMask(g) {
	if (!g.flag('afternoon')) {
		await g.say('shadow', 'Dolphine? You\'re early. Four o\'clock, it says. Come back at four.');
		return;
	}

	const shadow = g.actor('shadow');
	await g.cutscene(async () => {
		await g.narrate('Marinel puts on the dolphin mask.');
		await g.say('I\'m Dolphine.');
		await g.say('shadow', 'Dolphine! Come in. Mind the house, I\'ll be back before dark.');
		await g.walk(330, 180, 'shadow');
		shadow.visible = false;
		g.setFlag('letIn');
		g.setFlag('raining');
		g.sound('thunder');
		await g.narrate('It starts to rain.');
	});
	await g.goTo('shadowHall', 'door');
}

//Two houses built to one plan in a closed row: seen flat from the other side of the street, so that nobody can miss that they are neighbours.
//The light: the clear autumn afternoon of the Brno streets going to evening, with the sun low on the left behind the camera. It warms
//the fronts, most at the upper left, and throws the shadows of all that stands out of them a little to the right and down: the cornices,
//the sills and surrounds, the pipes, the lamp and the bin. The sky is warm down at the roofs, the cathedral behind them hazy, and
//the lamp has just come on.
function paintBackground(context, width, height) {
	const fronts = [
		[shadowLeft - houseWide, { wall: ['#e0a480', '#bc7c62'], trim: '#f0d8b8', base: '#6c5c54' }],
		[pirateLeft + houseWide, { wall: ['#b8c49c', '#8c9a7a'], trim: '#e8e8cc', base: '#64685c' }],
		[shadowLeft, { wall: ['#b4bccc', '#8090a8'], trim: '#e0e2e4', base: '#545c6c' }],
		[pirateLeft, { wall: ['#f0d29c', '#c8aa7a'], trim: '#f8ecd0', base: '#8c7c60' }]
	];

	blend(context, 0, 0, width, eaves, ['#4e6094', '#7a8cb8', '#b8b6c8', '#f0c8a0'], 24);
	glow(context, 0, 40, 160, 44, '#f8e0b8', 0.6, 12);
	for (const [x, y, length] of [[-6, 10, 56], [146, 7, 96], [252, 18, 60]])
		paintDuskCloud(context, x, y, length, -60);

	paintSpires(context);
	for (const [from, to, colors] of [
		[0, shadowLeft, ['#a86e5a', '#7c4c40', '#5a3830']],
		[pirateLeft + houseWide, width, ['#b47460', '#8c5444', '#663c34']],
		[shadowLeft, pirateLeft, ['#8a90a0', '#5c6474', '#424858']],
		[pirateLeft, pirateLeft + houseWide, ['#c07850', '#94543c', '#6a3a2c']]
	])
		paintRoof(context, from, to, colors);

	for (const [x, color] of [[60, '#9c6450'], [142, '#9c6450'], [184, '#b07058'], [262, '#b07058']]) {
		polygon(context, [x + 10, 28, x + 17, 28, x + 14, 32, x + 10, 32], fade('#2a1828', 0.3));
		rect(context, x, 15, 10, 17, color);
		rect(context, x, 15, 1, 17, '#e0a888');
		rect(context, x + 6, 15, 4, 17, fade('#2a1828', 0.3));
		rect(context, x - 1, 13, 12, 3, '#6c4438');
		rect(context, x - 1, 13, 12, 1, '#c08870');
		rect(context, x - 1, 16, 12, 1, fade('#2a1828', 0.3));
	}

	paintStreet(context, width, height);

	//the neighbours, of whom only the edges are to be seen
	for (const [left, { wall }] of fronts)
		blend(context, left, eaves, houseWide, streetFloor - eaves, wall, 12);

	for (const [left, colors] of fronts)
		paintFacade(context, left, colors);

	for (const x of [shadowLeft, pirateLeft, pirateLeft + houseWide]) {
		rect(context, x - 1, eaves, 3, 106, '#5c6468');
		rect(context, x - 1, eaves, 1, 106, '#a4aaa8');
		rect(context, x + 2, eaves + 2, 2, 104, fade('#2a2234', 0.22));
	}

	paintShadowsHouse(context);
	paintPiratesHouse(context);

	//the shadows of the lamp and of the bin, over the pavement and, for the bin, up the front
	paintShadows(context, width, height, [[21, 162, 25, 162, 54, 156, 50, 156], [282, 160, 291, 160, 302, 156, 292, 156],
		[289, 138, 302, 141, 302, 156, 290, 156]], '#2a2234', 0.3);
	paintLamp(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//the cathedral behind the roofs, hazy in the warm air
function paintSpires(context) {
	for (const x of [108, 122]) {
		rect(context, x, 18, 7, 20, '#787e9c');
		rect(context, x, 18, 1, 20, '#d8c4bc');
		rect(context, x + 4, 18, 3, 20, fade('#3a3c60', 0.18));
		polygon(context, [x - 1, 19, x + 3, 1, x + 8, 19], '#6a7294');
		polygon(context, [x + 3, 1, x + 8, 19, x + 3, 19], fade('#3a3c60', 0.18));
		track(context, [[x - 1, 19], [x + 3, 1]], '#d0bcb8', 1);
		rect(context, x + 3, 0, 1, 3, '#6a7294');
		rect(context, x + 2, 22, 3, 5, '#4c5274');
	}
	rect(context, 84, 26, 26, 10, '#787e9c');
	polygon(context, [82, 27, 88, 19, 110, 19, 110, 27], '#6a7294');
	track(context, [[82, 27], [88, 19]], '#d0bcb8', 1);
}

//tiles shaded from the light top down to the eaves, with the sun along the ridge
function paintRoof(context, from, to, colors) {
	blend(context, from, 28, to - from, 20, colors, 8);
	for (let y = 31; y < 47; y += 4) {
		rect(context, from, y, to - from, 1, fade('#2a1828', 0.4));
		rect(context, from, y + 1, to - from, 1, fade('#f8d0a0', 0.12));
		for (let x = from + y % 8; x < to; x += 6)
			rect(context, x, y - 3, 1, 3, fade('#2a1828', 0.3));
	}
	rect(context, from, 27, to - from, 2, colors[2]);
	rect(context, from, 27, to - from, 1, fade('#f8d8b0', 0.45));
}

//what both houses have in common: three windows above, and one on each side of the door
function paintFacade(context, left, { trim, base }) {
	const middle = left + 65,
		shadow = fade('#2a2234', 0.22),
		sun = fade('#fff4e0', 0.45);

	rect(context, left, eaves - 2, houseWide, 2, '#5c6468');
	rect(context, left, eaves - 2, houseWide, 1, '#a4aaa8');
	rect(context, left, eaves, houseWide, 4, trim);
	for (let x = left + 2; x < left + houseWide - 2; x += 6) {
		rect(context, x, eaves + 5, 3, 2, trim);
		rect(context, x + 3, eaves + 5, 1, 3, shadow);
	}
	rect(context, left, eaves + 4, houseWide, 1, fade('#2a2234', 0.3));
	rect(context, left, eaves + 4, houseWide, 6, fade('#2a2234', 0.14));
	rect(context, left, 91, houseWide, 3, trim);
	rect(context, left, 91, houseWide, 1, sun);
	rect(context, left, 94, houseWide, 2, shadow);
	rect(context, left, 144, houseWide, 12, base);
	rect(context, left, 144, houseWide, 1, fade('#fff0d8', 0.35));
	rect(context, left, 151, houseWide, 5, fade('#1a1428', 0.15));
	for (let x = left + 10; x < left + houseWide; x += 16)
		rect(context, x, 145, 1, 11, fade('#1a1428', 0.2));

	for (const x of [middle - 52, middle - 10, middle + 32])
		paintWindow(context, x, 59, 20, 25, trim);
	for (const x of [middle - 55, middle + 33])
		paintWindow(context, x, 104, 24, 29, trim);

	//the frame of the door, its number, its bell with a name too small to read from here, and the steps
	rect(context, left + 49, 97, 32, 59, trim);
	rect(context, left + 48, 95, 34, 3, trim);
	rect(context, left + 48, 95, 34, 1, sun);
	rect(context, left + 82, 96, 2, 58, shadow);
	rect(context, left + 82, 121, 7, 11, fade('#2a2234', 0.35));
	rect(context, left + 82, 121, 6, 10, '#c8a848');
	rect(context, left + 82, 121, 1, 10, '#f0d880');
	rect(context, left + 83, 123, 4, 2, '#f4f0e0');
	rect(context, left + 84, 127, 2, 2, '#503c20');
	rect(context, left + 46, 154, 38, 3, '#b8b2a6');
	rect(context, left + 46, 154, 38, 1, '#dcd4c4');
	rect(context, left + 46, 157, 38, 2, '#6c6864');
}

//a window in its surround, the sky in its glass, and the shadows of the surround in the recess and on the wall to the right
function paintWindow(context, x, y, wide, high, trim) {
	const dark = fade('#1a1428', 0.3);
	rect(context, x - 2, y - 3, wide + 4, high + 4, trim);
	rect(context, x - 2, y - 3, wide + 4, 1, fade('#fff4e0', 0.45));
	rect(context, x + wide + 2, y - 2, 2, high + 3, fade('#2a2234', 0.22));
	blend(context, x, y, wide, high, ['#b4c0d8', '#6a7898', '#3c4660'], 8);
	polygon(context, [x, y + high - 4, x + wide - 4, y, x + wide, y, x + wide, y + 4, x + 4, y + high, x, y + high], fade('#e8f0fc', 0.14));
	rect(context, x, y, 2, high, dark);
	rect(context, x + 2, y, wide - 2, 2, dark);
	rect(context, x + wide / 2 - 1, y, 1, high, trim);
	rect(context, x + wide / 2, y + 1, 1, high - 1, dark);
	rect(context, x, y + 8, wide, 1, trim);
	rect(context, x + 2, y + 9, wide - 2, 1, dark);
	rect(context, x - 3, y + high + 1, wide + 6, 2, trim);
	rect(context, x - 3, y + high + 1, wide + 6, 1, fade('#fff4e0', 0.45));
	rect(context, x - 2, y + high + 3, wide + 6, 2, fade('#2a2234', 0.25));
}

//blinds, boxes of asters with feathers caught in them, and a dish for channels from far away
function paintShadowsHouse(context) {
	const random = seeded(16);
	for (const [x, y, wide, high] of [[42, 104, 24, 18], [130, 104, 24, 12]]) {
		for (let slat = y; slat < y + high; slat += 2)
			rect(context, x, slat, wide, 1, fade('#d4e0e8', 0.8));
	}
	for (const x of [45, 87, 129]) {
		rect(context, x, 86, 22, 2, fade('#2a2234', 0.25));
		rect(context, x - 1, 80, 22, 6, '#5c4030');
		rect(context, x - 1, 80, 22, 1, '#a07450');
		rect(context, x + 15, 81, 6, 5, fade('#1a1020', 0.2));
		for (let plant = 0; plant < 15; plant++) {
			rect(context, x + Math.floor(random() * 19), 75 + Math.floor(random() * 5), 2, 2, plant % 3 ? '#4c7048' : '#9c64ac');
		}
		for (const [dx, dy, lean] of [[3, -5, -2], [15, -7, 2], [9, -3, 1]])
			track(context, [[x + dx, 80], [x + dx + lean, 78 + dy]], '#f0f4f8', 1);
	}

	ellipse(context, 120, 68, 6, 8, fade('#2a2234', 0.25));
	ellipse(context, 117, 66, 6, 8, '#6c7480');
	ellipse(context, 116, 66, 6, 8, '#dcdcdc');
	ellipse(context, 115, 66, 4, 6, '#b8bcc4');
	ellipse(context, 116, 64, 2, 3, '#a4aab4');
	track(context, [[116, 73], [110, 67]], '#4c545c', 1);
	rect(context, 109, 65, 2, 3, '#4c545c');
	track(context, [[119, 73], [122, 78], [122, 90]], '#3c444c', 1);

	rect(context, 77, 107, 7, 9, fade('#2a2234', 0.3));
	rect(context, 76, 106, 7, 9, '#2c4c8c');
	smallLettering(context, '7', 78, 108, '#f4f4f0');
}

//the most ordinary house in Brno. Only somebody who counted the cables that go in at one window would wonder
function paintPiratesHouse(context) {
	for (const [x, y, wide, high] of [[175, 59, 20, 25], [217, 59, 20, 25], [259, 59, 20, 25], [172, 104, 24, 29], [260, 104, 24, 29]]) {
		for (const [from, part] of [[x, Math.floor(wide / 2) - 1], [x + wide / 2, wide / 2]]) {
			rect(context, from, y, part, high, '#ece8dcc8');
			for (let fold = from + 1; fold < from + part; fold += 3)
				rect(context, fold, y, 1, high, '#a8acb880');
			for (let hem = from; hem < from + part; hem += 2)
				rect(context, hem, y + high - 2, 1, 2, '#3c486080');
		}
	}

	//geraniums, like everybody has
	for (const x of [176, 184, 192]) {
		rect(context, x - 2, 130, 5, 4, '#a85c38');
		rect(context, x - 2, 130, 1, 4, '#d08050');
		rect(context, x - 3, 126, 7, 4, '#4c7c44');
		rect(context, x - 3, 126, 7, 1, '#78a058');
		rect(context, x - 2, 125, 2, 2, '#e04848');
		rect(context, x + 2, 126, 2, 2, '#d04040');
	}

	//telephone, aerial, more telephone, mains, and some that he has borrowed
	for (const [x, sag, color] of [[278, 0, '#24242c'], [281, 3, '#24242c'], [276, 5, '#3c3c48'],
		[280, 8, '#24242c'], [283, 11, '#3c3c48'], [285, 14, '#24242c']])
		track(context, [[320, 40 + sag], [300, 52 + sag], [x + 6, 58 + sag], [x, 66 + sag]], color, 1);
	for (const [x, color] of [[284, '#24242c'], [286, '#3c3c48'], [288, '#24242c']]) {
		track(context, [[x + 2, 72], [x + 2, 100], [x - 1, 108], [x - 1, 122]], fade('#2a2234', 0.2), 1);
		track(context, [[x, 70], [x, 98], [x - 3, 106], [x - 3, 122]], color, 1);
	}
	rect(context, 283, 76, 7, 2, '#8c8c90');
	rect(context, 283, 76, 7, 1, '#c8c8c8');
	rect(context, 283, 90, 7, 2, '#8c8c90');
	rect(context, 283, 90, 7, 1, '#c8c8c8');

	paintDoor(context, pirateLeft, '#6c4828', '#a07040');
	rect(context, 207, 107, 7, 9, fade('#2a2234', 0.3));
	rect(context, 206, 106, 7, 9, '#2c4c8c');
	smallLettering(context, '9', 208, 108, '#f4f4f0');
	polygon(context, [212, 160, 243, 160, 245, 165, 210, 165], '#5c7048');
	polygon(context, [214, 161, 241, 161, 243, 164, 212, 164], '#7c945c');
	for (let x = 217; x < 240; x += 4)
		rect(context, x, 162, 2, 1, '#5c7048');

	//the bin: boxes of blank disks, all of them empty
	for (const [x, y, color] of [[267, 127, '#3c64a8'], [275, 124, '#d8d8d0'], [272, 130, '#c84038'], [281, 129, '#3c64a8']]) {
		rect(context, x, y, 8, 8, color);
		rect(context, x, y, 8, 1, '#ffffff60');
		rect(context, x, y, 1, 8, '#ffffff40');
		rect(context, x + 6, y + 1, 2, 7, fade('#1a1428', 0.25));
		rect(context, x + 1, y + 3, 6, 2, color === '#d8d8d0' ? '#3c64a8' : '#f4f0e4');
	}
	paintShaded(context, [266, 136, 290, 136, 288, 160, 268, 160], ['#a0a8a4', '#78807e', '#545c5c', '#40484a'], 10, true);
	rect(context, 265, 134, 26, 3, '#8c9494');
	rect(context, 265, 134, 26, 1, '#c8ccc8');
	for (const y of [143, 151])
		rect(context, 267, y, 22, 1, fade('#1a1e20', 0.35));
	ellipse(context, 280, 160, 12, 2, fade('#1a1428', 0.3));
	for (const [x, color] of [[258, '#d8d8d0'], [293, '#3c64a8']]) {
		polygon(context, [x + 2, 161, x + 8, 159, x + 10, 163, x + 3, 165], fade('#1a1428', 0.25));
		polygon(context, [x, 159, x + 6, 157, x + 8, 161, x + 1, 163], color);
		rect(context, x + 2, 159, 4, 1, '#f4f0e4');
	}
}

//a door of four panels with a letterbox, in the place both houses have for it, in the shade of its frame on the left
function paintDoor(context, left, color, light) {
	const x = left + 52;
	rect(context, x, 100, 26, 54, color);
	rect(context, x, 100, 26, 8, '#3c4860');
	rect(context, x, 100, 26, 3, '#7484a4');
	rect(context, x, 108, 26, 1, color);
	rect(context, x + 12, 100, 2, 8, color);
	for (const [dx, y, high] of [[3, 112, 15], [14, 112, 15], [3, 135, 15], [14, 135, 15]]) {
		rect(context, x + dx, y, 9, high, light);
		rect(context, x + dx + 1, y + 1, 8, high - 1, '#00000038');
		rect(context, x + dx + 1, y + 1, 7, high - 2, color);
	}
	rect(context, x + 8, 130, 10, 3, '#c8a848');
	rect(context, x + 8, 130, 10, 1, '#f0d880');
	rect(context, x + 9, 131, 8, 1, '#503c20');
	rect(context, x + 22, 129, 2, 4, '#e0c060');
	rect(context, x, 100, 3, 54, '#1a142850');
	rect(context, x, 100, 26, 2, '#1a142850');
	rect(context, x, 140, 26, 14, '#1a142820');
}

//Shadow's hall behind him, lit by the lamp of feathers: a shelf for the calendar, and the umbrella he is going to forget
function paintHall(context) {
	rect(context, 84, 100, 26, 54, '#222c3c');
	rect(context, 88, 100, 22, 47, '#6c7684');
	rect(context, 88, 100, 22, 12, '#8c8a88');
	rect(context, 88, 112, 22, 4, '#7c8088');
	rect(context, 88, 135, 22, 12, '#3c4858');
	rect(context, 88, 134, 22, 1, '#8c94a0');
	rect(context, 88, 100, 22, 1, '#e8d0a0');
	polygon(context, [84, 154, 88, 147, 110, 147, 110, 154], '#5c4030');
	polygon(context, [92, 154, 94, 149, 110, 149, 110, 154], '#4c3c70');
	rect(context, 94, 117, 16, 2, fade('#141a28', 0.3));
	rect(context, 94, 115, 16, 2, '#5c3c2c');
	rect(context, 94, 115, 16, 1, '#b08458');
	rect(context, 96, 117, 1, 3, '#5c3c2c');
	rect(context, 107, 117, 1, 3, '#5c3c2c');

	polygon(context, [86, 126, 88, 126, 89, 143, 85, 143], '#54409c');
	rect(context, 87, 122, 1, 5, '#c8a848');
	rect(context, 88, 121, 2, 1, '#c8a848');
	rect(context, 84, 140, 6, 10, '#8c6c48');
	rect(context, 84, 140, 6, 1, '#b89468');

	//the door itself, opened inwards
	polygon(context, [84, 100, 86, 101, 86, 152, 84, 154], '#40607e');
}

//the pavement with leaves from the park, the kerb and the road
function paintStreet(context, width, height) {
	const random = seeded(79);
	blend(context, 0, streetFloor, width, 29, ['#b4aa9e', '#9a9288'], 10);
	for (let y = streetFloor, row = 0; y < 185; row++) {
		const size = 4 + (y - streetFloor) / 12,
			top = Math.round(y),
			high = Math.round(size) - 2;

		rect(context, 0, top, width, 1, fade('#fff0d8', 0.12));
		rect(context, 0, top + high, width, 1, fade('#3a3038', 0.35));
		for (let x = -row % 2 * size / 2; x < width; x += size) {
			const tint = random();
			rect(context, Math.round(x) + Math.ceil(size) - 1, top, 1, high, fade('#3a3038', 0.3));
			if (tint < 0.25 || tint > 0.75)
				rect(context, Math.round(x), top, Math.ceil(size) - 1, high, fade(tint < 0.5 ? '#3a3038' : '#fff0d8', 0.1));
		}

		y += Math.round(size) - 1;
	}
	rect(context, 0, streetFloor, width, 1, '#4c4848');
	rect(context, 0, 185, width, 4, '#bcb4a8');
	rect(context, 0, 185, width, 1, '#e4dccc');
	rect(context, 0, 188, width, 1, '#8c8680');
	for (let x = 14; x < width; x += 34)
		rect(context, x, 185, 1, 4, fade('#3a3038', 0.35));
	rect(context, 0, 189, width, 2, '#3c3844');
	blend(context, 0, 191, width, height - 191, ['#64606a', '#4c4a58'], 6);
	for (let stone = 0; stone < 80; stone++)
		rect(context, Math.floor(random() * width), 191 + Math.floor(random() * 9), 2, 1, fade(stone % 2 ? '#d8c8b0' : '#1a1828', 0.2));

	for (let leaf = 0; leaf < 46; leaf++) {
		const x = Math.round(random() * 316),
			y = Math.round(leaf % 2 ? 182 + random() * 4 : 160 + random() * 36);

		rect(context, x, y, 3, 1, ['#d88430', '#e8b040', '#a84c24'][leaf % 3]);
		rect(context, x + 1, y - 1, 1, 3, ['#d88430', '#e8b040', '#a84c24'][leaf % 3]);
	}
}

//the street lamp, just come on
function paintLamp(context) {
	glow(context, 36, 61, 18, 12, '#f8e0a0', 0.8, 12);
	glow(context, 36, 162, 22, 5, '#f8d890', 0.3, 10);
	rect(context, 21, 62, 3, 100, '#34403c');
	rect(context, 21, 62, 1, 100, '#8ca08c');
	rect(context, 19, 150, 7, 12, '#28322e');
	rect(context, 19, 150, 7, 1, '#7c9488');
	rect(context, 19, 150, 1, 12, '#5c7068');
	track(context, [[22, 62], [26, 56], [34, 56]], '#34403c', 2);
	track(context, [[22, 61], [26, 55], [34, 55]], '#7c9080', 1);
	polygon(context, [30, 55, 42, 55, 40, 59, 31, 59], '#28322e');
	rect(context, 30, 55, 12, 1, '#7c9080');
	rect(context, 32, 59, 8, 2, '#fff8d8');
}

//the roof of a Škoda parked on our side of the road
function paintCar(context) {
	polygon(context, [226, 200, 228, 192, 250, 188, 264, 176, 308, 175, 320, 184, 320, 200], '#7c3028');
	polygon(context, [227, 200, 229, 193, 251, 189, 265, 177, 308, 176, 320, 185, 320, 200], '#c04c3c');
	polygon(context, [256, 189, 267, 179, 284, 179, 284, 189], '#2c3848');
	polygon(context, [288, 179, 306, 178, 317, 188, 288, 189], '#2c3848');
	polygon(context, [262, 189, 271, 179, 275, 179, 266, 189], '#647c94');
	polygon(context, [296, 189, 303, 178, 306, 178, 300, 189], '#647c94');
	rect(context, 266, 177, 42, 1, '#e88470');
	rect(context, 229, 193, 91, 1, '#e88470');
	rect(context, 285, 190, 1, 10, '#7c3028');
	rect(context, 288, 193, 5, 1, '#e0e0e0');
	rect(context, 227, 194, 3, 3, '#f8f0c8');
	rect(context, 252, 186, 3, 3, '#24242c');

	//leaves on the roof: it has not moved for a while
	for (const [x, y, color] of [[272, 175, '#d8a038'], [290, 174, '#c87828'], [238, 190, '#a04c24'], [246, 188, '#d8a038']])
		rect(context, x, y, 3, 2, color);
}

//a cat that watches feathers come down, smoke over the roofs, and next door lights that blink behind the curtain and, once the Pirate
//has locked himself in, somebody who looks out
function paintLife(context, time, g) {
	for (let puff = 0; puff < 4; puff++) {
		const rise = (time / 160 + puff * 5) % 20;
		ellipse(context, Math.round(267 + rise * 0.5), Math.round(12 - rise), 2 + Math.round(rise / 7), 2, '#e8e8e860');
	}

	//green for reading, red for writing, all day and all night
	for (const [index, [x, y]] of [[174, 110], [178, 110], [182, 110], [188, 115], [191, 115], [174, 120], [178, 120]].entries()) {
		if (Math.floor(time / (90 + index * 37)) % 3)
			rect(context, x, y, 2, 1, index % 3 ? '#3cb860' : '#e04838');
	}

	if (g.flag('pirateLocked') && time % 7000 > 4800) {
		rect(context, 224, 64, 5, 19, '#1c2030');
		rect(context, 225, 69, 3, 4, '#2c2c38');
		rect(context, 226, 70, 2, 1, '#9ca4b4');
	}

	const fall = time % 8200 / 5200,
		from = Math.floor(time / 8200) % 2 ? 104 : 134,
		y = 78 + fall * 100;

	if (fall < 1) {
		const x = Math.round(from + Math.sin(fall * 15) * 8),
			tilt = Math.cos(fall * 15) > 0 ? 1 : -1;

		track(context, [[x - 3, Math.round(y) + tilt], [x, Math.round(y)], [x + 3, Math.round(y) - tilt]], '#e8f4fc', 1);
	}
	paintCat(context, time, fall < 1 && y > 112);
}

//on Shadow's window sill
function paintCat(context, time, down) {
	const tail = Math.round(Math.sin(time / 500) * 2),
		fur = '#34303c';

	ellipse(context, 144, 130, 5, 4, fur);
	rect(context, 138, 126, 5, 8, fur);
	track(context, [[148, 132], [151, 136], [151 + tail, 141]], fur, 2);
	const x = down ? 133 : 134,
		y = down ? 122 : 120;

	rect(context, x, y, 7, 6, fur);
	rect(context, x, y - 2, 2, 2, fur);
	rect(context, x + 5, y - 2, 2, 2, fur);
	if (time % 4700 > 180) {
		rect(context, x + 1, y + 2 + (down ? 1 : 0), 1, 1, '#d8e060');
		rect(context, x + 4, y + 2 + (down ? 1 : 0), 1, 1, '#d8e060');
	}
	rect(context, 138, 133, 2, 1, '#f0f0f0');
	rect(context, 141, 133, 2, 1, '#f0f0f0');
}
