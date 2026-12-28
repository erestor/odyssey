import { clamp, createCanvas } from '../../engine/canvas.js';
import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { groundRoom, jungleExit, lightForest, paintForest, paintHotSky, paintPalm, paintPalms } from '../brazil.js';
import { paintPerson } from '../people.js';
import { paintInFront, paintShaded, paintShadows, smallLettering } from '../view.js';

const far = 78,
	//where the runway vanishes, and how far its edges move to the side with every row down the screen
	vanishing = { x: 314, y: 51.6 },
	edges = { left: -2.13, middle: -1.5, right: -0.976 },
	//the stones on the runway: where they lie, and how big they are
	stones = [[40, 166, 6], [62, 171, 4], [84, 164, 5], [103, 170, 7], [128, 165, 5], [118, 180, 4], [74, 184, 6], [36, 188, 5],
		[142, 186, 6], [98, 191, 4], [126, 152, 3], [150, 148, 3], [114, 157, 3], [214, 101, 2], [196, 112, 2], [238, 93, 1],
		[254, 88, 1], [176, 190, 4], [160, 174, 3], [20, 176, 4]],
	light = { light: '#ffe0a0', shade: '#1c2448', tone: 0.18, vignette: 0.3, colors: 192 },
	//the plane comes down for a while, touches the runway, and bumps over a stone at the times of the sound until it stands
	soundAt = 1100,
	touchAt = soundAt + 450,
	bumpEvery = 340,
	standsAt = soundAt + 2900;

//the game in which the plane is still on its way, as another one may be loaded meanwhile, and since when;
//only the picture depends on them, so they are not saved
let flyingIn = null,
	comesAt = Infinity,
	flyingPlane = null; //its picture with the door shut, painted once it is needed

//the dusty jungle airfield: the plane lands bumping over the stones, and the pilot flies Marinel home for nothing
export default {
	name: 'rooms.brazilAirfield',
	music: 'jungle',
	...groundRoom,
	walkArea: [0, 156, 148, 156, 152, 167, 244, 167, 248, 156, 320, 156, 320, 199, 0, 199], //the ground without the plane
	background: paintBackground,
	entries: {
		plane: { x: 150, y: 176, dir: 'S' },
		map: { x: 30, y: 182, dir: 'E' },
		market: { x: 290, y: 182, dir: 'W' }
	},
	beforeEnter: (g, { from }) => {
		flyingIn = from === 'flightMap' ? g.state : null;
		comesAt = Infinity;
		if (flyingIn)
			g.player.visible = g.actor('pilot').visible = false;
	},
	onEnter: async (g, { entry }) => {
		if (entry !== 'plane')
			return;

		await g.cutscene(async () => {
			const { x, y } = g.player,
				pilot = g.actor('pilot'),
				stands = { x: pilot.x, y: pilot.y },
				caption = g.narrate('brazilAirfield.planeLandsBumpingOverStones'); //The plane lands, bumping over the stones on the runway.

			flyingIn = g.state;
			comesAt = g.time;
			g.player.visible = pilot.visible = false;
			await g.wait(soundAt);
			g.sound('landing');
			await g.wait(standsAt - soundAt + 400);

			//the door opens, and they come down the steps
			g.sound('door');
			flyingIn = null;
			await g.wait(500);
			Object.assign(pilot, { x: 229, y: 168, visible: true });
			await g.walk(stands.x, stands.y, 'pilot');
			g.face('W', 'pilot');
			Object.assign(g.player, { x: 229, y: 168, visible: true });
			await g.walk(x, y);
			g.face('E');
			await caption;
			await g.say('pilot', 'brazilAirfield.everyTime'); //Every time.
		});
		g.setFlag('landedBrazil');
	},
	objects: [
		{
			//the runway while the plane is still in the air
			id: 'emptyRunway',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 0,
			visible: g => flyingIn === g.state,
			picture: (context, width, height) => paintInFront(context, width, height, [[134, 74, 319, 74, 319, 172, 134, 172]],
				(...picture) => paintBackground(...picture, true))
		},
		{
			id: 'landing',
			baseline: 2,
			visible: g => flyingIn === g.state,
			draw: paintLanding
		},
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		jungleExit('map', 'brazilAirfield.jungle', 'left'),
		jungleExit('market', 'brazilAirfield.market', 'right', 'market', 'airfield'),
		{
			id: 'plane',
			name: 'brazilAirfield.plane',
			x: 140,
			y: 94,
			width: 150,
			height: 66,
			walkTo: { x: 236, y: 172, dir: 'N' },
			look: g => g.say('brazilAirfield.smallPlaneWithFewDents'), //A small plane with a few dents. Every one of them is a stone.
			interact: flyHome
		},
		{
			id: 'stones',
			name: 'brazilAirfield.stones',
			x: 30,
			y: 160,
			width: 110,
			height: 14,
			look: g => g.say('brazilAirfield.stonesOnRunwayNobodyHas'), //The stones on the runway. Nobody has cleared them, ever.
			interact: g => g.say('brazilAirfield.thereAreMoreStones') //There are more stones than runway. I'd need a lifetime.
		},
		{
			id: 'hut',
			name: 'brazilAirfield.hut',
			x: 40,
			y: 100,
			width: 80, //with the man asleep in front of it
			height: 50,
			look: g => g.say('brazilAirfield.controlHutControlIsMan') //The control hut. The control is a man with a flag, and he is asleep.
		}
	]
};

