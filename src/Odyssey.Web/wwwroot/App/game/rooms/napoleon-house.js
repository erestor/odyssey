import { clamp } from '../../engine/canvas.js';
import { blend, ellipse, fade, finish, glow, polygon, rect, seeded } from '../../engine/paint.js';
import { hotlineBooth, paintBoothBox } from '../brno.js';
import { paintPerson, strolled } from '../people.js';
import { area, camera, outline, paintBox, paintChimneySmoke, paintDuskCloud, paintInFront, paintOn, paintShadows, shadeOn } from '../view.js';

//The street is seen along its length from the tram rails: the house stands on the left with its door near the camera, and its front,
//the pavement, the kerb and the rails all run away to one point off the right edge, at the height of a head.
const view = camera([400, 110], 60, 260),
	wall = -220, //how far to the left of the camera the fronts of the houses stand
	kerb = -146,
	front = (away, up = 0) => view.spot(wall, up, away),
	recess = (away, up = 0) => view.spot(wall - 6, up, away), //the door and the glass of the windows are set back in the wall
	roof = (away, up = 0) => view.spot(wall + 8 - 78 * up, 165 + 50 * up, away),
	treeFoot = view.spot(-153, 0, 250).map(Math.round),
	booth = [-152, 330], //how far to the left the booth stands and how far away
	windows = [262, 340, 430],
	inHall = { x: 72, y: 188 }, //where Napoleon stands in the hall, hidden by the wall
	onStep = { x: 140, y: 185 },
	swingTime = 450,
	openTime = 1900; //long enough for Napoleon to walk through

//when the door last started to open; it shuts by itself and only the picture depends on it, so it is not kept in the saved game
let doorOpened = -Infinity;

//Napoleon's house in Brno: he talks through the door, which is also where Marinel learns talking, the map and the hotline booth
export default {
	name: 'rooms.napoleonHouse',
	music: 'brno',
	background: paintBackground,
	walkArea: {
		outer: [95, 199, 249, 154, 274, 154, 277, 159, 319, 159, 319, 199],
		holes: [[treeFoot[0] - 6, treeFoot[1] - 3, treeFoot[0] + 6, treeFoot[1] - 3, treeFoot[0] + 6, treeFoot[1] + 2, treeFoot[0] - 6, treeFoot[1] + 2]]
	},
	scaling: view.scaling(150, 199),
	entries: {
		street: { x: 150, y: 196, dir: 'E' },
		booth: { x: 287, y: 161, dir: 'S' }
	},
	objects: [
		{
			id: 'map',
			name: 'napoleonHouse.map',
			side: 'bottom',
			polygon: [134, 189, 319, 189, 319, 199, 96, 199],
			walkTo: { x: 200, y: 198, dir: 'S' },
			exit: { room: 'brnoMap' }
		},
		{
			id: 'door',
			name: 'napoleonHouse.door',
			...area(recess, 191, 230, 0, 78),
			walkTo: { x: 173, y: 185, dir: 'W' },
			look: g => g.say('napoleonHouse.doorWithNamePlateN'), //A door with the name plate "N. B." Napoleon Bonaparte, I presume.
			interact: async g => {
				g.sound('locked');
				await g.say('napoleonHouse.lockedThereIsBell'); //Locked. There is a bell.
			}
		},
		{
			id: 'bell',
			name: 'napoleonHouse.bell',
			...area(front, 242, 252, 32, 48),
			walkTo: { x: 194, y: 174, dir: 'W' },
			look: g => g.say('napoleonHouse.doorbellItStillWorksJudging'), //A doorbell. It still works, judging by the wear.
			interact: ring
		},
		{
			...hotlineBooth(0),
			...area((across, up) => view.spot(booth[0] + across, up, booth[1]), 0, 34, 0, 70),
			walkTo: { x: 287, y: 161, dir: 'N' }
		},
		{
			//the trunk of the tree, which stands in front of whoever walks behind it
			id: 'tree',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: treeFoot[1],
			picture: (context, width, height) => paintInFront(context, width, height, [trunk(60)], paintBackground)
		},
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'openDoor',
			baseline: 2,
			draw: paintOpenDoor
		},
		{
			//the wall beside the door, which hides Napoleon while he is in the hall
			id: 'jamb',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: g => g.actor('napoleon').y + 1,
			visible: g => g.actor('napoleon').visible && g.actor('napoleon').x < 108,
			picture: (context, width, height) => paintInFront(context, width, height, [[40, 60, 92, 60, 92, 200, 40, 200]], paintBackground)
		}
	]
};

