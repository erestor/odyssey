import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { paintBricks, paintShaded } from '../view.js';

//the opening behind the slide of the peephole
const hole = { x: 126, y: 46, width: 66, height: 26 };

//Dolphine's door, a close-up: only his eye shows in the peephole. Bribes go under the door.
export default {
	name: 'rooms.dolphineDoor',
	music: 'brno',
	map: true,
	background: paintBackground,
	objects: [
		{
			id: 'life',
			draw: paintLife
		},
		{
			id: 'back',
			name: 'dolphineDoor.back',
			polygon: [0, 176, 320, 176, 320, 200, 0, 200],
			exit: { room: 'dolphineHouse', entry: 'door' }
		},
		{
			id: 'peephole',
			name: 'dolphineDoor.peephole',
			...hole,
			draw: paintPeephole,
			look: g => g.say('dolphineDoor.eyeInPeepholeBehind'), //An eye in the peephole. Behind it, a wall of pin-ups. Charming.
			interact: g => g.dialog('dolphine')
		},
		{
			id: 'gap',
			name: 'dolphineDoor.gap',
			x: 120,
			y: 160,
			width: 80,
			height: 6,
			look: g => g.say('dolphineDoor.gapUnderDoorJustWide'), //A gap under the door. Just wide enough for something flat.
			interact: g => g.say('dolphineDoor.iCouldSlipSomethingUnder'), //I could slip something under it. Something worth it to him.
			useItem: {
				renderDisk: giveDisk,
				deed: giveDeed,
				default: g => g.say('dolphine', 'dolphineDoor.whatIsThatSupposed') //What is that supposed to be? Keep it.
			}
		}
	]
};

async function giveDisk(g) {
	g.take('renderDisk');
	await g.say('dolphine', 'dolphineDoor.womanFromSiliconGraphicsStand'); //The woman from the Silicon Graphics stand? Let me see...
	await g.wait(1000);
	await g.say('dolphine', 'dolphineDoor.thisIsNotWomanThis'); //This is not a woman. This is... an SVGA dungeon game?
	await g.say('dolphine', 'dolphineDoor.writtenByDolphineGraphics'); //"Written by Dolphine." "Graphics by Dolphine." "Music by Dolphine." My name is everywhere!
	await g.say('dolphine', 'dolphineDoor.womenComeAndGoThis'); //Women come and go. This is forever.
	g.setFlag('dolphineHasGame');
	await talkIfBribed(g);
}

async function giveDeed(g) {
	g.take('deed');
	await g.say('dolphine', 'dolphineDoor.deedOfGiftForComputer'); //A deed of gift. For a computer. For me?
	await g.say('dolphineDoor.considerItGiftMacrosporeWould'); //Consider it a gift. Macrospore would call it a bribe.
	g.setFlag('dolphineHasComputer');
	await talkIfBribed(g);
}

//with both the game and the computer, Dolphine names his two superiors
async function talkIfBribed(g) {
	if (!g.flag('dolphineHasGame') || !g.flag('dolphineHasComputer')) {
		await g.say('dolphine', 'dolphineDoor.niceButNotQuiteEnough'); //Nice. But not quite enough.
		return;
	}

	await g.say('dolphine', 'dolphineDoor.allRightAllRight'); //All right, all right. I am only the big shot. Above me there are two more.
	await g.say('dolphine', 'dolphineDoor.martinLudwigHeLivesPast'); //Martin Ludwig. He lives past Cejl. And Jan Kleinert. He sits in the computer classroom at the grammar school, talking with Professor Urbánek.
	await g.say('dolphine', 'dolphineDoor.andYouDidNotHear'); //And you did not hear it from me.
	g.setFlag('knowsLudwig');
	g.setFlag('knowsKleinert');
}

//The light: the same low afternoon sun as in front of the shack, from the upper left. It warms the plaster more on the left,
//the deep frame shades the left side and the top of the door, and the fittings throw short shadows to the right and down.
//Behind the peephole it is dim: only what comes in through the opening and the flicker of the TV light the face and the pin-ups.
function paintBackground(context, width, height) {
	paintWall(context, width);
	paintStep(context, width, height);
	paintDoor(context);
	paintFittings(context);
	paintNettles(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.4, colors: 192 });
}

