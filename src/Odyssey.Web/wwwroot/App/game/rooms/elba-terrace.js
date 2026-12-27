import { departure, forgeLetter, leavingFor, watchingSea } from '../elba.js';
import { officerHat } from '../hats.js';
import { paintPerson } from '../people.js';
import { oval, paintInFront, paintShaded, paintShadows } from '../view.js';
import { clamp } from '../../engine/canvas.js';
import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';

//the dream of Elba: the terrace where Colonel Campbell watches the door of the study, and now and then the sea
export default {
	name: 'rooms.elbaTerrace',
	music: 'elba',
	background: paintBackground,
	walkArea: [46, 152, 320, 152, 320, 199, 0, 199, 0, 190],
	scaling: { top: 152, topScale: 1.2, bottom: 199, bottomScale: 1.45 },
	entries: {
		study: { x: 26, y: 178, dir: 'E' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'table',
			baseline: 167,
			draw: paintTable
		},
		{
			id: 'study',
			name: 'elbaTerrace.study',
			polygon: [2, 84, 30, 96, 30, 163, 2, 184],
			walkTo: { x: 22, y: 178, dir: 'W' },
			exit: { room: 'elbaStudy', entry: 'terrace' }
		},
		{
			id: 'ship',
			name: 'elbaTerrace.ship',
			x: 226,
			y: 54,
			width: 52,
			height: 48,
			baseline: 1,
			visible: g => !g.flag('campbellGone'),
			draw: paintShip,
			look: g => g.say('elbaTerrace.shipAtAnchorWaiting') //A ship at anchor, waiting for a reason to sail.
		},
		{
			id: 'leavingShip',
			baseline: 1,
			visible: g => leavingFor(g) !== null,
			draw: paintLeaving
		},
		{
			id: 'spyglass',
			x: 196,
			y: 130,
			width: 10,
			height: 4,
			draw: (context, time, g) => {
				const campbell = g.actor('campbell');

				//on the rail beside him, unless he has it at his eye
				if (g.flag('campbellGone') || campbell.atWork && !campbell.attending)
					return;

				rect(context, 222, 113, 5, 2, '#d8b858');
				rect(context, 227, 112, 6, 3, '#6a3c20');
				rect(context, 227, 112, 6, 1, '#94603a');
				rect(context, 233, 112, 2, 3, '#d8b858');
				rect(context, 222, 115, 13, 1, fade('#2a2440', 0.4));
			},
			baseline: 300
		},
		{
			id: 'diary',
			name: 'elbaTerrace.diary',
			x: 140,
			y: 134,
			width: 20,
			height: 6,
			baseline: 168,
			picture: context => {
				rect(context, 0, 0, 20, 6, '#5a3a20');
				rect(context, 2, 1, 16, 4, '#e8e0c8');
				rect(context, 10, 1, 1, 4, '#a89878');
			},
			walkTo: { x: 150, y: 172, dir: 'N' },
			look: readDiary,
			interact: readDiary,
			useItem: {
				paper: forgeLetter
			}
		},
		{
			//the urn on the corner post nearest to the camera stands in front of everybody
			id: 'urn',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes, paintBackground)
		}
	]
};

//the corner post nearest to the camera with its urn of geraniums, as shapes: the post and its cap, the urn, and the plants
const post = [272, 200, 272, 152, 268, 152, 268, 144, 320, 144, 320, 200],
	urn = [[300, 140, 14, 5], [300, 120, 23, 19], [300, 101, 25, 5]],
	plants = [[288, 92, 13, 9], [308, 88, 14, 10], [298, 80, 11, 8], [316, 96, 8, 8]],
	nearShapes = [post, ...[...urn, ...plants].map(part => oval(...part))];

async function readDiary(g) {
	if (g.flag('campbellGone')) {
		await g.say('elbaTerrace.heTookLadysLetter'); //He took the lady's letter with him. Naturally.
		return;
	}

	if (!watchingSea(g)) {
		await g.say('campbell', 'elbaTerrace.myDiarySirPrivateIm'); //My diary, sir. Private, I'm afraid.
		return;
	}

	g.setFlag('readDiary');
	await g.say([
		'elbaTerrace.letterFromLadyInItaly', //A letter from a lady in Italy, pressed between the pages. Lovely handwriting.
		'elbaTerrace.kindOfHandManWould' //The kind of hand a man would know anywhere.
	]);
}

