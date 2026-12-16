import { dither, ellipse, gradient, polygon, rect, seeded } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { track } from '../maps.js';

//the house is seen square on from across the street, with its walls between these
const wall = { left: 96, right: 264, top: 40, foot: 148 },
	door = { x: 170, y: 88, width: 30, height: 60 },
	lamp = { x: 158, y: 97 };

//Ludwig's house past Cejl: he comes down in a bathrobe when Marinel rings, and stays at the door until Marinel leaves.
//he talks to nobody until the water pistol is pointed at him
export default {
	name: 'Ludwig\'s house',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		cejl: { x: 30, y: 182, dir: 'E' }
	},
	onEnter: (g, { firstVisit }) => {
		g.actor('ludwig').visible = false;
		if (firstVisit)
			return g.say('Ludwig\'s house. Past Cejl. Lovely neighbourhood, I hear.');
	},
	objects: [
		{
			id: 'life',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 2,
			draw: paintLife
		},
		sideExit('cejl', 'Cejl', 'left', 'cejl', 'ludwig'),
		{
			id: 'door',
			name: 'Door',
			...door,
			walkTo: { x: 170, y: 172, dir: 'N' },
			look: g => g.say('A solid door. The publisher of Excalibur lives well.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. There are doorbells.');
			}
		},
		{
			id: 'doorbells',
			name: 'Doorbells',
			x: 204,
			y: 104,
			width: 14,
			height: 20,
			walkTo: { x: 200, y: 172, dir: 'N' },
			look: g => g.say('Doorbells. "M. Ludwig, publisher."'),
			interact: ring
		}
	]
};

async function ring(g) {
	const ludwig = g.actor('ludwig');
	if (ludwig.visible) {
		await g.say('He is right here.');
		return;
	}

	g.sound('doorbell');
	await g.say('(ring)');
	await g.wait(1000);
	ludwig.visible = true;
	ludwig.face(g.player);
	await g.say('ludwig', 'Who rings at this hour? I am in my bathrobe!');
	await talkToLudwig(g);
}

//before the threat he only sends Marinel away; after it, he talks
export async function talkToLudwig(g) {
	if (g.flag('threatenedLudwig')) {
		await g.dialog('ludwig');
		return;
	}

	await g.say('I\'d like to talk about Excalibur.');
	await g.say('ludwig', ['I talk to nobody about Excalibur. Not in my bathrobe.', 'Go away.']);
}

function paintBackground(context, width, height) {
	const random = seeded(5);
	gradient(context, 0, 0, width, 134, ['#10142e', '#1e2650', '#3c3c6c', '#6c5480']);
	for (let star = 0; star < 40; star++)
		rect(context, random() * width, random() * 62, 1, 1, random() > 0.7 ? '#ffffff' : '#8c94c0');

	dither(context, 0, 130, width, 20, '#22283c', '#1c2232', 0.4);
	paintNeighbours(context, width);
	paintRoof(context);
	paintWalls(context);
	paintDoor(context);
	paintGarden(context, width);
	paintCar(context);
	paintStreet(context, width, height);
}

//the neighbours at both edges, with a tree between; somebody on the left watches television
function paintNeighbours(context, width) {
	for (const [x, y, wide, tall] of [[68, 62, 10, 62], [276, 70, 9, 60]]) {
		rect(context, x + 2, y + tall - 14, 3, 50, '#1c1a2a');
		ellipse(context, x + 3, y + 18, wide + 4, 22, '#1e2a34');
		ellipse(context, x - 1, y + 10, wide, 14, '#26343c');
		ellipse(context, x + 6, y + 28, wide, 16, '#1a242e');
	}

	polygon(context, [0, 44, 42, 44, 62, 66, 62, 70, 0, 70], '#3a2838');
	rect(context, 0, 68, 58, 80, '#4c4660');
	rect(context, 0, 68, 58, 3, '#645c78');
	rect(context, 0, 108, 58, 2, '#403a54');
	for (const [x, y] of [[6, 78], [34, 78], [6, 116], [34, 116]]) {
		rect(context, x - 2, y - 2, 20, 26, '#6a627e');
		rect(context, x, y, 16, 22, '#1c2036');
		rect(context, x + 7, y, 2, 22, '#6a627e');
	}

	polygon(context, [288, 74, 304, 54, width, 54, width, 78, 288, 78], '#2e2436');
	rect(context, 292, 76, width - 292, 72, '#443e58');
	rect(context, 292, 76, width - 292, 3, '#5a5270');
	rect(context, 298, 86, 16, 22, '#5e5674');
	rect(context, 300, 88, 12, 18, '#d8a858');
	rect(context, 305, 88, 2, 18, '#5e5674');
	rect(context, 300, 96, 12, 1, '#5e5674');
}

