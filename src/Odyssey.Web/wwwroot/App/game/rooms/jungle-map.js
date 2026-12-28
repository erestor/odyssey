import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { pointAt } from '../maps.js';
import { lettering } from '../view.js';

const ink = '#4a3018',
	paper = '#f8d894',
	water = '#90b4b4',
	knowsVillage = g => g.flag('knowsVillage'),
	knowsCamp = g => g.flag('knowsCamp'),
	river = [[166, 46], [172, 62], [190, 78], [192, 92], [176, 108], [178, 122], [198, 138], [204, 152], [188, 168], [192, 180]],
	streams = [[[226, 58], [212, 66], [204, 76], [191, 82]], [[112, 134], [132, 138], [150, 130], [177, 120]]],
	//the paths between the places, each with what has to be known for it
	paths = [
		{ points: [[40, 148], [48, 138], [62, 132], [72, 124]] },
		{ points: [[98, 112], [124, 118], [146, 112], [166, 124], [184, 138]] },
		{ points: [[158, 119], [156, 104], [146, 89]], known: knowsVillage },
		{ points: [[164, 70], [186, 66], [208, 84], [232, 96]], known: knowsVillage },
		{ points: [[252, 147], [262, 143], [290, 132], [302, 108], [298, 86], [284, 76]], known: knowsCamp }
	];

//the jungle map, a Tolkienesque forest: the town, the river and the airfield from the start,
//the village and the research station once the vegetable seller tells, the terrorist camp after following the fisherman.
//the airfield and the camp are never done: the camp is the last stop, and the way home leads from both
const jungleMap = {
	name: 'rooms.jungleMap',
	music: 'jungle',
	map: true,
	background: paintBackground,
	objects: [
		{
			//the forest where a place is not known yet
			id: 'wilds',
			baseline: 1,
			draw: paintWilds
		},
		{
			id: 'paths',
			baseline: 2,
			draw: paintPaths
		},
		place('airfield', 'jungleMap.airfield', ['Aeródromo'], [17, 146, 54, 34], 'jungleMap.airfieldAndPlaneHome', //The airfield, and the plane home.
			{ room: 'brazilAirfield', entry: 'map' }, paintAirfield),
		place('market', 'jungleMap.town', ['Cidade'], [60, 88, 38, 36], 'jungleMap.townWithMarket', { room: 'market', entry: 'map' }, paintTown, //The town with the market.
			knowsVillage),
		place('river', 'jungleMap.river', ['Rio'], [204, 134, 42, 36], 'jungleMap.riverVillagersAreAfraid', //The river. The villagers are afraid of it.
			{ room: 'river', entry: 'map' }, paintRiver,
			g => knowsCamp(g) && g.flag('caughtFish') && g.flag('caughtMagazine')),
		place('village', 'jungleMap.village', ['Aldeia'], [122, 54, 42, 34], 'jungleMap.villageUpRiver', //The village, up the river.
			{ room: 'village', entry: 'map' }, paintVillage, g => g.flag('redFire'), knowsVillage),
		place('station', 'jungleMap.researchStation', ['Posto', 'de pesquisa'], [223, 80, 68, 44], 'jungleMap.researchStationPastVillage', //The research station, past the village.
			{ room: 'station', entry: 'map' }, paintStation, g => g.has('launcher') || g.has('loadedLauncher'), knowsVillage),
		place('camp', 'jungleMap.terroristCamp', ['Acampamento', 'terrorista'], [236, 32, 68, 44], 'jungleMap.terroristCampWhereFishermanWent', //The terrorist camp, where the fisherman went.
			{ room: 'camp', entry: 'map' }, paintCamp, undefined, knowsCamp),
		{
			id: 'life',
			baseline: 199,
			draw: paintLife
		}
	]
};

export default jungleMap;

//a small picture with the name under it, in the language of the country; done tells when Marinel needs nothing more there
function place(id, name, sign, [x, y, width, height], look, exit, paint, done, visible) {
	return {
		id,
		name,
		x,
		y,
		width,
		height,
		picture: context => {
			context.save();
			context.translate(Math.round(width / 2) - 18, 2);
			paint(context);
			context.restore();
			for (const [index, line] of sign.entries())
				lettering(context, line, Math.round((width - line.length * 6) / 2), height - (sign.length - index) * 9, '#7c2018');
		},
		done,
		visible,
		look: g => g.say(look),
		exit
	};
}

