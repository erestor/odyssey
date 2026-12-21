import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { lettering, outline, paintOn, paintShaded, paintShadows, shadeOn, smallLettering } from '../view.js';

//the lair is seen from high in the corner by the door: two walls meet in the far corner, the drives stand along the left one, beyond the door,
//and the screens and the desk along the right one. A point on a wall is given by how far it is from the corner (0-1)
//and how high up the wall (0-1).
export const corner = 190,
	leftWall = (along, up) => [corner * (1 - along), 90 + 40 * along - up * (70 + 35 * along)],
	rightWall = (along, up) => [corner + 130 * along, 90 + 35 * along - up * (70 + 25 * along)],
	monitors = [0.2, 0.46, 0.72];

const desk = [214, 104, 286, 120, 272, 138, 200, 122],
	//the top of the bench, from the wall out into the room (0-1)
	bench = (along, out) => [corner + 130 * along - 14 * out, 71.8 + 28.5 * along + 4 * out],
	//the floor below the front of the bench
	underBench = along => [bench(along, 1)[0], bench(along, 1)[1] + 24];

//the shadows on the walls and the floor: beside the racks, between the cartons, below the bench, beside the desk and right of
//what hangs on the right wall
const shadows = [
	...[0, 1, 2, 3, 4].map(rack => outline(leftWall, 0.2 + rack * 0.15, 0.22 + rack * 0.15, 0.16, 0.85)),
	...[0, 1, 2, 3].map(stack => {
		const x = 30 + stack * 32, foot = 148 - stack * 7, top = foot - 20 * (stack % 2 + 1);
		return [x, top + 2, x - 6, top + 5, x - 6, foot - 2, x, foot];
	}),
	outline(rightWall, 0.1, 1, 0, 0.26),
	[...rightWall(0.1, 0), ...rightWall(1, 0), ...underBench(1), ...underBench(0.1)],
	[272, 150, 286, 132, 294, 134, 282, 153],
	outline(rightWall, 0.38, 0.4, 0.69, 1),
	outline(rightWall, 0.56, 0.58, 0.67, 1.02),
	outline(rightWall, 0.92, 0.94, 0.69, 1.04)
];

//the blinking drives of the lair, also seen when the officers search it after the arrest: busy green lights, and one red
export const drives = {
	id: 'drives',
	x: 0,
	y: 0,
	width: 190,
	height: 130,
	draw: (context, time) => {
		const random = seeded(Math.floor(time / 200));
		for (let i = 0; i < 30; i++) {
			const [x, y] = leftWall(0.11 + Math.floor(i / 6) * 0.15 + i % 2 * 0.05, 0.72 - Math.floor(i % 6 / 2) * 0.14);
			if (i === 21)
				rect(context, Math.round(x), Math.round(y), 3, 2, Math.floor(time / 900) % 2 ? '#ff4030' : '#401010');
			else
				rect(context, Math.round(x), Math.round(y), 3, 2, random() < 0.5 ? '#40ff40' : '#104010');
		}
	}
};

//the screens on the bench: lines of a copy in progress come and go on two of them, and on the third its bar creeps forward
export const screens = {
	id: 'screens',
	x: 190,
	y: 0,
	width: 130,
	height: 130,
	draw: (context, time) => {
		const random = seeded(Math.floor(time / 300)),
			last = monitors[monitors.length - 1];

		for (const monitor of monitors) {
			if (monitor === last)
				continue;

			for (let line = 0; line < 3; line++) {
				const up = 0.52 - line * 0.07;
				paintOn(context, rightWall, monitor + 0.03, monitor + 0.05 + random() * 0.1, up, up + 0.03, '#40e060');
			}
		}

		paintOn(context, rightWall, last + 0.03, last + 0.11, 0.5, 0.53, '#40e060');
		paintOn(context, rightWall, last + 0.03, last + 0.15, 0.39, 0.46, '#1a6030');
		paintOn(context, rightWall, last + 0.03, last + 0.03 + 0.12 * (time % 9000 / 9000), 0.39, 0.46, '#40e060');
	}
};