async function flyHome(g) {
	await g.say('pilot', 'brazilAirfield.homeHopInMindStones'); //Home? Hop in. Mind the stones.
	if (await g.choose(['brazilAirfield.flyHome', 'brazilAirfield.notYet']) === 1) //Fly home. | Not yet.
		return;

	await g.goTo('flightMap');
}

function paintBackground(context, width, height, empty = false) {
	//seen from above: the runway runs from under our feet into the jungle, the plane stands at its edge.
	//The credits show the background alone, so everything that does not move is here.
	//A hot late afternoon: the sun hangs low on the left over the jungle, the haze is golden, and everything casts a long shadow
	//to the right.
	paintHotSky(context, width, far);
	paintForest(context, width, far);
	lightForest(context, width, far);
	paintPalms(context, far);
	paintGround(context, width, height);
	paintRunway(context, height);
	paintCastShadows(context, width, height, empty);
	paintEdges(context, width);
	paintHut(context);
	paintClutter(context);
	if (!empty)
		paintPlane(context);

	paintSigns(context);
	for (const [x, y, size] of stones)
		paintStone(context, x, y, size);
	finish(context, width, height, light);
}

//The plane comes down the line of the runway, so it only grows out of the point where the runway vanishes. Every stone throws it up,
//and dust and splinters fly from under its wheels.
function paintLanding(context, time) {
	const since = time - comesAt;
	if (since < 0)
		return;

	if (!flyingPlane) {
		flyingPlane = createCanvas(320, 200);
		paintPlane(flyingPlane.getContext('2d'), true);
		finish(flyingPlane.getContext('2d'), 320, 200, light);
	}

	const { x, y } = vanishing,
		air = clamp(since / touchAt, 0, 1),
		roll = clamp((since - touchAt) / (standsAt - touchAt), 0, 1),
		size = 0.07 + 0.19 * air * air + 0.74 * (1 - (1 - roll) ** 2),
		bumps = since - soundAt - 500,
		bump = bumps > 0 && bumps < bumpEvery * 6 ? bumps % bumpEvery / bumpEvery : 0,
		up = 130 * (1 - air) ** 1.3 + Math.sin(bump * Math.PI) * 7,
		tilt = bump ? Math.sin(bump * Math.PI * 2) * 0.025 * (Math.floor(bumps / bumpEvery) % 2 ? 1 : -1) : air < 1 ? 0.05 : 0,
		on = (atX, atY) => [Math.round(x + (atX - x) * size), Math.round(y + (atY - y) * size)];

	if (y + 106 * size > far)
		ellipse(context, ...on(206, 158), Math.round(64 * size), Math.max(1, Math.round(6 * size)), fade('#241c40', 0.4));

	context.save();
	context.imageSmoothingEnabled = false;
	context.translate(x, y - up * size);
	context.scale(size, size);
	context.translate(190 - x, 150 - y);
	context.rotate(tilt);
	context.drawImage(flyingPlane, -190, -150);

	//the propellers slow down only when it stands
	for (const [propX, propY, tall] of [[-25, -6, 16], [-5, -46, 12]]) {
		ellipse(context, propX, propY, 3, tall, fade('#e8e0d0', 0.35));
		rect(context, propX - 1, propY - tall * Math.abs(Math.cos(time / 37)), 2, tall * 2 * Math.abs(Math.cos(time / 37)), '#504438');
	}

	context.restore();
	for (let hit = 0; hit < 6; hit++) {
		const age = (bumps - hit * bumpEvery) / 900;
		if (age < 0 || age > 1)
			continue;

		//where the wheels were then
		const rolled = clamp((soundAt + 500 + hit * bumpEvery - touchAt) / (standsAt - touchAt), 0, 1),
			then = 0.26 + 0.74 * (1 - (1 - rolled) ** 2),
			atX = x + (188 - x) * then,
			atY = y + (162 - y) * then;

		for (let puff = 0; puff < 5; puff++) {
			ellipse(context, Math.round(atX + (puff * 9 - 12 + age * 14) * then), Math.round(atY - (age * (8 + puff * 3 % 9)) * then),
				Math.round((4 + age * 9) * then), Math.round((3 + age * 6) * then), fade('#d8b080', 0.5 * (1 - age)));
		}

		for (let stone = 0; stone < 4; stone++) {
			const fly = age * 1.5,
				high = Math.sin(fly * Math.PI) * (12 + stone * 7 % 15);

			if (fly < 1) {
				rect(context, Math.round(atX + (stone * 16 - 26) * fly * then), Math.round(atY - high * then), 2, 2,
					stone % 2 ? '#8c8478' : '#b8b0a0');
			}
		}
	}
}

