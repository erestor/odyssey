import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { hallFloor, hallRoom, paintHaze, sideExit, visitorLooks } from '../invex.js';
import { paintPerson, walked } from '../people.js';
import { paintInFront, paintShaded, paintShadows } from '../view.js';
import { outlines, paintOnlooker } from './invex-escom.js';

//pavilion A: the Silicon Graphics stand with the showcase render of a heroine, the most beautiful woman at Invex.
//the supercomputer stands free on a round platform in the middle of the hall, and people walk behind it
const copy = {
		floppy: async g => {
			await g.say('invexSgi.notEnoughRoomSomebodyKept'); //Not enough room. Somebody kept a lot of holiday reports.
			await g.say('invexSgi.iWontDeleteThemThey'); //I won't delete them. They might be evidence.
		},
		floppies: copyRender
	},
	horizon = 118, //where the floor meets the glass at the back
	monitor = { x: 120, y: 44, width: 80, height: 58 },
	pictures = [paintMolecule, paintDinosaur, paintTeapot],
	//two visitors nearest to the camera look up at the screen over the rope: where the head is, how high its top is, and what they wear
	onlookers = [
		{ x: 279, top: 145, coat: ['#d8a848', '#b08030', '#7a5820'], collar: '#f0e8d0', hair: ['#4a3424', '#2e2016'], rim: '#e4ecff' },
		{ x: 313, top: 153, coat: ['#58a8a0', '#3a8078', '#285a54'], collar: '#d8f0ec', hair: ['#c86838', '#98441c'], long: true, rim: '#e4ecff' }
	],
	post = [206, 168], //the top of the rope post before them
	ropes = [hang([208, 176], [264, 181], 9), hang([170, 203], [204, 176], 4)];