//each picture is drawn 36 wide
function paintAirfield(context) {
	polygon(context, [0, 22, 24, 12, 36, 12, 18, 22], '#c8b48c');
	track(context, [[0, 22], [24, 12]], ink, 1);
	track(context, [[18, 22], [36, 12]], ink, 1);
	track(context, [[10, 21], [30, 12]], '#f4e8c8', 1);
	polygon(context, [6, 11, 10, 8, 28, 8, 31, 3, 34, 3, 32, 11, 28, 13, 8, 13], ink);
	polygon(context, [8, 11, 11, 9, 29, 9, 31, 4, 33, 4, 31, 10, 27, 12, 9, 12], '#f0ece0');
	track(context, [[10, 11], [29, 10]], '#4878a8', 1);
	polygon(context, [16, 11, 22, 11, 17, 18, 13, 18], ink);
	polygon(context, [17, 12, 20, 12, 16, 17, 14, 17], '#d8d4c8');
	rect(context, 3, 2, 1, 12, ink);
	polygon(context, [4, 2, 12, 4, 4, 6], '#d8742c');
}

function paintTown(context) {
	rect(context, 12, 8, 9, 16, ink);
	rect(context, 13, 9, 7, 15, '#f4ecd8');
	polygon(context, [10, 9, 16, 1, 23, 9], ink);
	polygon(context, [13, 8, 16, 3, 20, 8], '#c0643c');
	rect(context, 16, -1, 1, 4, ink);
	rect(context, 15, 11, 3, 4, ink);
	for (const [x, color] of [[0, '#d8982c'], [23, '#3c7ca4']]) {
		rect(context, x + 1, 17, 11, 7, ink);
		rect(context, x + 2, 18, 9, 5, '#c89c60');
		polygon(context, [x + 2, 12, x + 11, 12, x + 13, 18, x, 18], ink);
		polygon(context, [x + 3, 13, x + 10, 13, x + 12, 17, x + 1, 17], color);
		for (const stripe of [4, 8])
			rect(context, x + stripe, 13, 1, 4, '#f4ecd8');
	}
}

//a rod stuck in the bank, with a piranha on the hook
function paintRiver(context) {
	track(context, [[1, 23], [7, 9], [16, 1]], ink, 2);
	track(context, [[1, 23], [6, 11]], '#b07c40', 1);
	track(context, [[16, 1], [16, 13]], ink, 1);
	polygon(context, [31, 14, 39, 8, 37, 14, 39, 21, 31, 16], ink);
	polygon(context, [32, 14, 37, 10, 36, 14, 37, 19, 32, 16], '#c85c3c');
	polygon(context, [21, 10, 25, 5, 31, 11], ink);
	ellipse(context, 25, 14, 8, 6, ink);
	ellipse(context, 25, 14, 7, 5, '#8c9498');
	ellipse(context, 25, 17, 5, 2, '#d8502c');
	rect(context, 21, 11, 3, 3, '#f4ecd8');
	rect(context, 21, 12, 2, 2, ink);
	rect(context, 17, 15, 6, 1, ink);
	for (const x of [18, 20, 22])
		rect(context, x, 16, 1, 2, '#f4ecd8');
	track(context, [[27, 13], [29, 15]], ink, 1);
}

function paintVillage(context) {
	for (const [x, y] of [[12, 1], [1, 7], [23, 7]]) {
		rect(context, x + 2, y + 7, 9, 8, ink);
		rect(context, x + 3, y + 7, 7, 7, '#c89c60');
		rect(context, x + 5, y + 9, 3, 5, ink);
		polygon(context, [x - 1, y + 9, x + 6, y - 1, x + 14, y + 9], ink);
		polygon(context, [x + 2, y + 8, x + 6, y + 1, x + 11, y + 8], '#b48c44');
		track(context, [[x + 6, y + 2], [x + 5, y + 8]], ink, 1);
	}
}

