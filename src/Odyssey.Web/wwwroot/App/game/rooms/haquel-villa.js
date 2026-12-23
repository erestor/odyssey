import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { rain, sideExit, streetRoom } from '../brno.js';
import { area, boxFaces, camera, paintBox, paintDuskCloud, paintInFront, paintShaded, paintShadows, partPainter, smallLettering } from '../view.js';

//the villa of Haquel P. Tickwa: Kleinert's chip card opens the gate, and the note on the door sends Marinel to the park
const opened = g => g.flag('gateOpen'),
	card = {
		chipCard: async g => {
			g.sound('cardLock');
			await g.say('haquelVilla.kleinertsCardReaderBlinksGreen'); //Kleinert's card... the reader blinks green, and the gate swings open.
			g.take('chipCard');
			g.setFlag('gateOpen');
		}
	},
	iron = '#20242a',
	wall = { left: 88, right: 232, top: 44, foot: 112 },
	leafColors = ['#c8782c', '#d8a038', '#a85428', '#b89030', '#8c4424'],
	//the camera stands in the street to the right of the gate and looks a little to the left: the garden wall and the front of the villa
	//run away to the left, the path from the gate to the door away to the right
	view = camera([144, 75], 90, 294, -0.3),
	fence = 280, //how far away the garden wall stands
	house = 588, //and the front of the villa
	axis = -97, //the path from the gate to the door is so far to the left of the camera
	//the wall and the villa were laid out flat, 320 wide: a face puts the places of such a layout where the camera sees them,
	//a pixel of it being so many units, and out so far in front of it
	face = (away, foot, unit) => (x, y, out = 0) => view.spot(axis + (x - 160) * unit, (foot - y) * unit, away - out),
	onWall = face(fence, 156, 1.05),
	onVilla = face(house, 112, 2.13),
	//the street in the same layout, where the height under the wall's foot is the way out of the wall
	onStreet = (x, y, up = 0) => view.spot(axis + (x - 160) * 1.05, up, fence - (y - 156) * 2.32),
	stand = (x, dir) => {
		const [left, top] = onStreet(x, 168);
		return { x: Math.round(left), y: Math.round(top), dir };
	},
	corners = (at, x, y, wide, tall, out) => [...at(x, y, out), ...at(x + wide, y, out), ...at(x + wide, y + tall, out), ...at(x, y + tall, out)],
	spots = (at, flat, out = 0) => flat.flatMap((x, index) => index % 2 ? [] : at(x, flat[index + 1], out)),
	shaded = (context, at, x, y, wide, tall, colors, count, across = true, out = 0) =>
		paintShaded(context, corners(at, x, y, wide, tall, out), colors, count, across),
	//the street lamp near the camera: a place on it, so far to the right of its middle and so high
	onLamp = (right, up) => view.spot(50 + right, up, fence - 50),
	lampPost = [...onLamp(-1.8, 104), ...onLamp(1.8, 104), ...onLamp(1.8, 14), ...onLamp(-1.8, 14)],
	lampBase = { left: 46, right: 54, high: 16, far: fence - 46, near: fence - 54 },
	gateFoot = Math.round(onWall(184, 156)[1]) + 1;

export default {
	name: 'rooms.haquelVilla',
	music: 'brno',
	...streetRoom,
	walkArea: [0, 157, 320, 187, 320, 199, 0, 199],
	scaling: view.scaling(157, 199),
	background: paintBackground,
	entries: {
		map: { x: 26, y: 172, dir: 'E' }
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			//the street lamp, which stands in front of whoever walks behind it
			id: 'lamp',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 200,
			picture: (context, width, height) => paintInFront(context, width, height,
				[lampPost, ...Object.values(boxFaces(view, lampBase)).filter(Boolean)], paintBackground)
		},
		{ ...sideExit('map', 'haquelVilla.brno', 'left'), polygon: [0, 153, 14, 154, 14, 199, 0, 199], walkTo: { x: 8, y: 172, dir: 'W' } },
		{
			id: 'gate',
			name: 'haquelVilla.gate',
			...area(onWall, 136, 184, 108, 156),
			baseline: gateFoot,
			visible: g => !opened(g),
			walkTo: stand(150, 'N'),
			draw: paintGate,
			look: g => g.say('haquelVilla.ironGateWithCardReader'), //An iron gate with a card reader. No keyhole, no handle, no luck.
			interact: async g => {
				g.sound('locked');
				await g.say('haquelVilla.lockedItWantsCard'); //Locked. It wants a card.
			},
			useItem: card
		},
		{
			id: 'openGate',
			baseline: gateFoot,
			visible: opened,
			draw: paintOpenGate
		},
		{
			id: 'reader',
			name: 'haquelVilla.reader',
			...area(onWall, 197, 207, 130, 146),
			baseline: 2,
			draw: paintReader,
			walkTo: stand(200, 'N'),
			look: g => g.say(opened(g) ? 'haquelVilla.readerGlowsGreenKleinertHad' : 'haquelVilla.cardReaderItWantsChip'), //The reader glows green. Kleinert had friends in villas. | A card reader. It wants a chip card.
			useItem: card
		},
		{
			id: 'bell',
			name: 'haquelVilla.bell',
			...area(onWall, 210, 267, 130, 143),
			walkTo: stand(214, 'N'),
			look: g => g.say('haquelVilla.bellHPTickwa'), //A bell. "H. P. Tickwa."
			interact: async g => {
				g.sound('doorbell');
				await g.say('haquelVilla.ringNobodyOfCourseNobody'); //(ring) Nobody. Of course nobody.
			}
		},
		{
			id: 'door',
			name: 'haquelVilla.door',
			...area(onVilla, 150, 170, 76, 108),
			walkTo: stand(160, 'N'),
			look: g => g.say(opened(g) ? 'haquelVilla.villaDoorThereIsNote' : 'haquelVilla.villaDoorBehindGate'), //The villa door. There is a note pinned to it. | The villa door, behind the gate.
			interact: readNote
		},
		rain
	]
};