//red dust with dry grass, pale in the haze far off and deeper near us
function paintGround(context, width, height) {
	const random = seeded(52);
	blend(context, 0, far, width, height - far, ['#d8ac78', '#cc9a62', '#c0864e', '#a86c3c'], 24);
	glow(context, 0, far + 30, 160, 60, '#ffd8a0', 0.35, 14);
	for (let patch = 0; patch < 60; patch++) {
		const y = far + 4 + random() * (height - far),
			near = (y - far) / 120;

		ellipse(context, Math.round(random() * width), Math.round(y), Math.round(4 + near * 18), Math.round(1 + near * 4),
			patch % 2 ? '#b8804830' : '#e0bc8030');
	}

	for (let tuft = 0; tuft < 110; tuft++) {
		const x = Math.round(random() * width),
			y = Math.round(far + 2 + random() * (height - far));

		paintTuft(context, x, y, y > 130 ? 4 : 2, tuft % 3 ? '#8c9040' : '#5c8038');
	}
}

function paintTuft(context, x, y, tall, color) {
	rect(context, x, y - tall, 1, tall, color);
	rect(context, x - 1, y - tall + 1, 1, tall - 1, color);
	rect(context, x + 2, y - tall + 1, 1, tall - 1, color);
}

//a point of the runway at the given row, on the line that leaves the vanishing point at the slope
function onRunway(slope, y) {
	return [vanishing.x + slope * (y - vanishing.y), y];
}

//concrete slabs that have not been looked after, with paint that has nearly gone, tyre marks, and weeds in every crack
function paintRunway(context, height) {
	const random = seeded(63),
		{ left, middle, right } = edges,
		across = (from, y) => [onRunway(from, y), onRunway(right, y + (y - vanishing.y) * 0.12)];

	paintShaded(context, [...onRunway(left, far), ...onRunway(right, far), ...onRunway(right, height), ...onRunway(left, height)],
		['#e0d4bc', '#ccbea8', '#b4a896', '#9c9284'], 20);
	for (let slab = 0; slab < 9; slab++)
		track(context, across(left, 82 + slab * slab * 1.7), fade('#5c5044', 0.45), 1);
	for (const slope of [-1.82, -1.22])
		track(context, [onRunway(slope, far), onRunway(slope, height)], fade('#6c6052', 0.35), 1);

	for (const slope of [-1.68, -1.61, -1.36, -1.3]) {
		for (let y = 92; y < height; y++) {
			if (random() < 0.75)
				rect(context, onRunway(slope, y)[0], y, 1 + (y - far) / 26, 1, '#48443c50');
		}
	}

	for (let y = 83; y < height; y *= 1.085) {
		const half = (y - vanishing.y) * 0.018,
			foot = Math.min(height, y * 1.045);

		polygon(context, [onRunway(middle, y)[0] - half, y, onRunway(middle, y)[0] + half, y, onRunway(middle, foot)[0] + half,
			foot, onRunway(middle, foot)[0] - half, foot],
			fade('#f4ecd8', 0.7));
	}

	for (const slope of [left, right]) {
		for (let y = far; y < height; y += 2) {
			const x = onRunway(slope, y)[0];
			if (random() < 0.4)
				paintTuft(context, Math.round(x + random() * 5 - 2), y, y > 130 ? 5 : 2, random() < 0.5 ? '#5c8038' : '#7c9040');
			if (random() < 0.5)
				rect(context, x - 2 + random() * 3, y, 2 + (y - far) / 20, 1, fade('#d0a470', 0.8));
		}
	}

	for (const [x, y, dx, dy] of [[92, 178, 16, 9], [140, 160, -14, 8], [60, 192, 18, -7], [188, 118, -10, 5], [130, 194, 10, -10],
		[104, 158, -9, 6]]) {
		track(context, [[x, y], [x + dx * 0.4, y + dy * 0.7], [x + dx, y + dy]], '#68604c', 1);
		paintTuft(context, Math.round(x + dx * 0.4), Math.round(y + dy * 0.7), 4, '#5c8038');
	}
}

