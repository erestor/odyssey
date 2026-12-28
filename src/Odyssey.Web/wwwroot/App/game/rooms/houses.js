import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { paintPuddles, rain, sideExit } from '../brno.js';
import { paintPerson, strolled } from '../people.js';
import { leaveNote, pirateDoor, pirateDoorOpen, shutPirateDoor, startMeeting } from '../pirate.js';
import {
	area, camera, outline, paintBox, paintDuskCloud, paintInFront, paintOn, paintShaded, paintShadows, shadeOn, smallLettering
} from '../view.js';

//Shadow's and the Pirate's houses, round the corner from Minská. Shadow ignores everybody except Dolphine, who minds his house at four.
//the joke: the Pirate lives next door, and Marinel has been standing in front of his house all the time
//The row is seen from the other side of the road by a camera that stands opposite Shadow's door and is turned to the right: the fronts
//run away to the right, so Shadow's house is the nearest and the Pirate's stands behind it. A place is given as for camera in view.js:
//how far to the right of the camera it is, how high and how far away.
const letIn = g => g.flag('letIn'),
	view = camera([244, 105], 62, 270, 0.5),
	wall = 268, //how far away the fronts stand
	kerb = 210,
	//both houses are built to the same plan, from these left edges
	shadowLeft = -68,
	pirateLeft = 67,
	houseWide = 135,
	eaves = 138,
	//where the door stands in a house, how wide it is and how high its leaf, and where the windows start on the two floors
	doorAt = 53.5,
	doorWide = 28,
	lintel = 64,
	lower = [8, 99],
	upper = [9, 54.5, 100],
	front = (right, up = 0) => view.spot(right, up, wall),
	recess = (right, up = 0) => view.spot(right, up, wall + 5), //the doors and the glass of the windows are set back in the wall
	roof = (right, up = 0) => view.spot(right, eaves + 26 * up, wall - 3 + 53 * up),
	ground = (right, away) => view.spot(right, 0, away),
	at = (surface, right, up) => surface(right, up).map(Math.round),
	lamp = { right: -44, away: 212, high: 103 },
	car = { left: 140, right: 270, far: kerb - 4, near: kerb - 52 },
	bin = at(ground, 170, wall - 9);

export default {
	name: 'rooms.houses',
	music: 'brno',
	//the pavement along the fronts, which runs on past the right edge behind the Škoda parked at the kerb, and the road
	walkArea: [0, 190, 40, 185, 96, 179, 166, 171, 239, 163, 319, 155, 336, 154, 336, 161, 301, 166, 252, 173, 284, 190, 288, 199, 0, 199],
	scaling: view.scaling(152, 199),
	background: paintBackground,
	entries: {
		street: { x: 26, y: 194, dir: 'E' },
		shadow: { x: 97, y: 183, dir: 'S', sound: 'door' }
	},
	beforeEnter: shutPirateDoor,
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
			draw: (context, time) => paintPuddles(context, time, [[58, 193, 18], [150, 181, 14], [214, 190, 18]])
		},
		{
			//the Škoda at the kerb stands in front of whoever is on the pavement behind it, but not of who comes round its nose
			id: 'car',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: at(ground, car.left, car.far)[1],
			picture: (context, width, height) => paintInFront(context, width, height, carFaces().map(([face]) => face), paintBackground)
		},
		{
			//the street lamp stands in front of everybody
			id: 'lamp',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, lampParts().map(([part]) => part), paintBackground)
		},
		{
			...sideExit('street', 'houses.street', 'left', 'street', 'houses'),
			polygon: [0, 186, 16, 184, 16, 199, 0, 199],
			walkTo: { x: 8, y: 194, dir: 'W' }
		},
		{
			id: 'shadowDoor',
			name: 'houses.shadowDoor',
			...area(front, shadowLeft + doorAt, shadowLeft + doorAt + doorWide, 3, lintel + 2),
			baseline: 1,
			draw: (context, time, g) => letIn(g) ? paintDoor(context, shadowLeft, '#34506c', '#4c6c8c') : paintHall(context),
			walkTo: { x: 104, y: 187, dir: 'N' },
			look: g => g.say(letIn(g) ? 'houses.shadowsDoorDolphineHasRun' : 'houses.shadowsDoorOpenShadowStands'), //Shadow's door. Dolphine has the run of the house. | Shadow's door, open. Shadow stands in it like a feathered bouncer.
			interact: g => letIn(g) ? g.goTo('shadowHall', 'door') : g.say('houses.shadowIsStanding') //Shadow is standing in it. Shadow does not move.
		},
		{
			id: 'calendar',
			name: 'houses.calendar',
			x: 101,
			y: 106,
			width: 11,
			height: 12,
			baseline: 2,
			visible: g => !letIn(g),
			draw: context => {
				rect(context, 101, 106, 11, 12, '#8c8474');
				rect(context, 101, 106, 10, 11, '#f8f8f0');
				rect(context, 101, 106, 10, 3, '#c02020');
				smallLettering(context, '16', 103, 111, '#202028');
			},
			walkTo: { x: 110, y: 187, dir: 'N' },
			look: readCalendar,
			interact: readCalendar
		},
		{
			id: 'pirateDoor',
			name: 'houses.pirateDoor',
			...area(front, pirateLeft + doorAt, pirateLeft + doorAt + doorWide, 3, lintel + 2),
			walkTo: { x: 231, y: 167, dir: 'N' },
			look: g => g.say(g.flag('knowsPirate') ? 'houses.piratesDoorNextDoor' : 'houses.doorOfHouseNext'), //The Pirate's door. Next door to Shadow. All this time. | The door of the house next to Shadow's.
			interact: knockPirate,
			useItem: {
				leafNote: leaveNote
			}
		},
		{
			//the same door while it is open, and whoever is in it
			id: 'pirateDoorOpen',
			baseline: 2,
			visible: g => pirateDoorOpen(g) > 0,
			draw: paintPirateInDoor
		},
		{
			id: 'pirateBell',
			name: 'houses.pirateBell',
			...area(front, pirateLeft + doorAt + doorWide + 5.5, pirateLeft + doorAt + doorWide + 12.5, 37, 49),
			walkTo: { x: 242, y: 166, dir: 'N' },
			look: readBell,
			interact: readBell
		},
		{
			id: 'leaf',
			name: 'houses.leaf',
			...area(recess, pirateLeft + doorAt + 8, pirateLeft + doorAt + 20, 38, 46),
			visible: g => g.flag('leftNote') && !g.flag('pirateLocked') && !pirateDoorOpen(g),
			draw: context => {
				const [x, y] = at(recess, pirateLeft + doorAt + 14, 42);
				polygon(context, [x - 6, y + 2, x - 2, y - 3, x + 3, y - 3, x + 6, y, x + 2, y + 4, x - 3, y + 4], '#a85c24');
				track(context, [[x - 7, y + 5], [x + 4, y - 1]], '#e0a048', 1);
				rect(context, x - 1, y - 1, 1, 1, '#5c3010');
				rect(context, x - 1, y - 4, 2, 2, '#c03030');
			},
			look: g => g.say('houses.myLeafYourHundredBlank') //My leaf. "Your hundred blank disks have arrived." Irresistible.
		},
		rain
	]
};