//the smoke from the ashtray, rising through the light of the lamp
const smoke = {
	id: 'smoke',
	x: 256,
	y: 96,
	width: 20,
	height: 34,
	draw: (context, time) => {
		for (let i = 0; i < 13; i++)
			rect(context, 266 + Math.round(Math.sin(time / 500 + i * 0.6) * i / 5), 126 - i * 2, 1, 2, fade('#9a9aa8', 0.6 - i * 0.04));
	}
};

//prologue cutaway: the Pirate's lair in the dark, where only his hands are seen labelling the disks in the light of the desk
export default {
	name: 'A lair in Brno',
	music: 'lair',
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		drives,
		screens,
		smoke
	],
	onEnter: async g => {
		await g.cutscene(async () => {
			await g.narrate('Meanwhile, somewhere in Brno...');
			await g.wait(1800);
		});
		await g.goTo('boardroom', 'table');
	}
};

//the walls of drives and screens, the desk with its lamp, and the cartons of disks with the Dark Force label.
//paintShell paints what is behind them: the bare walls and the floor
export function paintLair(context, width, height, paintShell = paintDarkShell) {
	paintShell(context, width, height);

	//the light hangs over the middle of the room, so what stands against the walls throws its shadow beside it, away from the light
	paintShadows(context, width, height, shadows, '#0c0810', 0.4);

	//the racks, each with three drives, their slots and labels, and a vent at the bottom; lit from above, their feet in shadow
	for (let rack = 0; rack < 5; rack++) {
		const from = 0.08 + rack * 0.15;
		shadeOn(context, leftWall, from + 0.11, from + 0.12, 0.18, 0.85, ['#2c2c36', '#16161c']);
		shadeOn(context, leftWall, from, from + 0.11, 0.18, 0.85, ['#74748a', '#5a5a6c', '#383846'], 12);
		paintOn(context, leftWall, from, from + 0.11, 0.83, 0.85, '#9a9aac');
		for (let drive = 0; drive < 3; drive++) {
			const low = 0.38 + drive * 0.14;
			paintOn(context, leftWall, from + 0.008, from + 0.102, low, low + 0.125, '#3a3a46');
			paintOn(context, leftWall, from + 0.008, from + 0.102, low + 0.115, low + 0.125, fade('#b0b0c8', 0.35));
			paintOn(context, leftWall, from + 0.015, from + 0.095, low + 0.09, low + 0.11, '#101016');
			paintOn(context, leftWall, from + 0.015, from + 0.06, low + 0.005, low + 0.025, (rack + drive) % 3 ? '#d8d4c0' : '#c8a848');
		}

		for (let up = 0.22; up < 0.35; up += 0.04)
			paintOn(context, leftWall, from + 0.02, from + 0.09, up, up + 0.015, '#2a2a32');
	}

	//the bundles of cable between the racks, and the fan against their heat
	for (const [index, color] of ['#1a1a22', '#6a2424', '#24345a'].entries()) {
		const points = [];
		for (let along = 0.1; along < 0.79; along += 0.0375)
			points.push(leftWall(along, 0.93 - index * 0.015 - Math.abs(Math.sin((along - 0.1) / 0.15 * Math.PI)) * 0.05));

		track(context, points, color, 1);
	}
	paintFan(context, 0);

	//the door at the near end of the left wall, with its locks, its chain and the peephole; far from the light, it darkens towards
	//the camera, and its panels are sunk with a shadow under their top edge and a lit bottom edge
	paintOn(context, leftWall, 0.82, 1, 0, 0.82, '#14100c');
	shadeOn(context, leftWall, 0.84, 1, 0, 0.79, ['#2a1c14', '#3e2c1e', '#54402c'], 12, true);
	for (const [low, high] of [[0.42, 0.74], [0.06, 0.36]]) {
		shadeOn(context, leftWall, 0.86, 0.98, low, high, ['#30221a', '#4a3828', '#5e4832'], 10, true);
		paintOn(context, leftWall, 0.86, 0.98, high - 0.02, high, fade('#0c0808', 0.5));
		paintOn(context, leftWall, 0.86, 0.98, low, low + 0.015, fade('#a07c58', 0.4));
	}

	paintOn(context, leftWall, 0.915, 0.93, 0.6, 0.63, '#c8c0a0');
	for (const up of [0.3, 0.38, 0.46])
		paintOn(context, leftWall, 0.855, 0.885, up, up + 0.04, '#a0a0a8');

	paintOn(context, leftWall, 0.82, 0.87, 0.52, 0.535, '#8a8a90');

	//on the right wall the pirate flag, a poster and the blacked-out window with a slit of light from the street
	shadeOn(context, rightWall, 0.1, 0.38, 0.7, 1.02, ['#1e1e26', '#0a0a0e'], 8);
	for (const fold of [0.17, 0.3])
		paintOn(context, rightWall, fold, fold + 0.03, 0.7, 1.02, fade('#000000', 0.5));

	paintSkull(context, ...rightWall(0.24, 0.87));
	shadeOn(context, rightWall, 0.43, 0.56, 0.68, 1.04, ['#e0b840', '#b08828'], 8);
	shadeOn(context, rightWall, 0.44, 0.55, 0.8, 1.02, ['#3a5c9c', '#22407a'], 8);
	paintOn(context, rightWall, 0.45, 0.54, 0.71, 0.76, '#a02a20');
	shadeOn(context, rightWall, 0.62, 0.92, 0.7, 1.06, ['#4c4c58', '#2e2e38'], 8);
	paintOn(context, rightWall, 0.635, 0.905, 0.73, 1.03, '#0c0c12');
	paintOn(context, rightWall, 0.76, 0.775, 0.73, 1.03, '#1a1a22');
	paintSlit(context, '#8a7440');

	paintBench(context);

	//the cables from the racks to the desk
	paintCable(context, [150, 100, 162, 113, 184, 123, 203, 135], '#14141a');
	paintCable(context, [108, 109, 138, 128, 178, 141, 205, 141], '#3a1a1a');
	paintCable(context, [176, 95, 186, 108, 200, 118, 202, 128], '#1a2a1a');

	paintDesk(context, '#7a5630');

	//the cartons of disks, one of them open, and a few stolen games; the light from above catches their top edges, and their right
	//sides fall into shadow
	for (let stack = 0; stack < 4; stack++) {
		for (let box = 0; box <= stack % 2; box++) {
			const x = 30 + stack * 32, y = 128 - stack * 7 - box * 20;
			blend(context, x, y, 26, 20, box ? ['#a88e5c', '#86703e'] : ['#987e4c', '#6c5832'], 8);
			rect(context, x, y, 26, 1, '#d0b47c');
			rect(context, x + 11, y, 4, 20, fade('#e8d4a0', 0.45));
			rect(context, x + 23, y + 1, 3, 19, fade('#1a1008', 0.35));
			rect(context, x + 2, y + 4, 22, 13, '#101014');
			rect(context, x + 2, y + 4, 22, 1, '#c02020');
			smallLettering(context, 'DARK', x + 5, y + 6, '#f04030');
			smallLettering(context, 'FORCE', x + 4, y + 12, '#f04030');
		}
	}

	polygon(context, [94, 114, 88, 108, 96, 108], '#8a7a5a');
	polygon(context, [120, 114, 126, 108, 118, 108], '#8a7a5a');
	rect(context, 96, 110, 22, 4, '#1a1a1e');
	for (let disk = 0; disk < 6; disk++)
		rect(context, 97 + disk * 3 + disk % 2, 109 + disk % 2, 2, 5, ['#2a2a70', '#202020', '#8a2020'][disk % 3]);

	//a sheet of the labels that are still to be stuck on
	polygon(context, [52, 152, 74, 148, 86, 154, 63, 159], '#e8e4d8');
	for (let label = 0; label < 8; label++) {
		const x = 57 + label % 4 * 5 + Math.floor(label / 4) * 6,
			y = 152 - label % 4 + Math.floor(label / 4) * 3;

		rect(context, x, y, 4, 2, '#101014');
		rect(context, x + 1, y, 2, 1, '#c02020');
	}

	for (const [x, y, color] of [[176, 132, '#2a4a8a'], [188, 136, '#3a7a4a'], [168, 141, '#8a6a2a']]) {
		rect(context, x, y, 11, 15, color);
		rect(context, x + 11, y + 1, 2, 14, '#1a1a22');
		rect(context, x + 2, y + 2, 7, 7, '#f05040');
		lettering(context, 'M', x + 3, y + 2, '#f0f0f0');
	}
}

