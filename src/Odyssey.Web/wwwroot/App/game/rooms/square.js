import { createCanvas } from '../../engine/canvas.js';
import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { paintTrolleybus, rain, sideExit, streetRoom, trolleybusComing, trolleybusDistance, trolleybusEvery } from '../brno.js';
import { paintPerson, strolled } from '../people.js';
import { outline, oval, paintDuskCloud, paintInFront, paintOn, paintShaded, paintShadows, plane, shadeOn } from '../view.js';

//Slovanské náměstí with the park and the primary school; the grammar school is past the right side of the screen. Haquel hides in a pile
//of leaves once Marinel has read his note, and comes out when Marinel brings Dundy home.
const hidden = g => g.flag('readNote') && !g.actor('haquel').visible,
	ground = 96, //the park is seen from a first floor window, so most of the screen is its ground
	road = 104;

//the road of the trolleybus runs through the park along its edge, away from the camera into the street to the left of the school:
//how far down the screen it is at a distance, and its middle and half its width there
const roadY = distance => ground + (200 - ground) / distance,
	middleOf = y => 96 + (y - ground) * 24 / (200 - ground),
	halfRoad = y => (y - ground) * 44 / (200 - ground),
	//the houses along that street
	houses = plane(0, 100, 58, 82, 96, 22),
	autumn = ['#8a4a20', '#b0642a', '#c88830', '#d8a840', '#7a7a34'],
	climbTime = 1300, //how long Haquel takes to get up out of the leaves
	leafTime = 2200, //and how long the last of them are in the air
	gatherTime = 4500; //how long the clouds take to cover the sky

//when Haquel began to climb out; only the picture depends on it, so it is not saved
let climbAt = -Infinity;

//when the clouds began to gather, the same, and what stands in front of them, painted once it is needed
let gatherAt = -Infinity,
	skyline = null;

const shadow = '#2a2440', //what the shadows of the low sun lean to
	//the shadow of an upright thing so wide, deep and tall that stands at x, y, thrown to the right and away from the camera
	castFrom = (x, y, wide, tall, deep = 2) => [x, y, x + wide, y, x + wide + tall, y - tall * 0.4, x + wide + tall, y - tall * 0.4 - deep,
		x + tall, y - tall * 0.4 - deep, x, y - deep],
	//the poles of the wires along the road, a pair at each of these distances: where they stand, how thick they are and their tops
	spans = [8, 4, 2.2].map(distance => {
		const y = Math.round(roadY(distance)),
			half = halfRoad(y),
			middle = middleOf(y);

		return {
			y,
			half,
			middle,
			thick: Math.max(1, Math.round(half / 12)),
			top: Math.round(y - half * 3.4),
			xs: [-1, 1].map(side => Math.round(middle + side * half * 1.25))
		};
	}),
	trunk = [258, 118, 260, 84, 264, 84, 267, 118], //of the bare tree
	poleShapes = ({ y, thick, top, xs }) => xs.map(x => [x, top - 1, x + thick + 1, top - 1, x + thick + 1, y, x, y]),
	//what of the background stands on the lawn in front of whoever walks behind it, by the height of its foot
	standing = [
		{ id: 'tree', foot: 118, shapes: () => [trunk] },
		{ id: 'farPoles', foot: spans[1].y, shapes: () => poleShapes(spans[1]) },
		{ id: 'nearPoles', foot: spans[2].y, shapes: () => poleShapes(spans[2]) },
		{ id: 'heap', foot: 176, shapes: () => [oval(36, 172, 20, 8)] }
	];

export default {
	name: 'rooms.square',
	music: 'brno',
	...streetRoom,
	walkArea: [0, road, 320, road, 320, 199, 0, 199],
	scaling: { top: road, topScale: 0.6, bottom: 199, bottomScale: 1.1 },
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		school: { x: 290, y: 182, dir: 'W' },
		rescue: { x: 150, y: 180, dir: 'E' }
	},
	onEnter: async (g, { entry }) => {
		g.actor('haquel').visible = g.flag('dundyFree') && entry !== 'rescue';
		if (entry === 'rescue')
			await g.cutscene(comeOut);
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'clouds',
			baseline: 1,
			draw: paintClouds
		},
		{
			id: 'gloom',
			baseline: 999,
			draw: (context, time, g) => rect(context, 0, 0, 320, 200, fade('#28304a', 0.3 * gathered(time, g)))
		},
		sideExit('map', 'square.brno', 'left'),
		sideExit('school', 'square.school', 'right', 'school', 'square'),
		trolleybus('trolleybus', false),
		trolleybus('trolleybusNear', true),
		{
			id: 'primarySchool',
			name: 'square.primarySchool',
			x: 148,
			y: 30,
			width: 96,
			height: 64,
			walkTo: { x: 196, y: 106, dir: 'N' },
			look: g => g.say('square.standHereForAges') //The primary school. It says: "Stand here for ages, lead, protect, defy."
		},
		{
			id: 'benches',
			name: 'square.benches',
			x: 12,
			y: 128,
			width: 60,
			height: 16,
			baseline: 145,
			walkTo: { x: 42, y: 152, dir: 'N' },
			draw: paintBenches,
			look: g => g.say('square.parkBenchesPensionersKeepThem'), //Park benches. Pensioners keep them warm in shifts.
			interact: waitOnBench
		},
		{
			id: 'leaves',
			name: 'square.leaves',
			x: 14,
			y: 164,
			width: 44,
			height: 16,
			walkTo: { x: 36, y: 186, dir: 'N' },
			look: g => g.say('square.fallenLeavesOctoberInBrno'), //Fallen leaves. October in Brno.
			interact: async g => {
				if (g.has('leaf')) {
					await g.say('square.oneLeafIsEnoughIm'); //One leaf is enough. I'm not starting a collection.
					return;
				}

				g.give('leaf');
				await g.say('square.niceBrownLeafYouNever'); //A nice brown leaf. You never know.
			}
		},
		{
			id: 'pile',
			name: 'square.pile',
			x: 222,
			y: 150,
			width: 36,
			height: 20,
			baseline: 170,
			visible: hidden,
			walkTo: { x: 212, y: 180, dir: 'E' },
			draw: paintPile,
			look: g => g.say('square.pileOfLeavesWithEyes'), //A pile of leaves. With eyes.
			interact: g => g.dialog('haquel')
		},
		{
			//what is left of the pile, round his ankles
			id: 'flatPile',
			baseline: 171,
			visible: g => g.flag('readNote') && !hidden(g),
			draw: context => paintHeap(context, 240, 169, 20, 5, 8)
		},
		{
			id: 'flyingLeaves',
			baseline: 172,
			draw: paintFlyingLeaves
		},
		...standing.map(({ id, foot, shapes }) => ({
			id,
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: foot,
			picture: (context, width, height) => paintInFront(context, width, height, shapes(), paintBackground)
		})),
		rain
	]
};

