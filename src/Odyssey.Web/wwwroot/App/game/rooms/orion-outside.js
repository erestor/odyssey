import { getGlyph } from '../../engine/font.js';
import { blend, ellipse, fade, finish, glow, paintDots, polygon, rect, seeded, track } from '../../engine/paint.js';
import { sideExit } from '../brno.js';
import { area, lettering, paintDuskCloud, paintOn, paintShaded, paintShadows, partPainter, shadeOn, stepAside } from '../view.js';
import { prices } from './exchange.js';

//The two glass buildings stand along the street, which runs away to the right. Places are given from the left foot of the first one:
//how far along the street, how far back from it (less than 0 is out on the pavement) and how high up. The eye is 42 high.
const scaleAt = (along, back) => 264 / (264 + 0.246 * along + 0.969 * back),
	at = (along, back, up = 0) => {
		const scale = scaleAt(along, back);
		return [160 + (0.969 * along - 0.246 * back - 146) * scale, 116 + (42 - up) * scale];
	},
	front = (along, up) => at(along, 0, up),
	side = (back, up) => at(exchangeFrom, back, up),
	pane = 20.6, //the width of a pane of Orion's glass; the door takes the place of the fifth and the sixth
	orionEnd = 8 * pane,
	exchangeFrom = 205,
	exchangeEnd = 378,
	visitEvery = 32000,
	steel = '#d0d0cc';

//two single-storey glass buildings by Náměstí Republiky: Orion Systems and the stock exchange
export default {
	name: 'Orion Systems',
	music: 'prague',
	walkArea: [0, 173, 46, 172, 98, 162, 148, 161, 152, 165, 190, 163, 226, 161, 320, 158, 320, 199, 0, 199],
	scaling: { top: 158, topScale: 0.9, bottom: 199, bottomScale: 1.08 },
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		orion: { x: 117, y: 164, dir: 'S', sound: 'door' },
		exchange: { x: 266, y: 163, dir: 'S', sound: 'door' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'reflections',
			baseline: 1,
			draw: paintReflections
		},
		{
			id: 'orion',
			name: 'Orion Systems',
			...area(front, 4 * pane, 6 * pane, 0, 62),
			baseline: 2,
			draw: paintCamera,
			walkTo: { x: 117, y: 162, dir: 'N' },
			look: g => g.say('Orion Systems. They make simulators. The glass is so clean you can see they don\'t want visitors.'),
			exit: { room: 'orion', entry: 'door' }
		},
		{
			id: 'exchange',
			name: 'Stock exchange',
			...area(front, 270, 310, 0, 62),
			baseline: 2,
			draw: paintPrices,
			walkTo: { x: 266, y: 161, dir: 'N' },
			look: g => g.say('The stock exchange. People go in with money and come out with opinions.'),
			interact: g => g.flag('rippedPillow') ? g.goTo('exchange', 'door') : g.say('I have nothing to invest. Yet.')
		},
		{
			id: 'cleaner',
			baseline: 157,
			draw: paintCleaner
		},
		{
			id: 'visitors',
			baseline: 157,
			draw: paintVisitors
		},
		{
			id: 'broker',
			baseline: 157,
			draw: paintBroker
		}
	]
};

//a piece of the ground between two places along the street and two back from it
function onGround(context, from, to, near, far, color, ditherColor, amount) {
	polygon(context, [...at(from, near), ...at(to, near), ...at(to, far), ...at(from, far)], color, ditherColor, amount);
}

//The light: a clear autumn afternoon going to evening, with the sun low on the left behind the camera. It lights both fronts and the side
//of the exchange that is turned to it, its glare shows in the mirror glass of Orion, and the trees, the bench, the stand and the pole
//throw their shadows to the right across the pavement. The old town behind the roofs is hazy against the warm sky.
function paintBackground(context, width, height) {
	rect(context, 0, 60, width, 80, '#f0d0a8');
	blend(context, 0, 0, width, 62, ['#4a5c8c', '#6c80b0', '#a4a8c0', '#dcc0a8', '#f0d0a8'], 36);
	glow(context, 0, 58, 150, 60, '#f8e0b8', 0.6, 14);
	for (const [x, y, wide] of [[40, 16, 26], [62, 20, 18], [142, 10, 22], [292, 18, 26]])
		paintDuskCloud(context, x - wide, y, wide * 2, -60);

	paintOldTown(context);
	paintGround(context, width, height);
	paintExchange(context);
	paintOrion(context);
	paintThings(context, width, height);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.36, colors: 192 });
}

//the corners of an ellipse, as a flat list for paintShaded
function ellipseOutline(cx, cy, rx, ry) {
	return Array.from({ length: 32 }, (_, i) => [cx + Math.cos(i * Math.PI / 16) * rx, cy + Math.sin(i * Math.PI / 16) * ry]).flat();
}