async function ring(g) {
	const napoleon = g.actor('napoleon');
	if (g.flag('tired')) {
		await g.say('napoleonHouse.letHimSleepOne'); //Let him sleep. One of us should.
		return;
	}

	if (!napoleon.visible) {
		g.sound('doorbell');
		await g.say('napoleonHouse.ring'); //(ring)
		await g.cutscene(() => walkThroughDoor(g, inHall, onStep));
		napoleon.face(g.player);
		await g.say('napoleon', 'napoleonHouse.yesIAmNotBuying'); //Yes? I am not buying anything.
	}
	await talkToNapoleon(g);
}

//the door opens, Napoleon walks out of the hall or back into it, and the door shuts behind him
async function walkThroughDoor(g, from, to) {
	const napoleon = g.actor('napoleon');
	doorOpened = g.time;
	g.sound('door');
	await g.wait(swingTime);
	Object.assign(napoleon, from, { visible: true });
	napoleon.walk([to]); //not g.walk, as the hall is outside the walk area
	while (napoleon.walking)
		await g.wait(50);

	await g.wait(Math.max(0, doorOpened + openTime - g.time));
	g.sound('door');
}

//once Napoleon says he sleeps badly, he goes to bed and Marinel feels the jet lag
export async function talkToNapoleon(g) {
	await g.dialog('napoleon');
	if (!g.flag('tired'))
		return;

	await g.say('napoleon', 'napoleonHouse.goodNightOrGoodDay'); //Good night. Or good day. I lose track.
	await g.say('napoleon', 'napoleonHouse.thereIsPhoneBooth'); //There is a phone booth by my house, if you need to get home. Your kind always has a hotline.
	await g.cutscene(() => walkThroughDoor(g, onStep, inHall));
	g.actor('napoleon').visible = false;
	await g.say('napoleonHouse.macrosporeHotlineHomeIsOne'); //A Macrospore hotline. Home is one call away. And I could sleep for a week. Jet lag, they call it.
}