//waiting on the bench moves time on to four o'clock, Shadow's appointment, once Marinel has the mask to pass for Dolphine
async function waitOnBench(g) {
	if (g.flag('afternoon')) {
		await g.say('square.itsPastFourAlreadyNo'); //It's past four already. No time to sit around.
		return;
	}

	if (!g.flag('sawCalendar')) {
		await g.say('square.noTimeToSitAround'); //No time to sit around. Not yet.
		return;
	}

	if (!g.has('mask')) {
		await g.say('square.waitUntilFourAndThen'); //Wait until four, and then what? Shadow lets in only Dolphine. I'd need to look like a dolphin.
		return;
	}

	await g.cutscene(async () => {
		const { x, y } = g.player;
		await g.walk(59, 151);
		g.face('S');
		Object.assign(g.player, { y: 147, sitting: true });
		await g.narrate('square.marinelSitsOnBench'); //Marinel sits on the bench and waits until four o'clock.
		gatherAt = g.time;
		const caption = g.narrate('square.cloudsGatherOverBrno'); //Clouds gather over Brno.
		await g.wait(gatherTime);
		g.setFlag('afternoon');
		await caption;
		Object.assign(g.player, { y: 151, sitting: false });
		await g.walk(x, y);
	});
}

//after the rescue Haquel comes out of the leaves, now willing to help, and gives Shadow's address
async function comeOut(g) {
	await g.narrate('square.backInBrno'); //Back in Brno.
	await g.say('haquel', 'square.dundyIsHomeThen'); //Dundy is home? Then I can come out.
	g.sound('rustle');
	climbAt = g.time;
	await g.wait(climbTime);
	g.actor('haquel').visible = true;
	g.pose('brushes', 'haquel');
	await g.wait(2000);
	g.pose(null, 'haquel');
	await g.say('haquel', 'square.shadowOfBeastDundySays'); //Shadow of the Beast, Dundy says. He lives in a house off Minská. Here, I wrote down the address.
	await g.say('square.shadowOfBeastNextStop'); //Shadow of the Beast. Next stop.
}

//the trolleybus that runs through the park, now away into the street beside the school and now back from it.
//It is two objects, one for while it is far and one for once it is near, and passes behind whoever is nearer than it is at the moment.
function trolleybus(id, near) {
	const here = g => {
		const distance = trolleybusDistance(g.time);
		return distance !== null && roadY(distance) >= 150 === near;
	};

	return {
		id,
		name: 'square.trolleybus',
		x: near ? 80 : 74,
		y: near ? 100 : 76,
		width: near ? 110 : 60,
		height: near ? 99 : 74,
		baseline: g => Math.round(roadY(trolleybusDistance(g.time))),
		visible: here,
		draw: (context, time) => {
			const y = Math.round(roadY(trolleybusDistance(time)));
			paintTrolleybus(context, middleOf(y), y, Math.round(halfRoad(y) * 1.1), trolleybusComing(time));
		},
		look: g => g.say('square.trolleybusRightThroughMiddle') //A trolleybus, right through the middle of the park. The pigeons know the timetable.
	};
}

//The light: the clear autumn late afternoon of the other Brno streets, with the sun low on the left behind the window the park is seen
//from. It warms the front of the school, most on its left, and the sides of the trees and poles turned to it, and lays long shadows
//to the right and away over the lawn. The houses of the street on the left turn their fronts from it and stand in shade, and the far
//end of that street is hazy against the warm sky.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, ground, ['#56689a', '#7a8cb8', '#a8b2c8', '#dcc8b0', '#f0d4ac'], 40);
	glow(context, 0, 94, 160, 56, '#f8dcb0', 0.55, 14);
	for (const [x, y, length] of [[66, 14, 60], [248, 26, 68], [10, 10, 40]])
		paintDuskCloud(context, x, y, length, -60);

	paintHouses(context, width, height);
	paintSchool(context);
	for (const [x, tall] of [[286, 62], [300, 70], [314, 58]])
		paintPoplar(context, x, tall);
	paintTree(context, 24, 99, 54, 20, 23, 3);
	paintTree(context, 134, 99, 64, 11, 14, 9);
	paintLawn(context, width, height);
	paintRoad(context, height);
	paintShadows(context, width, height, castShadows(), shadow, 0.4);
	paintPoles(context);
	paintBareTree(context);
	paintHeap(context, 36, 172, 20, 8, 5);

	//the rake beside the heap, with its teeth up
	track(context, [[58, 184], [80, 162]], '#6c4824', 2);
	track(context, [[57, 183], [79, 161]], '#a47848', 1);
	track(context, [[54, 181], [61, 188]], '#50545a', 2);
	for (let tooth = 0; tooth < 5; tooth++)
		rect(context, 52 + tooth * 2, 178 + tooth * 2, 1, 3, '#50545a');

	//a shrub in the near corner, lit on its left
	const random = seeded(44);
	for (const [x, y, wide, tall] of [[300, 198, 30, 14], [266, 203, 20, 11]]) {
		ellipse(context, x, y, wide, tall, '#24441f');
		for (let leaf = 0; leaf < wide * 5; leaf++) {
			const angle = random() * Math.PI,
				away = Math.sqrt(random()) * 0.95,
				tone = Math.max(0, Math.min(3, Math.floor(1.5 + Math.cos(angle) * away * 1.6 - Math.sin(angle) * away + random() * 1.2 - 0.6)));

			rect(context, x + Math.cos(angle) * wide * away, y - Math.sin(angle) * tall * away, 3, 2,
				random() > 0.92 ? '#b0602c' : ['#6c9440', '#4c7c38', '#356030', '#203c1c'][tone]);
		}
	}

	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//how much of the sky the clouds cover: from four o'clock until the rain is over
