import { ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { area, boxFaces, camera, oval, paintBox, paintInFront, paintOn, paintShaded, paintShadows, shadeOn } from '../view.js';

//The hall is seen from beside its door, from a little above a man's head: the right wall with the door and the pizza boxes, the carpet
//and the left wall all run away to one point on the far wall with the photo. A place is given as for camera in view.js, and the
//furniture as boxes: the walls are 86 high, the door 64 and the table 24, against a man of 54.
const view = camera([118, 46], 70, 200),
	leftX = -42,
	rightX = 100,
	backZ = 222,
	nearZ = 60, //the walls are painted as far as this, behind the edges of the screen
	ceiling = 86,
	dado = 30,
	back = (right, up = 0) => view.spot(right, up, backZ),
	rightWall = (away, up = 0) => view.spot(rightX, up, away),
	leftWall = (away, up = 0) => view.spot(leftX, up, away),
	place = (right, away, up = 0) => view.spot(right, up, away).map(Math.round),
	floor = (...places) => places.flatMap(([right, away]) => place(right, away)),
	at = (right, away, dir) => ({ x: place(right, away)[0], y: place(right, away)[1], dir }),
	face = (context, from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color),
	lay = (context, left, right, up, far, near, color) => polygon(context, view.flat(left, right, up, far, near), color),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	door = [100, 132, 64], //from where to where along the right wall the door is, and how tall
	photo = [30, 74, 38, 68],
	carpet = [14, 62, 214, 104],
	table = { left: 28, right: 76, low: 22, high: 24, far: backZ, near: 204 },
	lamp = [6, 168, 73], //the foot of its shade
	//the pizza boxes along the right wall: how far away each stack starts and how many boxes it has, and the measures of a box
	stacks = [[192, 14], [178, 14], [164, 14], [150, 11]],
	box = { wide: 13, tall: 2 },
	stack = ([away, count]) => ({ left: rightX - 1 - box.wide, right: rightX - 1, high: count * box.tall, far: away + box.wide, near: away }),
	//nearest to the camera: the captain's army chest with a folded blanket and his helmet on it
	chest = { left: leftX, right: 2, high: 18, far: 124, near: 98 },
	blanket = { left: -37, right: -17, low: 18, high: 23, far: 120, near: 106 },
	helmet = [...place(-5, 109, 18), 14];

//Cpt. Vlada's hall: a carpet, a framed army photo and pizza boxes stacked with military precision
export default {
	name: 'rooms.vladaHall',
	music: 'indoors',
	background: paintBackground,
	walkArea: floor([-34, 200], [76, 200], [76, 146], [88, 146], [88, 128], [-34, 128]),
	scaling: view.scaling(116, 155),
	entries: {
		door: { ...at(86, 131, 'W'), sound: 'door' }
	},
	onEnter: async g => {
		g.actor('vlada').face(g.player);
		if (!g.flag('vladaFed'))
			await g.say('vlada', 'vladaHall.tastingServeItThenOut'); //The tasting. Serve it. Then out.
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'vladaHall.door',
			...area(rightWall, door[0], door[1], 0, door[2]),
			walkTo: at(86, 131, 'E'),
			look: g => g.say('vladaHall.doorOutThreeLocks'), //The door out. Three locks on this side too.
			exit: { room: 'vladaHouse', entry: 'hall' }
		},
		{
			id: 'photo',
			name: 'vladaHall.photo',
			...area(back, ...photo),
			look: g => g.say('vladaHall.framedArmyPhotoYoungVlada') //A framed army photo: a young Vlada and his unit, everybody at attention, even the tank.
		},
		{
			id: 'boxes',
			name: 'vladaHall.boxes',
			x: place(stack(stacks[0]).left, 205)[0],
			y: place(0, 192, 28)[1] - 2,
			width: place(rightX, 150)[0] - place(stack(stacks[0]).left, 205)[0],
			height: place(0, 150)[1] - place(0, 192, 28)[1] + 2,
			look: g => g.say('vladaHall.pizzaBoxesStackedWithMilitary') //Pizza boxes, stacked with military precision. The corners line up. Every one of them was free, I bet.
		},
		{
			id: 'carpet',
			name: 'vladaHall.carpet',
			polygon: view.flat(...carpet.slice(0, 2), 0, ...carpet.slice(2)).map(Math.round),
			look: g => g.say('vladaHall.carpetWithPatternOfStraight') //A carpet with a pattern of straight lines. Even the fringes are in step.
		},
		{
			//the chest stands in front of whoever walks behind it
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes(), paintBackground)
		}
	]
};

