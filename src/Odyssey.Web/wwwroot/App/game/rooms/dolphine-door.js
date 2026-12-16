import { dither, ellipse, polygon, rect, seeded, speckle } from '../../engine/paint.js';
import { track } from '../maps.js';
import { paintBricks } from '../view.js';

//the opening behind the slide of the peephole
const hole = { x: 126, y: 46, width: 66, height: 26 };

//Dolphine's door, a close-up: only his eye shows in the peephole. Bribes go under the door.
export default {
	name: 'Dolphine\'s house',
	music: 'brno',
	map: true,
	background: paintBackground,
	objects: [
		{
			id: 'life',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			draw: paintLife
		},
		{
			id: 'back',
			name: 'Step back',
			polygon: [0, 176, 320, 176, 320, 200, 0, 200],
			exit: { room: 'dolphineHouse', entry: 'door' }
		},
		{
			id: 'peephole',
			name: 'Dolphine',
			...hole,
			draw: paintPeephole,
			look: g => g.say('An eye in the peephole. Behind it, a wall of pin-ups. Charming.'),
			interact: g => g.dialog('dolphine')
		},
		{
			id: 'gap',
			name: 'Gap under the door',
			x: 120,
			y: 160,
			width: 80,
			height: 6,
			look: g => g.say('A gap under the door. Just wide enough for something flat.'),
			interact: g => g.say('I could slip something under it. Something worth it to him.'),
			useItem: {
				renderDisk: giveDisk,
				deed: giveDeed,
				default: g => g.say('dolphine', 'What is that supposed to be? Keep it.')
			}
		}
	]
};

async function giveDisk(g) {
	g.take('renderDisk');
	await g.say('dolphine', 'The woman from the Silicon Graphics stand? Let me see...');
	await g.wait(1000);
	await g.say('dolphine', 'This is not a woman. This is... an SVGA dungeon game?');
	await g.say('dolphine', '"Written by Dolphine." "Graphics by Dolphine." "Music by Dolphine." My name is everywhere!');
	await g.say('dolphine', 'Women come and go. This is forever.');
	g.setFlag('dolphineHasGame');
	await talkIfBribed(g);
}

async function giveDeed(g) {
	g.take('deed');
	await g.say('dolphine', 'A deed of gift. For a computer. For me?');
	await g.say('Consider it a gift. Macrospore would call it a bribe.');
	g.setFlag('dolphineHasComputer');
	await talkIfBribed(g);
}

//with both the game and the computer, Dolphine names his two superiors
async function talkIfBribed(g) {
	if (!g.flag('dolphineHasGame') || !g.flag('dolphineHasComputer')) {
		await g.say('dolphine', 'Nice. But not quite enough.');
		return;
	}

	await g.say('dolphine', 'All right, all right. I am only the big shot. Above me there are two more.');
	await g.say('dolphine', 'Martin Ludwig. He lives past Cejl. And Jan Kleinert. He sits in the computer classroom at the grammar school, talking with Professor Urbánek.');
	await g.say('dolphine', 'And you did not hear it from me.');
	g.setFlag('knowsLudwig');
	g.setFlag('knowsKleinert');
}

function paintBackground(context, width, height) {
	paintWall(context, width);
	paintStep(context, width, height);
	paintDoor(context);
	paintFittings(context);
	paintNettles(context);
}

//the plaster of the shack from close by: bricks on one side, the damp at the bottom, cracks
function paintWall(context, width) {
	const random = seeded(17),
		edge = Array.from({ length: 23 }, (_, index) => [index * 15, 122 + Math.round(random() * 16)]);

	dither(context, 0, 0, width, 176, '#a0906e', '#948462', 0.4);
	speckle(context, 0, 0, width, 130, '#b4a484', 200, 6);
	speckle(context, 0, 0, width, 130, '#84744f', 200, 7);
	polygon(context, [...edge.map(([x, y]) => [x, y - 8]).flat(), width, 176, 0, 176], '#8c7c5c', '#948462', 0.4);
	polygon(context, [...edge.flat(), width, 176, 0, 176], '#6e6448', '#7c6e50', 0.4);

	//the edge of the plaster throws a shadow on the bricks under it
	const rows = [[304, 320], [292, 320], [283, 320], [288, 320], [276, 320], [270, 320], [281, 320], [294, 320], [290, 320], [308, 320]];
	paintBricks(context, 26, rows, ['#8e5440', '#7e4836', '#9a6048'], 3);
	for (const [row, [from]] of rows.entries()) {
		rect(context, from - 2, 26 + row * 12, 2, 12, '#c4b698');
		rect(context, from, 26 + row * 12, 2, 12, '#5a3a2c');
	}

	track(context, [[84, 40], [70, 30], [64, 14], [52, 4], [50, 0]], '#62543a', 1);
	track(context, [[64, 14], [48, 22], [34, 20]], '#62543a', 1);
	track(context, [[238, 130], [250, 118], [252, 104], [262, 96]], '#62543a', 1);
	polygon(context, [14, 70, 22, 64, 27, 66, 33, 58, 41, 61, 43, 68, 52, 72, 47, 79, 50, 88, 39, 90, 34, 97, 25, 92, 23, 85, 13, 80], '#c4b698');
	polygon(context, [17, 71, 23, 67, 28, 69, 34, 61, 39, 64, 41, 70, 48, 73, 44, 79, 47, 86, 37, 87, 33, 93, 27, 90, 25, 83, 16, 78], '#847450', '#7a6a48', 0.4);
}

