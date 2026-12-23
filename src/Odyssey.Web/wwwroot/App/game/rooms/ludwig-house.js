import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { sideExit } from '../brno.js';
import { paintPerson, strolled } from '../people.js';
import { area, camera, paintBox, paintChimneySmoke, paintOn, paintShaded, shadeOn } from '../view.js';

//The villa is seen from the road off the corner of its garden: the camera looks to the right along the street, so the fence, the kerb
//and the front with its door run away to a point far off the right edge, and the side wall runs away to the left. All places are
//measured from the near corner of the house: to the right along its front, up, and away from the street.
const view = camera([130, 89], 72, 260, 0.5),
	corner = [97, 261],
	fence = -56, //the fence stands so far before the front, and the kerb so far
	kerb = -126,
	long = 300, //the front is so long, the side wall so deep, and the walls so high
	deep = 170,
	eaves = 157,
	spot = (right, up, away) => view.spot(corner[0] + right, up, corner[1] + away),
	place = (right, up, away) => spot(right, up, away).map(Math.round),
	front = (right, up = 0) => spot(right, up, 0),
	recess = (right, up = 0) => spot(right, up, 4), //the door and the glass of the windows are set back in the wall
	side = (away, up = 0) => spot(0, up, away),
	rail = (right, up = 0) => spot(right, up, fence),
	behind = (right, up = 0) => spot(right, up, 330), //the front of the house in the next street
	level = (left, right, far, near, up = 0) => [...spot(left, up, far), ...spot(right, up, far), ...spot(right, up, near), ...spot(left, up, near)],
	box = (left, right, far, near, high, low = 0) =>
		({ left: corner[0] + left, right: corner[0] + right, low, high, far: corner[1] + far, near: corner[1] + near }),
	door = [50, 84, 10, 74],
	bedroom = [124, 156, 98, 140],
	television = [2, 26, 28, 60],
	gate = [12, 92],
	posts = [-40, ...gate, 190, 290, 390],
	lamp = place(95, 68, -3),
	warm = '#ffe0a01c';

//Ludwig's house past Cejl: he comes down in a bathrobe when Marinel rings, and stays at the door until Marinel leaves.
//he talks to nobody until the water pistol is pointed at him
export default {
	name: 'rooms.ludwigHouse',
	music: 'brno',
	//the pavement from the corner of the garden to the parked car, and the path through the open gate to the steps
	walkArea: [0, 195, 140, 169, 147, 155, 171, 151, 192, 160, 214, 157, 214, 184, 182, 193, 172, 199, 0, 199],
	scaling: { top: 151, topScale: 0.88, bottom: 199, bottomScale: 1.4 },
	background: paintBackground,
	entries: {
		cejl: { x: 26, y: 197, dir: 'E' }
	},
	onEnter: (g, { firstVisit }) => {
		g.actor('ludwig').visible = false;
		if (firstVisit)
			return g.say('ludwigHouse.ludwigsHousePastCejlLovely'); //Ludwig's house. Past Cejl. Lovely neighbourhood, I hear.
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			...sideExit('cejl', 'ludwigHouse.cejl', 'left', 'cejl', 'ludwig'),
			walkTo: { x: 8, y: 197, dir: 'W' }
		},
		{
			id: 'door',
			name: 'ludwigHouse.door',
			...area(front, ...door),
			walkTo: { x: 168, y: 153, dir: 'N' },
			look: g => g.say('ludwigHouse.solidDoorPublisherOfExcalibur'), //A solid door. The publisher of Excalibur lives well.
			interact: async g => {
				g.sound('locked');
				await g.say('ludwigHouse.lockedThereAreDoorbells'); //Locked. There are doorbells.
			}
		},
		{
			id: 'doorbells',
			name: 'ludwigHouse.doorbells',
			...area(front, 90, 102, 32, 56),
			walkTo: { x: 169, y: 153, dir: 'N' },
			look: g => g.say('ludwigHouse.doorbellsMLudwigPublisher'), //Doorbells. "M. Ludwig, publisher."
			interact: ring
		}
	]
};

async function ring(g) {
	const ludwig = g.actor('ludwig');
	if (ludwig.visible) {
		await g.say('ludwigHouse.heIsRightHere'); //He is right here.
		return;
	}

	g.sound('doorbell');
	await g.say('ludwigHouse.ring'); //(ring)
	await g.wait(1000);
	ludwig.visible = true;
	ludwig.face(g.player);
	await g.say('ludwig', 'ludwigHouse.whoRingsAtThisHour'); //Who rings at this hour? I am in my bathrobe!
	await talkToLudwig(g);
}