//The light: a clear autumn afternoon going to evening, with the sun low behind the camera on the right. It lights the fronts warmly,
//throws the shadows of the tree and the booth away across the pavement and up the wall, and leaves the far end of the street hazy
//against the warm sky. The lantern by the door has just come on, and so have two windows.
function paintBackground(context, width, height) {
	const random = seeded(4);

	//the sky, warm down at the horizon, with clouds whose bellies the low sun lights
	blend(context, 0, 0, width, 112, ['#4a5c8c', '#7a8cb4', '#b4b4c4', '#e8c8a4', '#f4d8b0'], 40);
	glow(context, 330, 96, 90, 40, '#f8e0b8', 0.7);
	for (const [x, y, length] of [[236, 12, 70], [276, 30, 50], [204, 4, 30]])
		paintDuskCloud(context, x, y, length, 400);

	//the cobbles with the tram rails, darker nearer the camera, the pavement of small stones with its kerb, a drain and a manhole
	blend(context, 0, 110, width, 90, ['#8a8690', '#7a7478', '#5a5664', '#46445a'], 16);
	for (let cobble = 0; cobble < 260; cobble++) {
		const away = 165 + random() * random() * 700,
			[x, y] = view.spot(kerb + 10 + random() * 190, 0, away).map(Math.round),
			size = Math.max(1, Math.round(view.scale(away) * 2));

		rect(context, x, y, size, 1, fade('#d8c4a8', 0.28));
		rect(context, x, y + 1, size, 1, fade('#1a1828', 0.3));
	}

	for (const right of [-112, -64]) {
		polygon(context, view.flat(right, right + 3, 0, 1400, 150), '#d8ccbc');
		polygon(context, view.flat(right + 3, right + 5, 0, 1400, 150), '#2a2834');
	}

	shadeOn(context, (away, right) => view.spot(right, 0, away), 1400, 150, wall, kerb, ['#a49c8e', '#b4a894', '#c4b8a2'], 12);
	for (let away = 158; away < 900; away += 22)
		polygon(context, view.flat(wall, kerb, 0, away + 1.4, away), fade('#4a4038', 0.2));

	for (const right of [-196, -171])
		polygon(context, view.flat(right, right + 1.2, 0, 1400, 150), fade('#4a4038', 0.2));

	for (let stone = 0; stone < 70; stone++) {
		const away = 165 + random() * 400,
			[x, y] = view.spot(wall + 6 + random() * 64, 0, away).map(Math.round);

		rect(context, x, y, Math.round(view.scale(away) * 2), 1, fade('#4a4038', 0.2));
	}

	polygon(context, view.flat(kerb, kerb + 7, 0, 1400, 150), '#dcd0b8');
	polygon(context, view.flat(kerb + 7, kerb + 9.5, 0, 1400, 150), '#4a4650');
	polygon(context, view.flat(kerb + 10, kerb + 19, 0, 322, 304), '#2a2834');
	ellipse(context, ...view.spot(-186, 0, 296).map(Math.round), 9, 2, '#7a7266');
	ellipse(context, ...view.spot(-186, 0, 296).map(Math.round), 7, 1, '#94897a');

	//the neighbours down the street, hazier, one with a shop
	shadeOn(context, front, 700, 1500, 0, 182, ['#d4bca0', '#c8b49e'], 6, true);
	paintOn(context, front, 700, 1500, 172, 182, '#8a6660');
	shadeOn(context, front, 520, 700, 0, 142, ['#c4c8b8', '#b8b8b0'], 8, true);
	paintOn(context, front, 520, 700, 142, 156, '#7a7884');
	paintOn(context, front, 520, 700, 138, 142, '#dcdcd0');
	for (const away of [540, 596, 652, 740, 830, 930]) {
		for (const low of [106, 30]) {
			if (low === 30 && away < 700)
				continue;

			shadeOn(context, front, away, away + 30, low, low + 38, ['#a4acc4', '#6a7894'], 6);
			paintOn(context, front, away - 4, away, low, low + 38, fade('#3a3040', 0.25));
		}
	}

	paintOn(context, front, 530, 692, 68, 84, '#3a7a5a');
	paintOn(context, front, 546, 676, 72, 80, '#f0e4b0');
	paintOn(context, front, 530, 692, 64, 68, fade('#3a3040', 0.3));
	shadeOn(context, front, 540, 600, 8, 62, ['#c8d4e0', '#7a8aa4'], 6);
	shadeOn(context, front, 624, 684, 8, 62, ['#c8d4e0', '#7a8aa4'], 6);
	paintOn(context, front, 604, 620, 0, 62, '#4a3a34');

	//the house: plaster over a stone base, a band between the floors, the cornice under the shadow of the eaves,
	//and the tiled roof with a dormer and a chimney
	shadeOn(context, roof, 90, 520, 0, 1, ['#c0603e', '#9a4834', '#84403a'], 12, true);
	for (const row of [0.2, 0.4, 0.6, 0.8]) {
		paintOn(context, roof, 90, 520, row, row + 0.04, fade('#3a1410', 0.45));
		paintOn(context, roof, 90, 520, row + 0.04, row + 0.08, fade('#f8b080', 0.2));
	}

	paintBox(context, view, { left: -262, right: -232, low: 176, high: 198, far: 360, near: 330 }, { side: '#e8d0a8', front: '#c8ac88' });
	polygon(context, view.along(-230, 198, 204, 364, 326), '#6a3024');
	polygon(context, view.along(-232, 181, 194, 354, 336), '#4a5a7a');
	paintBox(context, view, { left: -282, right: -264, low: 200, high: 244, far: 478, near: 460 }, { side: '#b0745a', front: '#7a5244' });
	paintBox(context, view, { left: -284, right: -262, low: 240, high: 246, far: 480, near: 458 }, { side: '#a07058', front: '#5a4034' });
	shadeOn(context, front, 90, 520, 0, 165, ['#f8d49c', '#e8c08c', '#d0aa84', '#b89a80'], 16, true);
	glow(context, 86, 60, 60, 60, '#f8d8a0', 0.4);
	shadeOn(context, front, 90, 520, 0, 12, ['#b8a890', '#948a7c'], 8, true);
	for (let block = 100; block < 520; block += 24)
		paintOn(context, front, block, block + 1.4, 0, 12, fade('#3a3028', 0.45));

	paintOn(context, front, 90, 520, 12, 13.5, '#d4c8ae');
	paintOn(context, front, 90, 520, 13.5, 18, fade('#2a2234', 0.08));
	paintOn(context, front, 90, 520, 90, 94, '#f4e0b8');
	paintOn(context, front, 90, 520, 88.5, 90, '#a08868');
	paintOn(context, front, 90, 520, 84, 88.5, fade('#4a3028', 0.14));
	shadeOn(context, front, 90, 520, 155, 166, ['#f8e8c8', '#e8d4b0', '#ccb898'], 12, true);
	paintOn(context, front, 90, 520, 153.5, 155, '#a89070');
	paintOn(context, front, 90, 520, 144, 153.5, fade('#3a2838', 0.16));
	polygon(context, [...front(90, 166), ...front(520, 166), ...roof(520, 0), ...roof(90, 0)], '#5a3a30');
	paintOn(context, front, 508, 512, 0, 155, '#4e5c56');
	paintOn(context, front, 508, 509.4, 0, 155, '#8a9c90');
	paintOn(context, front, 512, 516, 0, 155, fade('#2a2234', 0.2));
	paintOn(context, front, 516, 520, 0, 165, fade('#2a2234', 0.12));

	//the windows in their surrounds, with lace curtains: two of them lit, which spill their light on the plaster, flower boxes
	//under two, and a bust in a cocked hat with a tricolour in the one next to the door
	glow(context, ...front(284, 126).map(Math.round), 26, 26, '#f8d890', 0.4);
	glow(context, 26, 124, 44, 44, '#f8d890', 0.4);
	paintWindow(context, 122, 30, 70, true);
	paintWindow(context, 186, 106, 144, false);
	for (const away of windows) {
		paintWindow(context, away, 106, 144, away === windows[0]);
		paintWindow(context, away, 30, 70, false);
	}

	paintFlowers(context, windows[1], 30);
	paintFlowers(context, windows[2], 106);
	shadeOn(context, recess, 276, 294, 30, 40, ['#f8f4e8', '#b8b4b0'], 6, true);
	shadeOn(context, recess, 280, 290, 40, 50, ['#f8f4e8', '#b8b4b0'], 6, true);
	paintOn(context, recess, 274, 296, 50, 53, '#2a2a34');
	paintOn(context, recess, 274, 296, 52.4, 53, '#5a5a6a');
	paintOn(context, recess, 280, 290, 53, 56, '#2a2a34');
	paintOn(context, recess, 297, 299, 33, 52, '#3a6ac8');
	paintOn(context, recess, 299, 301, 33, 52, '#f8f4ec');
	paintOn(context, recess, 301, 303, 33, 52, '#c83a38');

	//the double door in its surround, set back under the fanlight, with the letter box, the number of the house,
	//the bell on its plate with a name card, the step and the boot scraper
	shadeOn(context, front, 180, 236, 0, 84, ['#f8e8c8', '#e0caa8'], 8, true);
	paintOn(context, front, 236, 239, 0, 84, fade('#3a2838', 0.2));
	paintOn(context, front, 186, 230, 0, 78, '#2a1a10');
	shadeOn(context, recess, 191, 230, 0, 66, ['#8a5c38', '#6a4426', '#4a2c18'], 10, true);
	paintOn(context, recess, 191, 230, 66, 78, '#3a2414');
	shadeOn(context, recess, 193, 228, 68, 76, ['#a8b8d4', '#5a6a8c'], 6);
	paintOn(context, recess, 203.5, 204.5, 68, 76, '#3a2414');
	paintOn(context, recess, 216.5, 217.5, 68, 76, '#3a2414');
	paintOn(context, recess, 209.6, 210.6, 0, 66, '#2e1c10');
	for (const away of [194.5, 213.5]) {
		for (const [low, high] of [[35, 59], [6, 29]]) {
			paintOn(context, recess, away, away + 13, low, high, fade('#1e0e04', 0.25));
			paintOn(context, recess, away + 11.6, away + 13, low, high, fade('#f8c890', 0.2));
			paintOn(context, recess, away, away + 13, low, low + 1.4, fade('#f8c890', 0.2));
		}
	}

	paintOn(context, recess, 196, 206, 31, 33.5, '#d8b050');
	paintOn(context, recess, 196, 206, 32.8, 33.5, '#f8e8a0');
	paintOn(context, recess, 211.5, 213.5, 28, 35, '#d8b050');
	paintOn(context, recess, 191, 197, 0, 78, fade('#1a1020', 0.35));
	paintOn(context, recess, 191, 230, 73, 78, fade('#1a1020', 0.3));
	polygon(context, view.facing(wall - 6, wall, 0, 78, 230), '#d0b890');
	paintOn(context, front, 241, 253, 54, 65, '#2a4a9a');
	paintOn(context, front, 246, 248, 56, 63, '#f0f0f0');
	paintOn(context, front, 243, 251, 34, 46, '#d8b050');
	paintOn(context, front, 243, 244.6, 34, 46, '#f8e8a0');
	paintOn(context, front, 245.6, 248.6, 38.5, 42, '#3a2a1a');
	paintOn(context, front, 242.5, 251.5, 25, 32, '#f8f0e0');
	paintOn(context, front, 244, 250, 28, 29.4, '#6a6a6a');
	paintOn(context, front, 253, 255.5, 25, 46, fade('#3a2838', 0.2));
	paintBox(context, view, { left: wall, right: wall + 16, high: 5, far: 240, near: 176 }, { top: '#ece0c4', side: '#aca492', front: '#8a8478' });
	polygon(context, view.along(wall + 5, 0, 7, 254, 246), '#2a2a2a');

	//the lantern on its bracket by the door, just lit
	glow(context, ...view.spot(wall + 13, 100, 172).map(Math.round), 24, 24, '#f8e0a0', 0.8);
	polygon(context, view.facing(wall, wall + 13, 111, 113, 174), '#2a3a30');
	polygon(context, view.facing(wall + 12, wall + 14, 106, 113, 174), '#2a3a30');
	paintBox(context, view, { left: wall + 8, right: wall + 18, low: 106, high: 109, far: 179, near: 169 }, { side: '#3a4a40', front: '#2a3a30' });
	paintBox(context, view, { left: wall + 9, right: wall + 17, low: 94, high: 106, far: 178, near: 170 }, { side: '#f8c870', front: '#fff0b8' });
	paintBox(context, view, { left: wall + 8, right: wall + 18, low: 92, high: 94, far: 179, near: 169 }, { side: '#3a4a40', front: '#2a3a30' });
	for (const across of [9, 16])
		polygon(context, view.facing(wall + across, wall + across + 1, 94, 106, 170), '#2a3a30');

	polygon(context, view.along(wall + 17, 94, 106, 178, 177), '#3a4a40');
	polygon(context, view.facing(wall + 11.5, wall + 14.5, 96, 102, 170), '#ffffff');

	//the shadows of the tree, the booth and the step, thrown away from the camera across the pavement and up the wall
	paintShadows(context, width, height, [
		[...view.spot(-150, 0, 250), ...view.spot(-157, 0, 250), ...front(304), ...front(294)],
		[...front(294), ...front(304), ...front(322, 150), ...front(314, 150)],
		[...view.spot(booth[0], 0, booth[1] + 4), ...view.spot(booth[0], 0, booth[1] + 26), ...front(424), ...front(394)],
		[...front(394), ...front(424), ...front(424, 64), ...front(394, 64)],
		[...view.spot(wall + 16, 0, 240), ...view.spot(wall + 16, 0, 178), ...front(190), ...front(252)]
	], '#2a2440', 0.3);

	//the bare tree at the kerb with its last leaves, the leaves fallen under it, and the booth, lit from the right with the sky in its glass
	rect(context, treeFoot[0] - 8, treeFoot[1] - 2, 16, 4, '#5a5a50');
	paintTree(context);
	for (let leaf = 0; leaf < 46; leaf++) {
		const [x, y] = view.spot(wall + 6 + random() * 130, 0, 175 + random() * 240).map(Math.round);
		rect(context, x, y, 2, 1, leaf % 3 ? '#d88a38' : '#a05a28');
	}

	paintBoothBox(context, view, ...booth);

	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.38, colors: 192 });
}