//the tasting: pizza and cola; a Pepsi can or anything less gets Marinel thrown out
export async function serve(g) {
	if (g.flag('vladaFed')) {
		await g.dialog('vlada');
		return;
	}

	if (!g.has('filledCan')) {
		await g.say('vlada', g.has('pepsi') ? 'vladaHall.pepsiCanPepsi' : 'vladaHall.emptyCanIsThisJoke'); //A Pepsi can. Pepsi is for civilians. Out! | An empty can. Is this a joke, civilian? Out!

		await g.goTo('vladaHouse', 'hall');
		return;
	}

	g.take('pizza');
	g.take('filledCan');
	await g.cutscene(async () => {
		const eating = g.narrate('vladaHall.cptVladaEatsInMilitary'); //Cpt. Vlada eats in military silence. Every slice stands at attention before it goes.
		for (let slice = 0; slice < 3; slice++) {
			for (const [pose, time] of [['presents', 700], ['bites', 500], ['chews', 600]]) {
				g.pose(pose, 'vlada');
				await g.wait(time);
			}
		}

		await eating;
		const drinking = g.narrate('vladaHall.heDrinksHePausesHe'); //He drinks. He pauses. He drinks again.
		for (const [pose, time] of [['pauses', 400], ['drinks', 1000], ['pauses', 1300], ['drinks', 1000], ['pauses', 700]]) {
			g.pose(pose, 'vlada');
			if (pose === 'drinks')
				g.sound('gulp');

			await g.wait(time);
		}

		await drinking;
		g.pose(null, 'vlada');
		await g.say('vlada', 'vladaHall.acceptableAtEaseSoldierAsk'); //...Acceptable. At ease, soldier. Ask.
	});
	g.setFlag('vladaFed');
	await g.dialog('vlada');
}

//Vlada does not know where Olda lives either, but knows that Andrew can only be reached through Ice
export async function vladaReports(g) {
	await g.say('vlada', [
		'vladaHall.negativeOldaMovedWithoutFiling', //Negative. Olda moved without filing a report.
		'vladaHall.andrewMightKnowButAndrew', //Andrew might know. But Andrew answers nobody. Not the bell, not the phone.
		'vladaHall.thereIsOnlyOneWay' //There is only one way to Andrew, soldier, and that is Ice. Ice is the way in.
	]);
	g.setFlag('vladaDone');
}

//the hint about the other editor of the pair, useful at any time; once the gold is left it is just a joke
export async function vladaOnUvula(g) {
	if (g.flag('goldLeft')) {
		await g.say('vlada', 'vladaHall.uvulaHasHisGold'); //Uvula has his gold, I hear. Next he'll melt the fillings out of his own teeth.
		return;
	}

	await g.say('vlada', [
		'vladaHall.uvulaMeltsEveryHonestPaycheque', //Uvula. Melts every honest paycheque into gold.
		'vladaHall.marketsAreWarfareSoldierWhen' //Markets are warfare, soldier. When the market retreats, you hold your position. Then the enemy breaks.
	]);
}