//A Mediterranean afternoon turning golden: the sun stands high over the sea on the left, beyond the villa, so the terrace is seen
//against the light. The water glitters under the sun, the balustrade throws its shadows towards us and the villa stands in its own shade.
function paintBackground(context, width, height) {
	const random = seeded(12);
	paintSky(context, width);
	paintSea(context, width, random);
	paintTrees(context);
	paintBalustrade(context, width);
	paintFloor(context, width, height, random);
	paintVilla(context);
	paintNear(context);
	finish(context, width, height, { light: '#f8d8a0', shade: '#1c2448', tone: 0.2, vignette: 0.35, colors: 192 });
}

//the sky paling to a warm haze over the horizon and round the sun, small clouds with silver edges, and the hazy coast of the mainland
function paintSky(context, width) {
	blend(context, 0, 0, width, 70, ['#2456b8', '#3e7ccc', '#7eaee0', '#c4d6e4', '#f4e2c0'], 40);
	glow(context, 70, -10, 170, 84, '#fff0c8', 0.8);
	for (const [x, y, half] of [[84, 22, 30], [104, 26, 22], [204, 12, 26], [252, 36, 18]]) {
		const warm = x < 150;
		paintLit(context, x, y, half, 4, warm ? '#fff4e0' : '#f0f0f0', warm ? '#dcd6e0' : '#c4cce0');
		paintLit(context, x - Math.round(half / 4), y - 2, Math.round(half / 2), 3, warm ? '#fff4e0' : '#f0f0f0', warm ? '#e4dee6' : '#ccd4e4');
	}

	paintRimmed(context, [0, 70, 0, 64, 30, 61, 58, 65, 90, 62, 124, 66, 150, 70], '#d8d0cc', '#a4aac4');
}

//the sea, pale in the haze at the horizon and turquoise over the shallows below the terrace, with the path of the sun on it
//and the rocks under the terrace, their ridges lit from behind
function paintSea(context, width, random) {
	blend(context, 0, 70, width, 82, ['#8aaccc', '#3a6aa8', '#2a5a98', '#2a72a8', '#3a96b0', '#5ab8b8'], 32);
	glow(context, 84, 70, 90, 14, '#fff0c8', 0.6);
	for (let y = 71; y < 116; y += 1 + y % 2) {
		const near = (y - 70) / 46,
			spread = 12 + near * 44;

		for (let streak = 0; streak < 3; streak++) {
			const x = Math.round(84 + (random() - 0.5) * spread * 2);
			rect(context, x, y, 2 + Math.floor(random() * (2 + near * 8)), 1, fade('#fff0c8', 0.9 - near * 0.5));
		}
	}

	for (let wave = 0; wave < 40; wave++) {
		const x = Math.floor(random() * 300) + 8,
			y = 72 + Math.floor(random() * 76),
			long = Math.round(3 + (y - 70) / 6);

		rect(context, x, y, long, 1, fade('#a8d0e8', 0.6));
		rect(context, x + 1, y + 1, long, 1, fade('#1a3a70', 0.3));
	}

	for (const rock of [[28, 116, 36, 108, 50, 105, 62, 109, 80, 107, 92, 116], [262, 116, 272, 109, 284, 111, 290, 116]])
		paintRimmed(context, rock, '#e0c090', '#5a5262');

	rect(context, 28, 114, 64, 2, fade('#2a2440', 0.4));
	rect(context, 262, 114, 28, 2, fade('#2a2440', 0.4));
}

//the cypress and the pine at the end of the terrace, dark against the sky with the sun on their left edges
function paintTrees(context) {
	paintShaded(context, [291, 12, 296, 56, 298, 152, 284, 152, 286, 56], ['#3a6230', '#1a3a26', '#0e2418'], 8, true);
	track(context, [[291, 12], [286, 56], [284, 151]], fade('#d8d880', 0.6), 1);
	polygon(context, [318, 152, 312, 44, 315, 44, 320, 100], '#3a2820');
	track(context, [[312, 44], [318, 151]], '#a87850', 1);
	paintLit(context, 316, 34, 26, 10, '#5a8a3c', '#16301e', 2);
	paintLit(context, 304, 40, 12, 5, '#5a8a3c', '#1a3622', 2);
}

