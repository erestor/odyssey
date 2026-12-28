import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { sideExit } from '../brno.js';
import { paintPerson } from '../people.js';
import {
	area, camera, oval, paintBox, paintDuskCloud, paintInFront, paintOn, paintShaded, paintShadows, shadeOn, smallLettering
} from '../view.js';
import { sky } from './penguin-house.js';

//The block is seen from its forecourt by a camera at the height of a head, turned to the left: its front runs away to the left, and its
//gable, past the corner Marinel hides behind, away to the right. A place is given as for camera in view.js: how far to the right of the
//camera it is (the block is to its left), how high and how far away.
const turn = -0.7,
	view = camera([140, 132], 50, 238, turn),
	wall = 300, //how far away the front of the block stands
	corner = -120, //where the block ends on the right, at the corner Marinel hides behind
	end = -496, //and where on the left
	back = 600, //how far away the gable ends
	storey = 80,
	plinth = 8,
	roof = plinth + 3 * storey + 6,
	bay = 88,
	kerb = 262, //where the lawn under the front starts
	path = -84, //where the path along the gable ends on the right
	slab = 62, //the size of a concrete panel of the forecourt
	front = (right, up = 0) => view.spot(right, up, wall),
	gable = (away, up = 0) => view.spot(corner, up, away),
	rounded = (...points) => points.flatMap(point => point.map(Math.round)),
	face = (context, left, right, low, high, away, color) => polygon(context, view.facing(left, right, low, high, away), color),
	lay = (context, left, right, up, far, near, color) => polygon(context, view.flat(left, right, up, far, near), color),
	side = (context, right, low, high, far, near, color) => polygon(context, view.along(right, low, high, far, near), color),
	line = (context, from, to, color) => track(context, [from, to], color, 1),
	//how far in front of the camera a place on the ground is, and where a line across the forecourt or one that runs away must stop
	//so as not to pass the camera
	ahead = (right, away) => away * Math.cos(turn) + right * Math.sin(turn),
	rightmost = away => (60 - away * Math.cos(turn)) / Math.sin(turn),
	nearest = right => (60 - right * Math.sin(turn)) / Math.cos(turn),
	//a window is set deep in the wall: where the one in a column (0-3 from the left) of a floor (0-2) starts, and how high its sill is
	pane = { wide: 52, tall: 46, deep: 7 },
	windowAt = (column, floor) => [end + 30 + column * bay, plinth + floor * storey + 30],
	home = windowAt(1, 2), //Ice's: the third floor, the second window from the left
	door = [-196, -156, plinth, 72],
	balcony = 16, //how far a balcony stands out of the front
	shadow = '#2a2448', //what the shadows lean towards
	//in front of the block: the bins by the door, the bench under the windows and a car by the lawn; past the gable, a tree
	bins = [[-252, '#3a6a3a'], [-230, '#3a4a8a']],
	bench = { left: -392, right: -330, far: 286, near: 270 },
	car = { left: -452, right: -322, far: 232, near: 180 },
	tree = view.spot(-60, 0, 470).map(Math.round),
	//nearest to the camera: the birch at the left edge, and the post with the plates that show the way to the numbers of the houses
	trunk = [15, 200, 29, 200, 27, 120, 25, 50, 24, 0, 17, 0, 17, 50, 16, 120],
	post = [304, 14, 3, 186],
	plates = [[270, 18, '1404'], [270, 31, '1410']],
	cubeTime = 850, //how long the ice cube flies up to the window
	bounceTime = 600,
	lookTime = 2600; //and how long the face looks out

//when Marinel threw the cube and where from, and when the window opened; only the picture depends on them, so they are not saved
let cube = { at: -Infinity, x: 0, y: 0 },
	openedAt = -Infinity;

