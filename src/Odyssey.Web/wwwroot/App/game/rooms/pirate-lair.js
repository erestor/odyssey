import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { placeOfficers } from '../pirate.js';
import { boxFaces, camera, lettering, paintBox, paintInFront, paintShaded, paintShadows, smallLettering } from '../view.js';

//The lair is seen from beside its door by a camera turned to the right: the wall with the door, the cartons and the racks of drives runs
//away to the corner on its right, and the wall with the bench of computers comes from that corner towards the camera. A place in the room
//is given as for camera in view.js, and what stands in it as boxes.
const view = camera([104, 46], 84, 350, 0.49),
	backZ = 300, //how far away the wall with the racks is
	rightX = 250, //and how far to the right the one with the bench
	ceiling = 88,
	floor = (...places) => places.flatMap(([right, away]) => view.spot(right, 0, away).map(Math.round)),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	//the rectangle of the screen that boxes take up, for a hotspot
	bounds = (...boxes) => {
		const corners = boxes.flatMap(faces).flat(),
			xs = corners.filter((_, index) => index % 2 === 0),
			ys = corners.filter((_, index) => index % 2 === 1),
			x = Math.floor(Math.min(...xs)),
			y = Math.floor(Math.min(...ys));

		return { x, y, width: Math.ceil(Math.max(...xs)) - x, height: Math.ceil(Math.max(...ys)) - y };
	},
	scaling = { top: 132, topScale: 1.04, bottom: 199, bottomScale: 1.52 },
	door = { left: 80, right: 110, high: 62 },
	racks = [156, 184, 212].map(left => ({ left, right: left + 22, high: 58, far: backZ, near: backZ - 24 })),
	drives = [18, 31, 44], //how high the drives of a rack are
	//a carton of disks so many cartons up a pile
	carton = (left, far, level = 0) => ({ left, right: left + 24, low: level * 18, high: level * 18 + 18, far, near: far - 20 }),
	cartons = [carton(114, backZ), carton(114, backZ, 1), carton(115, backZ, 2), carton(108, 276), carton(109, 276, 1)],
	parcels = [
		[{ left: 110, right: 123, low: 36, high: 45, far: 274, near: 263 }, '#3c6cb0', '#f0d860'],
		[{ left: 124, right: 132, low: 36, high: 42, far: 272, near: 262 }, '#48884c', '#f0f0f0'],
		[{ left: 112, right: 121, low: 45, high: 51, far: 273, near: 265 }, '#b84058', '#f0f0f0']
	],
	bench = { left: 232, right: rightX, low: 22, high: 24, far: 274, near: 170 },
	computers = [262, 249, 188], //how far away the three of them on the bench are
	monitor = away => ({ left: 238, right: 249, low: 24, high: 38, far: away + 12, near: away }),
	modem = { left: 240, right: 248, low: 24, high: 27, far: 209, near: 202 },
	printer = { left: 237, right: 249, low: 24, high: 30, far: 184, near: 173 },
	desk = { left: 176, right: 208, low: 21, high: 23, far: 206, near: 186 },
	cards = { left: 190, right: 206, low: 23, high: 29, far: 202, near: 194 },
	card = { left: 190, right: 206, low: 29, high: 40, far: 198.5, near: 198 },
	lamp = { left: 179, right: 190, low: 23, high: 41, far: 203, near: 202 },
	bed = { left: 214, right: rightX, low: 6, high: 15, far: 164, near: 80 },
	evidence = { left: 142, right: 157, high: 9, far: 250, near: 238 },
	nearCarton = { left: 70, right: 96, high: 14, far: 194, near: 174 },
	openCarton = { left: 67, right: 99, high: 19, far: 199, near: 168 }, //with its flaps
	//where the Pirate sits and the officers work
	seat = floor([147, 209]),
	counter = floor([128, 250]),
	reader = floor([217, 196]),
	seatScale = scaling.topScale + (scaling.bottomScale - scaling.topScale) * (seat[1] - scaling.top) / (scaling.bottom - scaling.top);

//where and when the officers began to search; only the disks they throw about depend on it, so it is not saved
const searched = [];

//the night shot of the prologue (lair.js) shows the same room from the same place
export { view, ceiling, computers, monitor, desk, lamp };

