import { blend, ellipse, fade, finish, glow, paintDots, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { paintLegend, pointAt } from '../maps.js';
import { lettering, oval, paintInFront, paintShaded, paintShadows } from '../view.js';

//the lamp over the map shines from the upper left; the shadows on the paper are of this ink
const ink = '#2a2418';

//the ways people walk along: the two avenues, the one from the gate, and the paths to the doors of the pavilions
const routes = [
		[[0, 104], [132, 104], [320, 104]],
		[[132, 18], [132, 104], [132, 174]],
		[[276, 176], [276, 104], [132, 104]],
		[[276, 176], [276, 104], [191, 104], [191, 88]],
		[[132, 104], [64, 104], [64, 84]],
		[[276, 176], [276, 170], [196, 170], [196, 164]],
		[[132, 141], [116, 142], [80, 140], [14, 140]]
	],
	//everybody has a route, a place on it to start from, a speed, how far off its middle they keep, and a coat
	crowd = (random => Array.from({ length: 90 }, (_, index) => ({
		route: routes[index % routes.length],
		start: random(),
		speed: (0.4 + random() * 0.6) / 24000,
		x: Math.round(random() * 8 - 4),
		y: Math.round(random() * 6 - 3),
		coat: ['#a03030', '#304880', '#3a3a3a', '#d0c8b0', '#4a6a3a', '#b08030', '#6a4070'][Math.floor(random() * 7)]
	})))(seeded(31)),
	flags = [[20, 92], [40, 92], [88, 92], [108, 92], [164, 94], [222, 94], [246, 94], [302, 94], [250, 158], [306, 158]],
	signs = [{ color: '#c02020' }, { color: '#3060c0' }, { color: '#2a9a3a' }];

//the pavilions with their signs in the background, which are greyed out once Marinel needs nothing more there
const sigma = [oval(64, 55, 37, 30, 24), oval(64, 56, 47, 16, 24), [18, 56, 111, 56, 111, 69, 18, 69], oval(64, 68, 47, 17, 24), [60, 23, 69, 23, 69, 27, 60, 27],
		oval(64, 18, 9, 9)],
	pavilionA = [arch(191, 89, 24, 49), [191, 40, 271, 24, 285, 40, 295, 72, 210, 89, 191, 89], oval(191, 33, 9, 9)],
	pavilionB = [[151, 141, 155, 124, 160, 126, 240, 124, 240, 164, 151, 164], oval(162, 121, 9, 9)];

//the map of Invex: pavilions Sigma, A and B. Entrance is free for "the press".
export default {
	name: 'rooms.invexMap',
	music: 'invex',
	map: true,
	background: paintBackground,
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('invexMap.pressITellGirl'); //"Press," I tell the girl at the gate. She waves me through. Macrospore is press now.
	},
	objects: [
		{
			id: 'life',
			baseline: 1000,
			draw: paintLife
		},
		...pavilion('sigma', 'invexMap.pavilionSigma', 'invexMap.whatIsInSigma', [18, 20, 92, 68], 'invexMap.scoreMagazineStandAndExhibition', //The Score magazine stand and an exhibition on the history of computers.
			{ room: 'invexScore', entry: 'map' }, sigma, g => g.flag('knowsIrena')),
		...pavilion('a', 'invexMap.pavilion', 'invexMap.whatIsInA', [168, 20, 126, 70], 'invexMap.virtualRealityAndSiliconGraphics', //Virtual reality and Silicon Graphics.
			{ room: 'invexVr', entry: 'map' }, pavilionA, g => g.flag('copiedRender')),
		...pavilion('b', 'invexMap.pavilionB', 'invexMap.whatIsInB', [150, 120, 92, 46], 'invexMap.escomWithPrizeDraw', //ESCOM, with a prize draw.
			{ room: 'invexEscom', entry: 'map' }, pavilionB, g => g.flag('wonComputer')),
		{
			id: 'brno',
			name: 'invexMap.brno',
			x: 250,
			y: 150,
			width: 54,
			height: 38,
			exit: { room: 'brnoMap' }
		}
	]
};

//A pavilion takes up a rectangle of the map: left, top, width, height. Its picture is cut out of the background by the shapes, which
//takes the whole map, so it is an object of its own.
function pavilion(id, name, label, [x, y, width, height], description, exit, shapes, done) {
	return [
		{
			id,
			name,
			label,
			x,
			y,
			width,
			height,
			done,
			look: g => g.say(description),
			exit
		},
		{
			id: `${id}Picture`,
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			done,
			picture: (context, wide, tall) => paintInFront(context, wide, tall, shapes, paintBackground)
		}
	];
}