//behind the low roofs: the black Powder Tower and the green dome of the Municipal House beside it, all of it lit from the left
//and paler for the haze in between
function paintOldTown(context) {
	for (const [x, y, wide, wall, roof] of [[0, 50, 24, '#e8c494', '#b86c50'], [150, 56, 30, '#dcbc9c', '#b06850'],
		[290, 46, 30, '#e0c8a4', '#b87058']]) {
		paintShaded(context, [x, y, x + wide, y, x + wide, y + 100, x, y + 100], [wall, '#b49c94'], 8, true);
		rect(context, x, y - 6, wide, 6, roof);
		rect(context, x, y - 6, wide, 1, '#e8a888');
		rect(context, x, y, wide, 2, fade('#4a3040', 0.18));
		rect(context, x, y - 6, 1, 106, fade('#fff0d0', 0.4));
		for (let window = x + 3; window < x + wide - 4; window += 7) {
			rect(context, window, y + 5, 3, 6, '#8088a4');
			rect(context, window + 2, y + 5, 1, 6, fade('#3a3450', 0.25));
		}
	}

	//the dome in its ribs, with the lantern on it, over the curved gable
	paintShaded(context, [218, 44, 290, 44, 290, 94, 218, 94], ['#f0d4a4', '#d4b890', '#ac9488'], 10, true);
	rect(context, 218, 42, 72, 3, '#f8ecc8');
	rect(context, 218, 45, 72, 1, fade('#4a3040', 0.2));
	for (let window = 222; window < 288; window += 9) {
		rect(context, window, 50, 5, 9, '#6a7494');
		rect(context, window + 3, 50, 2, 9, fade('#2a2840', 0.25));
		rect(context, window, 49, 5, 1, '#f8ecc8');
	}
	paintShaded(context, ellipseOutline(254, 44, 22, 23), ['#b8e0b8', '#80b89c', '#5c9884', '#3c6c64'], 14, true);
	for (const offset of [-14, -7, 0, 7, 14])
		track(context, [[254 + offset * 0.3, 22], [254 + offset * 0.8, 30], [254 + offset, 43]], fade('#24483c', 0.45), 1);

	ellipse(context, 241, 30, 3, 6, fade('#f0f8d8', 0.35));
	paintShaded(context, [251, 14, 258, 14, 258, 22, 251, 22], ['#f8e8b0', '#d8c890', '#a89c78'], 6, true);
	rect(context, 252, 16, 1, 5, '#6c7490');
	rect(context, 255, 16, 1, 5, '#5c6480');
	ellipse(context, 254.5, 14, 4, 3, '#6ca890');
	rect(context, 251, 13, 3, 1, '#b0dcb0');
	rect(context, 254, 7, 1, 5, '#e8c060');
	ellipse(context, 254, 44, 17, 9, '#f4e4c0');
	ellipse(context, 254, 45, 14, 7, '#a0a4b0');
	ellipse(context, 254, 46, 10, 4, '#c8a464');
	rect(context, 230, 44, 48, 3, '#f4e4c0');
	rect(context, 230, 47, 48, 1, fade('#4a3040', 0.2));

	//the tower: sooty Gothic stone, four turrets and the steep roof, their left faces in the sun
	paintShaded(context, [181, 30, 205, 30, 205, 100, 181, 100], ['#a8927a', '#7a6c62', '#4e4450'], 12, true);
	rect(context, 181, 30, 1, 70, fade('#f8d8a8', 0.5));
	paintShaded(context, [183, 30, 190, 4, 197, 4, 203, 30], ['#7c8498', '#545c74', '#363c52'], 10, true);
	track(context, [[183, 30], [190, 4]], fade('#f8d8a8', 0.45), 1);
	rect(context, 190, 3, 7, 1, '#e0b858');
	rect(context, 190, 0, 1, 3, '#e0b858');
	rect(context, 196, 0, 1, 3, '#c8a850');
	for (const [x, wall, roof] of [[178, '#9c8874', '#6a7288'], [203, '#4c4450', '#343a50']]) {
		rect(context, x, 24, 5, 14, wall);
		polygon(context, [x, 24, x + 2.5, 9, x + 5, 24], roof);
		rect(context, x, 24, 1, 14, fade('#f8d8a8', 0.35));
	}
	for (const y of [30, 50]) {
		rect(context, 180, y, 26, 2, '#a89478');
		rect(context, 180, y, 13, 1, '#d8bc94');
		rect(context, 181, y + 2, 24, 1, fade('#1c1424', 0.3));
	}
	rect(context, 190, 36, 6, 11, '#2a2632');
	polygon(context, [190, 36, 193, 32, 196, 36], '#2a2632');
	for (const x of [184, 200])
		rect(context, x, 36, 2, 9, x < 190 ? '#b09a7c' : '#6c6058');

	ellipse(context, 193, 58, 3, 3, '#e8cc78');
	rect(context, 192, 56, 1, 2, '#fff0b0');
}