async function readNote(g) {
	if (!opened(g)) {
		await g.say('haquelVilla.iCantGet'); //I can't get to it through the gate.
		return;
	}

	await g.say('haquelVilla.noteImInPark'); //A note: "I'm in the park, with the leaves."
	await g.say('haquelVilla.parkSlovanskeNamestiHasPark'); //The park. Slovanské náměstí has a park. And it's October, so it has leaves.
	g.setFlag('readNote');
}

//paints rectangles of a face's layout; one as thin as a line is drawn as a line, so that the angle does not lose it
function painter(context, at) {
	return (x, y, wide, tall, color, out = 0) => {
		if (wide >= 2 && tall >= 2) {
			polygon(context, corners(at, x, y, wide, tall, out), color);
			return;
		}

		const [from, to] = (wide < tall ? [[x + wide / 2, y + 0.5], [x + wide / 2, y + tall - 0.5]] :
			[[x + 0.5, y + tall / 2], [x + wide - 0.5, y + tall / 2]]).map(([left, top]) => at(left, top, out));

		if (Math.abs(to[0] - from[0]) + Math.abs(to[1] - from[1]) < 1)
			rect(context, Math.floor(from[0]), Math.floor(from[1]), 1, 1, color);
		else
			track(context, [from, to], color, 1);
	};
}

//The light: the clear autumn late afternoon of the Brno streets, with the sun low on the left behind the camera. It warms the front of
//the villa, more on the left, the roof, the left faces of the bay, the posts and the chimney, and throws the shadows of the dormer,
//the bay, the porch roof, the posts and the lamp to the right. The villas on the hill behind are hazy against the warm sky, the
//garden is in the shade of its wall, and the street, nearest, is the darkest.
function paintBackground(context, width, height) {
	//the villa is seen over its wall from the street, a little from the right: the wall and the front run away to the left
	paintHillside(context, width);
	paintShaded(context, [...onVilla(-300, 112), ...onVilla(500, 112), width, 190, 0, 190], ['#8ca058', '#748c48', '#5c7840'], 12);
	paintRoof(context);
	paintFacade(context, width, height);
	paintDoor(context);
	paintGarden(context);
	paintWall(context, width, height);
	paintStreet(context, width, height);
	paintLamp(context);
	paintBranch(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.36, colors: 192 });
}

//a clear autumn sky, warm down at the horizon on the side of the sun, and the other villas of the quarter between the trees of the hill,
//paler the farther they are
function paintHillside(context, width) {
	const random = seeded(21),
		haze = '#d0bca8';

	blend(context, 0, 0, width, 72, ['#4a5c8c', '#7a8cb4', '#b4b4c4', '#e8c8a4', '#f4d8b0'], 40);
	glow(context, 10, 66, 140, 44, '#f8dcb0', 0.6, 12);
	for (const [x, y, length] of [[96, 12, 60], [150, 6, 34], [254, 8, 52], [284, 30, 36]])
		paintDuskCloud(context, x, y, length, -60);

	paintShaded(context, [0, 66, 40, 58, 90, 64, 160, 54, 230, 62, 280, 54, width, 62, width, 130, 0, 130],
		['#a8a088', '#7c8060', '#68704c'], 12);

	for (let tree = 0; tree < 70; tree++) {
		const x = Math.floor(random() * width),
			y = Math.floor(66 + random() * 40),
			size = 5 + Math.floor(random() * 4),
			color = ramp([haze, ['#c08850', '#a89048', '#7c8850', '#b8703c', '#c8a050'][tree % 5]], 8)[Math.min(7, 4 + Math.floor((y - 66) / 10))];

		ellipse(context, x, y, size, 5, color);
		ellipse(context, x + 2, y + 2, size - 2, 3, fade('#3a3040', 0.25));
		ellipse(context, x - 2, y - 2, size - 3, 2, fade('#f8d8a8', 0.35));
	}

	//lit on the left, in shade on the right, with the sky in their windows
	for (const [x, y, wide, roof, plaster] of [[6, 74, 26, '#a46c58', '#e4d4b4'], [50, 66, 20, '#94705e', '#dcd4c0'],
		[80, 76, 22, '#a46c58', '#e4d0ac'], [290, 78, 28, '#94705e', '#dcd0c0']]) {
		rect(context, x, y, wide, 22, plaster);
		rect(context, x + wide - 5, y, 5, 22, fade('#4a4064', 0.2));
		polygon(context, [x - 3, y, x + 5, y - 9, x + wide - 5, y - 9, x + wide + 3, y], roof);
		polygon(context, [x + wide / 2, y - 9, x + wide - 5, y - 9, x + wide + 3, y, x + wide / 2, y], fade('#3a2a40', 0.2));
		rect(context, x - 3, y, wide + 6, 2, fade('#3a2a40', 0.2));
		for (let window = x + 4; window < x + wide - 4; window += 8) {
			rect(context, window, y + 4, 3, 5, '#8c98b0');
			rect(context, window, y + 13, 3, 5, '#8c98b0');
			rect(context, window, y + 4, 1, 5, fade('#3a3040', 0.3));
			rect(context, window, y + 13, 1, 5, fade('#3a3040', 0.3));
		}

		rect(context, x - 3, y - 9, wide + 6, 31, fade(haze, 0.25));
	}

	for (const [x, y, size, color] of [[2, 98, 13, '#8c8450'], [34, 100, 12, '#a87848'], [72, 100, 13, '#948850'], [104, 102, 12, '#a87444'],
		[288, 112, 12, '#8c8450'], [314, 114, 13, '#b08c50']]) {
		ellipse(context, x, y, size, size, color);
		ellipse(context, x + 3, y + 3, size - 3, size - 3, fade('#2a2440', 0.25));
		ellipse(context, x - 3, y - 4, size - 5, size - 6, fade('#f8d8a0', 0.25));
	}
}