//The grounds drawn on paper under a lamp at the upper left: the light falls off towards the lower right corner, and whatever
//stands up casts its shadow away from the lamp, all of them in one layer
function paintBackground(context, width, height) {
	paintGrounds(context, width, height);
	paintShadows(context, width, height, [
		oval(72, 70, 48, 17, 24), oval(76, 62, 40, 16, 24), [150, 94, 158, 92, 184, 98, 174, 102],
		[178, 88, 296, 70, 302, 78, 216, 93], [154, 164, 242, 164, 248, 162, 248, 138, 240, 134],
		[113, 120, 116, 123, 116, 142, 95, 142, 93, 140, 113, 140],
		[306, 152, 309, 155, 309, 185, 306, 182], [254, 152, 256, 154, 256, 182, 254, 182],
		...[[14, 124], [38, 122], [62, 125], [14, 142], [84, 144]].map(([x, y]) =>
			[x + 2, y + 12, x + 20, y + 12, x + 23, y + 15, x + 5, y + 15]),
		...[[40, 142], [62, 143]].map(([x, y]) => [x + 13, y + 2, x + 15, y + 4, x + 15, y + 12, x + 2, y + 12, x, y + 10, x + 13, y + 10]),
		...[80, 88, 96, 112].map(x => [x + 6, 162, x + 8, 164, x + 8, 178, x + 1, 178, x, 177, x + 6, 177])
	], ink, 0.3);

	paintSigma(context);
	paintTower(context);
	paintPavilionA(context);
	paintPavilionB(context);
	paintFountain(context);
	paintFair(context);
	paintGate(context, width);

	//the pool of light of the lamp, and the corner it does not reach
	glow(context, 70, 40, 240, 160, '#fff2cc', 0.35, 16);
	glow(context, 320, 200, 210, 140, '#3a3020', 0.35, 16);

	//the letters of the pavilions, and the legend
	paintSign(context, 64, 18, '', signs[0].color);
	paintSign(context, 191, 33, 'A', signs[1].color);
	paintSign(context, 162, 121, 'B', signs[2].color);
	paintLegend(context, 6, 158, 'INVEX 1994', signs, ' AB');
	paintLetterSigma(context, 20, 171, '#3a2a1c');
	finish(context, width, height, { light: '#f8e4b8', shade: '#2a2638', tone: 0.15, vignette: 0.38, colors: 192 });
}

//the lawns under the wooded hill, the avenues with their trees, flower beds and benches, and the street outside the fence
function paintGrounds(context, width, height) {
	const random = seeded(8);

	blend(context, 0, 0, width, height, ['#a8bc7c', '#9aae72', '#8a9e66', '#7c8e5c'], 32);
	speckle(context, 0, 20, width, 160, '#b8c084', 200, 4);
	speckle(context, 0, 20, width, 160, fade(ink, 0.1), 260, 5);
	blend(context, 0, 0, width, 12, ['#4e6240', '#5a6e44', '#627848'], 6);
	for (let x = -4; x < width + 8; x += 6) {
		for (const y of [2, 8, 13])
			paintTree(context, x + random() * 5, y + random() * 4, 5, random);
	}

	const avenues = [[0, 96, width, 16], [123, 16, 18, 168], [267, 104, 18, 66], [150, 164, 126, 10], [56, 82, 16, 16], [183, 82, 16, 16]];
	for (const [x, y, wide, tall] of avenues)
		rect(context, x - 1, y - 1, wide + 2, tall + 2, '#a89e88');

	//the gravel of the avenues, its edge on the side of the lamp in the shade of the lawn
	for (const [x, y, wide, tall] of avenues) {
		rect(context, x, y, wide, tall, '#d0c8b4');
		speckle(context, x, y, wide, tall, '#bcb4a0', wide * tall / 6, x + y);
		speckle(context, x, y, wide, tall, '#e0d8c4', wide * tall / 10, x * y);
	}

	for (const [x, y, wide, tall] of avenues) {
		rect(context, x, y, wide, 1, fade(ink, 0.15));
		rect(context, x, y, 1, tall, fade(ink, 0.15));
	}

	//a tree here and there is missing where a door or another avenue opens
	for (let x = 6; x < width; x += 11) {
		if (Math.abs(x - 132) < 18 || Math.abs(x - 276) < 14)
			continue;

		if (Math.abs(x - 64) > 12 && Math.abs(x - 191) > 12)
			paintTree(context, x, 91, 4, random);

		paintTree(context, x + 4, 116, 4, random);
	}

	for (let y = 24; y < 86; y += 11) {
		paintTree(context, 117, y, 4, random);
		paintTree(context, 146, y, 4, random);
	}

	for (let y = 124; y < 152; y += 11) {
		paintTree(context, 261, y, 4, random);
		paintTree(context, 291, y, 4, random);
	}

	for (const [x, y] of [[24, 101], [92, 101], [168, 101], [218, 101], [246, 101], [300, 101]]) {
		rect(context, x, y, 16, 5, '#6a8a48');
		speckle(context, x, y, 16, 5, '#e05050', 14, x);
		speckle(context, x, y, 16, 5, '#f0d050', 12, x + 1);
		rect(context, x + 4, y + 7, 8, 2, '#7a5030');
	}

	//the street with the tram lines, behind the fence
	blend(context, 0, 184, width, 16, ['#94928a', '#848279', '#76746c'], 8);
	rect(context, 0, 184, width, 3, '#b8b4a8');
	for (const y of [191, 195])
		rect(context, 0, y, width, 1, '#4a4a4e');

	for (let x = 0; x < width; x += 3) {
		if (x < 250 || x > 303)
			rect(context, x, 180, 1, 4, '#4a5a4a');
	}

	rect(context, 0, 181, 250, 1, '#4a5a4a');
	rect(context, 304, 181, width - 304, 1, '#4a5a4a');
}