//the near leaf of the door swinging into the hall and back, with the hall behind it: a tiled floor, a panelled wall and a warm lamp
function paintOpenDoor(context, time) {
	const since = time - doorOpened,
		open = clamp(Math.min(since, openTime + swingTime - since) / swingTime, 0, 1);

	if (!open)
		return;

	const angle = open * 1.5,
		hall = (away, up = 0) => view.spot(-300, up, away),
		leaf = (away, up = 0) => view.spot(wall - 6 - (away - 191) * Math.sin(angle), up, 191 + (away - 191) * Math.cos(angle)),
		opening = outline(recess, 191, 209.6, 0, 66);

	context.save();
	context.beginPath();
	for (let i = 0; i < opening.length; i += 2)
		context.lineTo(opening[i], opening[i + 1]);

	context.clip();
	shadeOn(context, hall, 245, 285, 0, 74, ['#6a4030', '#8a5a3a', '#6a4030'], 8);
	glow(context, ...hall(268, 58).map(Math.round), 14, 14, '#f8c870', 0.6, 12);
	paintOn(context, hall, 245, 285, 0, 24, '#4a2c1e');
	paintOn(context, hall, 245, 285, 24, 25.4, '#8a6040');
	polygon(context, view.flat(-300, wall - 6, 0, 290, 180), '#7a6a5c');
	for (const away of [192, 212, 232, 252, 272])
		polygon(context, view.flat(-300, wall - 6, 0, away + 10, away), '#4a3c38');

	shadeOn(context, leaf, 191, 209.6, 0, 66, ['#6e4830', '#54341f', '#3c2416'], 10, true);
	for (const [low, high] of [[35, 59], [6, 29]])
		paintOn(context, leaf, 194.5, 207.5, low, high, fade('#1e0e04', 0.25));

	paintOn(context, leaf, 196, 206, 31, 33.5, '#c8a04c');
	context.restore();
}