//pale slabs up to the kerb, and the asphalt of the street with its white line, darker nearer the camera
function paintGround(context, width, height) {
	const random = seeded(53),
		slabs = ['#dccdb4', '#d4c6ae', '#cdbfa8'];

	blend(context, 0, 138, width, height - 138, ['#7c7680', '#625e6c', '#46434f'], 16);
	for (let patch = 0; patch < 900; patch++) {
		const x = Math.floor(random() * width),
			y = Math.floor(156 + random() * 44);

		if (patch % 3 === 0)
			rect(context, x, y, 2, 1, fade(patch % 2 ? '#e0ccb0' : '#1a1828', 0.2));
	}

	for (let along = -30; along < 500; along += 44)
		onGround(context, along, along + 24, -122, -119, '#d8d0c0');

	onGround(context, -40, 520, -84, -82, '#34303e');
	onGround(context, -40, 520, -82, 220, '#b0a494');
	onGround(context, -40, 520, -82, -80, '#e4d8c0');
	for (let back = -74; back < 60; back += 13) {
		for (let along = -40; along < 440; along += 20)
			onGround(context, along + 0.8, along + 20, back + 0.8, back + 13, slabs[Math.floor(random() * 3)]);
	}
	glow(context, 30, 166, 170, 26, '#f8e4b8', 0.35, 14);

	//a drain at the kerb, and a puddle of sky that the window cleaner left
	onGround(context, 90, 108, -92, -84, '#2a2832');
	for (let along = 92; along < 108; along += 4)
		onGround(context, along, along + 1.5, -91, -85, '#6c6870');

	const [x, y] = at(36, -22).map(Math.round);
	ellipse(context, x, y, 11, 2, '#a8acc4');
	ellipse(context, x - 2, y, 6, 1, '#f0dcc0');
}