//a tree from above, green or already turning
function paintTree(context, x, y, size, random) {
	const [dark, light] = [['#4a6a34', '#6a8a44'], ['#56703a', '#7c9648'], ['#8a7430', '#b89840'], ['#8a5628', '#c0803a']][Math.floor(random() * 4)];
	ellipse(context, x + 2, y + 2, size, size - 1, fade(ink, 0.25));
	ellipse(context, x, y, size, size, dark);
	ellipse(context, x - 1, y - 1, size - 2, size - 2, light);
	rect(context, x - 2, y - 2, 1, 1, fade('#fff8d0', 0.5));
}

//Sigma: a round hall under a big ribbed dome with a lantern on top
function paintSigma(context) {
	const drum = Array.from({ length: 13 }, (_, index) => index * Math.PI / 12).map(angle => [64 + Math.cos(angle) * 45, 68 + Math.sin(angle) * 15]);

	ellipse(context, 64, 68, 46, 16, '#a8a498');
	paintShaded(context, [18, 56, 110, 56, 110, 68, ...drum.flat(), 18, 68], ['#f8f4e8', '#e4e0d4', '#c8c4b8', '#a8a498'], 16, true);
	for (let angle = 0.12; angle < Math.PI; angle += 0.16)
		rect(context, Math.round(64 + Math.cos(angle) * 43), Math.round(59 + Math.sin(angle) * 14), 3, 8, '#4a6484');

	ellipse(context, 64, 56, 46, 15, '#c8c4b8');
	ellipse(context, 64, 55, 45, 14, '#f0ece0');
	ellipse(context, 64, 55, 38, 11, '#8a9aa8');

	//the dome, lit from the upper left and its ribs running together at the lantern
	const dome = Array.from({ length: 25 }, (_, index) => index * Math.PI / 24),
		rim = spread => dome.map(angle => [64 + Math.cos(angle) * 36 * spread, 55 - Math.sin(angle) * 29]).flat(),
		foot = dome.map(angle => [64 - Math.cos(angle) * 36, 55 + Math.sin(angle) * 9]).flat();

	paintShaded(context, [...rim(1), ...foot], ['#d8e6ee', '#b0c6d4', '#8ca4b6', '#6c8498'], 16, true);
	polygon(context, [...rim(0.5).slice(24), 50, 60], fade('#f4f8fc', 0.35));
	for (const spread of [-0.85, -0.6, -0.3, 0, 0.3, 0.6, 0.85]) {
		track(context, Array.from({ length: 9 }, (_, index) => [
			64 + Math.sin(spread * Math.PI / 2) * 36 * Math.cos(index * Math.PI / 16),
			55 + Math.cos(spread * Math.PI / 2) * 9 * Math.cos(index * Math.PI / 16) - Math.sin(index * Math.PI / 16) * 29
		]), '#6e8898', 1);
	}

	rect(context, 60, 23, 9, 4, '#e4e0d4');
	rect(context, 61, 24, 7, 2, '#4a6484');

	//the entrance under its canopy
	rect(context, 54, 72, 20, 12, '#2e3a50');
	rect(context, 63, 72, 2, 12, '#c8ccd0');
	rect(context, 50, 70, 28, 3, '#c03030');
}