//the balustrade: turned balusters between posts under a moulded rail, weathered and with lichen, and urns of geraniums.
//the sun lights the tops and the left edges, the faces towards us are in soft shade
function paintBalustrade(context, width) {
	for (let x = 50; x < width; x += 12) {
		rect(context, x + 1, 121, 3, 28, '#c4b4a0');
		rect(context, x + 1, 121, 1, 28, '#f0e0c0');
		rect(context, x + 3, 121, 1, 28, '#a09080');
		rect(context, x, 128, 5, 12, '#ccbca8');
		rect(context, x, 128, 1, 12, '#f8e8c8');
		rect(context, x + 4, 128, 1, 12, '#9a8a7c');
		rect(context, x, 145, 5, 3, '#ccbca8');
		rect(context, x, 145, 1, 3, '#f8e8c8');
	}

	rect(context, 44, 114, width - 44, 2, '#fff0d4');
	rect(context, 44, 116, width - 44, 5, '#d4c4ac');
	rect(context, 44, 120, width - 44, 1, '#8a7c70');
	rect(context, 44, 121, width - 44, 2, fade('#2a2030', 0.3));
	rect(context, 44, 148, width - 44, 1, '#f4e4c8');
	rect(context, 44, 149, width - 44, 3, '#c4b49e');
	for (const x of [92, 186]) {
		rect(context, x, 112, 12, 40, '#d0c0aa');
		rect(context, x, 112, 1, 40, '#f8e8c8');
		rect(context, x + 9, 112, 3, 40, '#a49482');
		rect(context, x - 1, 110, 14, 1, '#fff4dc');
		rect(context, x - 1, 111, 14, 2, '#d8c8b0');
		rect(context, x, 113, 12, 1, fade('#2a2030', 0.35));
		paintLit(context, x + 6, 104, 6, 5, '#f0e4cc', '#bcae98');
		rect(context, x + 3, 108, 6, 2, '#a89a88');
		paintLit(context, x + 6, 96, 7, 4, '#5a9a40', '#24502a');
		for (const [flowerX, flowerY] of [[2, 93], [6, 91], [10, 94], [4, 97], [9, 98]]) {
			rect(context, x + flowerX, flowerY, 2, 2, '#b02434');
			rect(context, x + flowerX, flowerY, 1, 1, '#f86068');
		}
	}

	speckle(context, 130, 116, 30, 5, '#a89a86', 36, 5);
	speckle(context, 240, 149, 40, 3, '#a89a86', 30, 6);
	for (const [x, y] of [[66, 117], [70, 118], [150, 149], [226, 118], [230, 117], [268, 119]])
		rect(context, x, y, 2, 1, '#a8a860');
}

//the stone flags with grass in their joints, bright with the glare of the sun at the back, and the shadows of the balustrade
//and of the villa falling towards us across them
function paintFloor(context, width, height, random) {
	const joints = [158, 166, 177, 190];
	blend(context, 0, 152, width, height - 152, ['#ecd4a8', '#d4bc94', '#b8a080', '#94806c'], 24);
	for (let x = -120; x < width + 120; x += 48) {
		polygon(context, [160 + (x - 160) * 0.6, 152, 161 + (x - 160) * 0.6, 152, 161 + (x - 160) * 1.5, height, 160 + (x - 160) * 1.5, height],
			fade('#5a4434', 0.35));
	}

	for (const y of joints) {
		rect(context, 0, y, width, 1, fade('#5a4434', 0.35));
		rect(context, 0, y + 1, width, 1, fade('#fff0d0', 0.2));
	}

	for (let tuft = 0; tuft < 26; tuft++) {
		const x = Math.floor(random() * width),
			y = joints[tuft % 4] - 1;

		rect(context, x, y, 2, 2, '#5a7a3a');
		rect(context, x, y, 1, 1, '#a8b860');
	}

	const shadows = [[44, 152, width, 152, width, 156, 44, 156], [44, 152, 50, 152, 92, 200, 0, 200, 0, 186]];
	for (let x = 50; x < width; x += 12)
		shadows.push([x, 155, x + 5, 155, x + 14, 168, x + 9, 168]);

	for (const x of [92, 186])
		shadows.push([x, 155, x + 12, 155, x + 28, 176, x + 16, 176]);

	paintShadows(context, width, height, shadows, '#2a2040', 0.35);
}