//before the threat he only sends Marinel away; after it, he talks
export async function talkToLudwig(g) {
	if (g.flag('threatenedLudwig')) {
		await g.dialog('ludwig');
		return;
	}

	await g.say('ludwigHouse.idLikeToTalkAbout'); //I'd like to talk about Excalibur.
	await g.say('ludwig', ['ludwigHouse.iTalkToNobodyAbout', 'ludwigHouse.goAway']); //I talk to nobody about Excalibur. Not in my bathrobe. | Go away.
}

//The light: a clear night, late after the fight on Cejl, with the moon behind the camera on the right. It lights the front coolly,
//more at its near end, and leaves the side wall and the side of everything that faces left in the shade. The warm lights are
//Ludwig's bedroom upstairs and the neighbour's window down the street; the town glows low in the sky.
function paintBackground(context, width, height) {
	const random = seeded(5);
	blend(context, 0, 0, width, 134, ['#080a20', '#121838', '#222a54', '#3e3a68', '#5c4a74'], 40);
	glow(context, 250, 136, 200, 40, '#8a6a8c', 0.45, 12);
	for (let star = 0; star < 46; star++)
		rect(context, Math.floor(random() * width), Math.floor(random() * 80), 1, 1, random() > 0.7 ? '#f0f0ff' : '#7c84b4');

	paintGround(context, width, height, random);
	paintNeighbours(context);
	paintRoof(context);
	paintWalls(context);
	paintDoor(context);
	paintGarden(context);
	paintFence(context);
	paintCar(context);
	finish(context, width, height, { light: '#d8e0f8', shade: '#0c0e2a', tone: 0.15, vignette: 0.45, colors: 192 });
}

//the road of cobbles nearest to us, the kerb, the clean slabs of the pavement, the lawn behind the fence and the drive past the house
function paintGround(context, width, height, random) {
	const joint = fade('#100e24', 0.35);
	blend(context, 0, 126, width, height - 126, ['#2a2a42', '#1e1e30'], 8);
	for (let cobble = 0; cobble < 150; cobble++) {
		const [x, y] = place(-20 + random() * 300, 0, kerb - 12 - random() * 110);
		rect(context, x, y, 3, 1, fade('#8a88a4', 0.25));
		rect(context, x, y + 1, 3, 1, fade('#06060e', 0.3));
	}

	paintShaded(context, level(-300, 900, 500, fence), ['#141e1c', '#1c3024', '#1a2c22'], 6);
	paintShaded(context, level(306, 352, 300, fence), ['#3a384a', '#4a485c'], 4);
	paintShaded(context, level(-300, 900, fence, kerb), ['#46445c', '#5a5870', '#64627a'], 12);
	for (const away of [-79, -102])
		polygon(context, level(-300, 900, away, away - 1.2), joint);
	for (let right = -130; right < 520; right += 26)
		polygon(context, level(right, right + 1.2, fence, kerb), joint);

	polygon(context, level(-300, 900, kerb, kerb - 6), '#a4a2b4');
	polygon(context, level(-300, 900, kerb - 6, kerb - 9), '#16162a');
}

