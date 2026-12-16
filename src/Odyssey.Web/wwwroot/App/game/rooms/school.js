import { dither, ellipse, polygon, rect, seeded } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { track } from '../maps.js';
import { area, lettering, paintOn, passers, plane } from '../view.js';

//the entrance is seen from the pavement to its left. The porch comes out of the wall towards the camera: its outer side of brick on the left,
//then the opening with the statue at its corner, and deep inside it the doors and the inner side of its far wall
const outer = plane(54, streetFloor, 114, 118, 160, 132),
	doors = plane(110, 143, 84, 172, 141, 73),
	inner = plane(172, 152, 84, 250, 158, 101),
	front = 165, //where the pavement is free of the steps
	slope = 0.25, //of the front edge of the canopy
	bricks = ['#c88c4c', '#bc7e40', '#d09a5a', '#b47438', '#c48848'],
	walkers = [
		{ speed: 0.026, period: 27000, offset: 4000, dir: 1, coat: '#3c5c8c' },
		{ speed: 0.031, period: 39000, offset: 17000, dir: -1, coat: '#8c3c44' },
		{ speed: 0.024, period: 47000, offset: 1000, dir: 1, coat: '#4c6c48' }
	];

//the grammar school on Slovanské náměstí, from outside
export default {
	name: 'Grammar school',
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
			...passers(walkers, front + 2),
			width: 0,
			height: 0,
			baseline: front + 2
		},
		sideExit('square', 'Slovanské náměstí', 'left', 'square', 'school'),
		{
			id: 'entrance',
			name: 'Entrance',
			...area(doors, 0.42, 0.98, 0, 0.92),
			walkTo: { x: 190, y: 168, dir: 'N' },
			exit: { room: 'schoolCorridor', entry: 'entrance' }
		}
	]
};

function paintBackground(context, width, height) {
	paintWings(context, width);
	paintPavement(context, width, height);
	paintSlabs(context, width, height);
	paintPorch(context);
	paintSteps(context);
	paintCanopy(context);
	paintStatue(context);
}

//the cream wing on the left, the pink one on the right with the tall window of its staircase, and the yellow one beyond it
function paintWings(context, width) {
	dither(context, 0, 0, 196, streetFloor, '#e8e0c8', '#ded6bc', 0.3);
	dither(context, 196, 0, 102, streetFloor, '#e8c4ba', '#e0bab0', 0.3);
	rect(context, 196, 0, 1, 60, '#c8a49c');
	dither(context, 298, 0, 22, streetFloor, '#e4c88c', '#dabc7e', 0.3);
	rect(context, 298, 0, 2, streetFloor, '#b89c68');
	for (const y of [8, 46, 84])
		paintWindow(context, 305, y, 20, 28, 1);

	rect(context, 262, 4, 26, 92, '#a8a8a6');
	rect(context, 262, 4, 26, 1, '#c8c8c4');
	rect(context, 286, 4, 2, 92, '#8c8c8a');
	for (let y = 8; y < 92; y += 22) {
		rect(context, 266, y, 18, 18, '#f0eee6');
		for (const x of [267, 276]) {
			rect(context, x, y + 1, 7, 16, '#4c6078');
			polygon(context, [x, y + 1, x + 6, y + 1, x, y + 10], '#7c98b4');
		}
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
		rect(context, x, 94, 5, 5, '#b86840');
		ellipse(context, x + 2, 91, 4, 4, color);
	}

	rect(context, 0, 104, 45, 3, '#f4eedc');
	rect(context, 0, 107, 45, 1, '#b0a88e');
	for (const x of [126, 151])
		paintWindow(context, x, -22, 22, 46, 1);

	//the drainpipe with its brackets
	rect(context, 48, 0, 4, streetFloor, '#7c8084');
	rect(context, 49, 0, 1, streetFloor, '#a8acb0');
	for (const y of [22, 72, 124])
		rect(context, 47, y, 6, 2, '#5c6064');
}