//a hipped roof of tiles with a dormer and a chimney
function paintRoof(context) {
	const top = 13,
		foot = wall.top,
		//the tiles run from the gutter up and back to the ridge
		tile = (x, y) => onVilla(x, y, 10 - (foot - y) / (foot - top) * 91),
		fill = painter(context, onVilla),
		lay = painter(context, tile),
		stack = -61;

	shaded(context, onVilla, 199, 3, 11, 22, ['#c88060', '#a86c54'], 6, false, stack);
	fill(199, 3, 1, 22, '#e8a880', stack);
	fill(207, 3, 3, 22, '#7a4a44', stack);
	for (let y = 7; y < 24; y += 4)
		fill(199, y, 11, 1, fade('#4a2420', 0.4), stack);

	fill(197, 2, 15, 3, '#d8c8a8', stack);
	fill(197, 2, 15, 1, '#f8ecd0', stack);
	fill(209, 2, 3, 3, fade('#3a2a40', 0.3), stack);

	//the tiles, warm on the left and cooler on the right, with the shadow of the gutter at their foot
	paintShaded(context, [...tile(78, foot), ...tile(116, top), ...tile(204, top), ...tile(242, foot)], ['#d06c4c', '#b85238', '#8e4034'], 16, true);
	for (let y = top + 2; y < foot; y += 4) {
		const inset = 38 * (foot - y) / (foot - top);
		lay(78 + inset, y + 2, 164 - inset * 2, 1, fade('#3a1018', 0.45));
		for (let x = 82 + inset + y % 8 / 2; x < 238 - inset; x += 6)
			lay(Math.round(x), y, 1, 2, fade('#3a1018', 0.25));
		for (let x = 87 + inset + y % 8; x < 234 - inset; x += 20)
			lay(Math.round(x), y, 3, 1, fade('#f8b088', 0.4));
	}

	lay(115, top - 1, 90, 2, '#e08c64');
	lay(115, top - 1, 90, 1, '#f8c094');
	track(context, [tile(116, top), tile(78, foot)], '#f0a070', 1);
	track(context, [tile(204, top), tile(242, foot)], '#9a4c3c', 1);

	//the dormer, lit on its left, its cheek in the shade, and its shadow on the tiles to the right
	polygon(context, spots(tile, [173, 26, 184, 28, 184, foot, 173, foot]), fade('#2a1020', 0.35));
	polygon(context, [...onVilla(173, 42), ...onVilla(173, 24), ...tile(173, 24)], '#a88c74');
	shaded(context, onVilla, 147, 24, 26, 18, ['#f4dcb4', '#d8c09c'], 8);
	fill(147, 24, 1, 18, '#fff4d8');
	polygon(context, spots(onVilla, [143, 25, 148, 17, 172, 17, 177, 25], 3), '#a84834');
	track(context, [onVilla(143, 25, 3), onVilla(148, 17, 3)], '#e08860', 1);
	fill(143, 24, 34, 1, '#60281c', 3);
	fill(147, 25, 26, 2, fade('#3a1a20', 0.3));
	paintWindow(context, 150, 28, 20, 11);
}