//a hollowed stone in the mud, the scraper for boots, and a feather of the hen
function paintStep(context, width, height) {
	dither(context, 0, 172, width, height - 172, '#5e4e3c', '#524434', 0.4);
	speckle(context, 0, 173, width, 27, '#80705a', 120, 3);
	speckle(context, 0, 173, width, 27, '#3a2e24', 120, 5);
	polygon(context, [76, 166, 244, 166, 254, 184, 66, 184], '#96928a', '#88847a', 0.35);
	rect(context, 66, 184, 189, 6, '#5e5a54');
	rect(context, 66, 184, 189, 1, '#b0aca2');
	ellipse(context, 160, 174, 44, 5, '#7e7a70', '#88847a', 0.4);
	ellipse(context, 160, 175, 34, 3, '#726e66');
	for (const [x, y, wide] of [[104, 178, 11], [122, 172, 7], [196, 179, 13], [212, 172, 6], [146, 181, 9]])
		ellipse(context, x, y, wide, 2, '#5e4e3c', '#6e5e4a', 0.3);

	rect(context, 262, 160, 3, 30, '#2e2c2e');
	rect(context, 292, 160, 3, 30, '#2e2c2e');
	rect(context, 262, 170, 33, 4, '#48464a');
	rect(context, 262, 170, 33, 1, '#7a787c');
	for (const x of [262, 292])
		ellipse(context, x + 1, 159, 3, 3, '#3a383c');

	ellipse(context, 274, 175, 6, 3, '#5e4e3c');
	polygon(context, [84, 192, 92, 187, 104, 186, 98, 191, 88, 194], '#ece4d4');
	track(context, [[80, 195], [103, 187]], '#b0a490', 1);
}

//wide planks held by two iron bands, with knots, splinters and the rust that runs from the nails
function paintDoor(context) {
	const random = seeded(9),
		planks = [[96, '#664e34'], [122, '#58422c'], [148, '#6a5238'], [174, '#5e4830'], [200, '#644c32']];

	rect(context, 84, 24, 152, 142, '#3a2e22');
	rect(context, 84, 24, 152, 5, '#6a563e');
	rect(context, 84, 29, 4, 137, '#54422f');
	rect(context, 94, 32, 132, 134, '#1c1610');
	for (const [x, color] of planks) {
		const wide = x === 200 ? 24 : 25;
		rect(context, x, 34, wide, 126, color);
		rect(context, x, 34, 1, 126, '#80664a');
		for (let grain = 0; grain < 26; grain++) {
			const y = 34 + Math.floor(random() * 104);
			rect(context, x + 2 + Math.floor(random() * (wide - 4)), y, 1, 6 + Math.floor(random() * 18), random() < 0.5 ? '#4a3622' : '#7a6044');
		}
	}

	for (const [x, y] of [[108, 88], [186, 120], [160, 94], [212, 82]]) {
		ellipse(context, x, y, 4, 6, '#443020');
		ellipse(context, x, y, 2, 4, '#5c442c');
		ellipse(context, x, y, 1, 2, '#2c1e12');
	}

	//splinters have come off along the edges of the planks
	for (const [x, y, tall] of [[120, 98, 14], [146, 120, 10], [173, 88, 18], [198, 104, 9]])
		polygon(context, [x, y, x + 4, y + tall / 2, x + 1, y + tall], '#a08460');

	for (const y of [38, 138]) {
		rect(context, 94, y, 130, 9, '#3a3a3e');
		rect(context, 94, y, 130, 1, '#66666c');
		rect(context, 94, y + 8, 130, 1, '#1e1e22');
		for (const x of [102, 115, 128, 141, 154, 167, 180, 193, 206, 218]) {
			ellipse(context, x, y + 4, 2, 2, '#1e1e22');
			rect(context, x - 1, y + 3, 2, 2, '#8a8a90');
			dither(context, x - 1, y + 9, 2, 6 + x * 7 % 9, '#8a4e2a', '#5e4830', 0.4);
		}
	}

	//the planks worn away above the gap, and the scratches of all that was pushed through it
	const worn = Array.from({ length: 17 }, (_, index) => [120 + index * 5, 160 - Math.round(random() * 4)]);
	polygon(context, [120, 161, ...worn.flat(), 200, 161], '#1c1610');
	for (const [x, y, wide] of [[126, 168, 12], [142, 170, 8], [158, 167, 16], [180, 169, 9], [134, 154, 6], [171, 153, 8]])
		track(context, [[x, y], [x + wide, y - 1]], y > 160 ? '#b8b4aa' : '#8a7050', 1);
}