//a white window with the sky in its panes
function paintWindow(context, x, y, wide, tall, posts) {
	const pane = (wide - 3 - posts * 2) / (posts + 1);
	rect(context, x - 1, y - 1, wide + 2, tall + 2, '#b8b09a');
	rect(context, x, y, wide, tall, '#faf8f0');
	for (let post = 0; post <= posts; post++) {
		const left = Math.round(x + 2 + post * (pane + 2)),
			high = Math.round(tall * 0.28);

		for (const [top, size] of [[y + 2, high - 3], [y + high + 1, tall - high - 3]]) {
			rect(context, left, top, Math.round(pane), size, '#4c6078');
			polygon(context, [left, top, left + pane, top, left, top + size * 0.7], '#84a0bc');
		}
	}
}

//big blocks of stone under a ledge
function paintStone(context, x, y, wide) {
	dither(context, x, y, wide, streetFloor - y, '#94969a', '#888a8e', 0.3);
	for (let row = 0; y + 5 + row * 16 < streetFloor; row++) {
		const top = y + 5 + row * 16;
		rect(context, x, top, wide, 1, '#74767a');
		for (let joint = x + 12 + row % 2 * 14; joint < x + wide; joint += 28)
			rect(context, joint, top, 1, Math.min(16, streetFloor - top), '#74767a');
	}

	rect(context, x, y, wide, 4, '#b0b2b4');
	rect(context, x, y, wide, 1, '#c8cacc');
}

//the slabs of the pavement, which get bigger towards the camera
function paintSlabs(context, width, height) {
	const rows = [streetFloor, 162, 170, 181, 195];
	for (const [row, y] of rows.entries()) {
		rect(context, 0, y, width, 1, '#58585a');
		const end = rows[row + 1] ?? height;
		for (let joint = -12 + row % 2 * 0.5; joint < 12; joint++)
			track(context, [[160 + joint * (y - 60) * 0.34, y], [160 + joint * (end - 60) * 0.34, end]], '#58585a', 1);
	}
}

//courses of brick on one of the walls of the porch
function paintBrickwork(context, wall, courses, across, seed) {
	const random = seeded(seed);
	paintOn(context, wall, 0, 1, 0, 1, '#946436');
	for (let course = 0; course < courses; course++) {
		for (let brick = course % 2 ? -0.5 : 0; brick < across; brick++) {
			const from = Math.max(0, brick / across),
				to = Math.min(1, (brick + 0.88) / across);

			paintOn(context, wall, from, to, (course + 0.28) / courses, (course + 1) / courses, bricks[Math.floor(random() * bricks.length)]);
		}
	}
}

function paintPorch(context) {
	paintBrickwork(context, outer, 33, 8, 3);
	paintOn(context, outer, 0, 1, 0.94, 1, '#6c4c2c');

	//the wall with the doors, lit from the corridor behind the open one
	paintOn(context, doors, 0, 1, 0, 1.06, '#5c4028');
	paintOn(context, doors, 0.4, 1, 0, 0.94, '#8c5a30');
	paintOn(context, doors, 0.45, 0.95, 0.78, 0.9, '#3c4c54');
	for (const post of [0.6, 0.78])
		paintOn(context, doors, post, post + 0.03, 0.78, 0.9, '#8c5a30');
	paintOn(context, doors, 0.45, 0.69, 0, 0.74, '#e8d8a4');
	paintOn(context, doors, 0.45, 0.69, 0, 0.24, '#8c8068');
	paintOn(context, doors, 0.45, 0.69, 0.24, 0.4, '#8ca884');
	paintOn(context, doors, 0.45, 0.52, 0, 0.74, '#6c4424');
	paintOn(context, doors, 0.71, 0.95, 0, 0.74, '#a06c3c');
	paintOn(context, doors, 0.75, 0.91, 0.26, 0.7, '#4c646c');
	paintOn(context, doors, 0.75, 0.82, 0.5, 0.7, '#7c98a0');
	paintOn(context, doors, 0.75, 0.91, 0.06, 0.2, '#8c5a30');
	paintOn(context, doors, 0.78, 0.89, 0.44, 0.58, '#f4f2e8');
	paintOn(context, doors, 0.8, 0.87, 0.5, 0.52, '#8c8c8c');
	paintOn(context, doors, 0.71, 0.74, 0.32, 0.44, '#e8c860');

	//the inner wall, darker towards the doors, with the bronze plaque and the sign of the republic
	paintBrickwork(context, inner, 29, 9, 8);
	for (const [to, shade] of [[0.34, '#2c180834'], [0.16, '#2c180834'], [1, '#2c180814']])
		paintOn(context, inner, 0, to, 0, 1, shade);
	paintOn(context, inner, 0, 1, 0.9, 1, '#2c180850');
	paintOn(context, inner, 0.42, 0.62, 0.52, 0.68, '#2c3430');
	paintOn(context, inner, 0.44, 0.6, 0.54, 0.66, '#5c6c60');
	for (const line of [0.56, 0.59, 0.62])
		paintOn(context, inner, 0.46, 0.58, line, line + 0.012, '#a8b4a0');
	paintOn(context, inner, 0.84, 0.95, 0.7, 0.81, '#f4f0e8');
	paintOn(context, inner, 0.85, 0.94, 0.71, 0.8, '#c42c2c');
	paintOn(context, inner, 0.88, 0.91, 0.74, 0.78, '#f4f0e8');
}