function paintBackground(context, width, height) {
	paintWalls(context, width, height);
	paintFloor(context);
	paintCastShadows(context, width, height);
	paintBack(context);
	paintLeft(context);
	paintDoor(context);
	paintBoxes(context);
	paintLamp(context);
	paintNear(context);
	finish(context, width, height, { light: '#fff0c8', shade: '#1c1820', tone: 0.18, vignette: 0.45, colors: 192 });
}

//The hall has no window: the lamp in its shade hangs in the middle and lights the far wall and the floor under it, while the
//ceiling and the walls by the camera fall into shadow. Striped paper over a dado on every wall, and skirting boards.
function paintWalls(context, width, height) {
	rect(context, 0, 0, width, height, '#2c2a22');
	paintShaded(context, [...leftWall(nearZ, ceiling), ...rightWall(nearZ, ceiling), ...back(rightX, ceiling), ...back(leftX, ceiling)],
		['#2e2a24', '#4a463a', '#6a6450'], 12);

	paintShaded(context, view.facing(leftX, rightX, dado, ceiling, backZ), ['#a49e80', '#c8c098', '#bcb48e'], 16);
	glow(context, ...place(lamp[0] + 20, backZ, 60), 60, 32, '#f8e8b8', 0.2, 16);
	for (let right = leftX + 4; right < rightX; right += 8)
		paintOn(context, back, right, right + 2, dado, ceiling, fade('#6a6a50', 0.25));

	paintShaded(context, view.facing(leftX, rightX, 0, dado, backZ), ['#948c6c', '#7a7458', '#625c46'], 12);
	paintOn(context, back, leftX, rightX, dado - 1.2, dado, '#c0b48a');
	paintOn(context, back, leftX, rightX, dado - 2.4, dado - 1.2, '#4a4434');
	paintOn(context, back, leftX, rightX, 0, 4, '#4a3a2a');
	paintOn(context, back, leftX, rightX, 3, 4, '#7a6040');
	shadeOn(context, leftWall, nearZ, backZ, dado, ceiling, ['#34322a', '#4a4838', '#7a7458', '#a49c7c'], 16, true);
	shadeOn(context, leftWall, nearZ, backZ, 0, dado, ['#262420', '#3a382c', '#5a5642', '#7a7256'], 16, true);
	shadeOn(context, rightWall, backZ, nearZ, dado, ceiling, ['#a49c7c', '#6a6650', '#3e3c30', '#34322a', '#34322a'], 16, true);
	shadeOn(context, rightWall, backZ, nearZ, 0, dado, ['#7a7256', '#4e4a3a', '#2c2a22', '#262420', '#262420'], 16, true);
	for (const wall of [leftWall, rightWall]) {
		for (let away = backZ - 6; away > 80; away -= 8)
			paintOn(context, wall, away, away + 2, dado, ceiling, fade('#4a4a38', 0.25));

		paintOn(context, wall, nearZ, backZ, dado - 1.2, dado, fade('#d0c49a', 0.5));
		paintOn(context, wall, nearZ, backZ, dado - 2.4, dado - 1.2, '#3a3428');
		paintOn(context, wall, nearZ, backZ, 0, 4, '#3a2c20');
		paintOn(context, wall, nearZ, backZ, 3, 4, fade('#9a7a50', 0.5));
	}
}