function paintStation(context) {
	rect(context, 3, 11, 30, 12, ink);
	rect(context, 4, 12, 28, 10, '#f0ece0');
	polygon(context, [1, 12, 5, 7, 31, 7, 35, 12], ink);
	polygon(context, [4, 11, 6, 8, 30, 8, 32, 11], '#8c9498');
	for (const x of [7, 22])
		rect(context, x, 14, 6, 4, '#5c8ca0');
	rect(context, 15, 14, 5, 8, ink);
	rect(context, 27, 0, 1, 8, ink);
	polygon(context, [22, 0, 24, 5, 29, 6, 26, 2], ink);
	ellipse(context, 10, 4, 3, 3, '#6c9c4c');
	rect(context, 10, 5, 1, 3, ink);
}

//the one tent in another colour is the commander's
function paintCamp(context) {
	for (const [x, color] of [[0, '#7c8450'], [11, '#7c8450'], [22, '#e0b840']]) {
		polygon(context, [x, 22, x + 7, 10, x + 14, 22], ink);
		polygon(context, [x + 2, 21, x + 7, 12, x + 12, 21], color);
		polygon(context, [x + 5, 21, x + 7, 15, x + 9, 21], ink);
	}

	for (const [from, to] of [[[26, 11], [28, 5]], [[35, 22], [33, 5]], [[27, 10], [34, 14]]])
		track(context, [from, to], ink, 1);
	rect(context, 26, 2, 10, 4, ink);
	rect(context, 27, 3, 8, 2, '#b07c40');
	polygon(context, [25, 2, 31, -2, 37, 2], ink);
	rect(context, 8, 2, 1, 9, ink);
	polygon(context, [9, 2, 16, 4, 9, 6], '#b82c24');
}

function paintBackground(context, width, height) {
	paintPaper(context, width, height);
	paintRiverbed(context);
	paintMountains(context);
	paintForest(context);
	paintOrnaments(context);

	//the paper lies under a warm lamp above its upper left corner, and the light falls off towards the lower right
	glow(context, 70, 40, 240, 170, '#ffeab0', 0.4, 16);
	glow(context, width, height, 210, 140, '#4a3420', 0.35, 16);
	paintBorder(context, width, height);
	finish(context, width, height, { light: '#ffe4a8', shade: '#2a1c14', tone: 0.15, vignette: 0.4, colors: 192 });
}

//old paper: stained, folded twice, and used as a saucer
function paintPaper(context, width, height) {
	const random = seeded(3);
	blend(context, 0, 0, width, height, [paper, '#eec684', '#e0ae6c', '#cc9456'], 32);
	for (let stain = 0; stain < 26; stain++)
		ellipse(context, Math.round(random() * width), Math.round(random() * height), Math.round(8 + random() * 30), Math.round(5 + random() * 18),
			stain % 2 ? '#c8a86420' : '#f4e4b828');
	for (let fibre = 0; fibre < 160; fibre++)
		rect(context, Math.round(random() * width), Math.round(random() * height), 2, 1, fade('#a8844c', 0.4));

	//the folds: the side towards the lamp catches its light, the crease is dark, and the paper beyond it lies in a soft shade
	for (const x of [107, 213]) {
		rect(context, x - 1, 0, 1, height, fade('#fff8e0', 0.5));
		rect(context, x, 0, 1, height, '#a8844c70');
		for (let step = 1; step < 6; step++)
			rect(context, x + step, 0, 1, height, fade('#6c4c24', 0.2 - step * 0.035));
	}

	rect(context, 0, 99, width, 1, fade('#fff8e0', 0.5));
	rect(context, 0, 100, width, 1, '#a8844c70');
	for (let step = 1; step < 6; step++)
		rect(context, 0, 100 + step, width, 1, fade('#6c4c24', 0.2 - step * 0.035));

	for (let angle = 0; angle < 6.1; angle += 0.03) {
		for (const [radius, color] of [[19, '#94602c60'], [17.5, '#94602c38']])
			rect(context, Math.round(260 + Math.cos(angle) * radius), Math.round(164 + Math.sin(angle) * radius * 0.96), 1, 1, color);
	}
}

//out of the mountains by a waterfall, with a stream from either side
function paintRiverbed(context) {
	for (const stream of streams) {
		track(context, stream, ink, 4);
		track(context, stream, water, 2);
	}

	track(context, river, ink, 13);
	track(context, river, water, 11);
	for (let ripple = 0; ripple < 40; ripple++) {
		const [x, y] = pointAt(river, 0.06 + ripple / 43);
		rect(context, Math.round(x + ripple * 5 % 8 - 4), Math.round(y), 3, 1, ripple % 2 ? '#d0e0d4' : '#5c8488');
	}
}

