import { dither, ellipse, polygon, rect, seeded } from '../../engine/paint.js';
import { lettering } from '../view.js';

//the lair is seen from high in the corner by the door: two walls meet in the far corner, the drives stand along the left one, beyond the door,
//and the screens and the desk along the right one. A point on a wall is given by how far it is from the corner (0-1)
//and how high up the wall (0-1).
const corner = 190,
	leftWall = (along, up) => [corner * (1 - along), 90 + 40 * along - up * (70 + 35 * along)],
	rightWall = (along, up) => [corner + 130 * along, 90 + 35 * along - up * (70 + 25 * along)],
	desk = [214, 104, 286, 120, 272, 138, 200, 122],
	monitors = [0.2, 0.46, 0.72];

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
		for (let i = 0; i < 13; i++) {
			context.globalAlpha = 0.6 - i * 0.04;
			rect(context, 266 + Math.round(Math.sin(time / 500 + i * 0.6) * i / 5), 126 - i * 2, 1, 2, '#9a9aa8');
		}

		context.globalAlpha = 1;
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

//the walls of drives and screens, the desk with its lamp, and the cartons of disks with the Dark Force label
export function paintLair(context, width, height) {
	polygon(context, [0, 0, corner, 0, corner, 90, 0, 130], '#26262f', '#1c1c26', 0.4);
	polygon(context, [corner, 0, width, 0, width, 125, corner, 90], '#1e1e28', '#16161e', 0.4);
	polygon(context, [0, 130, corner, 90, width, 125, width, height, 0, height], '#3a2a1a', '#30221a', 0.3);

	//the racks of drives, each with its slots
	for (let rack = 0; rack < 5; rack++) {
		const from = 0.08 + rack * 0.15;
		paintOn(context, leftWall, from, from + 0.11, 0.2, 0.85, '#3a3a44');
		paintOn(context, leftWall, from, from + 0.11, 0.83, 0.85, '#4e4e5a');
		for (let slot = 0; slot < 5; slot++)
			paintOn(context, leftWall, from + 0.015, from + 0.095, 0.27 + slot * 0.11, 0.3 + slot * 0.11, '#1a1a22');
	}

	//the door at the near end of the left wall, with its locks, its chain and the peephole
	paintOn(context, leftWall, 0.82, 1, 0, 0.82, '#14100c');
	paintOn(context, leftWall, 0.84, 1, 0, 0.79, '#4a3626');
	paintOn(context, leftWall, 0.86, 0.98, 0.42, 0.74, '#54402e');
	paintOn(context, leftWall, 0.86, 0.98, 0.06, 0.36, '#54402e');
	paintOn(context, leftWall, 0.915, 0.93, 0.6, 0.63, '#c8c0a0');
	for (const up of [0.3, 0.38, 0.46])
		paintOn(context, leftWall, 0.855, 0.885, up, up + 0.04, '#a0a0a8');

	paintOn(context, leftWall, 0.82, 0.87, 0.52, 0.535, '#8a8a90');

	//on the right wall the pirate flag, a poster and the blacked-out window with a slit of light from the street
	paintOn(context, rightWall, 0.1, 0.38, 0.7, 1.02, '#0a0a0e');
	paintSkull(context, ...rightWall(0.24, 0.87));
	paintOn(context, rightWall, 0.43, 0.56, 0.68, 1.04, '#c8a030');
	paintOn(context, rightWall, 0.44, 0.55, 0.8, 1.02, '#2a4a8a');
	paintOn(context, rightWall, 0.45, 0.54, 0.71, 0.76, '#a02a20');
	paintOn(context, rightWall, 0.62, 0.92, 0.7, 1.06, '#3a3a44');
	paintOn(context, rightWall, 0.635, 0.905, 0.73, 1.03, '#0c0c12');
	paintOn(context, rightWall, 0.76, 0.775, 0.73, 1.03, '#1a1a22');
	paintSlit(context, '#8a7440');

	//the bench with the screens
	paintOn(context, rightWall, 0.12, 0.98, 0.2, 0.26, '#4a3a2a');
	for (const monitor of monitors) {
		paintOn(context, rightWall, monitor, monitor + 0.18, 0.28, 0.62, '#c8c0b0');
		paintOn(context, rightWall, monitor + 0.02, monitor + 0.16, 0.32, 0.58, '#0a2010');
	}

	//the cables from the racks to the desk
	paintCable(context, [150, 100, 162, 113, 184, 123, 203, 135], '#14141a');
	paintCable(context, [108, 109, 138, 128, 178, 141, 205, 141], '#3a1a1a');
	paintCable(context, [176, 95, 186, 108, 200, 118, 202, 128], '#1a2a1a');

	//the chair and the desk
	polygon(context, [224, 139, 250, 143, 251, 160, 223, 157], '#2a2a34');
	polygon(context, [224, 139, 250, 143, 250, 145, 224, 141], '#3e3e4a');
	paintDesk(context, '#6a4a2a');

	//the cartons of disks, one of them open, and a few stolen games
	for (let stack = 0; stack < 4; stack++) {
		for (let box = 0; box <= stack % 2; box++) {
			const x = 30 + stack * 32, y = 128 - stack * 7 - box * 20;
			rect(context, x, y, 26, 20, box ? '#7a6a4a' : '#6a5a3a');
			rect(context, x, y, 26, 1, '#8a7a5a');
			rect(context, x + 11, y, 4, 20, '#9a8a62');
			rect(context, x + 4, y + 5, 18, 7, '#202020');
			rect(context, x + 6, y + 7, 14, 3, '#c02020');
		}
	}

	polygon(context, [94, 114, 88, 108, 96, 108], '#8a7a5a');
	polygon(context, [120, 114, 126, 108, 118, 108], '#8a7a5a');
	rect(context, 96, 110, 22, 4, '#1a1a1e');
	for (let disk = 0; disk < 6; disk++)
		rect(context, 97 + disk * 3 + disk % 2, 109 + disk % 2, 2, 5, ['#2a2a70', '#202020', '#8a2020'][disk % 3]);

	for (const [x, y, color] of [[150, 136, '#2a4a8a'], [163, 140, '#3a7a4a'], [141, 146, '#8a6a2a']]) {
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
function paintDesk(context, color) {
	polygon(context, [200, 122, 272, 138, 272, 150, 200, 134], '#4a3018');
	polygon(context, [272, 138, 286, 120, 286, 132, 272, 150], '#3a2410');
	polygon(context, desk, color);
	rect(context, 217, 107, 7, 2, '#2a2a30');
	rect(context, 220, 96, 1, 11, '#2a2a30');
	polygon(context, [220, 96, 221, 97, 228, 93, 227, 92], '#2a2a30');
	polygon(context, [226, 90, 233, 92, 231, 97, 225, 95], '#8a2a2a');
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

//a rectangle on a wall, between two distances from the corner and two heights
function paintOn(context, wall, from, to, low, high, color) {
	polygon(context, [...wall(from, high), ...wall(to, high), ...wall(to, low), ...wall(from, low)], color);
}

function paintBackground(context, width, height) {
	paintLair(context, width, height);

	//the dark, with the light of the street in the window and the glow of the screens
	context.globalAlpha = 0.72;
	rect(context, 0, 0, width, height, '#000008');
	context.globalAlpha = 1;
	paintSlit(context, '#f0c870');
	for (const monitor of monitors) {
		context.globalAlpha = 0.1;
		paintOn(context, rightWall, monitor - 0.04, monitor + 0.22, 0.12, 0.74, '#40e060');
		context.globalAlpha = 1;
		paintOn(context, rightWall, monitor + 0.02, monitor + 0.16, 0.32, 0.58, '#0c2c16');
	}

	//the desk in the light of its lamp
	paintDesk(context, '#8a6a3a');
	context.globalAlpha = 0.16;
	polygon(context, [226, 96, 231, 97, 270, 133, 204, 122], '#f0d890');
	context.globalAlpha = 1;

	//the Pirate, a shape in his chair: the lamp catches only his hands putting a label on a disk, and the edge of his face
	polygon(context, [214, 168, 220, 143, 231, 137, 246, 139, 257, 146, 261, 168], '#07070c');
	ellipse(context, 238, 131, 5, 6, '#07070c');
	polygon(context, [222, 143, 229, 141, 234, 121, 228, 120], '#1c1612');
	polygon(context, [249, 143, 256, 147, 261, 126, 255, 125], '#1c1612');
	rect(context, 228, 120, 6, 2, '#6a5238');
	rect(context, 255, 125, 6, 2, '#6a5238');
	rect(context, 236, 125, 3, 1, '#b08058');
	rect(context, 234, 126, 2, 1, '#b08058');
	rect(context, 233, 127, 1, 3, '#b08058');
	dither(context, 237, 110, 12, 9, '#202060', '#2a2a70', 0.3);
	rect(context, 239, 112, 8, 3, '#c02020');
	rect(context, 228, 115, 8, 5, '#d0986c');
	rect(context, 250, 120, 8, 5, '#d0986c');
}