//Ice's block of flats in Jižní Město: the ugliest block in Prague, three storeys, and things poured out of the windows
export default {
	name: 'rooms.iceBlock',
	music: 'prague',
	background: paintBackground,
	walkArea: [0, 172, 140, 170, 170, 172, 204, 177, 211, 176, 232, 168, 257, 168, 240, 180, 319, 191, 319, 199, 0, 199],
	scaling: view.scaling(168, 199),
	entries: {
		map: { x: 44, y: 182, dir: 'E' }
	},
	onEnter: g => {
		g.actor('ice').visible = false;
	},
	objects: [
		sideExit('map', 'iceBlock.prague', 'left', 'pragueMap'),
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'block',
			name: 'iceBlock.block',
			polygon: rounded(front(end), front(end, roof), front(corner, roof), gable(back, roof), gable(back), front(corner)),
			walkTo: { x: 150, y: 176, dir: 'N' },
			look: g => g.say('iceBlock.concreteThreeStoreysEveryBalcony'), //Concrete, three storeys, every balcony a different colour of wrong. A man of taste lives up there, on purpose.
			interact: g => g.say('iceBlock.idHaveToThrowSomething'), //I'd have to throw something up there to get anyone's attention.
			useItem: {
				iceCubes: throwIce
			}
		},
		{
			id: 'window',
			name: 'iceBlock.window',
			...area(front, home[0] - 8, home[0] + pane.wide + 8, home[1] - 34, home[1] + pane.tall + 3),
			walkTo: { x: 150, y: 176, dir: 'N' },
			look: g => g.say('iceBlock.thirdFloorSecondWindow'), //The third floor, second window from the left. The only clean window in the block. That's Ice's.
			interact: g => g.say('iceBlock.tooHighToKnockSomething'), //Too high to knock. Something small and cold might reach it.
			useItem: {
				iceCubes: throwIce,
				iceTray: g => g.say('iceBlock.emptyTrayWouldOnlyBounce'), //An empty tray would only bounce off. It wants ice in it first.
				waterTray: g => g.say('iceBlock.throwWaterAtThirdFloor') //Throw water at the third floor? I'd only get myself wet.
			}
		},
		{
			id: 'face',
			baseline: 3,
			draw: paintFace
		},
		{
			id: 'cube',
			baseline: 199,
			draw: paintCube
		},
		{
			id: 'door',
			name: 'iceBlock.door',
			...area(front, ...door),
			walkTo: { x: 158, y: 173, dir: 'N' },
			look: g => g.say('iceBlock.doorOfBlockNext'), //The door of the block. Next to it, thirty bells and not one name.
			interact: g => g.say('iceBlock.iceAnswersNoBellNot') //Ice answers no bell. Not since Olda's warning.
		},
		{
			id: 'corner',
			name: 'iceBlock.corner',
			polygon: rounded(front(corner - 10), front(corner - 10, 150), gable(wall, 150), gable(430, 150), gable(430), gable(wall)),
			walkTo: { x: 228, y: 178, dir: 'N' },
			look: g => g.say('iceBlock.cornerOfBlockGoodPlace'), //The corner of the block. A good place to hide, if anybody were looking.
			interact: g => g.say('iceBlock.hideFromWhomNobodysLooking') //Hide from whom? Nobody's looking. Yet.
		},
		{
			id: 'pouring',
			draw: paintPouring
		},
		{
			//the birch and the post, which stand in front of whoever walks behind them
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, [trunk, box(post)], paintBackground)
		}
	]
};

//the ice cube flies to the right window by itself; Ice looks out, and only if he sees nobody does he run down with his photo
async function throwIce(g) {
	if (g.flag('iceDone')) {
		await g.say('iceBlock.hesHadHisInterviewOnce'); //He's had his interview. Once a decade is enough for him.
		return;
	}

	const caption = g.narrate('iceBlock.marinelThrowsIceCube'); //Marinel throws an ice cube. It flies up to the third floor, to the second window from the left. Tock.
	g.sound('iceThrow');
	g.face('W');
	g.pose('throwsBack');
	await g.wait(250);
	g.pose('throwsUp');
	cube = { at: g.time, x: g.player.x - 11, y: g.player.y - 50 };
	await g.wait(cubeTime + bounceTime);
	g.pose(null);
	g.face('N');
	await caption;
	const choice = await g.choose(['iceBlock.hideBehindCorner', 'iceBlock.waveUpAtWindow', 'iceBlock.stayWhereIAm'], { timeout: 3000, shuffle: true }); //Hide behind the corner. | Wave up at the window. | Stay where I am.
	if (choice !== 0) {
		g.sound('window');
		openedAt = g.time;
		if (choice === 1)
			g.pose('waves');

		await Promise.all([g.wait(lookTime), g.narrate('iceBlock.windowOpensCoolFaceLooks')]); //The window opens. A cool face looks out, sees a man with a Macrospore briefcase, and shuts the window.
		g.pose(null);
		await g.say('iceBlock.tooSlowAnotherCubeThen'); //Too slow. Another cube, then.
		return;
	}

	await g.walk(244, 170);
	g.sound('window');
	openedAt = g.time;
	await Promise.all([g.wait(lookTime), g.narrate('iceBlock.windowOpensCoolFaceLooksOut')]); //The window opens. A cool face looks out, sees nobody at all, and disappears.
	await g.wait(1500);
	const ice = g.actor('ice');
	ice.x = 160;
	ice.y = 173;
	ice.visible = true;
	await g.say('ice', 'iceBlock.fanFanHasFoundMe'); //A fan? A fan has found me! I have a signed photo ready, of course...
	await g.walk(188, 177);
	g.face(ice);
	await g.say('ice', 'iceBlock.ohOnlyYouWithBriefcase'); //...Oh. Only you. With a briefcase.
	await g.dialog('ice');
}

//Ice gives in to the cover interview, and gives Andrew's address and the only way to reach him
export async function iceReports(g) {
	await g.say('ice', [
		'iceBlock.oldaMovedAndToldNobody', //Olda moved, and told nobody. Not even me. A man of taste would have told me.
		'iceBlock.andrewMightKnowMalaStrana', //Andrew might know. Malá Strana, by the castle steps. I'll write the address down for you.
		'iceBlock.butAsLong', //But as long as his computer is on, he won't hear the bell, the phone or the end of the world. The only way is a power cut.
		'iceBlock.andHeLeavesHouseOnly' //And he leaves the house only to buy new games.
	]);
	g.setFlag('iceDone');
	g.take('iceCubes');
	g.give('iceTray');
	await goBackUp(g);
	await g.say('iceBlock.restOfIceCanMelt'); //The rest of the ice can melt. The tray I'll keep.
}