//the floor of boards, lit under the lamp and dark by the door, the carpet: straight lines and nothing else, with its fringes in step,
//and the mat at the door
function paintFloor(context) {
	const [left, right, far, near] = carpet;
	paintShaded(context, [...back(leftX), ...back(rightX), ...rightWall(nearZ), ...leftWall(nearZ)],
		['#8c7458', '#6a5440', '#46362a', '#2a201a', '#2a201a', '#2a201a'], 24);

	for (let board = leftX + 10; board < rightX; board += 12)
		track(context, [view.spot(board, 0, backZ), view.spot(board, 0, 86)], fade('#1a120c', 0.3), 1);

	paintShaded(context, view.flat(left, right, 0, far, near), ['#b4443a', '#8a2e2c', '#5e1e22', '#3e1418'], 16);
	for (const [from, color] of [[left + 2, '#f0c860'], [left + 9, '#e06050'], [(left + right) / 2 - 1.5, '#f0c860'], [right - 12, '#e06050'],
		[right - 5, '#f0c860']])
		lay(context, from, from + 3, 0, far, near, fade(color, 0.55));

	for (const away of [190, 160, 130])
		lay(context, left, right, 0, away + 1.6, away, fade('#f0c860', 0.4));

	for (let tuft = left; tuft <= right; tuft += 3) {
		lay(context, tuft, tuft + 1.2, 0, far + 3, far, '#f0e0b0');
		lay(context, tuft, tuft + 1.2, 0, near, near - 2.4, '#c8b890');
	}

	glow(context, ...place(lamp[0], lamp[1]), 76, 20, '#f8e0a0', 0.22, 16);
	lay(context, 78, 98, 0, 128, 104, '#5e4c30');
	lay(context, 80, 96, 0, 126, 106, '#7a6440');
	for (let bristle = 108; bristle < 126; bristle += 4)
		lay(context, 80, 96, 0, bristle + 1, bristle, fade('#2a1e10', 0.4));
}

//the shadows the lamp casts: of the table on the wall and the floor, of the photo, the medals and the uniform, of the boxes,
//and of the chest towards the camera
function paintCastShadows(context, width, height) {
	const near = stack(stacks[3]);
	paintShadows(context, width, height, [
		view.flat(table.left - 2, table.right + 4, 0, backZ, table.near - 5),
		view.facing(table.left + 2, table.right + 5, 0, table.low, backZ),
		view.facing(photo[0] + 2, photo[1] + 3, photo[2] - 3, photo[2], backZ),
		view.facing(3, 5, 36, 64, backZ),
		view.facing(3, 21, 36, 38, backZ),
		view.facing(-35, -31, 12, 66, backZ),
		view.flat(near.left - 4, rightX, 0, near.near, near.near - 9),
		view.along(rightX, 0, near.high - 6, near.near, near.near - 8),
		view.flat(chest.left, chest.right + 4, 0, chest.near, chest.near - 10)
	], '#140e10', 0.4);
}