//the slide pushed aside, the open padlock on its hasp, the handle, and what the big shot screwed to his shack
function paintFittings(context) {
	rect(context, 121, 41, 99, 36, '#26282c');
	rect(context, 121, 41, 99, 4, '#7a8086');
	rect(context, 121, 73, 99, 4, '#5e646a');
	rect(context, 121, 41, 99, 1, '#a4aab0');
	rect(context, 193, 45, 26, 28, '#8a9096');
	rect(context, 193, 45, 1, 28, '#c0c6cc');
	rect(context, 197, 55, 4, 8, '#4a5056');
	rect(context, 197, 55, 3, 7, '#b0b6bc');
	dither(context, 206, 64, 12, 8, '#8a5a3a', '#8a9096', 0.5);
	for (const [x, y] of [[123, 42], [216, 42], [123, 74], [216, 74]])
		rect(context, x, y, 2, 2, '#2e3236');

	rect(context, 86, 104, 30, 8, '#6e747a');
	rect(context, 86, 104, 30, 1, '#a4aab0');
	for (const x of [88, 92, 112])
		rect(context, x, 107, 2, 2, '#2e3236');

	rect(context, 101, 106, 3, 14, '#c8d0d4');
	rect(context, 101, 106, 12, 3, '#c8d0d4');
	rect(context, 110, 106, 3, 19, '#a0a8ac');
	rect(context, 95, 122, 21, 18, '#8a7028');
	rect(context, 95, 122, 20, 17, '#c8a848');
	rect(context, 95, 122, 20, 2, '#ecd488');
	ellipse(context, 105, 130, 2, 2, '#2a2418');
	rect(context, 105, 131, 1, 5, '#2a2418');

	rect(context, 208, 92, 10, 5, '#2a2a2e');
	rect(context, 208, 121, 10, 5, '#2a2a2e');
	rect(context, 211, 94, 5, 30, '#46464c');
	rect(context, 212, 99, 2, 20, '#9a9aa2');

	//the brass plate with the dolphin
	rect(context, 246, 64, 30, 20, '#7a6020');
	rect(context, 246, 64, 29, 19, '#d8b458');
	rect(context, 247, 65, 27, 1, '#f4e0a0');
	polygon(context, [250, 77, 253, 72, 259, 69, 265, 70, 271, 74, 266, 74, 261, 74, 255, 77], '#5a4414');
	polygon(context, [258, 70, 260, 66, 262, 70], '#5a4414');
	polygon(context, [248, 74, 253, 76, 251, 80], '#5a4414');
	rect(context, 266, 72, 1, 1, '#f4e0a0');
	for (const x of [248, 272])
		rect(context, x, 81, 1, 1, '#5a4414');

	//the bracket of the camera and its cable
	rect(context, 180, 14, 8, 10, '#4a4e54');
	track(context, [[188, 18], [206, 14], [236, 18], [262, 8], [319, 4]], '#26282c', 1);
}

//the tips of the nettles that grow along the wall
function paintNettles(context) {
	const random = seeded(23);
	for (const [from, to] of [[2, 78], [300, 320]]) {
		for (let x = from; x < to; x += 9 + Math.floor(random() * 5)) {
			const top = 134 + Math.floor(random() * 34);
			rect(context, x, top, 2, 200 - top, '#34481f');
			for (let y = top; y < 198; y += 7) {
				const wide = Math.min(8, 3 + (y - top) / 4);
				polygon(context, [x, y + 2, x - wide, y, x - wide - 3, y + 4, x - wide / 2, y + 5], '#4e6a34');
				polygon(context, [x + 1, y + 1, x + wide, y - 2, x + wide + 3, y + 2, x + wide / 2, y + 4], '#648444');
			}
		}
	}
}

//the colour the TV throws on everything behind the door
function tvLight(time) {
	return ['#c89a60', '#b8a080', '#8a98b8', '#c8a070', '#98a8c8', '#b89068'][Math.floor(time / 220) * 5 % 6];
}

