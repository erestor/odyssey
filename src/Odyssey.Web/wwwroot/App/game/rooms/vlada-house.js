import { blend, ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { sideExit } from '../brno.js';
import { paintPerson } from '../people.js';
import { area, camera, paintBox, paintDuskCloud, paintShaded, paintShadows, partPainter } from '../view.js';
import { sky } from './penguin-house.js';

//the lawn of the autumn late afternoon, with the sun low on the left, as on the other streets of Prague
const lawn = ['#b0b474', '#8aa45c', '#6a9442', '#527e36'],
	shadow = '#2a2448'; //what the shadows lean towards

//The house is seen from the street, from off its left corner and from above the heads: the wall with the door runs away to the right
//along the pavement and the gable wall to the left, and the garden with its fence and its gnomes lies in the near left corner.
//A place is given as for camera in view.js.
const view = camera([160, 68], 90, 300, 0.5),
	horizon = 68,
	frontZ = 230, //how far away the wall with the door is
	cornerX = 120, //its near end, where the gable wall begins
	endX = 250,
	backZ = 330,
	middleZ = 280, //under the ridge of the roof
	eaves = 60,
	ridge = 98,
	fenceZ = 240, //the fence of the garden, with the gnomes in the bed in front of it
	kerbZ = 186,
	front = (right, up = 0) => view.spot(right, up, frontZ),
	place = (right, away) => view.spot(right, 0, away).map(Math.round),
	at = (right, away, dir) => ({ x: place(right, away)[0], y: place(right, away)[1], dir }),
	face = (context, from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color),
	lay = (context, left, right, up, far, near, color) => polygon(context, view.flat(left, right, up, far, near), color),
	wall = (context, right, low, high, far, near, color) => polygon(context, view.along(right, low, high, far, near), color),
	door = [170, 200, 62],
	windows = [[130, 158], [220, 244]],
	intercom = front(206, 45).map(Math.round), //its top left corner
	lamp = front(185, 73).map(Math.round),
	gnomes = [100, 78, 56, 34, 12],
	pole = [60, 290], //the flagpole and the top of it
	flag = view.spot(pole[0], 106, pole[1]).map(Math.round),
	tree = [20, 345],
	smoke = view.spot(202, 120, 288).map(Math.round);

//Cpt. Vlada's house by Roztyly: a small family house with a garden, and an intercom that gives five seconds
export default {
	name: 'rooms.vladaHouse',
	music: 'prague',
	background: paintBackground,
	walkArea: [60, 199, 60, 193, ...place(cornerX + 4, frontZ - 4), ...place(endX + 6, frontZ - 4), 319, 150, 319, 199],
	scaling: view.scaling(150, 199),
	entries: {
		map: { x: 298, y: 176, dir: 'W' },
		hall: { ...at(187, frontZ - 7, 'S'), sound: 'door' }
	},
	objects: [
		sideExit('map', 'vladaHouse.prague', 'right', 'pragueMap'),
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'vladaHouse.door',
			...area(front, door[0], door[1], 0, door[2]),
			walkTo: at(187, frontZ - 7, 'N'),
			look: g => g.say('vladaHouse.doorWithThreeLocks'), //A door with three locks and no handle on the outside.
			interact: async g => {
				g.sound('locked');
				await g.say('vladaHouse.lockedThreeTimes'); //Locked. Three times.
			}
		},
		{
			id: 'intercom',
			name: 'vladaHouse.intercom',
			x: intercom[0],
			y: intercom[1],
			width: 10,
			height: 14,
			walkTo: at(218, frontZ - 7, 'N'),
			look: g => g.say('vladaHouse.intercomWithBellAndCamera'), //An intercom with a bell and a camera. The camera is looking at me.
			interact: ring
		},
		{
			id: 'garden',
			name: 'vladaHouse.garden',
			polygon: [0, 142, 112, 131, 150, 150, 153, 172, 60, 189, 0, 199],
			look: g => g.say('vladaHouse.gardenLawnCutToRegulation') //A garden, the lawn cut to regulation length. The gnomes stand at attention.
		}
	]
};