//the wall of the villa runs towards us on the left, in its own shade and lit only by the sky, with the sun catching its far corner:
//ochre plaster under the eaves, the open door of the study, a green shutter and a bougainvillea
function paintVilla(context) {
	paintShaded(context, [0, 0, 44, 50, 44, 152, 0, 186], ['#74482c', '#966238', '#b8844c'], 12, true);
	speckle(context, 0, 50, 44, 100, '#845632', 70, 7);
	rect(context, 43, 50, 1, 102, fade('#f8d898', 0.7));
	polygon(context, [0, 0, 44, 50, 44, 54, 0, 5], fade('#2a1810', 0.5));
	polygon(context, [0, 0, 0, -8, 50, 46, 44, 50], '#5a3028');
	track(context, [[0, -8], [50, 46]], '#e09060', 1);
	polygon(context, [0, 178, 44, 148, 44, 152, 0, 186], '#6a5848');
	polygon(context, [6, 80, 32, 93, 32, 162, 6, 182], '#b8a890');
	polygon(context, [8, 84, 30, 96, 30, 163, 8, 180], '#1e1614');
	polygon(context, [8, 84, 13, 87, 13, 176, 8, 180], '#b0a490');
	polygon(context, [9, 90, 12, 91, 12, 128, 9, 128], '#9cbcd8');
	polygon(context, [9, 132, 12, 132, 12, 172, 9, 175], '#9cbcd8');
	rect(context, 9, 92, 1, 12, '#e0ecf0');
	rect(context, 9, 134, 1, 12, '#e0ecf0');
	polygon(context, [34, 96, 42, 100, 42, 136, 34, 136], '#2a5040');
	for (let slat = 102; slat < 136; slat += 4)
		polygon(context, [34, slat, 42, slat + 2, 42, slat + 3, 34, slat + 1], '#1a3a30');

	track(context, [[40, 152], [38, 120], [42, 86], [36, 62], [26, 44]], '#3a4020', 1);
	for (const [x, y, half] of [[40, 70, 7], [30, 50, 8], [44, 96, 5], [18, 38, 7], [39, 122, 4]]) {
		paintLit(context, x, y, half, half - 2, '#4a7a34', '#24442a');
		paintLit(context, x + 1, y - 1, half - 2, half - 3, '#d850a0', '#962874');
	}
}

//an ellipse lit from the top left: the lit colour shows as a crescent along that edge, the rest is in the body colour
function paintLit(context, x, y, rx, ry, lit, body, offset = 1) {
	ellipse(context, x, y, rx, ry, lit);
	ellipse(context, x + offset, y + offset, Math.max(1, rx - offset), Math.max(1, ry - offset), body);
}

//a polygon lit along its upper edge: painted in the rim colour and again a pixel lower in the body colour
function paintRimmed(context, flat, rim, body) {
	polygon(context, flat, rim);
	polygon(context, flat.map((value, i) => i % 2 ? value + 1 : value), body);
}

const waves = { frames: 2, fps: 3, hands: index => [null, [index ? 17.4 : 14.6, -1]] },
	colonel = { coat: '#b02020', pants: '#e8e8e0', hair: '#c08040', wear: officerHat, poses: { waves } },
	sailor = { coat: '#e8e4d8', pants: '#30406c', hair: '#5a3818' };

//the brig at anchor, rocking on the swell: three masts with furled sails, a flag at the stern and a rowing boat alongside
function paintShip(context, time) {
	paintBrig(context, time, {});
	paintBoat(context, time, 242);
}