//the long shadows of the low sun, all to the right: the jungle at the left edge, the hut with
//the sleeping man in its shade, the pole of the windsock, the crates, the drums and the plane with its wings
function paintCastShadows(context, width, height, empty) {
	paintShadows(context, width, height, [
		[0, 74, 20, 80, 34, 102, 36, 130, 32, 150, 20, 162, 0, 166],
		[40, 146, 80, 140, 130, 141, 136, 155, 80, 154],
		[120, 109, 140, 104, 162, 106, 158, 111, 124, 112],
		[92, 151, 168, 158, 168, 160, 92, 154],
		[12, 152, 36, 146, 52, 150, 44, 156, 20, 158],
		...empty ? [] : [
			[146, 154, 172, 150, 232, 150, 290, 146, 316, 150, 300, 158, 244, 162, 204, 166, 164, 162],
			[176, 160, 214, 158, 236, 166, 196, 168]
		]
	], '#241c40', 0.42);
}

//some of them have kept the paint of the planes
function paintStone(context, x, y, size) {
	if (size < 3) {
		rect(context, x, y - size, size + 1, size, '#7c7468');
		rect(context, x, y - size, size, 1, '#a89c8c');
		return;
	}

	ellipse(context, x + size, y, size * 2, Math.ceil(size / 3), fade('#2c2440', 0.35));
	polygon(context, [x - size, y, x - size * 0.8, y - size * 0.7, x - size * 0.1, y - size * 1.1, x + size * 0.7, y - size * 0.8,
		x + size, y - size * 0.2, x + size * 0.8, y + 1], '#8c8478');
	polygon(context, [x - size * 0.7, y - size * 0.6, x - size * 0.1, y - size, x + size * 0.5, y - size * 0.8,
		x - size * 0.1, y - size * 0.4], '#b8b0a0');
	polygon(context, [x + size * 0.3, y, x + size * 0.6, y - size * 0.6, x + size, y - size * 0.2, x + size * 0.8, y + 1], '#60584c');
	if (x % 4 === 0)
		rect(context, x - 1, Math.round(y - size * 0.6), Math.round(size * 0.7), 1, x % 3 ? '#e8e8e0' : '#3a5a8a');
}

//the jungle comes up to the airfield at both sides, where the path and the road leave it
function paintEdges(context, width) {
	const random = seeded(71);
	polygon(context, [0, 164, 22, 160, 46, 164, 56, 172, 40, 184, 0, 192], '#9c6c44');
	polygon(context, [width, 160, 296, 158, 262, 166, 250, 176, 280, 190, width, 196], '#c89658');
	for (const rut of [[[320, 168], [292, 167], [258, 172]], [[320, 184], [290, 181], [264, 178]]])
		track(context, rut, '#8c6038', 2);

	//the jungle on the left stands against the sun, the one on the right faces it
	paintEdge(context, random, x => x, ['#244c30', '#2c5c38']);
	polygon(context, [0, 70, 14, 78, 22, 100, 18, 128, 24, 150, 12, 160, 0, 162], fade('#0c1830', 0.3));
	paintEdge(context, random, x => width - x, ['#98c050', '#c0d060']);
	paintPalm(context, 8, 158, 92, 10, '#5c4434', '#1c4c2c', '#e0b860');
	paintPalm(context, 314, 156, 96, -9, '#8c6c44', '#2c6c34', '#d8d070');
}