//the far wall: the army photo under crossed sabres, medals in a case, the uniform on its hanger under the shelf with the cap, boots in
//a row under it, a flag, and the table with the telephone and a model tank
function paintBack(context) {
	const wall = (from, to, low, high, color) => paintOn(context, back, from, to, low, high, color),
		[left, right, low, high] = photo,
		colors = { top: '#3a3a3e', side: '#0c0c0e', front: '#1a1a1c' },
		olive = { top: '#8a9a5a', side: '#3a4a2a', front: '#5a6a3a' };

	track(context, [back(36, 82), back(68, 71)], '#d8d8e0', 1);
	track(context, [back(68, 82), back(36, 71)], '#d8d8e0', 1);
	wall(34, 38, 80, 83, '#e0c050');
	wall(66, 70, 80, 83, '#e0c050');
	wall(left, right, low, high, '#5a4a2a');
	wall(left, right, high - 1.2, high, '#b0a060');
	wall(left, right, low, low + 1.2, '#3a2e1a');
	wall(left + 4, right - 4, low + 4, high - 4, '#8a8a7a');
	wall(left + 4, right - 4, high - 12, high - 4, '#a8a898');
	wall(right - 18, right - 6, low + 12, low + 18, '#4a4a3a');
	wall(right - 16, right - 10, low + 18, low + 21, '#4a4a3a');
	wall(right - 10, right - 4, low + 19, low + 20.2, '#4a4a3a');
	wall(right - 19, right - 5, low + 10, low + 12, '#2a2a22');
	for (let man = left + 6; man < left + 24; man += 5) {
		wall(man, man + 3, low + 4, low + 14, '#4a4a3a');
		wall(man, man + 3, low + 14, low + 17, '#c8c0a8');
		wall(man - 1, man + 4, low + 17, low + 18.2, '#3a3a2a');
	}

	wall(left + 4, right - 4, high - 7, high - 4, fade('#ffffff', 0.2));
	wall(4, 22, 38, 66, '#3a2a1a');
	wall(4, 22, 64.8, 66, '#7a5a30');
	wall(6, 20, 40, 64, '#6a1a2a');
	for (const [across, up, ribbon] of [[8, 57, '#c02020'], [14.5, 57, '#2a4a9a'], [8, 46, '#e8e0c8'], [14.5, 46, '#2a7a2a']]) {
		wall(across, across + 3.4, up, up + 4.5, ribbon);
		ellipse(context, ...place(across + 1.7, backZ, up - 2), 2, 2, '#d0a830');
		rect(context, ...place(across + 0.6, backZ, up - 1), 1, 1, '#fff0a0');
	}

	//the shelf with the cap, and the uniform under it: the jacket with its buttons and belt over the trousers
	face(context, -37, -3, 69, 71, backZ - 8, '#9a7040');
	face(context, -37, -3, 69, 69.8, backZ - 8, '#5a3a1a');
	face(context, -29, -11, 71, 77, backZ - 6, '#5a6a3a');
	face(context, -29, -11, 71, 72.6, backZ - 6, '#1a1a1a');
	face(context, -31, -9, 71, 71.8, backZ - 10, '#1a1a1a');
	face(context, -21.2, -18.8, 73.6, 76, backZ - 6, '#e0c040');
	face(context, -28, -12, 10, 36, backZ - 2, '#4a5a2a');
	face(context, -20.6, -19.6, 10, 36, backZ - 2, '#38461e');
	face(context, -31, -9, 34, 66, backZ - 3, '#5a6a3a');
	face(context, -35, -31, 38, 64, backZ - 3, '#4a5830');
	face(context, -9, -5, 38, 64, backZ - 3, '#66763f');
	face(context, -31, -27, 34, 66, backZ - 3, '#3e4c28');
	face(context, -13, -9, 34, 66, backZ - 3, '#6e7e48');
	face(context, -31, -9, 60, 66, backZ - 3, '#6a7a44');
	face(context, -31, -9, 42, 44.4, backZ - 3, '#3a2a1a');
	face(context, -21.4, -18.6, 42, 44.4, backZ - 3, '#e0c040');
	for (const up of [56, 51, 46, 38])
		face(context, -20.7, -19.3, up, up + 1.5, backZ - 3, '#e0c040');

	track(context, [back(-20, 66), back(-20, 69)], '#c8c8c8', 1);
	for (const boot of [-37, -28, -19]) {
		paintBox(context, view, { left: boot, right: boot + 6, high: 13, far: backZ - 2, near: backZ - 8 }, colors);
		paintBox(context, view, { left: boot, right: boot + 6, high: 3.4, far: backZ - 8, near: backZ - 13 }, colors);
		face(context, boot + 4.6, boot + 6, 2, 12, backZ - 8, '#5a5a62');
	}

	//the flag on its pole in the corner
	face(context, 89, 90.4, 0, 78, backZ - 4, '#a8844a');
	face(context, 88.4, 91, 78, 80, backZ - 4, '#e0c050');
	face(context, 77, 89, 70, 76, backZ - 4, '#f0f0f0');
	face(context, 77, 89, 64, 70, backZ - 4, '#d02020');
	polygon(context, [...view.spot(89, 76, backZ - 4), ...view.spot(82, 70, backZ - 4), ...view.spot(89, 64, backZ - 4)], '#2a4a9a');
	face(context, 77, 79.4, 64, 76, backZ - 4, fade('#1c1820', 0.25));

	//the table as a box on its legs, the telephone with its handset, and the model tank
	for (const leg of [table.left + 2, table.right - 5]) {
		face(context, leg, leg + 3, 0, table.low, backZ - 2, '#2a1a0c');
		paintBox(context, view, { left: leg, right: leg + 3, high: table.low, far: table.near + 4, near: table.near + 1 },
			{ side: '#2a1a0c', front: '#3a2210' });
	}

	paintBox(context, view, { ...table, left: table.left + 1.5, right: table.right - 1.5, low: 17, near: table.near + 1.5 },
		{ side: '#3a2210', front: '#5a3a1c' });

	paintBox(context, view, table, { top: '#a07a48', side: '#3a2210', front: '#6a4422' });
	lay(context, table.left, table.right, table.high + 0.1, table.far, table.far - 5, fade('#fff0c8', 0.2));
	face(context, table.left, table.right, table.high - 0.7, table.high, table.near, '#c09a60');
	paintBox(context, view, { left: 34, right: 46, low: 24, high: 28.6, far: 217, near: 209 }, colors);
	paintBox(context, view, { left: 32.4, right: 47.6, low: 28.6, high: 31, far: 215, near: 212 }, { ...colors, top: '#5a5a5a' });
	ellipse(context, ...place(40, 209, 26.4), 2, 2, '#8a8a8a');
	paintBox(context, view, { left: 55, right: 71, low: 24, high: 27.6, far: 217, near: 209 }, olive);
	paintBox(context, view, { left: 59, right: 67, low: 27.6, high: 30.6, far: 216, near: 211 }, olive);
	face(context, 50, 59, 28.6, 29.8, 213, '#3a4a2a');
	face(context, 55, 71, 24, 25.2, 209, '#2a2a22');
}

