import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, lettering, paintOn, paintShaded, passers, plane } from '../view.js';

//the entrance is seen from the pavement to its left. The porch comes out of the wall towards the camera: its outer side of brick on the left,
//then the opening with the statue at its corner, and deep inside it the doors and the inner side of its far wall
const outer = plane(54, streetFloor, 114, 118, 160, 132),
	doors = plane(110, 143, 84, 172, 141, 73),
	inner = plane(172, 152, 84, 250, 158, 101),
	front = 165, //where the pavement is free of the steps
	slope = 0.25, //of the front edge of the canopy
	bricks = ['#d4944e', '#c68442', '#dca462', '#ba783a', '#cc8c4a'],
	shadow = '#2a2440', //what the shadows of the low sun lean to
	walkers = [
		{ speed: 0.046, period: 27000, offset: 4000, dir: 1, coat: '#3c5c8c' },
		{ speed: 0.054, period: 39000, offset: 17000, dir: -1, coat: '#8c3c44' },
		{ speed: 0.043, period: 47000, offset: 1000, dir: 1, coat: '#4c6c48' }
	];

//the grammar school on Slovanské náměstí, from outside
export default {
	name: 'rooms.school',
	music: 'brno',
	...streetRoom,
	walkArea: [0, front, 320, front, 320, 199, 0, 199],
	background: paintBackground,
	entries: {
		square: { x: 30, y: 182, dir: 'E' },
		corridor: { x: 190, y: 174, dir: 'S', sound: 'door' }
	},
	objects: [
		{
			id: 'life',
			...passers(walkers, front + 6),
			width: 0,
			height: 0
		},
		sideExit('square', 'school.slovanskeNamesti', 'left', 'square', 'school'),
		sideExit('map', 'school.brno', 'right'),
		{
			id: 'entrance',
			name: 'school.entrance',
			...area(doors, 0.42, 0.98, 0, 0.92),
			walkTo: { x: 190, y: 168, dir: 'N' },
			exit: { room: 'schoolCorridor', entry: 'entrance' }
		}
	]
};