//the skull and crossbones of the flag
function paintSkull(context, x, y) {
	x = Math.round(x);
	y = Math.round(y);
	for (let i = -5; i <= 5; i++) {
		rect(context, x + i, y + 2 + Math.round(i * 0.6), 1, 1, '#e8e8e0');
		rect(context, x + i, y + 2 - Math.round(i * 0.6), 1, 1, '#e8e8e0');
	}

	rect(context, x - 3, y - 4, 6, 5, '#e8e8e0');
	rect(context, x - 2, y + 1, 4, 2, '#e8e8e0');
	rect(context, x - 2, y - 2, 1, 2, '#0a0a0e');
	rect(context, x + 1, y - 2, 1, 2, '#0a0a0e');
}

//the gap at the edge of the blacked-out window
function paintSlit(context, color) {
	paintOn(context, rightWall, 0.893, 0.903, 0.73, 1.03, color);
}

//a cable along the floor through the given points
function paintCable(context, points, color) {
	for (let i = 0; i + 3 < points.length; i += 2)
		polygon(context, [points[i], points[i + 1], points[i + 2], points[i + 3], points[i + 2], points[i + 3] + 1.5, points[i], points[i + 1] + 1.5], color);
}

//the desk and what stands on it: the lamp, the keyboard, a stack of disks, the mug and the ashtray
//its top is lit from the left and falls off towards the right, its front is in half shade and its right side in shadow
function paintDesk(context, color) {
	paintShaded(context, [200, 122, 272, 138, 272, 150, 200, 134], ['#4e3418', '#2e1c0c'], 6);
	paintShaded(context, [272, 138, 286, 120, 286, 132, 272, 150], ['#301c0c', '#1e1208'], 6);
	paintShaded(context, desk, [ramp([color, '#f8e0a8'], 3)[1], color, ramp([color, '#1a0c04'], 3)[1]], 12, true);
	track(context, [[200, 122], [272, 138]], fade('#f8e0a8', 0.3), 1);
	rect(context, 217, 107, 7, 2, '#2a2a30');
	rect(context, 220, 96, 1, 11, '#2a2a30');
	polygon(context, [220, 96, 221, 97, 228, 93, 227, 92], '#2a2a30');
	polygon(context, [226, 90, 233, 92, 231, 97, 225, 95], '#8a2a2a');
	track(context, [[226, 90], [233, 92]], '#d0604a', 1);
	rect(context, 227, 95, 3, 1, '#fff0b0');
	polygon(context, [252, 111, 276, 116, 272, 121, 248, 116], '#c8c0b0');
	polygon(context, [253, 112, 274, 116.5, 273, 118, 252, 113.5], '#8a8478');
	for (let disk = 0; disk < 3; disk++)
		rect(context, 257 + disk % 2, 127 - disk * 2, 8, 2, disk % 2 ? '#202020' : '#2a2a70');

	rect(context, 207, 116, 4, 5, '#e8e0d0');
	rect(context, 208, 116, 2, 1, '#3a2410');
	ellipse(context, 270, 127, 4, 2, '#8a8a90');
	rect(context, 268, 126, 4, 1, '#3a3a40');
}

