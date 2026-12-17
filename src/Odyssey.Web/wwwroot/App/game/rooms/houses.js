import { dither, ellipse, gradient, polygon, rect, seeded } from '../../engine/paint.js';
import { paintPuddles, rain, sideExit, streetFloor, streetRoom } from '../brno.js';
import { track } from '../maps.js';
import { leaveNote, startMeeting } from '../pirate.js';
import { smallLettering } from '../view.js';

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
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'puddles',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 2,
			visible: g => g.flag('raining'),
			draw: (context, time) => paintPuddles(context, time, [[60, 180, 20], [150, 172, 15], [206, 188, 18]])
		},
		{
			id: 'car',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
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

//two houses built to one plan in a closed row: seen flat from the other side of the street, so that nobody can miss that they are neighbours
function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, eaves, ['#8494b0', '#a4b0c0', '#c8ccc8']);
	paintSpires(context);

	paintRoof(context, 0, shadowLeft, '#7c4c40', '#6c4038');
	paintRoof(context, pirateLeft + houseWide, width, '#8c5444', '#7c483c');
	paintRoof(context, shadowLeft, pirateLeft, '#5c6474', '#505868');
	paintRoof(context, pirateLeft, pirateLeft + houseWide, '#94543c', '#844834');
	for (const [x, color] of [[60, '#8c5c4c'], [142, '#8c5c4c'], [184, '#a06850'], [262, '#a06850']]) {
		rect(context, x, 15, 10, 17, color);
		rect(context, x + 7, 15, 3, 17, '#00000030');
		rect(context, x - 1, 13, 12, 3, '#6c4438');
	}

	paintStreet(context, width, height);

	//the neighbours, of whom only the edges are to be seen
	paintFacade(context, shadowLeft - houseWide, { wall: '#b87c64', shade: '#ac7058', trim: '#dcc8b0', base: '#6c5c54' });
	paintFacade(context, pirateLeft + houseWide, { wall: '#98a888', shade: '#8c9c7c', trim: '#d8dcc8', base: '#64685c' });
	paintFacade(context, shadowLeft, { wall: '#8c9cb0', shade: '#8090a4', trim: '#ccd4dc', base: '#545c6c' });
	paintFacade(context, pirateLeft, { wall: '#ccb88c', shade: '#c0ac80', trim: '#ece4cc', base: '#8c7c60' });
	for (const x of [shadowLeft, pirateLeft, pirateLeft + houseWide]) {
		rect(context, x - 1, eaves, 3, 106, '#5c6468');
		rect(context, x - 1, eaves, 1, 106, '#848c90');
	}

	paintShadowsHouse(context);
	paintPiratesHouse(context);
	paintLamp(context);
}

//the cathedral behind the roofs
function paintSpires(context) {
	for (const x of [108, 122]) {
		rect(context, x, 18, 7, 20, '#78849c');
		polygon(context, [x - 1, 19, x + 3, 1, x + 8, 19], '#64708c');
		rect(context, x + 3, 0, 1, 3, '#64708c');
		rect(context, x + 2, 22, 3, 5, '#505c74');
	}
	rect(context, 84, 26, 26, 10, '#7c88a0');
	polygon(context, [82, 27, 88, 19, 110, 19, 110, 27], '#68748c');
}

function paintRoof(context, from, to, color, shade) {
	rect(context, from, 28, to - from, 20, color);
	for (let y = 31; y < 47; y += 4) {
		rect(context, from, y, to - from, 1, shade);
		for (let x = from + y % 8; x < to; x += 6)
			rect(context, x, y - 3, 1, 3, shade);
	}
	rect(context, from, 27, to - from, 2, shade);
}