//tiles row by row, a dormer in the middle and a chimney
function paintRoof(context) {
	const top = 8,
		foot = wall.top + 2;

	polygon(context, [86, foot, 112, top, 248, top, 274, foot], '#7c3830');
	for (let y = top + 1; y < foot; y += 4) {
		const inset = 26 * (foot - y) / (foot - top),
			shift = (y - top) % 8 < 4 ? 0 : 3;

		rect(context, 86 + inset, y + 3, 188 - inset * 2, 1, '#562426');
		for (let x = 92 + inset + shift; x < 270 - inset; x += 6)
			rect(context, x, y, 1, 3, '#642c2a');
		for (let x = 95 + inset + shift; x < 268 - inset; x += 18)
			rect(context, x, y, 3, 1, '#984c3e');
	}

	rect(context, 110, top - 1, 140, 2, '#a05848');

	rect(context, 222, 5, 13, 19, '#70483e');
	rect(context, 231, 5, 4, 19, '#54342e');
	for (let y = 8; y < 24; y += 4)
		rect(context, 222, y, 13, 1, '#543830');
	rect(context, 220, 4, 17, 3, '#8c6254');
	rect(context, 220, 24, 17, 1, '#562426');

	rect(context, 170, 18, 30, 22, '#988a74');
	polygon(context, [165, 20, 185, 5, 205, 20], '#5c2a2a');
	polygon(context, [171, 19, 185, 8, 199, 19], '#b0a084');
	rect(context, 176, 21, 18, 16, '#d0c4a4');
	rect(context, 178, 23, 14, 13, '#1c2440');
	rect(context, 184, 23, 2, 13, '#d0c4a4');
	rect(context, 178, 29, 14, 1, '#d0c4a4');
	rect(context, 179, 24, 2, 4, '#405078');
}

//plaster with stone corners, a moulding between the floors, and the windows
function paintWalls(context) {
	const { left, right, top, foot } = wall,
		wide = right - left;

	dither(context, left, top, wide, foot - top, '#aa9c80', '#a09276', 0.3);
	rect(context, left, foot - 14, wide, 14, '#7e7666');
	for (let y = foot - 14; y < foot; y += 7) {
		rect(context, left, y, wide, 1, '#665e52');
		for (let x = left + (y % 2 ? 6 : 14); x < right; x += 17)
			rect(context, x, y, 1, 7, '#665e52');
	}

	for (let y = top + 6, index = 0; y < foot - 14; y += 8, index++) {
		const size = index % 2 ? 8 : 12;
		rect(context, left - 1, y, size, 7, '#c8bc9c');
		rect(context, right + 1 - size, y, size, 7, '#b4a888');
		rect(context, left - 1, y + 7, size, 1, '#7c725e');
		rect(context, right + 1 - size, y + 7, size, 1, '#7c725e');
	}

	//the cornice with its brackets, and the moulding
	rect(context, left - 8, top, wide + 16, 3, '#d4c8a8');
	rect(context, left - 5, top + 3, wide + 10, 2, '#b0a486');
	for (let x = left; x < right; x += 8)
		rect(context, x, top + 5, 3, 3, '#c0b494');
	rect(context, left, top + 8, wide, 1, '#7c725e');
	rect(context, left - 1, 86, wide + 2, 2, '#ccc0a0');
	rect(context, left - 1, 88, wide + 2, 1, '#7c725e');

	paintWindow(context, 116, 54);
	paintWindow(context, 224, 54, true);
	paintWindow(context, 116, 95);
	paintWindow(context, 224, 95);

	//the window over the door has a wrought balcony
	rect(context, 175, 52, 20, 32, '#d0c4a4');
	rect(context, 177, 54, 16, 30, '#1c2440');
	rect(context, 184, 54, 2, 30, '#d0c4a4');
	polygon(context, [177, 54, 182, 54, 178, 80, 177, 80], '#6c6880');
	polygon(context, [188, 54, 193, 54, 193, 80, 192, 80], '#6c6880');
	rect(context, 168, 83, 34, 3, '#c8bc9c');
	rect(context, 168, 72, 34, 1, '#22262a');
	for (let x = 168; x < 203; x += 3)
		rect(context, x, 72, 1, 11, '#22262a');
	for (let x = 171; x < 200; x += 9)
		ellipse(context, x + 1, 77, 2, 2, '#22262a');
}