//mirror glass in thin frames: the sky and the low sun in its upper half, and through the lower one a little of the people
//who want no visitors
function paintOrion(context) {
	shadeOn(context, front, 0, orionEnd, 0, 62, ['#1c2638', '#2a3c54', '#3a526a'], 12);
	shadeOn(context, front, 0, orionEnd, 62, 100, ['#5068a0', '#7c8cb8', '#bcb4bc', '#ecc8a4'], 16);
	glow(context, ...front(26, 84), 46, 20, '#fff0d0', 0.8, 14);
	shadeOn(context, front, 0, orionEnd, 0, 6, ['#d0c4b0', '#a89c8c'], 4);

	//the houses across the street, mirrored in the glass: their fronts in shade, only the roofs catch the sun
	const random = seeded(11);
	for (let along = 0; along < orionEnd; along += 15) {
		const to = Math.min(orionEnd, along + 15),
			top = 67 + random() * 9;

		paintOn(context, front, along, to, 62, top, random() < 0.5 ? '#4e5a78' : '#586282');
		paintOn(context, front, along, to, top - 1, top, fade('#f8c898', 0.45));
	}

	for (let index = 0; index < 8; index++) {
		const start = index * pane;
		if (index === 4 || index === 5)
			continue;

		if (index === 0 || index === 2) {
			for (let up = index ? 27 : 9; up < 60; up += 3)
				paintOn(context, front, start + 1, start + pane, up, up + 1.6, '#a8b4bc');
		}
		else if (index !== 6) {
			//a monitor with a horizon on it, and the back of a programmer's head
			paintOn(context, front, start + 2, start + pane - 1, 8, 24, '#3c4a5a');
			paintOn(context, front, start + 4, start + 17, 24, 38, '#b8b2a0');
			paintOn(context, front, start + 5.5, start + 15.5, 26, 36.5, '#48a0e0');
			paintOn(context, front, start + 5.5, start + 15.5, 26, 30, '#58a048');
			paintOn(context, front, start + 1, start + 20, 38, 52, '#5890b840');
		}
		//a streak of light across the glass
		polygon(context, [...front(start + 3, 60), ...front(start + 7, 60), ...front(start + 17, 8), ...front(start + 13, 8)], '#fff0d81c');
	}

	//the poster of Strike Captain: a jet climbing out of an orange sky
	const poster = 6 * pane;
	paintOn(context, front, poster + 7, poster + 19.5, 16, 58, '#f0e8d8');
	shadeOn(context, front, poster + 8, poster + 18.5, 18, 56.5, ['#3a4880', '#d06048', '#f8c050'], 10);
	paintOn(context, front, poster + 8, poster + 18.5, 18, 25, '#283c64');
	paintOn(context, front, poster + 9, poster + 17.5, 51, 54, '#a02828');
	const [x, y] = front(poster + 8.5, 46).map(Math.round);
	paintDots(context, ['......##', '.....##.', '##..###.', '.######.', '..####..', '.######.', '##..###.', '#....##.', 'o.....#.'], x, y,
		{ '#': '#28303c', o: '#ffffff' });

	//the glass doors with their handles and the sign that says no to everybody
	const door = 4 * pane;
	shadeOn(context, front, door, door + 2 * pane, 2, 62, ['#6c8cac', '#4a6c8c', '#36506c'], 10);
	polygon(context, [...front(door + 5, 60), ...front(door + 11, 60), ...front(door + 18, 8), ...front(door + 12, 8)], '#fff0d838');
	paintOn(context, front, door + pane - 5, door + pane - 3.5, 22, 38, '#f8f4ec');
	paintOn(context, front, door + pane + 3.5, door + pane + 5, 22, 38, '#f8f4ec');
	paintOn(context, front, door + pane - 3.5, door + pane - 2.5, 22, 38, fade('#141828', 0.4));
	paintOn(context, front, door + pane + 5, door + pane + 6, 22, 38, fade('#141828', 0.4));
	const [signX, signY] = front(door + 1.55 * pane, 44).map(Math.round);
	ellipse(context, signX, signY, 6, 6, '#d03030');
	ellipse(context, signX, signY, 4, 4, '#f8f8f4');
	rect(context, signX - 1, signY - 3, 2, 2, '#282830');
	rect(context, signX - 1, signY - 1, 2, 4, '#282830');
	for (let step = -4; step < 5; step++)
		rect(context, signX + step, signY + step, 1, 1, '#d03030');

	paintOn(context, front, door - 3, door + 2 * pane + 3, 0, 3, '#8c8890');
	paintOn(context, front, door - 3, door + 2 * pane + 3, 2.4, 3, '#d8d0c4');
	paintFrames(context);
	shadeOn(context, front, -2, orionEnd + 2, 99, 106, ['#fff4e0', '#e8dcc8', '#c4bcb4'], 6);
	paintOn(context, front, -2, orionEnd + 2, 97, 99.5, fade('#1c1830', 0.35));

	//the intercom beside the door
	paintOn(context, front, door + 2 * pane + 1, door + 2 * pane + 6, 30, 46, '#e4e0d8');
	paintOn(context, front, door + 2 * pane + 4.5, door + 2 * pane + 6, 30, 46, '#b0aca8');
	paintOn(context, front, door + 2 * pane + 2, door + 2 * pane + 5, 38, 44, '#3c444c');
	paintOn(context, front, door + 2 * pane + 2, door + 2 * pane + 5, 32, 35, '#e04040');

	//the name on the roof, after the three stars of Orion's belt
	for (const along of [14, 60, 106, 152]) {
		paintOn(context, front, along, along + 2, 106, 112, '#6c7480');
		paintOn(context, front, along, along + 0.8, 106, 112, '#c8c0b4');
	}

	shadeOn(context, front, 4, 160, 109, 131, ['#304078', '#1e2a5c', '#131a42'], 14, true);
	paintOn(context, front, 4, 160, 130, 131, '#a8b4d8');
	paintOn(context, front, 4, 5, 109, 131, '#6c7cb0');
	for (const [along, up] of [[10, 115], [18, 119.5], [26, 124]]) {
		const [starX, starY] = front(along, up).map(Math.round);
		glow(context, starX + 0.5, starY + 0.5, 5, 5, '#f8e890', 0.5, 10);
		rect(context, starX - 2, starY, 5, 1, '#f8e890');
		rect(context, starX, starY - 2, 1, 5, '#f8e890');
		rect(context, starX - 1, starY - 1, 3, 3, '#fffce0');
	}
	const [nameX, nameY] = front(34, 127.5).map(Math.round);
	lettering(context, 'ORION', nameX + 1, nameY + 1 - (nameX + 1) * 0.07, '#0c1230', 0.07, 2);
	lettering(context, 'ORION', nameX, nameY - nameX * 0.07, '#f0c840', 0.07, 2);
	const [restX, restY] = front(105, 124).map(Math.round);
	lettering(context, 'SYSTEMS', restX, restY - restX * 0.07, '#f0ece4', 0.07);
}

//the steel between the panes, painted again over the clouds that pass in the glass
function paintFrames(context) {
	for (let index = 0; index <= 8; index++) {
		paintOn(context, front, index * pane - 0.6, index * pane + 0.8, index === 5 ? 2 : 6, 100, steel);
		paintOn(context, front, index * pane + 0.8, index * pane + 1.6, index === 5 ? 2 : 6, 100, '#1c203040');
	}

	paintOn(context, front, 0, orionEnd, 61, 63, steel);
	paintOn(context, front, 0, orionEnd, 60, 61, '#1c203040');
	paintOn(context, front, 0, orionEnd, 80, 81.2, '#b0b4c0');
}