//the colonel leaves: the boat fetches him from the shore behind the urn, the sails are set, the ship turns round
//and gets smaller towards the coast of the mainland, until the haze swallows it
function paintLeaving(context, time, g) {
	const since = leavingFor(g),
		{ ashore, waiting, aboard, sails, turned, gone } = departure,
		part = (from, to) => clamp((since - from) / (to - from), 0, 1),
		away = part(turned - 600, gone),
		size = 1 / (1 + away * 3.4),
		turn = Math.cos(part(sails, turned) * Math.PI);

	context.save();
	context.globalAlpha = 1 - part(gone - 2500, gone);
	paintBrig(context, time, {
		x: 252 - 134 * away ** 0.8,
		size,
		turn: Math.abs(turn) < 0.22 ? (turn < 0 ? -0.22 : 0.22) : turn,
		set: part(aboard, sails),
		speed: part(sails, turned),
		waving: since >= aboard
	});
	context.restore();

	//once everybody is aboard the boat is hoisted on the far side
	if (since < aboard)
		paintBoat(context, time, 242 + 40 * (since < waiting ? part(0, ashore) : 1 - part(waiting, aboard - 300)), true, since >= waiting);
}

//The brig with its middle at x. Its size is 1 at anchor and less further out, nearer to the horizon; turn is 1 with the bow to the right,
//-1 with the bow to the left and little while it is seen from its end; set is how far the sails are let down (0-1).
function paintBrig(context, time, { x: middle = 252, size = 1, turn = 1, set = 0, speed = 0, waving = false }) {
	const water = 70 + 31 * size,
		rock = Math.round(Math.sin(time / 900) * size),
		flag = Math.floor(time / 250) % 2,
		//places in the picture of the ship at anchor: along the hull, off a mast across it, and down from the top
		along = x => middle + (x - 26) * size * turn,
		down = y => water + (y - 47) * size + rock,
		block = (left, right, top, bottom, color) => {
			const from = Math.round(Math.min(left, right)),
				upper = Math.round(down(top));

			rect(context, from, upper, Math.max(1, Math.round(Math.max(left, right)) - from), Math.max(1, Math.round(down(bottom)) - upper), color);
		},
		hull = (x, y, width, height, color) => block(along(x), along(x + width), y, y + height, color),
		line = (points, color) => track(context, points.map(([x, y]) => [Math.round(x), Math.round(down(y))]), color, 1);

	block(along(6), along(46), 47, 47 + 3 * size, '#1a3a704d');
	if (speed) {
		//the wake behind the stern and the wave at the bow
		for (const [from, long, y] of [[-2, 12, 46], [-12, 9, 47], [-24, 8, 46], [47, 5, 45]]) {
			if (Math.floor(time / 260 + from) % 3)
				hull(from, y, long * speed, 1, '#d8ecf4');
		}
	}

	for (const [mast, top] of [[12, 10], [26, 2], [40, 9]]) {
		const at = along(mast);

		block(at, at + size, top, 38, '#3a2a1a');
		line([[at, top], [at - size * 9, 38]], '#5a4a3a');
		line([[at, top], [at + size * 9, 38]], '#5a4a3a');
		for (const [yard, drop] of [[top + 6, 10], [top + 17, 18 - top]]) {
			const low = yard + 3 + (drop - 3) * set;
			block(at - size * 7, at + size * 8, yard, yard + 1, '#3a2a1a');
			block(at - size * 6, at + size * 7, yard + 1, low, set ? '#dccfbc' : '#c8bcb0');
			block(at - size * 6, at + size, yard + 1, set ? low - 1 : yard + 2, '#f8ecd0');
			if (set && size > 0.4) {
				//the sail is wider and in shade where the wind fills it
				block(at - size * 7, at + size * 8, yard + 1 + (low - yard) * 0.45, low - 1, '#e8dcc6');
				block(at - size * 7, at - size * 3, yard + 1 + (low - yard) * 0.45, low - 1, '#fff6e0');
				block(at - size * 6, at + size * 7, low - 1, low, '#a89c98');
			}
		}
	}

	line([[along(48), 38], [along(58), 32]], '#3a2a1a');
	line([[along(58), 32], [along(40), 9]], '#5a4a3a');
	if (waving && size > 0.45)
		paintPerson(context, along(7), down(39), Math.round(13 * size), colonel, { pose: 'waves', time });

	polygon(context, [[2, 38], [50, 38], [46, 46], [6, 46]].flatMap(([x, y]) => [along(x), down(y)]), '#3a2418');
	hull(2, 38, 48, 1, '#8a5a38');
	hull(4, 40, 44, 1, '#d8ccb8');
	if (size > 0.5 && Math.abs(turn) > 0.5) {
		for (let port = 10; port < 44; port += 7)
			hull(port, 42, 2, 2, '#1a1410');
	}

	hull(2, 28, 1, 10, '#3a2a1a');
	hull(-5, 28 + flag, 7, 4, '#2a3a8a');
	hull(-5, 29 + flag, 7, 1, '#f0f0f0');
	hull(-2, 28 + flag, 1, 4, '#d03030');
}