//a window of 20 by 26 with curtains between two green shutters, and a box of flowers under it
function paintWindow(context, x, y, lit = false) {
	rect(context, x - 2, y - 3, 24, 2, '#d4c8a8');
	rect(context, x - 1, y - 1, 22, 28, '#d0c4a4');
	rect(context, x, y, 20, 26, lit ? '#f8d880' : '#1c2440');
	polygon(context, [x, y, x + 8, y, x + 2, y + 14, x + 3, y + 26, x, y + 26], lit ? '#e09a50' : '#58587a');
	polygon(context, [x + 20, y, x + 12, y, x + 18, y + 14, x + 17, y + 26, x + 20, y + 26], lit ? '#e09a50' : '#58587a');
	rect(context, x, y, 20, 3, lit ? '#c87c40' : '#46466a');
	paintBars(context, x, y);

	for (const side of [x - 10, x + 22]) {
		rect(context, side, y - 1, 8, 28, '#33523e');
		rect(context, side, y - 1, 8, 1, '#4c7256');
		for (let slat = y + 2; slat < y + 25; slat += 3)
			rect(context, side + 1, slat, 6, 1, '#233a2c');
	}

	rect(context, x - 2, y + 30, 24, 5, '#6c4430');
	rect(context, x - 2, y + 30, 24, 1, '#8c5c40');
	for (let flower = 0; flower < 12; flower++) {
		const left = x - 2 + flower * 2,
			high = flower * 7 % 4;

		rect(context, left, y + 27 + high % 2, 2, 3, flower % 2 ? '#3c6a3c' : '#2c5230');
		if (flower % 3 !== 1)
			rect(context, left, y + 26 + high, 2, 2, flower % 2 ? '#e05870' : '#f0a0b0');
	}
}

function paintBars(context, x, y) {
	rect(context, x + 9, y, 2, 26, '#d0c4a4');
	rect(context, x, y + 9, 20, 1, '#d0c4a4');
}