//what both houses have in common: three windows above, and one on each side of the door
function paintFacade(context, left, { wall, shade, trim, base }) {
	const middle = left + 65;
	dither(context, left, eaves, houseWide, streetFloor - eaves, wall, shade, 0.3);
	rect(context, left, eaves - 2, houseWide, 2, '#5c6468');
	rect(context, left, eaves, houseWide, 4, trim);
	rect(context, left, eaves + 4, houseWide, 1, '#00000030');
	for (let x = left + 2; x < left + houseWide - 2; x += 6)
		rect(context, x, eaves + 5, 3, 2, trim);
	rect(context, left, 91, houseWide, 3, trim);
	rect(context, left, 94, houseWide, 1, '#00000030');
	rect(context, left, 144, houseWide, 12, base);
	rect(context, left, 144, houseWide, 1, '#ffffff40');

	for (const x of [middle - 52, middle - 10, middle + 32])
		paintWindow(context, x, 59, 20, 25, trim);
	for (const x of [middle - 55, middle + 33])
		paintWindow(context, x, 104, 24, 29, trim);

	//the frame of the door, its number, its bell with a name too small to read from here, and the steps
	rect(context, left + 49, 97, 32, 59, trim);
	rect(context, left + 48, 95, 34, 3, trim);
	rect(context, left + 49, 98, 1, 58, '#00000030');
	rect(context, left + 82, 121, 7, 11, '#8c7838');
	rect(context, left + 82, 121, 6, 10, '#c8a848');
	rect(context, left + 83, 123, 4, 2, '#f4f0e0');
	rect(context, left + 84, 127, 2, 2, '#503c20');
	rect(context, left + 46, 154, 38, 3, '#a8a49c');
	rect(context, left + 46, 157, 38, 2, '#6c6864');
}

function paintWindow(context, x, y, wide, high, trim) {
	rect(context, x - 2, y - 3, wide + 4, 2, trim);
	rect(context, x - 2, y - 2, wide + 4, high + 3, trim);
	rect(context, x, y, wide, high, '#3c4860');
	polygon(context, [x, y + high - 4, x + wide - 4, y, x + wide, y, x + wide, y + 4, x + 4, y + high, x, y + high], '#50607c');
	rect(context, x + wide / 2 - 1, y, 1, high, trim);
	rect(context, x, y + 8, wide, 1, trim);
	rect(context, x - 3, y + high + 1, wide + 6, 2, trim);
	rect(context, x - 3, y + high + 3, wide + 6, 1, '#00000040');
}

//blinds, boxes of asters with feathers caught in them, and a dish for channels from far away
function paintShadowsHouse(context) {
	const random = seeded(16);
	for (const [x, y, wide, high] of [[42, 104, 24, 18], [130, 104, 24, 12]]) {
		for (let slat = y; slat < y + high; slat += 2)
			rect(context, x, slat, wide, 1, '#a8c4d0');
	}
	for (const x of [45, 87, 129]) {
		rect(context, x - 1, 80, 22, 6, '#5c4030');
		rect(context, x - 1, 80, 22, 1, '#8c6448');
		for (let plant = 0; plant < 15; plant++) {
			rect(context, x + Math.floor(random() * 19), 75 + Math.floor(random() * 5), 2, 2, plant % 3 ? '#4c7048' : '#8c5c9c');
		}
		for (const [dx, dy, lean] of [[3, -5, -2], [15, -7, 2], [9, -3, 1]])
			track(context, [[x + dx, 80], [x + dx + lean, 78 + dy]], '#e0ecf4', 1);
	}

	ellipse(context, 117, 66, 6, 8, '#6c7480');
	ellipse(context, 116, 66, 6, 8, '#d4d8dc');
	ellipse(context, 115, 66, 4, 6, '#b4bcc4');
	track(context, [[116, 73], [110, 67]], '#4c545c', 1);
	rect(context, 109, 65, 2, 3, '#4c545c');
	track(context, [[119, 73], [122, 78], [122, 90]], '#3c444c', 1);

	rect(context, 76, 106, 7, 9, '#2c4c8c');
	smallLettering(context, '7', 78, 108, '#f4f4f0');
}