//the stock exchange: as much glass, but with columns, steps and brass, to look like old money
function paintExchange(context) {
	const stone = ['#f8ecd0', '#e4d4b4', '#b8a88c'],
		shade = fade('#5c4c3c', 0.35),
		gold = '#e8c050';

	//its side along the alley, turned to the sun: the glass mirrors the bright sky behind the camera
	shadeOn(context, side, 0, 220, 0, 100, ['#8890b0', '#b4acb8', '#e0c8ac'], 12, true);
	for (let back = 0; back < 220; back += 44) {
		shadeOn(context, side, back, back + 5, 0, 100, ['#c8b494', '#f0dcb8'], 4, true);
		paintOn(context, side, back + 5, back + 7, 0, 100, fade('#2a2234', 0.2));
	}

	shadeOn(context, side, 0, 220, 94, 116, ['#d8c4a4', '#f0dcb8'], 8, true);
	paintOn(context, side, 0, 220, 92, 94, fade('#2a2234', 0.25));
	shadeOn(context, side, 0, 220, 0, 8, ['#a8987c', '#c8b494'], 6, true);

	//the front: the hall in the dusk behind the lower glass, and the sky in the upper one
	shadeOn(context, front, exchangeFrom, exchangeEnd, 0, 48, ['#1e2a3c', '#2c3e56', '#384e68'], 10);
	shadeOn(context, front, exchangeFrom, exchangeEnd, 48, 92, ['#5870a4', '#8c98bc', '#c8bcb8'], 12);
	for (let along = exchangeFrom + 16; along < exchangeEnd; along += 13)
		paintOn(context, front, along, along + 1, 6, 92, '#d4b058');

	paintOn(context, front, exchangeFrom, exchangeEnd, 46, 48, '#d4b058');
	paintOn(context, front, exchangeFrom, exchangeEnd, 47.4, 48, '#f8e0a0');

	//the doors: brass, with long panes, lit from the left
	paintOn(context, front, 267, 313, 0, 66, '#7c5c24');
	for (const along of [270, 291]) {
		shadeOn(context, front, along, along + 19, 3, 63, ['#ecc464', '#c49840', '#9c7430'], 10, true);
		shadeOn(context, front, along + 4, along + 15, 24, 58, ['#6c88a4', '#465e78', '#34485c'], 8);
		paintOn(context, front, along + 4, along + 15, 56.5, 58, fade('#1c1408', 0.4));
		paintOn(context, front, along + 4, along + 15, 7, 19, '#a47c30');
		paintOn(context, front, along + 4, along + 15, 18, 19, fade('#fff0b0', 0.4));
	}
	paintOn(context, front, 286, 287.5, 24, 38, '#f8e8a0');
	paintOn(context, front, 293, 294.5, 24, 38, '#f8e8a0');

	//the columns, round, with the light on their left, each throwing a strip of shadow on the glass to its right
	for (const along of [206, 251, 318, 364]) {
		shadeOn(context, front, along, along + 13, 5, 94, stone, 8, true);
		paintOn(context, front, along + 13, Math.min(exchangeEnd, along + 17), 5, 88, fade('#141024', 0.3));
		for (const groove of [3, 6.5, 10])
			paintOn(context, front, along + groove, along + groove + 1.2, 10, 88, shade);

		shadeOn(context, front, along - 2, along + 15, 88, 94, ['#fff4dc', '#e8d8b8'], 4, true);
		paintOn(context, front, along - 2, along + 15, 86.5, 88, fade('#3a2c28', 0.25));
		shadeOn(context, front, along - 2, along + 15, 3, 10, ['#e0d0b0', '#b0a084'], 4, true);
	}
	shadeOn(context, front, exchangeFrom - 2, exchangeEnd + 4, 94, 116, ['#f8ecd0', '#e8d8b8', '#c8b898'], 10);
	shadeOn(context, front, exchangeFrom - 4, exchangeEnd + 4, 114, 119, ['#fff8e4', '#ece0c4'], 4);
	paintOn(context, front, exchangeFrom - 2, exchangeEnd + 4, 93, 95, fade('#2a2030', 0.35));
	const [x, y] = front(258, 112.5).map(Math.round);
	lettering(context, 'BURZA', x + 1, y + 1 - x * 0.056, '#8c7050', 0.056, 2);
	lettering(context, 'BURZA', x, y - x * 0.056, gold, 0.056, 2);

	//two broad steps, their treads in the sun and their risers a little less
	for (const [from, to, out, up] of [[258, 322, 12, 3], [262, 318, 6, 5]]) {
		polygon(context, [...at(from, 0, up), ...at(to, 0, up), ...at(to, -out, up), ...at(from, -out, up)], '#f4e8d0');
		polygon(context, [...at(from, -out, up), ...at(to, -out, up), ...at(to, -out, up - 3), ...at(from, -out, up - 3)], '#c4b498');
		polygon(context, [...at(from, -out, up), ...at(to, -out, up), ...at(to, -out, up - 0.6), ...at(from, -out, up - 0.6)], '#fff8e8');
	}
	paintOn(context, front, 222, 356, 70, 84, '#141418');
	paintOn(context, front, 222, 356, 69, 70, '#3a3028');
}

//the outline that the sun throws on the ground from something as wide as given and as tall, standing with its middle foot at x, y
function shadowOf(x, y, wide, tall) {
	const reach = tall * 0.75,
		rise = tall * 0.12;

	return [x - wide / 2, y, x + wide / 2, y, x + wide / 2 + reach, y - rise, x - wide / 2 + reach, y - rise];
}