//the house in the next street behind the garden, where somebody watches television, the tree beside the villa, and the neighbour
//down the street, where a lamp is still on
function paintNeighbours(context) {
	paintBox(context, view, box(-150, 60, 460, 330, 120), { front: '#3a3852' });
	polygon(context, [...behind(-156, 120), ...behind(66, 120), ...spot(40, 165, 400), ...spot(-130, 165, 400)], '#2c2236');
	paintOn(context, behind, -156, 66, 118, 121, '#5c5678');
	glow(context, ...place(14, 44, 330), 16, 14, '#6c90d0', 0.35);
	for (const [right, low] of [[-30, 28], [2, 28], [-30, 76], [2, 76], [34, 76]]) {
		paintOn(context, behind, right - 2, right + 26, low - 2, low + 34, '#5e5878');
		shadeOn(context, behind, right, right + 24, low, low + 32, ['#3a4472', '#1a1e38', '#12142a'], 6);
	}

	const [x, y] = place(-78, 0, 30);
	rect(context, x - 1, y - 60, 4, 60, '#12101c');
	rect(context, x - 1, y - 60, 1, 60, '#3a3a50');
	for (const [across, up, wide, tall, color] of [[1, 92, 17, 22, '#3a4c5a'], [2, 91, 17, 22, '#18222c'], [-6, 72, 12, 14, '#1e2a34'],
		[9, 66, 13, 15, '#141c26'], [-3, 112, 11, 12, '#1e2a34']])
		ellipse(context, x + across, y - up, wide, tall, color);

	paintBox(context, view, box(362, 660, 200, 0, 150), { side: '#2a2840', front: '#3e3a56' });
	polygon(context, [...spot(356, 150, -6), ...spot(666, 150, -6), ...spot(610, 190, 90), ...spot(410, 190, 90)], '#2a2034');
	polygon(context, [...spot(356, 150, -6), ...spot(410, 190, 90), ...spot(356, 150, 206)], '#201828');
	paintOn(context, front, 362, 660, 148, 151, '#4e4868');
	glow(context, ...place(396, 115, 0), 20, 20, '#f8c060', 0.5);
	paintOn(context, front, 381, 411, 93, 137, '#4e4866');
	shadeOn(context, front, 384, 408, 96, 134, ['#fcecb0', '#f4c068', '#d89048'], 6);
	paintOn(context, front, 395, 397, 96, 134, '#5a3a30');
	shadeOn(context, front, 384, 408, 30, 68, ['#3a4472', '#1a1e38'], 4);
}

//a point so far along the way from one to another
function between(from, to, part) {
	return from.map((value, index) => value + (to[index] - value) * part);
}

//the hipped roof: tiles row by row on the slope over the front, the slope over the side wall in the shade, a dormer and a chimney
function paintRoof(context) {
	const dark = '#140818',
		eaveNear = spot(-6, eaves, -6),
		eaveFar = spot(long + 6, eaves, -6),
		ridgeNear = spot(60, 200, 85),
		ridgeFar = spot(long - 60, 200, 85);

	polygon(context, [...eaveNear, ...ridgeNear, ...spot(-6, eaves, deep + 6)], '#38202e');
	paintShaded(context, [...ridgeNear, ...ridgeFar, ...eaveFar, ...eaveNear], ['#442632', '#60363c', '#7c4648'], 12);
	for (let row = 1; row < 9; row++) {
		track(context, [between(eaveNear, ridgeNear, row / 9), between(eaveFar, ridgeFar, row / 9)], fade(dark, 0.4), 1);
		for (let tile = row % 2; tile < 40; tile += 2) {
			const [x, y] = between(between(eaveNear, ridgeNear, row / 9), between(eaveFar, ridgeFar, row / 9), tile / 40);
			rect(context, Math.round(x), Math.round(y) + 1, 1, 2, fade(dark, 0.25));
		}
	}

	track(context, [ridgeNear, ridgeFar], '#b08890', 1);
	track(context, [eaveNear, ridgeNear], fade('#d8c8e0', 0.35), 1);

	paintBox(context, view, box(262, 276, 34, 20, 202, 160), { side: '#3a2a36', front: '#6a5058' });
	paintBox(context, view, box(260, 278, 36, 18, 206, 202), { side: '#5a4a56', front: '#8a7884' });

	const face = (right, up) => spot(right, up, 14);
	paintBox(context, view, box(150, 182, 44, 14, 188, 160), { side: '#56526a', front: '#8a8494' });
	polygon(context, [...spot(146, 187, 12), ...spot(166, 203, 12), ...spot(166, 203, 50), ...spot(146, 187, 50)], '#3a1e2a');
	polygon(context, [...face(145, 187), ...face(166, 203), ...face(187, 187)], '#562a36');
	track(context, [face(166, 203), face(187, 187)], '#9a6a78', 1);
	paintOn(context, face, 157, 175, 164, 184, '#b4b0bc');
	shadeOn(context, face, 159, 173, 166, 182, ['#4a5888', '#1c2244'], 4);
}