//the bench along the right wall and the computers on it, a beige PC, a black Sinclair and a white Amiga, all busy copying
//the top of the bench is lit from the corner and darkens towards its far end, and each screen throws a little green on it
function paintBench(context) {
	shadeOn(context, rightWall, 0.13, 0.19, 0, 0.2, ['#aaa292', '#7c766a'], 8);
	for (const up of [0.08, 0.12])
		paintOn(context, rightWall, 0.135, 0.185, up, up + 0.015, '#3a3830');

	for (const along of [0.4, 0.7, 0.95]) {
		const [x, y] = bench(along, 0.9).map(Math.round);
		rect(context, x, y, 2, 22, '#3a2c1c');
	}

	paintShaded(context, [...bench(0.1, 0), ...bench(1, 0), ...bench(1, 1), ...bench(0.1, 1)], ['#8e6c46', '#7a5c3c', '#5e4630'], 12, true);
	paintShaded(context, [...bench(0.1, 1), ...bench(1, 1), bench(1, 1)[0], bench(1, 1)[1] + 3, bench(0.1, 1)[0], bench(0.1, 1)[1] + 3],
		['#5a4028', '#3a2818'], 8, true);

	track(context, [bench(0.1, 1), bench(1, 1)], fade('#e8c898', 0.3), 1);
	for (const [index, monitor] of monitors.entries()) {
		const [body, shade, keys] = [['#c8c0b0', '#a49c8c', '#e8e0d0'], ['#34343c', '#202026', '#5a5a64'], ['#e4e0d4', '#bcb8ac', '#a8a498']][index];
		shadeOn(context, rightWall, monitor, monitor + 0.18, 0.28, 0.62, [body, shade], 8);
		paintOn(context, rightWall, monitor, monitor + 0.18, 0.6, 0.62, fade('#fff8e0', 0.35));
		paintOn(context, rightWall, monitor, monitor + 0.18, 0.28, 0.3, shade);
		paintOn(context, rightWall, monitor + 0.02, monitor + 0.16, 0.32, 0.58, '#0a2010');
		glow(context, ...bench(monitor + 0.08, 0.3), 14, 5, '#40e060', 0.25, 10);
		polygon(context, [...bench(monitor, 0.45), ...bench(monitor + 0.15, 0.45), ...bench(monitor + 0.15, 0.95), ...bench(monitor, 0.95)], body);
		polygon(context, [...bench(monitor + 0.01, 0.55), ...bench(monitor + 0.12, 0.55), ...bench(monitor + 0.12, 0.8),
			...bench(monitor + 0.01, 0.8)], keys);
	}

	//the four colours of the Sinclair
	for (const [index, color] of ['#e03030', '#e8d040', '#30a040', '#3080d0'].entries()) {
		const [x, y] = bench(0.565 + index * 0.01, 0.8).map(Math.round);
		rect(context, x, y, 1, 2, color);
	}

	//the modem, and the printer at the end of the bench
	paintOn(context, rightWall, 0.39, 0.45, 0.28, 0.34, '#24242c');
	rect(context, 305, 88, 15, 10, '#d0c8b4');
	rect(context, 305, 88, 15, 2, '#ece4d0');
	rect(context, 307, 93, 12, 1, '#34322c');
}