//the slim glass tower by the avenue
function paintTower(context) {
	rect(context, 150, 38, 8, 56, '#7a9ab4');
	rect(context, 158, 40, 4, 54, '#56728a');
	rect(context, 150, 36, 9, 2, '#e4e0d4');
	polygon(context, [159, 36, 162, 39, 162, 41, 158, 38], '#b8b4a8');
	for (let y = 41; y < 92; y += 5) {
		rect(context, 150, y, 8, 1, '#e4e8ec');
		rect(context, 158, y + 1, 4, 1, '#a8b4bc');
	}

	rect(context, 153, 38, 1, 54, '#c4d8e4');
	rect(context, 155, 26, 1, 10, '#5a5a5a');
}

//the points of a parabolic arch standing on its foot
function arch(x, foot, half, tall) {
	return Array.from({ length: 17 }, (_, index) => {
		const across = index / 8 - 1;
		return [x + across * half, foot - tall * (1 - across * across)];
	}).flat();
}

//pavilion A: concrete parabolic arches one behind another with glass between them, and the glazed front with the doors
function paintPavilionA(context) {
	for (let part = 80; part >= 0; part--) {
		const x = 191 + part,
			foot = 88 - part * 0.2,
			rib = part % 10 === 0;

		polygon(context, arch(x, foot, rib ? 23 : 22, rib ? 47 : 45), rib ? '#f4f0e4' : part % 10 > 5 ? '#7c9cb8' : '#8cacc4');
	}

	polygon(context, arch(191, 88, 23, 47), '#e8e4d8');
	paintShaded(context, arch(191, 88, 18, 40), ['#86a6c0', '#6888a4', '#4e6c88'], 12, true);
	for (const x of [179, 185, 191, 197, 203])
		rect(context, x, 88 - Math.round(40 * (1 - ((x - 191) / 18) ** 2)), 1, Math.round(40 * (1 - ((x - 191) / 18) ** 2)), '#e8e4d8');

	for (const y of [56, 64, 72]) {
		const half = Math.round(18 * Math.sqrt(1 - (88 - y) / 40));
		rect(context, 191 - half, y, half * 2, 1, '#e8e4d8');
	}

	rect(context, 182, 79, 19, 9, '#2e3a50');
	rect(context, 191, 79, 1, 9, '#c8ccd0');
	rect(context, 180, 77, 23, 2, '#3060c0');
}

//pavilion B: a low hall under a saw-tooth roof, with the banner of its main exhibitor over the door
function paintPavilionB(context) {
	for (let tooth = 0; tooth < 6; tooth++) {
		const x = 152 + tooth * 14.6;
		polygon(context, [x, 140, x + 4, 124, x + 14.6, 132, x + 14.6, 146, x, 146], '#b4b0a4');
		polygon(context, [x, 141, x + 4, 125, x + 6, 126, x + 3, 142], '#6a8aa4');
		polygon(context, [x + 4, 124, x + 14.6, 132, x + 14.6, 135, x + 6, 127], '#8c887c');
	}

	rect(context, 152, 141, 88, 23, '#dcd8cc');
	rect(context, 152, 141, 88, 1, '#f4f0e4');
	rect(context, 152, 162, 88, 2, '#a8a498');
	for (const x of [154, 161, 168, 175, 218, 225, 232])
		rect(context, x, 152, 5, 6, '#4a6484');

	rect(context, 178, 143, 37, 11, '#202080');
	lettering(context, 'ESCOM', 181, 144, '#f0e040');
	rect(context, 188, 155, 17, 9, '#2e3a50');
	rect(context, 196, 155, 1, 9, '#c8ccd0');
}

//the basin where the avenues cross; the water itself moves in paintLife
function paintFountain(context) {
	ellipse(context, 132, 104, 16, 9, '#b8b09c');
	ellipse(context, 132, 104, 14, 7, '#8a8474');
	ellipse(context, 132, 103, 13, 6, '#5a88b0');
	ellipse(context, 130, 102, 10, 4, '#6e9cc2');
	ellipse(context, 128, 101, 5, 2, '#8cb6d6');
	ellipse(context, 133, 104, 4, 2, fade(ink, 0.3));
	ellipse(context, 132, 103, 4, 2, '#c8c4b8');
}