//plaster over a stone base with stone corners, a moulding between the floors and the cornice with its brackets; the side wall
//is in the shade, and the bedroom window throws its light round it
function paintWalls(context) {
	const shadow = '#140f2c';
	shadeOn(context, side, 0, deep, 0, eaves, ['#605e78', '#4a4862', '#3a3850'], 10);
	paintOn(context, side, 0, deep, 0, 12, '#3a384a');
	paintOn(context, side, 0, deep, 86, 89, '#74728a');
	paintOn(context, side, 0, deep, 150, eaves, '#7e7c94');
	for (const low of [34, 98]) {
		paintOn(context, side, 62, 100, low - 3, low + 45, '#6c6a84');
		shadeOn(context, side, 66, 96, low, low + 42, ['#2e3660', '#141830'], 6);
		paintOn(context, side, 80, 82, low, low + 42, '#6c6a84');
	}

	shadeOn(context, front, 0, long, 0, eaves, ['#a29caa', '#84809a', '#6a6882'], 16, true);
	paintOn(context, front, 0, long, 136, 150, fade(shadow, 0.2));
	glow(context, ...place(140, 119, 0), 32, 30, '#f8c068', 0.5, 10);
	paintOn(context, front, 0, long, 0, 12, '#5c5868');
	paintOn(context, front, 0, long, 12, 13.5, '#8e8aa0');
	for (let right = 14; right < long; right += 22)
		paintOn(context, front, right, right + 1.2, 0, 12, fade('#100c24', 0.45));

	paintOn(context, front, 0, long, 86, 89, '#bcb8c4');
	paintOn(context, front, 0, long, 88, 89, '#d8d4e0');
	paintOn(context, front, 0, long, 84, 86, fade(shadow, 0.35));
	paintOn(context, front, -5, long + 5, 150, eaves, '#c0bcc8');
	paintOn(context, front, -5, long + 5, 155, eaves, '#e0dce8');
	paintOn(context, side, -5, deep, 150, eaves, '#74728c');
	for (let right = 2; right < long; right += 10) {
		paintOn(context, front, right, right + 4, 145, 150, '#aca8b8');
		paintOn(context, front, right + 4, right + 6, 144, 150, fade(shadow, 0.3));
	}

	for (let up = 14, index = 0; up < 140; up += 10, index++) {
		const size = index % 2 ? 9 : 14;
		paintOn(context, front, 0, size, up, up + 8, '#c4c0c8');
		paintOn(context, front, 0, size, up - 1, up, fade(shadow, 0.4));
		paintOn(context, side, 0, size, up, up + 8, '#6e6c86');
	}

	track(context, [front(0, 12), front(0, 150)], '#e4e0ec', 1);
	paintWindow(context, 14, 40, false, 22, 34, false);
	paintWindow(context, 14, 104, false, 22, 34, false);
	for (const right of [124, 196, 262]) {
		paintWindow(context, right, 34);
		paintWindow(context, right, bedroom[2], right === bedroom[0]);
	}

	//the window over the door has a wrought balcony
	const bars = (right, up) => spot(right, up, -10);
	paintOn(context, front, 53, 81, 96, 146, '#b4b0bc');
	shadeOn(context, recess, 56, 78, 98, 144, ['#4a5888', '#1c2244', '#121630'], 8);
	paintOn(context, recess, 66, 68, 98, 144, '#b4b0bc');
	paintOn(context, recess, 56, 60, 98, 144, fade('#8a8ab4', 0.4));
	paintBox(context, view, box(44, 90, 0, -10, 96, 92), { top: '#d8d4e0', side: '#6a667c', front: '#b4b0bc' });
	paintOn(context, bars, 44, 90, 112, 113.5, '#0e1018');
	for (let right = 44; right <= 90; right += 4)
		track(context, [bars(right, 96), bars(right, 113)], '#0e1018', 1);
	for (let right = 50; right < 90; right += 12)
		ellipse(context, ...bars(right, 105).map(Math.round), 2, 2, '#0e1018');
}