export default {
	name: 'rooms.invexSgi',
	music: 'invex',
	...hallRoom,
	//the camera stands close to the stand, so everybody is bigger here than in the other halls
	scaling: { top: hallFloor, topScale: 1.11, bottom: 199, bottomScale: 1.41 },
	//the platform is in the way, and so are those who watch from the near corner
	walkArea: [0, hallFloor, 70, hallFloor, 78, 166, 242, 166, 250, hallFloor, 320, hallFloor, 320, 172, 240, 177, 196, 199, 0, 199],
	background: paintBackground,
	entries: {
		vr: { x: 30, y: 180, dir: 'E' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		sideExit('vr', 'invexSgi.virtualReality', 'left', 'invexVr', 'sgi'),
		{
			id: 'supercomputer',
			name: 'invexSgi.supercomputer',
			x: 108,
			y: 17,
			width: 104,
			height: 135,
			walkTo: { x: 160, y: 170, dir: 'N' },
			look: g => g.say('invexSgi.siliconGraphicsSupercomputerItCosts'), //A Silicon Graphics supercomputer. It costs more than the house in Prague. And the street.
			interact: browse,
			useItem: copy
		},
		{
			id: 'render',
			name: 'invexSgi.render',
			...monitor,
			look: g => g.say(g.flag('sawRender') ? 'invexSgi.renderOfHeroineAllBrno' : 'invexSgi.picturesOneAfterAnother') //The render of the heroine. All Brno is talking about her. | Pictures, one after another.
		},
		{
			id: 'chair',
			name: 'invexSgi.chair',
			x: 98,
			y: 122,
			width: 28,
			height: 44,
			walkTo: { x: 100, y: 170, dir: 'N' },
			interact: browse
		},
		{
			id: 'drive',
			name: 'invexSgi.drive',
			x: 140,
			y: 107,
			width: 42,
			height: 9,
			walkTo: { x: 160, y: 170, dir: 'N' },
			look: g => g.say('invexSgi.diskDriveOnlyPart'), //A disk drive, the only part of the machine I can afford.
			useItem: copy
		},
		{
			id: 'magnet',
			name: 'invexSgi.magnet',
			x: 10,
			y: 80,
			width: 50,
			height: 67,
			walkTo: { x: 40, y: 160, dir: 'N' },
			look: g => g.say('invexSgi.someDemonstrationOnOtherSide') //Some demonstration on the other side. Data storage of the future, or something.
		},
		{
			//the rope post and the two who watch stand in front of everybody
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

async function browse(g) {
	await g.say('invexSgi.iSitDownAndBrowse'); //I sit down and browse the pictures. A molecule. A dinosaur. A teapot. And...
	await g.say('invexSgi.herSoThatsMostBeautiful'); //...her. So that's the most beautiful woman at Invex.
	g.setFlag('sawRender');
}

async function copyRender(g) {
	if (!g.flag('sawRender')) {
		await g.say('invexSgi.copyWhatIHaventEven'); //Copy what? I haven't even looked at the pictures.
		return;
	}

	await g.cutscene(async () => {
		const saleswoman = g.actor('saleswoman');
		saleswoman.face(g.player);
		await g.say('saleswoman', 'invexSgi.excuseMeSirAreYou'); //Excuse me, sir. Are you interested in buying it?
		const answers = ['invexSgi.yes', 'invexSgi.justLooking'], //Yes. | Just looking.
			answer = await g.choose(answers, { shuffle: true });

		await g.say(answers[answer]);
		if (answer === 1) {
			await g.say('saleswoman', 'invexSgi.thenPleaseDontTouchMillion'); //Then please don't touch the million-dollar machine.
			return;
		}

		await g.say('saleswoman', 'invexSgi.youWantToBuy'); //You... want to buy it? Nobody has ever... I'll get the forms!
		await g.walk(300, 160, 'saleswoman');
		await g.say('invexSgi.quickBeforeSheComesBack'); //Quick, before she comes back.
		g.sound('floppyDrive');
		g.take('floppies');
		g.give('renderDisk');
		g.setFlag('copiedRender');
		await g.walk(220, 170, 'saleswoman');
		await g.say('saleswoman', 'invexSgi.sirSirForms'); //Sir? Sir! The forms!
		await g.walk(40, 164);
		await g.walk(10, 180);
		await g.goTo('invexVr', 'sgi');
	});
}

//the light: a bright autumn day behind the glass wall backlights everything, so the arches and the machine are darker than the sky
//and catch a cool rim along their edges, the floor shines near the glass and darkens towards us, and the big screen of the machine
//throws its own cool light on the desk, the chair and the platform. The roof over our heads frames the top in shadow
function paintBackground(context, width, height) {
	paintGlassWall(context, width);
	paintFloor(context, width, height);
	paintShadows(context, width, height, [
		[116, 148, 204, 148, 218, 158, 102, 158],
		[12, 146, 56, 146, 52, 152, 6, 152],
		[264, 147, 310, 147, 306, 153, 258, 153]
	], '#140a20', 0.35);

	paintMachine(context);
	paintHeroine(context);
	paintDesk(context);
	paintChair(context);
	paintDemonstration(context);
	paintCounter(context);
	paintCordon(context);
	for (const onlooker of onlookers)
		paintOnlooker(context, onlooker);

	finish(context, width, height, { light: '#e4eeff', shade: '#180e2a', tone: 0.18, vignette: 0.38, colors: 192 });
}

//a rope that hangs between two places, sagging so much in the middle
function hang(from, to, drop) {
	return Array.from({ length: 9 }, (_, at) => [from[0] + (to[0] - from[0]) * at / 8,
		Math.round(from[1] + (to[1] - from[1]) * at / 8 + drop * at * (8 - at) / 16)]);
}

//the corners of such a rope, four pixels thick
function band(rope) {
	return [...rope, ...rope.map(([x, y]) => [x, y + 4]).reverse()].flat();
}

//the outlines of what stands in front of everybody
function nearShapes() {
	const [x, top] = post;
	return [...onlookers.flatMap(outlines), ...ropes.map(band), [x - 4, top - 3, x + 5, top - 3, x + 5, 200, x - 4, 200]];
}

//the rope post nearest to the camera, its ropes keep everybody back from the machine
function paintCordon(context) {
	const [x, top] = post;
	for (const rope of ropes) {
		polygon(context, band(rope), '#c83058');
		track(context, rope, '#f07090', 1);
		track(context, rope.map(([across, down]) => [across, down + 4]), '#8a1c3a', 1);
	}

	rect(context, x - 2, top + 4, 5, 196 - top, '#b8bcc8');
	rect(context, x - 2, top + 4, 1, 196 - top, '#f4f8ff');
	rect(context, x + 2, top + 4, 1, 196 - top, '#6a7080');
	rect(context, x - 3, top + 7, 7, 3, '#e0c060');
	rect(context, x - 3, top + 7, 7, 1, '#fff0a0');
	ellipse(context, x, top + 1, 4, 4, '#d8dce8');
	rect(context, x - 2, top - 1, 2, 2, '#ffffff');
}

//the long side of the pavilion: the arches rise behind the glass roof and come over our heads, the trees of the fairgrounds outside
function paintGlassWall(context, width) {
	const random = seeded(17);
	blend(context, 0, 0, width, horizon, ['#6e98c4', '#9cbcd8', '#d8e6ea'], 32);
	glow(context, 160, horizon, 220, 40, '#f8f4e8', 0.4, 14);
	for (let x = -4; x < width; x += 9)
		ellipse(context, x, 112 + random() * 5, 8, 8 + random() * 5, ['#b89a60', '#98a868', '#c08858', '#8a9e60'][Math.floor(random() * 4)]);

	paintHaze(context, width, 92, horizon, '#dce8ec', 0.5, true);
	for (const [y, color] of [[16, '#5e7890'], [42, '#6a8498'], [66, '#7c96a8'], [90, '#8aa4b4']])
		rect(context, 0, y, width, 1, color);

	for (let index = -13; index <= 13; index++) {
		const from = index * 17,
			outside = from < 0 ? -2 : 2,
			points = [[160 + from, horizon], [160 + from * 1.04, 80], [160 + from * 1.18, 40], [160 + from * 1.5, 0]];

		if (index % 3) {
			track(context, points, '#6a86a0', 1);
			continue;
		}

		track(context, points.map(([x, y]) => [x - outside * 1.5, y]), '#6a7286', 5);
		track(context, points, '#c4c8d0', 5);
		track(context, points.map(([x, y]) => [x + outside, y]), '#f4f8ff', 1);
	}

	//the roof over our heads is in its own shadow
	paintHaze(context, width, 0, 40, '#1a2034', 0.5);
	rect(context, 0, horizon - 4, width, 4, '#aaa69c');
	rect(context, 0, horizon - 4, width, 1, '#f0ece0');
}

//a purple carpet and the round platform
function paintFloor(context, width, height) {
	blend(context, 0, horizon, width, height - horizon, ['#bab4a8', '#8c8578', '#5e584e'], 24);
	for (let y = horizon + 5; y < height; y += 4 + (y - horizon) / 6)
		rect(context, 0, Math.round(y), width, 1, fade('#3a342c', 0.25));

	paintShaded(context, [56, 130, 264, 130, 312, height, 8, height], ['#80689e', '#5a4478', '#36264e'], 16);
	track(context, [[8, height], [56, 130], [264, 130], [312, height]], '#a68ccc', 1);
	ellipse(context, 160, 154, 84, 13, '#1c1028');
	ellipse(context, 160, 149, 84, 13, '#523c6e');
	ellipse(context, 160, 149, 81, 11, '#9a80be');
	ellipse(context, 160, 149, 78, 10, '#6a5088');
	glow(context, 160, 146, 72, 12, '#a8c0ff', 0.4, 12);
}

//the purple cabinet with round sides
function paintMachine(context) {
	//thick cables run from it to the edge of the platform
	for (const [from, to, color] of [[200, 232, '#1a1a20'], [203, 239, '#3a3a48'], [120, 88, '#1a1a20']])
		track(context, [[from, 138], [(from + to) / 2, 151], [to, 147], [to + (to > 160 ? 14 : -12), 138]], color, 3);

	ellipse(context, 160, 151, 54, 5, '#3a2856');
	paintShaded(context, [118, 152, 111, 124, 108, 84, 111, 40, 121, 24, 199, 24, 209, 40, 212, 84, 209, 124, 202, 152],
		['#6a3a90', '#4a2470', '#2c1446'], 16);

	paintShaded(context, [122, 152, 116, 124, 114, 84, 117, 40, 124, 26, 196, 26, 203, 40, 206, 84, 204, 124, 198, 152],
		['#9060c0', '#7440a0', '#4c2676'], 16);

	paintShaded(context, [118, 152, 111, 124, 108, 84, 111, 40, 121, 24, 124, 26, 116, 40, 113, 84, 115, 124, 121, 152],
		['#c4a0ea', '#9a68c4', '#62388c'], 12);

	polygon(context, [121, 24, 199, 24, 196, 27, 124, 27], '#d0b0f0');

	//we look down on its top a little, as on the counters: it runs away from us, with the grilles the heat leaves by
	paintShaded(context, [125, 17, 195, 17, 199, 24, 121, 24], ['#b094d4', '#e4d4fa'], 6);
	rect(context, 125, 17, 70, 1, '#f4f0ff');
	for (const [x, wide] of [[132, 22], [166, 22]]) {
		polygon(context, [x, 19, x + wide, 19, x + wide + 1, 22, x - 1, 22], '#3a2456');
		rect(context, x, 20, wide, 1, '#7a5aa0');
	}

	//the light of the glass behind runs down both edges
	track(context, [[121, 24], [111, 40], [108, 84], [111, 124], [118, 152]], fade('#e4ecff', 0.7), 1);
	track(context, [[199, 24], [209, 40], [212, 84], [209, 124], [202, 152]], fade('#e4ecff', 0.5), 1);

	//the panel of lights, left to paintLife, and the slots for cooling
	rect(context, 124, 29, 72, 9, '#1c1228');
	rect(context, 124, 38, 72, 1, '#9a68c4');
	for (let y = 120; y < 148; y += 4) {
		rect(context, 122, y, 76, 2, '#3a1c58');
		rect(context, 122, y + 2, 76, 1, '#8a54b8');
	}

	rect(context, monitor.x - 4, monitor.y - 4, monitor.width + 8, monitor.height + 8, '#26262e');
	rect(context, monitor.x - 4, monitor.y - 4, monitor.width + 8, 1, '#5a5a68');
	rect(context, monitor.x - 1, monitor.y - 1, monitor.width + 2, monitor.height + 2, '#08080c');

	//the screen lights the front of the machine under it
	glow(context, 160, 106, 50, 26, '#b0c8ff', 0.4, 12);

	//the floppy drive
	rect(context, 140, 107, 42, 9, '#c8c4d0');
	rect(context, 140, 107, 42, 1, '#f0ecf8');
	rect(context, 140, 115, 42, 1, '#807c8a');
	rect(context, 144, 110, 28, 2, '#101014');
	rect(context, 154, 112, 8, 1, '#a09caa');
	rect(context, 174, 112, 5, 2, '#98949f');
}

//paints the ellipse of a solid with light from the upper left, from the darkest of the colours to the lightest, as a render of 1994 would
export function paintSolid(context, x, y, radiusX, radiusY, colors, within = null) {
	for (let row = -Math.floor(radiusY); row <= radiusY; row++) {
		for (let column = -Math.floor(radiusX); column <= radiusX; column++) {
			const across = column / radiusX,
				down = row / radiusY,
				rest = 1 - across * across - down * down;

			if (rest < 0 || within && !within(x + column, y + row))
				continue;

			const light = Math.max(0, -across * 0.45 - down * 0.5 + Math.sqrt(rest) * 0.74),
				grain = ((column + row) & 1) * 0.5,
				tone = Math.min(colors.length - 1, Math.floor(light * (colors.length - 0.6) + grain));

			rect(context, x + column, y + row, 1, 1, colors[tone]);
		}
	}
}

//the render everybody talks about: a heroine before a sunset over the sea
function paintHeroine(context) {
	const { x, y, width, height } = monitor,
		middle = x + 40,
		skin = ['#8a4a38', '#b87050', '#d89470', '#ecb490', '#f8d0b0', '#ffe8d4'],
		onScreen = (column, row) => column >= x && column < x + width && row >= y && row < y + height;

	blend(context, x, y, width, 38, ['#2c2058', '#7a3068', '#d85840', '#f8a848'], 24);
	glow(context, x + 64, y + 32, 14, 10, '#fff0a0', 0.6, 10);
	ellipse(context, x + 64, y + 32, 8, 8, '#fff0a0');
	blend(context, x, y + 37, width, height - 37, ['#a04858', '#3c2858', '#1c1840'], 16);
	for (let line = 0; line < 9; line++)
		rect(context, x + 59 - line % 3 * 2, y + 38 + line * 2, 10 + line % 3 * 4, 1, '#f8c060');

	//the hair falls behind the shoulders, and shines in a ring
	const hair = ['#2a100c', '#4a1c10', '#703018', '#984820', '#c87838', '#f8c880'];
	paintSolid(context, middle, y + 23, 18, 20, hair);
	paintSolid(context, middle - 14, y + 40, 8, 19, hair, onScreen);
	paintSolid(context, middle + 14, y + 40, 8, 19, hair, onScreen);

	paintSolid(context, middle, y + 62, 27, 17, skin, onScreen);
	paintSolid(context, middle, y + 66, 28, 17, ['#400814', '#701020', '#a01c2c', '#c42838', '#e04850', '#f47870'],
		(column, row) => onScreen(column, row) && row > y + 54 - Math.abs(column - middle) * 0.5);
	rect(context, middle - 4, y + 36, 9, 11, skin[2]);
	rect(context, middle - 4, y + 36, 9, 4, skin[0]);
	rect(context, middle + 2, y + 40, 3, 7, skin[1]);
	paintSolid(context, middle, y + 25, 11, 14, skin);

	//the parted hair over the forehead
	paintSolid(context, middle, y + 23, 18, 20, hair,
		(column, row) => row < y + 17 + Math.abs(column - middle + 3) * 0.5 - 5 || Math.abs(column - middle) > 10 - (row - y - 25) * 0.08);

	for (const side of [-5, 5]) {
		const eye = middle + side;
		rect(context, eye - 3, y + 20, 6, 1, '#5a2818');
		rect(context, eye - 2, y + 23, 5, 1, '#2a100c');
		rect(context, eye - 2, y + 24, 5, 2, '#ffffff');
		rect(context, eye - 1, y + 24, 3, 2, '#2c8a6c');
		rect(context, eye, y + 24, 1, 2, '#08201c');
		rect(context, eye - 1, y + 24, 1, 1, '#ffffff');
	}

	rect(context, middle + 1, y + 26, 1, 4, skin[1]);
	rect(context, middle - 1, y + 30, 3, 1, skin[1]);
	rect(context, middle - 3, y + 33, 7, 1, '#b02838');
	rect(context, middle - 2, y + 34, 5, 1, '#e04858');
	rect(context, middle - 1, y + 34, 2, 1, '#ffa8a8');
	for (const side of [-11, 11])
		rect(context, middle + side, y + 30, 1, 2, '#f8e890');
}

//the desk before the machine: a keyboard, a mouse and room for an elbow
function paintDesk(context) {
	for (const x of [125, 192]) {
		rect(context, x, 128, 3, 20, '#3c3650');
		rect(context, x - 1, 148, 5, 1, '#1c1028');
	}

	paintShaded(context, [121, 118, 199, 118, 202, 128, 118, 128], ['#e0dcf0', '#b4acc4'], 8);
	rect(context, 118, 128, 84, 3, '#8a8298');
	rect(context, 118, 128, 84, 1, '#f8f4ff');
	for (const x of [121, 196]) {
		rect(context, x, 131, 3, 25, '#5a5468');
		rect(context, x, 131, 1, 25, '#8a8298');
		rect(context, x - 1, 156, 5, 1, '#1c1028');
	}

	polygon(context, [139, 120, 176, 120, 178, 126, 137, 126], '#e8e4ec');
	rect(context, 137, 126, 41, 1, '#a8a4b4');
	for (let row = 0; row < 2; row++) {
		for (let key = 141; key < 175; key += 3)
			rect(context, key - row, 121 + row * 2, 2, 1, '#8a8698');
	}

	rect(context, 150, 125, 14, 1, '#8a8698');
	rect(context, 183, 121, 12, 6, '#4a3466');
	rect(context, 187, 122, 5, 4, '#f0ecf4');
	rect(context, 187, 125, 5, 1, '#b0acb8');
	track(context, [[189, 122], [187, 118]], '#8a8698', 1);
}

//an office chair on wheels, seen from behind as it faces the screen
function paintChair(context) {
	rect(context, 111, 150, 2, 8, '#4a4a54');
	track(context, [[101, 161], [112, 158], [123, 161]], '#2a2a32', 2);
	track(context, [[112, 158], [112, 163]], '#2a2a32', 2);
	for (const [x, y] of [[100, 162], [112, 164], [123, 162]])
		ellipse(context, x, y, 2, 1, '#101014');

	ellipse(context, 112, 149, 12, 3, '#1c2434');
	ellipse(context, 112, 147, 12, 3, '#34425c');
	rect(context, 111, 142, 2, 5, '#2a2a32');
	polygon(context, [103, 125, 105, 123, 119, 123, 121, 125, 120, 140, 118, 142, 106, 142, 104, 140], '#2c3850');
	paintShaded(context, [105, 125, 119, 125, 119, 139, 106, 139], ['#46587a', '#34425c', '#26304a'], 8);
	rect(context, 105, 123, 14, 1, '#8ca4d8');
	for (const x of [99, 123]) {
		rect(context, x, 140, 3, 2, '#1a1a20');
		rect(context, x + 1, 142, 1, 6, '#4a4a54');
	}
}

//data storage of the future, or something: a steel drum on a base, wired to a box with a dial. Only the paper clips know what it is
function paintDemonstration(context) {
	polygon(context, [12, 112, 18, 105, 60, 105, 56, 112], '#d8d8de');
	paintShaded(context, [12, 112, 56, 112, 56, 146, 12, 146], ['#6a7a96', '#50607a', '#36425a'], 8);
	rect(context, 12, 112, 44, 1, '#f0f0f4');
	polygon(context, [56, 112, 60, 105, 60, 138, 56, 146], '#2c384c');
	track(context, [[60, 105], [60, 138]], '#c8d4ec', 1);
	rect(context, 16, 119, 36, 17, '#e8e8ec');
	rect(context, 16, 135, 36, 1, '#a8a8b4');
	for (const [x, high] of [[20, 6], [26, 9], [32, 7], [38, 12], [44, 10]])
		rect(context, x, 134 - high, 4, high, '#3080c0');

	rect(context, 21, 105, 20, 3, '#3a3e48');
	rect(context, 23, 94, 16, 11, '#8a909c');
	rect(context, 23, 94, 3, 11, '#a8aeb8');
	rect(context, 35, 94, 4, 11, '#6a707c');
	ellipse(context, 31, 94, 8, 2, '#b8bec8');
	ellipse(context, 31, 94, 4, 1, '#70767f');
	for (const y of [98, 101])
		rect(context, 23, y, 16, 1, '#8a6a4c');

	track(context, [[39, 103], [43, 108], [47, 106]], '#202028', 1);
	polygon(context, [46, 99, 48, 97, 57, 97, 55, 99], '#ece8dc');
	polygon(context, [55, 99, 57, 97, 57, 106, 55, 108], '#8a8678');
	rect(context, 46, 99, 9, 9, '#d0ccc0');
	rect(context, 46, 99, 9, 1, '#f8f4e8');
	rect(context, 48, 101, 5, 3, '#f8f8f0');
	track(context, [[50, 103], [52, 101]], '#c02020', 1);
	rect(context, 48, 106, 1, 1, '#c02020');

	//two paper clips hold on to the drum, against all gravity
	for (const [x, y] of [[22, 99], [36, 96]]) {
		rect(context, x, y, 1, 3, '#f8f8ff');
		rect(context, x + 1, y + 1, 1, 3, '#50565f');
	}
}

//the counter of the saleswoman: brochures, order forms nobody has touched, and flowers; ropes keep everybody off the machine
function paintCounter(context) {
	polygon(context, [264, 111, 260, 104, 304, 104, 310, 111], '#e0d8ec');
	paintShaded(context, [264, 111, 310, 111, 310, 147, 264, 147], ['#7e4ca0', '#6a3a8a', '#482462'], 8);
	rect(context, 264, 111, 46, 1, '#f4f0fa');
	polygon(context, [264, 111, 260, 104, 260, 139, 264, 147], '#3a1e50');
	track(context, [[260, 104], [260, 139]], '#c8d4ec', 1);
	rect(context, 264, 144, 46, 3, '#3a1c50');
	ellipse(context, 287, 127, 9, 9, '#8a5ab0');
	ellipse(context, 287, 127, 5, 5, '#c8a0e8');

	for (const [x, color] of [[264, '#e06080'], [270, '#50a0d0'], [276, '#e0b040']]) {
		rect(context, x, 100, 5, 8, color);
		rect(context, x + 1, 101, 3, 3, '#f8f8f0');
	}

	for (let sheet = 0; sheet < 9; sheet++)
		rect(context, 283, 108 - sheet, 10, 1, sheet % 2 ? '#ffffff' : '#d0ccd8');
	track(context, [[284, 99], [291, 101]], '#2040a0', 1);

	polygon(context, [296, 98, 303, 98, 302, 108, 297, 108], '#70b0c8');
	for (const [x, y, color] of [[295, 90, '#e04060'], [300, 87, '#f0d040'], [304, 91, '#e070b0'], [299, 93, '#f0f0f0']]) {
		track(context, [[299, 99], [x, y]], '#3a7a3a', 1);
		ellipse(context, x, y, 2, 2, color);
		rect(context, x, y, 1, 1, '#fff8c0');
	}

	//the rope posts round the platform reach a visitor's waist
	for (const posts of [[[80, 152], [93, 162]], [[206, 163], [240, 152]]]) {
		const [[left, leftFoot], [right, rightFoot]] = posts;
		track(context, [[left, leftFoot - 26], [(left + right) / 2, (leftFoot + rightFoot) / 2 - 19], [right, rightFoot - 26]], '#c83058', 2);
		for (const [x, y] of posts) {
			rect(context, x - 1, y - 29, 3, 29, '#d8d8e4');
			rect(context, x + 1, y - 29, 1, 29, '#8a8a98');
			rect(context, x - 2, y - 31, 5, 3, '#ffffff');
			rect(context, x - 3, y, 7, 2, '#8a8a98');
		}
	}
}

//what moves here: visitors behind the machine, its lights, the pictures until the heroine stays, and the paper clips
function paintLife(context, time, g) {
	paintVisitors(context, time);
	const random = seeded(Math.floor(time / 180));
	for (let light = 0; light < 34; light++) {
		const on = random() > 0.45;
		rect(context, 126 + light % 17 * 4, 31 + Math.floor(light / 17) * 4, 2, 2, on ? ['#40f080', '#f0c040', '#50c0ff'][light % 3] : '#3a2a50');
	}

	//the drive looks for a disk now and then
	rect(context, 176, 109, 2, 1, time % 7000 > 6300 && Math.floor(time / 90) % 2 ? '#40ff60' : '#2a5a34');
	if (g.flag('sawRender'))
		paintBlink(context, time);
	else
		pictures[Math.floor(time / 3500) % pictures.length](context, monitor, time);

	//a line of light slides down the glass
	rect(context, monitor.x, monitor.y + Math.floor(time / 60) % (monitor.height - 4), monitor.width, 4, '#ffffff14');

	for (const [index, x] of [15, 18].entries()) {
		const pull = (time + index * 900) % 2700 < 260 ? Math.floor(time / 50) % 2 + 1 : 0;
		rect(context, x + pull, 108, 3, 1, '#f8f8ff');
		rect(context, x + pull, 109, 2, 1, '#7a828e');
	}
}

function paintBlink(context, time) {
	if (time % 4300 > 160)
		return;

	for (const side of [-5, 5]) {
		rect(context, monitor.x + 38 + side, monitor.y + 23, 5, 3, '#ecb490');
		rect(context, monitor.x + 38 + side, monitor.y + 25, 5, 1, '#2a100c');
	}
}

//some walk by behind the platform, two stop to stare at the screen and move on
function paintVisitors(context, time) {
	clipped(context, [[61, 72, 47, 65], [213, 72, 47, 65]], () => {
		for (let index = 0; index < 4; index++) {
			const dir = index % 2 ? 1 : -1,
				way = (time * (0.044 + index * 0.003) + index * 97) % 380 - 30;

			paintPerson(context, dir > 0 ? way : 320 - way, 126 + index % 2, 50, visitorLooks[index + 1],
				{ dir: dir > 0 ? 'E' : 'W', walk: walked(way + 30, 50) });
		}

		for (const [index, [edge, stop, dir]] of [[52, 92, 1], [272, 230, -1]].entries()) {
			const now = (time + index * 9000 + 5000) % 19000,
				near = Math.min(1, now / 800, Math.max(0, (19000 - now) / 800)),
				walks = near < 1;

			paintPerson(context, edge + (stop - edge) * near, 136, 55, visitorLooks[index ? 5 : 6],
				{ dir: (now > 9500 && walks ? -dir : dir) > 0 ? 'E' : 'W', walk: walks ? walked((stop - edge) * (now > 9500 ? 1 - near : near), 55) : null, time });
		}
	});
}

//the floor of every render of its time
function paintChequers(context, { x, y, width, height }) {
	blend(context, x, y, width, 34, ['#080818', '#202048'], 8);
	for (let row = 34; row < height; row++) {
		const depth = 60 / (row - 30);
		for (let column = 0; column < width; column += 2) {
			const odd = Math.floor((column - 40) * depth / 22 + 100) + Math.floor(depth * 2.4) & 1;
			rect(context, x + column, y + row, 2, 1, odd ? '#c8c8d8' : '#3a3a68');
		}
	}
}

function paintMolecule(context, { x, y, width, height }, time) {
	blend(context, x, y, width, height, ['#04040c', '#101838'], 8);
	const atoms = [];
	for (let atom = 0; atom < 6; atom++) {
		const angle = atom * Math.PI / 3 + time / 1400;
		atoms.push([x + 40 + Math.round(Math.cos(angle) * 22), y + 29 + Math.round(Math.sin(angle) * 10 + Math.cos(angle) * 8), Math.sin(angle)]);
	}

	track(context, [...atoms, atoms[0]].map(([left, top]) => [left, top]), '#8a90a8', 2);
	for (const [left, top, near] of atoms.sort((a, b) => a[2] - b[2])) {
		const size = 5 + Math.round(near * 1.5);
		paintSolid(context, left, top, size, size, near > 0 ? ['#500808', '#a01818', '#e04038', '#ffb0a0'] : ['#081850', '#2040a0', '#4080e0', '#b0d8ff']);
	}
}

function paintDinosaur(context, picture, time) {
	const { x, y } = picture,
		step = Math.floor(time / 350) % 2,
		jaw = Math.floor(time / 700) % 2 * 2;

	paintChequers(context, picture);
	ellipse(context, x + 38, y + 52, 22, 2, '#18183a');

	//the tail, the legs, the body and the head with its teeth
	polygon(context, [x + 4, y + 24, x + 24, y + 22, x + 30, y + 34, x + 18, y + 32], '#3c6a34');
	polygon(context, [x + 4, y + 24, x + 24, y + 22, x + 26, y + 26, x + 14, y + 27], '#78a858');
	polygon(context, [x + 34, y + 32, x + 42, y + 34, x + 40 + step * 3, y + 44, x + 46 + step * 2, y + 51, x + 36 + step * 2, y + 51, x + 34, y + 42],
		'#28502a');
	polygon(context, [x + 20, y + 24, x + 36, y + 18, x + 48, y + 20, x + 46, y + 34, x + 32, y + 39, x + 22, y + 34], '#568c44');
	polygon(context, [x + 20, y + 24, x + 36, y + 18, x + 48, y + 20, x + 36, y + 25], '#8cc068');
	polygon(context, [x + 22, y + 32, x + 33, y + 33, x + 30 - step * 2, y + 43, x + 35 - step * 2, y + 52, x + 23 - step * 2, y + 52, x + 25, y + 43],
		'#4a7c3c');
	polygon(context, [x + 42, y + 22, x + 50, y + 8, x + 58, y + 10, x + 50, y + 26], '#568c44');
	polygon(context, [x + 49, y + 7, x + 58, y + 4, x + 72, y + 9, x + 73, y + 14, x + 54, y + 15], '#78a858');
	polygon(context, [x + 52, y + 15, x + 56, y + 16, x + 71, y + 17 + jaw, x + 70, y + 20 + jaw, x + 55, y + 19], '#3c6a34');
	for (let tooth = 58; tooth < 72; tooth += 3)
		rect(context, x + tooth, y + 14, 1, 2, '#ffffff');

	rect(context, x + 58, y + 7, 2, 2, '#f8e040');
	track(context, [[x + 47, y + 27], [x + 53, y + 29], [x + 54, y + 32]], '#4a7c3c', 2);
}

function paintTeapot(context, picture) {
	const { x, y } = picture,
		colors = ['#302010', '#6a4818', '#a87828', '#d8b048', '#f8e090', '#ffffff'];

	paintChequers(context, picture);
	ellipse(context, x + 40, y + 49, 24, 3, '#18183a');
	track(context, [[x + 22, y + 24], [x + 12, y + 24], [x + 11, y + 32], [x + 22, y + 40]], '#a87828', 3);
	track(context, [[x + 56, y + 38], [x + 64, y + 33], [x + 69, y + 22]], '#a87828', 4);
	track(context, [[x + 55, y + 35], [x + 63, y + 31], [x + 68, y + 21]], '#f8e090', 1);
	paintSolid(context, x + 40, y + 34, 20, 15, colors);
	paintSolid(context, x + 40, y + 20, 11, 4, colors);
	paintSolid(context, x + 40, y + 15, 3, 3, colors);
}