function gathered(time, g) {
	const part = Math.min(1, Math.max(0, time - gatherAt) / gatherTime);
	return g.flag('afternoon') ? g.flag('raining') === false ? 0 : 1 : part < 1 ? part : 0;
}

//heavy clouds roll in from the left behind the roofs, the trees and the wires
function paintClouds(context, time, g) {
	const part = gathered(time, g);
	if (!part)
		return;

	if (!skyline) {
		skyline = createCanvas(320, 200);
		const picture = skyline.getContext('2d');
		paintHouses(picture, 320, 200);
		paintSchool(picture);
		for (const [x, tall] of [[286, 62], [300, 70], [314, 58]])
			paintPoplar(picture, x, tall);

		paintTree(picture, 24, 99, 54, 20, 23, 3);
		paintTree(picture, 134, 99, 64, 11, 14, 9);
		paintPoles(picture);
		paintBareTree(picture);
		rect(picture, 0, ground, 320, 200 - ground, '#000000');
	}

	const sky = createCanvas(320, ground),
		layer = sky.getContext('2d'),
		come = 1 - (1 - part) ** 2;

	rect(layer, 0, 0, 320, ground, fade('#5a6480', 0.6 * part));
	for (const [tone, color] of ['#4c546e', '#6a7288', '#868c9e'].entries()) {
		for (let cloud = 0; cloud < 15; cloud++) {
			const random = seeded(cloud + 5),
				y = random() * 62 - 6,
				x = cloud * 24 - 8 - (1 - come) * (380 + random() * 120) + Math.sin(time / 9000 + cloud) * 5,
				wide = 20 + random() * 16;

			//each lit a little on its top left
			for (const [aside, up, part] of [[0, 0, 1], [-0.6, 0.2, 0.6], [0.6, 0.15, 0.7], [0.1, 0.5, 0.6]]) {
				ellipse(layer, Math.round(x + aside * wide - tone * 2), Math.round(y - up * 11 - tone * 3), Math.round(wide * part - tone * 4),
					Math.round(10 * part - tone * 2), color);
			}
		}
	}

	layer.globalCompositeOperation = 'destination-out';
	layer.drawImage(skyline, 0, 0);
	context.drawImage(sky, 0, 0);
}

//the old houses on the left side of the street that the road runs on into, each with a front of its own. Their fronts are turned
//from the sun, so they stand in shade together with the cars parked along them; the ends of the street far away face it, hazy
function paintHouses(context, width, height) {
	const inShade = [];
	rect(context, 82, 84, 30, 14, '#a4a8b8');
	rect(context, 100, 76, 12, 22, '#ccb4a0');
	rect(context, 110, 76, 2, 22, '#a8969c');
	polygon(context, [98, 77, 102, 71, 113, 71, 113, 77], '#9c6458');
	rect(context, 84, 82, 12, 16, '#c4b0a0');
	rect(context, 94, 82, 2, 16, '#a4949c');
	polygon(context, [83, 83, 86, 78, 95, 78, 97, 83], '#946054');
	for (const [x, y] of [[102, 80], [107, 80], [102, 87], [107, 87], [86, 85], [91, 85], [86, 91], [91, 91]])
		rect(context, x, y, 2, 4, '#5c6a88');

	const fronts = [
		{ from: 0, to: 0.34, top: 1, wall: '#d8c488', shade: '#ccb67a', roof: '#944a38', windows: 3, balcony: 1 },
		{ from: 0.34, to: 0.62, top: 0.88, wall: '#c48c74', shade: '#b8806a', roof: '#7c4034', windows: 3 },
		{ from: 0.62, to: 0.83, top: 1.06, wall: '#a4b09c', shade: '#98a490', roof: '#8c5040', windows: 2, balcony: 0 },
		{ from: 0.83, to: 1, top: 0.94, wall: '#d4ccc0', shade: '#c8bfb2', roof: '#7c4438', windows: 2 }
	];

	for (const { from, to, top, wall, shade, roof, windows, balcony } of fronts) {
		const gap = (to - from) / windows;
		paintOn(context, houses, from, to, top, top + 0.14, roof);
		shadeOn(context, houses, from, to, 0, top, [shade, wall], 8, true);
		paintOn(context, houses, to - 0.015, to, 0, top, shade);
		paintOn(context, houses, from, to, top - 0.03, top + 0.02, '#ece4d0');
		paintOn(context, houses, from, to, top - 0.05, top - 0.03, fade(shadow, 0.3));
		paintOn(context, houses, from, to, 0.35, 0.38, '#ece4d0');
		for (let window = 0; window < windows; window++) {
			const left = from + gap * (window + 0.28),
				right = left + gap * 0.46;

			for (const low of [0.43, 0.67]) {
				paintOn(context, houses, left - 0.01, right + 0.01, low - 0.02, low + 0.19, '#ece4d0');
				paintOn(context, houses, left, right, low, low + 0.17, '#44506c');
				paintOn(context, houses, left, (left + right) / 2, low + 0.09, low + 0.17, '#8094b4');
			}

			paintOn(context, houses, left, right, window ? 0.16 : 0, 0.31, window ? '#44506c' : '#5c3820');
			if (window === balcony) {
				paintOn(context, houses, left - 0.02, right + 0.02, 0.63, 0.66, '#d0c8b4');
				paintOn(context, houses, left - 0.02, right + 0.02, 0.66, 0.73, fade('#34383c', 0.6));
			}
		}

		inShade.push(outline(houses, from, to, 0, top + 0.14));
	}

	//cars parked along them
	for (const [x, y, size, color, light] of [[34, 94, 1, '#b83830', '#d86858'], [54, 94, 0.8, '#e0dccc', '#f8f4e8'], [69, 94, 0.6, '#3c6490', '#6890b8']]) {
		rect(context, x, y - 4 * size, 18 * size, 5 * size, color);
		polygon(context, [x + 3 * size, y - 4 * size, x + 6 * size, y - 8 * size, x + 13 * size, y - 8 * size, x + 16 * size, y - 4 * size], light);
		rect(context, x + 6 * size, y - 7 * size, 3 * size, 3 * size, '#303c50');
		rect(context, x + 10 * size, y - 7 * size, 3 * size, 3 * size, '#303c50');
		inShade.push([x, y + 1, x + 18 * size, y + 1, x + 18 * size, y - 4 * size, x + 16 * size, y - 8 * size, x + 3 * size, y - 8 * size,
			x, y - 4 * size]);
	}

	paintShadows(context, width, height, inShade, '#2a2a58', 0.3);
}