//a window in its surround with curtains between two green shutters, and a box of flowers under it; the glass is set back,
//so the far side of the opening shows, and a lit window lights the inner edges of its shutters
function paintWindow(context, right, low, lit = false, wide = 32, tall = 42, shutters = true) {
	const shadow = '#140f2c',
		high = low + tall,
		lace = lit ? '#e0904c' : fade('#8a8ab4', 0.4);

	paintOn(context, front, right - 3, right + wide + 3, low - 3, high + 3, '#b4b0bc');
	paintOn(context, front, right - 4, right + wide + 4, high + 3, high + 5, '#e0dce8');
	paintOn(context, front, right, right + wide, low, high, '#d0ccd4');
	shadeOn(context, recess, right + 2, right + wide, low, high, lit ? ['#fff0b8', '#f8c870', '#e09850'] : ['#4a5888', '#1c2244', '#121630'], 8);
	paintOn(context, recess, right + 2, right + 8, low, high, lace);
	paintOn(context, recess, right + wide - 6, right + wide, low, high, lace);
	paintOn(context, recess, right + 2, right + wide, high - 5, high, lit ? '#b86c3c' : '#2c2c58');
	paintBars(context, right, low, wide, tall, lit);
	if (shutters) {
		for (const from of [right - 13, right + wide + 3]) {
			paintOn(context, front, from, from + 10, low - 1, high + 1, '#2a4438');
			paintOn(context, front, from, from + 1.2, low - 1, high + 1, '#4a6a5a');
			for (let slat = low + 2; slat < high; slat += 4)
				paintOn(context, front, from + 1.5, from + 9, slat, slat + 1.2, fade('#08140e', 0.55));
			paintOn(context, front, from - 2.5, from, low - 1, high, fade(shadow, 0.3));
		}

		if (lit) {
			paintOn(context, front, right - 3.5, right - 2.5, low - 1, high + 1, fade('#f8c068', 0.6));
			paintOn(context, front, right + wide + 2.5, right + wide + 3.5, low - 1, high + 1, fade('#f8c068', 0.5));
		}
	}

	paintBox(context, view, box(right - 3, right + wide + 3, 0, -7, low - 4, low - 11), { top: '#1e3a2a', side: '#2e1c20', front: '#4a3034' });
	paintOn(context, front, right - 3, right + wide + 3, low - 18, low - 11, fade(shadow, 0.3));
	for (let flower = 0; flower * 4 < wide + 2; flower++) {
		const [x, y] = place(right - 1 + flower * 4, low - 3 + flower * 7 % 3, -4);
		rect(context, x, y, 2, 3, flower % 2 ? '#2e5038' : '#1e3a2a');
		if (flower % 3 !== 1)
			rect(context, x, y - 1, 2, 2, flower % 2 ? '#b84468' : '#d890ac');
	}
}

//the cross bars of a window, dark against a lit one
function paintBars(context, right, low, wide, tall, lit) {
	const color = lit ? '#6a3a2a' : '#b4b0bc';
	paintOn(context, recess, right + wide / 2, right + wide / 2 + 2, low, low + tall, color);
	paintOn(context, recess, right + 2, right + wide, low + tall * 0.62, low + tall * 0.62 + 1.4, color);
}