//plaster with a plinth, two floors of windows with the curtains drawn, and the bay with the balcony on its roof
function paintFacade(context, width, height) {
	const { left, right, top, foot } = wall,
		wide = right - left,
		bay = 24, //how far the bay stands out of the front
		fill = painter(context, onVilla),
		//a side of the bay, from the wall out to its front
		cant = (from, to, high, low) => [...onVilla(from, high), ...onVilla(to, high, bay), ...onVilla(to, low, bay), ...onVilla(from, low)],
		[warmX, warmY] = onVilla(96, 60);

	shaded(context, onVilla, left, top, wide, foot - top, ['#fae2b4', '#f2d6a8', '#dcc09c'], 16);
	glow(context, warmX, warmY, 90, 50, '#fce8c0', 0.3, 12);
	fill(78, top, 164, 3, '#fcf0d4', 10);
	fill(80, top + 3, 160, 2, '#c8b08c', 6);
	fill(left, top + 5, wide, 1, '#a08870');
	fill(left, top + 6, wide, 4, fade('#4a3028', 0.12));
	fill(left, top + 6, 5, foot - top - 6, '#fff0d0');
	fill(right - 5, top + 6, 5, foot - top - 6, '#d0b898');
	fill(right - 5, top + 6, 1, foot - top - 6, fade('#4a3028', 0.15));
	fill(left, 72, wide, 2, '#fff0d0');
	fill(left, 74, wide, 1, '#b09c80');
	fill(left, 75, wide, 2, fade('#4a3028', 0.1));
	shaded(context, onVilla, left, foot - 9, wide, 9, ['#b4a894', '#948a7e'], 10);
	for (let x = left + 7; x < right; x += 13)
		fill(x, foot - 9, 1, 9, fade('#2a2430', 0.3));

	fill(left, foot - 9, wide, 1, '#d0c4ac');

	paintWindow(context, 152, 52, 16, 15);
	paintWindow(context, 192, 51, 22, 17);
	paintWindow(context, 192, 79, 22, 19);

	//the balcony door
	paintWindow(context, 109, 51, 18, 22);

	//the shadows of the bay, of the balcony railing on its roof and of the porch roof, thrown to the right
	const rails = [];
	for (let x = 96; x < 141; x += 3)
		rails.push([x + 4, 65, x + 5, 65, x + 5, 74, x + 4, 74]);

	paintShadows(context, width, height, [[137, 76, 150, 80, 150, 112, 137, 112], [100, 64, 146, 64, 146, 65, 100, 65], ...rails,
		[173, 72, 182, 74, 182, 78, 174, 77]].map(shape => spots(onVilla, shape)), '#3a2438', 0.22);

	//the bay has three sides: the one on the left turned to the sun, the one on the right away from it
	polygon(context, cant(99, 106, 75, 112), '#fff2d4');
	polygon(context, cant(137, 130, 75, 112), '#a48c78');
	shaded(context, onVilla, 106, 75, 24, 37, ['#fae6c0', '#f0d8b0'], 8, true, bay);
	paintWindow(context, 108, 80, 20, 18, bay);
	for (const [from, to, glass] of [[99, 106, '#f8f4e4'], [137, 130, '#b8b4b0']]) {
		const part = (from + to) / 2;
		track(context, [onVilla(part, 80, bay / 2), onVilla(part, 98, bay / 2)], glass, 2);
	}

	polygon(context, cant(99, 106, 103, 112), '#c8bca4');
	polygon(context, cant(137, 130, 103, 112), '#7c7468');
	shaded(context, onVilla, 106, 103, 24, 9, ['#b8ac98', '#a89c8c'], 6, true, bay);
	fill(106, 103, 24, 1, '#d8ccb4', bay);

	//the balcony: its slab, with the end the camera sees, and its railing
	polygon(context, [...onVilla(140, 73, bay + 3), ...onVilla(140, 73), ...onVilla(140, 76), ...onVilla(140, 76, bay + 3)], '#b8a488');
	fill(96, 73, 44, 3, '#fff0d0', bay + 3);
	fill(96, 76, 44, 1, '#a08870', bay + 3);
	track(context, [onVilla(140, 63, bay + 3), onVilla(140, 63)], iron, 1);
	track(context, [onVilla(140, 63, bay / 2), onVilla(140, 73, bay / 2)], iron, 1);
	fill(96, 63, 44, 1, iron, bay + 3);
	for (let x = 96; x < 141; x += 3)
		fill(x, 63, 1, 10, iron, bay + 3);
	for (let x = 100; x < 138; x += 9) {
		const [knobX, knobY] = onVilla(x + 1, 68, bay + 3).map(Math.round);
		ellipse(context, knobX, knobY, 2, 2, iron);
	}

	fill(96, 63, 44, 1, fade('#f8c890', 0.35), bay + 3);

	//ivy on the corner, red by now
	const random = seeded(9);
	for (let leaf = 0; leaf < 190; leaf++) {
		const up = random(),
			[x, y] = onVilla(233 - random() * (22 - up * 15), foot - up * 62);

		rect(context, Math.round(x), Math.round(y), 2, 2, ['#a83828', '#c85030', '#78302c', '#8c7030', '#d07038'][leaf % 5]);
	}
}

//a window whose curtains are drawn: its surround throws a shadow into the recess on the left and top and onto the plaster to its right
function paintWindow(context, x, y, wide, tall, out = 0) {
	const fill = (left, top, width, height, color) => painter(context, onVilla)(left, top, width, height, color, out),
		middle = x + Math.floor(wide / 2) - 1;

	fill(x + wide + 2, y - 1, 2, tall + 4, fade('#4a3028', 0.16));
	fill(x - 2, y - 2, wide + 4, tall + 4, '#fff6e0');
	fill(x + wide + 1, y - 2, 1, tall + 4, '#dcc8a8');
	fill(x - 3, y + tall + 1, wide + 6, 2, '#d4c0a0');
	fill(x - 3, y + tall + 1, wide + 6, 1, '#fff6e0');
	shaded(context, onVilla, x, y, wide, tall, ['#c8a47c', '#dcbc90'], 6, false, out);
	for (let fold = x + 1; fold < x + wide; fold += 3)
		fill(fold, y, 1, tall, fade('#5a3c24', 0.3));

	fill(x, y, wide, 1, '#6c5440');
	fill(x, y + 1, wide, 2, fade('#3a2430', 0.25));
	fill(x, y + 3, 2, tall - 3, fade('#3a2430', 0.25));
	fill(middle, y, 2, tall, '#fcf4e4');
	fill(x, y + Math.floor(tall / 3), wide, 1, '#fcf4e4');
	fill(middle + 2, y, 1, tall, fade('#3a2430', 0.2));
	polygon(context, spots(onVilla, [x + 2, y + 3, x + 6, y + 3, x + 2, y + 8], out), fade('#e8f0f8', 0.4));
}