//the trunk of the tree from its foot up to a height of the screen, as a flat list
function trunk(top) {
	const [x, y] = treeFoot;
	return [x - 4, y + 1, x + 5, y + 1, x + 3, top, x - 2, top];
}

//the tree: its trunk, lit from the right, and the bare branches that reach across the top of the picture
function paintTree(context) {
	const [x, y] = treeFoot,
		branches = [[x, 84, x - 30, 34, 3], [x - 30, 34, x - 44, 0, 2], [x - 18, 54, x - 40, 46, 1], [x, 84, x + 34, 40, 3], [x + 34, 40, x + 78, 22, 2],
			[x + 78, 22, 320, 26, 1], [x + 34, 40, x + 50, 0, 2], [x + 18, 62, x + 40, 64, 1], [x + 1, 70, x + 6, 0, 2], [x + 4, 30, x - 14, 6, 1],
			[x + 56, 30, x + 70, 4, 1], [x - 36, 20, x - 62, 12, 1]];

	polygon(context, trunk(70), '#4a3a2a');
	polygon(context, [x + 2, y + 1, x + 5, y + 1, x + 3, 70, x + 1, 70], '#9a7450');
	polygon(context, [x - 4, y + 1, x - 2, y + 1, x - 1, 70, x - 2, 70], '#2e241c');
	for (const [fromX, fromY, toX, toY, thick] of branches) {
		polygon(context, [fromX - thick, fromY, fromX + thick, fromY, toX + thick / 2, toY, toX - thick / 2, toY], '#4a3a2a');
		polygon(context, [fromX + thick - 1, fromY, fromX + thick, fromY, toX + thick / 2, toY, toX + thick / 2 - 1, toY], '#9a7450');
	}

	for (const [leafX, leafY] of [[-31, 32], [-41, 44], [35, 38], [79, 20], [41, 62], [-15, 4], [58, 28], [-62, 10], [22, 14], [96, 23]]) {
		rect(context, x + leafX, leafY, 2, 2, '#c87a30');
		rect(context, x + leafX, leafY, 1, 1, '#f0b060');
	}
}