//the fan on top of a rack, its blades turned by the given angle
export function paintFan(context, angle) {
	const [x, y] = leftWall(0.435, 0.95).map(Math.round);
	rect(context, x - 1, y + 5, 2, 4, '#8a8e96');
	rect(context, x - 4, y + 8, 8, 1, '#8a8e96');
	ellipse(context, x, y, 7, 7, '#b8bcc4');
	ellipse(context, x, y, 6, 6, '#3a3e48');
	for (let blade = 0; blade < 3; blade++) {
		const turn = angle + blade * Math.PI * 2 / 3;
		track(context, [[x, y], [x + Math.cos(turn) * 5, y + Math.sin(turn) * 5]], '#90a8c0', 2);
	}
	rect(context, x - 1, y - 1, 2, 2, '#e0e4e8');
}

//the bare walls in the dark, a little lighter towards the corner, where the screens are
function paintDarkShell(context, width, height) {
	paintShaded(context, [0, 0, corner, 0, corner, 90, 0, 130], ['#1a1a24', '#24242e', '#2c2c38'], 12, true);
	paintShaded(context, [corner, 0, width, 0, width, 125, corner, 90], ['#262632', '#1c1c26', '#14141c'], 12, true);
	paintShaded(context, [0, 130, corner, 90, width, 125, width, height, 0, height], ['#3a2a1c', '#2e2218', '#1e1610'], 12);
}