//the carved door under a canopy of glass, the lamp, the doorbells, and a letterbox that nobody empties
function paintDoor(context) {
	const { x, y, width, height } = door;
	rect(context, x - 4, y - 3, width + 8, height + 3, '#d0c4a4');
	rect(context, x - 4, y - 3, 1, height + 3, '#e8dcc0');
	rect(context, x + width + 3, y - 3, 1, height + 3, '#8c8068');
	rect(context, x, y, width, height, '#5a3420');
	rect(context, x, y, width, 1, '#2c180e');
	rect(context, x, y, 1, height, '#2c180e');

	rect(context, x + 3, y + 4, 24, 10, '#2c180e');
	rect(context, x + 4, y + 5, 22, 8, '#2e3a58');
	for (let bar = x + 7; bar < x + 26; bar += 4)
		rect(context, bar, y + 5, 1, 8, '#7a4a2c');
	for (const left of [x + 3, x + 16]) {
		for (const [top, tall] of [[y + 17, 16], [y + 37, 18]]) {
			rect(context, left, top, 11, tall, '#3a2012');
			rect(context, left + 1, top + 1, 10, tall - 1, '#7c4c2e');
			rect(context, left + 2, top + 2, 7, tall - 4, '#64391f');
			polygon(context, [left + 5, top + 4, left + 8, top + tall / 2, left + 5, top + tall - 4, left + 2, top + tall / 2], '#8c5a36');
		}
	}

	ellipse(context, x + 15, y + 22, 2, 2, '#e8c050');
	ellipse(context, x + 15, y + 26, 3, 3, '#c89830');
	ellipse(context, x + 15, y + 26, 2, 2, '#64391f');
	rect(context, x + 26, y + 34, 2, 6, '#e8c050');
	rect(context, x + 4, y + height - 4, 22, 3, '#b08830');

	polygon(context, [162, 80, 208, 80, 212, 85, 158, 85], '#6a8ca0');
	for (let pane = 0; pane < 6; pane++)
		track(context, [[162 + pane * 9, 80], [158 + pane * 10.6, 85]], '#24282c', 1);
	rect(context, 158, 85, 55, 1, '#24282c');
	for (const edge of [163, 206])
		track(context, [[edge, 86], [edge, 94]], '#24282c', 1);

	//unlit: paintLife lights it
	rect(context, lamp.x, lamp.y - 3, 4, 2, '#24282c');
	rect(context, lamp.x - 1, lamp.y - 1, 6, 1, '#24282c');
	rect(context, lamp.x, lamp.y, 4, 6, '#56607a');
	rect(context, lamp.x, lamp.y + 6, 4, 1, '#24282c');

	//the third one is his
	rect(context, 205, 106, 9, 16, '#8c6a28');
	rect(context, 205, 106, 9, 1, '#f0d078');
	rect(context, 205, 106, 1, 16, '#d0a848');
	for (let bell = 0; bell < 4; bell++) {
		const his = bell === 2,
			y = 108 + bell * 3 + (bell > 2 ? 1 : 0);

		rect(context, 207, y, 3, 2, his ? '#ffffff' : '#c0b490');
		rect(context, 211, y, 2, 2, his ? '#ff5040' : '#e8e0d0');
	}

	rect(context, 205, 128, 13, 9, '#a03028');
	rect(context, 205, 128, 13, 1, '#d05848');
	rect(context, 207, 130, 9, 1, '#401410');
	polygon(context, [207, 130, 209, 123, 212, 124, 211, 130], '#f0ecdc');
	polygon(context, [211, 130, 213, 124, 217, 126, 215, 130], '#d0c8b0');
	polygon(context, [208, 130, 207, 126, 210, 126, 211, 130], '#c8d4e8');
}