//the plaster of the shack from close by: bricks on one side, the damp at the bottom, cracks
function paintWall(context, width) {
	const random = seeded(17),
		edge = Array.from({ length: 23 }, (_, index) => [index * 15, 122 + Math.round(random() * 16)]);

	paintShaded(context, [0, 0, width, 0, width, 176, 0, 176], ['#e8c690', '#d4b282', '#b89a7a'], 16, true);
	glow(context, 30, 20, 150, 90, '#f8dcb0', 0.35, 14);
	speckle(context, 0, 0, width, 130, fade('#f8e4c0', 0.45), 200, 6);
	speckle(context, 0, 0, width, 130, fade('#5a4630', 0.35), 200, 7);
	polygon(context, [...edge.map(([x, y]) => [x, y - 8]).flat(), width, 176, 0, 176], fade('#5a4a30', 0.25));
	polygon(context, [...edge.flat(), width, 176, 0, 176], fade('#3a3020', 0.35));

	//the edge of the plaster throws a shadow on the bricks under it
	const rows = [[304, 320], [292, 320], [283, 320], [288, 320], [276, 320], [270, 320], [281, 320], [294, 320], [290, 320], [308, 320]];
	paintBricks(context, 26, rows, ['#9a5a42', '#864c38', '#a8684c'], 3);
	for (const [row, [from, to]] of rows.entries()) {
		rect(context, from, 26 + row * 12, to - from, 12, fade('#221e3a', 0.12));
		rect(context, from - 2, 26 + row * 12, 2, 12, '#f4dcb0');
		rect(context, from, 26 + row * 12, 3, 12, fade('#2a1a20', 0.5));
	}

	track(context, [[84, 40], [70, 30], [64, 14], [52, 4], [50, 0]], '#7a6242', 1);
	track(context, [[64, 14], [48, 22], [34, 20]], '#7a6242', 1);
	track(context, [[238, 130], [250, 118], [252, 104], [262, 96]], '#7a6242', 1);

	//where the plaster came off in a patch: its far edge catches the sun, its near edge shades the hollow
	const patch = [17, 71, 23, 67, 28, 69, 34, 61, 39, 64, 41, 70, 48, 73, 44, 79, 47, 86, 37, 87, 33, 93, 27, 90, 25, 83, 16, 78];
	polygon(context, [14, 70, 22, 64, 27, 66, 33, 58, 41, 61, 43, 68, 52, 72, 47, 79, 50, 88, 39, 90, 34, 97, 25, 92, 23, 85, 13, 80], '#f0dab0');
	paintShaded(context, patch, ['#5a4c36', '#7a6a4a', '#8e7e58', '#9a8862'], 10, true);
}

//a hollowed stone in the mud, the scraper for boots, and a feather of the hen
function paintStep(context, width, height) {
	blend(context, 0, 172, width, height - 172, ['#6e5a44', '#564636', '#40342a'], 12);
	speckle(context, 0, 173, width, 27, fade('#a08a6a', 0.6), 120, 3);
	speckle(context, 0, 173, width, 27, fade('#2a2018', 0.5), 120, 5);
	paintShaded(context, [76, 166, 244, 166, 254, 184, 66, 184], ['#8c8678', '#a8a090', '#b4ac9a'], 10);
	rect(context, 66, 184, 189, 6, '#5e5a54');
	rect(context, 66, 184, 189, 1, '#d4ccb8');
	ellipse(context, 160, 174, 44, 5, '#8a8476');
	ellipse(context, 160, 175, 34, 3, '#767066');
	ellipse(context, 160, 177, 30, 1, '#9a9284');
	for (const [x, y, wide] of [[104, 178, 11], [122, 172, 7], [196, 179, 13], [212, 172, 6], [146, 181, 9]])
		ellipse(context, x, y, wide, 2, '#665440');

	//the scraper, lit on its left, and its shadow on the mud
	polygon(context, [265, 190, 265, 174, 276, 172, 276, 190], fade('#221e3a', 0.3));
	polygon(context, [295, 190, 295, 174, 306, 172, 306, 190], fade('#221e3a', 0.3));
	rect(context, 262, 160, 3, 30, '#2e2c2e');
	rect(context, 292, 160, 3, 30, '#2e2c2e');
	rect(context, 262, 160, 1, 30, '#7a7068');
	rect(context, 292, 160, 1, 30, '#7a7068');
	rect(context, 262, 170, 33, 4, '#48464a');
	rect(context, 262, 170, 33, 1, '#b4a898');
	for (const x of [262, 292]) {
		ellipse(context, x + 1, 159, 3, 3, '#3a383c');
		rect(context, x - 1, 158, 1, 2, '#9a8e80');
	}

	ellipse(context, 274, 175, 6, 3, '#5e4e3c');
	polygon(context, [84, 192, 92, 187, 104, 186, 98, 191, 88, 194], '#ece4d4');
	track(context, [[80, 195], [103, 187]], '#b0a490', 1);
}