//what stands on the pavement: trees in concrete tubs, a bench, a stand with newspapers and the sign of the metro,
//all of them throwing their shadows to the right
function paintThings(context, width, height) {
	const random = seeded(31),
		trees = [[24, -62], [182, -42]].map(([along, back]) => at(along, back).map(Math.round)),
		benchFeet = [138, 164].map(along => at(along, -38).map(Math.round)),
		[standX, standY] = at(345, -14).map(Math.round),
		[poleX, foot] = at(232, -30).map(Math.round),
		poleY = foot + 16;

	paintShadows(context, width, height, [
		...trees.flatMap(([x, y]) => [shadowOf(x, y, 18, 14), shadowOf(x, y, 2, 48), ellipseOutline(x + 40, y - 7, 11, 3)]),
		[...benchFeet[0], ...benchFeet[1], benchFeet[1][0] + 14, benchFeet[1][1] - 3, benchFeet[0][0] + 14, benchFeet[0][1] - 3],
		shadowOf(standX, standY, 14, 30),
		shadowOf(poleX + 1, foot, 2, 60),
		ellipseOutline(poleX + 46, foot - 8, 6, 2)
	], '#2a2440', 0.42);

	//the trees, turning yellow: the leaves on the left lit, those on the right in their own shade
	for (const [x, y] of trees) {
		rect(context, x - 1, y - 48, 2, 36, '#5c4434');
		rect(context, x - 1, y - 48, 1, 36, '#a8845c');
		track(context, [[x, y - 34], [x - 6, y - 46]], '#6c5440', 1);
		track(context, [[x, y - 38], [x + 6, y - 50]], '#5c4434', 1);
		for (let leaf = 0; leaf < 120; leaf++) {
			const angle = random() * 6.3,
				out = Math.sqrt(random()),
				across = Math.cos(angle) * out - Math.sin(angle) * out * 0.4,
				light = across < -0.25 ? 0 : across < 0.35 ? 1 : 2;

			rect(context, Math.round(x + Math.cos(angle) * out * 12), Math.round(y - 54 + Math.sin(angle) * out * 14), 2, 2,
				[['#e8d070', '#c8c058', '#f0b050'], ['#98a848', '#b0a040', '#d08a38'], ['#4c6030', '#5c5a2c', '#8c5a2c']][light][leaf % 3]);
		}
		paintShaded(context, [x - 10, y - 13, x + 10, y - 13, x + 8, y, x - 8, y], ['#e8e0d0', '#c4bcae', '#8c8478'], 8, true);
		rect(context, x - 11, y - 14, 22, 3, '#e0d8c8');
		rect(context, x - 11, y - 14, 8, 1, '#fff4e0');
		rect(context, x - 9, y - 14, 18, 1, '#5c4834');
	}

	//the bench
	for (const [x, y] of benchFeet) {
		rect(context, x, y - 20, 2, 20, '#34383c');
		rect(context, x, y - 20, 1, 20, '#7c8088');
	}
	for (const up of [9, 14, 18]) {
		const [x1, y1] = at(134, -38, up),
			[x2, y2] = at(168, -38, up);

		polygon(context, [x1, y1, x2, y2, x2, y2 + 2.5, x1, y1 + 2.5], up === 9 ? '#e0a060' : '#b87c3c');
		polygon(context, [x1, y1 + 1.8, x2, y2 + 1.8, x2, y2 + 2.5, x1, y1 + 2.5], fade('#3a1c10', 0.4));
	}

	//the newspapers: one for money, one for scandal
	const [x, y] = [standX, standY];
	paintShaded(context, [x - 7, y - 30, x + 7, y - 30, x + 7, y, x - 7, y], ['#4a84c4', '#3062a0', '#204480'], 8, true);
	rect(context, x - 7, y - 30, 14, 4, '#f8f0d8');
	rect(context, x - 7, y - 26, 14, 1, fade('#101830', 0.35));
	for (const [left, up, color] of [[-6, 24, '#f8d8c0'], [1, 24, '#f4f4ec'], [-6, 14, '#f4f4ec'], [1, 14, '#f8e060']]) {
		rect(context, x + left, y - up, 5, 8, color);
		rect(context, x + left + 1, y - up + 1, 3, 1, '#383840');
		rect(context, x + left + 1, y - up + 3, 2, 3, '#888890');
	}

	//the metro: the arrow with its letter, on a pole
	rect(context, poleX, poleY - 60, 2, 44, '#8c949c');
	rect(context, poleX, poleY - 60, 1, 44, '#e0dcd4');
	rect(context, poleX - 6, poleY - 72, 14, 14, '#f8f4ec');
	rect(context, poleX - 5, poleY - 71, 12, 12, '#289048');
	rect(context, poleX + 7, poleY - 72, 1, 14, '#b0aca8');
	polygon(context, [poleX - 4, poleY - 70, poleX + 6, poleY - 70, poleX + 1, poleY - 60], '#f4f4f4');
	rect(context, poleX - 1, poleY - 69, 1, 4, '#289048');
	rect(context, poleX, poleY - 68, 1, 1, '#289048');
	rect(context, poleX + 1, poleY - 67, 1, 1, '#289048');
	rect(context, poleX + 2, poleY - 68, 1, 1, '#289048');
	rect(context, poleX + 3, poleY - 69, 1, 4, '#289048');
}