//the grammar school: the middle with its gable, two wings under red tiles, and the porch of brick that its own screen shows.
//Its front faces the sun, warmest on the left, and what stands out of it throws its shadow to the right
function paintSchool(context) {
	for (const [x, y] of [[146, 42], [244, 42], [172, 20], [216, 20]]) {
		rect(context, x, y, 5, 14, '#94584a');
		rect(context, x, y, 2, 14, '#c07a5c');
		rect(context, x + 4, y, 1, 14, '#6a3c38');
		rect(context, x - 1, y, 7, 2, '#b88068');
		rect(context, x - 1, y, 3, 1, '#e0a888');
	}

	paintTiles(context, 116, 276, 50, 62, 16);
	paintTiles(context, 151, 241, 27, 44, 14);
	for (const [x, y] of [[146, 50], [244, 50], [172, 27], [216, 27]])
		polygon(context, [x + 5, y, x + 13, y + 1, x + 13, y + 3, x + 5, y + 3], fade(shadow, 0.35));

	for (const x of [132, 256]) {
		polygon(context, [x - 4, 58, x, 53, x + 4, 58], '#7c3428');
		polygon(context, [x - 4, 58, x, 53, x, 58], '#a44c38');
		rect(context, x - 2, 56, 4, 3, '#34405c');
	}

	//the walls, the plinth, the cornices and the pilasters, which shade the plaster to their right
	paintShaded(context, [120, 62, 272, 62, 272, 98, 120, 98], ['#f0dcb4', '#e2cca6', '#c8b294'], 16, true);
	paintShaded(context, [156, 44, 236, 44, 236, 98, 156, 98], ['#fcecc6', '#f0dab2', '#dcc4a2'], 12, true);
	clipped(context, [[120, 44, 152, 54]], () => glow(context, 130, 60, 110, 50, '#f8dcac', 0.35, 12));
	paintShaded(context, [120, 92, 272, 92, 272, 98, 120, 98], ['#aaa49a', '#8a8682', '#76747a'], 8, true);
	for (const [from, to, y] of [[118, 156, 62], [236, 274, 62], [153, 239, 44]]) {
		rect(context, from, y, to - from, 2, '#fcf0d8');
		rect(context, from + 2, y + 2, to - from - 4, 2, fade(shadow, 0.22));
	}

	rect(context, 156, 62, 80, 1, '#fcf0d8');
	rect(context, 120, 78, 152, 1, '#fcf0d8');
	rect(context, 120, 79, 152, 1, fade(shadow, 0.15));
	for (const x of [156, 178, 211, 233]) {
		rect(context, x, 46, 3, 46, '#fcf0d8');
		rect(context, x + 2, 46, 1, 46, '#e0cca8');
		if (x < 233)
			rect(context, x + 3, 46, 1, 46, fade(shadow, 0.18));
	}

	//the middle stands out of the front, so it shades the right wing and its roof beside it
	rect(context, 236, 46, 4, 46, fade(shadow, 0.22));

	//the gable with its round window, between two scrolls, and its shadow on the roof
	polygon(context, [204, 30, 212, 34, 216, 44, 222, 44, 214, 31], fade(shadow, 0.3));
	polygon(context, [176, 44, 180, 34, 188, 30, 196, 19, 204, 30, 212, 34, 216, 44], '#fcf0d8');
	paintShaded(context, [180, 44, 183, 36, 190, 32, 196, 23, 202, 32, 209, 36, 212, 44], ['#f4e2bc', '#e2cead', '#ccb898'], 10, true);
	ellipse(context, 196, 35, 4, 4, '#fcf0d8');
	ellipse(context, 196, 35, 3, 3, '#34405c');
	rect(context, 194, 33, 2, 2, '#8498b8');
	rect(context, 195, 13, 2, 7, '#5c6068');
	rect(context, 195, 13, 1, 7, '#a4a8ac');

	for (const x of [124, 134, 144, 162, 170, 184, 193, 202, 216, 224, 241, 251, 261]) {
		const middle = x > 156 && x < 236;
		for (const y of middle ? [49, 66, 82] : [67, 82]) {
			if (y === 82 && x > 180 && x < 212)
				continue;

			rect(context, x - 1, y - 1, 8, 11, '#fcf4e2');
			rect(context, x, y, 6, 9, '#3c4864');
			rect(context, x, y + 5, 6, 4, '#2c3650');
			rect(context, x, y, 3, 3, '#8498b8');
			rect(context, x + 3, y, 1, 9, '#ece2cc');
			rect(context, x, y + 4, 6, 1, '#ece2cc');
			rect(context, x - 1, y + 10, 8, 1, '#b0a088');
			rect(context, x + 7, y, 1, 11, fade(shadow, 0.18));
		}
	}

	//the porch under its slab of concrete, which shades its top, with the statue beside it, lit on the left
	paintShaded(context, [182, 79, 210, 79, 210, 98, 182, 98], ['#d48c4c', '#b8743e', '#9c5c34'], 8, true);
	for (let y = 81; y < 98; y += 3)
		rect(context, 182, y, 28, 1, fade('#5a2814', 0.3));
	rect(context, 189, 82, 14, 16, '#2c2018');
	rect(context, 191, 84, 5, 13, '#8c5428');
	rect(context, 197, 84, 5, 13, '#7a4824');
	rect(context, 192, 86, 3, 7, '#586868');
	rect(context, 198, 86, 3, 7, '#4c5c60');
	rect(context, 182, 80, 28, 4, fade(shadow, 0.3));
	polygon(context, [178, 98, 183, 97, 185, 84, 182, 84], fade(shadow, 0.3));
	rect(context, 178, 76, 36, 4, '#cecac0');
	rect(context, 178, 76, 36, 1, '#f0ece0');
	rect(context, 178, 79, 36, 1, '#88867e');
	rect(context, 174, 91, 5, 7, '#b8b4aa');
	rect(context, 174, 91, 1, 7, '#dedad0');
	rect(context, 175, 82, 3, 9, '#d8d4ca');
	rect(context, 177, 82, 1, 9, '#a8a49c');
	rect(context, 175, 80, 3, 2, '#c4c0b6');
}