//the most ordinary house in Brno. Only somebody who counted the cables that go in at one window would wonder
function paintPiratesHouse(context) {
	for (const [x, y, wide, high] of [[175, 59, 20, 25], [217, 59, 20, 25], [259, 59, 20, 25], [172, 104, 24, 29], [260, 104, 24, 29]]) {
		for (const [from, part] of [[x, Math.floor(wide / 2) - 1], [x + wide / 2, wide / 2]]) {
			rect(context, from, y, part, high, '#e8e8e0d0');
			for (let fold = from + 1; fold < from + part; fold += 3)
				rect(context, fold, y, 1, high, '#b8bcc0a0');
			for (let hem = from; hem < from + part; hem += 2)
				rect(context, hem, y + high - 2, 1, 2, '#3c486080');
		}
	}

	//geraniums, like everybody has
	for (const x of [176, 184, 192]) {
		rect(context, x - 2, 130, 5, 4, '#a85c38');
		rect(context, x - 3, 126, 7, 4, '#4c7c44');
		rect(context, x - 2, 125, 2, 2, '#d04040');
		rect(context, x + 2, 126, 2, 2, '#d04040');
	}

	//telephone, aerial, more telephone, mains, and some that he has borrowed
	for (const [x, sag, color] of [[278, 0, '#24242c'], [281, 3, '#24242c'], [276, 5, '#3c3c48'],
		[280, 8, '#24242c'], [283, 11, '#3c3c48'], [285, 14, '#24242c']])
		track(context, [[320, 40 + sag], [300, 52 + sag], [x + 6, 58 + sag], [x, 66 + sag]], color, 1);
	for (const [x, color] of [[284, '#24242c'], [286, '#3c3c48'], [288, '#24242c']])
		track(context, [[x, 70], [x, 98], [x - 3, 106], [x - 3, 122]], color, 1);
	rect(context, 283, 76, 7, 2, '#8c8c90');
	rect(context, 283, 90, 7, 2, '#8c8c90');

	paintDoor(context, pirateLeft, '#6c4828', '#8c6038');
	rect(context, 206, 106, 7, 9, '#2c4c8c');
	smallLettering(context, '9', 208, 108, '#f4f4f0');
	polygon(context, [212, 160, 243, 160, 245, 165, 210, 165], '#5c7048');
	polygon(context, [214, 161, 241, 161, 243, 164, 212, 164], '#78905c');
	for (let x = 217; x < 240; x += 4)
		rect(context, x, 162, 2, 1, '#5c7048');

	//the bin: boxes of blank disks, all of them empty
	for (const [x, y, color] of [[267, 127, '#3c64a8'], [275, 124, '#d8d8d0'], [272, 130, '#c84038'], [281, 129, '#3c64a8']]) {
		rect(context, x, y, 8, 8, color);
		rect(context, x, y, 8, 1, '#ffffff60');
		rect(context, x + 1, y + 3, 6, 2, color === '#d8d8d0' ? '#3c64a8' : '#f4f0e4');
	}
	polygon(context, [266, 136, 290, 136, 288, 160, 268, 160], '#6c7474');
	polygon(context, [283, 136, 290, 136, 288, 160, 282, 160], '#545c5c');
	rect(context, 265, 134, 26, 3, '#848c8c');
	for (const y of [143, 151])
		rect(context, 267, y, 22, 1, '#545c5c');
	ellipse(context, 278, 160, 12, 2, '#00000030');
	for (const [x, color] of [[258, '#d8d8d0'], [293, '#3c64a8']]) {
		polygon(context, [x, 159, x + 6, 157, x + 8, 161, x + 1, 163], color);
		rect(context, x + 2, 159, 4, 1, '#f4f0e4');
	}
}