//the tents of the companies, the sausage stands, a blown-up diskette, and the lorries and coaches on the car park
function paintFair(context) {
	for (const [x, y, color] of [[14, 124, '#d04040'], [38, 122, '#4070c0'], [62, 125, '#e0b030'], [14, 142, '#50a060'], [84, 144, '#d04040']]) {
		rect(context, x, y + 6, 18, 7, '#f0ece0');
		rect(context, x + 14, y + 7, 4, 6, fade(ink, 0.15));
		polygon(context, [x - 1, y + 7, x + 9, y - 3, x + 19, y + 7], '#f8f4e8');
		polygon(context, [x + 3, y + 7, x + 9, y - 3, x + 8, y + 7], color);
		polygon(context, [x + 12, y + 7, x + 9, y - 3, x + 16, y + 7], color);
		rect(context, x + 6, y + 8, 6, 5, '#5a5048');
	}

	for (const [x, y] of [[40, 142], [62, 143]]) {
		rect(context, x, y + 2, 13, 8, '#e8d8b0');
		rect(context, x + 2, y + 4, 9, 3, '#4a3426');
		for (let stripe = 0; stripe < 15; stripe += 3)
			rect(context, x - 1 + stripe, y, 3, 3, stripe % 2 ? '#f4f0e4' : '#c83030');
	}

	//the diskette stands on its ropes next to the avenue
	track(context, [[92, 138], [89, 141]], '#5a5a5a', 1);
	track(context, [[112, 138], [115, 141]], '#5a5a5a', 1);
	rect(context, 92, 119, 21, 21, '#22283a');
	rect(context, 93, 119, 19, 20, '#3a4460');
	rect(context, 97, 119, 11, 7, '#b8c0c8');
	rect(context, 104, 120, 2, 5, '#3a4460');
	rect(context, 95, 129, 15, 10, '#f0ece0');
	rect(context, 97, 131, 11, 1, '#c03030');
	rect(context, 97, 134, 11, 1, '#8a8a8a');

	rect(context, 78, 160, 42, 19, '#7a7874');
	speckle(context, 78, 160, 42, 19, '#86847e', 90, 12);
	for (let x = 78; x < 120; x += 8)
		rect(context, x, 160, 1, 19, '#c8c4b8');

	for (const [x, y, color] of [[80, 161, '#e8e4d8'], [88, 161, '#c04040'], [96, 162, '#e8e4d8'], [112, 161, '#4070b0']]) {
		rect(context, x, y, 6, 4, '#3a4a6a');
		rect(context, x, y + 4, 6, 12, color);
		rect(context, x, y + 4, 6, 1, '#ffffff');
	}
}

//the main gate under its arch, with the ticket booths, the turnstiles and the tram stop outside
function paintGate(context, width) {
	rect(context, 250, 170, 54, 17, '#d0c8b4');
	rect(context, 250, 152, 4, 30, '#b02828');
	rect(context, 300, 152, 4, 30, '#b02828');
	rect(context, 253, 152, 1, 30, '#d85050');
	rect(context, 303, 152, 1, 30, '#701818');
	rect(context, 248, 150, 58, 14, '#701818');
	rect(context, 248, 150, 58, 13, '#c83030');
	rect(context, 248, 150, 58, 1, '#f08070');
	lettering(context, 'INVEX', 263, 152, '#ffffff');
	for (const x of [255, 290]) {
		rect(context, x, 169, 9, 12, '#e8e4d8');
		rect(context, x - 1, 167, 11, 3, '#4070b0');
		rect(context, x + 2, 172, 5, 4, '#3a4a6a');
	}

	for (const x of [267, 273, 279, 285]) {
		rect(context, x, 175, 1, 6, '#4a4a50');
		rect(context, x - 2, 177, 5, 1, '#8a9096');
	}

	rect(context, 214, 182, 28, 2, '#4a5a6a');
	rect(context, 214, 184, 1, 5, '#4a5a6a');
	rect(context, 241, 184, 1, 5, '#4a5a6a');
	rect(context, 218, 187, 18, 1, '#7a5030');
	rect(context, 246, 178, 1, 11, '#4a4a50');
	rect(context, 244, 176, 5, 4, '#f0d040');
	rect(context, 0, 189, width, 1, '#a09c90');
}