//up the steps, under a small roof, with a lamp and the note
function paintDoor(context) {
	const fill = painter(context, onVilla),
		porch = 16, //how far the roof over the door reaches
		across = x => axis + (x - 160) * 2.13;

	fill(146, 76, 28, 32, '#fff4d8');
	fill(172, 76, 2, 32, '#dcc4a0');
	fill(149, 78, 22, 30, '#3c2414');
	shaded(context, onVilla, 150, 79, 20, 29, ['#94582c', '#784424', '#5c3420'], 10);
	for (const [x, y, tall] of [[152, 81, 10], [162, 81, 10], [152, 95, 11], [162, 95, 11]]) {
		fill(x, y, 7, tall, fade('#2a1408', 0.5));
		fill(x + 1, y + 1, 6, tall - 1, fade('#c88850', 0.3));
		fill(x + 6, y + 1, 1, tall - 1, fade('#f8c890', 0.3));
	}

	fill(168, 94, 1, 4, '#f8e090');

	//the porch roof shades the top of the door
	fill(147, 77, 26, 5, fade('#2a1420', 0.3));
	fill(150, 82, 2, 26, fade('#2a1420', 0.25));
	polygon(context, [...onVilla(178, 76, porch), ...onVilla(173, 71), ...onVilla(178, 76)], '#8c3c2c');
	polygon(context, [...onVilla(142, 76, porch), ...onVilla(147, 71), ...onVilla(173, 71), ...onVilla(178, 76, porch)], '#b85438');
	track(context, [onVilla(142, 76, porch), onVilla(147, 71)], '#e89068', 1);
	fill(147, 71, 26, 1, '#d87454');
	fill(142, 76, 36, 1, '#60281c', porch);
	for (const [from, to] of [[145, 148], [175, 172]])
		track(context, [onVilla(from, 77, porch - 2), onVilla(to, 83)], '#6c4424', 1);

	fill(174, 82, 6, 1, iron);
	fill(178, 83, 5, 2, iron);
	fill(178, 85, 5, 6, iron);
	fill(179, 85, 3, 5, '#d8c890');
	fill(179, 85, 1, 5, '#fff4c0');
	fill(179, 91, 3, 1, iron);
	fill(183, 84, 2, 8, fade('#3a2438', 0.2));

	fill(157, 85, 9, 11, fade('#2a1408', 0.4));
	fill(156, 84, 9, 11, '#fffff4');
	fill(156, 95, 9, 1, '#502c14');
	for (let line = 0; line < 3; line++)
		fill(158, 88 + line * 2, 6 - line, 1, '#6878a0');

	fill(160, 85, 2, 2, '#d02828');

	for (let step = 2; step >= 0; step--) {
		paintBox(context, view, { left: across(147 - step * 3), right: across(173 + step * 3), high: 8.5 - step * 4.2 + 0.4,
			far: house, near: house - 14 - step * 14 }, { top: '#ece0c4', side: '#787064', front: '#948a7c' });
	}
}

//the path, trees that are nearly bare, and heaps of leaves, as neat as only a man with a lot of time rakes them
function paintGarden(context) {
	const random = seeded(33),
		half = 26,
		far = house - 42,
		//the birch stands to the right of the villa
		[birchX, birchY] = view.spot(60, 0, 400).map(Math.round),
		birch = 1.35,
		onBirch = (right, up) => [birchX + right * birch, birchY - up * birch];

	paintShaded(context, view.flat(axis - half, axis + half, 0, far, fence), ['#d4c4a0', '#c4b494', '#b0a088'], 10);
	for (let away = far; away > fence; away -= 44)
		track(context, [view.spot(axis - half, 0, away), view.spot(axis + half, 0, away)], fade('#4a3c30', 0.35), 1);
	for (const right of [-half / 3, half / 3])
		track(context, [view.spot(axis + right, 0, far), view.spot(axis + right, 0, fence)], fade('#4a3c30', 0.3), 1);

	for (const [right, away, lean] of [[-432, 520, -3], [-290, 450, 3], [-206, 420, -2]])
		paintBareTree(context, ...view.spot(right, 0, away).map(Math.round), lean, view.scale(away, right) * 1.67);

	//the birch still has some leaves left
	track(context, [[0, 0], [1, 34], [-1, 64], [1, 84]].map(point => onBirch(...point)), '#f4ecdc', 3);
	track(context, [[1, 0], [2, 34], [0, 64], [2, 84]].map(point => onBirch(...point)), '#b8b0b4', 1);
	track(context, [[-1, 0], [0, 34], [-2, 64], [0, 84]].map(point => onBirch(...point)), '#fff8e4', 1);
	for (const up of [8, 17, 25, 36, 44, 55, 66]) {
		const [x, y] = onBirch(up % 3 - 2, up).map(Math.round);
		rect(context, x, y, 2, 1, '#383430');
	}

	for (const [from, to] of [[[1, 40], [15, 58]], [[0, 48], [-13, 64]], [[0, 62], [11, 78]], [[0, 68], [-11, 82]]])
		track(context, [onBirch(...from), onBirch(...to)], '#8c8478', 1);
	for (let leaf = 0; leaf < 230; leaf++) {
		const angle = random() * Math.PI * 2,
			out = Math.sqrt(random()),
			[x, y] = onBirch(1 + Math.cos(angle) * out * 20, 66 - Math.sin(angle) * out * 27).map(Math.round);

		rect(context, x, y, 2, 1, ['#e8c040', '#d0a030', '#f0d868', '#b88c30'][leaf % 4]);
	}

	for (const [right, away, wide, tall] of [[-372, 520, 13, 10], [-300, 540, 11, 8], [-142, 345, 7, 5], [95, 520, 12, 9], [135, 500, 11, 8]]) {
		const size = view.scale(away, right) * 1.8;
		paintHeap(context, ...view.spot(right, 0, away).map(Math.round), Math.round(wide * size), Math.round(tall * size), random);
	}
}

function paintBareTree(context, x, foot, lean, size) {
	const bark = '#5c4838',
		top = [x + lean, foot - 30 * size];

	track(context, [[x, foot], top], bark, 3);
	track(context, [[x - 1, foot], [top[0] - 1, top[1] + 2]], '#a07c5c', 1);
	for (const [dx, dy] of [[-15, -20], [-6, -30], [6, -28], [15, -18]].map(reach => reach.map(far => far * size))) {
		const end = [top[0] + dx, top[1] + dy],
			middle = [top[0] + dx * 0.6, top[1] + dy * 0.6];

		track(context, [top, middle], bark, 2);
		track(context, [middle, end], bark, 1);
		track(context, [middle, [middle[0] - 5 * size, middle[1] - 8 * size]], bark, 1);
		track(context, [middle, [middle[0] + 6 * size, middle[1] - 7 * size]], bark, 1);
		rect(context, Math.round(end[0]), Math.round(end[1]) + 1, 2, 2, '#b86c2c');
	}
}