//a roof with rows of tiles, its sides leaning in by so many pixels, warmer towards the sun
function paintTiles(context, left, right, top, foot, lean) {
	paintShaded(context, [left, foot, left + lean, top, right - lean, top, right, foot], ['#cc6a48', '#ac4c3a', '#8c3c34'], 12, true);
	for (let y = top + 2; y < foot; y += 3) {
		const inset = lean * (foot - y) / (foot - top);
		rect(context, left + inset, y, right - left - inset * 2, 1, fade('#4a1418', 0.4));
		for (let x = left + inset + y % 2 * 3; x < right - inset - 3; x += 9)
			rect(context, x, y - 1, 2, 1, fade('#f8b088', 0.3));
	}

	rect(context, left + lean - 1, top - 1, right - left - lean * 2 + 2, 1, '#e8946c');
}

//a crown of clumps of leaves, lit on the left and darker below and to the right, that lets the sky through at its edge
function paintTree(context, x, foot, middle, wide, tall, seed) {
	const random = seeded(seed),
		crown = [...autumn.slice(0, 4), '#f0c860'];

	polygon(context, [x - 2, foot, x - 1, middle, x + 2, middle, x + 3, foot], '#4c3424');
	track(context, [[x - 2, foot - 1], [x - 1, middle]], '#8a6444', 1);
	track(context, [[x, middle + tall - 2], [x - wide / 2, middle]], '#4c3424', 2);
	track(context, [[x + 1, middle + tall - 5], [x + wide / 2, middle - 4]], '#4c3424', 2);
	for (let clump = 0; clump < wide * 5; clump++) {
		const angle = random() * Math.PI * 2,
			away = Math.sqrt(random()),
			high = Math.sin(angle) * away,
			tone = Math.max(0, Math.min(4, Math.floor(1.9 - high * 1.6 - Math.cos(angle) * away * 1.3 + random() * 1.4)));

		ellipse(context, Math.round(x + Math.cos(angle) * away * wide), Math.round(middle + high * tall),
			2 + Math.floor(random() * 3), 2, random() > 0.88 ? autumn[4] : crown[tone]);
	}
}

//a poplar, lit on the side of the sun and already turning yellow there
function paintPoplar(context, x, tall) {
	const random = seeded(x),
		leaves = ['#a4a04a', '#6c8a3c', '#4c6c32', '#34522a', '#223c20'];

	rect(context, x - 1, 80, 2, 18, '#44301c');
	rect(context, x - 1, 80, 1, 18, '#7a5a38');
	for (let leaf = 0; leaf < tall * 3; leaf++) {
		const up = random(),
			half = Math.sin(Math.PI * Math.min(1, up * 0.9 + 0.12)) * 6 + 1,
			side = random() * 2 - 1;

		rect(context, Math.round(x + side * half), Math.round(90 - up * tall), 2, 4,
			leaves[Math.max(0, Math.min(4, Math.floor(1.8 + side * 1.6 + random() * 1.4 - 0.7)))]);
	}
}

//a tree that has lost nearly all its leaves, its trunk lit on the left
function paintBareTree(context) {
	const random = seeded(21);
	polygon(context, trunk, '#54402e');
	track(context, [[258, 117], [260, 85]], '#9a7a54', 1);
	for (const [branch, size] of [[[[262, 92], [250, 76], [244, 58]], 2], [[[262, 88], [263, 66], [259, 46]], 2], [[[263, 94], [276, 78], [282, 60]], 2],
		[[[250, 76], [240, 72]], 1], [[[247, 66], [252, 54]], 1], [[[263, 68], [270, 54]], 1], [[[276, 78], [288, 74]], 1], [[[279, 70], [274, 60]], 1]])
		track(context, branch, '#54402e', size);
	for (let leaf = 0; leaf < 26; leaf++)
		rect(context, 238 + random() * 50, 46 + random() * 34, 2, 2, autumn[Math.floor(random() * 4)]);
}