//the Pirate's lair from the prologue, now lit, while the officers search it; the confession ends Act 1
export default {
	name: 'rooms.pirateLair',
	music: 'lair',
	background: paintBackground,
	//from the door past the cartons to the racks, round the desk and the chair, and down between the open carton and the bed
	walkArea: {
		outer: [...floor([80, 298], [108, 298], [108, 282], [102, 280], [102, 246], [160, 234], [160, 270], [214, 270], [214, 210], [172, 210],
			[172, 182], [210, 182], [210, 168], [208, 130]), 319, 190, 319, 199, 116, 199, 114, 191, 95, 179, 51, 187, 40, 199, 0, 199, 0, 152],
		holes: [floor([135, 219], [160, 219], [160, 200], [135, 200])]
	},
	scaling,
	entries: {
		door: { x: floor([94, 286])[0], y: floor([94, 286])[1], dir: 'E', sound: 'door' }
	},
	onEnter: async g => {
		const pirate = g.actor('pirate');
		pirate.room = 'pirateLair';
		pirate.x = seat[0];
		pirate.y = seat[1];
		pirate.visible = true;
		pirate.sitting = true;
		g.pose('smug', 'pirate');
		placeOfficers(g, 'pirateLair', 196);
		for (const [id, x, y] of [['officer', ...counter], ['officer2', ...reader]]) {
			Object.assign(g.actor(id), { x, y });
			g.face('W', id);
		}

		if (!g.flag('searched'))
			await g.cutscene(search);
	},
	objects: [
		{
			id: 'drives',
			baseline: 2,
			draw: paintDrives
		},
		{
			id: 'screens',
			baseline: 2,
			draw: paintScreens
		},
		{
			id: 'life',
			baseline: 3,
			draw: paintLife
		},
		{
			id: 'thrown',
			baseline: seat[1] - 2,
			draw: paintThrown
		},
		{
			id: 'chair',
			baseline: seat[1] - 1,
			draw: paintChair
		},
		{
			//the arms of the chair are in front of him who sits in it
			id: 'arms',
			baseline: seat[1] + 1,
			draw: paintArms
		},
		{
			id: 'evidence',
			baseline: floor([evidence.left, evidence.near])[1],
			draw: paintEvidence
		},
		{
			id: 'boxes',
			name: 'pirateLair.boxes',
			...bounds(...cartons.slice(0, 5)),
			walkTo: { x: floor([110, 240])[0], y: floor([110, 240])[1], dir: 'N' },
			look: g => g.say('pirateLair.boxesAndBoxesOfDisks') //Boxes and boxes of disks, all labelled "Dark Force". The same label as on the Emperor's desk on Elba.
		},
		{
			id: 'records',
			name: 'pirateLair.records',
			...bounds(cards, card),
			walkTo: { x: floor([169, 195])[0], y: floor([169, 195])[1], dir: 'E' },
			look: g => g.say('pirateLair.customerRecordsHalfOfBrno') //Customer records. Half of Brno, and a whole page for Score. The magazine from Invex. Interesting.
		},
		{
			id: 'parcels',
			name: 'pirateLair.parcels',
			...bounds(...parcels.map(parcel => parcel[0])),
			walkTo: { x: floor([122, 236])[0], y: floor([122, 236])[1], dir: 'N' },
			look: g => g.say('pirateLair.parcelsWithRibbonsAll') //Parcels with ribbons, all for the editors of Excalibur. And it isn't even Christmas.
		},
		{
			//who walks behind the desk is hidden by it
			id: 'desk',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: floor([desk.right, desk.near])[1] - 1,
			picture: (context, width, height) => paintInFront(context, width, height, [{ ...desk, low: 0 }, cards, card, lamp].flatMap(faces), paintBackground)
		},
		{
			//and so is who walks behind the open carton nearest to the camera
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: floor([nearCarton.right, nearCarton.near])[1],
			picture: (context, width, height) => paintInFront(context, width, height, faces(openCarton), paintBackground)
		}
	]
};

async function search(g) {
	const caption = g.narrate('pirateLair.officersSearchLair'); //The officers search the lair.
	await Promise.all([
		rummage(g, 'officer', [[172, 266], [208, 266]], counter),
		rummage(g, 'officer2', [[212, 262], [212, 158]], reader)
	]);
	await caption;
	await g.say('officer2', 'pirateLair.disksHundredsOfThem'); //Disks. Hundreds of them.
	await g.say('officer', 'pirateLair.andCustomerRecordsTake'); //And customer records. Take your time with him, agent. He isn't going anywhere.
	g.setFlag('searched');
}

//an officer goes from one place to another, throws disks over his shoulder there, and ends where he stays
async function rummage(g, id, places, [x, y]) {
	for (const spot of places) {
		await g.walk(...floor(spot), id);
		g.face('N', id);
		g.pose('searches', id);
		g.sound('rustle');
		searched.push({ x: g.actor(id).x, y: g.actor(id).y, at: g.time });
		await g.wait(1700);
	}

	await g.walk(x, y, id);
	g.face('W', id);
}

//the disks in the air, turning over, and then for a while on the floor
function paintThrown(context, time) {
	for (const { x, y, at } of searched) {
		for (let disk = 0; disk < 3; disk++) {
			const since = time - at - 700 - disk * 500,
				part = Math.min(1, since / 520),
				aside = 14 + disk * 9;

			if (since < 0 || since > 5000)
				continue;

			const diskX = Math.round(x + 8 + aside * part),
				diskY = Math.round(y - 72 + (76 + disk * 3) * part * part - Math.sin(part * Math.PI) * 14),
				flat = part === 1 || Math.floor(since / 70) % 2;

			rect(context, diskX, diskY, 5, flat ? 2 : 5, '#202028');
			rect(context, diskX + 1, diskY, 3, flat ? 1 : 2, '#c02020');
		}
	}
}

//a rectangle that faces along the room, one that runs along it and one that lies flat, as for camera in view.js
function facing(context, from, to, low, high, away, color) {
	polygon(context, view.facing(from, to, low, high, away), color);
}

function along(context, right, far, near, low, high, color) {
	polygon(context, view.along(right, low, high, far, near), color);
}

function lying(context, left, right, up, far, near, color) {
	polygon(context, view.flat(left, right, up, far, near), color);
}

//small letters on something that faces along the room, each put where the camera sees its place
function write(context, text, right, up, away, color) {
	const pitch = 4 / (view.spot(right + 1, up, away)[0] - view.spot(right, up, away)[0]);
	for (const [index, letter] of [...text].entries())
		smallLettering(context, letter, ...view.spot(right + index * pitch, up, away).map(Math.round), color);
}