function paintHeap(context, x, foot, wide, tall, random) {
	polygon(context, [x - wide, foot, x - wide * 0.5, foot - tall * 0.8, x, foot - tall, x + wide * 0.5, foot - tall * 0.8, x + wide, foot], '#a0602c');
	for (let leaf = 0; leaf < wide * tall / 2; leaf++) {
		const up = random();
		rect(context, Math.round(x + (random() * 2 - 1) * wide * (1 - up * 0.8)), Math.round(foot - 1 - up * tall), 2, 1, leafColors[leaf % 5]);
	}

	polygon(context, [x + 1, foot - tall, x + wide * 0.5, foot - tall * 0.8, x + wide, foot, x + 2, foot], fade('#2a1828', 0.3));
}

//the garden wall with its tiles, the posts of the gate, a letterbox nobody empties, and the bell with its plate
function paintWall(context, width, height) {
	const random = seeded(17),
		fill = painter(context, onWall),
		across = x => axis + (x - 160) * 1.05;

	for (const [from, to, near, far] of [[-44, 128, '#e4cca4', '#f0dcb0'], [192, 330, '#dcc4a0', '#d0b898']]) {
		shaded(context, onWall, from, 126, to - from, 30, [near, far], 10);
		fill(from, 127, to - from, 3, fade('#3a2438', 0.2));
		for (let row = 0; row < 2; row++) {
			fill(from, 144 + row * 6, to - from, 6, row ? '#948a7c' : '#a49a8a');
			for (let x = from + 4 + row * 7; x < to; x += 14)
				fill(x, 144 + row * 6, 1, 6, fade('#2a2430', 0.35));

			fill(from, 144 + row * 6, to - from, 1, '#c8bca8');
		}

		fill(from, 155, to - from, 1, fade('#2a2430', 0.3));

		//the tiles on top, which the camera sees from above
		polygon(context, [...onWall(from, 121, -10), ...onWall(to, 121, -10), ...onWall(to, 121, 3), ...onWall(from, 121, 3)], '#e08060');
		fill(from, 121, to - from, 5, '#b85438', 3);
		fill(from, 121, to - from, 1, '#f09470', 3);
		fill(from, 126, to - from, 1, '#7c6450', 3);
		for (let x = from + 5; x < to; x += 6)
			fill(x, 122, 1, 4, fade('#3a1018', 0.45), 3);
	}

	for (const [from, to, amount] of [[-36, 62, 300], [262, 322, 220]]) {
		for (let leaf = 0; leaf < amount; leaf++) {
			const along = random(),
				down = random() * (6 + 24 * Math.sin(along * Math.PI)),
				[x, y] = onWall(from + along * (to - from), 121 + down, 3);

			rect(context, Math.round(x), Math.round(y), 2, 2, ['#a83828', '#c04c30', '#6c2c2c', '#707038', '#d06c38'][leaf % 5]);
		}
	}

	//the posts, lit on the left; the right one throws its shadow over the wall, the letterbox and the plate theirs onto it
	paintShadows(context, width, height, [[195, 127, 204, 127, 204, 156, 195, 156], [112, 134, 116, 135, 116, 146, 112, 146],
		[268, 132, 270, 133, 270, 143, 268, 143], [207, 131, 209, 132, 209, 146, 207, 146]].map(shape => spots(onWall, shape)), '#3a2438', 0.25);

	for (const x of [125, 184]) {
		const [ballX, ballY] = onWall(x + 5.5, 97, -4).map(Math.round),
			round = Math.round(onWall(x + 9.7, 97, -4)[0]) - ballX;

		//the side turned to the gate or to the camera is in the shade
		polygon(context, [...onWall(x + 11, 104, 4), ...onWall(x + 11, 104, -12), ...onWall(x + 11, 156, -12), ...onWall(x + 11, 156, 4)], '#847a6a');
		shaded(context, onWall, x, 104, 11, 52, ['#d8ccb0', '#b8ac94', '#a0947c'], 8, true, 4);
		fill(x, 104, 1, 52, '#f0e4c8', 4);
		for (let y = 112; y < 156; y += 9) {
			fill(x, y, 11, 1, fade('#3a3040', 0.3), 4);
			track(context, [onWall(x + 11, y + 0.5, 4), onWall(x + 11, y + 0.5, -12)], fade('#2a2030', 0.3), 1);
		}

		polygon(context, [...onWall(x + 13, 101, 6), ...onWall(x + 13, 101, -14), ...onWall(x + 13, 104, -14), ...onWall(x + 13, 104, 6)], '#a09480');
		polygon(context, [...onWall(x - 2, 101, 6), ...onWall(x + 13, 101, 6), ...onWall(x + 13, 101, -14), ...onWall(x - 2, 101, -14)], '#fcf0d4');
		fill(x - 2, 101, 15, 3, '#e4d8bc', 6);
		fill(x - 2, 104, 15, 1, '#787060', 6);
		fill(x, 105, 11, 2, fade('#3a3040', 0.2), 4);
		ellipse(context, ballX, ballY, round, round, '#b8ac98');
		ellipse(context, ballX - 1, ballY - 1, round - 1, round - 1, '#d8ccb4');
		rect(context, ballX - 2, ballY - 3, 2, 2, '#fcf0dc');
	}

	//newspapers, bills, and a parcel that the postman has given up on
	for (const [x, y, tall, color] of [[95, 128, 8, '#f4f0e0'], [99, 126, 10, '#dce4ec'], [103, 129, 7, '#e8d8a8'], [106, 127, 9, '#f8f8f0']]) {
		fill(x, y, 4, tall, color, 3);
		fill(x + 1, y + 2, 2, 1, '#808080', 3);
	}

	polygon(context, [...onWall(112, 133, 7), ...onWall(112, 133), ...onWall(112, 145), ...onWall(112, 145, 7)], '#1c3c30');
	polygon(context, [...onWall(92, 133), ...onWall(112, 133), ...onWall(112, 133, 7), ...onWall(92, 133, 7)], '#5c8c74');
	fill(92, 133, 20, 12, '#2c5c48', 7);
	fill(94, 135, 16, 2, '#142c24', 7);
	fill(100, 139, 4, 3, '#d8b848', 7);
	paintBox(context, view, { left: across(87), right: across(97), high: 8, far: fence - 3, near: fence - 13 },
		{ top: '#e0c890', side: '#8c6438', front: '#b88850' });

	fill(92, 149, 1, 7, '#e0c890', 13);
	polygon(context, view.flat(across(101), across(111), 0, fence - 5, fence - 11), '#f0ecdc');

	const [bellX, bellY] = onWall(215, 136).map(Math.round);
	ellipse(context, bellX, bellY, 6, 6, '#8c6420');
	ellipse(context, bellX, bellY, 5, 5, '#d8a840');
	ellipse(context, bellX, bellY, 2, 2, '#fff0b0');
	fill(223, 131, 45, 11, '#8c6420');
	fill(223, 131, 44, 10, '#e0b850');
	for (const [word, at] of [['HP', 227], ['TICKWA', 240]]) {
		const [x, y] = onWall(at, 134).map(Math.round);
		smallLettering(context, word, x, y, '#40280c');
	}
}