//clouds drifting through the upper half of Orion's glass, and the screens behind the lower one
function paintReflections(context, time) {
	for (const [offset, up, wide, tall] of [[0, 84, 44, 8], [90, 72, 34, 6], [150, 90, 26, 5]]) {
		const start = (time / 160 + offset) % 230 - 50;
		for (const [inset, low, high] of [[0, 0, 0.5], [0.15, 0.5, 0.8], [0.35, 0.8, 1]]) {
			const from = Math.max(0, start + wide * inset),
				to = Math.min(orionEnd, start + wide * (1 - inset * 0.8));

			if (to > from)
				paintOn(context, front, from, to, up + tall * low, up + tall * high, '#f4ece4');
		}
	}
	for (const [index, start] of [pane, 3 * pane, 7 * pane].entries()) {
		const tilt = Math.sin(time / 900 + index * 2) * 3;
		paintOn(context, front, start + 5.5, start + 15.5, 26, 36.5, '#48a0e0');
		polygon(context, [...front(start + 5.5, 26), ...front(start + 15.5, 26), ...front(start + 15.5, 31 - tilt),
			...front(start + 5.5, 31 + tilt)], '#58a048');
		paintOn(context, front, start + 10, start + 11.2, 30, 33, '#f8f8a0');
	}
	paintFrames(context);
}

//the camera over Orion's door, which never takes its eye off Marinel
function paintCamera(context, time, g) {
	const [x, y] = front(5 * pane, 71).map(Math.round),
		turn = Math.max(-1, Math.min(1, ((g.player?.x ?? 160) - x) / 45));

	rect(context, x - 1, y - 5, 3, 4, '#5c6470');
	for (const [grown, color] of [[1, '#283038'], [0, '#e8ecf0']])
		polygon(context, [x - 4 - turn * 2 - grown, y - 3 - grown, x + 4 - turn * 2 + grown, y - 3 - grown, x + 4 + turn * 3 + grown, y + 4 + grown,
			x - 3 + turn * 3 - grown, y + 4 + grown], color);

	rect(context, Math.round(x - 1 + turn * 5), y + 2, 3, 3, '#181820');
	rect(context, Math.round(x + turn * 5), y + 3, 1, 1, '#88c8f8');
	if (time % 1600 < 800)
		rect(context, Math.round(x - turn * 3), y - 1, 1, 1, '#ff3030');
}

//the prices of the day running over the door of the exchange
function paintPrices(context, time, g) {
	const [left] = front(224, 0),
		[right] = front(354, 0),
		letterWidth = ch => ch === ' ' ? 4 : getGlyph(ch).width + 1,
		board = prices(g).map(({ name, price, up }) => ({ text: `${name.toUpperCase()} ${price}`, up })),
		long = board.reduce((sum, { text }) => sum + [...text].reduce((wide, ch) => wide + letterWidth(ch), 0) + 22, 0),
		run = Math.floor(time / 45),
		dot = (x, row, color) => {
			if (x >= left && x < right)
				rect(context, x, Math.round(front(224, 82)[1] + row + (x - left) * 0.034), 1, 1, color);
		};

	for (let round = Math.max(0, Math.floor((run - (right - left)) / long)); round <= Math.floor(run / long); round++) {
		let x = Math.round(right) - run + round * long;
		for (const { text, up } of board) {
			for (const ch of text) {
				if (ch !== ' ') {
					for (const [column, row] of getGlyph(ch).pixels)
						dot(x + column, row, '#f8b030');
				}
				x += letterWidth(ch);
			}
			for (let row = 0; row < 4; row++) {
				for (let column = -row; column <= row; column++)
					dot(x + 6 + column, up ? row + 2 : 5 - row, up ? '#50e060' : '#f05040');
			}
			x += 22;
		}
	}
}

//Somebody seen from the side, with his feet at the given place. He has a dir (1 or -1), colours for his coat, legs and hair,
//a step (0 or 1, or null when he stands), how far aside he steps on the screen, and pieces of his own, painted last in the same measures.
function paintSomebody(context, along, back, { dir, coat, legs = '#2c3040', hair, step = null, aside = 0 }, pieces = []) {
	const [x, y] = at(along, back, -aside / scaleAt(along, back)).map(Math.round),
		size = scaleAt(along, back) * 0.96,
		stride = step === null ? 0 : step * 2 - 1,
		piece = partPainter(context, x, y, dir, size, true);

	[
		[-3 - stride * 2, 21, 4, 20, legs],
		[0 + stride * 2, 21, 4, 20, legs],
		[-3 - stride * 2, 2, 6, 2, '#1c1818'],
		[0 + stride * 2, 2, 6, 2, '#1c1818'],
		[-4, 37, 9, 18, coat],
		[-4, 37, 2, 18, '#00000028'],
		[-3, 47, 7, 10, '#e0b090'],
		[4, 43, 1, 2, '#e0b090'],
		[-4, 48, 7, 3, hair],
		[-4, 46, 3, 6, hair],
		[2, 44, 1, 2, '#202028'],
		...pieces
	].forEach(part => piece(...part));
}