//Vlada gives five seconds; only the word "free" gets past his own rules, and only with a pizza in sight of the camera
async function ring(g) {
	g.sound('buzzer');
	await g.narrate('vladaHouse.marinelRings'); //Marinel rings.
	if (g.flag('vladaFed')) {
		await g.say('vlada', 'vladaHouse.atEaseSoldierDoor'); //At ease, soldier. The door is open.
		await g.goTo('vladaHall', 'door');
		return;
	}

	await g.say('vlada', 'vladaHouse.stateYourBusinessYouHave'); //State your business. You have five seconds.
	const answers = ['vladaHouse.imFromMacrospore', 'vladaHouse.freeTastingPizzaWithCola', 'vladaHouse.isMrOldaHere', 'vladaHouse.encyclopaedias'], //I'm from Macrospore. | A free tasting! Pizza with cola! | Is Mr. Olda here? | Encyclopaedias?
		replies = ['vladaHouse.macrosporeNegativeDismissed', '', 'vladaHouse.classifiedDismissed', 'vladaHouse.iAmEncyclopaediaDismissed'], //Macrospore. Negative. Dismissed. | Classified. Dismissed. | I am an encyclopaedia. Dismissed.
		choice = await g.choose(answers, { timeout: 5000, shuffle: true });

	if (choice < 0) {
		await g.say('vlada', 'vladaHouse.fiveSecondsDismissed'); //Five seconds. Dismissed.
		return;
	}

	await g.say(answers[choice]);
	if (choice !== 1) {
		await g.say('vlada', replies[choice]);
		return;
	}

	if (!g.has('pizza')) {
		await g.say('vlada', 'vladaHouse.iSeeNoPizza'); //I see no pizza on the camera, civilian. Dismissed.
		return;
	}

	await g.say('vlada', ['vladaHouse.free', 'vladaHouse.freeIsWithinRegulationsEnter']); //Free? | ...Free is within regulations. Enter. Wipe your feet.
	g.sound('threeLocks');
	await g.narrate('vladaHouse.threeLocksClick'); //Three locks click.
	await g.goTo('vladaHall', 'door');
}