//slabs with leaves that got over the wall, a kerb and cobbles
function paintStreet(context, width, height) {
	const random = seeded(45),
		fill = painter(context, onStreet),
		[from, to] = [-70, 400];

	paintShaded(context, [...onStreet(from, 156), ...onStreet(to, 156), width, height, 0, height], ['#b4a898', '#a49a8c', '#948a80'], 12);
	fill(from, 156, to - from, 1, '#6c6458');
	polygon(context, corners(onStreet, from, 156.4, to - from, 2, 0), fade('#2a2430', 0.15));
	for (const [y, next, shift] of [[163, 170, 0], [170, 177, 9], [177, 184, 0], [156, 163, 9]]) {
		fill(from, y, to - from, 1, fade('#3a3038', 0.3));
		for (let x = from + shift; x < to; x += 18)
			track(context, [onStreet(x, y), onStreet(x, next)], fade('#3a3038', 0.3), 1);
	}

	polygon(context, corners(onStreet, from, 187, to - from, 30, 0), '#5a5662');
	paintShaded(context, corners(onStreet, from, 189, to - from, 24, 0), ['#646068', '#4e4c5c'], 8);
	polygon(context, corners(onStreet, from, 184, to - from, 3, 0), '#d8ccb8');
	fill(from, 184, to - from, 1, '#f0e4cc');
	polygon(context, [...onStreet(from, 187), ...onStreet(to, 187), ...onStreet(to, 187, -4), ...onStreet(from, 187, -4)], '#6a6264');
	for (let row = 0; row < 5; row++) {
		for (let x = from - row * 4; x < 300; x += 9) {
			polygon(context, corners(onStreet, x, 190 + row * 3.4, 8, 2.6, 0), fade((x + 70 + row * 5) % 4 ? '#9a94a0' : '#b0a8ac', 0.35));
			fill(x, 192.6 + row * 3.4, 8, 0.8, fade('#1a1828', 0.3));
		}
	}

	for (let leaf = 0; leaf < 80; leaf++) {
		const [x, y] = onStreet(from + random() * 400, 157 + random() * 46).map(Math.round);
		rect(context, x, y, y > 180 ? 3 : 2, 1, leafColors[leaf % 5]);
	}
}

//the street lamp near the camera, its left side catching the sun
function paintLamp(context) {
	const green = '#2c3c38',
		lit = '#7c9488',
		part = (left, right, low, high, color) =>
			polygon(context, [...onLamp(left, high), ...onLamp(right, high), ...onLamp(right, low), ...onLamp(left, low)], color);

	paintBox(context, view, lampBase, { top: '#5c7068', side: lit, front: green });
	polygon(context, lampPost, green);
	part(-1.8, -0.8, 14, 104, lit);
	part(-3, 3, 14, 17, '#546c64');
	part(-2.8, 2.8, 76, 78, '#546c64');
	part(-5, 5, 104, 106, green);
	paintShaded(context, [...onLamp(-6.5, 120), ...onLamp(6.5, 120), ...onLamp(4, 106), ...onLamp(-4, 106)], ['#f0e8d0', '#b8c0c8'], 6);
	polygon(context, [...onLamp(-6.5, 120), ...onLamp(-5.3, 120), ...onLamp(-3, 106), ...onLamp(-4, 106)], green);
	polygon(context, [...onLamp(5.3, 120), ...onLamp(6.5, 120), ...onLamp(4, 106), ...onLamp(3, 106)], green);
	part(-0.5, 0.5, 106, 120, green);
	polygon(context, [...onLamp(-8, 120), ...onLamp(-3, 126), ...onLamp(3, 126), ...onLamp(8, 120)], green);
	track(context, [onLamp(-8, 120), onLamp(-3, 126)], lit, 1);
	part(-0.6, 0.6, 126, 130, green);
}