//the lawn with its hedges, roses and a gnome behind an iron fence, and the steps with the issues that nobody bought
function paintGarden(context, width) {
	const random = seeded(14);
	dither(context, 0, wall.foot, width, streetFloor - wall.foot, '#2a4430', '#223a2a', 0.4);
	for (const [from, to] of [[64, 136], [228, 266]]) {
		rect(context, from, 136, to - from, 16, '#28482e');
		rect(context, from, 135, to - from, 2, '#42683e');
		for (let leaf = 0; leaf < (to - from) * 1.5; leaf++)
			rect(context, from + random() * (to - from - 1), 137 + random() * 14, 2, 1, random() > 0.5 ? '#38603a' : '#1c3424');
	}

	for (const [x, y] of [[80, 128], [86, 122], [92, 130], [84, 134], [90, 125], [77, 133]]) {
		ellipse(context, x, y + 2, 5, 4, '#2e5234');
		ellipse(context, x, y, 2, 2, '#c83850');
		rect(context, x, y - 1, 1, 1, '#f88898');
	}

	polygon(context, [162, wall.foot, 208, wall.foot, 222, streetFloor, 148, streetFloor], '#8c8474');
	for (let step = 0; step < 4; step++) {
		rect(context, 164 - step * 3, wall.foot + step * 2, 42 + step * 6, 1, '#bcb29a');
		rect(context, 164 - step * 3, wall.foot + 1 + step * 2, 42 + step * 6, 1, '#6c6454');
	}

	//each bundle is tied with a string, with a sword on the cover
	for (const [x, y, copies, color] of [[141, 151, 5, '#7a2a6a'], [151, 148, 4, '#2a5a8a'], [142, 141, 3, '#a05a20']]) {
		for (let copy = 0; copy < copies; copy++) {
			rect(context, x + copy % 2, y - copy * 2, 13, 2, '#e0d8c0');
			rect(context, x + copy % 2, y + 1 - copy * 2, 13, 1, '#988c78');
		}

		const top = y - copies * 2 - 2;
		polygon(context, [x + 2, top, x + 13, top, x + 13, top + 4, x, top + 4], color);
		rect(context, x + 4, top + 2, 7, 1, '#f0f0f8');
		rect(context, x + 5, top + 1, 1, 3, '#f0d060');
		rect(context, x + 6, top + 4, 1, y + 1 - top - 3, '#5a4028');
	}

	//the gnome
	polygon(context, [218, 142, 225, 142, 226, 152, 217, 152], '#3858a0');
	rect(context, 217, 147, 9, 1, '#2a1c14');
	rect(context, 219, 138, 5, 4, '#f0b890');
	polygon(context, [219, 141, 224, 141, 223, 147, 221, 148, 220, 146], '#f4f4f0');
	polygon(context, [218, 138, 225, 138, 222, 129], '#d03030');
	rect(context, 220, 139, 1, 1, '#202020');
	rect(context, 223, 139, 1, 1, '#202020');
	rect(context, 217, 152, 4, 2, '#3a2418');
	rect(context, 222, 152, 4, 2, '#3a2418');

	for (const [from, to] of [[0, 134], [234, 266]]) {
		for (const y of [139, 152])
			rect(context, from, y, to - from, 1, '#14181c');
		for (let x = from + 1; x < to; x += 5) {
			rect(context, x, 135, 1, 20, '#14181c');
			rect(context, x - 1, 136, 3, 1, '#14181c');
			rect(context, x, 134, 1, 1, '#8c8460');
		}
	}

	//the gate stands open towards us
	for (const [post, leaf] of [[132, 122], [232, 244]]) {
		polygon(context, [post + 2, 136, leaf + 2, 139, leaf + 2, 160, post + 2, 156], '#14181c28');
		for (const y of [0, 15])
			track(context, [[post + 2, 138 + y], [leaf + 2, 141 + y * 1.1]], '#14181c', 1);
		for (let bar = 0; bar < 5; bar++) {
			const x = post + 2 + (leaf - post) * bar / 4;
			rect(context, x, 135 + bar * 0.8, 1, 21 + bar * 0.7, '#14181c');
		}

		rect(context, post, 130, 5, 26, '#8c8270');
		rect(context, post + 4, 130, 1, 26, '#5c5448');
		rect(context, post - 1, 128, 7, 3, '#b4a88c');
		ellipse(context, post + 2, 126, 2, 2, '#b4a88c');
	}
}

//something western under a cover, in the drive beside the house
function paintCar(context) {
	rect(context, 266, 148, 54, 8, '#54505c');
	ellipse(context, 298, 155, 30, 3, '#22222c');
	for (const x of [281, 318]) {
		ellipse(context, x, 151, 6, 5, '#101014');
		ellipse(context, x, 151, 3, 3, '#b0b4bc');
	}

	polygon(context, [269, 148, 270, 137, 274, 134, 287, 132, 296, 120, 320, 119, 320, 149, 290, 147, 286, 149, 277, 147, 272, 149], '#7c8498', '#747c90', 0.3);
	polygon(context, [270, 137, 274, 134, 287, 132, 296, 120, 320, 119, 320, 122, 298, 123, 289, 135, 272, 138], '#a4acbc');
	for (const fold of [[[289, 135], [286, 148]], [[298, 123], [301, 147]], [[311, 122], [308, 148]], [[277, 136], [275, 147]]])
		track(context, fold, '#5c6478', 1);
	rect(context, 266, 144, 6, 3, '#d8dce4');
	rect(context, 266, 146, 6, 1, '#70747c');
	track(context, [[270, 141], [290, 143], [320, 142]], '#c8b070', 1);
}