//one side, with the distance from the edge of the screen turned into x, and the colours of the leaves the light catches
function paintEdge(context, random, at, lit) {
	polygon(context, [at(0), 70, at(14), 78, at(22), 100, at(18), 128, at(24), 150, at(12), 160, at(0), 162], '#14301c');
	for (const [x, y, size, color] of [[4, 78, 15, '#1c4828'], [14, 92, 12, '#2c6434'], [5, 108, 14, '#205030'],
		[15, 120, 10, '#34743a'], [4, 136, 13, '#1c4828'], [14, 146, 10, '#2c6434']]) {
		ellipse(context, at(x), y, size, Math.round(size * 0.8), color);
		for (let leaf = 0; leaf < 12; leaf++)
			rect(context, at(x) + (random() - 0.5) * size * 1.5, y + (random() - 0.6) * size, 3, 1, lit[leaf % 2]);
	}

	for (const [x, y, long] of [[10, 84, 22], [17, 98, 17], [5, 94, 30]])
		track(context, [[at(x), y], [at(x + 2), y + long / 2], [at(x), y + long]], '#70a048', 1);
	for (const [dx, dy] of [[8, -12], [14, -6], [16, 2], [3, -15]])
		track(context, [[at(8), 158], [at(8 + dx * 0.7), 158 + dy], [at(8 + dx * 1.3), 160 + dy * 0.5]], '#58a048', 2);
	for (const [x, y] of [[18, 112], [9, 128]]) {
		rect(context, at(x) - 1, y, 3, 2, '#e84860');
		rect(context, at(x), y - 1, 1, 4, '#f8a040');
	}
}

//boards under rusty tin, with everything a tower needs apart from height
function paintHut(context) {
	ellipse(context, 62, 151, 28, 4, '#6c482840');
	paintShaded(context, [40, 112, 80, 112, 80, 150, 40, 150], ['#b89464', '#8c7450', '#6c5c48'], 12, true);
	for (let x = 40; x < 80; x += 5) {
		rect(context, x, 112, 1, 38, fade('#3c2c18', 0.6));
		rect(context, x + 2, 114 + x * 7 % 30, 1, 5, fade('#e0c08c', 0.45));
	}

	rect(context, 76, 112, 4, 38, '#00000028');
	rect(context, 40, 112, 1, 38, fade('#ffd890', 0.6));
	rect(context, 40, 147, 40, 3, '#4c3820');

	paintShaded(context, [34, 113, 46, 97, 80, 97, 88, 113], ['#c87c48', '#9c5c38', '#7c4c3c'], 12, true);
	for (let rib = 0; rib < 12; rib++)
		track(context, [[46 + rib * 3.1, 97], [34 + rib * 4.9, 112]], rib % 2 ? fade('#5c3020', 0.6) : fade('#e8a470', 0.5), 1);
	track(context, [[34, 112], [46, 97]], '#f0b070', 1);
	polygon(context, [58, 99, 68, 99, 70, 106, 57, 106], '#a0a4a0');
	rect(context, 34, 112, 54, 2, '#5c3420');

	rect(context, 45, 121, 14, 13, '#5c482c');
	rect(context, 46, 122, 12, 11, '#182428');
	rect(context, 51, 122, 1, 11, '#5c482c');
	rect(context, 48, 128, 3, 5, '#c84030');
	polygon(context, [44, 120, 60, 120, 62, 115, 46, 115], '#705c3c');
	rect(context, 64, 124, 12, 26, '#302416');
	rect(context, 65, 125, 10, 25, '#584428');
	rect(context, 73, 137, 1, 2, '#d0b060');

	rect(context, 50, 104, 25, 8, '#f0e4c0');
	smallLettering(context, 'TORRE', 53, 105, '#a83028');
	rect(context, 49, 80, 1, 18, '#404448');
	for (const y of [82, 86])
		rect(context, 46 - (y - 82) / 2, y, 7 + y - 82, 1, '#404448');
	rect(context, 92, 76, 2, 76, '#d8d4c8');
	for (let y = 84; y < 150; y += 18)
		rect(context, 92, y, 2, 9, '#c84030');
}

