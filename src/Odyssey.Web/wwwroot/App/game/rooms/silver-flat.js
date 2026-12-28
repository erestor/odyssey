import { clamp, createCanvas } from '../../engine/canvas.js';
import { ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { area, boxFaces, camera, outline, oval, paintBox, paintInFront, paintOn, paintShaded, paintShadows, shadeOn } from '../view.js';

//The flat is seen from a corner by a camera turned to the right: the wall with the door, the TV, the 486 and the sofa runs away to
//the left of the corner, the one with the Sierra shelf and the bookcase towards the camera on its right. A place in the room is given
//as for camera in view.js, and the furniture as boxes.
const view = camera([160, 44], 70, 260, 0.42),
	backZ = 221, //how far away the long wall is
	rightX = 143, //and how far to the right the short one
	ceiling = 84,
	back = (right, up = 0) => view.spot(right, up, backZ),
	side = (away, up = 0) => view.spot(rightX, up, away),
	shelfFace = (away, up = 0) => view.spot(rightX - 9, up, away),
	floor = (...places) => places.flatMap(([right, away]) => view.spot(right, 0, away).map(Math.round)),
	door = [-24, 4, 60],
	stand = { left: 12, right: 40, high: 17, far: backZ, near: 205 },
	tv = { left: 14, right: 38, low: 17, high: 38, far: 219, near: 206 },
	desk = { left: 46, right: 84, low: 22, high: 24, far: backZ, near: 199 },
	monitor = { left: 52, right: 72, low: 24, high: 41, far: 217, near: 206 },
	tower = { left: 72, right: 81, high: 18, far: 216, near: 203 },
	sofa = { left: 90, right: 141, high: 11, far: backZ, near: 195 },
	table = { left: 92, right: 122, low: 11, high: 13, far: 181, near: 163 },
	sierra = { left: rightX - 9, right: rightX, low: 28, high: 66, far: 208, near: 170 },
	bookcase = { left: rightX - 10, right: rightX, high: 62, far: 160, near: 110 },
	carton = { left: -4, right: 22, high: 18, far: 146, near: 124 },
	//the boxes of games that stick out of the carton
	packed = Array.from({ length: 5 }, (_, box) => {
		const left = carton.left + 1.5 + box * 4.8;
		return { left, right: left + 4.2, top: 23 + box * 7 % 5, away: carton.near + 5 + box % 2 * 8 };
	}),
	magazines = { left: 27, right: 44, high: 6, far: 141, near: 124 },
	joystick = { left: 31, right: 40, low: magazines.high, high: 8.4, far: 136, near: 128 },
	stick = [34.8, 36.2, joystick.high, 14, 132],
	ball = view.spot(35.5, 15, 132).map(Math.round),
	games = [['#c03030', '#3060c0'], ['#30a050', '#c0a030']], //the colours of the boxes on the Sierra shelf and in the bookcase
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	tableFoot = Math.round(view.spot(table.right, 0, table.near)[1]),
	swingTime = 400,
	shutsAt = 1300, //when the door starts to shut again
	//the Sierra shelf creaks round, lets go and lands on Marinel, at the times of the sound, and the dust settles
	letsGoAt = 850,
	landsAt = 1050,
	dustTime = 1400;

//when the door was last opened for Ted; only the picture depends on it, so it is not kept in the saved game
let doorOpened = -Infinity;

//when the nail of the Sierra shelf came out, the same
let nailOut = -Infinity;

//the Sierra shelf alone, painted once it is needed
let shelfPicture = null;

//Silver's flat, where Ted finds the Sierra shelf and the great flame war of the time breaks out
export default {
	name: 'rooms.silverFlat',
	music: 'indoors',
	background: paintBackground,
	walkArea: floor([-22, 197], [86, 193], [86, 157], [125, 157], [125, 188], [132, 188], [132, 166], [126, 164], [126, 100], [100, 92], [44, 126],
		[26, 152], [-20, 170]),
	scaling: { top: 116, topScale: 1.05, bottom: 199, bottomScale: 1.55 },
	entries: {
		door: { x: 34, y: 150, dir: 'S', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (!g.flag('tedComing') || g.flag('knowsDolphine'))
			return;

		const ted = g.actor('ted');
		ted.room = 'silverFlat';
		ted.x = 60;
		ted.y = 158;
		if (!firstVisit)
			return;

		await g.cutscene(async () => {
			await g.say('silver', 'silverFlat.newGamesIHaveNo'); //New games? I have no new games. And I know nothing, before you ask.
			await g.walk(224, 133, 'ted');
			ted.face('N');
			await g.say('ted', 'silverFlat.whereIsLucasArtsNothing'); //Where is the LucasArts? Nothing but Sierra! King's Quest, Space Quest, Leisure Suit Larry...
			await g.say('ted', 'silverFlat.youCanDieInSierra'); //You can die in Sierra games!
			await g.say('silver', 'silverFlat.atLeastYouCanDie'); //At least you can die!
		});
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'silverFlat.door',
			...area(back, door[0], door[1], 0, door[2]),
			walkTo: { x: 30, y: 148, dir: 'N' },
			exit: { room: 'silverBlock', entry: 'door' }
		},
		{
			id: 'stairwell',
			baseline: 2,
			visible: g => doorOpen(g.time) > 0,
			draw: paintStairwell
		},
		{
			//the door swings out to the stairs and shuts behind Ted, in front of him as seen from the room
			id: 'doorLeaf',
			baseline: g => g.time - doorOpened < shutsAt ? 3 : g.actor('ted').y + 1,
			visible: g => doorOpen(g.time) > 0,
			draw: paintDoorLeaf
		},
		{
			id: 'sierraShelf',
			name: 'silverFlat.sierraShelf',
			...area(shelfFace, sierra.near, sierra.far, sierra.low, sierra.high),
			walkTo: { x: 211, y: 128, dir: 'N' },
			look: g => g.say([
				'silverFlat.kingsQuestSpaceQuestPolice', //King's Quest, Space Quest, Police Quest, Leisure Suit Larry. The scandal of the year, apparently.
				'silverFlat.allOfItOnShelf' //All of it on a shelf that hangs on one nail.
			]),
			interact: takeSierraGame
		},
		{
			//the corner without the shelf and its shadow
			id: 'bareWall',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1,
			visible: g => g.flag('shelfFell') || shelfFalling(g),
			picture: (context, width, height) => paintInFront(context, width, height, [[196, 36, 244, 36, 244, 112, 196, 112]],
				(...picture) => paintBackground(...picture, true))
		},
		{
			//in front of Marinel, whom it lands on
			id: 'fallingShelf',
			baseline: 131,
			visible: shelfFalling,
			draw: paintFallingShelf
		},
		{
			id: 'dust',
			baseline: 133,
			draw: paintDust
		},
		{
			id: 'fallenShelf',
			x: 196,
			y: 40,
			width: 60,
			height: 100,
			baseline: 132,
			visible: g => g.flag('shelfFell'),
			draw: paintFallenShelf
		},
		{
			id: 'shelves',
			name: 'silverFlat.shelves',
			...area(shelfFace, bookcase.near, bookcase.far, 0, bookcase.high),
			walkTo: { x: 240, y: 151, dir: 'E' },
			look: g => g.say('silverFlat.boxesAndBoxesOfGames') //Boxes and boxes of games. Not one of them new, he says.
		},
		{
			id: 'computer',
			name: 'silverFlat.computer',
			...area((right, up) => view.spot(right, up, monitor.near), monitor.left, monitor.right, monitor.low, monitor.high),
			walkTo: { x: 138, y: 140, dir: 'N' },
			look: g => g.say('silverFlat.486WithTurboButtonTurbo') //A 486 with a turbo button. The turbo light is on. Of course it is.
		},
		{
			id: 'sofa',
			name: 'silverFlat.sofa',
			...area((right, up) => view.spot(right, up, sofa.near), sofa.left, sofa.right, 0, 26),
			walkTo: { x: 166, y: 139, dir: 'E' },
			look: g => g.say('silverFlat.sofaThatHasSeenLot') //A sofa that has seen a lot of long nights.
		},
		{
			id: 'tv',
			name: 'silverFlat.tv',
			...area((right, up) => view.spot(right, up, tv.near), tv.left, tv.right, tv.low, tv.high),
			walkTo: { x: 86, y: 147, dir: 'N' },
			look: g => g.say('silverFlat.tvWithSegaPlugged') //A TV with a Sega plugged in. Ted pretends not to see it.
		},
		{
			//the low table stands in front of Silver on his sofa and of whoever walks behind it; its front edge rises to the right, so
			//its right corner counts, or it would hide who passes in front of that end
			id: 'table',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: tableFoot,
			picture: (context, width, height) => paintInFront(context, width, height, tableShapes(), paintBackground)
		},
		{
			//the carton of games and the magazines nearest to the camera stand in front of everybody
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

//Silver warns Marinel about the shelf the first time. The second time it falls on him, and the quarrel gets its last word
async function takeSierraGame(g) {
	if (!g.flag('warnedShelf')) {
		g.setFlag('warnedShelf');
		await g.say('silver', 'silverFlat.handsOffThatShelfHangs'); //Hands off! That shelf hangs on one nail. It'll kill somebody one day.
		await g.say('silverFlat.shelfThatKillsPeopleHow'); //A shelf that kills people. How very Sierra.
		return;
	}

	const ted = g.actor('ted'),
		tedHere = ted.room === 'silverFlat';

	await g.cutscene(async () => {
		if (tedHere) {
			await g.walk(246, 152, 'ted');
			ted.face('W');
		}

		g.face('N');
		await g.say('silverFlat.justOneBoxWhatCould'); //Just one box. What could happen?
		g.pose('takesDown');
		await g.wait(500);
		g.sound('shelfFalls');
		nailOut = g.time;
		const caption = g.narrate('silverFlat.boxComesOutSoDoes'); //The box comes out. So does the nail.
		await g.wait(300);
		g.pose('falling');
		await g.wait(landsAt - 300);
		g.player.visible = false;
		g.pose(null);
		g.setFlag('shelfFell');
		g.face('E', 'silver');
		await g.wait(dustTime);
		await caption;
		if (tedHere)
			await g.say('ted', 'silverFlat.youSeeOneWrongClick'); //You see? One wrong click and you're dead! Sierra!

		await g.say('silver', 'silverFlat.heShouldHaveSavedFirst'); //He should have saved first.
		await g.gameOver('silverFlat.killedByFortyOneSierra'); //Killed by forty-one Sierra games. In a LucasArts game this would never have happened.
	});
}

//Ted goes to the door and out to the stairs, and the door shuts behind him
export async function leaveFlat(g, ted) {
	const [x, y] = view.spot(-10, 0, backZ + 16).map(Math.round);
	await g.walk(30, 148, 'ted');
	ted.face('N');
	doorOpened = g.time;
	g.sound('door');
	await g.wait(swingTime);
	ted.walk([{ x, y }]); //not g.walk, as the stairs are outside the walk area
	await g.wait(shutsAt);
}

//how far the door is open (0-1)
function doorOpen(time) {
	const since = time - doorOpened;
	return clamp(Math.min(since, shutsAt + swingTime - since) / swingTime, 0, 1);
}

//the wall of the stairwell under its light, with the painted dado and the floor before the door
function paintStairwell(context) {
	const wall = (right, up = 0) => view.spot(right, up, backZ + 60),
		opening = outline(back, door[0], door[1], 0, door[2]);

	context.save();
	context.beginPath();
	for (let i = 0; i < opening.length; i += 2)
		context.lineTo(opening[i], opening[i + 1]);

	context.clip();
	shadeOn(context, wall, -60, 40, 0, 90, ['#b8a878', '#948660', '#7a6e50'], 10);
	shadeOn(context, wall, -60, 40, 0, 34, ['#6a7a5c', '#4e5c46'], 6);
	paintOn(context, wall, -60, 40, 34, 35.4, '#3a4434');
	polygon(context, view.flat(-60, 40, 0, backZ + 60, backZ), '#6e6452');
	polygon(context, view.flat(-60, 40, 0, backZ + 12, backZ), '#544a3c');
	context.restore();
}

//the leaf of the door on its hinges at the side of the TV, narrower the more it is open
function paintDoorLeaf(context, time) {
	const angle = doorOpen(time) * 1.4,
		leaf = (right, up = 0) => view.spot(door[1] - (door[1] - right) * Math.cos(angle), up, backZ + (door[1] - right) * Math.sin(angle));

	paintOn(context, leaf, door[0], door[1], 0, door[2], '#4a3422');
	paintOn(context, leaf, door[0] + 4, door[1] - 4, 32, 55, '#3e2b1c');
	paintOn(context, leaf, door[0] + 4, door[1] - 4, 4, 26, '#3e2b1c');
	paintOn(context, leaf, door[0] + 2, door[0] + 4, 27, 30, '#a08040');
}

//the low table with its legs, and the carton with the boxes that stick out of it beside the pile of magazines, as shapes
function tableShapes() {
	return [...faces(table), ...tableLegs().flatMap(faces)];
}

function nearShapes() {
	return [...faces(carton), ...packed.map(({ left, right, top, away }) => view.facing(left, right, 12, top, away)),
		...faces(magazines), ...faces(joystick), view.facing(...stick), oval(...ball, 2, 2)];
}

function tableLegs() {
	return [[table.left, table.near], [table.right - 2, table.near], [table.right - 2, table.far - 2]]
		.map(([left, near]) => ({ left, right: left + 2, high: table.low, far: near + 2, near }));
}

function shelfFalling(g) {
	return g.time >= nailOut && g.time < nailOut + landsAt + dustTime && !g.flag('shelfFell');
}

//the shelf hangs by its last corner, swings round it and comes down with everything on it, while the nail flies off
function paintFallingShelf(context, time) {
	const since = time - nailOut,
		[pivotX, pivotY] = shelfFace(sierra.near, sierra.high).map(Math.round),
		creak = Math.min(1, since / letsGoAt),
		drop = clamp((since - letsGoAt) / (landsAt - letsGoAt), 0, 1),
		angle = -0.5 * creak * creak - drop * 0.5 + Math.sin(since / 28) * 0.02,
		[nailX, nailY] = side(189, 70);

	if (!shelfPicture) {
		shelfPicture = createCanvas(320, 200);
		const picture = shelfPicture.getContext('2d');
		paintBox(picture, view, sierra, { top: '#7a5230', side: '#5a3a20', front: '#3a2410' });
		paintGames(picture, sierra, sierra.low, sierra.high, 4, games[0]);
	}

	context.save();
	context.imageSmoothingEnabled = false;
	context.translate(pivotX - 34 * drop, pivotY + 34 * drop * drop);
	context.rotate(angle);
	context.drawImage(shelfPicture, -pivotX, -pivotY);
	context.restore();

	rect(context, nailX, nailY, 2, 2, '#2a2a1a');
	rect(context, Math.round(nailX - since * 0.09), Math.round(nailY - 14 * Math.sin(since / 130) + (since / 60) ** 2 * 0.5), 3, 1, '#e8e8e8');

	//the first boxes slide off it on the way
	for (let box = 0; box < 6; box++) {
		const fall = (since - 350 - box * 90) / 420;
		if (fall < 0 || fall > 1)
			continue;

		const boxX = Math.round(pivotX - 34 + box * 5 - fall * 8),
			boxY = Math.round(pivotY + 20 + fall * fall * 66);

		rect(context, boxX, boxY, 9, 6, '#1a1a1a');
		rect(context, boxX, boxY, 8, 5, games[0][box % 2]);
	}
}

function paintDust(context, time) {
	const since = time - nailOut - landsAt;
	if (since < 0 || since > dustTime)
		return;

	const [x, y] = view.spot(128, 0, 184),
		way = 1 - (1 - since / dustTime) ** 3;

	for (let puff = 0; puff < 14; puff++) {
		const aside = Math.cos(puff * 2.4) * (14 + puff % 4 * 10);
		ellipse(context, Math.round(x + 14 + aside * way), Math.round(y - (4 + puff % 5 * 5) * way), 4 + way * 9, 3 + way * 6, fade('#c8bc98', 0.5 * (1 - way)));
	}
}

//the hole of the nail in the bare wall, and the shelf with its boxes on the floor, with Marinel's shoes sticking out
function paintFallenShelf(context) {
	const random = seeded(4),
		[nailX, nailY] = side(189, 70).map(Math.round),
		[x, y] = view.spot(128, 0, 184).map(Math.round);

	rect(context, nailX, nailY, 2, 2, '#2a2a1a');
	rect(context, x - 14, y + 1, 7, 3, '#402818');
	rect(context, x - 14, y + 5, 7, 3, '#402818');
	for (let box = 0; box < 34; box++) {
		const boxX = x - 8 + Math.floor(random() * 40),
			boxY = y + 4 - Math.floor(random() * 22 * (1 - Math.abs(boxX - x - 12) / 26));

		rect(context, boxX, boxY, 9, 6, '#1a1a1a');
		rect(context, boxX, boxY, 8, 5, games[0][box % 2]);
		rect(context, boxX + 1, boxY + 1, 4, 1, '#e8e0d0');
	}

	polygon(context, [x - 6, y + 2, x + 34, y - 16, x + 38, y - 12, x - 2, y + 7], '#5a3a20');
}

//night: the lamp hanging in the middle of the room lights the corner, the rug and the low table, and the walls fall off into the
//dark towards the door and the near end of the bookcase; the TV and the 486 add their cold light. Shadows fall away from the lamp
function paintBackground(context, width, height, fallen = false) {
	rect(context, 0, 0, width, height, '#24281c');
	paintShaded(context, [0, 0, width, 0, ...side(60, ceiling), ...back(rightX, ceiling), ...back(-60, ceiling)], ['#14160e', '#24281c', '#3a402c'], 10);
	paintShaded(context, view.facing(-60, rightX, 0, ceiling, backZ), ['#2e3626', '#46523a', '#6a7a50', '#86965e', '#7a8a58'], 16, true);
	paintShaded(context, view.along(rightX, 0, ceiling, backZ, 60), ['#7a8a5a', '#5e6c46', '#3a4430'], 12, true);
	paintShaded(context, [...back(-60), ...back(rightX), ...side(60), width, height, 0, height], ['#4a3420', '#7a5634', '#6a4a2c', '#2a1c10'], 16);
	paintWalls(context);
	paintFloor(context, height);
	paintCast(context, width, height, fallen);
	paintHangings(context);
	paintLeft(context);
	paintShelves(context, fallen);
	paintTable(context);
	paintNear(context);
	paintGlows(context, width, height);
	finish(context, width, height, { light: '#fff0c8', shade: '#14160e', tone: 0.18, vignette: 0.45, colors: 192 });
}

//striped paper down the long wall, a picture rail and skirting on both; the paper darkens up towards the ceiling, away from the lamp,
//and the lamp lights the corner round it
function paintWalls(context) {
	const [cornerX, cornerY] = back(rightX, ceiling).map(Math.round),
		walls = [(low, high, color) => polygon(context, view.facing(-60, rightX, low, high, backZ), color),
			(low, high, color) => polygon(context, view.along(rightX, low, high, backZ, 60), color)];

	glow(context, 176, 62, 110, 70, '#f8e0a0', 0.2, 16);
	for (let right = -56; right < rightX; right += 8)
		polygon(context, view.facing(right, right + 1.6, 3, 74, backZ), fade('#28301e', 0.18));

	for (const wall of walls) {
		for (let band = 0; band < 4; band++)
			wall(60 + band * 5, ceiling, fade('#10140c', 0.1));

		wall(74, 76, '#4a3c26');
		wall(74, 74.6, '#8a7448');
		wall(0, 3.4, '#4a3018');
		wall(2.8, 3.4, '#9a6a3a');
	}

	rect(context, cornerX - 1, cornerY, 1, 84, fade('#1a2012', 0.35));
	rect(context, cornerX, cornerY, 1, 84, fade('#fff0c0', 0.15));
}

//floor boards that run with the short wall, and a worn rug, lit in a pool under the lamp
function paintFloor(context, height) {
	const vanish = view.spot(0, 70, 1e6),
		rug = inset => view.flat(60 + inset, 134 - inset, 0, 192 - inset, 130 + inset);

	for (let right = -330; right < rightX; right += 11) {
		const [x, y] = back(right),
			reach = (height - vanish[1]) / (y - vanish[1]);

		track(context, [[x, y], [vanish[0] + (x - vanish[0]) * reach, height]], fade('#2a1808', 0.25), 1);
	}

	polygon(context, rug(0), '#6a2e2e');
	polygon(context, rug(3), '#8a4636');
	polygon(context, rug(12), '#c89a58');
	polygon(context, rug(16), fade('#8a4636', 0.5));
	track(context, [view.spot(60, 0, 192), view.spot(134, 0, 192)], fade('#d8a070', 0.4), 1);
	glow(context, 158, 148, 100, 30, '#f8d890', 0.3, 16);
}

//the lamp throws the shadows of what stands by the walls and in the room away from it across the floor and up the walls
function paintCast(context, width, height, fallen) {
	paintShadows(context, width, height, [
		view.flat(stand.left - 4, stand.right, 0, stand.near, stand.near - 4),
		view.flat(desk.left - 3, desk.right, 0, desk.near, desk.near - 5),
		view.flat(sofa.left - 2, rightX, 0, sofa.near, sofa.near - 5),
		view.flat(table.left - 2, table.right + 4, 0, table.far + 5, table.near + 2),
		view.flat(bookcase.left - 5, bookcase.left, 0, bookcase.far + 3, bookcase.near - 6),
		...fallen ? [] : [view.along(rightX, sierra.low - 8, sierra.high - 4, sierra.far + 6, sierra.near)],
		view.facing(94, 134, 38, 68, backZ),
		view.facing(14, 30, 42, 64, backZ),
		view.facing(door[0] - 6, door[0] - 2, 0, door[2], backZ),
		view.flat(carton.left - 10, carton.left, 0, carton.far, carton.near - 6),
		view.flat(magazines.left - 5, magazines.left, 0, magazines.far, magazines.near - 4)
	], '#0c0e08', 0.38);
}

//the things a reviewer hangs up: a poster, a clock, a calendar; and the lamp itself, its shade lit from inside
function paintHangings(context) {
	const hang = (from, to, low, high, color) => polygon(context, view.facing(from, to, low, high, backZ), color),
		[clockX, clockY] = back(62, 60).map(Math.round),
		[lampX, lampY] = view.spot(70, 56, 150).map(Math.round);

	hang(98, 132, 40, 70, '#1a1a2a');
	hang(99.5, 130.5, 41.5, 68.5, '#2a3a6a');
	hang(104, 126, 46, 61, '#e0c040');
	hang(108, 122, 50, 57, '#c03030');
	hang(102, 128, 64, 66.5, '#e8e0d0');
	hang(99.5, 130.5, 68, 68.5, fade('#fff0c8', 0.3));
	ellipse(context, clockX, clockY, 7, 8, '#3a2a1a');
	ellipse(context, clockX, clockY, 5, 6, '#e0dcc8');
	hang(18, 32, 44, 66, '#d8d0c0');
	hang(18, 32, 61, 66, '#b01c1c');
	for (let row = 46; row < 59; row += 3.2)
		hang(19.5, 30.5, row, row + 1.1, '#7a7a7a');

	glow(context, lampX, lampY - 4, 64, 44, '#f8e8a0', 0.35, 16);
	rect(context, lampX, 0, 1, lampY - 12, '#1a1a14');
	polygon(context, [lampX - 11, lampY, lampX - 5, lampY - 12, lampX + 6, lampY - 12, lampX + 12, lampY], '#b88a48');
	polygon(context, [lampX - 3, lampY, lampX, lampY - 12, lampX + 6, lampY - 12, lampX + 12, lampY], '#e0b868');
	rect(context, lampX - 11, lampY, 23, 2, '#fff4c0');
	rect(context, lampX - 5, lampY + 2, 11, 1, '#fffae0');
}

//along the long wall: the door with a coat beside it, the TV on its stand with the Sega, the desk with the 486 and its tower,
//and the sofa with its cushions and blanket
function paintLeft(context) {
	const on = (from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color);

	on(door[0] - 2, door[1] + 2, 0, door[2] + 2, backZ, '#4a3018');
	on(door[0], door[1], 0, door[2], backZ, '#6a4a2a');
	on(door[0] + 4, door[1] - 4, 32, 55, backZ, '#5c3e22');
	on(door[0] + 4, door[1] - 4, 4, 26, backZ, '#5c3e22');
	on(door[0] + 2, door[0] + 4, 27, 30, backZ, '#c8a848');
	on(7, 12, 50, 52, backZ, '#3a2a1a');
	on(7.5, 11.5, 26, 50, backZ, '#3a4a6a');
	on(7.5, 8.5, 26, 50, backZ, '#56688a');

	paintBox(context, view, stand, { top: '#6a5438', side: '#2e2216', front: '#4a3a2a' });
	on(stand.left + 2, stand.right - 2, 3, 14, stand.near, '#3a2c1e');
	on(stand.left + 5, stand.right - 5, 5, 9, stand.near, '#1a1a1a');
	paintBox(context, view, tv, { top: '#3a3a3a', side: '#161616', front: '#2a2a2a' });
	on(tv.left + 2.5, tv.right - 4, 20.5, 35.5, tv.near, '#3a5a8a');
	on(tv.right - 3, tv.right - 1.4, 30, 34, tv.near, '#5a5a5a');
	on(tv.right - 3, tv.right - 1.4, 24, 28, tv.near, '#5a5a5a');
	track(context, [view.spot(26, tv.high, 212), view.spot(20, 52, 212)], '#8a8a8a', 1);
	track(context, [view.spot(26, tv.high, 212), view.spot(32, 52, 212)], '#8a8a8a', 1);
	track(context, [view.spot(34, 0, stand.near), view.spot(37, 0, 197), view.spot(28, 0, 195)], '#141410', 1);
	paintBox(context, view, { left: 18, right: 30, high: 3, far: 200, near: 191 }, { top: '#2e2e2c', front: '#161614' });
	on(26, 28, 1, 2, 191, '#c02020');

	on(desk.left + 2, desk.right - 2, 0, desk.low, backZ - 1, '#1e1810');
	paintBox(context, view, { ...desk, low: 0, high: desk.low, right: desk.left + 2 }, { side: '#3a2410', front: '#4a3018' });
	paintBox(context, view, tower, { top: '#d8d0c0', side: '#a8a090', front: '#c8c0b0' });
	on(tower.left + 1.5, tower.right - 1.5, 11, 14, tower.near, '#3a3a3a');
	on(tower.left + 1.5, tower.right - 1.5, 7.5, 8.5, tower.near, '#8a8478');
	paintBox(context, view, { ...desk, low: 0, high: desk.low, left: desk.right - 2 }, { side: '#3a2410', front: '#4a3018' });
	paintBox(context, view, desk, { top: '#7a5230', side: '#4a3018', front: '#5a3a20' });
	paintBox(context, view, monitor, { top: '#e0d8c8', side: '#a8a090', front: '#c8c0b0' });
	on(monitor.left + 2, monitor.right - 2, 27, 39, monitor.near, '#204060');
	on(monitor.left + 4, monitor.left + 11, 30, 36, monitor.near, '#40a060');
	on(monitor.left + 11, monitor.left + 15, 29, 33, monitor.near, '#e0c040');
	paintBox(context, view, { left: monitor.left, right: monitor.right, low: 24, high: 25, far: 204, near: 200 }, { top: '#c8c0b0', front: '#8a8478' });
	paintBox(context, view, { left: 76, right: 79, low: 24, high: 28, far: 206, near: 203 }, { top: '#d0d0d0', side: '#a8a8a8', front: '#f0f0f0' });

	paintBox(context, view, { ...sofa, low: sofa.high, high: 31, near: 214 }, { top: '#8a4a4a', side: '#4a1c1c', front: '#7a3a3a' });
	on(98, 108, 13, 23, 214, '#e0c040');
	on(98, 108, 21.6, 23, 214, '#f0d868');
	on(121, 134, 11, 25, 214, '#3a5a8a');
	paintBox(context, view, sofa, { top: '#8a4a4a', side: '#4a1c1c', front: '#6a2e2e' });
	on(121, 134, 3, 11, sofa.near, '#3a5a8a');
	on(121, 134, 6, 7, sofa.near, '#e8e0d0');
	polygon(context, view.flat(121, 134, 11.1, 214, sofa.near), '#4a6a9a');
	on(115, 116, 0, 11, sofa.near, '#4a1c1c');
	on(sofa.left, sofa.right, 0, 1.5, sofa.near, '#2a1010');
	for (const left of [sofa.left, sofa.right - 6])
		paintBox(context, view, { ...sofa, left, right: left + 6, high: 18 }, { top: '#8a4a4a', side: '#4a1c1c', front: '#5a2424' });
}

//the boxes of games in what stands or hangs along the short wall: so many rows of them between two heights, in the two colours
function paintGames(context, { left, far, near }, low, high, rows, [colour, other]) {
	const on = (from, to, bottom, top, color) => polygon(context, view.along(left, bottom, top, to, from), color),
		tall = (high - low) / rows,
		wide = (far - near - 2) / 6;

	on(near, far, low, high, '#2e1c0e');
	for (let row = 0; row < rows; row++) {
		const board = low + row * tall;
		on(near, far, board, board + 1, '#7a5230');
		for (let box = 0; box < 6; box++) {
			const from = near + 1.2 + box * wide,
				top = board + tall - 1.4 - (box * 5 + row * 3) % 4 * 0.5;

			on(from, from + wide * 0.86, board + 1, top, box % 2 ? colour : other);
			on(from, from + wide * 0.86, board + tall * 0.5, board + tall * 0.62, '#e8e0d0');
			on(from, from + wide * 0.14, board + 1, top, fade('#ffffff', 0.2));
		}
	}
}

//the shelves: the Sierra shelf hanging on its one nail, the bookcase of older games on its feet beside it with a cup and a box on top,
//and the plant
function paintShelves(context, fallen) {
	const nail = side(189, 70).map(Math.round),
		[plantX, plantY] = view.spot(136, 12, 100).map(Math.round);

	if (!fallen) {
		paintBox(context, view, sierra, { top: '#7a5230', side: '#5a3a20', front: '#3a2410' });
		paintGames(context, sierra, sierra.low, sierra.high, 4, games[0]);
		track(context, [side(178, sierra.high), nail, side(200, sierra.high)], '#2a2a1a', 1);
		rect(context, nail[0], nail[1] - 1, 2, 2, '#c8c8c8');
	}

	paintBox(context, view, bookcase, { top: '#6a4626', side: '#5a3a20', front: '#3a2410' });
	paintGames(context, bookcase, 6, bookcase.high - 1, 5, games[1]);
	polygon(context, view.along(bookcase.left, 0, 6, bookcase.far, bookcase.near), '#4a3018');
	paintBox(context, view, { left: 135, right: 141, low: bookcase.high, high: 70, far: 150, near: 144 }, { side: '#a88838', front: '#c8a848' });
	paintBox(context, view, { left: 135, right: 141, low: bookcase.high, high: 71, far: 130, near: 122 }, { side: '#c8c0b0', front: '#e8e0d0' });
	paintBox(context, view, { left: 131, right: 141, high: 11, far: 105, near: 95 }, { top: '#3a2a1a', side: '#8a5a3a', front: '#6a4028' });
	for (const [x, y, wide, tall, color] of [[0, -4, 9, 7, '#2a5a2e'], [-6, -12, 7, 8, '#3a6a3a'], [5, -14, 7, 9, '#2a5a2e'], [-1, -22, 6, 8, '#4a7a40']])
		ellipse(context, plantX + x, plantY + y, wide, tall, color);
}

//the low table with magazines, a mug, a can and a pizza box
function paintTable(context) {
	for (const leg of tableLegs())
		paintBox(context, view, leg, { side: '#2e1c0c', front: '#3a2410' });

	paintBox(context, view, table, { top: '#7a5634', side: '#3a2410', front: '#4a3018' });
	track(context, [view.spot(table.left, table.high, table.far), view.spot(table.right, table.high, table.far)], '#a07a4a', 1);
	polygon(context, view.flat(95, 105, table.high + 0.1, 177, 168), '#f0e8d8');
	polygon(context, view.flat(95, 105, table.high + 0.1, 177, 174), '#c02020');
	polygon(context, view.flat(108, 120, table.high + 0.1, 179, 168), '#f0e0b8');
	polygon(context, view.flat(110, 118, table.high + 0.1, 177, 170), '#e8d09c');
	paintBox(context, view, { left: 99, right: 102, low: table.high, high: 17, far: 167, near: 165 }, { top: '#d8d4c8', side: '#a8a090', front: '#f8f4e8' });
	paintBox(context, view, { left: 113, right: 115, low: table.high, high: 18, far: 166, near: 164 }, { top: '#7aa8d0', side: '#2a4a6a', front: '#3a6a9a' });
}

//nearest to the camera: a carton that the games no longer fit into, and a pile of magazines with a joystick on it
function paintNear(context) {
	const on = (from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color);
	paintBox(context, view, carton, { top: '#2e2216' });
	for (const [box, { left, right, top, away }] of packed.entries()) {
		on(left, right, 12, top, away, games[box % 2][box % 3 ? 0 : 1]);
		on(left, right, top - 5, top - 3.4, away, '#e8e0d0');
		on(left, left + 0.6, 12, top, away, fade('#ffffff', 0.25));
	}

	paintShaded(context, view.facing(carton.left, carton.right, 0, carton.high, carton.near), ['#b88c54', '#9a7040', '#7a5630'], 8);
	on(carton.left, carton.right, carton.high - 0.8, carton.high, carton.near, '#d8ac70');
	on(8, 10.5, 0, carton.high, carton.near, '#d0b888');
	on(13, 20, 8, 12, carton.near, '#e8e0d0');
	on(14, 19, 9.6, 10.4, carton.near, '#6a6a6a');
	paintBox(context, view, magazines, { top: '#c02020', front: '#e8e0d0' });
	for (let page = 1; page < magazines.high; page += 1.5)
		on(magazines.left, magazines.right, page, page + 0.4, magazines.near, '#8a8478');

	polygon(context, view.flat(29, 42, magazines.high + 0.1, 139, 135), '#f0d040');
	paintBox(context, view, joystick, { top: '#3a3a3a', front: '#1a1a1a' });
	on(...stick, '#1a1a1a');
	ellipse(context, ...ball, 2, 2, '#c02020');
	on(32, 34, 6.6, 7.6, 128, '#c02020');
}

//the light falls off towards the door and the near end of the bookcase; the TV and the screen of the 486 glow cold in the dark
function paintGlows(context, width, height) {
	for (let step = 0; step < 6; step++)
		rect(context, 0, 0, 14 + step * 12, height, fade('#0c0e08', 0.07));

	for (let step = 0; step < 3; step++)
		rect(context, width - 12 - step * 12, 0, 12 + step * 12, height, fade('#0c0e08', 0.06));

	glow(context, ...view.spot(26, 28, tv.near).map(Math.round), 34, 26, '#6a9ae0', 0.3, 12);
	glow(context, ...view.spot(26, 0, 190).map(Math.round), 34, 9, '#6a9ae0', 0.2, 12);
	glow(context, ...view.spot(62, 33, monitor.near).map(Math.round), 20, 16, '#70d0b0', 0.2, 12);
}

//the TV runs the Sega's demo, the game on the 486 waits with its turbo light lit, and the clock goes
function paintLife(context, time) {
	const on = (from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color),
		hand = time / 60000 * Math.PI * 2,
		[clockX, clockY] = back(62, 60).map(Math.round),
		frame = Math.floor(time / 400);

	on(tv.left + 2.5, tv.right - 4, 20.5, 35.5, tv.near, ['#3a5a8a', '#4a6a9a', '#3a6a7a'][frame % 3]);
	on(tv.left + 4 + frame % 5 * 2.6, tv.left + 7 + frame % 5 * 2.6, 27, 31, tv.near, '#f0e040');
	on(tv.left + 2.5, tv.right - 4, 20.5, 23, tv.near, '#3a8a3a');
	if (frame % 2)
		on(monitor.left + 4.5, monitor.left + 5.4, 31, 33.5, monitor.near, '#e8e0d0');

	on(tower.right - 3, tower.right - 1.6, 4, 5.4, tower.near, Math.floor(time / 900) % 5 ? '#f0c020' : '#806010');
	track(context, [[clockX, clockY], [clockX + Math.sin(hand) * 4, clockY - Math.cos(hand) * 5]], '#1a1a1a', 1);
	track(context, [[clockX, clockY], [clockX - 2, clockY - 2]], '#1a1a1a', 1);
}