async function knockPirate(g) {
	if (!g.flag('knowsPirate')) {
		g.sound('knock');
		await g.say('houses.nobodyAnswersIDontEven'); //Nobody answers. I don't even know who lives here.
		return;
	}

	g.sound('locked');
	await g.say(g.flag('pirateLocked') ? 'houses.lockedAndHeWontOpen' : 'houses.lockedPirateIsNotHome'); //Locked, and he won't open. Not to the police, anyway. | Locked. The Pirate is not home.
}

//the name on the Pirate's bell is the one to look up in the phone directory
async function readBell(g) {
	if (!g.flag('knowsPirate')) {
		await g.say('houses.bellWithNameIDont'); //A bell with a name I don't know.
		return;
	}

	await g.say('houses.nameOnBellPiratesName'); //A name on the bell. The Pirate's name, in plain sight.
	g.setFlag('readPirateBell');
}

async function readCalendar(g) {
	await g.say('houses.calendarOnShelfBehindHim'); //A calendar on a shelf behind him. "16:00. Appointment. Dolphine minds the house."
	g.setFlag('sawCalendar');
}

//the dolphin mask passes for Dolphine at four o'clock: Shadow lets Marinel in and leaves for his appointment, and it starts to rain
export async function wearMask(g) {
	if (!g.flag('afternoon')) {
		await g.say('shadow', 'houses.dolphineYoureEarlyFourOclock'); //Dolphine? You're early. Four o'clock, it says. Come back at four.
		return;
	}

	const shadow = g.actor('shadow');
	await g.cutscene(async () => {
		await g.narrate('houses.marinelPutsOnDolphinMask'); //Marinel puts on the dolphin mask.
		await g.say('houses.imDolphine'); //I'm Dolphine.
		await g.say('shadow', 'houses.dolphineComeInMindHouse'); //Dolphine! Come in. Mind the house, I'll be back before dark.
		await g.walk(330, 158, 'shadow');
		shadow.visible = false;
		g.setFlag('letIn');
		g.setFlag('raining');
		g.sound('thunder');
		await g.narrate('houses.itStartsToRain'); //It starts to rain.
	});
	await g.goTo('shadowHall', 'door');
}