export async function goBackUp(g) {
	g.actor('ice').visible = false;
	g.sound('door');
	await g.narrate('iceBlock.iceGoesBackInDoor'); //Ice goes back in. The door shuts with taste.
}

//the cube turns over on its way up, knocks on the pane and drops in pieces
function paintCube(context, time) {
	const since = time - cube.at;
	if (since < 0 || since > cubeTime + bounceTime)
		return;

	const [toX, toY] = front(home[0] + pane.wide / 2, home[1] + pane.tall / 2),
		part = Math.min(1, since / cubeTime);

	if (part < 1) {
		const x = Math.round(cube.x + (toX - cube.x) * part),
			y = Math.round(cube.y + (toY - cube.y) * part - Math.sin(part * Math.PI) * 26),
			size = Math.round(4 - part * 2);

		rect(context, x, y, size, size, '#d8f0ff');
		rect(context, x, y, Math.floor(since / 60) % 2 ? size : 1, 1, '#ffffff');
		return;
	}

	const fall = (since - cubeTime) / bounceTime;
	if (fall < 0.3) {
		for (const [dx, dy] of [[-5, -3], [5, -4], [-4, 4], [5, 3]])
			track(context, [[toX + dx * 0.6, toY + dy * 0.6], [toX + dx * 1.4, toY + dy * 1.4]], '#ffffff', 1);
	}

	for (const [aside, up] of [[-7, 6], [2, 10], [8, 4]])
		rect(context, Math.round(toX + aside * fall), Math.round(toY - up * Math.sin(fall * Math.PI) + 60 * fall * fall), 2, 2, '#d8f0ff');
}

//Ice in his window: he looks one way and the other, and is gone again
function paintFace(context, time, g) {
	const since = time - openedAt;
	if (since < 0 || since > lookTime)
		return;

	const [start, sill] = home,
		open = Math.min(1, since / 250, (lookTime - since) / 250),
		inside = Math.min(1, Math.max(0, since - 200) / 350, Math.max(0, lookTime - since - 200) / 350),
		[x, y] = front(start + pane.wide / 2, sill),
		left = start + pane.wide * (1 - open) / 2,
		right = start + pane.wide * (1 + open) / 2,
		look = Math.floor(since / 620) % 3;

	paintOn(context, front, left, right, sill, sill + pane.tall, '#241c28');
	if (inside > 0) {
		context.save();
		context.beginPath();
		for (const point of [front(left, sill), front(left, sill + pane.tall + 6), front(right, sill + pane.tall + 6), front(right, sill)])
			context.lineTo(...point);

		context.clip();
		paintPerson(context, x, y + 28 + 22 * (1 - inside), 48, g.actor('ice').definition.costume, { dir: ['S', 'W', 'E'][look] });
		context.restore();
	}

	paintOn(context, front, start - 1, right + 1, sill - 2, sill, '#e8e0d0');
	for (const at of [left - 3, right])
		paintOn(context, front, at, at + 3, sill, sill + pane.tall, '#f0ece0');
}

function box([x, y, wide, tall]) {
	return [x, y, x + wide, y, x + wide, y + tall, x, y + tall];
}

//now and then somebody empties a pot over the side of a balcony: a few drops fall down the front
function paintPouring(context, time) {
	const cycle = time % 4000,
		[left, sill] = windowAt(2, 2),
		beside = left + pane.wide + 13; //the gap between two columns of balconies

	if (cycle > 1200)
		return;

	for (let i = 0; i < 6; i++) {
		const [x, y] = view.spot(beside, sill - (cycle / 4 + i * 22) % (sill - 10), wall - balcony);
		rect(context, Math.round(x), Math.floor(y), 2, 3, '#8a7a4a');
	}
}