//the left wall, seen at a sharp angle: a tall mirror in its frame and a rail of hooks
function paintLeft(context) {
	paintOn(context, leftWall, 150, 186, 32, 74, '#5a4a2a');
	paintOn(context, leftWall, 183, 186, 32, 74, '#9a7a48');
	shadeOn(context, leftWall, 153, 183, 35, 71, ['#8a98a4', '#c0ccd4', '#e8f0f0'], 8, true);
	paintOn(context, leftWall, 153, 161, 54, 71, fade('#ffffff', 0.3));
	paintOn(context, leftWall, 194, 218, 60, 62, '#5a3a1a');
	for (const hook of [198, 206, 214])
		paintOn(context, leftWall, hook, hook + 1.2, 56, 60, '#c8b070');
}

//the door in the right wall, by the camera: two panels, three locks, a chain, a handle and a spy hole
function paintDoor(context) {
	const [near, far, tall] = door,
		wall = (from, to, low, high, color) => paintOn(context, rightWall, from, to, low, high, color);

	wall(near - 3, far + 3, 0, tall + 3, '#2a1c12');
	wall(far + 2, far + 3, 0, tall + 3, '#7a6040');
	shadeOn(context, rightWall, far, near, 0, tall, ['#7a5632', '#5a3c22', '#42291a'], 8, true);
	for (const [low, high] of [[36, 59], [6, 30]]) {
		wall(near + 4, far - 10, low, high, fade('#1e0e04', 0.3));
		wall(near + 4, far - 10, high - 1.2, high, fade('#1e0e04', 0.4));
		wall(near + 4, far - 10, low, low + 1, fade('#f8c890', 0.2));
		wall(far - 11, far - 10, low, high, fade('#f8c890', 0.2));
	}

	for (const up of [48, 37, 20]) {
		wall(far - 7.5, far - 2, up, up + 5, '#b8a050');
		wall(far - 7.5, far - 2, up + 4, up + 5, '#f0e090');
		wall(far - 5.6, far - 4, up + 1.2, up + 3, '#2a2010');
	}

	wall(far - 9, far - 2.5, 30, 31.6, '#d8c070');
	wall(far - 9, far - 7.6, 28, 31.6, '#a89040');
	track(context, [rightWall(far - 3, 55), rightWall(far + 1, 53), rightWall(far + 4, 55)], '#a8a8a8', 1);
	ellipse(context, ...rightWall((near + far) / 2, 50).map(Math.round), 1, 2, '#c8c8d0');
	wall(near, near + 8, 0, tall, fade('#140e10', 0.3));
}