//Dolphine close behind the opening: his brow, one eye and the bridge of his nose, and past him the corners of his pin-ups
function paintPeephole(context, time) {
	const { x, y, width, height } = hole,
		blink = time % 4300 < 150,
		look = [0, 0, -4, 0, 4, 4, 0, -2][Math.floor(time / 1100) % 8];

	dither(context, x, y, width, height, tvLight(time), '#8a6a48', 0.4);

	//a beach with a palm, a big hat over a smile, and a corner that came loose
	rect(context, 168, 46, 13, 14, '#f0ece0');
	rect(context, 169, 47, 11, 6, '#70b8e0');
	rect(context, 169, 53, 11, 3, '#3080b0');
	rect(context, 169, 56, 11, 3, '#e8d090');
	rect(context, 176, 50, 1, 6, '#6a4a2a');
	rect(context, 174, 49, 5, 1, '#308040');
	rect(context, 182, 49, 10, 21, '#f0ece0');
	rect(context, 183, 50, 9, 19, '#d84878');
	ellipse(context, 190, 56, 6, 2, '#f0d050');
	rect(context, 187, 53, 5, 3, '#f0d050');
	rect(context, 187, 58, 5, 6, '#e8b890');
	rect(context, 189, 62, 3, 1, '#c02030');
	rect(context, 170, 63, 11, 9, '#e8e0c8');
	rect(context, 171, 64, 10, 8, '#48a090');
	polygon(context, [170, 63, 175, 63, 170, 68], '#ffffff');

	//the face, in the shadow of the door at the top
	polygon(context, [126, 46, 164, 46, 166, 54, 163, 60, 169, 72, 126, 72], '#d0a080', '#c49474', 0.3);
	polygon(context, [160, 46, 164, 46, 166, 54, 163, 60, 169, 72, 162, 72, 158, 60], '#b88464');
	rect(context, 126, 46, 40, 2, '#8a6048');
	polygon(context, [129, 53, 135, 49, 148, 48, 157, 51, 156, 54, 147, 51, 136, 52, 130, 55], '#3a2818');
	ellipse(context, 144, 61, 12, 6, '#9a6c50');
	if (blink) {
		ellipse(context, 144, 61, 10, 5, '#c08c6c');
		rect(context, 135, 63, 19, 1, '#5a3a28');
	}
	else {
		ellipse(context, 144, 61, 10, 5, '#f0f0e8');
		ellipse(context, 144 + look, 61, 4, 4, '#3a6a3a');
		ellipse(context, 144 + look, 61, 2, 2, '#101010');
		rect(context, 143 + look, 59, 1, 1, '#ffffff');
		rect(context, 136, 56, 17, 1, '#5a3a28');
	}

	track(context, [[135, 68], [143, 70], [152, 69]], '#a87858', 1);
}

//what moves here besides the eye: the light and the shadow under the door, the camera, and a spider
function paintLife(context, time) {
	const step = time % 9000,
		x = step < 4500 ? 128 + step / 150 : 158 - (step - 4500) / 150;

	rect(context, 121, 161, 78, 3, tvLight(time));
	rect(context, 121, 164, 78, 2, '#7a5c38');
	for (const foot of [0, 15])
		rect(context, Math.round(x) + foot, 161, 10, 5, '#241a12');

	paintCamera(context, time);

	//the spider lets itself down from the frame, waits, and climbs back
	const part = time % 21000 / 21000,
		down = Math.max(0, Math.min(1, Math.sin(part * Math.PI * 2) * 1.6)),
		y = Math.round(32 + down * 56);

	if (down > 0) {
		rect(context, 112, 29, 1, y - 29, '#b8b4a8');
		rect(context, 111, y, 3, 3, '#141214');
		const legs = Math.floor(time / 200) % 2;
		rect(context, 109, y + legs, 7, 1, '#141214');
		rect(context, 109, y + 3 - legs, 7, 1, '#141214');
	}
}

//the camera turns from one side to the other and stops at both
function paintCamera(context, time) {
	const turn = Math.max(-1, Math.min(1, Math.sin(time / 2600) * 1.7)),
		lens = Math.round(172 + turn * 9);

	polygon(context, [172 - turn * 5, 3, 194 - turn * 5, 3, 194 - turn * 5, 15, 172 - turn * 5, 15], '#8a9096');
	rect(context, Math.round(172 - turn * 5), 3, 22, 2, '#c0c6cc');
	rect(context, lens + 4, 4, 13, 12, '#b0b6bc');
	ellipse(context, lens + 10, 10, 5, 5, '#26282c');
	ellipse(context, lens + 10, 10, 3, 3, '#3a4a6a');
	rect(context, lens + 9, 8, 1, 1, '#e0e8f0');
	if (time % 1400 < 800)
		rect(context, lens + 15, 5, 2, 2, '#ff3020');
}