//a window of the front that starts so far away: its surround and sill, the glass set back in the wall with the sky in it (or lit
//from inside) behind a cross bar and lace curtains, the far side of the opening and the shadow of the near one
function paintWindow(context, away, low, high, lit) {
	const lace = fade(lit ? '#fff8e0' : '#f8f8f0', 0.55),
		bar = low + (high - low) * 0.6;

	paintOn(context, front, away - 5, away + 49, low - 3, high + 5, '#f4e2c0');
	paintOn(context, front, away + 49, away + 53, low - 7, high + 3, fade('#4a3028', 0.2));
	paintOn(context, front, away - 7, away + 51, low - 7, low - 3, '#bcb4a4');
	paintOn(context, front, away - 7, away + 51, low - 13, low - 7, fade('#4a3028', 0.18));
	paintOn(context, front, away, away + 44, low, high, '#3a3040');
	shadeOn(context, recess, away + 5, away + 44, low, high, lit ? ['#fff4c0', '#f8d080', '#e8a850'] : ['#aab8d4', '#5e6e94', '#38425e'], 10);
	paintOn(context, recess, away + 5, away + 16, low, high, lace);
	paintOn(context, recess, away + 33, away + 44, low, high, lace);
	paintOn(context, recess, away + 5, away + 44, high - 8, high, lace);
	paintOn(context, recess, away + 23.5, away + 25.5, low, high, '#f4e2c0');
	paintOn(context, recess, away + 5, away + 44, bar, bar + 2, '#f4e2c0');
	paintOn(context, recess, away + 5, away + 9, low, high, fade('#1a1428', lit ? 0.15 : 0.3));
	paintOn(context, recess, away + 5, away + 44, high - 3, high, fade('#1a1428', lit ? 0.15 : 0.3));
	polygon(context, view.facing(wall - 6, wall, low, high, away + 44), '#dcc8a4');
}