//two o'clock in the afternoon, but the window is blacked out: the room is lit by the bare bulb over its middle, so the walls and the
//floor are brightest round it and darken towards the door, the near end of the right wall and the camera, and the screens add their green
function paintBackground(context, width, height) {
	paintLair(context, width, height);

	//the light of the bulb on the ceiling and the walls, and its pool on the floor and the rug below
	const [bulbX, bulbY] = view.spot(165, 66, 225).map(Math.round);
	glow(context, bulbX, bulbY - 10, 190, 120, '#ffe8b0', 0.3, 16);
	glow(context, seat[0], seat[1], 120, 26, '#f8d890', 0.3, 14);
	finish(context, width, height, { light: '#f8e0a8', shade: '#1c1410', tone: 0.2, vignette: 0.45, colors: 192 });
}

//the room and what stands in it, before any light is laid on it; searched, it also has the presents the officers found and the card
//one of them has pulled up to read, which are not there yet in the night of the prologue
export function paintLair(context, width, height, searched = true) {
	paintShell(context, width, height);
	paintCast(context, width, height);
	paintDoor(context);
	paintHangings(context);
	for (const [index, rack] of [...racks.entries()].reverse())
		paintRack(context, rack, index);

	paintCables(context);
	paintBench(context);
	for (const box of cartons)
		paintCarton(context, box);

	if (searched)
		paintParcels(context);

	paintFloorThings(context);
	paintDesk(context, searched);
	paintBed(context);
	paintNear(context);
}

//an ordinary rented room, now that somebody has switched on the light: a ceiling gone yellow, faded wallpaper, floorboards and a worn rug
function paintShell(context, width, height) {
	const random = seeded(49),
		[cornerX, cornerY] = view.spot(rightX, ceiling, backZ).map(Math.round),
		walls = [(from, to, low, high, color) => facing(context, 40 + from * (rightX - 40), 40 + to * (rightX - 40), low, high, backZ, color),
			(from, to, low, high, color) => along(context, rightX, backZ - from * 170, backZ - to * 170, low, high, color)];

	blend(context, 0, 0, width, cornerY + 4, ['#8c7c58', '#b8a878', '#d0c090'], 10);
	paintShaded(context, view.facing(40, rightX, 0, ceiling, backZ), ['#5c5046', '#907c56', '#bca470', '#c4ac74', '#b49c6c'], 16, true);
	paintShaded(context, view.along(rightX, 0, ceiling, backZ, 130), ['#b49c68', '#a48c60', '#806c50', '#605448'], 16, true);
	for (const wall of walls) {
		for (let place = 0.01; place < 1; place += 0.04) {
			wall(place, place + 0.008, 0, ceiling, fade('#4a3c24', 0.14));
			for (let up = 8 + random() * 4; up < ceiling - 4; up += 11) {
				wall(place + 0.02, place + 0.03, up, up + 1.6, fade('#a03c30', 0.45));
				wall(place + 0.02, place + 0.025, up - 1.4, up, fade('#3c5028', 0.45));
			}
		}

		wall(0, 1, ceiling - 2.5, ceiling, fade('#f4e8c8', 0.6));
		wall(0, 1, 0, 4, '#5c4230');
		wall(0, 1, 3.4, 4, '#8a6a48');
	}
	rect(context, cornerX, cornerY, 1, Math.round(view.spot(rightX, 0, backZ)[1]) - cornerY, fade('#3c3020', 0.3));

	//the boards run along the racks; they are lightest under the bulb and darken towards the walls and the camera
	paintShaded(context, [...view.spot(40, 0, backZ), ...view.spot(rightX, 0, backZ), ...view.spot(rightX, 0, 130), width, height, 0, height],
		['#7c5834', '#9a7040', '#aa7c46', '#8a643a', '#62442a'], 16);

	for (let away = backZ - 8; away > 150; away -= 8) {
		track(context, [view.spot(40, 0, away), view.spot(rightX, 0, away)], fade('#3a2410', 0.35), 1);
		const right = 60 + random() * 180;
		track(context, [view.spot(right, 0, away), view.spot(right, 0, away - 8)], fade('#2a1808', 0.45), 1);
	}

	const rug = inset => view.flat(114 + inset, 180 - inset, 0, 232 - inset, 186 + inset);
	paintShaded(context, rug(0), ['#9a4a3e', '#7a3430'], 8);
	paintShaded(context, rug(3), ['#d0b07a', '#a8865a'], 8);
	paintShaded(context, rug(5), ['#9a4a3e', '#7a3430'], 8);
	paintShaded(context, rug(13), ['#b48462', '#94503e'], 8);
}

//the light hangs over the middle of the room, so what stands against the walls throws its shadow on them and on the floor, away from it
function paintCast(context, width, height) {
	paintShadows(context, width, height, [
		...racks.map(rack => rack.left < 170 ?
			view.facing(rack.left - 7, rack.left, 0, rack.high - 4, backZ) :
			view.facing(rack.right, rack.right + 6, 0, rack.high - 4, backZ)),
		view.facing(106, 114, 0, 50, backZ),
		view.flat(100, 108, 0, 278, 256),
		view.flat(104, 134, 0, 258, 252),
		view.flat(desk.left + 2, desk.right + 6, 0, desk.far, desk.near - 8),
		view.along(rightX, 0, bench.low, bench.far, bench.near),
		view.flat(bench.left, rightX, 0, bench.far, bench.near),
		view.flat(bed.left - 6, bed.left, 0, bed.far + 3, 110),
		view.along(rightX, 50, 80, 240, 236),
		view.along(rightX, 48, 82, 216, 212),
		view.along(rightX, 44, 84, 172, 167)
	], '#0c0810', 0.4);
}