//drums with a pump, crates, propellers that have met a stone, and a wing that has met a bigger one
function paintClutter(context) {
	for (const [x, y, color, dark] of [[24, 144, '#b84830', '#7c2c20'], [12, 146, '#3c6c8c', '#244860'], [19, 154, '#b84830', '#7c2c20']]) {
		rect(context, x, y - 14, 11, 14, color);
		rect(context, x + 8, y - 14, 3, 14, dark);
		for (const rib of [10, 5])
			rect(context, x, y - rib, 11, 1, dark);
		ellipse(context, x + 5, y - 14, 5, 2, '#d8987c');
	}

	rect(context, 24, 130, 2, 11, '#50585c');
	track(context, [[25, 131], [30, 128]], '#50585c', 1);
	track(context, [[25, 134], [31, 135], [33, 144], [36, 152], [30, 155]], '#282824', 1);

	for (const [x, y, size] of [[118, 109, 12], [131, 109, 9]]) {
		rect(context, x, y - size, size, size, '#a87c48');
		rect(context, x, y - size, size, 2, '#c89c60');
		track(context, [[x + 1, y - 2], [x + size - 2, y - size + 3]], '#705028', 1);
		rect(context, x, y - 1, size, 1, '#705028');
	}

	rect(context, 250, 149, 4, 7, '#a87c48');
	rect(context, 270, 145, 4, 7, '#a87c48');
	polygon(context, [245, 148, 276, 140, 281, 143, 251, 153], '#d0d0c8');
	polygon(context, [245, 148, 251, 153, 281, 143, 281, 145, 251, 155, 245, 150], '#888c88');
	track(context, [[248, 149], [278, 141]], '#3a5a8a', 1);
	track(context, [[276, 140], [279, 139], [278, 142], [282, 142]], '#606460', 1);

	for (const [x, bend] of [[80, 3], [86, -2]]) {
		track(context, [[x + 1, 150], [x + 2, 140], [x + 3, 130], [x + 3 + bend, 124]], '#5c5044', 2);
		ellipse(context, x + 2, 138, 2, 2, '#c03830');
	}
}