//the boxes along the right wall, corners in line, each with its red edge and green stamp, a slice of pizza printed on the lid of the top
//ones; over them the calendar and the clock
function paintBoxes(context) {
	const [clockX, clockY] = place(rightX, 196, 64),
		cardboard = { top: '#f4ecd8', side: '#e4dcc8', front: '#b4ac9c' };

	for (const each of stacks) {
		const { left, right, high, far, near } = stack(each);
		for (let low = 0; low < high; low += box.tall) {
			paintBox(context, view, { left, right, low, high: low + box.tall, far, near }, cardboard);
			polygon(context, view.along(left, low + box.tall - 0.7, low + box.tall, far, near), '#d03028');
			face(context, left, right, low + box.tall - 0.7, low + box.tall, near, '#901c1c');
			face(context, left + 4, left + 9, low + 0.3, low + 1.1, near, '#2a6a2a');
		}

		lay(context, left + 2.5, right - 2.5, high + 0.1, far - 2.5, near + 2.5, '#d03028');
		lay(context, left + 4, right - 4, high + 0.1, far - 4, near + 4, '#f4ecd8');
		lay(context, left + 5.5, right - 5.5, high + 0.1, far - 5.5, near + 5.5, '#2a7a2a');
		polygon(context, view.along(left, 0, high, far, near), fade('#1a1418', (near - 150) / -200 + 0.2));
	}

	paintOn(context, rightWall, 158, 174, 44, 70, '#f0e8d0');
	paintOn(context, rightWall, 158, 174, 65, 70, '#c02020');
	for (let row = 0; row < 4; row++)
		paintOn(context, rightWall, 160, 172, 47 + row * 4.4, 48.6 + row * 4.4, '#5a5a6a');

	ellipse(context, clockX, clockY, 5, 9, '#2a2a2a');
	ellipse(context, clockX, clockY, 4, 7, '#f0ece0');
}

//the lamp in its green enamel shade, its bulb, and the soft cone of its light
function paintLamp(context) {
	const [x, y] = place(...lamp),
		[floorX, floorY] = place(lamp[0], lamp[1]),
		top = place(lamp[0], lamp[1], ceiling)[1];

	polygon(context, [x - 13, y, x + 13, y, floorX + 80, floorY + 10, floorX - 80, floorY + 10], fade('#f8e8b0', 0.04));
	polygon(context, [x - 9, y, x + 9, y, floorX + 46, floorY + 10, floorX - 46, floorY + 10], fade('#f8e8b0', 0.04));
	rect(context, x - 1, top, 2, y - 11 - top, '#2a2a2a');
	paintShaded(context, [x - 7, y - 11, x + 7, y - 11, x + 13, y, x - 13, y], ['#4e5a36', '#7a8a50', '#5a6a3e', '#3a4428'], 8, true);
	rect(context, x - 5, y - 10, 2, 3, fade('#e8f0c0', 0.5));
	rect(context, x - 13, y, 26, 2, '#f0d070');
	glow(context, x, y + 4, 44, 26, '#f8f0c0', 0.4, 14);
	rect(context, x - 4, y + 2, 8, 3, '#fff8e0');
	rect(context, x - 3, y + 2, 6, 2, '#ffffff');
}