//the door at the near end of the wall, with its locks, its chain and the peephole, and a cardigan on its hook; far from the light,
//it darkens towards the camera, and its panels are sunk with a shadow under their top edge and a lit bottom edge
function paintDoor(context) {
	const { left, right, high } = door;
	facing(context, left - 3, right + 3, 0, high + 3, backZ, '#14100c');
	paintShaded(context, view.facing(left, right, 0, high, backZ), ['#2a1c14', '#3e2c1e', '#54402c'], 12, true);
	for (const [low, top] of [[33, 56], [5, 27]]) {
		paintShaded(context, view.facing(left + 4, right - 4, low, top, backZ), ['#30221a', '#4a3828', '#5e4832'], 10, true);
		facing(context, left + 4, right - 4, top - 1.5, top, backZ, fade('#0c0808', 0.5));
		facing(context, left + 4, right - 4, low, low + 1, backZ, fade('#a07c58', 0.4));
	}

	facing(context, left + 14, right - 14, 46, 48, backZ, '#c8c0a0');
	for (const up of [22, 28, 34])
		facing(context, right - 6, right - 2, up, up + 3, backZ, '#a0a0a8');

	facing(context, right - 8, right + 2, 40, 41, backZ, '#8a8a90');
	facing(context, left + 9, left + 11, 52, 54, backZ, '#c8c0a0');
	polygon(context, [...view.spot(left + 5, 52, backZ), ...view.spot(left + 15, 52, backZ), ...view.spot(left + 18, 46, backZ),
		...view.spot(left + 18, 28, backZ), ...view.spot(left + 14, 22, backZ), ...view.spot(left + 5, 22, backZ),
		...view.spot(left + 2, 46, backZ)], '#6c7c58');

	facing(context, left + 9.5, left + 10.5, 23, 50, backZ, '#4c5c3c');
	facing(context, left + 15, left + 16, 28, 45, backZ, '#4c5c3c');
	for (const up of [30, 36, 42])
		facing(context, left + 8, left + 9, up, up + 1, backZ, '#e0d8b0');
}

//on the right wall the pirate flag, a poster and the blacked-out window with a slit of light from the street
function paintHangings(context) {
	const wall = rightX - 0.2,
		[skullX, skullY] = view.spot(wall, 66, 256).map(Math.round);

	paintShaded(context, view.along(wall, 52, 80, 272, 240), ['#1e1e26', '#0a0a0e'], 8);
	for (const fold of [262, 248])
		along(context, wall, fold, fold - 3, 52, 80, fade('#000000', 0.5));

	for (let bone = -5; bone <= 5; bone++) {
		rect(context, skullX + bone, skullY + 3 + Math.round(bone * 0.75), 1, 1, '#e8e8e0');
		rect(context, skullX + bone, skullY + 1 - Math.round(bone * 0.45), 1, 1, '#e8e8e0');
	}
	rect(context, skullX - 3, skullY - 5, 6, 5, '#e8e8e0');
	rect(context, skullX - 2, skullY, 4, 2, '#e8e8e0');
	rect(context, skullX - 2, skullY - 3, 1, 2, '#0a0a0e');
	rect(context, skullX + 1, skullY - 3, 1, 2, '#0a0a0e');

	paintShaded(context, view.along(wall, 50, 82, 234, 216), ['#e0b840', '#b08828'], 8);
	paintShaded(context, view.along(wall, 60, 80, 232.5, 217.5), ['#3a5c9c', '#22407a'], 8);
	along(context, wall, 231, 219, 52.5, 57, '#a02a20');
	paintShaded(context, view.along(wall, 44, 86, 210, 170), ['#4c4c58', '#2e2e38'], 8);
	along(context, wall, 207.5, 172.5, 46.5, 83.5, '#0c0c12');
	along(context, wall, 191, 189.5, 46.5, 83.5, '#1a1a22');
	along(context, wall, 174.5, 172.5, 46.5, 83.5, '#8a7440');
}

//a rack is a cabinet with three drives, their slots and labels, and a vent at the bottom; the bulb lights its top and its front from above,
//and its side is turned from the light
function paintRack(context, rack, index) {
	const { left, right, high, far, near } = rack,
		on = (from, to, low, top, color) => facing(context, from, to, low, top, near, color);

	paintShaded(context, view.along(left, 0, high, far, near), ['#5a5a6c', '#3c3c4a', '#24242e'], 8);
	for (let up = 10; up < high - 6; up += 6)
		along(context, left, far - 5, near + 5, up, up + 2, fade('#08080c', 0.4));

	lying(context, left, right, high, far, near, '#b4b4c6');
	paintShaded(context, view.facing(left, right, 0, high, near), ['#84849c', '#66667c', '#3e3e4e'], 12);
	on(left, right, high - 1.5, high, '#a4a4b8');
	on(left, left + 0.8, 2, high, fade('#d0d0e4', 0.4));
	for (const low of drives) {
		on(left + 1.5, right - 1.5, low, low + 11, '#34343f');
		on(left + 1.5, right - 1.5, low + 10.2, low + 11, fade('#b0b0c8', 0.35));
		on(left + 3, right - 3, low + 6.4, low + 8.4, '#0c0c12');
		on(left + 3, left + 10, low + 1.2, low + 3.6, (index + low) % 3 ? '#d8d4c0' : '#c8a848');
	}

	for (let up = 4.5; up < 15; up += 2.8)
		on(left + 3, right - 3, up, up + 1.3, '#22222a');

	on(left, right, 0, 2.2, '#14141a');
}