//The light: the same clear autumn late afternoon as the other streets of Brno, with the sun low on the left behind the camera. It warms
//the fronts, the outer side of the porch and the left faces of the canopy and the statue. The porch throws its shadow into itself, over
//the doors, the steps behind the statue and the far part of its inner wall, and onto the pink front to its right; the underside of the
//canopy gets only the light thrown up from the pavement, and the open door shows the lamps of the corridor.
function paintBackground(context, width, height) {
	paintWings(context, width);
	paintSlabs(context, width, height);
	paintPorch(context);
	paintSteps(context);
	paintShadows(context);
	paintCanopy(context);
	paintStatue(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//the cream wing on the left, the pink one on the right with the tall window of its staircase, and the yellow one beyond it
function paintWings(context, width) {
	blend(context, 0, 0, 196, streetFloor, ['#f8ecd0', '#ecdcbc', '#d4c2a4'], 16);
	blend(context, 196, 0, 102, streetFloor, ['#f6ccb8', '#e6b8a8', '#c89c96'], 16);
	glow(context, 40, 10, 180, 110, '#f8dcac', 0.35, 12);
	rect(context, 196, 0, 1, 60, '#c8a49c');
	blend(context, 298, 0, 22, streetFloor, ['#f4d698', '#e2c084', '#c4a26c'], 12);
	rect(context, 298, 0, 2, streetFloor, '#b89c68');
	for (const y of [8, 46, 84])
		paintWindow(context, 305, y, 20, 28, 1);

	rect(context, 262, 4, 26, 92, '#b4aea6');
	rect(context, 262, 4, 26, 1, '#dcd6cc');
	rect(context, 286, 4, 2, 92, '#8a8690');
	for (let y = 8; y < 92; y += 22) {
		rect(context, 266, y, 18, 18, '#f4f0e4');
		for (const x of [267, 276])
			paintPane(context, x, y + 1, 7, 16);
	}

	//the base of grey stone, higher on the right where the ground falls away
	paintStone(context, 0, 118, 58);
	paintStone(context, 244, 104, width - 244);
	for (const [x, y, wide] of [[0, 130, 20], [276, 128, 26]]) {
		rect(context, x, y, wide, 14, '#5c5e62');
		rect(context, x + 1, y + 1, wide - 2, 12, '#26303c');
		for (let bar = x + 4; bar < x + wide - 1; bar += 4)
			rect(context, bar, y + 1, 1, 12, '#74787c');
	}

	//the big window of the classroom on the left, with plants on its sill, and the ones above the canopy
	paintWindow(context, 2, 30, 40, 74, 2);
	for (const [x, color] of [[8, '#4c8444'], [17, '#5c944c'], [30, '#44783c']]) {
		rect(context, x + 5, 100, 2, 4, fade(shadow, 0.25));
		rect(context, x, 99, 5, 5, '#b86840');
		ellipse(context, x + 2, 96, 4, 4, color);
		rect(context, x, 95, 2, 2, fade('#f8e8a8', 0.35));
	}

	rect(context, 0, 104, 45, 3, '#f4eedc');
	rect(context, 0, 107, 45, 1, '#b0a88e');
	rect(context, 0, 108, 46, 2, fade(shadow, 0.18));
	for (const x of [126, 151])
		paintWindow(context, x, -22, 22, 46, 1);

	//the drainpipe with its brackets, and their shadows on the wall
	rect(context, 52, 0, 2, streetFloor, fade(shadow, 0.22));
	rect(context, 48, 0, 4, streetFloor, '#7c8084');
	rect(context, 49, 0, 1, streetFloor, '#c4c2bc');
	rect(context, 51, 0, 1, streetFloor, '#5c5e68');
	for (const y of [22, 72, 124]) {
		rect(context, 47, y, 6, 2, '#5c6064');
		rect(context, 53, y + 2, 1, 2, fade(shadow, 0.25));
	}

	//the shadow of the porch on the pink front
	polygon(context, [254, 40, 276, 46, 276, streetFloor, 254, streetFloor], fade(shadow, 0.3));
}

//a white window with the sky in its panes, which throws a shadow to its right
function paintWindow(context, x, y, wide, tall, posts) {
	const pane = (wide - 3 - posts * 2) / (posts + 1);
	rect(context, x - 1, y - 1, wide + 2, tall + 2, '#b8b09a');
	rect(context, x, y, wide, tall, '#faf8f0');
	rect(context, x + wide + 1, y + 1, 2, tall + 1, fade(shadow, 0.16));
	for (let post = 0; post <= posts; post++) {
		const left = Math.round(x + 2 + post * (pane + 2)),
			high = Math.round(tall * 0.28);

		for (const [top, size] of [[y + 2, high - 3], [y + high + 1, tall - high - 3]])
			paintPane(context, left, top, Math.round(pane), size);
	}
}

//a pane that mirrors the sky, deeper at its top, with the glint of the low sun across it and the shadow of its frame on the left and on top
function paintPane(context, x, y, wide, tall) {
	blend(context, x, y, wide, tall, ['#3e4c6c', '#6a7ea2', '#a8b4c8'], 8);
	polygon(context, [x, y, x + wide * 0.86, y, x, y + tall * 0.7], fade('#e8eef0', 0.22));
	rect(context, x, y, wide, 1, fade(shadow, 0.4));
	rect(context, x, y + 1, 1, tall - 1, fade(shadow, 0.4));
}

//big blocks of stone under a ledge
function paintStone(context, x, y, wide) {
	blend(context, x, y, wide, streetFloor - y, ['#b0aca4', '#98949a', '#7e7c88'], 10);
	for (let row = 0; y + 5 + row * 16 < streetFloor; row++) {
		const top = y + 5 + row * 16;
		rect(context, x, top, wide, 1, fade(shadow, 0.35));
		for (let joint = x + 12 + row % 2 * 14; joint < x + wide; joint += 28)
			rect(context, joint, top + 1, 1, Math.min(15, streetFloor - top - 1), fade(shadow, 0.35));
	}

	rect(context, x, y, wide, 4, '#c6c2b8');
	rect(context, x, y, wide, 1, '#e6decc');
	rect(context, x, y + 4, wide, 2, fade(shadow, 0.25));
}

//the pavement, warm in the sun by the houses and darker towards the camera, in slabs that get bigger towards it
function paintSlabs(context, width, height) {
	blend(context, 0, streetFloor, width, height - streetFloor, ['#b8ae9e', '#9a948e', '#76727a', '#5c5a68'], 16);
	const rows = [streetFloor, 162, 170, 181, 195];
	for (const [row, y] of rows.entries()) {
		rect(context, 0, y, width, 1, fade(shadow, 0.45));
		rect(context, 0, y + 1, width, 1, fade('#f8e0b8', 0.1));
		const end = rows[row + 1] ?? height;
		for (let joint = -12 + row % 2 * 0.5; joint < 12; joint++)
			track(context, [[160 + joint * (y - 60) * 0.34, y + 1], [160 + joint * (end - 60) * 0.34, end - 1]], fade(shadow, 0.4), 1);
	}
}

//courses of brick on one of the walls of the porch
function paintBrickwork(context, wall, courses, across, seed) {
	const random = seeded(seed);
	paintOn(context, wall, 0, 1, 0, 1, '#9a6a3c');
	for (let course = 0; course < courses; course++) {
		for (let brick = course % 2 ? -0.5 : 0; brick < across; brick++) {
			const from = Math.max(0, brick / across),
				to = Math.min(1, (brick + 0.88) / across);

			paintOn(context, wall, from, to, (course + 0.28) / courses, (course + 1) / courses, bricks[Math.floor(random() * bricks.length)]);
		}
	}
}

function paintPorch(context) {
	//the outer side in the sun, under the shadow of the canopy
	paintBrickwork(context, outer, 33, 8, 3);
	paintOn(context, outer, 0, 1, 0.9, 1, fade(shadow, 0.4));
	paintOn(context, outer, 0, 1, 0, 0.05, fade(shadow, 0.15));

	//the wall with the doors, in the shadow of the porch, and lit from the corridor behind the open one
	paintOn(context, doors, 0, 1, 0, 1.06, '#46322a');
	paintOn(context, doors, 0.4, 1, 0, 0.94, '#6a4630');
	paintOn(context, doors, 0.45, 0.95, 0.78, 0.9, '#3a4658');
	for (const post of [0.6, 0.78])
		paintOn(context, doors, post, post + 0.03, 0.78, 0.9, '#6a4630');
	glow(context, ...doors(0.57, 0.4), 16, 24, '#f8e0a8', 0.35);
	paintOn(context, doors, 0.45, 0.69, 0, 0.74, '#f0dca4');
	paintOn(context, doors, 0.45, 0.69, 0, 0.24, '#8c7c64');
	paintOn(context, doors, 0.45, 0.69, 0.24, 0.4, '#8ca884');
	paintOn(context, doors, 0.45, 0.52, 0, 0.74, '#5a3a24');
	paintOn(context, doors, 0.71, 0.95, 0, 0.74, '#7c5434');
	paintOn(context, doors, 0.75, 0.91, 0.26, 0.7, '#465668');
	paintOn(context, doors, 0.75, 0.82, 0.5, 0.7, '#62788c');
	paintOn(context, doors, 0.75, 0.91, 0.06, 0.2, '#6a4630');
	paintOn(context, doors, 0.78, 0.89, 0.44, 0.58, '#d8d4cc');
	paintOn(context, doors, 0.8, 0.87, 0.5, 0.52, '#7c7c80');
	paintOn(context, doors, 0.71, 0.74, 0.32, 0.44, '#c8a850');

	//the inner wall, darker in the corner by the doors, with the bronze plaque and the sign of the republic
	paintBrickwork(context, inner, 29, 9, 8);
	paintOn(context, inner, 0, 0.1, 0, 1, fade(shadow, 0.25));
	paintOn(context, inner, 0, 1, 0, 0.06, fade(shadow, 0.2));
	paintOn(context, inner, 0.42, 0.62, 0.52, 0.68, '#2c3430');
	paintOn(context, inner, 0.44, 0.6, 0.54, 0.66, '#5c6c60');
	for (const line of [0.56, 0.59, 0.62])
		paintOn(context, inner, 0.46, 0.58, line, line + 0.012, '#a8b4a0');
	paintOn(context, inner, 0.84, 0.95, 0.7, 0.81, '#f4f0e8');
	paintOn(context, inner, 0.85, 0.94, 0.71, 0.8, '#c42c2c');
	paintOn(context, inner, 0.88, 0.91, 0.74, 0.78, '#f4f0e8');
	paintOn(context, inner, 0.95, 0.962, 0.69, 0.8, fade(shadow, 0.3));
}

//five steps up to the doors, between the pedestal and the far wall
function paintSteps(context) {
	polygon(context, [...doors(0), ...doors(1), ...inner(0.52, 0.115), 120, 146], '#b8b0a2');
	for (let step = 4; step >= 0; step--) {
		const top = 162 - (step + 1) * 3.5,
			right = 251 - step * 8.5,
			edge = Math.round(top - (right - 118) * 0.03);

		polygon(context, [118, top, right, edge, right, edge + 4, 118, top + 4], '#9a948a');
		track(context, [[118, Math.round(top)], [right, edge]], '#ece0c8', 1);
	}
}

//the shadow the porch and the statue throw into the porch, as one: over the steps behind the pedestal, the far part of the inner wall
//and the band under the canopy; and the light of the open door on the steps
function paintShadows(context) {
	polygon(context, [...inner(0, 1), ...inner(1, 1), ...inner(1, 0.86), ...inner(0.46, 0.8), ...inner(0.3, 0.1), 182, 158, 146, 164,
		144, 143, ...doors(1)], fade(shadow, 0.45));

	glow(context, 148, 145, 24, 6, '#f8e0a8', 0.5);
}

//the slab of concrete over the porch: its underside with the sunken panels, its two edges and the name of the school
function paintCanopy(context) {
	const corners = [[122, 27], [254, 60], [172, 68], [92, 54]],
		under = (across, deep) => [0, 1].map(axis => {
			const near = corners[0][axis] + (corners[1][axis] - corners[0][axis]) * across,
				far = corners[3][axis] + (corners[2][axis] - corners[3][axis]) * across;

			return near + (far - near) * deep;
		}),
		panel = (from, to, near, far, color) =>
			polygon(context, [...under(from, near), ...under(to, near), ...under(to, far), ...under(from, far)], color);

	//only what is right of the outer wall can be seen of it; it is lit only from the pavement, and less towards the doors
	clipped(context, [[118, 0, 202, 200]], () => {
		paintShaded(context, [...under(0, 0), ...under(1, 0), ...under(1, 1), ...under(0, 1)], ['#8e867a', '#716a66', '#575260'], 10);
		for (let across = 0; across < 5; across++) {
			for (const deep of [0.1, 0.55]) {
				const from = 0.03 + across * 0.195;
				panel(from, from + 0.155, deep, deep + 0.36, fade(shadow, 0.45));
				panel(from + 0.02, from + 0.155, deep + 0.07, deep + 0.36, fade('#c8b49c', 0.16));
			}
		}
	});

	//the side turned to the sun, the front a little less lit, each with its drip edge, and the light along the top
	paintShaded(context, [122, 8, 122, 28, 42, 48, 42, 31], ['#d8ccb4', '#ece0c8'], 8, true);
	polygon(context, [122, 25, 122, 28, 42, 48, 42, 46], '#8a8078');
	paintShaded(context, [122, 8, 256, 42, 256, 61, 122, 28], ['#d4c8b2', '#b8aea0'], 12, true);
	polygon(context, [122, 25, 256, 58, 256, 61, 122, 28], '#8c847e');
	track(context, [[42, 31], [122, 8], [256, 42]], '#fff0d4', 1);
	track(context, [[122, 9], [122, 27]], '#f4e8d0', 1);

	//bronze letters, green with age, that stand out from the edge: lit on their left, their shadow to the right
	lettering(context, 'GYMNAZIUM', 138, -20, fade(shadow, 0.45), slope, 2);
	lettering(context, 'GYMNAZIUM', 136, -22, '#7ca08c', slope, 2);
	lettering(context, 'GYMNAZIUM', 137, -21, '#24342e', slope, 2);
}

//the woman who carries the corner of the canopy on her head, a book at her side, in a long dress that hangs from her waist; the light comes from the left
function paintStatue(context) {
	const stone = '#c4beb2', light = '#e6dece', shade = '#96909a', dark = '#6c6876';

	//the pedestal: its front and top in the sun, its right side in shade
	polygon(context, [104, 146, 112, 143, 143, 143, 143, 163, 104, 163], '#aca69c');
	rect(context, 104, 147, 34, 17, '#c8c2b4');
	rect(context, 138, 144, 6, 19, '#7c7884');
	polygon(context, [102, 144, 110, 141, 145, 141, 139, 147, 102, 147], '#e2dccc');
	rect(context, 102, 146, 37, 2, '#9c968e');
	rect(context, 104, 148, 34, 1, fade(shadow, 0.2));
	rect(context, 104, 147, 1, 16, '#e2dccc');

	//her arm that hangs down, then the dress with its folds
	polygon(context, [132, 61, 137, 63, 140, 76, 139, 88, 137, 100, 133, 100, 135, 88, 134, 76], shade);
	rect(context, 133, 99, 4, 5, shade);
	polygon(context, [110, 63, 117, 59, 130, 59, 136, 63, 134, 74, 131, 83, 134, 94, 136, 112, 134, 128, 136, 142,
		112, 142, 113, 128, 110, 112, 112, 94, 115, 83, 112, 74], stone);
	polygon(context, [127, 59, 136, 63, 134, 74, 131, 83, 134, 94, 136, 112, 134, 128, 136, 142, 130, 142, 129, 112, 127, 84], shade);
	polygon(context, [111, 64, 115, 61, 114, 74, 117, 84, 114, 96, 113, 112, 115, 128, 114, 142,
		112, 142, 113, 128, 110, 112, 112, 94, 115, 83, 112, 74], light);
	for (const [fold, color] of [
		[[[118, 88], [116, 106], [117, 124], [116, 141]], shade],
		[[[121, 87], [121, 108], [121, 126], [120, 141]], light],
		[[[123, 87], [124, 108], [123, 126], [124, 141]], shade],
		[[[127, 86], [129, 108], [127, 126], [128, 141]], dark],
		[[[131, 88], [133, 108], [131, 126], [132, 141]], dark]
	])
		track(context, fold, color, 1);
	polygon(context, [114, 82, 132, 82, 132, 85, 114, 86], shade);
	rect(context, 114, 82, 17, 1, light);

	//her chest, modelled as on the statues of antiquity
	for (const [x, side] of [[118, shade], [127, dark]]) {
		ellipse(context, x, 70, 4, 4, side);
		ellipse(context, x, 69, 4, 4, stone);
		ellipse(context, x - 1, 68, 2, 2, light);
		rect(context, x, 70, 1, 1, dark);
	}

	rect(context, 122, 77, 1, 4, shade);
	ellipse(context, 117, 142, 4, 2, light);
	ellipse(context, 128, 142, 4, 2, stone);

	//the other arm, bent, with the book on her hip
	polygon(context, [110, 63, 113, 65, 111, 78, 116, 86, 113, 89, 106, 80, 107, 70], light);
	polygon(context, [107, 78, 111, 78, 116, 86, 113, 89], shade);
	polygon(context, [110, 84, 121, 86, 120, 99, 109, 97], dark);
	polygon(context, [109, 84, 119, 86, 118, 98, 108, 96], '#d4cec0');
	track(context, [[111, 88], [116, 89]], shade, 1);
	track(context, [[111, 91], [115, 92]], shade, 1);
	rect(context, 113, 85, 5, 3, light);

	//her neck and her face, framed by the hair that runs down to the shoulders
	rect(context, 119, 52, 8, 9, shade);
	rect(context, 119, 52, 4, 8, stone);
	ellipse(context, 123, 44, 8, 9, shade);
	rect(context, 115, 44, 3, 12, shade);
	rect(context, 128, 44, 3, 13, dark);
	ellipse(context, 122, 46, 5, 8, stone);
	rect(context, 118, 41, 3, 10, light);
	rect(context, 118, 44, 3, 1, dark);
	rect(context, 123, 44, 3, 1, dark);
	rect(context, 121, 44, 1, 4, light);
	rect(context, 122, 46, 1, 2, shade);
	rect(context, 120, 50, 4, 1, dark);

	//the basket on her head that takes the weight
	for (const [x, y, wide] of [[114, 33, 18], [112, 30, 22], [110, 27, 26]]) {
		rect(context, x, y, wide, 3, stone);
		rect(context, x, y, wide, 1, light);
		rect(context, x + wide - 7, y + 1, 7, 2, shade);
	}

	for (let x = 115; x < 131; x += 3)
		rect(context, x, 35, 1, 3, dark);
}