//A clear autumn late afternoon, as on the other streets of Prague. The sun stands low on the left, a little behind the camera: it
//lights the front of the block warmly and leaves the gable in cool shade, and every shadow falls to the right, the shadow of the block
//over the lawn and the path behind its corner.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 134, sky, 32);
	glow(context, 0, 118, 130, 64, '#f8dcb0', 0.5, 12);
	for (const [x, y, wide] of [[40, 44, 44], [236, 16, 40], [282, 62, 34]])
		paintDuskCloud(context, x, y, wide, -60);

	paintEstate(context);
	paintGround(context, width, height);
	paintBlock(context, width, height);
	paintYard(context, width, height);
	paintNear(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//the rest of the estate in the haze: a longer block that stands like this one further on, a tower, and the poplars and bushes between them
function paintEstate(context) {
	const random = seeded(7),
		far = { left: -1900, right: -1300, far: 900, near: 700, high: 4 * storey + 14 },
		tower = { left: -460, right: -250, far: 3100, near: 2800, high: 9 * storey },
		houses = [[far, ['#e0c8b4', '#c8b4ac'], '#a8a2b8', '#a09cb0'], [tower, ['#d4c0b8', '#bcacb0'], '#a4a0b8', '#9c98b0']];

	for (const [house, lit, shade, panes] of houses) {
		const near = (right, up = 0) => view.spot(right, up, house.near);
		polygon(context, view.along(house.right, 0, house.high, house.far, house.near), shade);
		shadeOn(context, near, house.left, house.right, 0, house.high, lit, 8);
		for (let up = 30; up < house.high - 20; up += storey)
			paintOn(context, near, house.left + 20, house.right - 20, up, up + 44, panes);

		line(context, near(house.left, house.high), near(house.right, house.high), '#f8e0c0');
	}

	for (let tree = 0; tree < 26; tree++) {
		const x = Math.round(random() * 330 - 5),
			tall = 5 + Math.round(random() * 9),
			poplar = random() < 0.4,
			wide = poplar ? 2 : 2 + Math.round(tall / 2),
			color = ['#8a8c5a', '#a89850', '#b88848', '#7a8858'][Math.floor(random() * 4)];

		if (x > 52 && x < 276)
			continue;

		rect(context, x, 132 - Math.round(tall / 2), 1, Math.round(tall / 2) + 1, '#5a4a40');
		ellipse(context, x, 131 - tall + (poplar ? 0 : 3), wide, poplar ? tall : Math.round(tall / 2), color);
		ellipse(context, x - 1, 130 - tall + (poplar ? 0 : 3), 1, poplar ? tall - 2 : 2, '#d8c070');
	}
}

//the lawn, the forecourt of concrete panels whose joints run to the two points everything else runs to, the kerb of the lawn under the
//front, the path to the door and the one round the corner, along the gable
function paintGround(context, width, height) {
	const random = seeded(11),
		joint = fade('#3a3444', 0.5),
		cast = 700, //how far the shadow of the block is followed
		boughs = [oval(246, 194, 40, 4), oval(200, 198, 26, 3), oval(294, 198, 22, 3), oval(150, 196, 14, 2)];

	blend(context, 0, 132, width, height - 132, ['#a8a874', '#8a965e', '#6e7e52'], 12);
	speckle(context, 0, 132, width, height - 132, '#4e6a3c', 260, 132);
	speckle(context, 0, 132, width, height - 132, '#c8b860', 120, 77);
	paintShaded(context, [...view.spot(-2000, 0, kerb), ...view.spot(40, 0, kerb), -80, height + 1],
		['#cdbca8', '#b0a49a', '#8e888c', '#726e7c'], 16);

	glow(context, 20, 186, 130, 34, '#f8d8a8', 0.3, 12);
	lay(context, door[0] - 10, door[1] + 10, 0, wall, kerb, '#c0b2a2');
	lay(context, corner + 2, path, 0, back + 300, kerb, '#b8aa9c');
	for (let away = kerb + 31; away < back + 300; away += 31)
		line(context, view.spot(corner + 2, 0, away), view.spot(path, 0, away), joint);

	for (let panel = 0; panel < 60; panel++) {
		const right = -Math.floor(random() * 16) * slab,
			away = kerb - Math.ceil(random() * 6) * slab,
			tone = random() < 0.5 ? fade('#fff0d8', 0.1) : fade('#2a2438', 0.1);

		if (ahead(right, away) > 70 && ahead(right - slab, away) > 70)
			lay(context, right - slab, right, 0, away + slab, away, tone);
	}

	for (let right = -22 * slab; right <= 0; right += slab)
		line(context, view.spot(right, 0, kerb), view.spot(right, 0, nearest(right)), joint);

	for (let away = kerb - slab; away > -260; away -= slab)
		line(context, view.spot(-2000, 0, away), view.spot(rightmost(away), 0, away), joint);

	//the kerbs, a manhole, a puddle that mirrors the sky, cracks, and a hopscotch somebody chalked on the panels
	for (const [from, to] of [[-2000, door[0] - 10], [door[1] + 10, corner + 2], [path, 60]]) {
		lay(context, from, to, 3, kerb + 5, kerb, '#dccfbc');
		face(context, from, to, 0, 3, kerb, '#8e8478');
	}

	polygon(context, oval(...view.spot(-250, 0, 150), 12, 3), '#5a5660');
	polygon(context, oval(...view.spot(-250, 0, 150), 10, 2), '#6e6a74');
	polygon(context, oval(...view.spot(-84, 0, 150), 22, 4), fade('#8a98c0', 0.6));
	polygon(context, oval(...view.spot(-88, 0, 152), 12, 2), fade('#e8d8c8', 0.5));
	for (const crack of [[[-330, 140], [-300, 150], [-290, 120], [-250, 104]], [[-60, 200], [-40, 180], [-10, 190]]])
		track(context, crack.map(([right, away]) => view.spot(right, 0, away)), fade('#2a2a2a', 0.5), 1);

	for (let square = 0; square < 5; square++) {
		const right = -214 + square * 15,
			away = 196 + square % 2 * 5;

		lay(context, right, right + 14, 0, away + 14, away, fade('#f8f4e4', 0.3));
		lay(context, right + 2, right + 12, 0, away + 12, away + 2, fade('#b0a49a', 0.5));
	}

	//the shadow of the block, which falls away to the right, behind its corner, and the shadows of the birch's boughs near the camera
	paintShadows(context, width, height, [
		[[corner, wall], [corner + cast, wall + cast], [corner + cast, back + cast], [corner, back]]
			.flatMap(([right, away]) => view.spot(right, 0, away))
	], shadow, 0.4);

	paintShadows(context, width, height, boughs, shadow, 0.2);
}

//the block: stained panels, aerials on the roof, a different curtain in every window and a balcony in every wrong colour
function paintBlock(context, width, height) {
	const balconies = ['#c04080', '#40a040', '#e0a020', '#4060c0'],
		curtains = ['#e8d890', '#c88080', '#80a8c8', '#d8d8d0', '#a0c890'],
		shadows = [],
		seam = fade('#5a4e4a', 0.45);

	//the gable in the shade, with its seams, a drainpipe, a plate and a scribble
	shadeOn(context, gable, wall, back, 0, roof, ['#6a6a86', '#7a7a94', '#9090a8'], 12, true);
	paintOn(context, gable, wall, back, 0, plinth, '#54546a');
	for (let floor = 0; floor < 3; floor++)
		line(context, gable(wall, plinth + floor * storey), gable(back, plinth + floor * storey), fade('#34344a', 0.5));

	for (let away = wall + 100; away < back; away += 100)
		line(context, gable(away, plinth), gable(away, roof), fade('#34344a', 0.5));

	paintOn(context, gable, wall + 14, wall + 20, 0, roof, '#4a4a60');
	paintOn(context, gable, wall + 14, wall + 16, 0, roof, '#8484a0');
	for (const up of [40, 110, 180])
		paintOn(context, gable, wall + 12, wall + 22, up, up + 4, '#2e2e3c');

	paintOn(context, gable, wall + 36, wall + 58, 38, 64, '#b8b4c0');
	paintOn(context, gable, wall + 39, wall + 55, 52, 61, '#a02838');
	paintOn(context, gable, wall + 39, wall + 55, 46, 48, '#4a4a5a');
	paintOn(context, gable, wall + 39, wall + 50, 41, 43, '#4a4a5a');
	track(context, [[80, 12], [96, 34], [110, 14], [130, 36], [150, 20]].map(([away, up]) => gable(wall + away, up)), '#2a8898', 1);

	//the front in the sun, greyer towards its far end, with the seams of its panels and the stains under them
	shadeOn(context, front, end, corner, 0, roof, ['#c2b6b0', '#ccbcac', '#d8c4a8'], 16, true);
	for (let step = 0; step < 4; step++)
		paintOn(context, front, end, corner, 0, 60 - step * 14, fade('#4a4060', 0.05));

	paintOn(context, front, end, corner, 0, plinth, '#8a8078');
	for (let column = 0; column < 4; column++) {
		const left = end + 12 + column * bay;
		paintOn(context, front, left + 2, left + 14, plinth, roof - 8, fade('#6a5a4a', 0.12));
		paintOn(context, front, left + 60, left + 66, plinth + storey, roof - 8, fade('#6a5a4a', 0.1));
	}

	for (let floor = 0; floor < 3; floor++)
		line(context, front(end, plinth + floor * storey), front(corner, plinth + floor * storey), seam);

	for (let column = 0; column < 5; column++)
		line(context, front(end + 12 + column * bay, plinth), front(end + 12 + column * bay, roof), seam);

	//the windows, set back in the wall: the jamb and the lintel show their shaded side and throw a shadow on the glass
	for (let floor = 0; floor < 3; floor++) {
		for (let column = 0; column < 4; column++) {
			const [left, sill] = windowAt(column, floor),
				right = left + pane.wide,
				head = sill + pane.tall,
				clean = column === 1 && floor === 2,
				curtain = curtains[(column * 2 + floor) % 5];

			if (floor === 0 && column === 3)
				continue;

			paintOn(context, front, left - 3, right + 3, sill - 4, head + 3, '#ece2d0');
			shadeOn(context, front, left, right, sill, head, clean ? ['#c8e0f8', '#90b8e4'] : ['#5a6a80', '#3a4658'], 4);
			if (clean) {
				paintOn(context, front, left + 30, right - 4, sill + 6, head - 6, '#e4f2ff');
				paintOn(context, front, left + 34, right - 10, sill + 6, head - 6, '#b4d0f0');
			}
			else {
				paintOn(context, front, left, left + 17, sill, head, curtain);
				paintOn(context, front, right - 15, right, sill, head, curtain);
				paintOn(context, front, left + 12, left + 17, sill, head, fade('#2a2438', 0.25));
			}

			paintOn(context, front, left + 25, left + 28, sill, head, '#ece2d0');
			paintOn(context, front, left, left + 12, sill, head, fade(shadow, 0.4));
			paintOn(context, front, left, right, head - 5, head, fade(shadow, 0.4));
			polygon(context, view.along(left, sill, head, wall + pane.deep, wall), '#7c7084');
			polygon(context, view.flat(left, right, head, wall + pane.deep, wall), '#6a6078');
			if (floor === 0)
				polygon(context, view.flat(left - 3, right + 3, sill, wall + pane.deep, wall - 2), '#f4e8d4');
			else
				shadows.push(view.facing(left - 8 + balcony, right + 8 + balcony, sill - 34 - balcony / 2, sill + 2 - balcony / 2, wall));
		}
	}

	//the door behind its step, under a concrete canopy, with the bells on its left and the letter boxes on its right
	paintDoor(context);
	shadows.push(view.facing(door[0] - 4, door[1] + 12 + 28, 62, 76, wall));
	paintShadows(context, width, height, shadows, shadow, 0.34);
	for (let floor = 1; floor < 3; floor++) {
		for (let column = 0; column < 4; column++) {
			const [start, sill] = windowAt(column, floor),
				left = start - 8,
				right = start + pane.wide + 8,
				low = sill - 34,
				high = sill + 2,
				out = wall - balcony,
				color = balconies[(column + floor) % 4],
				clean = column === 1 && floor === 2;

			lay(context, left, right, low, wall, out, '#5e566a');
			side(context, right, low, high, wall, out, '#6a6078');
			face(context, left, right, low, high, out, color);
			side(context, right, low + 5, high - 2, wall, out, fade(color, 0.35));
			face(context, left, right, low, low + 5, out, '#d8ccb8');
			face(context, left, right, high - 2.5, high, out, '#f4ecdc');
			face(context, left, right, low + 5, low + 9, out, fade('#1a1a2a', 0.3));
			for (let rust = 8; rust < 60 && !clean; rust += 19)
				line(context, view.spot(left + rust, low, out), view.spot(left + rust, low - 20 - rust % 3 * 6, wall), fade('#8a4a2a', 0.5));
		}
	}

	//an air vent, a pink scribble by the bins, and the roof: a slab that stands out over both walls, seen from below
	paintOn(context, front, end + 4, end + 10, 150, 158, '#5a5660');
	track(context, [front(-300, 12), front(-292, 30), front(-284, 15), front(-276, 28), front(-268, 13)], '#c04080', 1);
	lay(context, end - 8, corner + 8, roof - 8, wall, wall - 8, '#665e72');
	lay(context, corner, corner + 8, roof - 8, back, wall - 8, '#585268');
	face(context, end - 8, corner + 8, roof - 8, roof, wall - 8, '#e4d4bc');
	side(context, corner + 8, roof - 8, roof, back + 8, wall - 8, '#8c8ca6');
	line(context, view.spot(end - 8, roof, wall - 8), view.spot(corner + 8, roof, wall - 8), '#f8e4c8');
	line(context, front(corner, plinth), front(corner, roof - 8), '#f4dcc0');
	for (const right of [end + 40, end + 120, end + 150]) {
		const [x, y] = view.spot(right, roof, wall + 20).map(Math.round);
		rect(context, x, y - 13, 1, 13, '#3a3a3a');
		rect(context, x - 3, y - 11, 7, 1, '#3a3a3a');
		rect(context, x - 2, y - 8, 5, 1, '#3a3a3a');
	}
}

function paintDoor(context) {
	const [left, right, low, high] = door,
		middle = (left + right) / 2,
		concrete = { top: '#d4c8b8', side: '#7e7688', front: '#b4a898' };

	paintOn(context, front, left - 4, right + 4, low, high + 4, '#77776c');
	paintOn(context, front, left, right, low, high, '#4a4a40');
	for (const leaf of [left + 3, middle + 1.5]) {
		shadeOn(context, front, leaf, leaf + 15.5, low + 12, high - 5, ['#8a9cb0', '#56687c'], 4);
		paintOn(context, front, leaf, leaf + 15.5, low + 34, low + 36, '#4a4a40');
	}

	paintOn(context, front, middle + 2.5, middle + 5, low + 26, low + 34, '#d8d8d8');
	polygon(context, view.along(left, low, high, wall + 6, wall), '#3a3642');
	polygon(context, view.flat(left, right, high, wall + 6, wall), '#34303c');
	paintOn(context, front, left - 22, left - 9, 34, 62, '#34343c');
	for (let bell = 0; bell < 15; bell++) {
		const [x, y] = front(left - 20 + bell % 3 * 4, 56 - Math.floor(bell / 3) * 5).map(Math.round);
		rect(context, x, y, 1, 1, '#d8d4c0');
	}

	paintOn(context, front, right + 8, right + 32, 30, 54, '#5a6a5a');
	for (let slot = right + 10; slot < right + 30; slot += 5)
		paintOn(context, front, slot, slot + 3.6, 33, 51, '#3a4a3a');

	paintBox(context, view, { left: left - 12, right: right + 12, high: 4, far: wall, near: wall - 36 }, concrete);
	paintBox(context, view, { left: left - 12, right: right + 12, high: plinth, far: wall, near: wall - 24 }, concrete);
	lay(context, left - 12, right + 12, 76, wall, wall - 28, '#5e566a');
	side(context, right + 12, 76, 82, wall, wall - 28, '#7e7688');
	face(context, left - 12, right + 12, 76, 82, wall - 28, '#d8ccb8');
	face(context, left - 12, right + 12, 81, 82, wall - 28, '#f4e8d4');
	paintOn(context, front, middle - 7, middle + 7, high + 0.5, high + 3.5, '#fff4c0');
	glow(context, ...front(middle, high + 2), 14, 8, '#fff0b0', 0.3, 6);
}

//in front of the block: the bins, the bench nobody sits on and a car in a colour as wrong as the balconies; past the gable, in the
//shadow of the block, a maple that has turned
function paintYard(context, width, height) {
	const { left, right, far, near } = car,
		long = (across, up = 0) => view.spot(across, up, near),
		paint = { top: '#f0b848', side: '#8a5a30', front: '#d89030' },
		[treeX, treeY] = tree,
		random = seeded(5);

	paintShadows(context, width, height, [
		view.flat(left + 20, right + 70, 0, far + 40, near + 14),
		view.flat(bench.left + 10, bench.right + 30, 0, bench.far + 4, bench.near),
		...bins.map(([bin]) => view.facing(bin + 10, bin + 34, 0, 26, wall))
	], shadow, 0.36);

	//the car: the body as a box, the cabin as a smaller one on it, with the windows, the lamps, the bumper and the wheels
	paintBox(context, view, { left, right, low: 7, high: 28, far, near }, paint);
	paintBox(context, view, { left: left + 34, right: right - 26, low: 28, high: 45, far: far - 3, near: near + 3 }, paint);
	paintOn(context, (across, up) => view.spot(across, up, near + 3), left + 37, right - 29, 30, 43, '#3a4660');
	paintOn(context, (across, up) => view.spot(across, up, near + 3), left + 37, left + 60, 30, 43, '#7a90b0');
	paintOn(context, (across, up) => view.spot(across, up, near + 3), left + 66, left + 69, 28, 45, '#d89030');
	polygon(context, view.along(right - 26, 30, 43, far - 6, near + 6), '#2c3448');
	paintOn(context, long, left, right, 7, 11, '#3a3a40');
	paintOn(context, long, left, right, 19, 20.6, fade('#6a3a10', 0.5));
	paintOn(context, long, left + 68, left + 70, 11, 28, fade('#6a3a10', 0.5));
	polygon(context, view.along(right, 7, 12, far, near), '#2a2a30');
	polygon(context, view.along(right, 19, 24, far - 2, far - 12), '#f8f0c8');
	polygon(context, view.along(right, 19, 24, near + 12, near + 2), '#f8f0c8');
	polygon(context, view.along(right, 13, 17, far - 16, near + 16), '#e8e8e8');
	lay(context, left + 34, right - 26, 45.2, far - 3, near + 3, '#f8d070');
	for (const wheel of [left + 24, right - 26]) {
		const [x, y] = long(wheel, 8).map(Math.round);
		ellipse(context, x, y, 5, 6, '#1e1e24');
		ellipse(context, x, y, 2, 3, '#b8b8c0');
	}

	//the bench: the seat and the back as boxes on iron legs
	for (const leg of [bench.left + 4, bench.right - 7])
		paintBox(context, view, { ...bench, left: leg, right: leg + 3, high: 12 }, { side: '#2a2a30', front: '#3e3e46' });

	paintBox(context, view, { ...bench, low: 12, high: 15 }, { top: '#b88a50', side: '#5a3a20', front: '#8a5c30' });
	paintBox(context, view, { ...bench, low: 15, high: 30, near: bench.far - 3 }, { side: '#5a3a20', front: '#9a6a38' });
	face(context, bench.left, bench.right, 21, 23, bench.far - 3, '#5a3a20');

	//the bins on their wheels, each with a lid that is bigger than the bin
	for (const [bin, color] of bins) {
		paintBox(context, view, { left: bin, right: bin + 18, low: 3, high: 31, far: wall - 4, near: wall - 24 },
			{ side: '#1e1e28', front: color });

		side(context, bin + 18, 3, 31, wall - 4, wall - 24, fade(color, 0.45));
		paintBox(context, view, { left: bin - 1, right: bin + 19, low: 31, high: 34, far: wall - 3, near: wall - 26 },
			{ top: '#4a4a52', side: '#1e1e26', front: '#2e2e36' });

		face(context, bin + 2, bin + 5, 0, 4, wall - 24, '#1a1a1a');
		face(context, bin + 13, bin + 16, 0, 4, wall - 24, '#1a1a1a');
		face(context, bin + 5, bin + 13, 22, 26, wall - 24, fade('#ffffff', 0.3));
	}

	rect(context, ...view.spot(bins[0][0] + 9, 34, wall - 14).map(Math.round), 3, 2, '#e8e0c8');

	//the maple: its trunk, and a crown of rust and ochre whose top still catches the sun over the roof's shadow
	rect(context, treeX - 1, treeY - 32, 3, 32, '#4a3c44');
	rect(context, treeX - 1, treeY - 32, 1, 32, '#6a5a58');
	track(context, [[treeX, treeY - 24], [treeX - 8, treeY - 38]], '#4a3c44', 1);
	track(context, [[treeX, treeY - 26], [treeX + 9, treeY - 40]], '#4a3c44', 1);
	for (let leaf = 0; leaf < 34; leaf++) {
		const across = Math.round((random() + random() - 1) * 22),
			up = Math.round(random() * 34),
			size = 4 + Math.round(random() * 5);

		ellipse(context, treeX + across, treeY - 34 - up, size, size - 1, ['#8a4a3a', '#a85a34', '#b87838', '#7a4a48'][leaf % 4]);
	}

	for (let leaf = 0; leaf < 16; leaf++) {
		const across = Math.round((random() + random() - 1) * 18);
		ellipse(context, treeX + across - 3, treeY - 56 - Math.round(random() * 16), 3, 2, ['#e09040', '#f0b050', '#d07838'][leaf % 3]);
	}
}

//Nearest to the camera, in the full light of the sun: the birch, its bark white with black scars and its last leaves yellow, and the
//post with the blue plates of the house numbers.
function paintNear(context) {
	const random = seeded(23),
		[x, y, wide, tall] = post,
		//where each twig starts and how long it hangs
		twigs = [[2, 13, 30], [8, 12, 22], [12, 40, 26], [5, 41, 18], [36, 9, 34], [44, 6, 26], [52, 4, 30], [60, 3, 20], [68, 5, 24],
			[76, 6, 14], [84, 8, 18], [91, 9, 10], [34, 30, 24], [41, 28, 16], [47, 26, 22], [30, 12, 12]];


	polygon(context, trunk, '#e4dcd4');
	polygon(context, [15, 200, 20, 200, 20, 120, 20, 50, 20, 0, 17, 0, 17, 50, 16, 120], '#fff4e0');
	polygon(context, [25, 200, 29, 200, 27, 120, 25, 50, 24, 0, 22, 0, 23, 50, 24, 120], '#a8a4b8');
	for (let scar = 0; scar < 16; scar++) {
		const at = 6 + scar * 12 + Math.round(random() * 6),
			from = 17 + Math.round(random() * 5);

		rect(context, from, at, 3 + Math.round(random() * 4), 1 + scar % 2, '#2e2a30');
	}

	polygon(context, [15, 200, 29, 200, 28, 186, 16, 188], '#4a4248');
	//its boughs reach into the picture from above, and the twigs hang from them with what yellow leaves they still have
	for (const [fromX, fromY, toX, toY] of [[20, 16, 66, 3], [22, 34, 48, 26], [18, 8, 0, 14], [60, 5, 92, 9], [18, 44, 2, 40]])
		track(context, [[fromX, fromY], [(fromX + toX) / 2, (fromY + toY) / 2 - 2], [toX, toY]], '#4a3e40', 1);

	for (const [twigX, twigY, long] of twigs) {
		track(context, [[twigX, twigY], [twigX + 1, twigY + long / 2], [twigX, twigY + long]], '#5a4a44', 1);
		for (let leaf = 2; leaf < long + 2; leaf += 3) {
			const leafX = twigX - 2 + Math.round(random() * 4),
				color = ['#e8b830', '#f8d858', '#c89028', '#f0c848', '#fce890'][Math.floor(random() * 5)];

			rect(context, leafX, twigY + leaf, 2, 2, color);
			rect(context, leafX + 1, twigY + leaf + 2, 1, 1, fade('#8a6020', 0.7));
		}
	}

	//a few leaves have fallen on the panels
	for (let leaf = 0; leaf < 14; leaf++)
		rect(context, Math.round(4 + random() * 90), Math.round(176 + random() * 23), 2, 1, random() < 0.5 ? '#e8b830' : '#c89028');

	rect(context, x, y, wide, tall, '#8a8a94');
	rect(context, x, y, 1, tall, '#e8dcc8');
	rect(context, x - 1, y - 2, wide + 2, 2, '#5a5a64');
	for (const [plateX, plateY, numbers] of plates) {
		rect(context, plateX, plateY, 34, 11, '#f4f0e4');
		rect(context, plateX + 1, plateY + 1, 32, 9, '#2c50a8');
		smallLettering(context, numbers, plateX + 15, plateY + 3, '#f4f0e4');
		rect(context, plateX + 4, plateY + 5, 8, 1, '#f4f0e4');
		rect(context, plateX + 5, plateY + 4, 1, 3, '#f4f0e4');
		rect(context, plateX + 6, plateY + 3, 1, 5, '#f4f0e4');
	}
}

//a television flickers behind a curtain, washing sways on a balcony, pigeons sit on the roof and a plastic bag crosses the forecourt
function paintLife(context, time) {
	const flicker = ['#8ab0e8', '#c8d8f0', '#6a88c0', '#e8e0c0'][Math.floor(time / 170) * 7 % 4],
		sway = Math.round(Math.sin(time / 700) * 1.5),
		bag = time % 12000,
		[screen, sill] = windowAt(0, 1),
		[washing, rail] = windowAt(3, 1),
		[x, y] = view.spot(washing - 6, rail + 14, wall - balcony - 1).map(Math.round);

	paintOn(context, front, screen + 18, screen + 34, sill + 8, sill + 30, fade(flicker, 0.7));
	line(context, view.spot(washing - 8, rail + 14, wall - balcony - 1), view.spot(washing + 60, rail + 14, wall - balcony - 1), '#3a3a3a');
	for (const [offset, wide, color] of [[3, 6, '#f0f0f0'], [12, 5, '#c02020'], [20, 8, '#4060c0']])
		rect(context, x + offset + sway, y - Math.round(offset / 5), wide, 8 + offset % 3, color);

	for (const [right, offset] of [[end + 66, 0], [end + 78, 900], [end + 176, 400]]) {
		const [roofX, roofY] = view.spot(right, roof, wall - 8).map(Math.round),
			bob = (time + offset) % 2100 < 250 ? 1 : 0;

		rect(context, roofX, roofY - 3, 4, 3, '#5a5a68');
		rect(context, roofX + 3, roofY - 5 + bob, 2, 2, '#4a4a58');
	}

	if (bag < 7000) {
		const puff = Math.floor(bag / 250) % 2;
		rect(context, Math.round(bag / 20), Math.round(190 - Math.abs(Math.sin(bag / 500)) * 8), 4 + puff, 4 - puff, fade('#f0f0f0', 0.85));
	}
}