//clean slabs, a kerb and the road
function paintStreet(context, width, height) {
	dither(context, 0, streetFloor, width, 36, '#6c6a7c', '#646274', 0.35);
	rect(context, 0, streetFloor, width, 1, '#8a8698');
	for (const y of [164, 175])
		rect(context, 0, y, width, 1, '#565468');
	for (const [from, to, shift] of [[157, 164, 0], [165, 175, 9], [176, 192, 0]]) {
		for (let x = -40 + shift; x < 360; x += 18)
			track(context, [[160 + (x - 160) * (1 + (from - 156) / 160), from], [160 + (x - 160) * (1 + (to - 156) / 160), to]], '#565468', 1);
	}

	rect(context, 0, 191, width, 2, '#9c98a8');
	rect(context, 0, 193, width, 3, '#504e60');
	dither(context, 0, 196, width, height - 196, '#33323e', '#2c2b36', 0.4);
}

//what moves here: Ludwig behind the curtains until he comes down, the neighbour's television, smoke, and the light at the door
function paintLife(context, time, g) {
	const down = g.actor('ludwig').visible,
		blink = Math.floor(time / 90);

	rect(context, 34, 116, 16, 22, ['#3a5a9a', '#5c84c8', '#42629c', '#7ca0d8', '#34508c'][blink * 7 % 11 % 5]);
	rect(context, 41, 116, 2, 22, '#6a627e');
	rect(context, 38, 131, 9, 7, '#1c2036');

	for (let puff = 0; puff < 4; puff++) {
		const rise = (time / 110 + puff * 11) % 44;
		context.globalAlpha = 0.35 * (1 - rise / 44);
		ellipse(context, 228 + rise * 0.8 + Math.sin(rise / 5) * 2, 3 - rise / 7, 2 + rise / 9, 2 + rise / 12, '#b8b4c8');
	}

	context.globalAlpha = 1;
	if (!down) {
		paintSilhouette(context, time);
		return;
	}

	//the door stands open into a warm hall
	const { x, y, width, height } = door;
	rect(context, x, y, width, height, '#e8b060');
	dither(context, x, y, width, height - 10, '#e8b060', '#d89c50', 0.3);
	rect(context, x, y + height - 10, width, 10, '#8c4c34');
	rect(context, x + 18, y + 12, 8, 11, '#6c4020');
	rect(context, x + 19, y + 13, 6, 9, '#90b0a0');
	polygon(context, [x, y, x + 6, y + 3, x + 6, y + height - 1, x, y + height], '#5a3420');
	rect(context, x + 4, y + 34, 1, 4, '#e8c050');

	context.globalAlpha = 0.16;
	ellipse(context, lamp.x + 2, lamp.y + 3, 24, 22, '#ffe0a0');
	ellipse(context, 185, 164, 56, 10, '#ffe0a0');
	polygon(context, [x, wall.foot, x + width, wall.foot, x + width + 22, 178, x - 22, 178], '#ffe0a0');
	context.globalAlpha = 1;
	rect(context, lamp.x, lamp.y, 4, 6, '#fff4c0');
	for (let moth = 0; moth < 3; moth++) {
		const angle = time / (240 + moth * 70) + moth * 2;
		rect(context, Math.round(lamp.x + 2 + Math.cos(angle) * (6 + moth * 2)), Math.round(lamp.y + 3 + Math.sin(angle * 1.7) * 6), 1 + (blink + moth) % 2, 1, '#f0e8d0');
	}
}

//he walks from one side of his bedroom to the other, getting ready for bed
function paintSilhouette(context, time) {
	const left = 224,
		top = 54,
		turn = time / 2600 % 2,
		x = Math.round(left - 8 + (turn < 1 ? turn : 2 - turn) * 36);

	context.save();
	context.beginPath();
	context.rect(left, top + 3, 20, 23);
	context.clip();
	context.globalAlpha = 0.6;
	ellipse(context, x, top + 9, 3, 4, '#6a3c20');
	polygon(context, [x - 2, top + 12, x + 3, top + 12, x + 6, top + 16, x + 6, top + 26, x - 5, top + 26, x - 5, top + 16], '#6a3c20');
	context.restore();
	paintBars(context, left, top);
}