//a round sign on a pole with the letter of a pavilion; without a letter it is the Sigma
function paintSign(context, x, y, letter, color) {
	ellipse(context, x + 3, y + 3, 8, 8, fade(ink, 0.3));
	rect(context, x, y + 6, 1, 5, '#4a4a50');
	ellipse(context, x, y, 8, 8, '#ffffff');
	ellipse(context, x, y, 7, 7, color);
	if (letter)
		lettering(context, letter, x - 2, y - 4, '#ffffff');
	else
		paintLetterSigma(context, x - 2, y - 3, '#ffffff');
}

//the font of the game has no Greek letters
function paintLetterSigma(context, x, y, color) {
	paintDots(context, ['#####', '##...', '.##..', '..##.', '.##..', '##...', '#####'], x, y, color);
}

//what moves here: the crowd, the flags, the fountain, the balloon over pavilion A, and the tram
function paintLife(context, time) {
	for (const { route, start, speed, x, y, coat } of crowd) {
		const there = (start * 2 + time * speed) % 2,
			[left, top] = pointAt(route, there < 1 ? there : 2 - there).map(Math.round);

		//the arch of the gate hides whoever walks under it
		if (left + x > 247 && top + y > 150 && top + y < 166)
			continue;

		//they walk round the fountain
		const aside = Math.abs(left + x - 132) < 16 && Math.abs(top + y - 104) < 9 ? (y < 0 ? -9 : 9) : 0;
		rect(context, left + x, top + y + aside - 3, 2, 1, '#e0b090');
		rect(context, left + x, top + y + aside - 2, 2, 2, coat);
		rect(context, left + x, top + y + aside, 2, 1, '#2a2a30');
	}

	for (const [index, [x, y]] of flags.entries()) {
		const wave = Math.floor(time / 220 + index) % 3;
		rect(context, x, y - 16, 1, 17, '#e8e8e8');
		rect(context, x + 1, y - 16, 3, 5, ['#c83030', '#3060c0', '#e0b030', '#2a9a3a'][index % 4]);
		rect(context, x + 4, y - 16 + (wave === 1 ? 1 : 0), 3, 5, ['#e05050', '#5080e0', '#f0d060', '#4aba5a'][index % 4]);
		rect(context, x + 7, y - 16 + (wave === 2 ? 1 : 0), 2, 4, ['#c83030', '#3060c0', '#e0b030', '#2a9a3a'][index % 4]);
	}

	for (let drop = 0; drop < 18; drop++) {
		const part = (time / 900 + drop / 18 * 5) % 1,
			angle = drop * 2.4;

		rect(context, Math.round(132 + Math.cos(angle) * part * 9), Math.round(102 + Math.sin(angle) * part * 4 - Math.sin(part * Math.PI) * 12), 1, 1,
			drop % 2 ? '#e8f4fc' : '#b8d8ec');
	}

	paintBalloon(context, time);
	paintTram(context, time % 26000);
}

//the advertising balloon on its rope sways over pavilion A
function paintBalloon(context, time) {
	const x = Math.round(248 + Math.sin(time / 1900) * 4),
		y = Math.round(20 + Math.sin(time / 1300) * 1.5);

	track(context, [[246, 46], [x, y + 14]], '#5a5a5a', 1);
	ellipse(context, x, y, 12, 12, '#d08020');
	ellipse(context, x, y, 7, 12, '#f0e0a0');
	ellipse(context, x, y, 3, 12, '#d08020');
	ellipse(context, x - 5, y - 5, 2, 3, '#f8f0d0');
	rect(context, x - 2, y + 11, 4, 3, '#7a5030');
}

//the tram comes from the left, stops at the gate and goes on
function paintTram(context, part) {
	const left = Math.round(part < 7000 ? 212 - 260 * (1 - part / 7000) ** 1.6 : part < 13000 ? 212 : 212 + 160 * ((part - 13000) / 5000) ** 1.6);
	if (part > 18000)
		return;

	for (const x of [left, left - 34]) {
		rect(context, x, 184, 32, 10, '#c02828');
		rect(context, x, 184, 32, 2, '#f0e8d0');
		rect(context, x, 190, 32, 1, '#f0e8d0');
		for (let pane = 2; pane < 30; pane += 5)
			rect(context, x + pane, 187, 4, 3, '#3a4a6a');

		rect(context, x + 4, 194, 5, 2, '#2a2a2e');
		rect(context, x + 23, 194, 5, 2, '#2a2a2e');
	}

	rect(context, left - 2, 190, 2, 1, '#2a2a2e');
	rect(context, left + 12, 181, 8, 1, '#3a3a3e');
	rect(context, left + 15, 182, 1, 2, '#3a3a3e');
}