//the rowing boat, empty at the side of the ship, or with a sailor at the oars and maybe the colonel
function paintBoat(context, time, left, rowed = false, fetched = false) {
	const x = Math.round(left),
		oar = Math.floor(time / 350) % 2;

	if (rowed)
		paintPerson(context, x + 3, 106, 12, sailor, { dir: 'E', low: 101 });

	if (fetched)
		paintPerson(context, x + 8, 106, 12, colonel, { dir: 'W', low: 101 });

	rect(context, x, 101, 10, 2, '#6a4a2a');
	rect(context, x + 1, 100, 8, 1, '#e8d8b0');
	if (rowed) {
		track(context, [[x + 4, 100], [x + (oar ? 1 : 7), 104]], '#c8a878', 1);
		rect(context, x + (oar ? -1 : 6), 104, 4, 1, '#d8ecf4');
	}
}

//the garden table of iron with a carafe and a glass, and its chair; the diary lies on it
function paintTable(context) {
	const iron = '#2a4a3a';
	ellipse(context, 162, 169, 24, 3, '#2a204059');
	rect(context, 149, 142, 3, 21, iron);
	rect(context, 149, 142, 1, 21, '#6a8a70');
	polygon(context, [136, 168, 150, 162, 164, 168, 161, 168, 150, 165, 139, 168], iron);
	ellipse(context, 150, 141, 24, 4, iron);
	ellipse(context, 150, 140, 23, 3, '#3a5a4a');
	rect(context, 136, 138, 28, 1, '#6a8a70');
	rect(context, 130, 125, 5, 14, '#a8c8d8');
	rect(context, 131, 120, 3, 5, '#a8c8d8');
	rect(context, 130, 131, 5, 8, '#8a2a3a');
	rect(context, 130, 125, 1, 9, '#f0f4e8');
	rect(context, 166, 132, 4, 5, '#c8e0e8');
	rect(context, 166, 132, 1, 4, '#f0f4e8');
	rect(context, 167, 137, 1, 3, '#c8e0e8');
	rect(context, 166, 140, 3, 1, '#c8e0e8');
	rect(context, 192, 129, 1, 39, iron);
	rect(context, 178, 129, 1, 39, iron);
	rect(context, 178, 129, 15, 1, iron);
	rect(context, 178, 129, 15, 1, '#6a8a70');
	rect(context, 181, 134, 9, 1, iron);
	rect(context, 181, 139, 9, 1, iron);
	rect(context, 185, 130, 1, 20, iron);
	ellipse(context, 185, 151, 8, 2, '#3a5a4a');
	rect(context, 180, 150, 8, 1, '#6a8a70');
}