//the bundles of cable that hang from rack to rack and run on along the wall to the bench, and the fan against the heat of the drives
function paintCables(context) {
	const [fanX, fanY] = fanAt();
	for (const [index, color] of ['#1a1a22', '#6a2424', '#24345a'].entries()) {
		const points = [];
		for (let right = 152; right <= 248; right += 4)
			points.push(view.spot(right, 82 - index * 1.6 - Math.abs(Math.sin((right - 152) / 28 * Math.PI)) * 5, backZ - 1));

		track(context, points, color, 1);
	}

	rect(context, fanX - 1, fanY + 6, 2, 5, '#8a8e96');
	rect(context, fanX - 5, fanY + 10, 10, 2, '#8a8e96');
	ellipse(context, fanX, fanY, 8, 8, '#b8bcc4');
	ellipse(context, fanX, fanY, 7, 7, '#3a3e48');
	paintBlades(context, fanX, fanY, 0);
}

//where the fan stands, on the middle rack
function fanAt() {
	return view.spot(racks[1].left + 11, racks[1].high + 9.5, backZ - 12).map(Math.round);
}

function paintBlades(context, x, y, angle) {
	for (let blade = 0; blade < 3; blade++) {
		const turn = angle + blade * Math.PI * 2 / 3;
		track(context, [[x, y], [x + Math.cos(turn) * 6, y + Math.sin(turn) * 6]], '#90a8c0', 2);
	}
	rect(context, x - 1, y - 1, 2, 2, '#e0e4e8');
}

//a carton of disks with the Dark Force label; the light from above catches its top, and its side falls into shadow
function paintCarton(context, box) {
	const { left, right, low, high, near } = box;
	paintBox(context, view, box, { top: '#d0b47c', side: '#5c4a2a' });
	paintShaded(context, view.facing(left, right, low, high, near), ['#a88e5c', '#86703e'], 8);
	facing(context, left, right, high - 0.8, high, near, '#d8bc84');
	facing(context, left + 10, left + 14, low, high, near, fade('#e8d4a0', 0.45));
	lying(context, left + 10, left + 14, high + 0.05, box.far, near, fade('#e8d4a0', 0.5));
	facing(context, left + 2, right - 2, low + 3, low + 15, near, '#101014');
	facing(context, left + 2, right - 2, low + 14.2, low + 15, near, '#c02020');
	write(context, 'DARK', left + 5, low + 13.3, near, '#f04030');
	write(context, 'FORCE', left + 3.5, low + 8.3, near, '#f04030');
}

//presents on the nearest carton, wrapped and ready to go
function paintParcels(context) {
	for (const [box, paper, ribbon] of parcels) {
		const middle = (box.left + box.right) / 2;
		paintBox(context, view, box, { top: paper, side: '#00000050', front: paper });
		along(context, box.left, box.far, box.near, box.low, box.high, paper);
		along(context, box.left, box.far, box.near, box.low, box.high, fade('#000000', 0.3));
		lying(context, box.left, box.right, box.high, box.far, box.near, fade('#ffffff', 0.15));
		facing(context, middle - 0.8, middle + 0.8, box.low, box.high, box.near, ribbon);
		lying(context, middle - 0.8, middle + 0.8, box.high + 0.05, box.far, box.near, ribbon);
		facing(context, box.left, box.right, (box.low + box.high) / 2 - 0.5, (box.low + box.high) / 2 + 0.5, box.near, ribbon);
		facing(context, middle - 2.4, middle - 0.6, box.high, box.high + 1.8, (box.far + box.near) / 2, ribbon);
		facing(context, middle + 0.6, middle + 2.4, box.high, box.high + 1.8, (box.far + box.near) / 2, ribbon);
	}
}

//the bench along the right wall and the computers on it, a beige PC, a black Sinclair and a white Amiga, all busy copying, with the modem
//between them and the printer at the near end; its top is lit from the middle of the room, and each screen throws a little green on it
function paintBench(context) {
	const { left, right, low, high, far, near } = bench;
	along(context, left + 2, far, near, 0, low, '#1c140c');
	for (const away of [far - 2, 222, near + 2])
		paintBox(context, view, { left, right: left + 2.5, high: low, far: away + 1.2, near: away - 1.2 }, { side: '#4a3420', front: '#3a2c1c' });

	paintShaded(context, view.flat(left, right, high, far, near), ['#8e6c46', '#7a5c3c', '#5e4630'], 12, true);
	paintShaded(context, view.along(left, low, high, far, near), ['#6a4c30', '#4a3420'], 8, true);
	facing(context, left, right, low, high, near, '#3a2818');
	track(context, [view.spot(left, high, far), view.spot(left, high, near)], fade('#e8c898', 0.35), 1);

	for (const [index, away] of computers.entries()) {
		const [body, shade, keys] = [['#c8c0b0', '#a49c8c', '#e8e0d0'], ['#34343c', '#202026', '#5a5a64'], ['#e4e0d4', '#bcb8ac', '#a8a498']][index],
			box = monitor(away);

		glow(context, ...view.spot(left + 4, high, away + 7).map(Math.round), 16, 6, '#40e060', 0.25, 10);
		paintBox(context, view, box, { top: body, front: shade });
		paintShaded(context, view.along(box.left, box.low, box.high, box.far, box.near), [body, shade], 8);
		along(context, box.left, box.far, box.near, box.high - 1, box.high, fade('#fff8e0', 0.35));
		along(context, box.left - 0.05, box.far - 1.4, box.near + 1.4, box.low + 2.4, box.high - 1.8, '#0a2010');
		paintBox(context, view, { left: left + 1, right: left + 5.5, low: high, high: high + 1.4, far: away + 11.5, near: away + 0.5 },
			{ top: keys, side: shade, front: shade });

		if (index === 1) {
			//the four colours of the Sinclair
			for (const [stripe, color] of ['#e03030', '#e8d040', '#30a040', '#3080d0'].entries())
				lying(context, left + 4, left + 5.5, high + 1.45, away + 3 + stripe * 0.9, away + 2.2 + stripe * 0.9, color);
		}
	}

	paintBox(context, view, modem, { top: '#3a3a44', side: '#24242c', front: '#18181e' });
	paintBox(context, view, printer, { top: '#ece4d0', side: '#d0c8b4', front: '#b0a894' });
	along(context, printer.left, printer.far - 2, printer.near + 2, 26, 27, '#34322c');
}