//the hedge with its gaps, lit on top, and the lawn: hazier far away, mown in stripes, trodden down to the door of the school,
//and covered with leaves under the trees
function paintLawn(context, width, height) {
	const random = seeded(11);
	blend(context, 0, ground, width, height - ground, ['#8ca85a', '#74984a', '#5e8a3c', '#4a7630'], 24);
	for (const y of [104, 118, 138, 166])
		rect(context, 0, y, width, Math.round((y - 92) / 4), fade('#c8e080', 0.12));
	for (const [from, to, top] of [[0, 80, 94], [114, 178, 89], [214, 262, 89], [268, 320, 89]]) {
		blend(context, from, top, to - from, 101 - top, ['#6a8e3e', '#3e602a', '#284422'], 8);
		rect(context, from, top, to - from, 1, '#90b058');
		for (let leaf = 0; leaf < (to - from) * 1.6; leaf++)
			rect(context, from + random() * (to - from - 1), top + 1 + random() * (99 - top), 2, 1, random() > 0.5 ? '#5c8438' : '#203c1a');
		rect(context, from, 101, to - from, 1, fade('#1a2a14', 0.4));
	}

	paintShaded(context, [0, 176, 60, 186, 230, 180, 320, 150, 320, height, 0, height], ['#d4b688', '#c0a274', '#a88c64'], 12);
	track(context, [[160, 183], [230, 179], [320, 149]], '#a48a60', 1);
	paintShaded(context, [186, 97, 206, 97, 214, 120, 222, 146, 246, 176, 206, 182, 202, 146, 194, 118], ['#a4a468', '#b4a272', '#bca474'], 12);
	polygon(context, [248, 172, 296, 112, 302, 112, 266, 168], fade('#a8a458', 0.55));

	for (let tuft = 0; tuft < 130; tuft++) {
		const y = 102 + random() * 74,
			x = random() * width,
			size = (y - 80) / 40;

		rect(context, x, y, 1, size + 1, '#40682e');
		rect(context, x + size, y - 1, 1, size + 1, '#94b866');
	}

	//under the trees, then everywhere
	for (const [x, y, wide, tall, count] of [[24, 112, 44, 12, 150], [136, 108, 26, 8, 60], [266, 122, 44, 13, 150], [160, 150, 170, 48, 260]]) {
		for (let leaf = 0; leaf < count; leaf++) {
			const angle = random() * Math.PI * 2,
				away = Math.sqrt(random()),
				down = y + Math.sin(angle) * away * tall,
				size = down > 140 ? 2 : 1;

			if (down > 101)
				rect(context, x + Math.cos(angle) * away * wide, down, size + 1, size, autumn[Math.floor(random() * 4)]);
		}
	}
}

//asphalt that has been mended many times between its kerbs, paler where it runs away into the haze
function paintRoad(context, height) {
	const edge = (y, side) => middleOf(y) + side * halfRoad(y),
		random = seeded(27);

	polygon(context, [93, ground - 8, 99, ground - 8, middleOf(height) + 47, height, middleOf(height) - 47, height], '#c4beb0');
	paintShaded(context, [94, ground - 8, 98, ground - 8, middleOf(height) + 42, height, middleOf(height) - 42, height],
		['#9a96a0', '#74727a', '#5c5b64', '#4c4b56'], 16);
	for (const distance of [1.1, 1.25, 1.45, 1.7, 2.05, 2.6, 3.5, 5]) {
		const y = Math.round(roadY(distance));
		for (const side of [-1, 1])
			rect(context, Math.round(edge(y, side * 1.06)) - 2, y, 5, 1, '#8c887e');
	}

	for (const [y, tall, from, to] of [[176, 14, -0.8, -0.1], [150, 9, 0.2, 0.85], [132, 5, -0.7, 0.1], [188, 8, 0.3, 0.7], [118, 3, 0, 0.7]])
		polygon(context, [edge(y, from), y, edge(y, to), y, edge(y + tall, to), y + tall, edge(y + tall, from), y + tall], fade('#2a2838', 0.22));
	track(context, [[edge(150, -0.3), 150], [edge(160, -0.5), 160], [edge(168, -0.25), 168], [edge(176, -0.4), 176]], '#3c3c44', 1);
	track(context, [[edge(140, 0.5), 140], [edge(134, 0.2), 134], [edge(126, 0.4), 126]], '#3c3c44', 1);
	ellipse(context, Math.round(edge(166, 0.4)), 166, 7, 2, '#34343a');
	ellipse(context, Math.round(edge(166, 0.4)), 165, 6, 1, '#84828a');
	for (let leaf = 0; leaf < 40; leaf++) {
		const y = 112 + random() * 86;
		rect(context, edge(y, (random() > 0.5 ? 1 : -1) * (0.75 + random() * 0.25)), y, 2, 1, autumn[Math.floor(random() * 4)]);
	}
}

//what the low sun throws its shadows from: the benches with the pensioner, the lamp and the bin, the poles and the bare tree
function castShadows() {
	return [
		...[12, 46].map(x => castFrom(x - 1, 145, 28, 16, 5)),
		castFrom(18, 146, 12, 30, 4),
		castFrom(4, 146, 3, 70),
		castFrom(73, 145, 9, 12, 3),
		...spans.flatMap(({ y, thick, top, xs }) => xs.map(x => castFrom(x, y, thick, y - top))),
		castFrom(259, 118, 7, 40, 3)
	];
}