//a door of four panels with a letterbox, in the place both houses have for it
function paintDoor(context, left, color, light) {
	const x = left + 52;
	rect(context, x, 100, 26, 54, color);
	rect(context, x, 100, 26, 8, '#3c4860');
	rect(context, x, 108, 26, 1, color);
	rect(context, x + 12, 100, 2, 8, color);
	for (const [dx, y, high] of [[3, 112, 15], [14, 112, 15], [3, 135, 15], [14, 135, 15]]) {
		rect(context, x + dx, y, 9, high, light);
		rect(context, x + dx + 1, y + 1, 8, high - 1, '#00000038');
		rect(context, x + dx + 1, y + 1, 7, high - 2, color);
	}
	rect(context, x + 8, 130, 10, 3, '#c8a848');
	rect(context, x + 9, 131, 8, 1, '#503c20');
	rect(context, x + 22, 129, 2, 4, '#e0c060');
}

//Shadow's hall behind him, with the light on: a shelf for the calendar, and the umbrella he is going to forget
function paintHall(context) {
	rect(context, 84, 100, 26, 54, '#2c3c50');
	rect(context, 88, 100, 22, 47, '#788ca0');
	rect(context, 88, 100, 22, 1, '#e8d8a0');
	polygon(context, [84, 154, 88, 147, 110, 147, 110, 154], '#4c4450');
	rect(context, 94, 115, 16, 2, '#5c3c2c');
	rect(context, 94, 115, 16, 1, '#8c6448');
	rect(context, 96, 117, 1, 3, '#5c3c2c');
	rect(context, 107, 117, 1, 3, '#5c3c2c');

	polygon(context, [86, 126, 88, 126, 89, 143, 85, 143], '#54409c');
	rect(context, 87, 122, 1, 5, '#c8a848');
	rect(context, 88, 121, 2, 1, '#c8a848');
	rect(context, 84, 140, 6, 10, '#8c6c48');
	rect(context, 84, 140, 6, 1, '#b89468');

	//the door itself, opened inwards
	polygon(context, [84, 100, 86, 101, 86, 152, 84, 154], '#4c6c8c');
}

//the pavement with leaves from the park, the kerb and the road
function paintStreet(context, width, height) {
	const random = seeded(79);
	rect(context, 0, streetFloor, width, 30, '#706c6c');
	for (let y = streetFloor, row = 0; y < 185; row++) {
		const size = 4 + (y - streetFloor) / 12;
		for (let x = -row % 2 * size / 2; x < width; x += size)
			rect(context, Math.round(x), Math.round(y), Math.ceil(size) - 1, Math.round(size) - 2, ['#8c8884', '#84807e', '#94908a'][Math.floor(random() * 3)]);

		y += Math.round(size) - 1;
	}
	rect(context, 0, streetFloor, width, 1, '#4c4848');
	rect(context, 0, 185, width, 4, '#b4b0a8');
	for (let x = 14; x < width; x += 34)
		rect(context, x, 185, 1, 4, '#84807c');
	rect(context, 0, 189, width, 2, '#4c484c');
	dither(context, 0, 191, width, height - 191, '#5c5a60', '#545258', 0.4);

	for (let leaf = 0; leaf < 46; leaf++) {
		const x = Math.round(random() * 316),
			y = Math.round(leaf % 2 ? 182 + random() * 4 : 160 + random() * 36);

		rect(context, x, y, 3, 1, ['#c87828', '#d8a038', '#a04c24'][leaf % 3]);
		rect(context, x + 1, y - 1, 1, 3, ['#c87828', '#d8a038', '#a04c24'][leaf % 3]);
	}
}

function paintLamp(context) {
	rect(context, 21, 62, 3, 100, '#34403c');
	rect(context, 19, 150, 7, 12, '#28322e');
	rect(context, 19, 150, 7, 1, '#587068');
	track(context, [[22, 62], [26, 56], [34, 56]], '#34403c', 2);
	polygon(context, [30, 55, 42, 55, 40, 59, 31, 59], '#28322e');
	rect(context, 32, 59, 8, 2, '#f0ecd0');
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