function paintMountains(context) {
	const random = seeded(12);
	for (const [x, tall, wide] of [[84, 15, 14], [232, 14, 13], [112, 20, 17], [206, 20, 17], [140, 25, 20], [184, 24, 18], [161, 22, 17],
		[98, 11, 11], [222, 11, 11], [126, 13, 13]])
		paintMountain(context, random, x, 46, tall, wide);

	//the fall
	rect(context, 162, 36, 9, 14, ink);
	rect(context, 163, 36, 7, 14, '#d8e8e0');
	for (const x of [164, 167])
		rect(context, x, 37, 1, 12, water);
	ellipse(context, 166, 50, 7, 2, '#f0f4e8');

	//the lonely one
	paintMountain(context, random, 38, 60, 34, 21);
	polygon(context, [34, 28, 37, 30, 40, 29, 43, 28, 40, 26, 36, 26], '#b83c20');
	track(context, [[38, 29], [36, 36], [39, 42]], '#b83c20', 2);
}

//a peak of ink with its shadow hatched on the right
function paintMountain(context, random, x, foot, tall, wide) {
	const top = foot - tall;
	polygon(context, [x - wide, foot, x - wide * 0.4, top + tall * 0.45, x, top, x + wide * 0.45, top + tall * 0.5, x + wide, foot], paper);
	polygon(context, [x, top, x + wide * 0.45, top + tall * 0.5, x + wide, foot, x + wide * 0.2, foot, x + 2, top + tall * 0.5], '#b89c68');
	track(context, [[x - wide, foot], [x - wide * 0.4, top + tall * 0.45], [x, top], [x + wide * 0.45, top + tall * 0.5], [x + wide, foot]], ink, 1);
	track(context, [[x, top], [x + 2, top + tall * 0.5], [x - 1, foot - tall * 0.2]], ink, 1);
	for (let hatch = 0.25; hatch < 0.95; hatch += 0.14)
		track(context, [[x + wide * hatch * 0.85, top + tall * hatch], [x + wide * hatch * 0.4, top + tall * (hatch + 0.12 + random() * 0.06)]], ink, 1);
}

//one small tree of ink, more often a palm than not
function paintTree(context, random, x, y, dark) {
	if (random() < 0.6) {
		const tall = 8 + Math.round(random() * 4),
			lean = random() < 0.5 ? -1 : 1,
			top = y - tall;

		track(context, [[x, y], [x + lean, y - tall / 2], [x, top]], ink, 1);
		for (const [drop, color] of [[1, ink], [0, dark ? '#4c8438' : '#84ac44']]) {
			for (const [dx, dy] of [[-4, 4], [-6, 1], [-3, -3], [3, -3], [6, 1], [4, 4]])
				track(context, [[x, top + drop], [x + dx * 0.6, top - 1 + dy * 0.4 + drop], [x + dx, top + dy + drop]], color, 1);
		}

		return;
	}

	const size = 3 + Math.round(random());
	rect(context, x, y - 3, 1, 3, ink);
	ellipse(context, x, y - 3 - size, size, size, ink);
	ellipse(context, x, y - 3 - size, size - 1, size - 1, dark ? '#688048' : '#a4ac68');
	rect(context, x + 1, y - 3 - size, size - 2, size - 1, dark ? '#405c30' : '#7c8c4c');
}

//whether ink is free at the place: not on the river, the mountains, the places or the ornaments
function isForest(x, y) {
	if (y < 58 && x > 62 && x < 246 || x < 66 && y < 70)
		return false;

	for (let part = 0; part <= 1; part += 0.02) {
		const [riverX, riverY] = pointAt(river, part);
		if (Math.abs(x - riverX) < 12 && y > riverY - 3 && y < riverY + 15)
			return false;

		for (const stream of streams) {
			const [streamX, streamY] = pointAt(stream, part);
			if (Math.hypot(x - streamX, y - 5 - streamY) < 8)
				return false;
		}
	}

	for (const [left, top, right, bottom] of [...jungleMapAreas(), [72, 146, 176, 190], [222, 138, 320, 200]]) {
		if (x > left - 8 && x < right + 8 && y > top && y < bottom + 14)
			return false;
	}

	return true;
}