//the window cleaner, who finds a spot to wipe on every pane, though there has not been one since Monday
function paintCleaner(context, time) {
	const round = Math.floor(time / 6000) % 6,
		index = round < 3 ? round : 5 - round,
		part = time % 6000,
		walks = part < 700,
		along = 12 + index * pane + (walks && round % 3 ? (part / 700 - 1) * pane * (round < 3 ? 1 : -1) : 0),
		reach = walks ? 0 : Math.round(Math.abs(part % 1400 / 700 - 1) * 16),
		[x, y] = front(along + 4, 64 - reach).map(Math.round),
		[bucketX, bucketY] = at(along - 12, -10).map(Math.round);

	if (!walks) {
		//the wet stripe he leaves, and the squeegee
		paintOn(context, front, along - 2, along + 11, 64 - reach, 66, '#e4f4fc70');
		rect(context, x - 6, y, 13, 2, '#282c34');
	}
	paintSomebody(context, along, -6, { dir: 1, coat: '#e08830', legs: '#3c5c8c', hair: '#c03830', step: walks ? Math.floor(time / 180) % 2 : null },
		walks ? [[-1, 35, 3, 13, '#c87420']] : [[1, 37, 5, 4, '#c87420'], [4, 41 - reach / 4, 3, 6, '#c87420'], [4, 46 - reach / 4, 3, 5, '#e0b090']]);

	if (!walks)
		rect(context, x, y + 2, 1, 5, '#a0a4a8');

	rect(context, bucketX - 4, bucketY - 8, 8, 8, '#3878c0');
	rect(context, bucketX - 4, bucketY - 8, 8, 2, '#e8f4fc');
}

//a broker who walks up and down with a telephone as big as a brick, and stops when the news is bad
function paintBroker(context, time, g) {
	const round = time % 22000,
		out = round < 11000,
		part = round % 11000,
		walks = part < 7000,
		way = Math.min(1, part / 7000),
		shouts = !walks && part % 900 < 500,
		along = out ? 216 + way * 84 : 300 - way * 84,
		aside = stepAside('broker', g, ...at(along, -54).map(Math.round));

	paintSomebody(context, along, -54,
		{ aside, dir: out ? 1 : -1, coat: '#34446c', legs: '#283454', hair: '#3c2c20', step: walks ? Math.floor(time / 210) % 2 : null }, [
			[3, 37, 2, 4, '#f4f4f4'],
			[4, 36, 1, 8, '#c83030'],
			[-2, 41, 3, 7, '#283454'],
			[-2, 46, 4, 4, '#e0b090'],
			[-1, 50, 3, 9, '#181c20'],
			[0, 55, 1, 5, '#181c20'],
			...shouts ? [[4, 41, 2, 2, '#802020'], [4, 34, 9, 3, '#34446c'], [12, 37, 3, 4, '#e0b090']] : [[walks ? 1 : 2, 33, 3, 10, '#283454']]
		]);
}

//One man goes into the exchange with his briefcase. Later two come out, and they do not agree about what happened in there.
function paintVisitors(context, time) {
	const round = time % visitEvery,
		step = Math.floor(time / 200) % 2,
		entering = round / 5000,
		leaving = (round - 15000) / 9000,
		open = entering > 0.86 && entering < 1.2 || leaving > -0.08 && leaving < 0.12;

	if (open)
		paintOn(context, front, 270, 289, 3, 63, '#2c2420');

	if (entering < 1)
		paintSomebody(context, 400 - 120 * entering, -14, { dir: -1, coat: '#8c8474', legs: '#4c4840', hair: '#8c8c90', step },
			[[-1, 35, 3, 14, '#7c7464'], [-5, 22, 11, 8, '#5c3820'], [-1, 23, 3, 1, '#d8b050']]);

	if (leaving < 0 || leaving > 1)
		return;

	for (const [index, [coat, hair]] of [['#6c3440', '#d8c070'], ['#3c5c50', '#2c2420']].entries()) {
		const argues = Math.floor(time / 700) % 2 === index,
			turns = index === 0 && argues && leaving > 0.15;

		paintSomebody(context, 280 + leaving * 130 - index * 17, -20 - index * 4, { dir: turns ? -1 : 1, coat, legs: '#2c2c38', hair, step },
			argues ? [[3, 37, 8, 3, coat], [10, 40 + step, 3, 4, '#e0b090'], [4, 41, 1, 2, '#802020']]
				: [[-1, 35, 3, 13, coat], [-4, 21, 9, 7, '#2c2420']]);
	}
}