//wide planks held by two iron bands, with knots, splinters and the rust that runs from the nails
function paintDoor(context) {
	const random = seeded(9),
		planks = [[96, '#664e34'], [122, '#58422c'], [148, '#6a5238'], [174, '#5e4830'], [200, '#644c32']];

	rect(context, 84, 24, 152, 142, '#3a2e22');
	rect(context, 84, 24, 152, 5, '#a08460');
	rect(context, 84, 24, 152, 1, '#d8b888');
	rect(context, 84, 29, 4, 137, '#7a6448');
	rect(context, 230, 29, 6, 137, fade('#140c10', 0.25));
	rect(context, 236, 26, 3, 142, fade('#221e3a', 0.3));
	rect(context, 94, 32, 132, 134, '#1c1610');
	for (const [x, color] of planks) {
		const wide = x === 200 ? 24 : 25;
		rect(context, x, 34, wide, 126, color);
		rect(context, x, 34, 1, 126, '#9a7c58');
		for (let grain = 0; grain < 26; grain++) {
			const y = 34 + Math.floor(random() * 104);
			rect(context, x + 2 + Math.floor(random() * (wide - 4)), y, 1, 6 + Math.floor(random() * 18),
				random() < 0.5 ? fade('#2a1a0e', 0.4) : fade('#c8a070', 0.3));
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
		rect(context, 94, y, 130, 1, '#a89a8c');
		rect(context, 94, y + 8, 130, 1, '#1e1e22');
		rect(context, 94, y + 9, 130, 1, fade('#140c10', 0.35));
		for (const x of [102, 115, 128, 141, 154, 167, 180, 193, 206, 218]) {
			ellipse(context, x, y + 4, 2, 2, '#1e1e22');
			rect(context, x - 1, y + 3, 2, 2, '#8a8a90');
			rect(context, x - 1, y + 3, 1, 1, '#e0d4c4');
			rect(context, x - 1, y + 9, 2, 6 + x * 7 % 9, fade('#8a4e2a', 0.4));
			rect(context, x - 1, y + 9, 1, 3 + x * 7 % 5, fade('#8a4e2a', 0.4));
		}
	}

	//the door sits deep in its frame: the left jamb and the lintel shade it, the right jamb catches the sun
	rect(context, 94, 32, 12, 128, fade('#140c10', 0.4));
	rect(context, 106, 32, 118, 10, fade('#140c10', 0.4));
	rect(context, 224, 32, 2, 128, '#a88660');
	rect(context, 96, 120, 128, 40, fade('#140c10', 0.12));

	//the planks worn away above the gap, and the scratches of all that was pushed through it
	const worn = Array.from({ length: 17 }, (_, index) => [120 + index * 5, 160 - Math.round(random() * 4)]);
	polygon(context, [120, 161, ...worn.flat(), 200, 161], '#1c1610');
	for (const [x, y, wide] of [[126, 168, 12], [142, 170, 8], [158, 167, 16], [180, 169, 9], [134, 154, 6], [171, 153, 8]])
		track(context, [[x, y], [x + wide, y - 1]], y > 160 ? '#b8b4aa' : '#8a7050', 1);
}

//the slide pushed aside, the open padlock on its hasp, the handle, and what the big shot screwed to his shack
function paintFittings(context) {
	const shadow = fade('#140c10', 0.4);

	rect(context, 220, 43, 3, 36, shadow);
	rect(context, 123, 77, 97, 2, shadow);
	rect(context, 121, 41, 99, 36, '#26282c');
	rect(context, 121, 41, 99, 4, '#8a8c8c');
	rect(context, 121, 73, 99, 4, '#5e646a');
	rect(context, 121, 41, 99, 1, '#e0d4c0');
	rect(context, 121, 41, 1, 36, '#b4aca0');
	rect(context, 193, 45, 26, 28, '#8a9096');
	rect(context, 193, 45, 1, 28, '#e0dcd0');
	rect(context, 193, 45, 26, 10, fade('#f8d8a8', 0.12));
	rect(context, 197, 55, 4, 8, '#4a5056');
	rect(context, 197, 55, 3, 7, '#b0b6bc');
	rect(context, 206, 64, 12, 8, fade('#8a5a3a', 0.45));
	rect(context, 209, 66, 8, 6, fade('#8a5a3a', 0.4));
	for (const [x, y] of [[123, 42], [216, 42], [123, 74], [216, 74]])
		rect(context, x, y, 2, 2, '#2e3236');

	//the hasp, the padlock and the handle throw their shadows on the door
	rect(context, 116, 106, 2, 8, shadow);
	rect(context, 113, 108, 2, 19, shadow);
	rect(context, 116, 124, 3, 18, shadow);
	rect(context, 97, 140, 21, 2, shadow);
	rect(context, 218, 94, 3, 34, shadow);
	rect(context, 86, 104, 30, 8, '#6e747a');
	rect(context, 86, 104, 30, 1, '#d8d0c4');
	for (const x of [88, 92, 112])
		rect(context, x, 107, 2, 2, '#2e3236');

	rect(context, 101, 106, 3, 14, '#c8d0d4');
	rect(context, 101, 106, 12, 3, '#c8d0d4');
	rect(context, 101, 106, 1, 14, '#f8f0e0');
	rect(context, 110, 106, 3, 19, '#a0a8ac');
	rect(context, 95, 122, 21, 18, '#8a7028');
	rect(context, 95, 122, 20, 17, '#c8a848');
	rect(context, 95, 122, 20, 2, '#f8e098');
	rect(context, 95, 122, 2, 17, '#e8cc70');
	rect(context, 95, 134, 20, 5, fade('#5a3a10', 0.25));
	ellipse(context, 105, 130, 2, 2, '#2a2418');
	rect(context, 105, 131, 1, 5, '#2a2418');

	rect(context, 208, 92, 10, 5, '#2a2a2e');
	rect(context, 208, 121, 10, 5, '#2a2a2e');
	rect(context, 211, 94, 5, 30, '#46464c');
	rect(context, 212, 99, 2, 20, '#9a9aa2');
	rect(context, 212, 99, 1, 20, '#e0d8cc');

	//the brass plate with the dolphin
	rect(context, 276, 66, 3, 20, shadow);
	rect(context, 248, 84, 31, 2, shadow);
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
	rect(context, 188, 16, 3, 10, shadow);
	track(context, [[190, 21], [208, 17], [238, 21], [264, 11], [319, 7]], fade('#221e3a', 0.25), 1);
	rect(context, 180, 14, 8, 10, '#4a4e54');
	rect(context, 180, 14, 1, 10, '#a09890');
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
				polygon(context, [x, y + 2, x - wide, y, x - wide - 3, y + 4, x - wide / 2, y + 5], '#729444');
				polygon(context, [x + 1, y + 1, x + wide, y - 2, x + wide + 3, y + 2, x + wide / 2, y + 4], '#4a6632');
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

	rect(context, x, y, width, height, '#3a2a24');
	rect(context, x, y, width, height, fade(tvLight(time), 0.3));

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

	//the pin-ups hang further back in the dim room, where only the TV reaches them
	rect(context, 168, 46, 24, 26, fade('#1a1018', 0.4));
	rect(context, 168, 46, 24, 26, fade(tvLight(time), 0.15));

	//the face, lit by what comes in through the opening, in the shadow of the door at the top, and touched by the TV on its far side
	polygon(context, [126, 46, 164, 46, 166, 54, 163, 60, 169, 72, 126, 72], '#c8987a');
	polygon(context, [160, 46, 164, 46, 166, 54, 163, 60, 169, 72, 162, 72, 158, 60], '#8a6450');
	track(context, [[164, 46], [166, 54], [163, 60], [169, 72]], fade(tvLight(time), 0.6), 1);
	rect(context, 126, 46, 40, 2, '#6a4636');
	rect(context, 126, 48, 40, 1, fade('#3a2418', 0.4));
	polygon(context, [129, 53, 135, 49, 148, 48, 157, 51, 156, 54, 147, 51, 136, 52, 130, 55], '#3a2818');
	ellipse(context, 144, 61, 12, 6, '#8a5c44');
	if (blink) {
		ellipse(context, 144, 61, 10, 5, '#b07e60');
		rect(context, 135, 63, 19, 1, '#5a3a28');
	}
	else {
		ellipse(context, 144, 61, 10, 5, '#e8e0d4');
		ellipse(context, 144 + look, 61, 4, 4, '#3a6a3a');
		ellipse(context, 144 + look, 61, 2, 2, '#101010');
		rect(context, 143 + look, 59, 1, 1, '#ffffff');
		rect(context, 136, 56, 17, 1, '#5a3a28');
	}

	track(context, [[135, 68], [143, 70], [152, 69]], '#9a6a4e', 1);

	//the left side of the opening shades its edge
	rect(context, x, y, 3, height, fade('#1a1010', 0.35));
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