//the carved door in its surround under a canopy of glass, up two steps, with the lamp, the doorbells and a letterbox that nobody
//empties, and the issues that nobody bought
function paintDoor(context) {
	const [left, right, sill, top] = door,
		dark = '#0a0618',
		glass = level(42, 92, 0, -24, 84);

	paintBox(context, view, box(38, 96, 0, -26, 5), { top: '#9e9aac', side: '#3a384a', front: '#6e6c80' });
	paintBox(context, view, box(43, 91, 0, -14, 10), { top: '#aaa6b8', side: '#3a384a', front: '#7a788c' });
	paintOn(context, front, left - 5, right + 5, sill, top + 6, '#b4b0bc');
	paintOn(context, front, left - 5, left - 4, sill, top + 6, '#d8d4e0');
	paintOn(context, front, left, right, sill, top, '#1e0e0c');
	shadeOn(context, recess, left + 1, right, sill, top, ['#5a3a2e', '#4a2e28', '#3a2224'], 8);
	shadeOn(context, recess, left + 4, right - 3, top - 12, top - 3, ['#3a4a74', '#1a2040'], 4);
	for (let bar = left + 9; bar < right - 4; bar += 6)
		paintOn(context, recess, bar, bar + 1, top - 12, top - 3, '#5a3a2c');

	for (const from of [left + 4, left + 19]) {
		for (const [low, high] of [[sill + 6, sill + 24], [sill + 28, sill + 48]]) {
			paintOn(context, recess, from, from + 12, low, high, '#22100c');
			paintOn(context, recess, from + 1.2, from + 12, low, high - 1.2, '#74493a');
			paintOn(context, recess, from + 3, from + 10, low + 2.5, high - 3.5, '#4c2e26');
		}
	}

	const [knobX, knobY] = place(left + 17.5, sill + 40, 4);
	ellipse(context, knobX, knobY, 2, 2, '#a07c30');
	rect(context, knobX - 1, knobY - 1, 1, 1, '#f0d890');
	paintOn(context, recess, right - 6, right - 4, sill + 26, sill + 33, '#c8a048');
	paintOn(context, recess, left + 4, right - 3, sill + 1, sill + 4, '#8c7034');
	paintOn(context, recess, left + 1, left + 5, sill, top, fade(dark, 0.35));
	polygon(context, view.facing(corner[0] + right, corner[0] + right + 0.1, sill, top, corner[1]), '#8a8698');
	polygon(context, [...front(right, sill), ...front(right, top), ...recess(right, top), ...recess(right, sill)], '#8a8698');

	paintOn(context, front, 40, 94, 78, 84, fade(dark, 0.3));
	polygon(context, glass, '#4a5c7c');
	polygon(context, level(42, 60, 0, -24, 84), fade('#b8c8e8', 0.25));
	for (let pane = 42; pane <= 92; pane += 10)
		track(context, [spot(pane, 84, 0), spot(pane, 84, -24)], '#14161c', 1);
	track(context, [spot(42, 84, -24), spot(92, 84, -24)], '#14161c', 1);
	for (const edge of [44, 90])
		track(context, [spot(edge, 84, -22), front(edge, 70)], '#14161c', 1);

	//unlit: paintLife lights it
	rect(context, lamp[0], lamp[1] - 3, 4, 2, '#14161c');
	rect(context, lamp[0] - 1, lamp[1] - 1, 6, 1, '#14161c');
	rect(context, lamp[0], lamp[1], 4, 6, '#3a4260');
	rect(context, lamp[0], lamp[1], 1, 3, '#7a84a8');
	rect(context, lamp[0], lamp[1] + 6, 4, 1, '#14161c');

	//the third one is his, and its button glows
	paintOn(context, front, 91, 101, 34, 55, '#7a6030');
	paintOn(context, front, 91, 101, 54, 55, '#d8bc70');
	paintOn(context, front, 91, 92, 34, 55, '#b0944c');
	glow(context, ...place(98, 42, 0), 5, 4, '#ff6048', 0.6);
	for (let bell = 0; bell < 4; bell++) {
		const his = bell === 2,
			up = 50 - bell * 4.5;

		paintOn(context, front, 92.5, 96, up - 2.5, up, his ? '#f0f0e8' : '#a8a090');
		paintOn(context, front, 97, 99.5, up - 2.5, up, his ? '#ff5040' : '#d0c8bc');
	}

	paintBox(context, view, box(92, 107, 0, -5, 28, 16), { top: '#c05058', side: '#5a161c', front: '#882a30' });
	const [x, y] = place(94, 28, -3);
	polygon(context, [x + 1, y, x + 3, y - 7, x + 6, y - 6, x + 5, y], '#d8d8e0');
	polygon(context, [x + 5, y, x + 7, y - 6, x + 11, y - 4, x + 9, y], '#aca8b8');

	//each bundle is tied with a string, with a sword on the cover
	for (const [from, away, copies, color] of [[44, -11, 5, '#6a2a60'], [45, -2, 3, '#8a4e22'], [78, -12, 4, '#2a4c7a']]) {
		const high = 10 + copies * 2.4;
		paintBox(context, view, box(from, from + 12, away + 9, away, high, 10), { top: color, side: '#6e6a7c', front: '#c8c4cc' });
		for (let copy = 1; copy < copies; copy++)
			polygon(context, view.facing(corner[0] + from, corner[0] + from + 12, 10 + copy * 2.4, 10.6 + copy * 2.4, corner[1] + away), '#6e6a7c');

		track(context, [spot(from + 6, high, away + 9), spot(from + 6, high, away), spot(from + 6, 10, away)], '#3a2c24', 1);
		rect(context, ...place(from + 3, high, away + 5), 5, 1, '#d8d8e8');
	}
}