function jungleMapAreas(g = null) {
	return jungleMap.objects.filter(object => object.picture && !(g && (!object.visible || object.visible(g))))
		.map(({ x, y, width, height }) => [x, y, x + width, y + height]);
}

//thick and dark in the middle, thinner towards the edges
function paintForest(context) {
	const random = seeded(21);
	for (let y = 62; y < 178; y += 6) {
		for (let x = 20; x < 296; x += 8) {
			const treeX = Math.round(x + random() * 5),
				treeY = Math.round(y + random() * 4),
				middle = 1 - Math.hypot((treeX - 165) / 160, (treeY - 108) / 90);

			if (random() < 0.5 + middle * 0.7 && isForest(treeX, treeY))
				paintTree(context, random, treeX, treeY, random() < middle * 1.5);
		}
	}
}

function paintWilds(context, time, g) {
	for (const [left, top, right, bottom] of jungleMapAreas(g)) {
		const random = seeded(left);
		for (let y = top + 6; y < bottom + 8; y += 6) {
			for (let x = left; x < Math.min(right, 296); x += 8)
				paintTree(context, random, Math.round(x + random() * 5), Math.round(y + random() * 3), random() < 0.5);
		}
	}
}

function paintPaths(context, time, g) {
	for (const { points, known } of paths) {
		if (known && !known(g))
			continue;

		track(context, points, '#f0dcac', 3);
		const steps = Math.round(points.slice(1).reduce((sum, [x, y], index) => sum + Math.hypot(x - points[index][0], y - points[index][1]), 0) / 5);
		for (let step = 0; step <= steps; step++) {
			const [x, y] = pointAt(points, step / steps);
			rect(context, Math.round(x) - 1, Math.round(y) - 1, 2, 2, '#b02820');
		}
	}
}

//the scroll with the title, the scale below it and the compass rose
function paintOrnaments(context) {
	polygon(context, [78, 154, 86, 151, 86, 163, 78, 166, 81, 160], '#b89058');
	polygon(context, [170, 154, 162, 151, 162, 163, 170, 166, 167, 160], '#b89058');
	track(context, [[86, 163], [78, 166], [81, 160], [78, 154], [86, 151]], ink, 1);
	track(context, [[162, 163], [170, 166], [167, 160], [170, 154], [162, 151]], ink, 1);
	rect(context, 84, 148, 81, 15, ink);
	rect(context, 85, 149, 79, 13, '#f4e4b8');
	lettering(context, 'A Selva', 104, 152, '#7c2018');

	rect(context, 92, 168, 65, 4, ink);
	for (let day = 0; day < 4; day++)
		rect(context, 93 + day * 16, 169, 15, 2, day % 2 ? ink : '#f4e4b8');
	lettering(context, 'dias a pé', 98, 175, ink);

	const [x, y] = [290, 164];
	for (let angle = 0; angle < 6.28; angle += 0.07)
		rect(context, Math.round(x + Math.cos(angle) * 11), Math.round(y + Math.sin(angle) * 11), 1, 1, ink);
	for (const [long, wide, turn, color] of [[9, 2, Math.PI / 4, '#b89058'], [15, 3, 0, '#b02820']]) {
		for (let point = 0; point < 4; point++) {
			const angle = turn + point * Math.PI / 2,
				tip = [x + Math.cos(angle) * long, y + Math.sin(angle) * long],
				side = [Math.cos(angle + Math.PI / 2) * wide, Math.sin(angle + Math.PI / 2) * wide];

			polygon(context, [...tip, x + side[0], y + side[1], x, y], ink);
			polygon(context, [...tip, x - side[0], y - side[1], x, y], color);
		}
	}

	lettering(context, 'N', 288, 141, ink);
}

