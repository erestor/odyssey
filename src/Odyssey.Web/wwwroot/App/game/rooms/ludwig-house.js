import { blend, clipped, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { paintShaded } from '../view.js';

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

//The light: a clear night, late after the fight on Cejl, with the moon low on the left behind the camera. It lights the front coolly,
//more on the left, and the cornice, the shutters, the dormer and the chimney cast their shadows to the right. The warm lights are
//Ludwig's bedroom upstairs and the neighbour's window on the right; the town glows low in the sky.
function paintBackground(context, width, height) {
	const random = seeded(5);
	blend(context, 0, 0, width, 134, ['#080a20', '#121838', '#222a54', '#3e3a68', '#5c4a74'], 40);
	glow(context, 160, 136, 200, 34, '#8a6a8c', 0.45, 12);
	for (let star = 0; star < 40; star++)
		rect(context, Math.floor(random() * width), Math.floor(random() * 62), 1, 1, random() > 0.7 ? '#f0f0ff' : '#7c84b4');

	blend(context, 0, 130, width, 20, ['#26243e', '#181a2c'], 8);
	paintNeighbours(context, width);
	paintRoof(context);
	paintWalls(context);
	paintDoor(context);
	paintGarden(context, width);
	paintCar(context);
	paintStreet(context, width, height);
	finish(context, width, height, { light: '#d8e0f8', shade: '#0c0e2a', tone: 0.15, vignette: 0.45, colors: 192 });
}

//a pane of glass shaded through the colors from its top down, row by row
function paintPane(context, x, y, width, height, colors) {
	ramp(colors, height).forEach((color, row) => rect(context, x, y + row, width, 1, color));
}

//the neighbours at both edges, with a tree between, the moon on their left sides; somebody on the left watches television,
//and on the right a lamp is still on
function paintNeighbours(context, width) {
	for (const [x, y, wide, tall] of [[68, 62, 10, 62], [276, 70, 9, 60]]) {
		const crown = [[x + 3, y + 18, wide + 4, 22, '#18222c'], [x - 1, y + 10, wide, 14, '#1e2a34'],
			[x + 6, y + 28, wide, 16, '#141c26']];

		rect(context, x + 2, y + tall - 14, 3, 50, '#12101c');
		rect(context, x + 2, y + tall - 14, 1, 50, '#3a3a50');
		for (const [cx, cy, rx, ry] of crown)
			ellipse(context, cx - 1, cy - 1, rx, ry, '#3a4c5a');
		for (const [cx, cy, rx, ry, color] of crown)
			ellipse(context, cx, cy, rx, ry, color);
	}

	polygon(context, [0, 44, 42, 44, 62, 66, 62, 70, 0, 70], '#2c2236');
	rect(context, 0, 44, 42, 1, '#5a4c68');
	blend(context, 0, 68, 58, 80, ['#4c4864', '#3a3852', '#2c2a42'], 10);
	rect(context, 0, 68, 58, 3, '#5c5678');
	rect(context, 0, 108, 58, 2, '#363250');
	glow(context, 42, 127, 22, 18, '#6c90d0', 0.35);
	for (const [x, y] of [[6, 78], [34, 78], [6, 116], [34, 116]]) {
		rect(context, x - 2, y - 2, 20, 26, '#5e5878');
		rect(context, x - 2, y - 2, 1, 26, '#7a7494');
		paintPane(context, x, y, 16, 22, ['#3a4472', '#1a1e38', '#12142a']);
		rect(context, x + 7, y, 2, 22, '#5e5878');
		rect(context, x, y, 2, 22, fade('#080818', 0.35));
	}

	polygon(context, [288, 74, 304, 54, width, 54, width, 78, 288, 78], '#2a2034');
	track(context, [[288, 74], [304, 54]], '#5a4c68', 1);
	blend(context, 292, 76, width - 292, 72, ['#3e3a56', '#2e2c44', '#24223a'], 8);
	rect(context, 292, 76, width - 292, 3, '#4e4868');
	glow(context, 306, 97, 22, 20, '#f8c060', 0.5);
	rect(context, 298, 86, 16, 22, '#4e4866');
	rect(context, 298, 86, 1, 22, '#6a6484');
	paintPane(context, 300, 88, 12, 18, ['#fcecb0', '#f4c068', '#d89048']);
	rect(context, 305, 88, 2, 18, '#5a3a30');
	rect(context, 300, 96, 12, 1, '#5a3a30');
}

//tiles row by row, lit from the left, a dormer in the middle and a chimney, which throw their shadows to the right
function paintRoof(context) {
	const top = 8,
		foot = wall.top + 2,
		dark = '#140818';

	paintShaded(context, [86, foot, 112, top, 248, top, 274, foot], ['#7c4648', '#60363c', '#442632'], 16, true);
	for (let y = top + 1; y < foot; y += 4) {
		const inset = Math.round(26 * (foot - y) / (foot - top)),
			shift = (y - top) % 8 < 4 ? 0 : 3;

		rect(context, 86 + inset, y + 3, 188 - inset * 2, 1, fade(dark, 0.4));
		for (let x = 92 + inset + shift; x < 270 - inset; x += 6)
			rect(context, x, y, 1, 3, fade(dark, 0.25));
		for (let x = 95 + inset + shift; x < 268 - inset; x += 18)
			rect(context, x, y, 3, 1, fade('#e8c0c8', 0.18));
	}

	track(context, [[86, foot], [112, top]], fade('#d8c8e0', 0.35), 1);
	track(context, [[248, top], [274, foot]], fade(dark, 0.4), 1);
	rect(context, 110, top - 1, 140, 2, '#8a5a64');
	rect(context, 110, top - 1, 140, 1, '#b08890');

	polygon(context, [235, 7, 242, 10, 242, 26, 235, 24], fade(dark, 0.35));
	rect(context, 222, 5, 13, 19, '#6a5058');
	rect(context, 222, 5, 1, 19, '#8a7480');
	rect(context, 231, 5, 4, 19, '#3a2a36');
	for (let y = 8; y < 24; y += 4)
		rect(context, 222, y, 13, 1, fade(dark, 0.4));
	rect(context, 220, 4, 17, 3, '#8a7884');
	rect(context, 220, 4, 17, 1, '#b4a4b4');
	rect(context, 233, 4, 4, 3, fade(dark, 0.35));
	rect(context, 220, 24, 17, 1, '#3a1e28');

	polygon(context, [200, 20, 207, 23, 207, 40, 200, 40], fade(dark, 0.3));
	rect(context, 170, 18, 30, 22, '#8a8494');
	rect(context, 194, 18, 6, 22, fade('#0c0a24', 0.25));
	rect(context, 170, 20, 30, 2, fade('#0c0a24', 0.3));
	polygon(context, [165, 20, 185, 5, 205, 20], '#562a36');
	track(context, [[165, 20], [185, 5]], '#9a6a78', 1);
	polygon(context, [171, 19, 185, 8, 199, 19], '#a8a2b0');
	polygon(context, [185, 8, 199, 19, 185, 19], fade('#0c0a24', 0.25));
	rect(context, 176, 21, 18, 16, '#b4b0bc');
	rect(context, 176, 21, 1, 16, '#d0ccd4');
	paintPane(context, 178, 23, 14, 13, ['#4a5888', '#1c2244', '#121630']);
	rect(context, 184, 23, 2, 13, '#b4b0bc');
	rect(context, 178, 29, 14, 1, '#b4b0bc');
	rect(context, 179, 24, 2, 4, fade('#b8c8f0', 0.4));
	rect(context, 178, 23, 14, 2, fade('#080818', 0.3));
}

//plaster with stone corners, a moulding between the floors, and the windows; the cornice throws its shadow down the wall,
//and the bedroom window its light round it
function paintWalls(context) {
	const { left, right, top, foot } = wall,
		wide = right - left,
		shadow = '#140f2c',
		random = seeded(9);

	paintShaded(context, [left, top, right, top, right, foot, left, foot], ['#9c96a4', '#84809a', '#6a6882'], 16, true);
	for (let speck = 0; speck < 160; speck++) {
		const x = left + Math.floor(random() * wide),
			y = top + Math.floor(random() * (foot - top));

		rect(context, x, y, 1, 1, fade(speck % 2 ? '#f0ecf8' : shadow, 0.12));
	}

	rect(context, left, top + 8, wide, 8, fade(shadow, 0.16));
	rect(context, left, top + 8, wide, 3, fade(shadow, 0.14));
	glow(context, 234, 67, 34, 30, '#f8c068', 0.5, 10);

	rect(context, left, foot - 14, wide, 14, '#5c5868');
	for (let y = foot - 14; y < foot; y += 7) {
		rect(context, left, y, wide, 1, fade('#100c24', 0.45));
		rect(context, left, y + 1, wide, 1, fade('#c8c4d8', 0.2));
		for (let x = left + (y % 2 ? 6 : 14); x < right; x += 17)
			rect(context, x, y, 1, 7, fade('#100c24', 0.45));
	}

	for (let y = top + 6, index = 0; y < foot - 14; y += 8, index++) {
		const size = index % 2 ? 8 : 12;
		rect(context, left - 1, y, size, 7, '#c4c0c8');
		rect(context, left - 1, y, 1, 7, '#e0dce4');
		rect(context, left - 1 + size, y, 1, 7, fade(shadow, 0.3));
		rect(context, right + 1 - size, y, size, 7, '#9e9aac');
		rect(context, left - 1, y + 7, size, 1, fade(shadow, 0.5));
		rect(context, right + 1 - size, y + 7, size, 1, fade(shadow, 0.5));
	}

	//the cornice with its brackets, and the moulding
	rect(context, left - 8, top, wide + 16, 3, '#c0bcc8');
	rect(context, left - 8, top, wide + 16, 1, '#e0dce8');
	rect(context, left - 5, top + 3, wide + 10, 2, '#7a7890');
	for (let x = left; x < right; x += 8) {
		rect(context, x, top + 5, 3, 3, '#aca8b8');
		rect(context, x + 3, top + 5, 2, 4, fade(shadow, 0.3));
	}

	rect(context, left, top + 8, wide, 1, fade(shadow, 0.4));
	rect(context, left - 1, 86, wide + 2, 2, '#bcb8c4');
	rect(context, left - 1, 86, wide + 2, 1, '#d8d4e0');
	rect(context, left - 1, 88, wide + 2, 1, '#5e5a70');
	rect(context, left - 1, 89, wide + 2, 1, fade(shadow, 0.2));

	paintWindow(context, 116, 54);
	paintWindow(context, 224, 54, true);
	paintWindow(context, 116, 95);
	paintWindow(context, 224, 95);

	//the window over the door has a wrought balcony
	rect(context, 175, 52, 20, 32, '#b4b0bc');
	rect(context, 175, 52, 1, 32, '#d0ccd4');
	paintPane(context, 177, 54, 16, 30, ['#4a5888', '#1c2244', '#121630']);
	rect(context, 184, 54, 2, 30, '#b4b0bc');
	polygon(context, [177, 54, 182, 54, 178, 80, 177, 80], fade('#8a8ab4', 0.4));
	polygon(context, [188, 54, 193, 54, 193, 80, 192, 80], fade('#8a8ab4', 0.4));
	rect(context, 177, 54, 2, 30, fade('#080818', 0.3));
	rect(context, 168, 83, 34, 3, '#b4b0bc');
	rect(context, 168, 83, 34, 1, '#d8d4e0');
	rect(context, 168, 72, 34, 1, '#0e1018');
	for (let x = 168; x < 203; x += 3)
		rect(context, x, 72, 1, 11, '#0e1018');
	for (let x = 171; x < 200; x += 9)
		ellipse(context, x + 1, 77, 2, 2, '#0e1018');
}

//a window of 20 by 26 with curtains between two green shutters, and a box of flowers under it. The shutters and the box throw
//their shadows to the right and down, and a lit window lights the inner edges of its shutters.
function paintWindow(context, x, y, lit = false) {
	const shadow = '#140f2c';
	rect(context, x - 2, y - 3, 24, 2, '#c4c0cc');
	rect(context, x - 2, y - 3, 24, 1, '#e0dce8');
	rect(context, x - 1, y - 1, 22, 28, '#b4b0bc');
	rect(context, x - 1, y - 1, 1, 28, '#d0ccd4');
	paintPane(context, x, y, 20, 26, lit ? ['#fff0b8', '#f8c870', '#e09850'] : ['#4a5888', '#1c2244', '#121630']);
	polygon(context, [x, y, x + 8, y, x + 2, y + 14, x + 3, y + 26, x, y + 26], lit ? '#e0904c' : fade('#8a8ab4', 0.4));
	polygon(context, [x + 20, y, x + 12, y, x + 18, y + 14, x + 17, y + 26, x + 20, y + 26], lit ? '#e0904c' : fade('#8a8ab4', 0.4));
	rect(context, x, y, 20, 3, lit ? '#b86c3c' : '#2c2c58');
	paintBars(context, x, y, lit);
	if (!lit)
		rect(context, x, y + 3, 2, 23, fade('#080818', 0.3));

	for (const side of [x - 10, x + 22]) {
		rect(context, side, y - 1, 8, 28, '#2a4438');
		rect(context, side, y - 1, 1, 28, '#4a6a5a');
		rect(context, side, y - 1, 8, 1, '#4a6a5a');
		for (let slat = y + 2; slat < y + 25; slat += 3)
			rect(context, side + 1, slat, 6, 1, fade('#08140e', 0.55));
		rect(context, side + 8, y, 2, 28, fade(shadow, 0.3));
	}

	if (lit) {
		rect(context, x - 3, y - 1, 1, 28, fade('#f8c068', 0.5));
		rect(context, x + 22, y - 1, 1, 28, fade('#f8c068', 0.6));
	}

	rect(context, x - 2, y + 30, 24, 5, '#4a3034');
	rect(context, x - 2, y + 30, 24, 1, '#6e4c4c');
	rect(context, x - 1, y + 35, 24, 2, fade(shadow, 0.35));
	for (let flower = 0; flower < 12; flower++) {
		const left = x - 2 + flower * 2,
			high = flower * 7 % 4;

		rect(context, left, y + 27 + high % 2, 2, 3, flower % 2 ? '#2e5038' : '#1e3a2a');
		if (flower % 3 !== 1)
			rect(context, left, y + 26 + high, 2, 2, flower % 2 ? '#b84468' : '#d890ac');
	}
}

//the cross bars of a window, dark against a lit one
function paintBars(context, x, y, lit) {
	const color = lit ? '#6a3a2a' : '#b4b0bc';
	rect(context, x + 9, y, 2, 26, color);
	rect(context, x, y + 9, 20, 1, color);
}

//the carved door under a canopy of glass, the lamp, the doorbells, and a letterbox that nobody empties; the surround throws its shadow
//over the left of the door, and the canopy over its top
function paintDoor(context) {
	const { x, y, width, height } = door,
		dark = '#0a0618';

	rect(context, x - 4, y - 3, width + 8, height + 3, '#b4b0bc');
	rect(context, x - 4, y - 3, 1, height + 3, '#d8d4e0');
	rect(context, x + width + 3, y - 3, 1, height + 3, '#6a667c');
	paintShaded(context, [x, y, x + width, y, x + width, y + height, x, y + height], ['#5a3a2e', '#4a2e28', '#3a2224'], 8, true);
	rect(context, x, y, width, 1, '#1e0e0c');
	rect(context, x, y, 1, height, '#1e0e0c');

	rect(context, x + 3, y + 4, 24, 10, '#1e0e0c');
	paintPane(context, x + 4, y + 5, 22, 8, ['#3a4a74', '#1a2040']);
	for (let bar = x + 7; bar < x + 26; bar += 4)
		rect(context, bar, y + 5, 1, 8, '#5a3a2c');
	for (const left of [x + 3, x + 16]) {
		for (const [top, tall] of [[y + 17, 16], [y + 37, 18]]) {
			rect(context, left, top, 11, tall, '#22100c');
			rect(context, left + 1, top + 1, 10, tall - 1, '#74493a');
			rect(context, left + 9, top + 2, 2, tall - 2, fade(dark, 0.45));
			rect(context, left + 2, top + tall - 2, 7, 2, fade(dark, 0.45));
			rect(context, left + 2, top + 2, 7, tall - 4, '#4c2e26');
			polygon(context, [left + 5, top + 4, left + 8, top + tall / 2, left + 5, top + tall - 4, left + 2, top + tall / 2], '#6e4a3a');
		}
	}

	ellipse(context, x + 15, y + 22, 2, 2, '#c8a048');
	ellipse(context, x + 15, y + 26, 3, 3, '#a07c30');
	ellipse(context, x + 15, y + 26, 2, 2, '#4c2e26');
	rect(context, x + 14, y + 21, 1, 1, '#f0d890');
	rect(context, x + 26, y + 34, 2, 6, '#c8a048');
	rect(context, x + 26, y + 34, 1, 6, '#f0d890');
	rect(context, x + 4, y + height - 4, 22, 3, '#8c7034');
	rect(context, x + 4, y + height - 4, 22, 1, '#c8a858');
	rect(context, x, y, 4, height, fade(dark, 0.35));

	polygon(context, [162, 80, 208, 80, 212, 85, 158, 85], '#4a5c7c');
	polygon(context, [162, 80, 184, 80, 182, 85, 158, 85], fade('#b8c8e8', 0.25));
	for (let pane = 0; pane < 6; pane++)
		track(context, [[162 + pane * 9, 80], [158 + pane * 10.6, 85]], '#14161c', 1);
	rect(context, 158, 85, 55, 1, '#14161c');
	rect(context, 158, 86, 55, 3, fade(dark, 0.3));
	for (const edge of [163, 206])
		track(context, [[edge, 86], [edge, 94]], '#14161c', 1);

	//unlit: paintLife lights it
	rect(context, lamp.x, lamp.y - 3, 4, 2, '#14161c');
	rect(context, lamp.x - 1, lamp.y - 1, 6, 1, '#14161c');
	rect(context, lamp.x, lamp.y, 4, 6, '#3a4260');
	rect(context, lamp.x, lamp.y, 1, 3, '#7a84a8');
	rect(context, lamp.x, lamp.y + 6, 4, 1, '#14161c');
	rect(context, lamp.x + 5, lamp.y, 2, 7, fade(dark, 0.3));

	//the third one is his, and its button glows
	rect(context, 205, 106, 9, 16, '#7a6030');
	rect(context, 205, 106, 9, 1, '#d8bc70');
	rect(context, 205, 106, 1, 16, '#b0944c');
	rect(context, 214, 107, 2, 16, fade(dark, 0.3));
	glow(context, 212, 115, 5, 4, '#ff6048', 0.6);
	for (let bell = 0; bell < 4; bell++) {
		const his = bell === 2,
			y = 108 + bell * 3 + (bell > 2 ? 1 : 0);

		rect(context, 207, y, 3, 2, his ? '#f0f0e8' : '#a8a090');
		rect(context, 211, y, 2, 2, his ? '#ff5040' : '#d0c8bc');
	}

	rect(context, 205, 128, 13, 9, '#882a30');
	rect(context, 205, 128, 13, 1, '#c05058');
	rect(context, 205, 128, 1, 9, '#a83a40');
	rect(context, 218, 129, 2, 9, fade(dark, 0.3));
	rect(context, 207, 130, 9, 1, '#2a0c10');
	polygon(context, [207, 130, 209, 123, 212, 124, 211, 130], '#d8d8e0');
	polygon(context, [211, 130, 213, 124, 217, 126, 215, 130], '#aca8b8');
	polygon(context, [208, 130, 207, 126, 210, 126, 211, 130], '#a8b4d0');
}

//the lawn with its hedges, roses and a gnome behind an iron fence, and the steps with the issues that nobody bought;
//the moon lights the tops and the left sides
function paintGarden(context, width) {
	const random = seeded(14),
		dark = '#0a0618';

	blend(context, 0, wall.foot, width, streetFloor - wall.foot, ['#1c3024', '#141e1c'], 4);
	for (const [from, to] of [[64, 136], [228, 266]]) {
		blend(context, from, 136, to - from, 16, ['#284634', '#1a2c22', '#121e1a'], 8);
		rect(context, from, 135, to - from, 1, '#4c6e58');
		rect(context, from, 136, to - from, 1, '#38584a');
		for (let leaf = 0; leaf < (to - from) * 1.5; leaf++) {
			const x = from + Math.floor(random() * (to - from - 1)),
				y = 137 + Math.floor(random() * 14);

			rect(context, x, y, 2, 1, random() > 0.5 ? fade('#6a9078', 0.35) : fade('#081008', 0.4));
		}
	}

	for (const [x, y] of [[80, 128], [86, 122], [92, 130], [84, 134], [90, 125], [77, 133]]) {
		ellipse(context, x, y + 2, 5, 4, '#1e3a2a');
		ellipse(context, x - 1, y + 1, 3, 2, '#2e5040');
		ellipse(context, x, y, 2, 2, '#a82c48');
		rect(context, x - 1, y - 1, 1, 1, '#e88098');
	}

	polygon(context, [162, wall.foot, 208, wall.foot, 222, streetFloor, 148, streetFloor], '#4e4c5c');
	for (let step = 0; step < 4; step++) {
		rect(context, 164 - step * 3, wall.foot + step * 2, 42 + step * 6, 1, '#9e9aac');
		rect(context, 164 - step * 3, wall.foot + 1 + step * 2, 42 + step * 6, 1, '#3a384a');
	}

	//each bundle is tied with a string, with a sword on the cover
	for (const [x, y, copies, color] of [[141, 151, 5, '#6a2a60'], [151, 148, 4, '#2a4c7a'], [142, 141, 3, '#8a4e22']]) {
		for (let copy = 0; copy < copies; copy++) {
			rect(context, x + copy % 2, y - copy * 2, 13, 2, '#c8c4cc');
			rect(context, x + copy % 2, y + 1 - copy * 2, 13, 1, '#6e6a7c');
		}

		const top = y - copies * 2 - 2;
		polygon(context, [x + 2, top, x + 13, top, x + 13, top + 4, x, top + 4], color);
		rect(context, x + 4, top + 2, 7, 1, '#d8d8e8');
		rect(context, x + 5, top + 1, 1, 3, '#d8b858');
		rect(context, x + 6, top + 4, 1, y + 1 - top - 3, '#3a2c24');
	}

	//the gnome
	polygon(context, [218, 142, 225, 142, 226, 152, 217, 152], '#2e4888');
	rect(context, 217, 147, 9, 1, '#1a120e');
	rect(context, 219, 138, 5, 4, '#d0a088');
	polygon(context, [219, 141, 224, 141, 223, 147, 221, 148, 220, 146], '#dcdce4');
	polygon(context, [218, 138, 225, 138, 222, 129], '#b02838');
	track(context, [[218, 137], [222, 129]], '#e05868', 1);
	rect(context, 220, 139, 1, 1, '#18181c');
	rect(context, 223, 139, 1, 1, '#18181c');
	rect(context, 217, 152, 4, 2, '#2a1a14');
	rect(context, 222, 152, 4, 2, '#2a1a14');
	polygon(context, [222, 129, 225, 138, 226, 152, 222, 152], fade(dark, 0.3));

	for (const [from, to] of [[0, 134], [234, 266]]) {
		for (const y of [139, 152])
			rect(context, from, y, to - from, 1, '#0c0e14');
		for (let x = from + 1; x < to; x += 5) {
			rect(context, x, 135, 1, 20, '#0c0e14');
			rect(context, x - 1, 136, 3, 1, '#0c0e14');
			rect(context, x, 134, 1, 1, '#9a98ac');
		}
	}

	//the gate stands open towards us
	for (const [post, leaf] of [[132, 122], [232, 244]]) {
		polygon(context, [post + 2, 136, leaf + 2, 139, leaf + 2, 160, post + 2, 156], '#14181c28');
		for (const y of [0, 15])
			track(context, [[post + 2, 138 + y], [leaf + 2, 141 + y * 1.1]], '#0c0e14', 1);
		for (let bar = 0; bar < 5; bar++) {
			const x = post + 2 + (leaf - post) * bar / 4;
			rect(context, x, 135 + bar * 0.8, 1, 21 + bar * 0.7, '#0c0e14');
		}

		rect(context, post, 130, 5, 26, '#6e6c7e');
		rect(context, post, 130, 1, 26, '#9e9aae');
		rect(context, post + 4, 130, 1, 26, '#3e3c4e');
		rect(context, post + 5, 131, 2, 25, fade(dark, 0.3));
		rect(context, post - 1, 128, 7, 3, '#a8a4b4');
		rect(context, post - 1, 128, 7, 1, '#c8c4d4');
		ellipse(context, post + 2, 126, 2, 2, '#a8a4b4');
		rect(context, post + 1, 125, 1, 1, '#d8d4e4');
	}
}

//something western under a cover, in the drive beside the house, the moon on its top and its lower half in its own shade
function paintCar(context) {
	rect(context, 266, 148, 54, 8, '#3a3848');
	ellipse(context, 298, 155, 30, 3, '#121220');
	for (const x of [281, 318]) {
		ellipse(context, x, 151, 6, 5, '#0a0a0e');
		ellipse(context, x, 151, 3, 3, '#7c808c');
		rect(context, x - 2, 149, 1, 1, '#c0c4d0');
	}

	polygon(context, [269, 148, 270, 137, 274, 134, 287, 132, 296, 120, 320, 119, 320, 149, 290, 147, 286, 149, 277, 147, 272, 149], '#6a7288');
	polygon(context, [270, 137, 274, 134, 287, 132, 296, 120, 320, 119, 320, 122, 298, 123, 289, 135, 272, 138], '#9aa2b8');
	polygon(context, [270, 141, 290, 143, 320, 142, 320, 149, 290, 147, 286, 149, 277, 147, 272, 149, 269, 148], fade('#0a0c20', 0.25));
	for (const fold of [[[289, 135], [286, 148]], [[298, 123], [301, 147]], [[311, 122], [308, 148]], [[277, 136], [275, 147]]])
		track(context, fold, '#4a5268', 1);
	rect(context, 266, 144, 6, 3, '#b8bcc8');
	rect(context, 266, 146, 6, 1, '#5a5e6c');
	track(context, [[270, 141], [290, 143], [320, 142]], '#a8966a', 1);
}

//clean slabs, a kerb and the road, darker towards us
function paintStreet(context, width, height) {
	const joint = fade('#100e24', 0.35);
	blend(context, 0, streetFloor, width, 36, ['#5a5870', '#46445c', '#36344a'], 12);
	rect(context, 0, streetFloor, width, 1, '#78768e');
	for (const y of [164, 175])
		rect(context, 0, y, width, 1, joint);
	for (const [from, to, shift] of [[157, 164, 0], [165, 175, 9], [176, 192, 0]]) {
		for (let x = -40 + shift; x < 360; x += 18)
			track(context, [[160 + (x - 160) * (1 + (from - 156) / 160), from], [160 + (x - 160) * (1 + (to - 156) / 160), to]], joint, 1);
	}

	rect(context, 0, 191, width, 2, '#8a889c');
	rect(context, 0, 191, width, 1, '#a4a2b4');
	rect(context, 0, 193, width, 3, '#2e2c42');
	blend(context, 0, 196, width, height - 196, ['#24243a', '#1a1a2a'], 4);
}

//what moves here: Ludwig behind the curtains until he comes down, the neighbour's television, smoke, and the light at the door
function paintLife(context, time, g) {
	const down = g.actor('ludwig').visible,
		blink = Math.floor(time / 90);

	rect(context, 34, 116, 16, 22, ['#3a5a9a', '#5c84c8', '#42629c', '#7ca0d8', '#34508c'][blink * 7 % 11 % 5]);
	rect(context, 41, 116, 2, 22, '#5e5878');
	rect(context, 38, 131, 9, 7, '#12142a');

	for (let puff = 0; puff < 4; puff++) {
		const rise = (time / 110 + puff * 11) % 44;
		ellipse(context, 228 + rise * 0.8 + Math.sin(rise / 5) * 2, 3 - rise / 7, 2 + rise / 9, 2 + rise / 12,
			fade('#8c8cac', 0.35 * (1 - rise / 44)));
	}
	if (!down) {
		paintSilhouette(context, time);
		return;
	}

	//the door stands open into a warm hall
	const { x, y, width, height } = door;
	paintPane(context, x, y, width, height - 10, ['#f8d088', '#e8b060', '#d89850']);
	rect(context, x, y + height - 10, width, 10, '#8c4c34');
	rect(context, x, y + height - 10, width, 1, '#b06a44');
	rect(context, x + 18, y + 12, 8, 11, '#6c4020');
	rect(context, x + 19, y + 13, 6, 9, '#90b0a0');
	polygon(context, [x, y, x + 6, y + 3, x + 6, y + height - 1, x, y + height], '#4a2e28');
	rect(context, x + 4, y + 34, 1, 4, '#e8c050');

	for (const size of [1, 0.65, 0.35]) {
		ellipse(context, lamp.x + 2, lamp.y + 3, Math.round(24 * size), Math.round(22 * size), '#ffe0a01c');
		ellipse(context, 185, 164, Math.round(56 * size), Math.round(10 * size), '#ffe0a01c');
	}

	polygon(context, [x, wall.foot, x + width, wall.foot, x + width + 22, 178, x - 22, 178], '#ffe0a01c');
	polygon(context, [x + 4, wall.foot, x + width - 4, wall.foot, x + width + 8, 170, x - 8, 170], '#ffe0a01c');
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

	clipped(context, [[left, top + 3, 20, 23]], () => {
		ellipse(context, x, top + 9, 3, 4, '#6a3c2099');
		polygon(context, [x - 2, top + 12, x + 3, top + 12, x + 6, top + 16, x + 6, top + 26, x - 5, top + 26, x - 5, top + 16], '#6a3c2099');
	});

	paintBars(context, left, top, true);
}