//the desk before the bench and what stands on it: the lamp, a stack of disks, the ashtray and the card file with one card that
//somebody has pulled up to read, once the room is searched. Its top is lit from above, its front in half shade and its end in shadow
export function paintDesk(context, searched = true) {
	const { left, right, low, high, far, near } = desk,
		[lampX, lampY] = view.spot(lamp.left + 1, high, lamp.far).map(Math.round),
		[ashX, ashY] = view.spot(187, high, 199).map(Math.round);

	paintShaded(context, view.along(left, 0, low, far, near), ['#301c0c', '#1e1208'], 6);
	paintShaded(context, view.facing(left, right, 0, low, near), ['#4e3418', '#2e1c0c'], 6);
	facing(context, left + 3, right - 18, 0, low - 1, near, fade('#0c0604', 0.55));
	for (const up of [3, 12]) {
		facing(context, right - 17, right - 2, up, up + 8, near, '#5a3c1c');
		facing(context, right - 11, right - 8, up + 4, up + 5, near, '#c8a060');
	}

	paintShaded(context, view.flat(left, right, high, far, near), ['#8c6438', '#a47840', '#8a6034'], 12, true);
	along(context, left, far, near, low, high, '#3a2410');
	facing(context, left, right, low, high, near, '#6a4a26');
	track(context, [view.spot(left, high, near), view.spot(right, high, near)], fade('#f8e0a8', 0.35), 1);

	//the lamp, switched off now that the bulb is on
	rect(context, lampX - 3, lampY - 2, 7, 2, '#2a2a30');
	rect(context, lampX, lampY - 15, 1, 13, '#2a2a30');
	track(context, [[lampX, lampY - 15], [lampX + 8, lampY - 20]], '#2a2a30', 1);
	polygon(context, [lampX + 6, lampY - 23, lampX + 14, lampY - 21, lampX + 12, lampY - 15, lampX + 5, lampY - 17], '#8a2a2a');
	track(context, [[lampX + 6, lampY - 23], [lampX + 14, lampY - 21]], '#d0604a', 1);

	//the disks and the ashtray
	for (let disk = 0; disk < 4; disk++) {
		paintBox(context, view, { left: 180 + disk % 2, right: 187 + disk % 2, low: high + disk * 0.9, high: high + disk * 0.9 + 0.9, far: 194, near: 189 },
			{ top: disk % 2 ? '#2c2c34' : '#2a2a70', front: disk % 2 ? '#202020' : '#20205a' });
	}

	ellipse(context, ashX, ashY, 4, 2, '#8a8a90');
	rect(context, ashX - 2, ashY - 1, 4, 1, '#3a3a40');
	paintCup(context, 177.5, high, 191, '#e0a030');

	//the card file
	paintBox(context, view, cards, { top: '#7a5428', front: '#a0743c' });
	facing(context, cards.left, cards.right, cards.high - 0.8, cards.high, cards.near, '#c89850');
	facing(context, cards.left + 5, cards.right - 5, 24.5, 27, cards.near, '#f0e8cc');
	for (let index = 0; index < 9; index++) {
		const away = cards.far - 0.6 - index * 0.8;
		lying(context, cards.left + 1, cards.right - 1, cards.high + 0.6 + index % 3 * 0.5, away, away - 0.4, index % 4 ? '#f0e8cc' : '#c87850');
	}

	if (!searched)
		return;

	facing(context, card.left + 1, card.right - 1, card.low, card.high, card.near, '#f8f4e4');
	facing(context, card.left + 1, card.right - 1, card.high - 0.8, card.high, card.near, '#c8c0a4');
	write(context, 'SCORE', card.left + 1.5, card.high - 2, card.near, '#c02020');
	facing(context, card.left + 3, card.right - 5, card.low + 2.6, card.low + 3.4, card.near, '#8c8c98');
}

//a cup of instant soup with its spoon, which is what a student eats
function paintCup(context, right, up, away, color) {
	const [x, y] = view.spot(right, up, away).map(Math.round);
	rect(context, x, y - 8, 7, 8, '#f4f0e4');
	rect(context, x, y - 6, 7, 4, color);
	rect(context, x, y - 8, 7, 1, '#a89060');
	rect(context, x + 5, y - 13, 1, 5, '#c0c4c8');
}