//a branch of the tree in the street, which still has its leaves, across the corner
function paintBranch(context) {
	const random = seeded(71),
		bark = '#4c3828',
		boughs = [[[0, 20], [30, 15], [58, 20], [84, 31]], [[30, 15], [44, 5], [60, 2]], [[58, 20], [70, 13], [92, 12]], [[14, 18], [22, 30], [36, 40]],
			[[0, 4], [16, 2]]];

	track(context, boughs[0].slice(0, 3), bark, 3);
	for (const bough of boughs) {
		track(context, bough, bark, 2);
		track(context, bough.map(([x, y]) => [x, y - 1]), '#a07c5c', 1);
		for (let leaf = 0; leaf < 34; leaf++) {
			const [x, y] = bough[1 + Math.floor(random() * (bough.length - 1))],
				color = ['#e8a030', '#d87428', '#f0c448', '#c05c24', '#f8d868', '#a84c20'][Math.floor(random() * 6)],
				leafX = Math.round(x + (random() * 2 - 1) * 15),
				leafY = Math.round(y + (random() * 2 - 1) * 9);

			rect(context, leafX, leafY, 3, 2, color);
			rect(context, leafX + 1, leafY + 2, 1, 1, color);
		}
	}
}

//a scroll of wrought iron
function paintScroll(context, x, y, side) {
	track(context, [[0, 6], [3, 5], [5, 2], [4, -1], [2, -1], [2, 1]].map(([right, down]) => onWall(x + side * right, y + down)), iron, 1);
}

function paintGate(context) {
	const fill = painter(context, onWall);
	for (let bar = 0; bar < 10; bar++) {
		const x = 137 + bar * 5,
			top = 113 - Math.round(Math.sin(bar / 9 * Math.PI) * 4);

		fill(x, top, 1, 156 - top, iron);
		fill(x - 1, top + 1, 3, 1, iron);
		fill(x, top - 1, 1, 1, '#d8b048');
	}

	for (const y of [117, 133, 152])
		fill(136, y, 48, 2, iron);
	for (const x of [145, 170]) {
		paintScroll(context, x + 2, 122, 1);
		paintScroll(context, x + 2, 122, -1);
		paintScroll(context, x + 2, 140, 1);
		paintScroll(context, x + 2, 140, -1);
	}

	fill(158, 112, 4, 44, iron);
	fill(157, 132, 6, 7, '#484c54');
	fill(159, 134, 2, 2, '#d8b048');
}

//both wings swung in over the lawn
function paintOpenGate(context) {
	const fill = painter(context, onWall);
	for (const [hinge, side] of [[137, 1], [183, -1]]) {
		for (let bar = 0; bar < 5; bar++)
			fill(hinge + side * bar * 3, 113, 1, 43, iron, -bar * 5.4);
		for (const y of [117, 133, 152])
			track(context, [onWall(hinge, y), onWall(hinge + side * 12, y, -21.6)], iron, 1);

		fill(hinge + side * 12, 112, 1, 1, '#d8b048', -21.6);
	}
}

//a slot for the card, keys, and the light: red and blinking until the card is in it, then green
function paintReader(context, time, g) {
	const light = opened(g) ? '#48f068' : time % 1600 < 1100 ? '#ff4030' : '#701c18',
		fill = painter(context, onWall);

	fill(197, 130, 10, 16, '#18181c');
	fill(197, 130, 9, 15, '#50545c');
	fill(197, 130, 9, 1, '#888c94');
	fill(199, 132, 5, 2, light);
	for (let key = 0; key < 6; key++)
		fill(199 + key % 3 * 2, 136 + Math.floor(key / 3) * 2, 1, 1, '#c8ccd0');

	fill(198, 141, 7, 2, '#101014');
}

//falling leaves, the cat on the wall, and a curtain upstairs. Nobody is home, so nobody can have moved it.
function paintLife(context, time) {
	if (time % 13000 > 10800) {
		const fill = painter(context, onVilla);
		fill(204, 52, 3, 16, '#20222c');
		fill(207, 52, 1, 16, '#e0ccac');
		fill(203, 56, 5, 1, '#fcf8ec');
	}

	paintCat(context, time);
	for (let leaf = 0; leaf < 9; leaf++) {
		const fall = (time / (5200 + leaf * 430) + leaf * 0.37) % 1,
			x = [290, 40, 276, 300, 74, 284, 296, 18, 60][leaf] + Math.sin(time / 420 + leaf) * 5 - fall * 22;

		rect(context, Math.round(x), Math.round(40 + fall * (120 + leaf * 4)), Math.floor(time / 230 + leaf) % 2 + 1, 1,
			['#f0d060', '#d88c38', '#e8c040'][leaf % 3]);
	}
}

//it walks along the wall, sits down at the gate for a while, and walks back
function paintCat(context, time) {
	const fur = '#383438',
		turn = time % 24000,
		walks = turn < 9000 || turn > 13000 && turn < 22000,
		back = turn > 13000,
		[x, y] = onWall(-8 + 116 * (turn < 9000 ? turn / 9000 : turn < 13000 ? 1 : Math.max(0, 1 - (turn - 13000) / 9000)), 121, -3).map(Math.round),
		part = partPainter(context, back ? x + 14 : x, y, back ? -1 : 1);

	if (walks) {
		const step = Math.floor(time / 180) % 2;
		part(2, 7, 9, 4, fur);
		for (const [leg, shift] of [[2, step], [4, 1 - step], [8, step], [10, 1 - step]])
			part(leg + shift - 1, 3, 1, 3, fur);
		part(1, 11, 1, 5, fur);
		part(0, 12 + step, 1, 2, fur);
		part(10, 10, 4, 4, fur);
		part(10, 11, 1, 1, fur);
		part(13, 11, 1, 1, fur);
		part(12, 9, 1, 1, '#d8e060');
		return;
	}

	part(5, 7, 5, 7, fur);
	part(6, 11, 4, 4, fur);
	part(6, 12, 1, 1, fur);
	part(9, 12, 1, 1, fur);
	part(7, 9, 3, 1, time % 3000 > 200 ? '#d8e060' : fur);
	part(8, 9, 1, 1, fur);
	part(1 + Math.floor(time / 600) % 2, 1, 5, 1, fur);
}