//the path of slabs from the gate, the hedges under the windows, the roses in the near corner and a gnome; the moon lights their tops
function paintGarden(context) {
	const random = seeded(14),
		dark = '#0a0618';

	paintShaded(context, level(gate[0] + 3, gate[1] - 3, -26, fence), ['#4e4c5c', '#5c5a70'], 6);
	for (const away of [-36, -46])
		polygon(context, level(gate[0] + 3, gate[1] - 3, away, away - 1.2), fade('#100e24', 0.35));

	for (const [from, to] of [[4, 36], [112, 296]]) {
		paintBox(context, view, box(from, to, -3, -17, 21), { top: '#3c5c4c', side: '#122018', front: '#223c2e' });
		for (let leaf = 0; leaf < (to - from) * 1.2; leaf++) {
			const [x, y] = place(from + random() * (to - from), 2 + random() * 18, -17);
			rect(context, x, y, 2, 1, random() > 0.5 ? fade('#6a9078', 0.35) : fade('#081008', 0.4));
		}
	}

	for (const [right, up, away] of [[-36, 16, -30], [-22, 27, -36], [-10, 14, -28], [-28, 8, -44], [-4, 24, -42], [-17, 36, -32], [-44, 30, -36]]) {
		const [x, y] = place(right, up, away);
		ellipse(context, x, y + 3, 7, 6, '#1e3a2a');
		ellipse(context, x - 1, y + 1, 4, 3, '#2e5040');
		ellipse(context, x, y, 3, 3, '#a82c48');
		rect(context, x - 1, y - 2, 2, 1, '#e88098');
	}

	//the gnome
	const [x, y] = place(106, 0, -36);
	polygon(context, [x - 4, y - 12, x + 3, y - 12, x + 4, y - 2, x - 5, y - 2], '#2e4888');
	rect(context, x - 5, y - 7, 9, 1, '#1a120e');
	rect(context, x - 3, y - 16, 5, 4, '#d0a088');
	polygon(context, [x - 3, y - 13, x + 2, y - 13, x + 1, y - 7, x - 1, y - 6, x - 2, y - 8], '#dcdce4');
	polygon(context, [x - 4, y - 16, x + 3, y - 16, x, y - 25], '#b02838');
	track(context, [[x - 4, y - 17], [x, y - 25]], '#e05868', 1);
	rect(context, x - 2, y - 15, 1, 1, '#18181c');
	rect(context, x + 1, y - 15, 1, 1, '#18181c');
	rect(context, x - 5, y - 2, 4, 2, '#2a1a14');
	rect(context, x, y - 2, 4, 2, '#2a1a14');
	polygon(context, [x - 4, y - 16, x - 2, y - 16, x - 2, y - 2, x - 5, y - 2], fade(dark, 0.3));
}

//the iron fence on its low wall between stone posts with balls, nearest and biggest at the left; the gate stands open, folded back
function paintFence(context) {
	const iron = '#0c0e14',
		runs = [[-110, gate[0]], [gate[1], 440]];

	for (const [from, to] of runs) {
		paintBox(context, view, box(from, to, fence + 4, fence - 4, 10), { top: '#a4a0b4', front: '#6a687c' });
		paintOn(context, rail, from, to, 9, 10, '#c4c0d0');
		for (let right = from + 5; right < to; right += 7) {
			track(context, [rail(right, 10), rail(right, 50)], iron, 1);
			rect(context, ...place(right, 53, fence), 1, 2, '#9a98ac');
		}

		for (const up of [15, 44])
			paintOn(context, rail, from, to, up, up + 1.6, iron);
	}

	for (const post of posts) {
		const tall = gate.includes(post) ? 62 : 56,
			[x, y] = place(post, tall + 9, fence),
			size = Math.max(2, Math.round(view.scale(corner[1] + fence, corner[0] + post) * 5));

		paintBox(context, view, box(post - 6, post + 6, fence + 6, fence - 6, tall), { side: '#4a485c', front: '#8e8ca0' });
		paintBox(context, view, box(post - 6, post + 6, fence + 6, fence - 6, 10), { side: '#3a384a', front: '#6a687c' });
		paintBox(context, view, box(post - 8, post + 8, fence + 8, fence - 8, tall + 4, tall), { top: '#d8d4e4', side: '#5a586c', front: '#b4b0c4' });
		ellipse(context, x, y, size, size, '#a8a4b4');
		ellipse(context, x + 1, y - 1, Math.max(1, size - 2), Math.max(1, size - 2), '#c8c4d4');
	}

	//the leaves of the gate lie back against the fence inside
	for (const [post, dir] of [[gate[0], -1], [gate[1], 1]]) {
		for (let bar = 9; bar < 40; bar += 6)
			track(context, [spot(post + dir * bar, 4, fence + 5), spot(post + dir * bar, 54, fence + 5)], '#30344a', 1);
	}
}