//at night the lair is dark but for the desk lamp, which lights the desk and the Pirate's hands from behind his back, the green of
//the three screens on the wall and the bench, the drives blinking along the left wall and a slit of street light at the window
function paintBackground(context, width, height) {
	paintLair(context, width, height);
	polygon(context, [224, 139, 250, 143, 251, 160, 223, 157], '#2a2a34');
	polygon(context, [224, 139, 250, 143, 250, 145, 224, 141], '#3e3e4a');

	//the dark, with the light of the street in the window and the glow of the screens and of the drives
	rect(context, 0, 0, width, height, '#000008c0');
	glow(context, ...rightWall(0.898, 0.88), 8, 26, '#f0c870', 0.35, 12);
	paintSlit(context, '#f0c870');
	glow(context, ...leftWall(0.42, 0.56), 110, 46, '#40e060', 0.12, 12);
	for (const monitor of monitors) {
		glow(context, ...rightWall(monitor + 0.09, 0.45), 34, 30, '#40e060', 0.3, 14);
		paintOn(context, rightWall, monitor + 0.02, monitor + 0.16, 0.32, 0.58, '#0c2c16');
		paintOn(context, rightWall, monitor + 0.02, monitor + 0.16, 0.56, 0.58, fade('#80f0a0', 0.25));
	}

	//the desk in the light of its lamp, which leaves the front of the desk in the dark
	paintDesk(context, '#8a6a3a');
	polygon(context, [200, 122, 272, 138, 286, 120, 286, 132, 272, 150, 200, 134], fade('#000008', 0.55));
	polygon(context, [226, 96, 231, 97, 270, 133, 204, 122], fade('#f0d890', 0.1));
	glow(context, 240, 120, 44, 16, '#f8dc98', 0.45, 14);
	glow(context, 229, 96, 10, 7, '#fff0b0', 0.7, 12);

	//the Pirate, a shape in his chair: the lamp catches only his hands putting a label on a disk, and the edge of his face, and the
	//screens beyond him leave a green rim on his head and shoulders
	polygon(context, [214, 168, 220, 143, 231, 137, 246, 139, 257, 146, 261, 168], '#07070c');
	ellipse(context, 238, 131, 5, 6, '#07070c');
	track(context, [[220, 143], [231, 137], [234, 137]], fade('#60d080', 0.45), 1);
	track(context, [[244, 138], [246, 139], [257, 146]], fade('#60d080', 0.45), 1);
	rect(context, 239, 125, 3, 1, fade('#60d080', 0.5));
	polygon(context, [222, 143, 229, 141, 234, 121, 228, 120], '#1c1612');
	polygon(context, [249, 143, 256, 147, 261, 126, 255, 125], '#1c1612');
	track(context, [[229, 140], [234, 121]], fade('#d09868', 0.4), 1);
	track(context, [[256, 146], [261, 126]], fade('#d09868', 0.3), 1);
	rect(context, 228, 120, 6, 2, '#6a5238');
	rect(context, 255, 125, 6, 2, '#6a5238');
	rect(context, 236, 125, 3, 1, '#b08058');
	rect(context, 234, 126, 2, 1, '#b08058');
	rect(context, 233, 127, 1, 3, '#b08058');
	rect(context, 237, 110, 12, 9, '#262668');
	rect(context, 237, 110, 12, 1, '#4a4a98');
	rect(context, 239, 112, 8, 3, '#c02020');
	rect(context, 228, 115, 8, 5, '#d0986c');
	rect(context, 228, 115, 8, 1, '#f0c898');
	rect(context, 250, 120, 8, 5, '#d0986c');
	rect(context, 250, 120, 8, 1, '#f0c898');
	finish(context, width, height, { light: '#f0d8a0', shade: '#06060e', tone: 0.2, vignette: 0.5, colors: 192 });
}