//the poles along the road, lit on the left, and the wires over it
function paintPoles(context) {
	for (const { y, half, middle, thick, top, xs } of spans) {
		const across = Math.round(y - half * 3.1);
		for (const x of xs) {
			rect(context, x, top, thick, y - top, '#3c5048');
			if (thick > 1)
				rect(context, x, top, 1, y - top, '#7c9484');
			rect(context, x, y - thick * 4, thick + 1, thick * 4, '#2c3c36');
			rect(context, x, top - 1, thick, 1, '#8c9c94');
		}

		track(context, [
			[middle - half * 1.25, across - half * 0.2],
			[middle - half * 0.5, across],
			[middle + half * 0.5, across],
			[middle + half * 1.25, across - half * 0.2]
		], '#3c4044', 1);

		for (const part of [-0.45, -0.15, 0.15, 0.45])
			rect(context, Math.round(middle + half * part), across, thick, thick, '#7c4a30');
	}

	for (const side of [-1, 1]) {
		for (const apart of [0, 7])
			polygon(context, [96 + side, ground - 2, 97 + side, ground - 2, 159 + side * (17 + apart), 0, 158 + side * (17 + apart), 0], '#2a2a2e');
	}
}

//leaves raked together, every one of them to be seen, with their shadow thrown to the right
function paintHeap(context, x, y, wide, tall, seed) {
	const random = seeded(seed);
	ellipse(context, x + 6, y - 1, wide + 2, tall, fade(shadow, 0.35));
	ellipse(context, x, y, wide, tall, '#7a4420');
	for (let leaf = 0; leaf < wide * 10; leaf++) {
		const angle = random() * Math.PI * 2,
			away = Math.sqrt(random()) * 1.06,
			high = Math.sin(angle) * away,
			tone = Math.max(0, Math.min(3, Math.floor(1.6 - high * 1.4 - Math.cos(angle) * away * 0.8 + random() * 1.2)));

		rect(context, Math.round(x + Math.cos(angle) * away * wide), Math.round(y + high * tall), 3, 2, autumn[tone]);
	}
}

//Haquel in his pile: his eyes, which blink, and one shoe that does not fit in
function paintPile(context, time, g) {
	const since = time - climbAt;
	if (since >= 0 && since <= climbTime) {
		paintClimb(context, since / climbTime, g.actor('haquel'));
		return;
	}

	paintHeap(context, 240, 161, 18, 10, 8);
	if (time % 3400 > 160) {
		for (const x of [234, 243]) {
			rect(context, x - 1, 156, 5, 4, '#2c1a10');
			rect(context, x, 157, 3, 2, '#f8f8f0');
			rect(context, x + 1 + Math.round(Math.sin(time / 1900)), 157, 1, 2, '#203858');
		}
	}

	polygon(context, [256, 164, 262, 163, 264, 167, 264, 170, 254, 170], '#4a3020');
	rect(context, 254, 169, 11, 2, '#e8e0d0');
	rect(context, 254, 163, 4, 3, '#5a4a3a');
}

//he gets up behind the leaves, which sink under him as he does
function paintClimb(context, way, haquel) {
	const risen = 1 - (1 - way) ** 2,
		shaken = way < 0.8 ? Math.round(Math.sin(way * 50)) : 0;

	paintPerson(context, haquel.x + shaken, haquel.y + 40 * (1 - risen), 54 * haquel.scale, haquel.definition.costume, { pose: 'climbs', low: 166 });
	paintHeap(context, 240, Math.round(161 + 8 * risen), Math.round(18 + 2 * risen), Math.round(10 - 5 * risen), 8);
}

//the leaves he throws up: each flies out of the pile and then sways down to the ground
function paintFlyingLeaves(context, time) {
	const since = time - climbAt;
	if (since < 0 || since > leafTime)
		return;

	const random = seeded(5);
	for (let leaf = 0; leaf < 46; leaf++) {
		const from = random() * climbTime * 0.6,
			aside = (random() - 0.5) * 70,
			high = 16 + random() * 38,
			low = 162 + random() * 14,
			color = autumn[Math.floor(random() * 4)],
			way = (since - from) / (leafTime - climbTime * 0.6);

		if (way < 0 || way > 1)
			continue;

		rect(context, Math.round(240 + aside * Math.sqrt(way) + Math.sin(way * 9 + leaf) * 2),
			Math.round(158 + (low - 158) * way - Math.sin(Math.sqrt(way) * Math.PI) * high), leaf % 3 ? 3 : 2, 2, color);
	}
}

const pensioner = {
	coat: '#54606c',
	top: 'coat',
	pants: '#3c3834',
	hair: '#d8d8d4',
	beard: '#e8e8e8',
	hat: '#6c6c60',
	poses: {
		rests: { side: true, hands: [[13.4, 24], [12, 24.6]] },
		throws: { side: true, hands: [[20, 15], [12, 24.6]] }
	}
};