//a flower box under a window, its plants lit from above
function paintFlowers(context, away, low) {
	paintBox(context, view, { left: wall, right: wall + 7, low: low - 11, high: low - 4, far: away + 47, near: away - 3 },
		{ side: '#7a5432', front: '#5a3a22' });
	paintOn(context, front, away - 2, away + 46, low - 4, low + 2, '#3a7a3a');
	paintOn(context, front, away - 2, away + 46, low - 1, low + 2, '#5a9a48');
	for (const flower of [5, 16, 28, 38])
		paintOn(context, front, away + flower, away + flower + 4, low + 1, low + 5, flower === 16 ? '#f8d848' : '#e04048');
}

const somebody = { coat: '#b08858' };

//what moves by the house: smoke from the chimney, somebody passing behind the curtain of the lit window upstairs, a pigeon on the eaves
//that shuffles and now and then flies off, and the leaves coming down
function paintLife(context, time) {
	const [chimneyX, chimneyY] = view.spot(-273, 246, 469),
		[pigeonX, pigeonY] = roof(410),
		passing = time % 11000 / 11000,
		pigeon = time % 16000,
		random = seeded(21);

	paintChimneySmoke(context, time, chimneyX, chimneyY, '#d8d8d8', { period: 3000, size: [2, 2] });

	if (passing < 0.1) {
		const [x, y] = recess(windows[0] + 11 + passing / 0.1 * 26, 108),
			[, top] = recess(windows[0] + 11 + passing / 0.1 * 26, 138);

		paintPerson(context, x, y + (y - top) * 0.5, (y - top) * 1.5, somebody, { dir: 'E', walk: strolled(time, 0.5), low: y, tint: '#b08858' });
	}

	if (pigeon < 11000) {
		const x = Math.round(pigeonX) + Math.floor(time / 900) % 2;
		rect(context, x, Math.round(pigeonY) - 3, 4, 3, '#6a6a78');
		rect(context, x + 3, Math.round(pigeonY) - 5, 2, 2, '#6a6a78');
	}
	else if (pigeon < 13000) {
		const flown = (pigeon - 11000) / 2000,
			x = Math.round(pigeonX + flown * 70),
			y = Math.round(pigeonY - 3 - flown * 60);

		rect(context, x, y, 4, 2, '#6a6a78');
		rect(context, x - 1, y + (Math.floor(time / 120) % 2 ? -2 : 1), 6, 1, '#8a8a98');
	}

	for (let leaf = 0; leaf < 7; leaf++) {
		const fall = (random() * 150 + time / 45) % 150,
			x = treeFoot[0] - 40 + random() * 110 + Math.sin(time / 600 + leaf) * 4 - fall * 0.2;

		rect(context, Math.round(x), Math.round(20 + fall), 2, 1, leaf % 2 ? '#c87a30' : '#a05a28');
	}
}