//five steps up to the doors, between the pedestal and the far wall
function paintSteps(context) {
	polygon(context, [...doors(0), ...doors(1), ...inner(0.52, 0.115), 120, 146], '#a8a69e');
	for (let step = 4; step >= 0; step--) {
		const top = 162 - (step + 1) * 3.5,
			right = 251 - step * 8.5,
			edge = Math.round(top - (right - 118) * 0.03);

		polygon(context, [118, top, right, edge, right, edge + 4, 118, top + 4], '#86847e', '#7c7a74', 0.3);
		track(context, [[118, Math.round(top)], [right, edge]], '#c8c6be', 1);
	}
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

	//only what is right of the outer wall can be seen of it
	context.save();
	context.beginPath();
	context.rect(118, 0, 202, 200);
	context.clip();
	panel(0, 1, 0, 1, '#8c8a82');
	for (let across = 0; across < 5; across++) {
		for (const deep of [0.1, 0.55]) {
			const from = 0.03 + across * 0.195;
			panel(from, from + 0.155, deep, deep + 0.36, '#4c4a46');
			panel(from + 0.02, from + 0.155, deep + 0.07, deep + 0.36, '#62605a');
		}
	}

	context.restore();

	polygon(context, [122, 8, 122, 28, 42, 48, 42, 31], '#a4a29a', '#9a9890', 0.3);
	polygon(context, [122, 25, 122, 28, 42, 48, 42, 46], '#7c7a72');
	polygon(context, [122, 8, 256, 42, 256, 61, 122, 28], '#bcbab2', '#b2b0a8', 0.3);
	polygon(context, [122, 25, 256, 58, 256, 61, 122, 28], '#908e86');
	track(context, [[42, 31], [122, 8], [256, 42]], '#dcdad2', 1);

	//bronze letters that stand out from the edge
	lettering(context, 'GYMNAZIUM', 138, -20, '#8c8a82', slope, 2);
	lettering(context, 'GYMNAZIUM', 137, -21, '#24342e', slope, 2);
}

//the woman who carries the corner of the canopy on her head, a book at her side, in a long dress that hangs from her waist; the light comes from the left
function paintStatue(context) {
	const stone = '#b8b8b4', light = '#d4d4ce', shade = '#94948f', dark = '#6e6e6b';

	//the pedestal
	polygon(context, [104, 146, 112, 143, 143, 143, 143, 163, 104, 163], '#a8a8a2');
	rect(context, 104, 147, 34, 17, '#b4b4ae');
	rect(context, 138, 144, 6, 19, '#84847e');
	polygon(context, [102, 144, 110, 141, 145, 141, 139, 147, 102, 147], '#ccccc6');
	rect(context, 102, 146, 37, 2, '#9c9c96');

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
	polygon(context, [109, 84, 119, 86, 118, 98, 108, 96], '#c8c8c2');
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