//What is nearest to the camera, seen against the light with the sun on its left edges: the bougainvillea that hangs into the picture
//from the pergola over the door, and the corner post with its urn of geraniums.
function paintNear(context) {
	const random = seeded(8);
	track(context, [[0, 6], [34, 10], [70, 8], [104, 16]], '#3a3020', 2);
	track(context, [[30, 10], [38, 30], [34, 46]], '#3a3020', 1);
	track(context, [[70, 8], [78, 24], [74, 34]], '#3a3020', 1);
	for (const [x, y, half] of [[6, 10, 12], [26, 6, 11], [48, 12, 10], [36, 28, 9], [70, 6, 10], [90, 14, 9], [76, 26, 7], [34, 44, 6],
		[14, 26, 8], [106, 18, 6], [58, 2, 9]]) {
		paintLit(context, x, y, half, half - 3, '#5a8a3c', '#1e3e26', 2);
		paintLit(context, x + 2, y + 1, half - 3, half - 5, '#f060b4', '#a02c80');
		for (let petal = 0; petal < 5; petal++)
			rect(context, x - half + 2 + Math.floor(random() * (half * 2 - 4)), y - 2 + Math.floor(random() * 5), 2, 1, '#f890cc');
	}

	paintShaded(context, post, ['#b8a894', '#94846f', '#74685c'], 10);
	rect(context, 268, 144, 52, 2, '#fff0d4');
	rect(context, 268, 150, 52, 2, fade('#2a2030', 0.3));
	rect(context, 272, 152, 2, 48, '#f8e8c8');
	speckle(context, 276, 156, 44, 40, '#857767', 40, 3);
	for (const [x, y] of [[284, 147], [302, 148], [290, 170], [310, 186]])
		rect(context, x, y, 2, 1, '#a8a860');

	for (const [index, part] of urn.entries()) {
		polygon(context, oval(...part), '#f4dcb0');
		polygon(context, oval(part[0] + 2, part[1] + 1, part[2] - 2, part[3] - 1), ['#9a6a4c', '#a8724e', '#b88058'][index]);
	}

	rect(context, 284, 112, 34, 1, fade('#f4dcb0', 0.5));
	rect(context, 282, 124, 38, 1, fade('#5a3428', 0.5));
	glow(context, 290, 116, 8, 12, '#f8c890', 0.35);
	for (const [index, part] of plants.entries()) {
		polygon(context, oval(...part), '#7aa848');
		polygon(context, oval(part[0] + 2, part[1] + 2, part[2] - 2, part[3] - 2), index % 2 ? '#1e4426' : '#2a5230');
	}

	for (const [x, y] of [[282, 88], [290, 96], [296, 76], [304, 82], [312, 90], [300, 92], [316, 98], [308, 96], [292, 84]]) {
		rect(context, x, y, 3, 3, '#b02434');
		rect(context, x, y, 2, 2, '#f86068');
	}
}

//what moves on the terrace: the glints on the water, the surf on the rocks, the gulls, and the curtain blowing out of the door
function paintLife(context, time) {
	const random = seeded(31),
		surf = Math.sin(time / 1100),
		blow = Math.sin(time / 500) * 3;

	for (let glint = 0; glint < 16; glint++) {
		const x = Math.floor(random() * 240) + 48,
			y = 76 + Math.floor(random() * 34);

		if (Math.floor(time / 300 + glint * 1.7) % 4 === 0)
			rect(context, x, y, 3, 1, '#f0f0d8');
	}

	if (surf > -0.3) {
		rect(context, 30, 107 - Math.round(surf), 8, 1, '#f0f8f8');
		rect(context, 44, 104 - Math.round(surf), 16, 1, '#f0f8f8');
		rect(context, 66, 106 - Math.round(surf), 14, 1, '#f0f8f8');
		rect(context, 264, 109 - Math.round(surf), 10, 1, '#f0f8f8');
	}

	for (let gull = 0; gull < 3; gull++) {
		const turn = time / 2600 + gull * 2.1,
			x = Math.round(150 + gull * 30 + Math.cos(turn) * 36),
			y = Math.round(34 + gull * 7 + Math.sin(turn) * 9),
			wing = Math.floor(time / 220 + gull) % 2;

		rect(context, x, y - wing, 2, 1, '#f8f8f8');
		rect(context, x + 3, y - wing, 2, 1, '#f8f8f8');
		rect(context, x + 2, y, 1, 1, '#f8f8f8');
	}

	polygon(context, [14, 90, 20, 93, 24 + blow, 150, 30 + blow, 166, 16 + blow / 2, 172, 15, 130], '#d8d0c4cc');
}