//the plane from Gate 2, nose to the left: its patch, its stripe and all of its dents. The steps at its door stand ready.
function paintPlane(context, inFlight = false) {
	if (!inFlight) {
		ellipse(context, 206, 157, 64, 6, '#5c442c50');
		ellipse(context, 186, 162, 22, 4, '#5c442c50');
	}

	//the far wing with its engine
	polygon(context, [172, 114, 206, 114, 228, 94, 212, 93], '#a8a8a0');
	polygon(context, [186, 102, 208, 100, 210, 106, 188, 109], '#b8b8b0');
	if (!inFlight)
		rect(context, 184, 92, 2, 24, '#504438');

	paintShaded(context, [252, 114, 268, 78, 284, 77, 284, 110], ['#e0d8c8', '#b8bcc0', '#9ca4b4'], 10, true);
	polygon(context, [252, 114, 268, 78, 271, 78, 258, 113], '#fff0d8');
	polygon(context, [262, 93, 284, 91, 284, 97, 259, 99], '#3a5a8a');

	//the body is warm towards the sun at its nose and cool towards its tail
	paintShaded(context, [140, 129, 145, 123, 154, 119, 164, 113, 250, 111, 288, 104, 290, 109, 256, 132, 232, 139, 168, 141, 148, 138,
		141, 134], ['#fff0d4', '#ece4d4', '#d0d0cc', '#b4b8c0'], 24, true);

	paintShaded(context, [141, 133, 250, 126, 284, 112, 256, 132, 232, 139, 168, 141, 148, 138], ['#c8b8a0', '#a4a0a0', '#8c90a0'], 16,
		true);

	polygon(context, [164, 113, 250, 111, 288, 104, 288, 106, 250, 114, 160, 116], '#fffaec');
	track(context, [[141, 133], [140, 129], [145, 123], [154, 119], [164, 113]], '#fff4d8', 1);
	polygon(context, [141, 127, 160, 126, 250, 123, 288, 108, 288, 111, 250, 126, 160, 129, 140, 130], '#3a5a8a');
	polygon(context, [151, 121, 161, 115, 169, 115, 167, 122], '#2c4454');
	track(context, [[160, 116], [159, 122]], '#e0e0d8', 1);
	rect(context, 154, 119, 3, 2, '#88a8b8');
	for (let x = 176; x < 220; x += 9) {
		rect(context, x, 116, 5, 5, '#2c4454');
		rect(context, x, 116, 2, 2, '#88a8b8');
	}

	polygon(context, [262, 112, 284, 109, 304, 117, 298, 120, 278, 118], '#d0d0c8');
	polygon(context, [278, 118, 298, 120, 304, 117, 304, 119, 298, 122, 278, 120], '#88887c');

	//a patch, and a dent for every stone
	polygon(context, [240, 127, 249, 126, 248, 132, 241, 133], '#a88c68');
	for (const [x, y] of [[241, 128], [247, 127], [242, 131], [246, 130]])
		rect(context, x, y, 1, 1, '#5c4834');
	for (const [x, y] of [[147, 133], [156, 136], [163, 132], [171, 137], [213, 133], [217, 137], [254, 120], [262, 124], [150, 125], [270, 111]]) {
		rect(context, x, y, 3, 1, '#84847c');
		rect(context, x, y + 1, 3, 1, '#f8f8f0');
	}

	if (inFlight)
		rect(context, 221, 115, 14, 23, fade('#8c90a0', 0.4));
	else
		paintSteps(context);

	//the near wing with its engine, and the wheels
	for (const [x, top, foot] of [[153, 138, 152], [188, 150, 162]]) {
		rect(context, x, top, 2, foot - top, '#404448');
		ellipse(context, x + 1, foot, 5, 5, '#1c1c1c');
		ellipse(context, x + 1, foot, 2, 2, '#989890');
	}

	paintShaded(context, [170, 130, 208, 130, 202, 158, 184, 158], ['#f0e4cc', '#d0ccc4', '#a8acb4'], 10, true);
	polygon(context, [170, 130, 175, 130, 187, 158, 184, 158], '#fff6e0');
	polygon(context, [202, 131, 208, 130, 202, 158, 199, 158], '#8c90a0');
	paintShaded(context, [164, 141, 172, 138, 200, 139, 204, 143, 200, 149, 170, 150, 164, 147], ['#e0d4c0', '#bcbcb8', '#9ca0ac'], 10,
		true);

	polygon(context, [164, 141, 172, 138, 200, 139, 201, 141, 170, 141], '#fff4e0');
	rect(context, 176, 146, 14, 2, '#504840');
	track(context, [[192, 148], [206, 152]], '#504840', 1);
	if (!inFlight) {
		polygon(context, [164, 129, 166, 129, 165, 144, 163, 144], '#504438');
		polygon(context, [163, 144, 165, 144, 167, 159, 165, 159], '#403428');
		rect(context, 163, 130, 2, 3, '#e8c030');
		rect(context, 165, 155, 2, 3, '#e8c030');
	}

	ellipse(context, 163, 144, 3, 3, '#c03830');
}

//the open door with the steps
function paintSteps(context) {
	rect(context, 221, 115, 14, 23, '#a8a8a0');
	rect(context, 222, 116, 12, 22, '#2c2820');
	rect(context, 224, 120, 5, 8, '#504838');
	polygon(context, [221, 138, 235, 138, 240, 161, 218, 161], '#606460');
	for (let step = 0; step < 5; step++) {
		const y = 138 + step * 5;
		rect(context, 221 - step * 0.7, y, 14 + step * 1.6, 3, '#d8d8d0');
		rect(context, 221 - step * 0.7, y + 3, 14 + step * 1.6, 1, '#34383a');
	}

	track(context, [[220, 126], [216, 148]], '#888c88', 1);
	track(context, [[236, 126], [242, 148]], '#888c88', 1);
}

//boards nailed to a pole, with the jungle to the left and the market to the right
function paintSigns(context) {
	rect(context, 35, 150, 2, 18, '#6c4c2c');
	polygon(context, [18, 154, 23, 149, 47, 149, 47, 158, 23, 158], '#c89c5c');
	rect(context, 23, 157, 24, 1, '#8c6434');
	smallLettering(context, 'SELVA', 25, 151, '#4c2c18');

	rect(context, 291, 148, 2, 18, '#6c4c2c');
	polygon(context, [279, 147, 304, 147, 310, 152, 304, 156, 279, 156], '#c89c5c');
	rect(context, 279, 155, 25, 1, '#8c6434');
	smallLettering(context, 'FEIRA', 282, 149, '#4c2c18');
}