//The light: the autumn late afternoon of the other streets of Prague, the sun low on the left and a little behind us. The gable wall
//faces it and is the brightest thing in the picture, the wall with the door is lit aslant and greyer towards its far end, and the
//roof glows. The shadows of the pickets, the flagpole and the tree lie long over the lawn, away from us and to the right.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, horizon, sky, 40);
	glow(context, 0, horizon - 4, 140, 46, '#f8dcb0', 0.55, 12);
	for (const [x, y, wide] of [[50, 14, 30], [262, 22, 40], [96, 8, 14]])
		paintDuskCloud(context, x - wide, y, wide * 2, -60);

	paintBlocks(context);
	paintGround(context, width, height);
	paintGarden(context, width, height);
	paintRoof(context);
	paintHouse(context);
	paintDoor(context);
	paintStreet(context, width);
	paintBed(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//paints only inside a shape given as a flat list
function within(context, flat, paint) {
	context.save();
	context.beginPath();
	context.moveTo(flat[0], flat[1]);
	for (let i = 2; i < flat.length; i += 2)
		context.lineTo(flat[i], flat[i + 1]);

	context.closePath();
	context.clip();
	paint();
	context.restore();
}

//the blocks of Jižní Město behind the gardens, hazy, their fronts warm in the low sun and their right sides in shade
function paintBlocks(context) {
	for (const [x, top, wide] of [[0, 34, 44], [50, 44, 30], [88, 48, 22], [266, 38, 34], [302, 48, 18]]) {
		blend(context, x, top, wide - 3, horizon - top, ['#e4d4c0', '#c8bcb8'], 8);
		rect(context, x + wide - 3, top, 3, horizon - top, '#a8a4b8');
		rect(context, x, top, wide - 3, 1, '#f8e4c4');
		rect(context, x, top, 1, horizon - top, '#f4dcbc');
		for (let y = top + 3; y < horizon - 2; y += 5) {
			rect(context, x + 2, y, wide - 6, 2, '#8c8ca8');
			rect(context, x + 2, y + 2, wide - 6, 1, fade('#6a6080', 0.25));
		}
	}

	//a few windows catch the sun
	for (const [x, y] of [[8, 42], [30, 52], [60, 47], [274, 46], [290, 56], [308, 51]])
		rect(context, x, y, 4, 2, '#f8e0a8');

	rect(context, 0, horizon - 6, 320, 6, fade('#e8d8c4', 0.3));
}

//the ground as far as the blocks: other gardens with their hedges and trees, paler with the distance
function paintGround(context, width, height) {
	blend(context, 0, horizon, width, height - horizon, ['#c4c49c', '#b0b880', ...lawn], 24);
	for (const [x, y, wide] of [[14, 70, 16], [52, 72, 10], [84, 71, 14], [280, 71, 18], [306, 73, 12], [292, 78, 30], [40, 79, 34]]) {
		ellipse(context, x, y, wide, 4, '#8aa078');
		ellipse(context, x - 2, y - 1, wide - 3, 2, '#a4b88c');
	}

	for (const [x, y] of [[66, 80], [300, 86]]) {
		rect(context, x, y, 16, 7, '#e8d8bc');
		rect(context, x + 12, y, 4, 7, '#b8acac');
		polygon(context, [x - 2, y, x + 8, y - 6, x + 18, y], '#c86a50');
	}
}

//the garden behind its fence: the hedge at its far side, the lawn mown in stripes, a bed laid out with a ruler, the little tree with
//its stake, the flagpole, and the notice that says no
function paintGarden(context, width, height) {
	const [x, foot] = place(...pole),
		[treeX, treeFoot] = place(...tree),
		crown = view.spot(tree[0], 54, tree[1]).map(Math.round),
		sign = view.spot(36, 31, fenceZ + 3).map(Math.round),
		size = Math.round(view.scale(fenceZ + 3, 36) * 7);

	paintShaded(context, view.flat(-260, cornerX, 0, 420, frontZ), lawn, 16);
	for (let right = -236; right < cornerX - 10; right += 28)
		lay(context, right, right + 14, 0, 420, fenceZ, fade('#e8f0a0', 0.09));

	glow(context, 30, 160, 120, 30, '#f8e0a0', 0.25, 12);
	paintBox(context, view, { left: -260, right: cornerX - 2, high: 24, far: 434, near: 420 }, { top: '#6a9a4a', front: '#3e6e30' });
	within(context, view.facing(-260, cornerX - 2, 0, 24, 420), () => {
		speckle(context, 0, 100, 130, 70, fade('#8cbc58', 0.5), 160, 121);
		speckle(context, 0, 100, 130, 70, fade('#1e3a1c', 0.5), 160, 122);
	});
	paintShadows(context, width, height, [
		...Array.from({ length: 19 }, (_, picket) => picket * 7 - 14)
			.map(right => [...view.spot(right, 0, fenceZ), ...view.spot(right + 3, 0, fenceZ), ...view.spot(right + 15, 0, fenceZ + 20),
				...view.spot(right + 12, 0, fenceZ + 20)]),
		[...view.spot(pole[0], 0, pole[1]), ...view.spot(pole[0] + 2, 0, pole[1]), ...view.spot(cornerX, 0, pole[1] + 38),
			...view.spot(cornerX - 3, 0, pole[1] + 38)],
		[...view.spot(tree[0], 0, tree[1]), ...view.spot(tree[0] + 26, 0, tree[1] + 8), ...view.spot(tree[0] + 56, 0, tree[1] + 30),
			...view.spot(tree[0] + 40, 0, tree[1] + 40), ...view.spot(tree[0] + 14, 0, tree[1] + 18)],
		[...view.spot(36, 0, fenceZ + 3), ...view.spot(38, 0, fenceZ + 3), ...view.spot(62, 0, fenceZ + 28), ...view.spot(54, 0, fenceZ + 32)]
	], shadow, 0.32);

	lay(context, 44, 100, 0, 334, 304, '#5a3a20');
	lay(context, 44, 100, 0, 334, 333, '#7a5430');
	for (let right = 48; right < 100; right += 8) {
		for (const away of [310, 319, 328]) {
			const [bloomX, bloomY] = view.spot(right, 4, away).map(Math.round);
			rect(context, bloomX, bloomY + 1, 1, 2, '#2a7a2a');
			rect(context, bloomX, bloomY, 2, 2, right % 16 ? '#f8e040' : '#e02020');
		}
	}

	rect(context, treeX - 1, crown[1], 3, treeFoot - crown[1], '#f0e8d8');
	rect(context, treeX + 1, crown[1], 1, treeFoot - crown[1], '#a8a4b0');
	for (const [right, up] of [[-8, 2], [5, 8], [12, -2], [-3, 12]]) {
		ellipse(context, crown[0] + right, crown[1] - up, 9, 7, '#3e6e30');
		ellipse(context, crown[0] + right - 1, crown[1] - up - 1, 7, 5, '#5a9440');
		ellipse(context, crown[0] + right - 3, crown[1] - up - 3, 3, 2, '#8cbc58');
	}

	rect(context, x, flag[1], 2, foot - flag[1], '#f4ecdc');
	rect(context, x + 1, flag[1], 1, foot - flag[1], '#9894a4');
	ellipse(context, x + 1, flag[1] - 1, 2, 2, '#e0b030');
	rect(context, x, flag[1] - 2, 1, 1, '#fff0a0');
	face(context, 35, 37, 0, 31, fenceZ + 3, '#8c8a8c');
	ellipse(context, sign[0], sign[1], size + 1, size + 1, '#e8e8e0');
	ellipse(context, sign[0], sign[1], size, size, '#c82020');
	ellipse(context, sign[0] - 2, sign[1] - 2, size - 3, size - 3, '#d83830');
	rect(context, sign[0] - size + 2, sign[1] - 1, size * 2 - 4, 3, '#f0f0f0');
}

//the tiled roof with its chimney and aerial; the slope over the door is the one we see, the other only as the edge of the gable
function paintRoof(context) {
	const low = [cornerX - 8, endX + 8].map(right => view.spot(right, eaves - 3, frontZ - 9)),
		high = [cornerX - 8, endX + 8].map(right => view.spot(right, ridge, middleZ)),
		[aerialX, aerialY] = view.spot(150, ridge, middleZ).map(Math.round);

	polygon(context, [...high[0], ...view.spot(cornerX - 8, eaves - 3, backZ + 9), ...view.spot(cornerX - 2, eaves - 3, backZ + 9),
		...view.spot(cornerX - 2, ridge - 3, middleZ)], '#8a3a2e');
	paintBox(context, view, { left: 196, right: 208, low: 88, high: 116, far: 294, near: 282 }, { side: '#f08a68', front: '#c05a44' });
	paintBox(context, view, { left: 194, right: 210, low: 116, high: 119, far: 296, near: 280 },
		{ top: '#8c8a8c', side: '#d0c8b8', front: '#8c8a8c' });
	rect(context, aerialX, aerialY - 24, 1, 24, '#3a3440');
	for (const up of [22, 18, 14])
		rect(context, aerialX - 6, aerialY - up, 13, 1, '#3a3440');

	paintShaded(context, [...low[0], ...low[1], ...high[1], ...high[0]], ['#ec8462', '#d4644a', '#b84e3a', '#9c4032'], 16, true);
	for (let row = 1; row < 8; row++) {
		const up = eaves - 3 + row * 5.1,
			away = frontZ - 9 + row * 7.4;

		track(context, [view.spot(cornerX - 8, up, away), view.spot(endX + 8, up, away)], fade('#4a1a18', 0.4), 1);
	}

	for (let right = cornerX - 4; right < endX + 8; right += 6)
		track(context, [view.spot(right, eaves - 3, frontZ - 9), view.spot(right, eaves + 1, frontZ - 3)], fade('#4a1a18', 0.45), 1);

	polygon(context, [...view.spot(208, 99, 282), ...view.spot(220, 92, 270), ...view.spot(228, 82, 256), ...view.spot(210, 90, 268)],
		fade(shadow, 0.35));
	track(context, [low[0], high[0]], '#f8a888', 1);
	track(context, high, '#f09070', 1);
	track(context, low.map(([x, y]) => [x, y + 1]), '#8c8a8c', 2);
	track(context, low, '#d8d0c4', 1);
}

//the house: rough plaster on a grey plinth, the gable wall in the full sun and the wall with the door greyer towards its far end,
//a gutter, and windows with flower boxes
function paintHouse(context) {
	const gable = [...view.spot(cornerX, 0, frontZ), ...view.spot(cornerX, eaves, frontZ), ...view.spot(cornerX, ridge, middleZ),
			...view.spot(cornerX, eaves, backZ), ...view.spot(cornerX, 0, backZ)],
		long = view.facing(cornerX, endX, 0, eaves, frontZ),
		round = view.spot(cornerX, 76, middleZ).map(Math.round);

	paintShaded(context, gable, ['#fff4d0', '#fcecc0', '#f4dcac'], 12);
	within(context, gable, () => {
		speckle(context, 100, 60, 60, 116, fade('#b89c70', 0.4), 90, 113);
		polygon(context, [...view.spot(cornerX, eaves, frontZ), ...view.spot(cornerX, ridge, middleZ), ...view.spot(cornerX, ridge - 7, middleZ),
			...view.spot(cornerX, eaves - 5, frontZ)], fade(shadow, 0.22));
	});
	wall(context, cornerX, 0, 8, backZ, frontZ, '#c4beb2');
	wall(context, cornerX, 7, 8, backZ, frontZ, '#e8e0d0');
	ellipse(context, round[0], round[1], 4, 5, '#d8c0a0');
	ellipse(context, round[0], round[1], 3, 4, '#6a7a9a');
	rect(context, round[0] - 1, round[1] - 3, 1, 2, '#c8d0e0');
	wall(context, cornerX, 24, 54, 302, 266, '#f8f0dc');
	paintShaded(context, view.along(cornerX, 26, 52, 300, 268), ['#a8b4cc', '#6a7a9a', '#3a4a68'], 8);
	wall(context, cornerX, 44, 52, 300, 268, '#ece4d4');
	wall(context, cornerX, 26, 52, 285, 283, '#f8f0dc');
	paintBox(context, view, { left: cornerX - 6, right: cornerX, low: 20, high: 24, far: 302, near: 266 },
		{ top: '#a0703e', side: '#8a5a30', front: '#6a4426' });
	for (let away = 270; away < 302; away += 5) {
		const [x, y] = view.spot(cornerX - 3, 27, away).map(Math.round);
		rect(context, x, y + 1, 2, 2, '#2a7a2a');
		rect(context, x, y, 2, 2, '#e02020');
		rect(context, x, y, 1, 1, '#f87850');
	}

	paintShaded(context, long, ['#f6dcac', '#ecd0a0', '#d8bc96', '#c4aa90'], 16, true);
	within(context, long, () => {
		speckle(context, 150, 90, 115, 85, fade('#a08868', 0.5), 220, 111);
		speckle(context, 150, 90, 115, 85, fade('#fff0d0', 0.5), 110, 112);
	});
	paintShaded(context, view.facing(cornerX, endX, 0, 8, frontZ), ['#b4aea4', '#8c8a90', '#706e7c'], 8, true);
	face(context, cornerX, endX, 7.4, 8.4, frontZ, '#d0c8b8');

	//the eaves throw a band of shadow over the top of the wall
	face(context, cornerX, endX, eaves - 7, eaves, frontZ, fade(shadow, 0.3));
	face(context, cornerX, endX, eaves - 10, eaves - 7, frontZ, fade(shadow, 0.15));
	face(context, endX - 6, endX - 3.5, 0, eaves, frontZ, '#7c7a84');
	face(context, endX - 6, endX - 5.2, 0, eaves, frontZ, '#b8b4b0');
	track(context, [view.spot(cornerX, 0, frontZ), view.spot(cornerX, eaves - 3, frontZ)], '#fff8e0', 1);
	for (const [from, to] of windows) {
		face(context, from - 2, to + 2, 24, 54, frontZ, '#f8f0dc');
		face(context, to, to + 2, 24, 54, frontZ, '#c8c0b8');
		paintShaded(context, view.facing(from, to, 26, 52, frontZ), ['#a8b4cc', '#6a7a9a', '#3a4a68'], 8);
		face(context, from, to, 45, 52, frontZ, '#ece4d4');
		for (const slat of [46.5, 48.5, 50.5])
			face(context, from, to, slat, slat + 0.8, frontZ, '#c8bcb0');

		face(context, (from + to) / 2 - 1, (from + to) / 2 + 1, 26, 52, frontZ, '#f8f0dc');
		face(context, from + 1, (from + to) / 2 - 2, 26, 37, frontZ, fade('#f0e8e0', 0.45));
		face(context, (from + to) / 2 + 2, to - 1, 26, 37, frontZ, fade('#f0e8e0', 0.45));

		//the reveal throws its shadow into the left and the top of the window
		face(context, from, from + 2, 26, 52, frontZ, fade(shadow, 0.35));
		face(context, from + 2, to, 50, 52, frontZ, fade(shadow, 0.3));
		paintBox(context, view, { left: from - 3, right: to + 3, low: 19, high: 24, far: frontZ, near: frontZ - 5 },
			{ top: '#a0703e', side: '#b07a44', front: '#6a4426' });
		face(context, from - 2, to + 4, 16, 19, frontZ, fade(shadow, 0.3));
		for (let flower = from - 1; flower < to + 2; flower += 4) {
			const [x, y] = view.spot(flower, 27, frontZ - 3).map(Math.round);
			rect(context, x, y + 1, 2, 3, '#2a7a2a');
			rect(context, x, y, 2, 2, '#e02020');
			rect(context, x, y, 1, 1, '#f87850');
		}
	}
}

//the door: steel painted green, three locks and a spyhole and no handle, a step with a mat, a lamp over it, the number, and the intercom
function paintDoor(context) {
	const [from, to, high] = door,
		[plateX, plateY] = front(160, 50).map(Math.round),
		[spyX, spyY] = front(184, 47).map(Math.round),
		[x, y] = intercom;

	face(context, from - 3, to + 3, 0, high + 3, frontZ, '#aca69e');
	face(context, from - 3, to + 3, high + 2, high + 3, frontZ, '#d8d0c0');
	face(context, from - 3, from - 2, 0, high + 3, frontZ, '#d0c8b8');
	face(context, to + 1.5, to + 3, 0, high + 3, frontZ, '#7c7a84');
	paintShaded(context, view.facing(from, to, 0, high, frontZ), ['#566842', '#3e4e2e', '#2e3a24'], 8, true);
	for (const low of [7, 34]) {
		face(context, from + 3, to - 3, low, low + 22, frontZ, fade('#1a2014', 0.25));
		face(context, from + 3, to - 3, low + 21, low + 22, frontZ, fade('#1a2014', 0.4));
		face(context, from + 3, from + 4, low, low + 22, frontZ, fade('#1a2014', 0.4));
		face(context, from + 3, to - 3, low, low + 1, frontZ, fade('#a8b880', 0.35));
	}

	//the frame throws its shadow into the top and the left of the doorway
	face(context, from, from + 3, 0, high, frontZ, fade(shadow, 0.4));
	face(context, from + 3, to, high - 3, high, frontZ, fade(shadow, 0.35));
	rect(context, spyX, spyY, 2, 2, '#d8d4cc');
	for (const up of [22, 33, 44]) {
		const [lockX, lockY] = front(194, up).map(Math.round);
		rect(context, lockX - 1, lockY - 1, 5, 5, '#8a8a8a');
		rect(context, lockX, lockY, 3, 3, '#d8d4cc');
		rect(context, lockX + 1, lockY + 1, 1, 2, '#1a1a1a');
		rect(context, lockX + 4, lockY, 1, 4, fade(shadow, 0.4));
	}

	rect(context, lamp[0] - 4, lamp[1], 8, 5, '#2a2a2a');
	rect(context, lamp[0] - 3, lamp[1] + 2, 6, 3, '#f8e8a0');
	rect(context, lamp[0] + 4, lamp[1] + 1, 2, 5, fade(shadow, 0.3));
	rect(context, plateX, plateY, 9, 7, '#2a4a8a');
	rect(context, plateX + 8, plateY, 1, 7, '#1a3060');
	rect(context, plateX + 9, plateY + 1, 1, 7, fade(shadow, 0.3));
	rect(context, plateX + 1, plateY + 7, 9, 1, fade(shadow, 0.3));
	rect(context, plateX + 2, plateY + 2, 1, 3, '#f0f0f0');
	rect(context, plateX + 4, plateY + 2, 3, 1, '#f0f0f0');
	rect(context, plateX + 4, plateY + 4, 3, 1, '#f0f0f0');
	rect(context, plateX + 6, plateY + 2, 1, 3, '#f0f0f0');
	paintBox(context, view, { left: from - 5, right: to + 5, high: 3, far: frontZ, near: frontZ - 8 },
		{ top: '#d0c8bc', side: '#b8b0a4', front: '#948e88' });
	lay(context, from + 3, to - 3, 3.1, frontZ - 1, frontZ - 6, '#5a4a3a');
	rect(context, x + 10, y + 1, 2, 14, fade(shadow, 0.3));
	rect(context, x, y, 10, 14, '#3a3a3a');
	rect(context, x + 1, y + 1, 8, 12, '#6a6a6a');
	rect(context, x + 1, y + 1, 1, 12, '#8a8884');
	rect(context, x + 3, y + 3, 4, 3, '#1a1a1a');
	rect(context, x + 4, y + 4, 2, 1, '#4a6a9a');
	rect(context, x + 2, y + 7, 6, 1, '#2a2a2a');
	rect(context, x + 4, y + 9, 2, 2, '#e0c040');
	rect(context, x + 2, y + 12, 6, 1, '#e8e8e0');
}

//white pickets with points, warm on the side of the sun and grey on the other, on two rails
function paintFence(context, from, to, away) {
	for (const up of [5, 13]) {
		face(context, from, to, up, up + 2, away, '#f4e8d4');
		face(context, from, to, up - 0.8, up, away, '#aca8b8');
	}

	for (let right = from; right < to; right += 7) {
		face(context, right, right + 3, 0, 16, away, '#fcf0dc');
		polygon(context, [...view.spot(right, 16, away), ...view.spot(right + 1.5, 19.5, away), ...view.spot(right + 3, 16, away)], '#fcf0dc');
		face(context, right + 2.2, right + 3, 0, 16, away, '#aca8b8');
	}
}

//the street along the house: the pavement of concrete slabs with its kerb and the asphalt, and beyond the house the neighbour's hedge
//behind a fence with a gate post and a letter box
function paintStreet(context, width) {
	const kerb = [view.spot(-20, 0, kerbZ), view.spot(430, 0, kerbZ)],
		road = [...kerb[0], ...kerb[1], kerb[1][0], 260, kerb[0][0], 260];

	paintBox(context, view, { left: endX + 4, right: 430, high: 34, far: frontZ + 26, near: frontZ + 6 },
		{ top: '#6a9a4a', side: '#5a8a40', front: '#3e6e30' });
	paintFence(context, endX + 5, 430, frontZ);
	face(context, endX, endX + 4, 0, 22, frontZ, '#f0e4d0');
	face(context, endX + 2.6, endX + 4, 0, 22, frontZ, '#aca8b8');
	face(context, 290, 302, 7, 15, frontZ - 1, '#2a4a8a');
	face(context, 290, 302, 14, 15, frontZ - 1, '#5a7ab8');
	face(context, 292, 300, 11, 12, frontZ - 1, '#1a1a1a');
	paintShaded(context, view.flat(-20, 430, 0, frontZ, kerbZ), ['#d8d0c0', '#c8c0b0', '#b4aca0'], 8);
	for (let right = -4; right < 430; right += 22)
		track(context, [view.spot(right, 0, frontZ), view.spot(right, 0, kerbZ)], fade('#4a4038', 0.3), 1);

	track(context, [view.spot(-20, 0, 208), view.spot(430, 0, 208)], fade('#4a4038', 0.25), 1);
	within(context, road, () => {
		blend(context, 0, 130, width, 70, ['#8c8c90', '#77777c', '#606068', '#56565e'], 16);
		speckle(context, 0, 150, width, 50, fade('#b0b0b8', 0.4), 120, 114);
		speckle(context, 0, 150, width, 50, fade('#2a2a34', 0.4), 120, 115);
	});
	lay(context, -20, 430, 0, kerbZ + 3, kerbZ, '#e8e0d0');
	track(context, kerb.map(([x, y]) => [x, y + 1]), '#4a4850', 2);
}

//the bed along the fence of the garden, with the gnomes in a rank in it
function paintBed(context) {
	lay(context, -20, cornerX - 1, 0, fenceZ, frontZ, '#5a3a20');
	lay(context, -20, cornerX - 1, 0, frontZ + 1.5, frontZ, '#7a5430');
	paintFence(context, -14, cornerX - 4, fenceZ);
	face(context, cornerX - 4, cornerX, 0, 22, fenceZ, '#f0e4d0');
	face(context, cornerX - 1.4, cornerX, 0, 22, fenceZ, '#aca8b8');
	for (const right of gnomes) {
		const [x, y] = view.spot(right - 11, 4, fenceZ - 4).map(Math.round);
		rect(context, x, y + 1, 2, 4, '#2a7a2a');
		rect(context, x, y, 2, 2, right % 4 ? '#f8e040' : '#e02020');
		paintGnome(context, place(right, fenceZ - 5), view.scale(fenceZ - 5, right) * 0.85);
	}
}

const gnome = {
	coat: '#2a4a9a',
	pants: '#3a3a2a',
	skin: '#f0d0b0',
	beard: '#f8f4ec',
	hair: '#f8f4ec',
	build: 'child',
	belt: '#c8a848',
	cut: 'bald'
};

//a gnome at attention, with his hat, his beard and his spade
function paintGnome(context, [x, y], size) {
	const part = partPainter(context, x, y, 1, size, true);
	polygon(context, [x + 3 * size, y, x + 12 * size, y - 3 * size, x + 12 * size, y - 1 * size, x + 3 * size, y + 1], fade(shadow, 0.35));
	paintPerson(context, x, y, 18 * size, gnome);
	polygon(context, [x - 3 * size, y - 16 * size, x, y - 24 * size, x + 3 * size, y - 16 * size], '#c02020');
	polygon(context, [x, y - 24 * size, x + 3 * size, y - 16 * size, x + 0.8 * size, y - 16 * size], '#801818');
	part(3.6, 16, 1, 13, '#c8a890');
	part(3, 18.5, 2.2, 2.5, '#9a9aa4');
}

//the camera of the intercom sweeps the street, the flag flies, a curtain twitches, smoke rises and a sparrow sits on the fence
function paintLife(context, time) {
	const sweep = Math.round(Math.sin(time / 1400)),
		twitch = time % 9000 < 700,
		hop = Math.floor(time / 2300) % 3,
		[x, y] = view.spot(84 - hop * 14, 19.5, fenceZ).map(Math.round);

	rect(context, intercom[0] + 4 + sweep, intercom[1] + 4, 2, 1, '#8ab0e8');
	if (Math.floor(time / 500) % 2)
		rect(context, intercom[0] + 7, intercom[1] + 1, 1, 1, '#f03030');

	for (let column = 0; column < 15; column++) {
		const top = flag[1] + 2 + Math.round(Math.sin(time / 280 + column / 2.5) * 1.5);
		rect(context, flag[0] + 2 + column, top, 1, 5, '#f0f0f0');
		rect(context, flag[0] + 2 + column, top + 5, 1, 5, '#d02020');
		if (column < 6)
			rect(context, flag[0] + 2 + column, top + column, 1, 10 - column * 2, '#2a4a9a');
	}

	if (twitch)
		face(context, windows[0][0] + 2, windows[0][0] + 6, 27, 44, frontZ, '#566888');

	for (let puff = 0; puff < 4; puff++) {
		const age = (time / 3200 + puff / 4) % 1;
		ellipse(context, smoke[0] + age * 14, smoke[1] - 2 - age * 26, 3 + age * 5, 2 + age * 3, fade('#e8e8e8', 0.4 * (1 - age)));
	}

	glow(context, lamp[0], lamp[1] + 3, 10, 8, '#f8e8a0', 0.3, 12);
	rect(context, x - 2, y - 3, 5, 3, '#7a5a3a');
	rect(context, x + 2, y - 4, 2, 2, '#5a4028');
	rect(context, x + 4, y - 3, 1, 1, '#e8c040');
	rect(context, x - 4, y - 2 - (time % 600 < 100 ? 1 : 0), 2, 1, '#5a4028');
}