//Two houses built to one plan in a closed row, so that nobody can miss that they are neighbours.
//The light: the clear autumn afternoon of the Brno streets going to evening, with the sun low on the left behind the camera. It warms
//the fronts, most at the upper left, and throws the shadows of all that stands out of them a little to the right and down: the cornices,
//the sills and surrounds, the pipes, the lamp and the bin. The sky is warm down at the roofs, the cathedral behind them hazy, and
//the lamp has just come on.
function paintBackground(context, width, height) {
	const fronts = [
		[pirateLeft + houseWide, { plaster: ['#b8c49c', '#8c9a7a'], trim: '#e8e8cc', base: '#64685c' }],
		[shadowLeft, { plaster: ['#b4bccc', '#8090a8'], trim: '#e0e2e4', base: '#545c6c' }],
		[pirateLeft, { plaster: ['#f0d29c', '#c8aa7a'], trim: '#f8ecd0', base: '#8c7c60' }]
	];

	blend(context, 0, 0, width, 60, ['#4e6094', '#7a8cb8', '#b8b6c8', '#f0c8a0'], 24);
	glow(context, 250, 50, 110, 40, '#f8e0b8', 0.6, 12);
	for (const [x, y, length] of [[150, 5, 70], [236, 14, 60], [290, 5, 40]])
		paintDuskCloud(context, x, y, length, -60);

	paintSpires(context, 282, 12);
	paintStreet(context, width);
	for (const [left, colors] of [
		[pirateLeft + houseWide, ['#b47460', '#8c5444', '#663c34']],
		[shadowLeft, ['#8a90a0', '#5c6474', '#424858']],
		[pirateLeft, ['#c07850', '#94543c', '#6a3a2c']]
	])
		paintRoof(context, left, colors);

	for (const [right, colors] of [[92, ['#e0a888', '#9c6450']], [176, ['#e8b090', '#b07058']], [246, ['#e8b090', '#b07058']]])
		paintChimney(context, right, colors);

	for (const [left, colors] of fronts)
		paintFacade(context, left, colors);

	//the pipes down from the gutters between the houses
	for (const right of [shadowLeft, pirateLeft, pirateLeft + houseWide]) {
		paintOn(context, front, right - 1.5, right + 1.5, 0, eaves - 8, '#5c6468');
		paintOn(context, front, right - 1.5, right - 0.5, 0, eaves - 8, '#a4aaa8');
		paintOn(context, front, right + 1.5, right + 3.5, 0, eaves - 10, fade('#2a2234', 0.22));
	}

	paintShadowsHouse(context);
	paintPiratesHouse(context);

	//the shadows of the lamp, of the bin and of the car, over the pavement and, for the bin, up the front
	paintShadows(context, width, height, [
		[...ground(lamp.right - 2, lamp.away), ...ground(lamp.right + 2, lamp.away), ...ground(8, wall - 14), ...ground(4, wall - 14)],
		[bin[0] + 4, bin[1], bin[0] + 16, bin[1] - 3, bin[0] + 16, bin[1] - 22, bin[0] + 7, bin[1] - 24],
		view.flat(car.left - 2, car.right, 0, car.far + 3, car.near - 3)
	], '#2a2234', 0.3);

	paintBin(context);
	for (const [face, color] of carFaces())
		polygon(context, face, color);

	paintCarDetails(context);
	paintLamp(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//the cathedral behind the roofs, hazy in the warm air, with its left edge and the foot of its spires at the given place
function paintSpires(context, left, top) {
	for (const x of [left + 26, left + 40]) {
		rect(context, x, top + 18, 7, 20, '#787e9c');
		rect(context, x, top + 18, 1, 20, '#d8c4bc');
		rect(context, x + 4, top + 18, 3, 20, fade('#3a3c60', 0.18));
		polygon(context, [x - 1, top + 19, x + 3, top + 1, x + 8, top + 19], '#6a7294');
		polygon(context, [x + 3, top + 1, x + 8, top + 19, x + 3, top + 19], fade('#3a3c60', 0.18));
		track(context, [[x - 1, top + 19], [x + 3, top + 1]], '#d0bcb8', 1);
		rect(context, x + 3, top, 1, 3, '#6a7294');
		rect(context, x + 2, top + 22, 3, 5, '#4c5274');
	}
	rect(context, left + 2, top + 26, 26, 10, '#787e9c');
	polygon(context, [left, top + 27, left + 6, top + 19, left + 28, top + 19, left + 28, top + 27], '#6a7294');
	track(context, [[left, top + 27], [left + 6, top + 19]], '#d0bcb8', 1);
}

//the tiles of the house that starts there, shaded from the light ridge down to the eaves, with the edge of the wall between the houses
function paintRoof(context, left, colors) {
	const right = left + houseWide;
	shadeOn(context, roof, left, right, 0, 1, colors, 8);
	for (let row = 0.1; row < 0.9; row += 0.16) {
		paintOn(context, roof, left, right, row, row + 0.04, fade('#2a1828', 0.4));
		paintOn(context, roof, left, right, row + 0.04, row + 0.08, fade('#f8d0a0', 0.12));
	}

	paintOn(context, roof, left, right, 0.93, 1, colors[2]);
	paintOn(context, roof, left, right, 0.97, 1, fade('#f8d8b0', 0.45));
	paintOn(context, roof, left - 1.5, left + 1.5, 0, 1, '#746c70');
	paintOn(context, roof, left - 1.5, left - 0.5, 0, 1, '#b8aca8');
}

//a chimney on the roof, so far to the right, with the sun on its left side
function paintChimney(context, right, [light, dark]) {
	paintBox(context, view, { left: right, right: right + 12, low: eaves + 8, high: eaves + 34, far: wall + 34, near: wall + 22 },
		{ side: light, front: dark });
	paintBox(context, view, { left: right - 1.5, right: right + 13.5, low: eaves + 34, high: eaves + 37, far: wall + 35.5, near: wall + 20.5 },
		{ side: '#c08870', front: '#6c4438' });
}

//what shows of an opening in the wall on the plane set back in it, and which of its sides the camera sees, if any
function opening(from, to) {
	const deep = (wall + 5) / wall;
	return { from: Math.max(from, from * deep), to: Math.min(to, to * deep), jamb: from > 0 ? to : to < 0 ? from : null };
}

//what both houses have in common: three windows above, and one on each side of the door
function paintFacade(context, left, { plaster, trim, base }) {
	const right = left + houseWide,
		door = left + doorAt,
		hole = opening(door, door + doorWide),
		shadow = fade('#2a2234', 0.22),
		sun = fade('#fff4e0', 0.45);

	shadeOn(context, front, left, right, 0, eaves, plaster, 12);
	paintOn(context, front, left, right, eaves - 20, eaves - 8, fade('#2a2234', 0.14));
	paintOn(context, front, left, right, eaves - 9.5, eaves - 8, fade('#2a2234', 0.3));
	for (let tooth = left + 2; tooth < right - 2; tooth += 6) {
		paintOn(context, front, tooth, tooth + 3, eaves - 11, eaves - 8, trim);
		paintOn(context, front, tooth + 3, tooth + 4, eaves - 12, eaves - 8, shadow);
	}

	paintOn(context, front, left, right, eaves - 8, eaves - 2, trim);
	paintOn(context, front, left, right, eaves - 2, eaves + 1, '#5c6468');
	paintOn(context, front, left, right, eaves, eaves + 1, '#a4aaa8');
	paintOn(context, front, left, right, 78, 81.5, trim);
	paintOn(context, front, left, right, 80.5, 81.5, sun);
	paintOn(context, front, left, right, 75.5, 78, shadow);
	paintOn(context, front, left, right, 0, 11, base);
	paintOn(context, front, left, right, 10, 11, fade('#fff0d8', 0.35));
	paintOn(context, front, left, right, 0, 4.5, fade('#1a1428', 0.15));
	for (let joint = left + 10; joint < right; joint += 16)
		paintOn(context, front, joint, joint + 0.9, 0, 10, fade('#1a1428', 0.2));

	for (const from of upper)
		paintWindow(context, left + from, 92, 26, 124, trim);

	for (const from of lower)
		paintWindow(context, left + from, 26, 28, 62, trim);

	//the frame of the door with the window over it, its bell with a name too small to read from here, and the step
	paintOn(context, front, door - 3.5, door + doorWide + 3.5, 0, 80, trim);
	paintOn(context, front, door - 5, door + doorWide + 5, 80, 83.5, trim);
	paintOn(context, front, door - 5, door + doorWide + 5, 82.5, 83.5, sun);
	paintOn(context, front, door + doorWide + 3.5, door + doorWide + 5.5, 0, 80, shadow);
	paintOn(context, front, door, door + doorWide, 3, 76, '#222c3c');
	shadeOn(context, recess, hole.from, hole.to, lintel + 2, 76, ['#7484a4', '#3c4860'], 4);
	paintOn(context, recess, door + doorWide / 2 - 0.7, door + doorWide / 2 + 0.7, lintel + 2, 76, trim);
	paintOn(context, recess, hole.from, hole.to, lintel, lintel + 2, trim);
	paintOn(context, recess, hole.from, hole.to, 74, 76, fade('#1a1428', 0.3));
	if (hole.jamb !== null)
		polygon(context, view.along(hole.jamb, 3, 76, wall + 5, wall), '#c8c0b0');

	paintOn(context, front, door + doorWide + 7.5, door + doorWide + 12.5, 37, 48, fade('#2a2234', 0.35));
	paintOn(context, front, door + doorWide + 6.5, door + doorWide + 11.5, 38, 49, '#c8a848');
	paintOn(context, front, door + doorWide + 6.5, door + doorWide + 7.4, 38, 49, '#f0d880');
	paintOn(context, front, door + doorWide + 7.5, door + doorWide + 10.8, 44.5, 47, '#f4f0e0');
	paintOn(context, front, door + doorWide + 8.3, door + doorWide + 10, 40, 42, '#503c20');
	paintBox(context, view, { left: door - 5, right: door + doorWide + 5, high: 3, far: wall, near: wall - 8 },
		{ top: '#dcd4c4', side: '#8c8478', front: '#b8b2a6' });
	polygon(context, view.flat(door - 5, door + doorWide + 9, 0, wall - 8, wall - 11), shadow);
}

//a window in its surround with a sill that stands out of the wall, the sky in its glass, set back in the wall, and the shadows of
//the surround in the recess and on the wall to the right
function paintWindow(context, from, low, wide, high, trim) {
	const to = from + wide,
		hole = opening(from, to),
		middle = (from + to) / 2,
		bar = low + (high - low) * 0.68,
		dark = fade('#1a1428', 0.3);

	paintOn(context, front, from - 3, to + 3, low - 1, high + 3, trim);
	paintOn(context, front, from - 3, to + 3, high + 2, high + 3, fade('#fff4e0', 0.45));
	paintOn(context, front, to + 3, to + 5, low - 1, high + 2, fade('#2a2234', 0.22));
	paintOn(context, front, from, to, low, high, '#3a3040');
	shadeOn(context, recess, hole.from, hole.to, low, high, ['#b4c0d8', '#6a7898', '#3c4660'], 8);
	polygon(context, [...recess(hole.from, low + 6), ...recess(hole.to - 5, high), ...recess(hole.to, high), ...recess(hole.to, high - 6),
		...recess(hole.from + 5, low), ...recess(hole.from, low)], fade('#e8f0fc', 0.14));

	paintOn(context, recess, hole.from, hole.to, high - 2.5, high, dark);
	paintOn(context, recess, hole.from, hole.from + 2, low, high, dark);
	paintOn(context, recess, middle - 0.7, middle + 0.7, low, high, trim);
	paintOn(context, recess, middle + 0.7, middle + 1.5, low, high - 1, dark);
	paintOn(context, recess, hole.from, hole.to, bar, bar + 1.3, trim);
	paintOn(context, recess, hole.from, hole.to, bar - 1, bar, dark);
	if (hole.jamb !== null)
		polygon(context, view.along(hole.jamb, low, high, wall + 5, wall), '#c8c0b0');

	paintOn(context, front, from - 3, to + 7, low - 8, low - 4, fade('#2a2234', 0.25));
	paintBox(context, view, { left: from - 4, right: to + 4, low: low - 4, high: low - 1, far: wall, near: wall - 4 },
		{ top: '#fff8e8', side: '#a8a498', front: trim });
}

//a number plate on a front, with its left edge so far to the right
function paintNumber(context, right, number) {
	const [x, y] = at(front, right + 3, 57);
	paintOn(context, front, right + 1, right + 7, 48, 58, fade('#2a2234', 0.3));
	paintOn(context, front, right, right + 6, 49, 59, '#2c4c8c');
	smallLettering(context, number, x - 1, y, '#f4f4f0');
}

//blinds, boxes of asters with feathers caught in them, and a dish for channels from far away
function paintShadowsHouse(context) {
	const random = seeded(16),
		box = (right, up) => view.spot(right, up, wall - 7),
		[dishX, dishY] = at(front, 22, 107);

	for (const [from, down] of [[lower[0], 36], [lower[1], 46]]) {
		const hole = opening(shadowLeft + from, shadowLeft + from + 28);
		for (let slat = 62; slat > down; slat -= 2.4)
			paintOn(context, recess, hole.from, hole.to, slat - 1.2, slat, fade('#d4e0e8', 0.8));
	}

	for (const from of upper) {
		const left = shadowLeft + from - 1;
		paintOn(context, front, left + 2, left + 32, 82, 85, fade('#2a2234', 0.25));
		paintBox(context, view, { left, right: left + 28, low: 85, high: 91, far: wall, near: wall - 7 }, { side: '#3c2a20', front: '#5c4030' });
		paintOn(context, box, left, left + 28, 90, 91, '#a07450');
		paintOn(context, box, left + 21, left + 28, 85, 90, fade('#1a1020', 0.2));
		for (let plant = 0; plant < 18; plant++)
			rect(context, ...at(box, left + 1 + random() * 25, 92 + random() * 5), 2, 2, plant % 3 ? '#4c7048' : '#9c64ac');

		for (const [across, tall, lean] of [[5, 13, -2.5], [20, 15, 2.5], [12, 11, 1]])
			track(context, [at(box, left + across, 91), at(box, left + across + lean, 91 + tall)], '#f0f4f8', 1);
	}

	ellipse(context, dishX + 3, dishY + 2, 7, 10, fade('#2a2234', 0.25));
	ellipse(context, dishX, dishY, 7, 10, '#6c7480');
	ellipse(context, dishX - 1, dishY, 7, 10, '#dcdcdc');
	ellipse(context, dishX - 2, dishY, 5, 8, '#b8bcc4');
	ellipse(context, dishX - 1, dishY - 2, 2, 4, '#a4aab4');
	track(context, [[dishX - 1, dishY + 9], [dishX - 8, dishY + 1]], '#4c545c', 1);
	rect(context, dishX - 9, dishY - 1, 2, 3, '#4c545c');
	track(context, [[dishX + 2, dishY + 9], [dishX + 5, dishY + 14], at(front, 26.5, 81)], '#3c444c', 1);
	paintNumber(context, shadowLeft + doorAt - 13, '7');
}

//the most ordinary house in Brno. Only somebody who counted the cables that go in at one window would wonder
function paintPiratesHouse(context) {
	const windows = [...upper.map(from => [from, 92, 26, 124]), ...lower.map(from => [from, 26, 28, 62])],
		sill = (right, up) => view.spot(right, up, wall - 2),
		mat = pirateLeft + doorAt - 3;

	for (const [from, low, wide, high] of windows) {
		const hole = opening(pirateLeft + from, pirateLeft + from + wide),
			middle = pirateLeft + from + wide / 2;

		for (const [start, end] of [[hole.from, middle - 1.2], [middle + 1.2, hole.to]]) {
			paintOn(context, recess, start, end, low, high, '#ece8dcc8');
			for (let fold = start + 1.2; fold < end - 0.6; fold += 3.2)
				paintOn(context, recess, fold, fold + 0.9, low, high, '#a8acb880');

			paintOn(context, recess, start, end, low, low + 2, '#3c486050');
		}
	}

	//geraniums, like everybody has
	for (const right of [pirateLeft + lower[0] + 5, pirateLeft + lower[0] + 14, pirateLeft + lower[0] + 23]) {
		const [x, y] = at(sill, right, 25);
		rect(context, x - 2, y - 4, 5, 4, '#a85c38');
		rect(context, x - 2, y - 4, 1, 4, '#d08050');
		rect(context, x - 3, y - 8, 7, 4, '#4c7c44');
		rect(context, x - 3, y - 8, 7, 1, '#78a058');
		rect(context, x - 2, y - 9, 2, 2, '#e04848');
		rect(context, x + 2, y - 8, 2, 2, '#d04040');
	}

	//telephone, aerial, more telephone, mains, and some that he has borrowed
	for (const [index, color] of ['#24242c', '#24242c', '#3c3c48', '#24242c', '#3c3c48', '#24242c'].entries()) {
		const up = 132 - index * 2.4;
		track(context, [[320, 22 + index * 3], [302, 36 + index * 3], at(front, 200.5 + index % 3, up + 3), at(front, 197.5 + index % 3, up - 5)],
			color, 1);
	}

	for (const [index, color] of ['#24242c', '#3c3c48', '#24242c'].entries()) {
		const right = 196.5 + index * 2.4;
		track(context, [[0, 126], [0, 86], [-4, 78], [-4, 63]].map(([across, up]) => at(front, right + across, up)), color, 1);
	}

	for (const up of [116, 98]) {
		paintOn(context, front, 195.5, 202.5, up, up + 2, '#8c8c90');
		paintOn(context, front, 195.5, 202.5, up + 1.2, up + 2, '#c8c8c8');
	}

	paintDoor(context, pirateLeft, '#6c4828', '#a07040');
	paintNumber(context, pirateLeft + doorAt - 13, '9');
	polygon(context, view.flat(mat, mat + 34, 0, wall - 9, wall - 20), '#5c7048');
	polygon(context, view.flat(mat + 1.5, mat + 32.5, 0, wall - 10.5, wall - 18.5), '#7c945c');
	for (let stripe = mat + 5; stripe < mat + 31; stripe += 5)
		polygon(context, view.flat(stripe, stripe + 2, 0, wall - 13, wall - 16), '#5c7048');
}

//the bin by the Pirate's door: boxes of blank disks, all of them empty
function paintBin(context) {
	const [x, y] = bin,
		boxes = [[x - 7, y - 33, '#3c64a8'], [x - 1, y - 36, '#d8d8d0'], [x - 4, y - 30, '#c84038'], [x + 2, y - 31, '#3c64a8']];

	for (const [left, top, color] of boxes) {
		rect(context, left, top, 7, 7, color);
		rect(context, left, top, 7, 1, '#ffffff60');
		rect(context, left, top, 1, 7, '#ffffff40');
		rect(context, left + 5, top + 1, 2, 6, fade('#1a1428', 0.25));
		rect(context, left + 1, top + 3, 5, 2, color === '#d8d8d0' ? '#3c64a8' : '#f4f0e4');
	}

	ellipse(context, x, y, 7, 2, fade('#1a1428', 0.3));
	paintShaded(context, [x - 7, y - 25, x + 8, y - 25, x + 6, y, x - 6, y], ['#b4bcb8', '#8c9492', '#5c6464', '#40484a'], 10, true);
	ellipse(context, x, y, 6, 1, '#40484a');
	rect(context, x - 8, y - 27, 17, 3, '#8c9494');
	rect(context, x - 8, y - 27, 17, 1, '#c8ccc8');
	for (const up of [9, 17])
		rect(context, x - 6, y - up, 13, 1, fade('#1a1e20', 0.35));

	for (const [left, top, color] of [[x - 17, y - 1, '#d8d8d0'], [x + 9, y + 2, '#3c64a8']]) {
		polygon(context, [left + 2, top + 2, left + 8, top, left + 10, top + 4, left + 3, top + 6], fade('#1a1428', 0.25));
		polygon(context, [left, top, left + 6, top - 2, left + 8, top + 2, left + 1, top + 4], color);
		rect(context, left + 2, top, 4, 1, '#f4f0e4');
	}
}

//a door of four panels with a letterbox, in the place both houses have for it, in the shade of its frame
function paintDoor(context, left, color, light, surface = recess) {
	const door = left + doorAt,
		hole = opening(door, door + doorWide);

	paintOn(context, surface, hole.from, hole.to, 3, lintel, color);
	for (const across of [3, 15.5]) {
		for (const [low, high] of [[36, 58], [8, 30]]) {
			paintOn(context, surface, door + across, door + across + 9.5, low, high, light);
			paintOn(context, surface, door + across + 1, door + across + 9.5, low, high - 1, '#00000038');
			paintOn(context, surface, door + across + 1, door + across + 8.5, low + 1, high - 1, color);
		}
	}

	paintOn(context, surface, door + 9, door + 19, 31.5, 34.5, '#c8a848');
	paintOn(context, surface, door + 9, door + 19, 33.6, 34.5, '#f0d880');
	paintOn(context, surface, door + 10, door + 18, 32.4, 33.4, '#503c20');
	paintOn(context, surface, door + 23.5, door + 25.5, 30, 35, '#e0c060');
	paintOn(context, surface, hole.from, hole.from + 3, 3, lintel, '#1a142850');
	paintOn(context, surface, hole.from, hole.to, lintel - 2, lintel, '#1a142850');
	paintOn(context, surface, hole.from, hole.to, 3, 18, '#1a142820');
}

//the Pirate's door swings into his dark hall on the hinges at its left, and he stands in what it leaves open
function paintPirateInDoor(context, time, g) {
	const left = pirateLeft + doorAt,
		angle = pirateDoorOpen(g) * 1.35,
		{ deep, steps } = pirateDoor,
		swung = (right, up = 0) => view.spot(left + (right - left) * Math.cos(angle), up, wall + 5 + (right - left) * Math.sin(angle)),
		hole = outline(front, left, left + doorWide, 3, lintel);

	context.save();
	context.beginPath();
	for (let corner = 0; corner < hole.length; corner += 2)
		context.lineTo(hole[corner], hole[corner + 1]);

	context.clip();
	paintOn(context, front, left - 5, left + doorWide + 5, 0, lintel + 5, '#14121c');
	polygon(context, view.flat(left, left + doorWide, 3, wall + 60, wall), '#3a2a24');
	if (deep !== null && (!steps || steps.to > 0))
		paintPirate(context, time, g);

	paintDoor(context, pirateLeft, '#6c4828', '#a07040', swung);
	paintOn(context, front, left, left + doorWide, lintel - 3, lintel, '#141a2850');
	context.restore();
	if (deep !== null && steps && steps.to <= 0)
		paintPirate(context, time, g);
}

function paintPirate(context, time, g) {
	const pirate = g.actor('hoodedPirate'),
		{ deep, steps } = pirateDoor,
		away = wall + (steps ? steps.from + (steps.to - steps.from) * Math.min(1, (time - steps.at) / steps.time) : deep),
		//he looks out past the edge of the door, but goes through the middle
		right = pirateLeft + doorAt + (steps ? 15 : 22),
		[x, y] = view.spot(right, away > wall ? 3 : 0, away).map(Math.round);

	paintPerson(context, x, y, 54 * view.scale(away, right), pirate.definition.costume,
		{ dir: steps ? steps.to > 0 ? 'N' : 'S' : 'W', walk: steps ? strolled(time - steps.at) : null, talking: pirate.talking, time });
}

//Shadow's hall behind him, lit by the lamp of feathers: a shelf for the calendar, and the umbrella he is going to forget
function paintHall(context) {
	const door = shadowLeft + doorAt,
		hole = outline(front, door, door + doorWide, 3, lintel),
		back = (right, up = 0) => view.spot(right, up, wall + 70);

	context.save();
	context.beginPath();
	for (let corner = 0; corner < hole.length; corner += 2)
		context.lineTo(hole[corner], hole[corner + 1]);

	context.clip();
	paintOn(context, back, -40, 40, 3, 90, '#6c7684');
	paintOn(context, back, -40, 40, 50, 90, '#8c8a88');
	paintOn(context, back, -40, 40, 46, 50, '#7c8088');
	paintOn(context, back, -40, 40, 3, 22, '#3c4858');
	paintOn(context, back, -40, 40, 22, 23.2, '#8c94a0');
	paintOn(context, back, -40, 40, 62.5, 90, '#e8d0a0');
	polygon(context, view.flat(-40, 40, 3, wall + 70, wall), '#5c4030');
	polygon(context, view.flat(-7, 9, 3, wall + 70, wall), '#4c3c70');
	paintOn(context, back, 1, 17, 42, 44, fade('#141a28', 0.3));
	paintOn(context, back, 1, 17, 44, 46.5, '#5c3c2c');
	paintOn(context, back, 1, 17, 45.6, 46.5, '#b08458');
	paintOn(context, back, 3, 4.2, 40, 44, '#5c3c2c');
	paintOn(context, back, 14, 15.2, 40, 44, '#5c3c2c');

	//the umbrella in its stand
	paintOn(context, back, -15, -8, 3, 15, '#8c6c48');
	paintOn(context, back, -15, -8, 14, 15, '#b89468');
	polygon(context, [...back(-12.5, 34), ...back(-10.5, 34), ...back(-9.5, 12), ...back(-13.5, 12)], '#54409c');
	paintOn(context, back, -12, -11, 34, 40, '#c8a848');
	paintOn(context, back, -11, -8.5, 39, 40.2, '#c8a848');

	//the door itself, opened inwards
	polygon(context, view.along(door, 3, lintel, wall + 26, wall), '#40607e');
	paintOn(context, front, door, door + 3, 3, lintel, '#141a2850');
	paintOn(context, front, door, door + doorWide, lintel - 3, lintel, '#141a2850');
	context.restore();
}

//the pavement of slabs with leaves from the park, the kerb and the cobbles of the road
function paintStreet(context, width) {
	const random = seeded(79),
		rows = [kerb + 4, kerb + 17.5, kerb + 31, kerb + 44.5, wall],
		leaves = ['#d88430', '#e8b040', '#a84c24'];

	blend(context, 0, 150, width, 50, ['#74707a', '#64606a', '#4c4a58'], 10);
	for (let stone = 0; stone < 240; stone++) {
		const away = 126 + random() * (kerb - 130),
			right = -50 + random() * 330,
			[x, y] = at(ground, right, away),
			size = Math.max(1, Math.round(view.scale(away, right) * 2.2));

		rect(context, x, y, size, 1, fade('#d8c8b0', 0.22));
		rect(context, x, y + 1, size, 1, fade('#1a1828', 0.3));
	}

	shadeOn(context, ground, -120, 345, kerb, wall, ['#b4aa9e', '#a69c90', '#9a9288'], 10);
	for (const [row, far] of rows.entries()) {
		const near = row ? rows[row - 1] : kerb;
		polygon(context, view.flat(-120, 345, 0, far + 0.5, far - 0.5), fade('#3a3038', 0.35));
		polygon(context, view.flat(-120, 345, 0, far - 0.5, far - 1.3), fade('#fff0d8', 0.12));
		if (!row)
			continue;

		for (let slab = -121.5 + row % 2 * 6.75; slab < 345; slab += 13.5) {
			const tint = random();
			polygon(context, view.flat(slab - 0.4, slab + 0.5, 0, far, near), fade('#3a3038', 0.3));
			if (tint < 0.25 || tint > 0.75)
				polygon(context, view.flat(slab + 0.5, slab + 13, 0, far - 0.5, near + 0.5), fade(tint < 0.5 ? '#3a3038' : '#fff0d8', 0.1));
		}
	}

	polygon(context, view.flat(-120, 345, 0, wall, wall - 1.5), '#4c4848');
	polygon(context, view.flat(-120, 345, 0, kerb + 4, kerb), '#bcb4a8');
	polygon(context, view.flat(-120, 345, 0, kerb + 4, kerb + 3), '#e4dccc');
	polygon(context, view.facing(-120, 345, -4, 0, kerb), '#8c8680');
	polygon(context, view.facing(-120, 345, -6.5, -4, kerb), '#3c3844');
	for (let joint = -112; joint < 345; joint += 30) {
		polygon(context, view.flat(joint, joint + 1, 0, kerb + 4, kerb), fade('#3a3038', 0.35));
		polygon(context, view.facing(joint, joint + 1, -4, 0, kerb), fade('#3a3038', 0.35));
	}

	//a drain at the kerb
	polygon(context, view.flat(52, 68, 0, kerb - 1.5, kerb - 10), '#2a2834');
	for (let bar = 54; bar < 67; bar += 3)
		polygon(context, view.flat(bar, bar + 1.4, 0, kerb - 2.5, kerb - 9), '#6c6870');

	for (let leaf = 0; leaf < 54; leaf++) {
		const right = -60 + random() * 330,
			[x, y] = at(ground, right, leaf % 2 ? kerb - 3 - random() * 7 : leaf % 5 ? kerb + 6 + random() * 56 : 140 + random() * 60);

		rect(context, x, y, 3, 1, leaves[leaf % 3]);
		rect(context, x + 1, y - 1, 1, 3, leaves[leaf % 3]);
	}
}

//the parts of the street lamp at the kerb in front of Shadow's house, with their colours: the post on its foot, the arm and the head
function lampParts() {
	const { right, away, high } = lamp,
		up = (across, height) => view.spot(right + across, height, away),
		bent = (...corners) => corners.flatMap(([across, height]) => up(across, high + height));

	return [
		[view.facing(right - 1.6, right + 1.6, 0, high, away), '#46564e'],
		[view.facing(right - 1.6, right - 0.4, 0, high, away), '#a4b8a0'],
		[view.facing(right + 0.8, right + 1.6, 0, high, away), '#28322e'],
		[view.facing(right - 3.5, right + 3.5, 0, 26, away), '#34403c'],
		[view.facing(right - 3.5, right - 2.2, 0, 26, away), '#7c9488'],
		[view.facing(right - 3.5, right + 3.5, 25, 26, away), '#7c9488'],
		[bent([-1.6, -1], [4, 5.5], [13, 5.5], [13, 3.5], [5, 3.5], [1.6, -1]), '#46564e'],
		[bent([9, 4], [12, 7], [25, 7], [28, 4.5], [27.5, 2.5], [10.5, 2.5]), '#34403c'],
		[bent([12, 7], [25, 7], [26, 6], [11, 6]), '#8ca08c'],
		[bent([12, 2.5], [26.5, 2.5], [25, -0.8], [13.5, -0.8]), '#fff8d8'],
		[bent([14.5, 1.6], [24.5, 1.6], [23.5, -0.2], [15.5, -0.2]), '#ffffff']
	];
}

//the street lamp, just come on
function paintLamp(context) {
	const [x, y] = at((across, height) => view.spot(lamp.right + across, height, lamp.away), 18, lamp.high);
	glow(context, x, y + 2, 34, 22, '#f8e0a0', 1, 12);
	glow(context, x - 4, y + 48, 50, 46, '#f8d890', 0.3, 10);
	for (const [part, color] of lampParts())
		polygon(context, part, color);
}

//The faces of the Škoda parked at the kerb with its nose towards the camera, with their colours: the wheels, the body with the sun on
//its nose, the windscreen and the roof. Most of it stands past the right edge.
function carFaces() {
	const { left, right, far, near } = car,
		nose = (away, up) => view.spot(left, up, away),
		body = { left, right, low: 6, high: 27, far, near },
		screen = [...view.spot(left + 36, 27, far - 4), ...view.spot(left + 36, 27, near + 4), ...view.spot(left + 47, 45, near + 5),
			...view.spot(left + 47, 45, far - 5)];

	return [
		[[...nose(far - 1, 12), ...nose(far - 11, 12), ...nose(far - 11, 0), ...nose(far - 1, 0)], '#1c1c24'],
		[[...nose(near + 11, 12), ...nose(near + 1, 12), ...nose(near + 1, 0), ...nose(near + 11, 0)], '#1c1c24'],
		[view.flat(left, right, body.high, far, near), '#e06850'],
		[view.along(left, body.low, body.high, far, near), '#cc5040'],
		[view.facing(left, right, body.low, body.high, near), '#a03c30'],
		[screen, '#647c94'],
		[view.flat(left + 47, left + 110, 45, far - 5, near + 5), '#d85c48'],
		[view.facing(left + 36, left + 110, 27, 45, near + 4), '#7c3028']
	];
}

//what the nose of the car carries: the bumper, the lights, the number plate, the wipers and the leaves on its bonnet
function paintCarDetails(context) {
	const { left, far, near } = car,
		nose = (away, up) => view.spot(left, up, away),
		on = (from, to, low, high, color) =>
			polygon(context, [...nose(from, high), ...nose(to, high), ...nose(to, low), ...nose(from, low)], color),
		leaves = [[8, far - 14, '#d8a038'], [20, far - 30, '#c87828'], [28, far - 9, '#a04c24'], [13, near + 8, '#d8a038']];

	on(far, near, 26, 27, '#f09880');
	on(far - 9, near + 9, 17.5, 22.5, '#2c2c34');
	for (const away of [far - 6.5, near + 6.5]) {
		const [x, y] = nose(away, 20).map(Math.round);
		ellipse(context, x, y, 3, 4, '#8c8c94');
		ellipse(context, x, y, 2, 3, '#f8f0c8');
		rect(context, x - 1, y - 2, 1, 2, '#ffffff');
		on(away + 2.5, away - 2.5, 13.5, 15.5, '#f0a030');
	}

	on(far + 1, near - 1, 8, 11.5, '#c8ccd0');
	on(far + 1, near - 1, 10.6, 11.5, '#f4f4f4');
	on(far + 1, near - 1, 6, 8, '#5c2420');
	on(far - 16, near + 16, 12, 16.5, '#f4f0e0');
	on(far - 18.5, near + 18.5, 13.5, 15, '#3c3c44');
	polygon(context, [...view.spot(left + 38, 29, far - 6), ...view.spot(left + 38, 29, far - 20), ...view.spot(left + 45, 42, far - 14),
		...view.spot(left + 45, 42, far - 7)], fade('#e8f0fc', 0.3));

	track(context, [view.spot(left + 36, 27.5, far - 22).map(Math.round), view.spot(left + 40, 34, far - 10).map(Math.round)], '#1c1c24', 1);

	//leaves on the bonnet: it has not moved for a while
	for (const [across, away, color] of leaves)
		rect(context, ...view.spot(left + across, 27, away).map(Math.round), 3, 2, color);
}

//a cat that watches feathers come down, smoke over the roofs, and next door lights that blink behind the curtain and, once the Pirate
//has locked himself in, somebody who looks out
function paintLife(context, time, g) {
	const [smokeX, smokeY] = view.spot(182, eaves + 37, wall + 28).map(Math.round),
		lights = pirateLeft + lower[0];

	for (let puff = 0; puff < 4; puff++) {
		const rise = (time / 160 + puff * 5) % 20;
		ellipse(context, Math.round(smokeX + rise * 0.5), Math.round(smokeY - rise), 2 + Math.round(rise / 7), 2, '#e8e8e860');
	}

	//green for reading, red for writing, all day and all night
	for (const [index, [across, up]] of [[5, 55], [9, 55], [13, 55], [19, 50], [22, 50], [5, 45], [9, 45]].entries()) {
		if (Math.floor(time / (90 + index * 37)) % 3)
			rect(context, ...at(recess, lights + across, up), 2, 1, index % 3 ? '#3cb860' : '#e04838');
	}

	if (g.flag('pirateLocked') && time % 7000 > 4800) {
		const [x, y] = at(recess, pirateLeft + upper[1] + 15, 118);
		rect(context, x, y, 5, 19, '#1c2030');
		rect(context, x + 1, y + 5, 3, 4, '#2c2c38');
		rect(context, x + 2, y + 6, 2, 1, '#9ca4b4');
	}

	const fall = time % 8200 / 5200,
		from = at(front, shadowLeft + upper[Math.floor(time / 8200) % 2 ? 0 : 2] + 14, 86)[0],
		y = 72 + fall * 116,
		[sillX, sillY] = view.spot(shadowLeft + lower[1] + 17, 25, wall - 2).map(Math.round);

	if (fall < 1) {
		const x = Math.round(from + Math.sin(fall * 15) * 8),
			tilt = Math.cos(fall * 15) > 0 ? 1 : -1;

		track(context, [[x - 3, Math.round(y) + tilt], [x, Math.round(y)], [x + 3, Math.round(y) - tilt]], '#e8f4fc', 1);
	}
	paintCat(context, time, sillX, sillY, fall < 1 && y > sillY - 22);
}

//on Shadow's window sill, at the given place
function paintCat(context, time, sillX, sillY, down) {
	const tail = Math.round(Math.sin(time / 500) * 2),
		fur = '#34303c',
		x = sillX - (down ? 11 : 10),
		y = sillY - (down ? 12 : 14);

	ellipse(context, sillX, sillY - 4, 5, 4, fur);
	rect(context, sillX - 6, sillY - 8, 5, 8, fur);
	track(context, [[sillX + 4, sillY - 2], [sillX + 7, sillY + 2], [sillX + 7 + tail, sillY + 7]], fur, 2);
	rect(context, x, y, 7, 6, fur);
	rect(context, x, y - 2, 2, 2, fur);
	rect(context, x + 5, y - 2, 2, 2, fur);
	if (time % 4700 > 180) {
		rect(context, x + 1, y + 2 + (down ? 1 : 0), 1, 1, '#d8e060');
		rect(context, x + 4, y + 2 + (down ? 1 : 0), 1, 1, '#d8e060');
	}
	rect(context, sillX - 6, sillY - 1, 2, 1, '#f0f0f0');
	rect(context, sillX - 3, sillY - 1, 2, 1, '#f0f0f0');
}