//nearest to the camera, in what light reaches the door: the army chest with its brass latches and stencilled bars, a folded blanket
//and the steel helmet on its lid
function paintNear(context) {
	const { left, right, high, far, near } = chest,
		[helmetX, helmetY, size] = helmet,
		dome = Array.from({ length: 13 }, (_, i) => [helmetX - Math.cos(i * Math.PI / 12) * size,
			helmetY - 2 - Math.sin(i * Math.PI / 12) * size * 0.78]);

	paintBox(context, view, chest, { top: '#7a8a50', front: '#4a5a2e' });
	paintShaded(context, view.flat(left, right, high, far, near), ['#8a9a5c', '#70804a', '#5a6a3c'], 8);
	paintShaded(context, view.facing(left, right, 0, high, near), ['#5a6a38', '#46562c', '#34422a'], 8);
	lay(context, left, right, high + 0.1, far, far - 2, fade('#f8f0c0', 0.3));
	face(context, left, right, high - 0.8, high, near, '#98a868');
	face(context, left, right, high - 5, high - 4.2, near, '#28341c');
	face(context, right - 1.4, right, 0, high, near, '#2a3418');
	for (const latch of [left + 9, right - 12]) {
		face(context, latch, latch + 3, high - 8, high - 2, near, '#b8a050');
		face(context, latch, latch + 3, high - 3, high - 2, near, '#f0e090');
		face(context, latch + 1, latch + 2, high - 7, high - 5.4, near, '#2a2010');
	}

	for (const [bar, wide] of [[-27, 4], [-21.6, 1.6], [-18.6, 4], [-13.2, 1.6]])
		face(context, bar, bar + wide, 4, 9, near, '#d8d8c0');

	paintBox(context, view, blanket, { top: '#9a9a8e', side: '#4a4a44', front: '#6e6e64' });
	face(context, blanket.left, blanket.right, 20, 21, blanket.near, '#3e3e3a');
	lay(context, blanket.left + 3, blanket.left + 6, blanket.high + 0.1, blanket.far, blanket.near, '#5e5e56');
	lay(context, blanket.right - 6, blanket.right - 3, blanket.high + 0.1, blanket.far, blanket.near, '#5e5e56');
	polygon(context, oval(helmetX + 2, helmetY, size + 4, 3), fade('#140e10', 0.4));
	ellipse(context, helmetX, helmetY - 1, size + 2, 3, '#34422a');
	polygon(context, dome.flat(), '#56683a');
	ellipse(context, helmetX + 3, helmetY - 9, 7, 4, '#6e8048');
	ellipse(context, helmetX + 5, helmetY - 10, 3, 1, '#b0c088');
	rect(context, helmetX - size, helmetY - 3, size * 2, 1, '#2a3418');
}

//what stands in front of the figures: the chest with the blanket and the helmet
function nearShapes() {
	const [helmetX, helmetY, size] = helmet;
	return [...faces(chest), ...faces(blanket), oval(helmetX, helmetY - 5, size + 3, size * 0.78 + 1)];
}

//the clock ticks, the top box still steams, a fly circles it and the telephone's lamp blinks
function paintLife(context, time) {
	const [x, y] = place(rightX, 196, 64),
		hand = time / 60000 * Math.PI * 2,
		top = stack(stacks[3]),
		[stackX, stackY] = place((top.left + top.right) / 2, top.near + 6, top.high);

	track(context, [[x, y], [x + Math.sin(hand) * 3, y - Math.cos(hand) * 6]], '#c02020', 1);
	track(context, [[x, y], [x + 2, y - 3]], '#1a1a1a', 1);
	for (let puff = 0; puff < 3; puff++) {
		const age = (time / 2400 + puff / 3) % 1;
		ellipse(context, stackX + Math.sin(age * 6 + puff) * 3, stackY - 4 - age * 22, 2 + age * 3, 2 + age * 2, fade('#f0f0f0', 0.3 * (1 - age)));
	}

	rect(context, Math.round(stackX - 4 + Math.cos(time / 260) * 10), Math.round(stackY - 12 + Math.sin(time / 190) * 6), 1, 1, '#1a1a1a');
	if (Math.floor(time / 900) % 2)
		rect(context, ...place(44, 209, 26.4), 1, 1, '#f03030');
}