//on the floor the cables from the racks to the bench and a sheet of the labels that are still to be stuck on, and on the racks
//a few stolen games
function paintFloorThings(context) {
	for (const [points, color] of [
		[[[168, 276], [172, 266], [200, 262], [226, 266], [233, 262]], '#14141a'],
		[[[196, 276], [200, 268], [226, 270], [233, 254]], '#3a1a1a']
	])
		track(context, points.map(([right, away]) => view.spot(right, 0.3, away)), color, 2);

	lying(context, 84, 98, 0.2, 262, 250, '#e8e4d8');
	for (let label = 0; label < 8; label++) {
		const right = 85.5 + label % 2 * 6,
			away = 259.5 - Math.floor(label / 2) * 2.6;

		lying(context, right, right + 4.5, 0.3, away, away - 1.6, '#101014');
		lying(context, right, right + 4.5, 0.35, away, away - 0.5, '#c02020');
	}

	for (const [right, away, color] of [[158, 290, '#2a4a8a'], [167, 286, '#3a7a4a'], [221, 288, '#8a6a2a']]) {
		const low = racks[0].high,
			box = { left: right, right: right + 9, low, high: low + 12, far: away + 2.5, near: away },
			[x, y] = view.spot(right + 1.8, low + 10.4, away).map(Math.round);

		paintBox(context, view, box, { top: '#e8e0d0', side: '#1a1a22', front: color });
		facing(context, right + 1.2, right + 7.4, low + 4.6, low + 10.8, away, '#f05040');
		lettering(context, 'M', x + 1, y, '#f0f0f0');
	}

	paintCup(context, 226, 0, 214, '#d84830');
	paintCup(context, 243, bench.high, 216, '#d84830');
}

//what is left of a student: an unmade bed in the near corner, with lecture notes on it
function paintBed(context) {
	const { left, right, low, high, far, near } = bed;
	paintBox(context, view, { left, right, high: 20, far: far + 2, near: far }, { top: '#8a6038', side: '#4a3018', front: '#6c4828' });
	along(context, left, far, near, 0, low, '#3a2414');
	paintShaded(context, view.along(left, low, high, far, near), ['#c8c4b8', '#a8a498'], 6);
	paintShaded(context, view.flat(left, right, high, far, near), ['#e8e4d8', '#d0ccc0'], 8);
	paintShaded(context, view.flat(left - 1, right - 12, high + 0.5, far - 14, near), ['#6a8ab4', '#405e8a'], 8);
	paintShaded(context, view.along(left - 1, low - 2, high + 0.5, far - 14, near), ['#4a6a96', '#2c4670'], 8);
	for (const part of [0.25, 0.5, 0.75])
		track(context, [view.spot(left - 1 + part * 25, high + 0.6, far - 14), view.spot(left - 1 + part * 25, high + 0.6, near)], '#d8d8d0', 1);

	for (const [right0, away] of [[222, 160], [234, 156], [228, 144]]) {
		lying(context, right0, right0 + 8, high + 1, away, away - 9, '#f8f4e8');
		for (const line of [2.5, 5])
			lying(context, right0 + 1, right0 + 6.5, high + 1.05, away - line, away - line - 0.8, '#7888b0');
	}
}

//nearest to the camera: an open carton of disks that the label has already gone on
function paintNear(context) {
	const { left, right, high, far, near } = nearCarton,
		[x, y] = view.spot(left + 2.5, high - 2.4, near),
		slope = (view.spot(right, high, near)[1] - view.spot(left, high, near)[1]) / (view.spot(right, high, near)[0] - view.spot(left, high, near)[0]);

	paintBox(context, view, nearCarton, { top: '#1a1a1e', side: '#5c4a2a' });
	for (let disk = 0; disk < 9; disk++) {
		const from = left + 1.5 + disk * 2.6,
			away = far - 3 - disk % 2 * 4;

		paintBox(context, view, { left: from, right: from + 2, low: high - 2, high: high + 2 + disk % 3, far: away, near: away - 9 },
			{ top: '#c8c8d0', side: '#101014', front: ['#2a2a70', '#202020', '#8a2020'][disk % 3] });
	}

	polygon(context, [...view.spot(left, high, far), ...view.spot(right, high, far), ...view.spot(right + 3, high + 5, far + 5),
		...view.spot(left - 3, high + 5, far + 5)], '#b89c68');
	paintShaded(context, view.facing(left, right, 0, high, near), ['#b89860', '#94783e', '#6e5a30'], 8);
	facing(context, left, right, high - 0.6, high, near, '#dcc088');
	polygon(context, [...view.spot(left, high, near), ...view.spot(right, high, near), ...view.spot(right + 1, high - 6, near - 6),
		...view.spot(left - 1, high - 6, near - 6)], '#c8a870');
	facing(context, left + 1.5, right - 1.5, 1, high - 7.4, near, '#101014');
	lettering(context, 'DARK', Math.round(x) + 3, Math.round(y) + 10, '#f04030', slope);
}

//the chair from the desk, on which he now sits in the middle of his room, seen from the front: its foot, its seat and the back behind him
function paintChair(context) {
	const part = chairPart(context);
	ellipse(context, seat[0], seat[1] + 1, Math.round(15 * seatScale), Math.round(3 * seatScale), fade('#2a140c', 0.4));
	part(-10, 2.6, 20, 1.8, '#24242c');
	for (const wheel of [-11, -1.5, 8])
		part(wheel, 1.6, 3, 1.6, '#101014');

	part(-1.5, 10, 3, 8, '#24242c');
	part(-11.5, 39, 23, 27, '#3e3e4a');
	part(-10.5, 40, 21, 1, '#3e3e4a');
	part(-11.5, 39, 23, 2, '#5a5a68');
	part(-11.5, 37, 1, 25, '#52525e');
	part(-10.5, 14, 21, 4.5, '#4a4a58');
	part(-10.5, 14, 21, 1, '#6a6a78');
}