//runes nobody can read, between two lines, on paper that has been near a fire
function paintBorder(context, width, height) {
	const random = seeded(77),
		rune = (x, y) => {
			const stem = Math.floor(random() * 2) * 2;
			rect(context, x + stem, y, 1, 5, ink);
			for (let stroke = 0; stroke < 2; stroke++) {
				const from = Math.floor(random() * 4);
				track(context, [[x + stem, y + from], [x + 3 - stem, y + Math.floor(random() * 5)]], ink, 1);
			}
		};

	for (const [inset, color] of [[5, ink], [14, ink]]) {
		rect(context, inset, inset, width - inset * 2, 1, color);
		rect(context, inset, height - inset - 1, width - inset * 2, 1, color);
		rect(context, inset, inset, 1, height - inset * 2, color);
		rect(context, width - inset - 1, inset, 1, height - inset * 2, color);
	}

	for (let x = 17; x < width - 18; x += 6) {
		rune(x, 7);
		rune(x, height - 12);
	}

	for (let y = 17; y < height - 20; y += 7) {
		rune(8, y);
		rune(width - 12, y);
	}

	for (let part = 0; part < (width + height) * 2; part++) {
		const burnt = 1 + Math.round(random() * 2 + Math.max(0, Math.sin(part / 9) + Math.sin(part / 23)) * 1.6);
		for (const [deep, color] of [[burnt + 1, '#94602c90'], [burnt, '#2c1a0c']]) {
			if (part < width)
				rect(context, part, 0, 1, deep, color);
			else if (part < width * 2)
				rect(context, part - width, height - deep, 1, deep, color);
			else if (part < width * 2 + height)
				rect(context, 0, part - width * 2, deep, 1, color);
			else
				rect(context, width - deep, part - width * 2 - height, deep, 1, color);
		}
	}
}

function paintSmoke(context, time, x, y) {
	for (let puff = 0; puff < 4; puff++) {
		const rise = (time / 4200 + puff / 4) % 1,
			size = Math.round(1 + rise * 3),
			puffX = Math.round(x + Math.sin(rise * 5 + puff) * 2 + rise * 5),
			puffY = Math.round(y - rise * 14);

		ellipse(context, puffX, puffY, size, size, '#4a301870');
		ellipse(context, puffX, puffY, size - 1, size - 1, '#ecdcb4');
	}
}

function paintLife(context, time, g) {
	paintSmoke(context, time, 38, 24);
	if (knowsVillage(g))
		paintSmoke(context, time, 143, 54);
	if (knowsCamp(g))
		paintSmoke(context, time + 900, 290, 46);

	//the river glints, and something swims in it
	for (let glint = 0; glint < 6; glint++) {
		const [x, y] = pointAt(river, (glint * 0.17 + Math.floor(time / 900) * 0.061) % 0.94 + 0.05);
		if (Math.floor(time / 300 + glint) % 3)
			rect(context, Math.round(x) - 1, Math.round(y), 3, 1, '#f8fcf0');
	}

	for (const [index, part] of [0.4, 0.44, 0.87].entries()) {
		const [riverX, riverY] = pointAt(river, part + Math.sin(time / 2600 + index) * 0.012),
			x = Math.round(riverX) + index % 2 * 3 - 1,
			y = Math.round(riverY);

		polygon(context, [x - 2, y + 1, x + 1, y - 4, x + 3, y + 1], ink);
		rect(context, x - 4, y + 1, 9, 1, '#e8f0e4');
	}

	for (let bird = 0; bird < 4; bird++) {
		const angle = time / 2400 + bird * 1.5,
			x = Math.round(106 + Math.cos(angle) * (20 + bird * 3)),
			y = Math.round(24 + Math.sin(angle) * 5),
			up = Math.floor(time / 220 + bird) % 2;

		track(context, [[x - 3, y - up], [x, y + 1], [x + 3, y - up]], ink, 1);
	}

	//somebody in the forest is looking at the map, too
	const round = Math.floor(time / 9000),
		open = time % 9000;
	if (open < 2600) {
		const [x, y] = [[116, 102], [224, 130], [40, 96], [214, 104]][round % 4],
			blink = open > 1300 && open < 1450 || open < 120 || open > 2480;

		ellipse(context, x, y, 6, 4, '#20281c');
		if (blink)
			rect(context, x - 3, y, 7, 1, '#e8d878');
		else {
			ellipse(context, x, y, 4, 2, '#f4ec98');
			rect(context, x - 1 + Math.round(Math.sin(open / 500)), y - 2, 2, 4, '#20180c');
		}
	}
}