//two benches, a pensioner who feeds the pigeons, a bin and a lamp
function paintBenches(context, time) {
	for (const x of [12, 46]) {
		for (const leg of [x + 2, x + 22]) {
			rect(context, leg, 127, 1, 12, '#30363a');
			rect(context, leg, 139, 2, 6, '#30363a');
			rect(context, leg - 1, 144, 4, 1, '#30363a');
		}

		for (const y of [127, 131])
			rect(context, x, y, 26, 3, '#a87c4c');
		rect(context, x, 127, 26, 1, '#c89c68');
		polygon(context, [x, 136, x + 26, 136, x + 27, 139, x - 1, 139], '#b88c58');
		rect(context, x - 1, 139, 28, 1, '#6c4c2c');
	}

	const throwing = time % 4200 < 700;
	paintPerson(context, 23, 147, 47, pensioner, { dir: 'E', sitting: true, pose: throwing ? 'throws' : 'rests', time });
	rect(context, 23, 131, 5, 5, '#e8dcc0');
	if (throwing) {
		for (const crumb of [0, 1, 2])
			rect(context, 38 + time % 4200 / 50 + crumb * 3, 127 + (time % 4200 / 170) ** 2 + crumb, 1, 1, '#f8f0d0');
	}

	rect(context, 74, 134, 7, 11, '#4c5c50');
	rect(context, 73, 133, 9, 2, '#687c6c');
	rect(context, 79, 135, 2, 10, '#38463c');
	rect(context, 5, 76, 2, 70, '#34403c');
	rect(context, 4, 138, 4, 8, '#283230');
	ellipse(context, 6, 72, 4, 4, '#e8e4d0');
	ellipse(context, 5, 71, 2, 2, '#ffffff');
	rect(context, 3, 75, 6, 2, '#34403c');
}

const children = [
	{ coat: '#c83838', hair: '#6c4020', cut: 'tousled' },
	{ coat: '#3868b0', hair: '#d0a850' },
	{ coat: '#e0b030', hair: '#2c2018', cut: 'bob' }
].map(look => ({ ...look, build: 'child', pants: '#30384c' }));

//what moves here: children with a ball, a dog, pigeons that fly up from the trolleybus, and falling leaves
function paintLife(context, time) {
	const bounce = Math.abs(Math.sin(time / 420)),
		kick = time / 2600 % 2,
		ball = 226 + (kick < 1 ? kick : 2 - kick) * 18;

	paintPerson(context, 222, 107, 19, children[0], { dir: 'E', walk: strolled(time, 0.7) });
	paintPerson(context, 250, 106, 19, children[1], { dir: 'W', walk: strolled(time, 0.6) });
	paintPerson(context, 236, 102, 18, children[2], { time });
	ellipse(context, Math.round(ball), Math.round(105 - bounce * 7), 2, 2, '#f0f0f0');

	//the dog jumps into the leaves and looks around
	const run = time % 7000,
		jump = run < 1800 ? Math.abs(Math.sin(run / 290)) * 6 : 0,
		x = 284 + Math.round(Math.sin(Math.floor(time / 7000) * 2 + Math.min(run, 1800) / 900) * 10),
		y = Math.round(131 - jump),
		wag = Math.floor(time / 120) % 2;

	rect(context, x - 6, y - 7, 11, 5, '#8c5c34');
	rect(context, x - 9, y - 11, 5, 5, '#8c5c34');
	rect(context, x - 11, y - 9, 2, 2, '#5c3820');
	rect(context, x - 6, y - 11, 2, 4, '#5c3820');
	rect(context, x - 8, y - 10, 1, 1, '#101010');
	rect(context, x + 5, y - 9 - wag, 1, 3, '#8c5c34');
	rect(context, x + 6, y - 11 - wag, 1, 3, '#8c5c34');
	for (const leg of [-6, -3, 1, 3])
		rect(context, x + leg, y - 2, 1, 3, '#5c3820');
	if (jump > 1) {
		for (let leaf = 0; leaf < 6; leaf++)
			rect(context, x - 12 + leaf * 5, 130 - (time / 40 + leaf * 7) % 12, 2, 1, autumn[leaf % 4]);
	}

	paintPigeons(context, time);
	for (let leaf = 0; leaf < 14; leaf++) {
		const fall = (time * (0.012 + leaf % 4 * 0.003) + leaf * 41) % 130,
			from = [24, 136, 262, 30, 268][leaf % 5] + leaf * 13 % 30 - 15;

		rect(context, Math.round(from + Math.sin(time / 600 + leaf) * 5 + fall * 0.12), Math.round(50 + fall), 2, 1 + Math.floor(time / 250 + leaf) % 2, autumn[leaf % 4]);
	}
}

//they are in the air for two seconds before and after it passes them, at the start of its way out and at the end of its way back
function paintPigeons(context, time) {
	const round = time % (trolleybusEvery * 2),
		passing = Math.min(round, Math.abs(round - trolleybusEvery - 9000), trolleybusEvery * 2 - round),
		lift = Math.max(0, 1 - passing / 2400);

	for (const [index, [home, floor]] of [[44, 156], [56, 160], [66, 154], [166, 158], [176, 163], [186, 156]].entries()) {
		const tone = index % 2 ? '#98a0ac' : '#7c8492';
		if (lift > 0) {
			const x = Math.round(home + (index < 3 ? -1 : 1) * lift * (18 + index * 5)),
				y = Math.round(floor - lift * (46 + index * 6)),
				flap = Math.floor(time / 70 + index) % 2 ? -4 : 2;

			rect(context, x - 2, y, 5, 2, tone);
			polygon(context, [x - 1, y, x + 2, y, x - 4, y + flap], '#c4ccd4');
			polygon(context, [x - 1, y, x + 2, y, x + 6, y + flap], '#c4ccd4');
			continue;
		}

		const x = home + Math.round(Math.sin(time / 1900 + index * 2) * 5),
			dir = Math.cos(time / 1900 + index * 2) > 0 ? 1 : -1,
			peck = (time / 250 + index * 4) % 8 < 3 ? 2 : 0;

		rect(context, x - 3, floor - 4, 6, 3, tone);
		rect(context, dir > 0 ? x - 5 : x + 3, floor - 4, 2, 1, '#4c505a');
		rect(context, dir > 0 ? x + 2 : x - 4, floor - 6 + peck, 2, 3, '#487868');
		rect(context, x - 1, floor - 1, 1, 1, '#d06848');
		rect(context, x + 1, floor - 1, 1, 1, '#d06848');
	}
}