//its arms, with the posts that carry them
function paintArms(context) {
	const part = chairPart(context);
	for (const side of [-1, 1]) {
		part(side < 0 ? -12.5 : 10.5, 19, 2, 8, '#24242c');
		part(side < 0 ? -13.5 : 7.5, 21.5, 6, 2.6, '#5a5a68');
		part(side < 0 ? -13.5 : 7.5, 21.5, 6, 0.8, '#7c7c8a');
	}
}

//paints a part of the chair: how far right of its middle the part starts, how high above the floor its top is, how wide and how tall
function chairPart(context) {
	return (left, top, wide, tall, color) => {
		const x = Math.round(seat[0] + left * seatScale),
			y = Math.round(seat[1] - top * seatScale),
			right = Math.round(seat[0] + (left + wide) * seatScale),
			bottom = Math.round(seat[1] - (top - tall) * seatScale);

		rect(context, x, y, Math.max(1, right - x), Math.max(1, bottom - y), color);
	};
}

//the box for the evidence beside the officer who counts, half full of disks
function paintEvidence(context) {
	const { left, right, high, far, near } = evidence;
	polygon(context, view.flat(left - 3, right, 0, far, near - 2), fade('#2a140c', 0.35));
	paintBox(context, view, evidence, { top: '#3c3428', side: '#a8a494', front: '#d8d4c4' });
	for (let disk = 0; disk < 6; disk++) {
		const from = left + 1.5 + disk * 2.2;
		facing(context, from, from + 1.8, high - 1, high + 2 + disk % 3, near + 4 + disk % 2 * 3, ['#2a2a70', '#202020', '#8a2020'][disk % 3]);
	}

	facing(context, left, right, high - 0.8, high, near, '#f4f0e4');
	facing(context, left, right, 3, 5, near, '#3058a0');
}

//the busy green lights of the drives, and one red
export function paintDrives(context, time) {
	const random = seeded(Math.floor(time / 200));
	for (const [index, rack] of racks.entries()) {
		for (const [drive, low] of drives.entries()) {
			for (const light of [0, 1]) {
				const from = rack.right - 4 - light * 2.6,
					red = index === 1 && drive === 0 && light === 0,
					color = red ? (Math.floor(time / 900) % 2 ? '#ff4030' : '#401010') : random() < 0.5 ? '#40ff40' : '#104010';

				facing(context, from, from + 1.6, low + 1.4, low + 2.8, rack.near, color);
			}
		}
	}
}

//lines of a copy in progress come and go on two of the screens, and on the third its bar creeps forward
export function paintScreens(context, time) {
	const random = seeded(Math.floor(time / 300)),
		on = (away, from, to, low, high, color) => along(context, 237.9, away + 14 - from * 14, away + 14 - to * 14, low, high, color);

	for (const away of computers.slice(0, 2)) {
		for (let line = 0; line < 3; line++)
			on(away, 0.2, 0.34 + random() * 0.5, 32.6 - line * 2.4, 33.6 - line * 2.4, '#40e060');
	}

	const last = computers[2];
	on(last, 0.2, 0.62, 33, 34, '#40e060');
	on(last, 0.2, 0.84, 28.6, 30.6, '#1a6030');
	on(last, 0.2, 0.2 + 0.64 * (time % 9000 / 9000), 28.6, 30.6, '#40e060');
	if (time % 9000 > 8100)
		on(last, 0.2, 0.84, 28.6, 30.6, '#f0b040');
}

//the bulb that sways since somebody knocked against it, the fan on the rack, the lights of the modem and the printer that goes on with
//its list
function paintLife(context, time) {
	const sway = Math.sin(time / 800) * 2,
		[hookX, hookY] = view.spot(165, ceiling, 225).map(Math.round),
		[bulbX, bulbY] = view.spot(165, 66, 225).map(Math.round),
		x = Math.round(bulbX + sway),
		[fanX, fanY] = fanAt();

	track(context, [[hookX, hookY], [x, bulbY - 5]], '#3c3830', 1);
	ellipse(context, x, bulbY, 20, 18, '#fff0a014');
	ellipse(context, x, bulbY, 13, 12, '#fff0a028');
	ellipse(context, x, bulbY, 8, 8, '#fff0a050');
	rect(context, x - 1, bulbY - 6, 3, 3, '#5c5444');
	ellipse(context, x, bulbY, 3, 4, '#fffce0');
	ellipse(context, fanX, fanY, 7, 7, '#3a3e48');
	paintBlades(context, fanX, fanY, time / 110);

	for (let light = 0; light < 3; light++) {
		const away = modem.far - 1 - light * 1.6;
		along(context, modem.left - 0.1, away, away - 1, 25.4, 26.4, Math.floor(time / (230 + light * 170)) % 3 ? '#ff4030' : '#601818');
	}

	//a line of the list about every second, then a pause, and the paper moves up with it
	const printed = Math.min(6, Math.floor(time % 9000 / 900)),
		printing = time % 9000 < 5400;

	facing(context, 239, 247, printer.high, 54, printer.far - 3, '#f4f4ec');
	for (let line = 0; line < 9; line++)
		facing(context, 240, 242.5 + (line * 5 + 66 - printed * 5) % 5 * 0.8, 51.4 - line * 2.3, 52.2 - line * 2.3, printer.far - 3, '#8890a0');

	if (printing)
		facing(context, 239 + Math.floor(time / 90) % 7, 240.6 + Math.floor(time / 90) % 7, printer.high, printer.high + 0.9, printer.far - 3, '#f0e0a0');
}