//something western under a cover, parked at the kerb nearest to us with its back to the camera: the moon on its top,
//the bumper and the number plate showing under the hem
function paintCar(context) {
	const rear = (away, up = 0) => spot(70, up, away);
	polygon(context, level(62, 258, -126, -204), fade('#06060e', 0.45));
	for (const away of [-143, -183])
		paintOn(context, rear, away - 7, away + 7, 0, 13, '#0a0a0e');

	paintBox(context, view, box(70, 250, -132, -194, 31, 8), { top: '#9aa2b8', side: '#6a7288', front: '#586078' });
	paintBox(context, view, box(108, 214, -139, -187, 47, 31), { top: '#a8b0c4', side: '#7a829a', front: '#5c647c' });
	polygon(context, [...spot(70, 31, -194), ...spot(108, 47, -187), ...spot(108, 47, -139), ...spot(70, 31, -132)], '#8690a8');
	track(context, [spot(108, 47, -187), spot(108, 47, -139)], '#c8d0e4', 1);
	track(context, [rear(-194, 31), rear(-132, 31)], '#b4bcd0', 1);
	for (const away of [-181, -164, -147])
		track(context, [rear(away, 30), rear(away + 3, 14)], '#4a5268', 1);
	for (const away of [-176, -152])
		track(context, [spot(106, 46, away), spot(72, 32, away - 2)], '#6a7490', 1);

	paintOn(context, rear, -194, -132, 8, 15, fade('#0a0c20', 0.3));
	track(context, [rear(-194, 14), rear(-132, 14)], '#a8966a', 1);
	paintOn(context, rear, -192, -134, 4, 8, '#b8bcc8');
	paintOn(context, rear, -192, -134, 4, 5, '#5a5e6c');
	paintOn(context, rear, -173, -153, 8.5, 13, '#e8e4c8');
	paintOn(context, rear, -169, -157, 10, 11.5, '#3a3a48');
	for (const away of [-190, -140])
		paintOn(context, rear, away, away + 4, 9, 13, '#a02428');
}

//what moves here: Ludwig behind the curtains until he comes down, the neighbour's television, smoke, and the light at the door
function paintLife(context, time, g) {
	const down = g.actor('ludwig').visible,
		blink = Math.floor(time / 90),
		[left, right, sill, top] = door;

	paintOn(context, behind, ...television, ['#3a5a9a', '#5c84c8', '#42629c', '#7ca0d8', '#34508c'][blink * 7 % 11 % 5]);
	paintOn(context, behind, television[0] + 11, television[0] + 13, television[2], television[3], '#5e5878');
	paintChimneySmoke(context, time, ...place(269, 206, 27), '#8c8cac', { period: 4800, alpha: 0.4, drift: [22, -14], size: [2, 2] });
	if (!down) {
		paintSilhouette(context, time);
		return;
	}

	//the door stands open into a warm hall
	shadeOn(context, recess, left + 1, right, sill, top, ['#f8d088', '#e8b060', '#d89850'], 8);
	paintOn(context, recess, left + 1, right, sill, sill + 9, '#8c4c34');
	paintOn(context, recess, left + 1, right, sill + 8, sill + 9, '#b06a44');
	paintOn(context, recess, left + 20, right - 4, sill + 36, sill + 52, '#6c4020');
	paintOn(context, recess, left + 22, right - 6, sill + 38, sill + 50, '#90b0a0');
	paintOn(context, recess, left + 1, left + 7, sill, top, '#4a2e28');

	for (const size of [1, 0.65, 0.35]) {
		ellipse(context, lamp[0] + 2, lamp[1] + 3, Math.round(24 * size), Math.round(22 * size), warm);
		polygon(context, level(67 - 50 * size, 67 + 50 * size, 0, -20 - 40 * size), warm);
	}

	rect(context, lamp[0], lamp[1], 4, 6, '#fff4c0');
	for (let moth = 0; moth < 3; moth++) {
		const angle = time / (240 + moth * 70) + moth * 2;
		rect(context, Math.round(lamp[0] + 2 + Math.cos(angle) * (6 + moth * 2)), Math.round(lamp[1] + 3 + Math.sin(angle * 1.7) * 6),
			1 + (blink + moth) % 2, 1, '#f0e8d0');
	}
}

const ludwigShape = { coat: '#8a5632', top: 'coat', build: 'large' };

//he walks from one side of his bedroom to the other, getting ready for bed
function paintSilhouette(context, time) {
	const [right, , low] = bedroom,
		pane = area(recess, right + 2, right + 32, low, low + 42),
		turn = time / 2600 % 2,
		x = Math.round(pane.x - 6 + (turn < 1 ? turn : 2 - turn) * (pane.width + 12)),
		top = pane.y + 10;

	clipped(context, [[pane.x + 1, pane.y + 3, pane.width - 2, pane.height - 5]], () => {
		paintPerson(context, x, top + 40, 40, ludwigShape, { dir: turn < 1 ? 'E' : 'W', walk: strolled(time, 0.4), tint: '#8a5632' });
	});

	paintBars(context, right, low, 32, 42, true);
}