function paintLife(context, time) {
	//the heat over the far end of the runway
	for (let wave = 0; wave < 7; wave++) {
		const y = 80 + wave * 3,
			shift = Math.sin(time / 260 + wave * 1.7) * 4;

		rect(context, Math.round(onRunway(edges.left, y)[0] - 6 + shift), y, 26 + wave * 5, 1, wave % 2 ? '#f8f4e060' : '#a8d0e850');
	}

	//the windsock
	const wind = Math.sin(time / 800) * 0.5 + Math.sin(time / 310) * 0.2;
	for (let ring = 0; ring < 5; ring++) {
		const drop = ring * (2.4 + wind * 1.6) + Math.sin(time / 240 - ring) * 0.8;
		rect(context, 94 + ring * 4, Math.round(77 + drop), 4, 7 - ring, ring % 2 ? '#f8f4e8' : '#f07830');
	}

	paintFlagman(context, time);
	paintParrots(context, time);

	//a lizard from stone to stone
	const run = time % 11000,
		path = [[84, 166], [103, 172], [128, 167], [142, 187]],
		leg = Math.min(2, Math.floor(run / 2600)),
		part = Math.min(1, (run - leg * 2600) / 500);

	if (run < 8300) {
		const x = Math.round(path[leg][0] + (path[leg + 1][0] - path[leg][0]) * part),
			y = Math.round(path[leg][1] + (path[leg + 1][1] - path[leg][1]) * part),
			wag = part < 1 ? Math.floor(time / 60) % 2 : 0;

		rect(context, x, y, 5, 2, '#58a038');
		rect(context, x + 5, y - 1, 2, 2, '#78c048');
		rect(context, x - 4, y + wag, 4, 1, '#58a038');
		rect(context, x + wag, y + 2, 1, 1, '#386824');
		rect(context, x + 4 - wag, y + 2, 1, 1, '#386824');
	}
}

const flagman = {
	coat: '#e8dcb8',
	pants: '#48608c',
	skin: '#b07848',
	shoes: '#3c2818',
	rolled: true,
	poses: { sleeps: { side: true, lean: -0.16, hands: [[14.6, 25.6], [15, 26]] } },
	//his straw hat is down over his eyes
	wear: context => {
		context.shape([[4.4, 3], [5, -1], [8, -2.4], [11.4, -1], [12.6, 4]], '#e8d08c');
		context.shape([[1.6, 2.4], [8, 3], [15.6, 5.6], [15, 7.4], [8, 5.8], [1.4, 4.2]], '#d8bc70');
	}
};

//the man with the flag, on a chair tipped back against his hut
function paintFlagman(context, time) {
	const breath = Math.round(Math.sin(time / 950) * 0.5 + 0.5);
	rect(context, 97, 138, 11, 2, '#7c5430');
	rect(context, 97, 126, 2, 13, '#7c5430');
	for (const x of [98, 106])
		rect(context, x, 140, 2, 12, '#5c3c20');
	paintPerson(context, 102, 152 - breath, 48, flagman, { dir: 'E', sitting: true, pose: 'sleeps' });
	track(context, [[107, 136], [117, 146]], '#a88858', 1);
	polygon(context, [112, 141, 120, 143, 118, 152, 114, 149], '#d83828');

	const rise = time / 2800 % 1;
	if (rise < 0.8)
		smallLettering(context, 'Z', Math.round(108 + rise * 6), Math.round(115 - rise * 16), '#fff8e0');
}

function paintParrots(context, time) {
	const flight = time % 17000 / 6500;
	if (flight > 1)
		return;

	for (const [index, color] of ['#e03828', '#2878d8', '#e03828'].entries()) {
		const x = Math.round(-30 + flight * 380 - index * 13),
			y = Math.round(34 + Math.sin(flight * 5 + index) * 6 + index * 4),
			up = Math.floor(time / 110 + index) % 2;

		rect(context, x, y, 6, 2, color);
		rect(context, x + 6, y - 1, 2, 2, color);
		rect(context, x + 8, y, 1, 1, '#202020');
		rect(context, x - 5, y + 1, 5, 1, index === 1 ? '#f0c030' : '#2878d8');
		rect(context, x + 2, up ? y - 4 : y + 2, 3, 4, index === 1 ? '#f0c030' : '#f0b030');
	}
}
